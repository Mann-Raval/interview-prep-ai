const { z } = require("zod")

const generateReportSchema = z.object({
    jobDescription: z
        .string({ error: "Please paste a job description." })
        .trim()
        .min(30, "The job description is too short (at least 30 characters).")
        .max(8000, "The job description is too long (8,000 characters at most)."),
    selfDescription: z
        .string({ error: "Please add a short self-description." })
        .trim()
        .min(1, "Please add a short self-description.")
        .max(3000, "The self-description is too long (3,000 characters at most)."),
    force: z.enum(["true", "false"]).optional(),
})

const MIN_RESUME_CHARS = 200
const MAX_RESUME_CHARS = 20000

module.exports = { generateReportSchema, MIN_RESUME_CHARS, MAX_RESUME_CHARS }
