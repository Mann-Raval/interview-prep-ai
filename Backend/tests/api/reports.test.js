jest.mock("../../src/models/interviewReport.model", () => require("../helpers/fakeModels").createFakeReportModel())
jest.mock("../../src/models/user.model", () => require("../helpers/fakeModels").createFakeUserModel())
jest.mock("../../src/models/blacklist.model", () => ({
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({}),
}))
jest.mock("../../src/services/ai.service", () => ({
    ...jest.requireActual("../../src/services/ai.service"),
    generateInterviewReport: jest.fn(),
    generateResumeHtml: jest.fn(),
}))
jest.mock("../../src/services/pdf.service", () => ({ renderPdf: jest.fn(), closeBrowser: jest.fn() }))

const request = require("supertest")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")
const createApp = require("../../src/app")
const reportModel = require("../../src/models/interviewReport.model")
const userModel = require("../../src/models/user.model")
const ai = require("../../src/services/ai.service")
const pdfService = require("../../src/services/pdf.service")
const { makePdf, RESUME_LINES } = require("../helpers/makePdf")

const REPORT = {
    matchScore: 77,
    title: "Backend Intern",
    technicalQuestions: [{ question: "What is a queue?", intention: "basics", answer: "explain" }],
    behavioralQuestions: [{ question: "A hard bug?", intention: "debugging", answer: "STAR" }],
    skillGaps: [{ skill: "Redis", severity: "high" }],
    preparationPlan: [{ day: 1, focus: "Redis", tasks: ["read docs"] }],
}
const JD = "We need a backend intern who knows Node.js, Express, MongoDB and wants to learn Redis and queues."

const newUserId = () => String(new mongoose.Types.ObjectId())
const cookieFor = (id) => [`token=${jwt.sign({ id, username: "tester" }, process.env.JWT_SECRET)}`]

function submit(app, cookie, { jd = JD, self = "I build web apps.", pdf = makePdf(RESUME_LINES), fields = {} } = {}) {
    let req = request(app).post("/api/interview").set("Cookie", cookie).field("jobDescription", jd).field("selfDescription", self)
    Object.entries(fields).forEach(([k, v]) => { req = req.field(k, v) })
    return pdf ? req.attach("resume", pdf, { filename: "resume.pdf", contentType: "application/pdf" }) : req
}

async function waitForStatus(app, cookie, id, wanted) {
    for (let i = 0; i < 100; i++) {
        const res = await request(app).get(`/api/interview/report/${id}`).set("Cookie", cookie)
        if (res.body.interviewReport?.status === wanted) return res
        await new Promise((r) => setTimeout(r, 20))
    }
    throw new Error(`report never reached status "${wanted}"`)
}

let app, userId, cookie

beforeEach(() => {
    reportModel.__reset()
    userModel.__reset()
    ai.generateInterviewReport.mockReset().mockResolvedValue({ data: REPORT, model: "test-model" })
    ai.generateResumeHtml.mockReset().mockResolvedValue("<html><body>Resume</body></html>")
    pdfService.renderPdf.mockReset().mockResolvedValue(Buffer.from("%PDF-1.4 fake"))
    app = createApp() // a new app per test, so rate-limit counters start from zero
    userId = newUserId()
    cookie = cookieFor(userId)
})

describe("creating a report", () => {
    test("needs a login", async () => {
        const res = await request(app).post("/api/interview")
        expect(res.status).toBe(401)
    })

    test("queues the report, then it completes in the background", async () => {
        const res = await submit(app, cookie)
        expect(res.status).toBe(202)
        expect(res.body.interviewReport.status).toBe("queued")

        const done = await waitForStatus(app, cookie, res.body.interviewReport.id, "completed")
        expect(done.body.interviewReport).toMatchObject({ title: "Backend Intern", matchScore: 77, model: "test-model" })
        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(1)
    })

    test("the AI receives the text extracted from the PDF", async () => {
        const res = await submit(app, cookie)
        await waitForStatus(app, cookie, res.body.interviewReport.id, "completed")
        expect(ai.generateInterviewReport.mock.calls[0][0].resume).toContain("JWT authentication")
    })

    test("the saved report does not expose the resume text or hash", async () => {
        const res = await submit(app, cookie)
        const done = await waitForStatus(app, cookie, res.body.interviewReport.id, "completed")
        expect(done.body.interviewReport).not.toHaveProperty("resume")
        expect(done.body.interviewReport).not.toHaveProperty("inputHash")
    })

    test("rejects a request without a file", async () => {
        const res = await submit(app, cookie, { pdf: null })
        expect(res.status).toBe(400)
        expect(res.body.code).toBe("NO_FILE")
    })

    test("rejects a file that only claims to be a PDF", async () => {
        const res = await submit(app, cookie, { pdf: Buffer.from("<html>definitely not a pdf</html>") })
        expect(res.status).toBe(400)
        expect(res.body.code).toBe("BAD_FILE")
    })

    test("rejects a PDF with no readable text", async () => {
        const res = await submit(app, cookie, { pdf: makePdf(["hi"]) })
        expect(res.status).toBe(422)
        expect(res.body.code).toBe("PDF_NO_TEXT")
    })

    test("rejects a PDF bigger than 3 MB", async () => {
        const big = Buffer.concat([makePdf(RESUME_LINES), Buffer.alloc(3.2 * 1024 * 1024)])
        const res = await submit(app, cookie, { pdf: big })
        expect(res.status).toBe(413)
        expect(res.body.code).toBe("FILE_TOO_LARGE")
    })

    test("rejects a missing or too short job description", async () => {
        const res = await submit(app, cookie, { jd: "too short" })
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(/too short/)
    })
})

describe("duplicate inputs and quotas", () => {
    test("the same inputs return the existing report instead of calling the AI again", async () => {
        const first = await submit(app, cookie)
        await waitForStatus(app, cookie, first.body.interviewReport.id, "completed")

        const second = await submit(app, cookie)

        expect(second.status).toBe(200)
        expect(second.body.cached).toBe(true)
        expect(second.body.interviewReport.id).toBe(first.body.interviewReport.id)
        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(1)
    })

    test("force=true creates a fresh report", async () => {
        const first = await submit(app, cookie)
        await waitForStatus(app, cookie, first.body.interviewReport.id, "completed")

        const second = await submit(app, cookie, { fields: { force: "true" } })

        expect(second.status).toBe(202)
        expect(second.body.interviewReport.id).not.toBe(first.body.interviewReport.id)
    })

    test("the cache is per user: another user's identical inputs are not reused", async () => {
        const first = await submit(app, cookie)
        await waitForStatus(app, cookie, first.body.interviewReport.id, "completed")

        const other = await submit(app, cookieFor(newUserId()))

        expect(other.status).toBe(202)
        expect(ai.generateInterviewReport).toHaveBeenCalledTimes(2)
    })

    test("stops at the daily limit with a clear message", async () => {
        // the test setup allows 2 reports per day
        await submit(app, cookie, { jd: JD + " one" })
        await submit(app, cookie, { jd: JD + " two" })

        const third = await submit(app, cookie, { jd: JD + " three" })

        expect(third.status).toBe(429)
        expect(third.body.code).toBe("DAILY_LIMIT")
        expect(third.body.message).toMatch(/2 reports per 24 hours/)
    })

    test("failed reports do not use up the daily allowance", async () => {
        ai.generateInterviewReport.mockRejectedValue({ status: 401 })
        const a = await submit(app, cookie, { jd: JD + " one" })
        await waitForStatus(app, cookie, a.body.interviewReport.id, "failed")
        const b = await submit(app, cookie, { jd: JD + " two" })
        await waitForStatus(app, cookie, b.body.interviewReport.id, "failed")

        const c = await submit(app, cookie, { jd: JD + " three" })

        expect(c.status).toBe(202)
    })

    test("a burst of requests hits the per-minute limiter", async () => {
        const statuses = []
        for (let i = 0; i < 4; i++) statuses.push((await submit(app, cookie)).status)

        expect(statuses.slice(0, 3)).not.toContain(429)
        expect(statuses[3]).toBe(429)
    })
})

describe("failures and retry", () => {
    test("a busy AI is retried and the report still completes", async () => {
        ai.generateInterviewReport
            .mockRejectedValueOnce({ status: 429 })
            .mockResolvedValue({ data: REPORT, model: "test-model" })

        const res = await submit(app, cookie)
        const done = await waitForStatus(app, cookie, res.body.interviewReport.id, "completed")

        expect(done.body.interviewReport.attempts).toBe(2)
    })

    test("a permanent failure becomes a failed report with a friendly reason", async () => {
        ai.generateInterviewReport.mockRejectedValue({ status: 503 })

        const res = await submit(app, cookie)
        const failed = await waitForStatus(app, cookie, res.body.interviewReport.id, "failed")

        expect(failed.body.interviewReport.error).toEqual({
            code: "AI_UNAVAILABLE",
            message: "The AI service is temporarily unavailable.",
        })
    })

    test("a failed report can be retried", async () => {
        ai.generateInterviewReport.mockRejectedValueOnce({ status: 401 })
        const res = await submit(app, cookie)
        const id = res.body.interviewReport.id
        await waitForStatus(app, cookie, id, "failed")

        const retry = await request(app).post(`/api/interview/report/${id}/retry`).set("Cookie", cookie)

        expect(retry.status).toBe(202)
        const done = await waitForStatus(app, cookie, id, "completed")
        expect(done.body.interviewReport.error).toBeUndefined()
    })

    test("only failed reports can be retried", async () => {
        const res = await submit(app, cookie)
        const id = res.body.interviewReport.id
        await waitForStatus(app, cookie, id, "completed")

        const retry = await request(app).post(`/api/interview/report/${id}/retry`).set("Cookie", cookie)

        expect(retry.status).toBe(409)
    })
})

describe("who can see what", () => {
    let id
    beforeEach(async () => {
        const res = await submit(app, cookie)
        id = res.body.interviewReport.id
        await waitForStatus(app, cookie, id, "completed")
    })

    test("another user gets 404 for read, delete, retry and PDF", async () => {
        const other = cookieFor(newUserId())
        const checks = await Promise.all([
            request(app).get(`/api/interview/report/${id}`).set("Cookie", other),
            request(app).delete(`/api/interview/report/${id}`).set("Cookie", other),
            request(app).post(`/api/interview/report/${id}/retry`).set("Cookie", other),
            request(app).get(`/api/interview/resume/pdf/${id}`).set("Cookie", other),
        ])
        checks.forEach((res) => expect(res.status).toBe(404))
        expect(reportModel.__docs()).toHaveLength(1)
    })

    test("a malformed id is a 404, not a server error", async () => {
        const res = await request(app).get("/api/interview/report/not-an-id").set("Cookie", cookie)
        expect(res.status).toBe(404)
    })

    test("the list shows only my reports, without the heavy fields", async () => {
        await submit(app, cookieFor(newUserId()))
        const res = await request(app).get("/api/interview").set("Cookie", cookie)
        expect(res.body.interviewReports).toHaveLength(1)
        expect(res.body.interviewReports[0]).not.toHaveProperty("resume")
        expect(res.body.interviewReports[0]).not.toHaveProperty("technicalQuestions")
    })

    test("deleting removes the report", async () => {
        const del = await request(app).delete(`/api/interview/report/${id}`).set("Cookie", cookie)
        expect(del.status).toBe(200)
        const get = await request(app).get(`/api/interview/report/${id}`).set("Cookie", cookie)
        expect(get.status).toBe(404)
    })
})

describe("tailored resume PDF", () => {
    test("returns a PDF for a completed report", async () => {
        const res = await submit(app, cookie)
        const id = res.body.interviewReport.id
        await waitForStatus(app, cookie, id, "completed")

        const pdf = await request(app).get(`/api/interview/resume/pdf/${id}`).set("Cookie", cookie)

        expect(pdf.status).toBe(200)
        expect(pdf.headers["content-type"]).toMatch(/application\/pdf/)
        expect(pdf.headers["content-disposition"]).toMatch(/attachment/)
        expect(pdfService.renderPdf).toHaveBeenCalledWith("<html><body>Resume</body></html>")
    })

    test("is refused while the report is not finished", async () => {
        ai.generateInterviewReport.mockImplementation(() => new Promise(() => {})) // never finishes
        const res = await submit(app, cookie)

        const pdf = await request(app).get(`/api/interview/resume/pdf/${res.body.interviewReport.id}`).set("Cookie", cookie)

        expect(pdf.status).toBe(409)
        expect(ai.generateResumeHtml).not.toHaveBeenCalled()
    })

    test("a failing AI gives a clean 502, not a crash", async () => {
        const res = await submit(app, cookie)
        const id = res.body.interviewReport.id
        await waitForStatus(app, cookie, id, "completed")
        ai.generateResumeHtml.mockRejectedValue({ status: 503 })

        const pdf = await request(app).get(`/api/interview/resume/pdf/${id}`).set("Cookie", cookie)

        expect(pdf.status).toBe(502)
        expect(pdf.body.code).toBe("AI_FAILED")
    })
})
