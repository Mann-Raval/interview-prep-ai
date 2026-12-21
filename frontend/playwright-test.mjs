import { test, expect } from '@playwright/test'

const URLs = ['/', '/login', '/register', '/dashboard', '/interview', '/reports', '/profile']
const DESKTOP_WIDTH = 1440
const MOBILE_WIDTH = 390

async function takeScreenshot(page, name) {
  await page.screenshot({ path: `playwright-results/${name}.png`, fullPage: true })
}

async function testPage(url, theme, viewport) {
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.setViewportSize({ width: viewport.width, height: viewport.height })

  // Check for console errors
  const consoleErrors = []
  const consoleErrorsOrig = page.on('console')
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ type: msg.type(), text: msg.text() })
    }
  })

  // Check for blank/navy screen
  const bodyBackground = await page.evaluate(() => {
    const body = document.querySelector('body')
    if (!body) return null
    const computed = getComputedStyle(body)
    return { backgroundColor: computed.backgroundColor, color: computed.color }
  })

  // Basic check - page should have content
  const title = await page.title()
  const bodyText = await page.textContent('body')
  const hasContent = bodyText && bodyText.trim().length > 0

  if (consoleErrors.length > 0) {
    console.log(`❌ ${url} ${theme} ${viewport.width}px: Console errors:`, consoleErrors)
    return { pass: false, reason: 'console_errors', errors: consoleErrors }
  }

  if (!hasContent) {
    console.log(`❌ ${url} ${theme} ${viewport.width}px: No body content found`)
    return { pass: false, reason: 'no_content' }
  }

  if (bodyBackground && bodyBackground.backgroundColor && bodyBackground.backgroundColor.includes('rgb(0, 0, 128)') || bodyBackground.backgroundColor === 'rgba(0, 0, 128, 1)') {
    console.log(`❌ ${url} ${theme} ${viewport.width}px: Navy blue blank screen detected! bg=${bodyBackground.backgroundColor}`)
    return { pass: false, reason: 'navy_blank' }
  }

  console.log(`✅ ${url} ${theme} ${viewport.width}px: OK - title="${title}", contentLength=${bodyText?.length || 0}`)
  return { pass: true }
}

async function main() {
  // Create results directory
  const fs = require('fs')
  if (!fs.existsSync('playwright-results')) {
    fs.mkdirSync('playwright-results')
  }

  // We'll run tests manually since we don't have a test runner configured
  const { chromium } = await require('playwright').chromium

  for (const url of URLs) {
    for (const theme of ['dark', 'light']) {
      for (const viewport of [{ width: DESKTOP_WIDTH, height: 900 }, { width: MOBILE_WIDTH, height: 600 }]) {
        const browser = await chromium.launch()
        const page = await browser.newPage()
        page.setDefaultTimeout(15000)

        // Set theme
        await page.evaluate((t) => {
          document.documentElement.setAttribute('data-theme', t)
        }, theme)

        const result = await testPage(url, theme, viewport)
        if (!result.pass) {
          console.log(`FAIL: ${url} ${theme} ${viewport.width}px`)
        }
        await browser.close()
      }
    }
  }
}

main().catch(console.error)