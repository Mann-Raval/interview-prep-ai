const IORedis = require("ioredis")
const { getEnv } = require("./env")
const logger = require("./logger")

/*
 * createRedis() makes a new connection. BullMQ workers need maxRetriesPerRequest: null,
 * so that is the default here. Use shared() for everything else.
 */
function createRedis(options = {}) {
    const { REDIS_URL } = getEnv()
    if (!REDIS_URL) return null
    const client = new IORedis(REDIS_URL, { maxRetriesPerRequest: null, ...options })
    client.on("error", (err) => logger.error({ err: err.message }, "redis error"))
    return client
}

let sharedClient = null
function shared() {
    if (!getEnv().REDIS_URL) return null
    if (!sharedClient) sharedClient = createRedis({ maxRetriesPerRequest: 3 })
    return sharedClient
}

async function closeShared() {
    if (sharedClient) {
        await sharedClient.quit().catch(() => {})
        sharedClient = null
    }
}

module.exports = { createRedis, shared, closeShared }
