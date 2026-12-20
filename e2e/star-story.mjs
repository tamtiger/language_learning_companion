import { readFile } from 'node:fs/promises'
import { goTo, openApp, shot, watch } from './_helpers.mjs'

const PARTS = {
  situation: 'SENTINEL-S the nightly report job failed on Monday.',
  task: 'SENTINEL-T I had to restore the reports before the 9am review.',
  action: 'SENTINEL-A I rebuilt the broken index and wrote a rollback note.',
  result: 'SENTINEL-R the reports were back within an hour.'
}
const TITLE = 'Pick a story from your story bank (B2)'

async function fillStory(page, slot, label, parts) {
  const group = page.getByRole('group', { name: `Câu chuyện ${slot}` })
  await group.getByLabel(`Nhãn câu chuyện ${slot}`).fill(label)
  await group.getByLabel(`Năng lực chính của câu chuyện ${slot}`).selectOption('ownership')
  await group.getByLabel(/Tình huống/).fill(parts.situation)
  await group.getByLabel(/Nhiệm vụ/).fill(parts.task)
  await group.getByLabel(/Hành động/).fill(parts.action)
  await group.getByLabel(/Kết quả/).fill(parts.result)
  await group.getByRole('button', { name: `Lưu câu chuyện ${slot}` }).click()
}

export default async ({ page }) => {
  const browser = watch(page)
  await openApp(page)

  // Weekly focus puts the story-bank lesson first, and the choice survives a reload.
  const focus = page.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' })
  const title = page.getByRole('heading', { level: 3, name: TITLE })
  if ((await title.count()) > 0) throw new Error('The STAR lesson is already the mission before choosing the focus')
  await focus.click()
  await title.waitFor()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Chuẩn bị 2 câu STAR' }).waitFor()
  await page.getByRole('heading', { level: 3, name: TITLE }).waitFor()
  await shot(page, 'star-focus')

  // Error path: an empty label is refused with a Vietnamese message and nothing is added.
  await page.getByRole('button', { name: 'Soạn câu chuyện STAR' }).click()
  await page.getByRole('group', { name: 'Câu chuyện 1' }).getByRole('button', { name: 'Lưu câu chuyện 1' }).click()
  await page.getByRole('status').filter({ hasText: 'Nhãn câu chuyện không được để trống' }).waitFor()
  await page.getByText('STAR 0/2').first().waitFor()

  // Main path: a full story counts on Today and on Progress.
  await fillStory(page, 1, 'Nightly report outage', PARTS)
  await page.getByText('STAR 1/2').first().waitFor()
  await shot(page, 'star-one-story')
  await goTo(page, 'Tiến bộ')
  await page.getByRole('region', { name: 'Tuần này' }).getByText('STAR 1/2').waitFor()

  // The backup carries the label and the summary, never the four parts.
  await goTo(page, 'Cài đặt')
  await page.getByText(/Tóm tắt tuần sẽ ghi vào backup: tuần bắt đầu \d{4}-\d{2}-\d{2} · \d+ phút · 1 câu STAR/).waitFor()
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Tải backup metadata' }).click()
  ])
  const text = await readFile(await download.path(), 'utf8')
  const backup = JSON.parse(text)
  if (backup.weeklySummary?.starStories !== 1) throw new Error(`weeklySummary.starStories is ${backup.weeklySummary?.starStories}`)
  if (backup.storageVersion !== 7) throw new Error(`storageVersion is ${backup.storageVersion}`)
  if (!text.includes('Nightly report outage')) throw new Error('The backup lost the story label')
  for (const part of Object.values(PARTS)) {
    if (text.includes(part.slice(0, 12))) throw new Error('The backup contains STAR text')
  }

  // A second story reaches STAR 2/2.
  await goTo(page, 'Today')
  await page.getByRole('button', { name: 'Soạn câu chuyện STAR' }).click()
  await fillStory(page, 2, 'Mentoring a new hire', {
    situation: 'A new teammate was stuck.',
    task: 'I had to get them productive.',
    action: 'I paired with them for a week.',
    result: 'They shipped their first change.'
  })
  await page.getByText('STAR 2/2').first().waitFor()
  await shot(page, 'star-two-stories')

  browser.assertClean()
}
