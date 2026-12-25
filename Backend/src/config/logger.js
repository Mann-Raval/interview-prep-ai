const pino = require("pino")

function hasPretty() {
    try {
        require.resolve("pino-pretty")
        return true
    } catch {
        return false
    }
}

const level = process.env.LOG_LEVEL || (process.env.NODE_ENV === "test" ? "silent" : "info")

const logger = pino({
    level,
    redact: ["req.headers.cookie", "req.headers.authorization", "res.headers['set-cookie']"],
    ...(process.env.NODE_ENV === "development" && hasPretty()
        ? { transport: { target: "pino-pretty", options: { colorize: true, translateTime: "HH:MM:ss" } } }
        : {}),
})

module.exports = logger
