import { test, expect } from 'playwright/test'

const URLS = ['/', '/login', '/register', '/dashboard', '/interview', '/reports', '/profile']
const THEMES = ['dark', 'light']
const DESKTOP = { width: 1440, height: 900 }
const MOBILE = { width: 390, height: 600 }

test.use({
  screenshot: 'on',
})

test.describe('All pages render correctly', () => {
  for (const url of URLS) {
    for (const theme of THEMES) {
      for (const viewport of [DESKTOP, MOBILE]) {
        test(`[${theme}] ${url} ${viewport.width}x${viewport.height}`, async ({ page }) => {
          const consoleErrors = []
          page.on('console', (msg) => {
            if (msg.type() === 'error') {
              consoleErrors.push({ text: msg.text() })
            }
          })

          await page.setViewportSize(viewport)
          await page.goto(url, { waitUntil: 'networkidle' })

          // Apply theme
          await page.evaluate((t) => {
            document.documentElement.setAttribute('data-theme', t)
          }, theme)

          // Wait for render
          await page.waitForTimeout(1000)

          // Check no console errors
          const errors = consoleErrors.filter((e) => e.text.includes('Failed to load') === false)
          expect(errors).toEqual([])

          // Check page is not blank/navy
          const bodyBg = await page.evaluate(() => {
            const body = document.querySelector('body')
            if (!body) return null
            return getComputedStyle(body).backgroundColor
          })
          expect(bodyBg).not.toContain('rgb(0, 0, 128)')
          expect(bodyBg).not.toContain('rgba(0, 0, 128')

          // Check body has text content
          const bodyText = await page.textContent('body')
          expect(bodyText.trim().length).toBeGreaterThan(0)

          // Take screenshot for visual verification
          const cleanName = `${theme}_${url.replace('/', '_')}_${viewport.width}w`
          await page.screenshot({
            path: `playwright-results/${cleanName}.png`,
            fullPage: true,
          })
        })
      }
    }
  }
})
