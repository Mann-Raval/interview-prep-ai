const crypto = require("crypto")

const normalise = (text = "") => String(text).replace(/\s+/g, " ").trim().toLowerCase()

/** Same resume + job + self description (ignoring spacing and case) gives the same hash. */
function computeInputHash({ resume, jobDescription, selfDescription }) {
    const joined = [resume, jobDescription, selfDescription].map(normalise).join("\u0000")
    return crypto.createHash("sha256").update(joined).digest("hex")
}

module.exports = { computeInputHash, normalise }
