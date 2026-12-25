const interviewReportModel = require("../models/interviewReport.model")
const { getEnv } = require("../config/env")
const AppError = require("../utils/AppError")

const DAY_MS = 24 * 60 * 60 * 1000

/*
 * Every report costs AI quota, so each user gets a rolling 24-hour allowance.
 * Failed reports do not count against it. The count comes from the database, so it
 * is correct across restarts and across several API servers.
 */
async function assertWithinDailyQuota(userId) {
    const limit = getEnv().DAILY_REPORT_LIMIT
    const since = new Date(Date.now() - DAY_MS)
    const used = await interviewReportModel.countDocuments({
        user: userId,
        createdAt: { $gte: since },
        status: { $ne: "failed" },
    })
    if (used >= limit) {
        throw new AppError(429, `Daily limit reached: ${limit} reports per 24 hours. Please try again later.`, "DAILY_LIMIT", { limit, used })
    }
    return { limit, used }
}

module.exports = { assertWithinDailyQuota }
