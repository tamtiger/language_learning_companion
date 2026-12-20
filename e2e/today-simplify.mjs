import { SAMPLE_DRAFT, openApp, saveBaseline, shot, watch } from './_helpers.mjs'

const words = (count) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ')
const visibleButtons = (page) => page.locator('main button:visible').count()
const panelDialog = (page) => page.getByRole('heading', { name: 'Định vị trình độ & Kiểm tra vượt cấp' })

export default async ({ page }) => {
  const browser = watch(page)
  await openApp(page)

  // Main path: the quick-session group starts closed and opening it reveals at least the eight buttons.
  const group = page.locator('details[data-quick-group]')
  await group.waitFor()
  if (await group.evaluate((element) => element.open)) throw new Error('The quick-session group should start closed')
  await page.getByText('Ngày có học').waitFor()
  const closedCount = await visibleButtons(page)
  await group.locator('summary').click()
  await page.getByRole('button', { name: /^Mock T7/ }).waitFor()
  const openCount = await visibleButtons(page)
  if (openCount - closedCount < 8) throw new Error(`Opening the group added ${openCount - closedCount} buttons, expected at least 8`)
  await shot(page, 'today-simplify-open-group')

  // First-time placement block: the dialog opens, Esc closes it, "Để sau" hides the block.
  const prompt = page.getByRole('region', { name: /Làm Định vị 2 phút/ })
  await prompt.getByRole('button', { name: 'Làm định vị 2 phút' }).click()
  await panelDialog(page).waitFor()
  await page.keyboard.press('Escape')
  await panelDialog(page).waitFor({ state: 'detached' })
  await prompt.getByRole('button', { name: 'Để sau' }).click()
  await prompt.waitFor({ state: 'detached' })

  // Only one panel at a time; Esc and the Today button close it.
  await page.getByRole('button', { name: 'Tra cứu 1–4 từ' }).click()
  const lookup = page.getByRole('heading', { name: /tra cứu/i })
  await lookup.waitFor()
  await page.getByRole('button', { name: 'Bộ thẻ', exact: true }).click()
  await page.getByRole('dialog', { name: /tạo bộ thẻ/i }).waitFor()
  if ((await lookup.count()) > 0) throw new Error('Two panels are open at the same time')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog', { name: /tạo bộ thẻ/i }).waitFor({ state: 'detached' })
  await page.getByRole('button', { name: 'Bộ thẻ', exact: true }).click()
  await page.getByRole('dialog', { name: /tạo bộ thẻ/i }).waitFor()
  await page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('button', { name: 'Today' }).click()
  await page.getByRole('dialog', { name: /tạo bộ thẻ/i }).waitFor({ state: 'detached' })

  // Self-check line while writing the first attempt.
  await page.getByRole('button', { name: 'Bắt đầu lượt thử' }).click()
  const draft = page.locator('textarea')
  await draft.waitFor()
  const line = page.getByTestId('self-check')
  await line.getByText('Tự kiểm: 0 từ (cần 40–60)', { exact: false }).waitFor()
  await draft.fill('one two three four five')
  await line.getByText('Tự kiểm: 5 từ (cần 40–60)', { exact: false }).waitFor()
  await line.getByText('Dấu hỏi: 0', { exact: false }).waitFor()
  await draft.fill('one two three four five?')
  await line.getByText('Dấu hỏi: 1', { exact: false }).waitFor()
  await draft.fill(words(40))
  await line.getByText('Tự kiểm: 40 từ (cần 40–60)', { exact: false }).waitFor()
  await saveBaseline(page, SAMPLE_DRAFT)
  await page.getByRole('button', { name: /^Phần tiếp theo$/ }).first().waitFor()

  // Reaching the rated retry step needs all the input exercises, so move the saved progress there and reload (the open lesson is restored).
  await page.evaluate(() => {
    const key = Object.keys(localStorage).find((item) => item.includes('storage'))
    const stored = JSON.parse(localStorage.getItem(key))
    for (const progress of Object.values(stored.state.lessonProgress)) progress.activePhase = 'retry'
    localStorage.setItem(key, JSON.stringify(stored))
  })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.locator('textarea').waitFor()

  // Error path: everything rated met on a short draft shows a warning, and saving still works.
  await page.locator('textarea').fill('too short')
  await page.getByRole('button', { name: 'Chốt bản nháp' }).click()
  for (const button of await page.getByRole('button', { name: 'Đạt', exact: true }).all()) await button.click()
  const warning = page.getByRole('status').filter({ hasText: 'thiếu từ' })
  await warning.waitFor()
  await shot(page, 'today-simplify-warning')
  const save = page.getByRole('button', { name: 'Sang tình huống mới (transfer)' })
  if (await save.isDisabled()) throw new Error('The warning must not block saving')
  await save.click()
  await page.getByRole('button', { name: 'Hoàn thành tình huống mới (transfer)' }).waitFor()

  browser.assertClean()
}
