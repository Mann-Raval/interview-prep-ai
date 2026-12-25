const { rateLimit, ipKeyGenerator } = require("express-rate-limit")
const { RedisStore } = require("rate-limit-redis")
const { shared } = require("../config/redis")

/*
 * Limits are counted in Redis when it is available, so they are shared by every API
 * server. Without Redis they are counted in memory (fine for one server and for tests).
 */
function makeStore(name) {
    const redis = shared()
    if (!redis) return undefined
    return new RedisStore({
        sendCommand: (...args) => redis.call(...args),
        prefix: `rl:${name}:`,
    })
}

const byUserOrIp = (req) => (req.user?.id ? `user:${req.user.id}` : ipKeyGenerator(req.ip))

function limiter(name, { windowMs, limit, message, keyGenerator, skipSuccessfulRequests = false }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        skipSuccessfulRequests,
        keyGenerator: keyGenerator || ((req) => ipKeyGenerator(req.ip)),
        store: makeStore(name),
        handler: (req, res) => {
            const retryAfter = Math.ceil(windowMs / 1000)
            res.status(429).json({ message, code: "RATE_LIMITED", retryAfterSeconds: retryAfter })
        },
    })
}

// created per app so tests can build several apps without sharing counters
function createLimiters() {
    return {
        api: limiter("api", {
            windowMs: 15 * 60 * 1000,
            limit: 600,
            message: "Too many requests. Please slow down.",
        }),
        auth: limiter("auth", {
            windowMs: 15 * 60 * 1000,
            limit: 20,
            skipSuccessfulRequests: true,
            message: "Too many attempts. Please wait a few minutes and try again.",
        }),
        generate: limiter("generate", {
            windowMs: 60 * 1000,
            limit: 3,
            keyGenerator: byUserOrIp,
            message: "You are creating reports too quickly. Please wait a minute.",
        }),
        pdf: limiter("pdf", {
            windowMs: 10 * 60 * 1000,
            limit: 6,
            keyGenerator: byUserOrIp,
            message: "Too many resume downloads. Please wait a few minutes.",
        }),
    }
}

module.exports = { createLimiters }
