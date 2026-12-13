import { expect, test } from '@playwright/test'

test('preview connects to the real backend through the development proxy', async ({ page }) => {
  await page.goto('/development')
  await expect(page.getByRole('heading', { name: /Dino Fitness/i })).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Đã kết nối backend')
  const privateResponse = await page.request.get('/api/v1/staff/members')
  expect(privateResponse.status()).toBe(401)
  await page.screenshot({ path: 'test-results/bootstrap-desktop.png', fullPage: true })
})

test('mobile preview remains usable with keyboard and without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/development')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Đến nội dung chính' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toHaveText('Đã kết nối backend')
  await page.screenshot({ path: 'test-results/bootstrap-mobile.png', fullPage: true })
  const overflow = await page.evaluate(() => ({
    width: window.innerWidth,
    scroll: document.documentElement.scrollWidth,
    elements: Array.from(document.querySelectorAll('body *'))
      .filter(element => element.getBoundingClientRect().right > window.innerWidth + 1)
      .map(element => ({ tag: element.tagName, className: element.className, right: element.getBoundingClientRect().right })),
  }))
  expect(overflow.scroll, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width)
})
