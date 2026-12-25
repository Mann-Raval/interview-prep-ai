const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")

/** `limiters` come from createLimiters(), so each app instance owns its counters. */
function createInterviewRouter(limiters) {
    const router = express.Router()

    // every route here needs a logged-in user (also gives the limiters a user id to count by)
    router.use(authMiddleware.authUser)

    /** POST /api/interview/ — queue a new report (resume PDF + job description + self description). */
    router.post("/", limiters.generate, upload.single("resume"), interviewController.generateInterViewReportController)

    /** GET /api/interview/ — all reports of the logged in user. */
    router.get("/", interviewController.getAllInterviewReportsController)

    /** GET /api/interview/report/:interviewId — one report, including its status. */
    router.get("/report/:interviewId", interviewController.getInterviewReportByIdController)

    /** POST /api/interview/report/:interviewId/retry — queue a failed report again. */
    router.post("/report/:interviewId/retry", limiters.generate, interviewController.retryReportController)

    /** DELETE /api/interview/report/:interviewId */
    router.delete("/report/:interviewId", interviewController.deleteInterviewReportController)

    /** GET /api/interview/resume/pdf/:interviewReportId — tailored resume as a PDF. */
    router.get("/resume/pdf/:interviewReportId", limiters.pdf, interviewController.generateResumePdfController)

    return router
}

module.exports = createInterviewRouter
