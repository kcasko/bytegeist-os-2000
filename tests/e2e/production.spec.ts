import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const axe = (page: import('@playwright/test').Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()

test('recruiter essentials are visible on first load without using the desktop', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(String(error)))
  await page.goto('/')
  const bar = page.getByRole('region', { name: 'For recruiters and hiring managers' })
  for (const name of ['Résumé (PDF)', 'Recruiter-friendly portfolio', 'Email Keith']) await expect(bar.getByRole('link', { name, exact: true })).toBeInViewport()
  await expect(bar.getByRole('button', { name: /5th place · AWS Student Builder Challenge 2026/ })).toBeInViewport()
  await expect(page.getByRole('link', { name: 'Recruiter view', exact: true })).toBeInViewport()
  expect(errors).toEqual([])
})

test('keyboard users reach the award and résumé right after the Welcome window controls', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit follows Safari and leaves links out of the Tab order unless the user enables it.')
  await page.goto('/')
  await expect(page.getByRole('dialog', { name: 'Welcome', exact: true })).toBeFocused()
  const resume = page.getByRole('link', { name: 'Résumé (PDF)', exact: true })
  // Window chrome (5 buttons) and the award button come first; Firefox also stops on scrollable regions.
  for (let presses = 0; presses < 10 && !(await resume.evaluate(el => el === document.activeElement)); presses++) await page.keyboard.press('Tab')
  await expect(resume).toBeFocused()
})

test('a skip link is the first focusable element and becomes visible on focus', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('dialog', { name: 'Welcome', exact: true })).toBeVisible()
  const first = await page.evaluate(() => document.querySelector<HTMLElement>('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])')?.textContent)
  expect(first).toBe('Skip the desktop: open the recruiter-friendly portfolio')
  const skip = page.getByRole('link', { name: 'Skip the desktop: open the recruiter-friendly portfolio' })
  await expect(skip).not.toBeInViewport()
  await skip.focus()
  await expect(skip).toBeInViewport()
  await expect(skip).toHaveAttribute('href', 'https://casko.dev/recruiter.html')
})

test('award window shows the certificate and passes automated accessibility checks', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /5th place · AWS Student Builder Challenge 2026/ }).click()
  const win = page.getByRole('dialog', { name: 'AWS Award', exact: true })
  await expect(win.getByRole('heading', { name: '5th place. AWS Student Builder Challenge 2026.' })).toBeVisible()
  const image = win.getByRole('img', { name: /Hackathon Winner/ })
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBe(960)
  const pdf = await page.request.get('/awards/aws-student-builder-2026-winner-certificate.pdf')
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()['content-type']).toContain('application/pdf')
  expect((await axe(page)).violations).toEqual([])
})

test.describe('phone layout', () => {
  test.skip(({ browserName }) => browserName === 'firefox', 'Firefox does not support Playwright mobile emulation.')
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('résumé, recruiter view and award fit the first screen and pass accessibility checks', async ({ page }) => {
    await page.goto('/')
    const bar = page.getByRole('region', { name: 'For recruiters and hiring managers' })
    await expect(bar.getByRole('link', { name: 'Résumé (PDF)', exact: true })).toBeInViewport()
    await expect(page.getByRole('link', { name: 'Recruiter view', exact: true })).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect((await axe(page)).violations).toEqual([])
    await bar.getByRole('button', { name: /5th place/ }).tap()
    await expect(page.getByRole('dialog', { name: 'AWS Award', exact: true })).toBeVisible()
  })
})
