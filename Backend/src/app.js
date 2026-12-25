const crypto = require("crypto")
const express = require("express")
const cookieParser = require("cookie-parser")
const helmet = require("helmet")
const cors = require("cors")
const pinoHttp = require("pino-http")
const mongoose = require("mongoose")
const logger = require("./config/logger")
const { getEnv } = require("./config/env")
const { shared } = require("./config/redis")
const { createLimiters } = require("./middlewares/rateLimit.middleware")
const { notFound, errorHandler } = require("./middlewares/error.middleware")
const createAuthRouter = require("./routes/auth.route")
const createInterviewRouter = require("./routes/interview.routes")
const { getQueueStats } = require("./queue/reportQueue")

async function health(req, res) {
    const db = mongoose.connection.readyState === 1
    let redis = "disabled"
    const client = shared()
    if (client) {
        try {
            await client.ping()
            redis = "ok"
        } catch {
            redis = "down"
        }
    }
    const queue = await getQueueStats().catch(() => null)
    const healthy = db && redis !== "down"
    res.status(healthy ? 200 : 503).json({ status: healthy ? "ok" : "degraded", db: db ? "ok" : "down", redis, queue })
}

function createApp() {
    const env = getEnv()
    const app = express()
    const limiters = createLimiters()

    // behind a reverse proxy (nginx, a cloud load balancer) the real client IP is in X-Forwarded-For
    if (env.NODE_ENV === "production") app.set("trust proxy", 1)

    app.use(
        pinoHttp({
            logger,
            genReqId: (req, res) => {
                const id = req.headers["x-request-id"] || crypto.randomUUID()
                res.setHeader("X-Request-Id", id)
                return id
            },
            autoLogging: { ignore: (req) => req.url === "/health" },
        })
    )
    app.use(helmet())
    // CLIENT_ORIGIN may list several origins separated by commas
    const allowedOrigins = env.CLIENT_ORIGIN.split(",").map((o) => o.trim()).filter(Boolean)
    app.use(
        cors({
            origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
            credentials: true,
        })
    )

    app.get("/health", health)

    app.use("/api", limiters.api)
    app.use(express.json({ limit: "100kb" }))
    app.use(cookieParser())
    app.use("/api/auth", createAuthRouter(limiters))
    app.use("/api/interview", createInterviewRouter(limiters))

    app.use(notFound)
    app.use(errorHandler)
    return app
}

module.exports = createApp
