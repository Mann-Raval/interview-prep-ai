const pdfParse = require("pdf-parse")

/** Real PDFs start with "%PDF-". The browser-reported type can be faked, the bytes cannot. */
function looksLikePdf(buffer) {
    return Buffer.isBuffer(buffer) && buffer.length > 5 && buffer.subarray(0, 5).toString("latin1") === "%PDF-"
}

async function extractPdfText(buffer) {
    const parser = new pdfParse.PDFParse({ data: Uint8Array.from(buffer), verbosity: 0 })
    try {
        const result = await parser.getText()
        return result.text || ""
    } finally {
        if (typeof parser.destroy === "function") await parser.destroy().catch(() => {})
    }
}

module.exports = { looksLikePdf, extractPdfText }
