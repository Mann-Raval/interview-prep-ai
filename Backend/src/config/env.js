const { z } = require("zod")

/*
 * All configuration is read and validated in one place. If something is missing or
 * wrong, the server stops at startup with a clear message instead of failing later.
 */
const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    MONGO_URI: z.string({ error: "MONGO_URI is required" }).min(1, "MONGO_URI is required"),
    JWT_SECRET: z.string({ error: "JWT_SECRET is required" }).min(16, "JWT_SECRET must be at least 16 characters"),
    GOOGLE_GENAI_API_KEY: z.string({ error: "GOOGLE_GENAI_API_KEY is required" }).min(1, "GOOGLE_GENAI_API_KEY is required"),
    GEMINI_MODEL: z.string().default("gemini-3.5-flash-lite"),
    AI_TIMEOUT_MS: z.coerce.number().int().positive().default(60000),
    AI_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(6).default(3),
    AI_RETRY_BASE_MS: z.coerce.number().int().min(1).default(1500),

    // Redis is optional: without it the app uses an in-process queue and in-memory rate limits.
    REDIS_URL: z.string().optional(),
    WORKER_IN_PROCESS: z.enum(["true", "false"]).default("true"),
    QUEUE_CONCURRENCY: z.coerce.number().int().min(1).max(20).default(2),
    AI_REQUESTS_PER_MINUTE: z.coerce.number().int().positive().default(20),

    CLIENT_ORIGIN: z.string().default("http://localhost:5173"),
    DAILY_REPORT_LIMIT: z.coerce.number().int().positive().default(10),
    LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).optional(),
})

function loadEnv(source = process.env) {
    const result = schema.safeParse(source)
    if (!result.success) {
        const lines = result.error.issues.map((i) => `  - ${i.path.join(".") || "env"}: ${i.message}`)
        throw new Error(`Invalid environment configuration:\n${lines.join("\n")}`)
    }
    const env = result.data
    return { ...env, REDIS_URL: env.REDIS_URL || undefined }
}

let cached = null
function getEnv() {
    if (!cached) cached = loadEnv()
    return cached
}

function resetEnvCache() {
    cached = null
}

module.exports = { loadEnv, getEnv, resetEnvCache }
