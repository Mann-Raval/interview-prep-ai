// Builds a tiny but valid one-page text PDF, so tests can use a real file without fixtures.
function makePdf(lines) {
    const esc = (s) => s.replace(/[()\\]/g, "")
    const content = `BT /F1 11 Tf 50 760 Td 14 TL ${lines.map((l) => `(${esc(l)}) Tj T*`).join(" ")} ET`
    const objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
        `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    let pdf = "%PDF-1.4\n"
    const offsets = []
    objects.forEach((body, i) => {
        offsets.push(pdf.length)
        pdf += `${i + 1} 0 obj\n${body}\nendobj\n`
    })
    const xref = pdf.length
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
    pdf += offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`
    return Buffer.from(pdf, "latin1")
}

const RESUME_LINES = [
    "Alex Morgan - Software Developer",
    "Built a REST API with Node.js, Express and MongoDB for a student project.",
    "Implemented JWT authentication and role based access control for three user roles.",
    "Wrote automated tests and set up a GitHub Actions pipeline for continuous integration.",
    "Skills: JavaScript, Python, React, SQL, Git, Docker basics and Linux command line.",
]

module.exports = { makePdf, RESUME_LINES }
