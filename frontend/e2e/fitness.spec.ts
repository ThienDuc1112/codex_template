import { expect, test, type Page } from '@playwright/test'

async function submitConsultation(page: Page, name: string) {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Gửi yêu cầu tư vấn' })).toBeEnabled()
  await page.getByLabel('Họ tên', { exact: true }).fill(name)
  await page.getByLabel('Số điện thoại', { exact: true }).fill('0000000000')
  await page.getByLabel(/Bạn muốn được tư vấn/).fill('Dữ liệu E2E giả, không liên hệ thực tế.')
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Gửi yêu cầu tư vấn' }).click()
  await expect(page.getByRole('heading', { name: 'Đã tiếp nhận yêu cầu tư vấn' })).toBeVisible()
}

async function login(page: Page) {
  const username = process.env.STAFF_BOOTSTRAP_USERNAME
  const password = process.env.STAFF_BOOTSTRAP_PASSWORD
  if (!username || !password) throw new Error('Set staff provisioning credentials in the local ignored environment before fitness E2E tests.')
  await page.goto('/staff/login')
  await page.getByLabel('Tên đăng nhập', { exact: true }).fill(username)
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Hội viên', exact: true })).toBeVisible()
}

test('club images load locally and a visitor submits a real consultation', async ({ page }) => {
  await submitConsultation(page, `E2E visitor ${Date.now()}`)
  const images = page.locator('.club-gallery img')
  await expect(images).toHaveCount(2)
  expect(await images.evaluateAll(items => items.every(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0))).toBe(true)
  await expect(page.getByText(/không phải bảng giá hiện hành/)).toBeVisible()
  await page.setViewportSize({ width: 375, height: 812 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: 'test-results/fitness-public-mobile.png', fullPage: true })
})

test('staff creates a plan and member, registers, renews, cancels and archives', async ({ page }) => {
  const suffix = `${Date.now()}`
  const name = `E2E Hội viên ${suffix}`
  const plan = `E2E Gói ${suffix}`
  await login(page)
  await page.getByRole('link', { name: 'Gói tập', exact: true }).click()
  await page.getByLabel('Mã gói', { exact: true }).fill(`E2E${suffix}`)
  await page.getByLabel('Tên gói', { exact: true }).fill(plan)
  await page.getByLabel('Thời lượng (ngày)', { exact: true }).fill('30')
  await page.getByRole('button', { name: 'Tạo gói tập', exact: true }).click()
  await expect(page.getByText('Đã tạo gói tập.', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Hội viên', exact: true }).click()
  await page.getByLabel('Họ tên', { exact: true }).fill(name)
  await page.getByLabel('Số điện thoại', { exact: true }).fill('0000000000')
  await page.getByRole('button', { name: 'Tạo hồ sơ', exact: true }).click()
  const row = page.getByRole('row').filter({ hasText: name })
  await row.getByRole('link', { name: 'Xem hồ sơ' }).click()
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible()
  await page.getByRole('combobox', { name: 'Gói tập', exact: true }).selectOption({ label: `${plan} · 30 ngày` })
  await page.getByRole('button', { name: 'Đăng ký gói tập', exact: true }).click()
  await expect(page.getByText('Đã đăng ký gói tập.', { exact: true })).toBeVisible()
  await page.getByRole('checkbox', { name: /Gia hạn sau kỳ/ }).check()
  await page.getByRole('button', { name: 'Gia hạn gói tập', exact: true }).click()
  await expect(page.getByText('Đã tạo kỳ gia hạn.', { exact: true })).toBeVisible()
  await expect(page.getByRole('row').filter({ hasText: plan })).toHaveCount(2)
  await page.getByRole('row').filter({ hasText: 'Đang hiệu lực' }).getByRole('button', { name: 'Hủy kỳ', exact: true }).click()
  await page.getByLabel('Lý do hủy', { exact: true }).fill('E2E điều chỉnh, dữ liệu giả.')
  await page.getByRole('button', { name: 'Xác nhận hủy kỳ', exact: true }).click()
  await expect(page.getByText('Đã hủy', { exact: true })).toBeVisible()
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.screenshot({ path: 'test-results/fitness-staff-desktop.png', fullPage: true })
  await page.getByRole('button', { name: 'Lưu trữ hồ sơ', exact: true }).click()
  await page.getByLabel('Lý do lưu trữ', { exact: true }).fill('E2E kết thúc, dữ liệu giả.')
  await page.getByRole('button', { name: 'Xác nhận lưu trữ', exact: true }).click()
  await expect(page.getByText('Đã lưu trữ', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Đăng xuất', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Đăng nhập', exact: true })).toBeVisible()
})

test('staff processes a submitted consultation without altering the original content', async ({ page }) => {
  const name = `E2E Tư vấn ${Date.now()}`
  await submitConsultation(page, name)
  await login(page)
  await page.getByRole('link', { name: 'Yêu cầu tư vấn', exact: true }).click()
  await page.getByRole('row').filter({ hasText: name }).getByRole('button', { name: 'Xem yêu cầu' }).click()
  await expect(page.getByText('Dữ liệu E2E giả, không liên hệ thực tế.', { exact: true })).toBeVisible()
  await page.getByRole('combobox', { name: 'Trạng thái xử lý', exact: true }).selectOption('CONTACTED')
  await page.getByRole('button', { name: 'Lưu trạng thái', exact: true }).click()
  await expect(page.getByText('Đã cập nhật trạng thái tư vấn.', { exact: true })).toBeVisible()
  await expect(page.getByRole('row').filter({ hasText: name })).toContainText('Đã liên hệ')
})
