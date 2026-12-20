import { goTo, openApp, openQuickGroup, shot, watch } from './_helpers.mjs'

const BASE_BACKUP = {
  storageVersion: 7, lessonProgress: {}, settings: { theme: 'dark' }, storyBank: [], srsProgress: {}, savedCardIds: [],
  customDecks: [], dailyStreak: { currentDays: 0, lastStudyDate: null, activeWeekDates: [] }, exportedAt: '2026-12-20T00:00:00.000Z'
}

async function pickBackup(page, content) {
  await page.getByLabel(/chọn file import/i).setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(content)
  })
}

async function statusText(page, expected) {
  const status = page.getByRole('status').filter({ hasText: expected })
  await status.waitFor()
  return status.innerText()
}

export default async ({ page }) => {
  const browser = watch(page)
  await openApp(page)

  await goTo(page, 'Cài đặt')
  const body = await page.locator('main').innerText()
  for (const word of ['targetLanguage', 'nativeLanguage']) {
    if (body.includes(word)) throw new Error(`Settings still shows ${word}`)
  }
  await page.getByLabel('Ngôn ngữ đang học').waitFor()
  await shot(page, 'import-labels-settings')

  // Error path: not JSON.
  await pickBackup(page, 'not json')
  const notJson = await statusText(page, 'không phải JSON hợp lệ')
  if (notJson.includes('Unexpected token')) throw new Error(`English parser text leaked: ${notJson}`)

  // Boundary: valid JSON with an unknown key names the key.
  await pickBackup(page, JSON.stringify({ ...BASE_BACKUP, foo: 1 }))
  const unknownKey = await statusText(page, 'foo')
  if (/Unrecognized key/.test(unknownKey)) throw new Error(`English zod text leaked: ${unknownKey}`)
  if (await page.getByRole('button', { name: /xác nhận import/i }).count()) throw new Error('An invalid file reached the confirm step')

  // The fluency topic select is grouped.
  await goTo(page, 'Today')
  await openQuickGroup(page)
  await page.getByRole('button', { name: /Phản xạ 60/ }).first().click()
  const select = page.getByLabel('Chọn chủ đề luyện phản xạ')
  await select.waitFor()
  const groups = await select.locator('optgroup').count()
  if (groups < 1) throw new Error('The topic select has no optgroup')
  await shot(page, 'import-labels-fluency')

  browser.assertClean()
}
