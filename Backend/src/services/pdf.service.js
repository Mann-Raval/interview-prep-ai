const logger = require("../config/logger")

/*
 * Renders resume HTML to a PDF with a headless browser.
 * - One browser is started lazily and reused (starting Chrome for every request is slow).
 * - At most MAX_PARALLEL pages render at once.
 * - The HTML comes from an AI model, so treat it as untrusted: JavaScript is off and every
 *   network request is blocked, so it cannot call internal services or load remote content.
 */
const MAX_PARALLEL = 2
let browserPromise = null
let active = 0
const waiting = []

function getBrowser() {
    if (!browserPromise) {
        const puppeteer = require("puppeteer") // loaded on first use: faster startup, easier testing
        browserPromise = puppeteer
            .launch({
                headless: true,
                executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
                args: process.env.PUPPETEER_NO_SANDBOX === "true" ? ["--no-sandbox", "--disable-setuid-sandbox"] : [],
            })
            .then((browser) => {
                browser.on("disconnected", () => {
                    browserPromise = null
                })
                return browser
            })
            .catch((err) => {
                browserPromise = null
                throw err
            })
    }
    return browserPromise
}

const acquire = () =>
    new Promise((resolve) => {
        if (active < MAX_PARALLEL) {
            active++
            resolve()
        } else waiting.push(resolve)
    })

const release = () => {
    const next = waiting.shift()
    if (next) next()
    else active--
}

async function renderPdf(html) {
    await acquire()
    try {
        const browser = await getBrowser()
        const page = await browser.newPage()
        try {
            await page.setJavaScriptEnabled(false)
            await page.setRequestInterception(true)
            page.on("request", (request) => {
                const url = request.url()
                if (url.startsWith("data:") || url === "about:blank") request.continue()
                else request.abort()
            })
            await page.setContent(html, { waitUntil: "load", timeout: 15000 })
            return await page.pdf({
                format: "A4",
                printBackground: true,
                margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" },
                timeout: 30000,
            })
        } finally {
            await page.close().catch(() => {})
        }
    } finally {
        release()
    }
}

async function closeBrowser() {
    if (!browserPromise) return
    try {
        const browser = await browserPromise
        await browser.close()
    } catch (err) {
        logger.warn({ err: err.message }, "error while closing the browser")
    }
    browserPromise = null
}

module.exports = { renderPdf, closeBrowser }
