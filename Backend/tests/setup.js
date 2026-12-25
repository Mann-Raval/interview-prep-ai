// Runs before every test file: safe, fast defaults. Nothing here talks to a real database or the AI.
process.env.NODE_ENV = "test"
process.env.MONGO_URI = "mongodb://localhost:27017/test"
process.env.JWT_SECRET = "test-secret-test-secret-123"
process.env.GOOGLE_GENAI_API_KEY = "test-key"
process.env.AI_MAX_ATTEMPTS = "3"
process.env.AI_RETRY_BASE_MS = "1"
process.env.DAILY_REPORT_LIMIT = "2"
process.env.CLIENT_ORIGIN = "http://localhost:5173"
delete process.env.REDIS_URL
