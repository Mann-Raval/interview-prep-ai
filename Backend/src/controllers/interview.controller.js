const mongoose = require("mongoose")
const interviewReportModel = require("../models/interviewReport.model")
const aiService = require("../services/ai.service")
const pdfService = require("../services/pdf.service")
const { enqueueReport } = require("../queue/reportQueue")
const { assertWithinDailyQuota } = require("../services/quota.service")
const { generateReportSchema, MIN_RESUME_CHARS, MAX_RESUME_CHARS } = require("../validators/interview.validator")
const { looksLikePdf, extractPdfText } = require("../utils/pdf")
const { computeInputHash } = require("../utils/hash")
const AppError = require("../utils/AppError")

// never send the resume text or the hash to the browser
const PUBLIC_FIELDS = "-resume -inputHash -__v"

const summary = (report) => ({ id: report._id, _id: report._id, status: report.status })

function assertValidId(id) {
    if (!mongoose.isValidObjectId(id)) throw new AppError(404, "Interview report not found.", "NOT_FOUND")
}

async function findOwnedReport(id, userId) {
    assertValidId(id)
    const report = await interviewReportModel.findOne({ _id: id, user: userId })
    if (!report) throw new AppError(404, "Interview report not found.", "NOT_FOUND")
    return report
}

async function queueOrFail(report) {
    try {
        await enqueueReport(report._id)
    } catch (err) {
        await interviewReportModel.updateOne(
            { _id: report._id },
            { $set: { status: "failed", error: { code: "QUEUE_DOWN", message: "The report service is busy. Please try again." } } }
        )
        throw new AppError(503, "The report service is temporarily unavailable. Please try again shortly.", "QUEUE_DOWN")
    }
}

/**
 * @description Accepts the inputs, checks them, and queues the report. The AI work happens in the
 * background; the client polls GET /report/:id until the status is "completed" or "failed".
 */
async function generateInterViewReportController(req, res) {
    if (!req.file) throw new AppError(400, "Please upload your resume as a PDF.", "NO_FILE")
    if (!looksLikePdf(req.file.buffer)) throw new AppError(400, "That file is not a valid PDF.", "BAD_FILE")

    const parsed = generateReportSchema.safeParse(req.body)
    if (!parsed.success) throw new AppError(400, parsed.error.issues[0].message, "VALIDATION")
    const { jobDescription, selfDescription, force } = parsed.data

    let resume
    try {
        resume = (await extractPdfText(req.file.buffer)).trim()
    } catch {
        throw new AppError(422, "We could not read that PDF. Try exporting it again.", "PDF_UNREADABLE")
    }
    if (resume.length < MIN_RESUME_CHARS) {
        throw new AppError(422, "This PDF has almost no readable text. If it is a scan, export a text-based PDF instead.", "PDF_NO_TEXT")
    }
    resume = resume.slice(0, MAX_RESUME_CHARS)

    // identical inputs: hand back the report you already have instead of paying for another AI call
    const inputHash = computeInputHash({ resume, jobDescription, selfDescription })
    if (force !== "true") {
        const existing = await interviewReportModel
            .findOne({ user: req.user.id, inputHash, status: { $in: ["queued", "processing", "completed"] } })
            .sort({ createdAt: -1 })
            .select("_id status")
        if (existing) {
            return res.status(200).json({
                message: "You already have a report for these exact inputs.",
                cached: true,
                interviewReport: summary(existing),
            })
        }
    }

    await assertWithinDailyQuota(req.user.id)

    const report = await interviewReportModel.create({
        user: req.user.id,
        resume,
        selfDescription,
        jobDescription,
        inputHash,
        status: "queued",
    })
    await queueOrFail(report)

    res.status(202).json({ message: "Report queued.", interviewReport: summary(report) })
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {
    assertValidId(req.params.interviewId)
    const interviewReport = await interviewReportModel
        .findOne({ _id: req.params.interviewId, user: req.user.id })
        .select(PUBLIC_FIELDS)
    if (!interviewReport) throw new AppError(404, "Interview report not found.", "NOT_FOUND")

    res.status(200).json({ message: "Interview report fetched successfully.", interviewReport })
}

/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("-resume -selfDescription -jobDescription -inputHash -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({ message: "Interview reports fetched successfully.", interviewReports })
}

/**
 * @description Puts a failed report back in the queue.
 */
async function retryReportController(req, res) {
    const report = await findOwnedReport(req.params.interviewId, req.user.id)
    if (report.status !== "failed") {
        throw new AppError(409, "Only failed reports can be retried.", "NOT_FAILED")
    }
    await assertWithinDailyQuota(req.user.id)

    await interviewReportModel.updateOne({ _id: report._id }, { $set: { status: "queued" }, $unset: { error: "" } })
    await queueOrFail(report)

    res.status(202).json({ message: "Report queued again.", interviewReport: { ...summary(report), status: "queued" } })
}

/**
 * @description Generates a tailored resume PDF for a completed report.
 */
async function generateResumePdfController(req, res) {
    const report = await findOwnedReport(req.params.interviewReportId, req.user.id)
    if (report.status !== "completed") {
        throw new AppError(409, "The report is not ready yet.", "NOT_READY")
    }

    let html
    try {
        html = await aiService.generateResumeHtml({
            resume: report.resume,
            jobDescription: report.jobDescription,
            selfDescription: report.selfDescription,
        })
    } catch (err) {
        req.log?.warn({ err: err.message }, "resume generation failed")
        throw new AppError(502, "We could not generate the resume right now. Please try again.", "AI_FAILED")
    }
    const pdfBuffer = await pdfService.renderPdf(html)

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${report._id}.pdf`,
    })
    res.send(Buffer.from(pdfBuffer))
}

/**
 * @description Controller to delete one interview report of the logged in user.
 */
async function deleteInterviewReportController(req, res) {
    assertValidId(req.params.interviewId)
    const deleted = await interviewReportModel.findOneAndDelete({ _id: req.params.interviewId, user: req.user.id })
    if (!deleted) throw new AppError(404, "Interview report not found.", "NOT_FOUND")

    res.status(200).json({ message: "Interview report deleted successfully." })
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController,
    deleteInterviewReportController,
    retryReportController,
}
