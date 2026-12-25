const mongoose = require("mongoose")
const { getEnv } = require("./env")
const logger = require("./logger")

async function connectDB() {
    await mongoose.connect(getEnv().MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    logger.info("connected to MongoDB")
}

module.exports = connectDB
