const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/*
 * Runs fn() until it works, the error is not retryable, or attempts run out.
 * The wait grows exponentially (base, 2x, 4x ...) with random jitter, so many
 * failing jobs do not all retry at the same moment.
 * Resolves to { value, attempts }. On failure the thrown error gets an `attempts` field.
 */
async function withRetry(fn, { attempts = 3, baseMs = 1500, maxMs = 15000, isRetryable = () => true, onRetry, sleep = defaultSleep } = {}) {
    for (let attempt = 1; ; attempt++) {
        try {
            return { value: await fn(attempt), attempts: attempt }
        } catch (err) {
            if (attempt >= attempts || !isRetryable(err)) {
                err.attempts = attempt
                throw err
            }
            const ceiling = Math.min(maxMs, baseMs * 2 ** (attempt - 1))
            const wait = Math.round(ceiling / 2 + Math.random() * (ceiling / 2))
            onRetry?.(err, attempt, wait)
            await sleep(wait)
        }
    }
}

module.exports = { withRetry }
