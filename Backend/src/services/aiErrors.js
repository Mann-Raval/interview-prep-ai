const { z } = require("zod")

/*
 * Turns whatever the AI client throws into: should we retry, a stable code,
 * and a message that is safe and useful to show to the user.
 */
function classifyAIError(err) {
    const status = Number(err?.status ?? err?.code)
    const name = err?.name || ""
    const netCode = err?.cause?.code || err?.code

    if (name === "AbortError" || name === "TimeoutError") {
        return { retryable: true, code: "AI_TIMEOUT", message: "The AI took too long to respond." }
    }
    if (err instanceof z.ZodError || name === "ZodError" || err instanceof SyntaxError) {
        return { retryable: true, code: "AI_BAD_OUTPUT", message: "The AI returned an answer in an unexpected format." }
    }
    if (status === 429) {
        return { retryable: true, code: "AI_BUSY", message: "The AI service is busy right now." }
    }
    if (status >= 500 && status < 600) {
        return { retryable: true, code: "AI_UNAVAILABLE", message: "The AI service is temporarily unavailable." }
    }
    if (["ECONNRESET", "ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT"].includes(netCode) || /fetch failed/i.test(err?.message || "")) {
        return { retryable: true, code: "AI_NETWORK", message: "Could not reach the AI service." }
    }
    if (status === 401 || status === 403 || status === 404) {
        return { retryable: false, code: "AI_CONFIG", message: "The AI service is not set up correctly on our side." }
    }
    if (status === 400) {
        return { retryable: false, code: "AI_REJECTED", message: "The AI could not process this input. Try shortening the job description." }
    }
    return { retryable: false, code: "AI_UNKNOWN", message: "Something went wrong while generating the report." }
}

const isRetryableAIError = (err) => classifyAIError(err).retryable

module.exports = { classifyAIError, isRetryableAIError }
