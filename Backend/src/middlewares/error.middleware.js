const multer = require("multer")
const AppError = require("../utils/AppError")

function notFound(req, res) {
    res.status(404).json({ message: "Route not found.", code: "NOT_FOUND" })
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err)

    if (err instanceof AppError) {
        return res.status(err.status).json({ message: err.message, code: err.code, ...err.extra })
    }
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ message: "Resume must be 3 MB or smaller.", code: "FILE_TOO_LARGE" })
        }
        return res.status(400).json({ message: "The upload could not be processed.", code: "UPLOAD_ERROR" })
    }
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Invalid JSON in the request.", code: "BAD_JSON" })
    }
    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "The request is too large.", code: "TOO_LARGE" })
    }

    ;(req.log || console).error({ err }, "unhandled error")
    res.status(500).json({ message: "Something went wrong. Please try again.", code: "INTERNAL" })
}

module.exports = { notFound, errorHandler }
