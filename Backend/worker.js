require("dotenv").config({ quiet: true })

// Standalone worker: processes queued reports. Run it next to (or instead of) the in-process worker.
const { getEnv } = require("./src/config/env")

try {
    getEnv()
} catch (err) {
    console.error(err.message)
    process.exit(1)
}

const logger = require("./src/config/logger")
const mongoose = require("mongoose")
const connectDB = require("./src/config/database")
const { startWorker, closeQueue } = require("./src/queue/reportQueue")

async function main() {
    if (!getEnv().REDIS_URL) throw new Error("REDIS_URL is required to run a standalone worker")
    await connectDB()
    await startWorker()

    const shutdown = async () => {
        await closeQueue()
        await mongoose.disconnect()
        process.exit(0)
    }
    process.on("SIGTERM", shutdown)
    process.on("SIGINT", shutdown)
}

main().catch((err) => {
    logger.fatal({ err }, "worker could not start")
    process.exit(1)
})
