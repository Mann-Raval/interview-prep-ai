import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const BASE = 'http://localhost:5173'
const OUT = path.resolve('screenshots')
fs.mkdirSync(OUT, { recursive: true })

const urls = ['/', '/login', '/register', '/dashboard', '/interview', '/reports', '/profile']
const themes = ['dark', 'light']
const viewports = [
  { width: 1280, height: 900, tag: '1280' },
  { width: 390, height: 844, tag: '390' },
]

const env = (name) => {
  const line = fs.readFileSync('.env.test', 'utf8').split('\n').find((l) => l.startsWith(name + '='))
  if (!line) return ''
  const idx = line.indexOf('=')
  return line.slice(idx + 1).trim()
}

async function login(context, email, password) {
  await context.request.post(`${BASE}/api/auth/login`, {
    data: { email, password },
    headers: { 'Content-Type': 'application/json' },
  })
}

async function run() {
  const browser = await chromium.launch()
  const userEmail = env('E2E_EMAIL')
  const userPass = env('E2E_PASSWORD')
  const emptyEmail = env('E2E_EMAIL2')
  const emptyPass = env('E2E_PASSWORD2')
  if (!userEmail || !userPass) throw new Error('missing E2E creds in .env.test')

  for (const theme of themes) {
    for (const vp of viewports) {
      for (const mode of ['loggedout', 'loggedin']) {
        const context = await browser.newContext({ viewport: vp })
        if (mode === 'loggedin') {
          await login(context, userEmail, userPass)
        }
        const page = await context.newPage()
        const consoleErrors = []
        page.on('console', (m) => {
          if (m.type() === 'error') consoleErrors.push(m.text())
        })

        for (const url of urls) {
          await page.goto(`${BASE}${url}`, { waitUntil: 'networkidle' })
          await page.evaluate((t) => {
            document.documentElement.setAttribute('data-theme', t)
          }, theme)
          await page.waitForTimeout(900)
          const name = `${theme}_${mode}_${url.replace(/\//g, '') || 'landing'}_${vp.tag}.png`
          await page.screenshot({ path: path.join(OUT, name), fullPage: true })
          const hscroll = await page.evaluate(() => {
            return {
              doc: document.documentElement.scrollWidth,
              win: window.innerWidth,
            }
          })
          if (hscroll.doc > hscroll.win) {
            console.log(`HSCROLL ${theme} ${mode} ${url} ${vp.tag}: ${hscroll.doc} > ${hscroll.win}`)
          }
          if (consoleErrors.length) {
            console.log(`CONSOLE ${theme} ${mode} ${url} ${vp.tag}:`, consoleErrors)
          }
        }
        await context.close()
      }
    }
  }
  await browser.close()
  console.log('done')
}

run().catch((e) => {
  console.error(e)
  process.exit(1)
})