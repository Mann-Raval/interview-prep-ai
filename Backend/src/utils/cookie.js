const { getEnv } = require("../config/env")

/** One place for the login cookie settings (must be identical when setting and clearing). */
function cookieOptions() {
    return {
        httpOnly: true,
        secure: getEnv().NODE_ENV === "production",
        sameSite: "lax",
    }
}

module.exports = { cookieOptions }
