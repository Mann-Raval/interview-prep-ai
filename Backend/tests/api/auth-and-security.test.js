jest.mock("../../src/models/user.model", () => require("../helpers/fakeModels").createFakeUserModel())
jest.mock("../../src/models/blacklist.model", () => ({
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockResolvedValue({}),
}))
jest.mock("../../src/models/interviewReport.model", () => require("../helpers/fakeModels").createFakeReportModel())

const request = require("supertest")
const createApp = require("../../src/app")
const userModel = require("../../src/models/user.model")
const blacklist = require("../../src/models/blacklist.model")

let app
beforeEach(() => {
    userModel.__reset()
    blacklist.create.mockClear()
    app = createApp()
})

const register = (body = {}) =>
    request(app).post("/api/auth/register").send({ username: "mann", email: "Mann@Example.com", password: "correct-horse", ...body })

describe("registration and login", () => {
    test("register creates an account and sets a safe cookie", async () => {
        const res = await register()
        expect(res.status).toBe(201)
        expect(res.body).toMatchObject({ username: "mann", email: "mann@example.com" })
        expect(res.body).not.toHaveProperty("password")
        const cookie = res.headers["set-cookie"][0]
        expect(cookie).toMatch(/token=/)
        expect(cookie).toMatch(/HttpOnly/i)
        expect(cookie).toMatch(/SameSite=Lax/i)
    })

    test("the same email cannot register twice", async () => {
        await register()
        const again = await register({ username: "other" })
        expect(again.status).toBe(400)
    })

    test.each([
        [{ password: "short" }, /at least 8/],
        [{ email: "not-an-email" }, /valid email/],
        [{ username: "ab" }, /at least 3/],
    ])("register rejects %j", async (bad, message) => {
        const res = await register(bad)
        expect(res.status).toBe(400)
        expect(res.body.message).toMatch(message)
    })

    test("login works, and a wrong password gives the same answer as an unknown email", async () => {
        await register()
        const ok = await request(app).post("/api/auth/login").send({ email: "mann@example.com", password: "correct-horse" })
        const wrongPassword = await request(app).post("/api/auth/login").send({ email: "mann@example.com", password: "nope-nope" })
        const unknownEmail = await request(app).post("/api/auth/login").send({ email: "ghost@example.com", password: "nope-nope" })

        expect(ok.status).toBe(200)
        expect(wrongPassword.status).toBe(401)
        expect(unknownEmail.status).toBe(401)
        expect(wrongPassword.body.message).toBe(unknownEmail.body.message)
    })

    test("a NoSQL-injection style login is rejected before reaching the database", async () => {
        await register()
        const res = await request(app).post("/api/auth/login").send({ email: { $gt: "" }, password: { $gt: "" } })
        expect(res.status).toBe(400)
    })

    test("repeated failed logins are rate limited", async () => {
        const statuses = []
        for (let i = 0; i < 22; i++) {
            statuses.push((await request(app).post("/api/auth/login").send({ email: "x@example.com", password: "wrong-wrong" })).status)
        }
        expect(statuses[0]).toBe(401)
        expect(statuses.at(-1)).toBe(429)
    })

    test("logout blacklists the token and clears the cookie", async () => {
        const reg = await register()
        const cookie = reg.headers["set-cookie"][0].split(";")[0]
        const res = await request(app).post("/api/auth/logout").set("Cookie", cookie)
        expect(res.status).toBe(200)
        expect(blacklist.create).toHaveBeenCalledWith({ token: cookie.replace("token=", "") })
        expect(res.headers["set-cookie"][0]).toMatch(/token=;/)
    })

    test("get-me needs a login and returns the user", async () => {
        const anon = await request(app).get("/api/auth/get-me")
        expect(anon.status).toBe(401)
        const reg = await register()
        const me = await request(app).get("/api/auth/get-me").set("Cookie", reg.headers["set-cookie"][0].split(";")[0])
        expect(me.body.user).toMatchObject({ username: "mann" })
    })
})

describe("security basics", () => {
    test("sends hardening headers and hides the framework", async () => {
        const res = await request(app).get("/api/auth/get-me")
        expect(res.headers["x-content-type-options"]).toBe("nosniff")
        expect(res.headers["x-powered-by"]).toBeUndefined()
    })

    test("only the configured frontend origin is allowed by CORS", async () => {
        const good = await request(app).get("/health").set("Origin", "http://localhost:5173")
        const bad = await request(app).get("/health").set("Origin", "https://evil.example")
        expect(good.headers["access-control-allow-origin"]).toBe("http://localhost:5173")
        expect(bad.headers["access-control-allow-origin"]).toBeUndefined()
    })

    test("every response carries a request id for tracing", async () => {
        const res = await request(app).get("/api/nothing-here")
        expect(res.headers["x-request-id"]).toBeTruthy()
        expect(res.status).toBe(404)
        expect(res.body.code).toBe("NOT_FOUND")
    })

    test("oversized JSON bodies are refused", async () => {
        const res = await request(app).post("/api/auth/login").send({ email: "a@b.co", password: "x".repeat(200_000) })
        expect(res.status).toBe(413)
    })

    test("broken JSON gets a clean 400", async () => {
        const res = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{not json")
        expect(res.status).toBe(400)
        expect(res.body.code).toBe("BAD_JSON")
    })

    test("errors never leak stack traces", async () => {
        const res = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{not json")
        expect(JSON.stringify(res.body)).not.toMatch(/at .*\.js|node_modules/)
    })
})
