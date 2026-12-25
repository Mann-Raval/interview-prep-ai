const mongoose = require("mongoose")
const { createFakeReportModel } = require("../helpers/fakeModels")
const { processReport } = require("../../src/queue/reportProcessor")

const REPORT = {
    matchScore: 81,
    title: "Backend Intern",
    technicalQuestions: [{ question: "q", intention: "i", answer: "a" }],
    behavioralQuestions: [{ question: "q", intention: "i", answer: "a" }],
    skillGaps: [{ skill: "Redis", severity: "high" }],
    preparationPlan: [{ day: 1, focus: "f", tasks: ["t"] }],
}

async function seed(Model, status = "queued") {
    return Model.create({
        user: new mongoose.Types.ObjectId(),
        resume: "r", selfDescription: "s", jobDescription: "j", status,
    })
}

describe("processReport", () => {
    let Model
    beforeEach(() => { Model = createFakeReportModel() })

    test("completes the report and stores the AI answer with metrics", async () => {
        const ai = { generateInterviewReport: jest.fn().mockResolvedValue({ data: REPORT, model: "m-1" }) }
        const { _id } = await seed(Model)

        const result = await processReport(_id, { Model, ai })

        expect(result).toMatchObject({ status: "completed", attempts: 1 })
        const saved = Model.__docs()[0]
        expect(saved).toMatchObject({ status: "completed", title: "Backend Intern", matchScore: 81, model: "m-1", attempts: 1 })
        expect(saved.completedAt).toBeInstanceOf(Date)
        expect(saved.durationMs).toBeGreaterThanOrEqual(0)
        expect(ai.generateInterviewReport).toHaveBeenCalledWith({ resume: "r", selfDescription: "s", jobDescription: "j" })
    })

    test("retries a busy AI service and records how many attempts it took", async () => {
        const ai = {
            generateInterviewReport: jest.fn()
                .mockRejectedValueOnce({ status: 429 })
                .mockRejectedValueOnce({ status: 503 })
                .mockResolvedValue({ data: REPORT, model: "m-1" }),
        }
        const { _id } = await seed(Model)

        const result = await processReport(_id, { Model, ai })

        expect(result).toMatchObject({ status: "completed", attempts: 3 })
        expect(Model.__docs()[0].attempts).toBe(3)
    })

    test("marks the report failed with a friendly message when retries run out", async () => {
        const ai = { generateInterviewReport: jest.fn().mockRejectedValue({ status: 503, message: "secret internal detail" }) }
        const { _id } = await seed(Model)

        const result = await processReport(_id, { Model, ai })

        expect(result).toMatchObject({ status: "failed", code: "AI_UNAVAILABLE" })
        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(3)
        const saved = Model.__docs()[0]
        expect(saved.status).toBe("failed")
        expect(saved.error).toEqual({ code: "AI_UNAVAILABLE", message: "The AI service is temporarily unavailable." })
        expect(JSON.stringify(saved.error)).not.toMatch(/secret/)
    })

    test("does not retry problems that retrying cannot fix", async () => {
        const ai = { generateInterviewReport: jest.fn().mockRejectedValue({ status: 401 }) }
        const { _id } = await seed(Model)

        await processReport(_id, { Model, ai })

        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(1)
        expect(Model.__docs()[0].error.code).toBe("AI_CONFIG")
    })

    test("skips a report that was deleted or is already finished", async () => {
        const ai = { generateInterviewReport: jest.fn() }
        const done = await seed(Model, "completed")

        expect(await processReport(done._id, { Model, ai })).toEqual({ skipped: true })
        expect(await processReport(new mongoose.Types.ObjectId(), { Model, ai })).toEqual({ skipped: true })
        expect(ai.generateInterviewReport).not.toHaveBeenCalled()
    })

    test("clears an old error when a retried report succeeds", async () => {
        const ai = { generateInterviewReport: jest.fn().mockResolvedValue({ data: REPORT, model: "m" }) }
        const { _id } = await seed(Model, "queued")
        await Model.updateOne({ _id }, { $set: { error: { code: "AI_BUSY", message: "x" } } })

        await processReport(_id, { Model, ai })

        expect(Model.__docs()[0].error).toBeUndefined()
    })
})
