/*
 * Needs a real Redis. Run with:  TEST_REDIS_URL=redis://127.0.0.1:6379/15 npm test
 * Without TEST_REDIS_URL these tests are skipped (CI starts a Redis service for them).
 */
jest.mock("../../src/models/interviewReport.model", () => require("../helpers/fakeModels").createFakeReportModel())
jest.mock("../../src/models/user.model", () => require("../helpers/fakeModels").createFakeUserModel())
jest.mock("../../src/models/blacklist.model", () => ({ findOne: jest.fn().mockResolvedValue(null), create: jest.fn() }))
jest.mock("../../src/services/ai.service", () => ({ generateInterviewReport: jest.fn(), generateResumeHtml: jest.fn() }))

const REDIS_URL = process.env.TEST_REDIS_URL
const suite = REDIS_URL ? describe : describe.skip

suite("BullMQ queue and Redis rate limits (real Redis)", () => {
    const IORedis = require("ioredis")
    const { Worker } = require("bullmq")
    const request = require("supertest")
    const mongoose = require("mongoose")
    const { resetEnvCache } = require("../../src/config/env")
    const reportModel = require("../../src/models/interviewReport.model")
    const ai = require("../../src/services/ai.service")
    const { processReport } = require("../../src/queue/reportProcessor")

    const REPORT = {
        matchScore: 70, title: "Intern",
        technicalQuestions: [], behavioralQuestions: [], skillGaps: [], preparationPlan: [],
    }
    let redis, queueModule

    const seed = () => reportModel.create({ user: new mongoose.Types.ObjectId(), resume: "r", selfDescription: "s", jobDescription: "j", status: "queued" })
    const waitFor = async (check, ms = 5000) => {
        const end = Date.now() + ms
        while (Date.now() < end) {
            if (await check()) return
            await new Promise((r) => setTimeout(r, 25))
        }
        throw new Error("timed out waiting for condition")
    }
    const allWith = (status) => reportModel.__docs().every((d) => d.status === status)

    beforeAll(async () => {
        process.env.REDIS_URL = REDIS_URL
        resetEnvCache()
        redis = new IORedis(REDIS_URL)
        await redis.flushdb()
        queueModule = require("../../src/queue/reportQueue")
    })

    beforeEach(() => {
        reportModel.__reset()
        ai.generateInterviewReport.mockReset().mockResolvedValue({ data: REPORT, model: "m" })
    })

    afterAll(async () => {
        await queueModule.closeQueue()
        await require("../../src/config/redis").closeShared()
        await redis.flushdb()
        await redis.quit()
        delete process.env.REDIS_URL
        resetEnvCache()
    })

    test("runs in BullMQ mode when REDIS_URL is set", () => {
        expect(queueModule.mode()).toBe("bullmq")
    })

    test("jobs are processed by the worker and the report completes", async () => {
        await queueModule.startWorker()
        const reports = await Promise.all([seed(), seed(), seed()])

        for (const r of reports) await queueModule.enqueueReport(r._id)
        await waitFor(() => allWith("completed"))

        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(3)
        const stats = await queueModule.getQueueStats()
        expect(stats).toMatchObject({ mode: "bullmq", waiting: 0, active: 0 })
    })

    test("a transient AI error is retried inside the job", async () => {
        ai.generateInterviewReport.mockReset()
            .mockRejectedValueOnce({ status: 503 })
            .mockResolvedValue({ data: REPORT, model: "m" })
        const r = await seed()

        await queueModule.enqueueReport(r._id)
        await waitFor(() => allWith("completed"))

        expect(reportModel.__docs()[0].attempts).toBe(2)
    })

    test("two workers share the queue and every job runs exactly once", async () => {
        const secondConnection = new IORedis(REDIS_URL, { maxRetriesPerRequest: null })
        const second = new Worker("report-generation", (job) => processReport(job.data.reportId), {
            connection: secondConnection,
            concurrency: 2,
        })
        await second.waitUntilReady()
        ai.generateInterviewReport.mockImplementation(async () => {
            await new Promise((r) => setTimeout(r, 30))
            return { data: REPORT, model: "m" }
        })

        const reports = await Promise.all(Array.from({ length: 8 }, seed))
        for (const r of reports) await queueModule.enqueueReport(r._id)
        await waitFor(() => allWith("completed"))

        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(8)
        await second.close()
        await secondConnection.quit()
    })

    test("rate-limit counters live in Redis, so every API server shares them", async () => {
        const createApp = require("../../src/app")
        const app = createApp()
        let last
        for (let i = 0; i < 21; i++) {
            last = await request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "wrong-wrong" })
        }
        expect(last.status).toBe(429)
        expect(await redis.keys("rl:auth:*")).not.toHaveLength(0)

        // a second app instance (like a second server) sees the same counter
        const other = await request(createApp()).post("/api/auth/login").send({ email: "nobody@example.com", password: "wrong-wrong" })
        expect(other.status).toBe(429)
    })

    test("the health endpoint reports Redis and the queue", async () => {
        const res = await request(require("../../src/app")()).get("/health")
        expect(res.body).toMatchObject({ redis: "ok", queue: { mode: "bullmq" } })
    })
})
