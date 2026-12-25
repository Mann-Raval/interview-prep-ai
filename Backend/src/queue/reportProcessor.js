const interviewReportModel = require("../models/interviewReport.model")
const aiService = require("../services/ai.service")
const { classifyAIError, isRetryableAIError } = require("../services/aiErrors")
const { withRetry } = require("../utils/retry")
const { getEnv } = require("../config/env")
const logger = require("../config/logger")

/*
 * Does the actual work for one queued report. It is the same code whether the job comes
 * from BullMQ (Redis) or from the in-process fallback queue.
 * Result: the report ends as "completed" or "failed". It never throws for AI problems.
 */
async function processReport(reportId, deps = {}) {
    const Model = deps.Model || interviewReportModel
    const ai = deps.ai || aiService
    const retryOptions = deps.retryOptions || {}
    const log = logger.child({ reportId: String(reportId) })

    // claim the report; null means it was deleted or somebody else already handled it
    const report = await Model.findOneAndUpdate(
        { _id: reportId, status: { $in: ["queued", "processing"] } },
        { status: "processing", startedAt: new Date() },
        { returnDocument: "after" }
    )
    if (!report) {
        log.info("report no longer needs processing")
        return { skipped: true }
    }

    const startedAt = Date.now()
    try {
        const { value, attempts } = await withRetry(
            () => ai.generateInterviewReport({
                resume: report.resume,
                selfDescription: report.selfDescription,
                jobDescription: report.jobDescription,
            }),
            {
                attempts: getEnv().AI_MAX_ATTEMPTS,
                baseMs: getEnv().AI_RETRY_BASE_MS,
                isRetryable: isRetryableAIError,
                onRetry: (err, attempt, wait) =>
                    log.warn({ attempt, waitMs: wait, code: classifyAIError(err).code }, "AI call failed, retrying"),
                ...retryOptions,
            }
        )

        await Model.updateOne(
            { _id: reportId },
            {
                $set: {
                    ...value.data,
                    status: "completed",
                    model: value.model,
                    attempts,
                    durationMs: Date.now() - startedAt,
                    completedAt: new Date(),
                },
                $unset: { error: "" },
            }
        )
        log.info({ attempts, durationMs: Date.now() - startedAt }, "report completed")
        return { status: "completed", attempts }
    } catch (err) {
        const info = classifyAIError(err)
        log[info.code === "AI_CONFIG" ? "error" : "warn"]({ code: info.code, attempts: err.attempts, err: err.message }, "report failed")
        await Model.updateOne(
            { _id: reportId },
            {
                $set: {
                    status: "failed",
                    error: { code: info.code, message: info.message },
                    attempts: err.attempts,
                    durationMs: Date.now() - startedAt,
                },
            }
        )
        return { status: "failed", code: info.code }
    }
}

module.exports = { processReport }
