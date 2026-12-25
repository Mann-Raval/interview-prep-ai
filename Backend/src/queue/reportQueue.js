const { Queue, Worker } = require("bullmq")
const interviewReportModel = require("../models/interviewReport.model")
const { createRedis } = require("../config/redis")
const { getEnv } = require("../config/env")
const logger = require("../config/logger")
const { processReport } = require("./reportProcessor")

/*
 * Report generation takes 20-60 seconds, so it never runs inside the HTTP request.
 * - With REDIS_URL set: BullMQ. Jobs survive restarts, can be spread over several
 *   workers, and the AI calls are rate limited across all of them.
 * - Without it: a small in-process queue with the same behaviour, for easy local development.
 */
const QUEUE_NAME = "report-generation"

let queue = null
let worker = null
let queueConnection = null
let workerConnection = null

const inline = { pending: [], running: 0 }

const mode = () => (getEnv().REDIS_URL ? "bullmq" : "inline")

function getQueue() {
    if (!queue) {
        queueConnection = createRedis()
        queue = new Queue(QUEUE_NAME, {
            connection: queueConnection,
            defaultJobOptions: {
                attempts: 1, // retries with backoff happen inside the processor
                removeOnComplete: { age: 3600, count: 1000 },
                removeOnFail: { age: 24 * 3600 },
            },
        })
    }
    return queue
}

function pump() {
    const { QUEUE_CONCURRENCY } = getEnv()
    while (inline.running < QUEUE_CONCURRENCY && inline.pending.length) {
        const reportId = inline.pending.shift()
        inline.running++
        processReport(reportId)
            .catch((err) => logger.error({ err, reportId }, "in-process job crashed"))
            .finally(() => {
                inline.running--
                pump()
            })
    }
}

async function enqueueReport(reportId) {
    const id = String(reportId)
    if (mode() === "bullmq") {
        // a fresh job id every time, so retrying a failed report is never ignored as a duplicate
        await getQueue().add("generate", { reportId: id }, { jobId: `${id}-${Date.now()}` })
        return
    }
    inline.pending.push(id)
    setImmediate(pump)
}

/** In-process mode only: after a restart, queued and half-done reports are put back in line. */
async function recoverInterrupted() {
    await interviewReportModel.updateMany({ status: "processing" }, { $set: { status: "queued" } })
    const stuck = await interviewReportModel.find({ status: "queued" }).select("_id")
    stuck.forEach((doc) => inline.pending.push(String(doc._id)))
    if (stuck.length) logger.info({ count: stuck.length }, "re-queued interrupted reports")
    setImmediate(pump)
}

async function startWorker() {
    const env = getEnv()
    if (mode() === "inline") {
        await recoverInterrupted()
        logger.info("queue: in-process mode (set REDIS_URL to use Redis + BullMQ)")
        return
    }
    workerConnection = createRedis()
    worker = new Worker(QUEUE_NAME, (job) => processReport(job.data.reportId), {
        connection: workerConnection,
        concurrency: env.QUEUE_CONCURRENCY,
        // protects the AI quota no matter how many reports are waiting
        limiter: { max: env.AI_REQUESTS_PER_MINUTE, duration: 60_000 },
    })
    worker.on("failed", (job, err) => logger.error({ jobId: job?.id, err: err.message }, "job failed"))
    worker.on("error", (err) => logger.error({ err: err.message }, "worker error"))
    await worker.waitUntilReady()
    logger.info({ concurrency: env.QUEUE_CONCURRENCY }, "queue: BullMQ worker started")
}

async function getQueueStats() {
    if (mode() === "inline") {
        return { mode: "inline", waiting: inline.pending.length, active: inline.running }
    }
    const counts = await getQueue().getJobCounts("waiting", "active", "delayed", "failed")
    return { mode: "bullmq", ...counts }
}

async function closeQueue() {
    if (worker) await worker.close().catch(() => {})
    if (queue) await queue.close().catch(() => {})
    for (const conn of [queueConnection, workerConnection]) {
        if (conn) await conn.quit().catch(() => {})
    }
    worker = queue = queueConnection = workerConnection = null
}

module.exports = { enqueueReport, startWorker, getQueueStats, closeQueue, mode }
