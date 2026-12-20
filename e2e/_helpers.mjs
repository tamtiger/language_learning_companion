// Shared helpers for the real-browser scripts run by `harnix tool e2e-all --dir e2e --helpers _helpers`.
// Each script exports `default async ({ page }) => {...}` and throws when something is wrong.
export const BASE = 'http://127.0.0.1:5183'

/** Collects console errors, page errors and 4xx/5xx responses; `assertClean()` throws when any was seen. */
export function watch(page) {
  const problems = []
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console.error: ${message.text().slice(0, 200)}`)
  })
  page.on('pageerror', (error) => problems.push(`pageerror: ${String(error.message ?? error).slice(0, 200)}`))
  page.on('response', (response) => {
    if (response.status() >= 400 && !/favicon/u.test(response.url())) {
      problems.push(`${response.status()} ${response.url().slice(0, 120)}`)
    }
  })
  return {
    problems,
    assertClean() {
      if (problems.length > 0) throw new Error(`Browser problems: ${problems.join(' | ')}`)
    }
  }
}

/** Screenshot into the ignored scratch folder; never fails the script. */
export async function shot(page, name) {
  try {
    await page.screenshot({ path: `.harnix/tmp/e2e/${name}.png`, fullPage: true })
  } catch {
    // A missing screenshot must not hide the real result.
  }
}

/** Advances the page clock in steps of at most 2000 ms (the study timer counts at most 2 s per tick); never fastForward. */
export async function runClock(page, totalMs) {
  for (let spent = 0; spent < totalMs; spent += 2000) {
    await page.clock.runFor(Math.min(2000, totalMs - spent))
  }
}

/** Opens the app with an empty browser profile and waits for the Today screen. */
export async function openApp(page, { clock = false } = {}) {
  if (clock) await page.clock.install({ time: new Date('2026-12-16T09:00:00') })
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Today', exact: true }).waitFor()
}

export async function goTo(page, name) {
  await page.getByRole('button', { name, exact: true }).click()
}

/** Opens the collapsed quick-session group when the page has one; does nothing otherwise. */
export async function openQuickGroup(page) {
  const summary = page.locator('main details > summary').first()
  if ((await summary.count()) === 0) return
  const open = await summary.evaluate((element) => element.parentElement.open)
  if (!open) await summary.click()
}

/** Types a draft and saves the first attempt; matches both the old and the plain-language button name. */
export async function saveBaseline(page, text) {
  await page.locator('textarea').fill(text)
  await page.getByRole('button', { name: /^Lưu (baseline|lượt đầu \(baseline\))$/ }).click()
}

export const SAMPLE_DRAFT =
  'Hello Mai, my build fails because the config file is missing. The error says app/config.json was not found. I ran npm install and npm start again, but nothing changed. Please can you tell me where I can find a template for the config file?'
