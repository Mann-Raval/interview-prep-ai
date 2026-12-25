require("dotenv").config({ quiet: true })

const { getEnv } = require("./src/config/env")

let env
try {
    env = getEnv() // stops here with a clear message if the configuration is wrong
} catch (err) {
    console.error(err.message)
    process.exit(1)
}

const logger = require("./src/config/logger")
const mongoose = require("mongoose")
const createApp = require("./src/app")
const connectDB = require("./src/config/database")
const { startWorker, closeQueue } = require("./src/queue/reportQueue")
const { closeShared } = require("./src/config/redis")
const { closeBrowser } = require("./src/services/pdf.service")

async function main() {
    await connectDB()

    // by default the API also runs the worker; in production run `npm run worker` separately
    // and set WORKER_IN_PROCESS=false on the API
    if (env.WORKER_IN_PROCESS === "true") await startWorker()

    const server = createApp().listen(env.PORT, () => logger.info({ port: env.PORT }, "server running"))

    let closing = false
    const shutdown = async (signal) => {
        if (closing) return
        closing = true
        logger.info({ signal }, "shutting down")
        server.close()
        await closeQueue()
        await closeShared()
        await closeBrowser()
        await mongoose.disconnect()
        process.exit(0)
    }
    process.on("SIGTERM", () => shutdown("SIGTERM"))
    process.on("SIGINT", () => shutdown("SIGINT"))
}

main().catch((err) => {
    logger.fatal({ err }, "could not start the server")
    process.exit(1)
})
