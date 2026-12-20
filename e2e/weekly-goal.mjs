import { SAMPLE_DRAFT, goTo, openApp, runClock, saveBaseline, shot, watch } from './_helpers.mjs'

export default async ({ page }) => {
  const browser = watch(page)
  await openApp(page, { clock: true })

  // Main path: the default goal, then a changed goal.
  const minutes = page.getByTestId('study-minutes')
  await minutes.getByText('tuần này 0/240 phút', { exact: false }).waitFor()
  await shot(page, 'weekly-goal-today-initial')

  await goTo(page, 'Cài đặt')
  const goal = page.getByLabel('Mục tiêu học mỗi tuần (phút)')
  await goal.fill('300')
  await page.getByRole('button', { name: 'Lưu mục tiêu tuần' }).click()
  await page.getByRole('status').filter({ hasText: '300' }).waitFor()

  // Error: a value below the minimum is rejected and the goal stays 300.
  await goal.fill('29')
  await page.getByRole('button', { name: 'Lưu mục tiêu tuần' }).click()
  await page.getByRole('status').filter({ hasText: '1200' }).filter({ hasText: '30' }).waitFor()
  await goal.fill('1201')
  await page.getByRole('button', { name: 'Lưu mục tiêu tuần' }).click()
  await page.getByRole('status').filter({ hasText: 'chưa lưu' }).waitFor()
  // Boundary: 1200 is valid, then back to 300.
  await goal.fill('1200')
  await page.getByRole('button', { name: 'Lưu mục tiêu tuần' }).click()
  await page.getByRole('status').filter({ hasText: 'Đã lưu mục tiêu 1200' }).waitFor()
  await goal.fill('300')
  await page.getByRole('button', { name: 'Lưu mục tiêu tuần' }).click()
  await page.getByRole('status').filter({ hasText: 'Đã lưu mục tiêu 300' }).waitFor()

  await goTo(page, 'Today')
  await minutes.getByText('/300 phút', { exact: false }).waitFor()
  if ((await minutes.innerText()).includes('/240')) throw new Error('Today still shows the old goal')

  // A saved baseline counts as a study day, and study time is counted inside the lesson.
  await page.getByRole('button', { name: /^(Bắt đầu lượt thử|Tiếp tục bài đang dở)$/ }).first().click()
  await page.locator('textarea').waitFor()
  await runClock(page, 120_000)
  await saveBaseline(page, SAMPLE_DRAFT)
  await page.getByRole('button', { name: /^Phần tiếp theo$/ }).first().waitFor()
  await goTo(page, 'Today')
  await page.getByText('1 ngày liên tiếp').waitFor()
  const text = await minutes.innerText()
  const done = /tuần này (\d+)\/300 phút/u.exec(text)
  if (!done || Number(done[1]) < 1) throw new Error(`Study minutes did not grow: ${text}`)
  await page.getByTestId('export-reminder').waitFor()
  await shot(page, 'weekly-goal-today-after-baseline')

  // The backup reminder is hidden on Settings but kept on Today.
  await goTo(page, 'Cài đặt')
  await page.getByRole('heading', { name: /Backup version 7/ }).waitFor()
  if ((await page.getByTestId('export-reminder').count()) > 0) throw new Error('Reminder should be hidden on Settings')

  browser.assertClean()
}
