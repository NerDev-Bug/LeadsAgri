import assert from 'node:assert/strict'
import { test } from 'node:test'
import { baseURL, browser, workbench as editor, fixture } from './studio-fixture.mjs'

const button = (root, name) => root.getByRole('button', { name, exact: true })
const heading = '#solutions-by-crop h2'
function publishing(t) {
  fixture.published = {}
  t.after(() => { fixture.published = undefined })
}
async function setSize(page, size) {
  const field = page.getByLabel('Font size', { exact: true })
  await field.fill(String(size))
  await field.press('Tab')
}
async function expectSize(page, size, title) {
  await page.waitForFunction(([selector, size, title]) => {
    const frame = document.querySelector(title ? 'iframe[title="' + title + ' artboard"]' : 'iframe')
    const win = frame?.contentWindow
    const node = win?.document.querySelector(selector)
    return node && win.getComputedStyle(node).fontSize === size + 'px'
  }, [heading, size, title])
}

test('all four screen sizes match preview, reset and the published page across breakpoint boundaries', async t => {
  publishing(t)
  const { page, frame } = await editor(t)
  await frame.locator(heading).click()
  const sizes = [['Desktop', 1440, 45], ['Laptop', 1280, 36], ['Tablet', 834, 31], ['Mobile', 390, 25]]
  for (const [device, width, size] of sizes) {
    await button(page, device).click()
    await page.waitForFunction(width => document.querySelector('iframe').clientWidth === width, width)
    await setSize(page, size)
    await expectSize(page, size)
  }
  await button(page, 'Reset style').click()
  await expectSize(page, 45)
  await button(page, 'Undo').click()
  await expectSize(page, 25)
  await button(page, 'Preview').click()
  for (const [device, , size] of sizes) await expectSize(page, size, device)
  await button(page, 'Laptop').click()
  assert.equal(await button(page, 'Laptop').getAttribute('aria-pressed'), 'true')
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await browser.newPage()
  t.after(() => visitor.close())
  await visitor.goto(baseURL)
  for (const [width, size] of [[1440, 45], [1366, 45], [1365, 36], [1024, 36], [1023, 31], [768, 31], [767, 25], [320, 25]]) {
    await visitor.setViewportSize({ width, height: 844 })
    assert.equal(await visitor.locator(heading).evaluate(el => getComputedStyle(el).fontSize), size + 'px')
  }
})

test('auto layout wraps, reorders, edits the clicked card and publishes a custom external link', async t => {
  publishing(t)
  const { page, frame, panel } = await editor(t)
  await button(page, 'Assets').click()
  await button(page, 'Auto layout').click()
  await button(page.getByRole('dialog'), 'Insert layer').click()
  const cards = frame.locator('[data-studio-item]')
  await cards.nth(2).waitFor()
  await button(panel, '2 columns').click()
  await button(panel, 'Add card').click()
  await panel.getByLabel('Card title').fill('Field days')
  await panel.getByLabel('Button text').fill('See dates')
  await panel.getByLabel('Button link').selectOption(':search')
  const search = page.getByLabel('Find a destination')
  await search.fill('javascript:alert(1)')
  await page.getByText('No match.', { exact: false }).waitFor()
  await search.fill('https://example.org/field-days')
  await search.press('Enter')
  await button(panel, 'Move card earlier').click()
  await cards.nth(2).locator('a[href="https://example.org/field-days"]').waitFor()
  await cards.nth(1).locator('h3').dblclick()
  await panel.locator('[aria-label="Card 2"][aria-pressed="true"]').waitFor()
  assert.equal(await panel.getByLabel('Card title').inputValue(), 'Corn')
  await panel.getByLabel('Card title').fill('Corn varieties')
  await cards.nth(1).getByText('Corn varieties').waitFor()
  const rows = () => cards.evaluateAll(items => new Set(items.map(el => el.getBoundingClientRect().top)).size)
  assert.equal(await rows(), 2)
  await button(page, 'Mobile').click()
  await page.waitForFunction(() => document.querySelector('iframe').clientWidth === 390)
  await cards.nth(3).waitFor()
  assert.equal(await rows(), 4)
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await browser.newPage({ viewport: { width: 390, height: 800 } })
  t.after(() => visitor.close())
  await visitor.goto(baseURL)
  assert.equal(await visitor.getByRole('link', { name: 'See dates' }).getAttribute('href'), 'https://example.org/field-days')
  assert.equal(await visitor.locator('[data-studio-item]').count(), 4)
})

test('create a page from the directory, connect its section from navigation and visit the link', async t => {
  publishing(t)
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  t.after(() => page.close())
  page.setDefaultTimeout(8000)
  await page.goto(baseURL + '/admin-builder/pages')
  await page.waitForFunction(() => window.__LEADS_CONTENT_READY__ && document.querySelector('#__nuxt')?.__vue_app__)
  await page.getByLabel('Search pages').fill('About')
  await page.locator('.page-row').nth(1).waitFor({ state: 'detached' })
  assert.equal(await page.locator('.page-row').count(), 1)
  await page.getByRole('link', { name: 'New page' }).click()
  const dialog = page.getByRole('dialog', { name: 'New page' })
  await dialog.getByLabel('Page title').fill('Field workshops')
  await button(dialog, 'Create page').click()
  await page.frameLocator('.sheet.current iframe').getByText('Field workshops', { exact: true }).first().waitFor()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  await page.goto(baseURL + '/admin-builder/navigation')
  await page.waitForFunction(() => window.__LEADS_CONTENT_READY__ && document.querySelector('#__nuxt')?.__vue_app__)
  await button(page, 'Add link').click()
  await page.getByLabel('Page to add').selectOption(':search')
  await page.getByLabel('Find a destination').fill('field workshops · 2')
  await page.getByRole('button', { name: /Field workshops · 2/ }).click()
  await button(page, 'Publish navigation').click()
  await page.getByText('Published just now').waitFor()
  const visitor = await browser.newPage({ viewport: { width: 1600, height: 800 } })
  t.after(() => visitor.close())
  await visitor.goto(baseURL)
  const id = fixture.published.studio.pages['custom-field-workshops'].structure[1].id
  const href = '/field-workshops#section-' + id
  await visitor.locator('nav a[href="' + href + '"]').click()
  await visitor.waitForURL(baseURL + href)
  await visitor.locator('#section-' + id).waitFor()
})

test('linked shapes remain editable and keyboard navigation opens the published destination', async t => {
  publishing(t)
  const { page, frame, panel } = await editor(t)
  await button(page, 'Assets').click()
  await button(page, 'Add leaf').click()
  await button(page, 'Content').click()
  await page.getByLabel('Destination').selectOption('/products')
  await page.getByLabel('Accessible name').fill('Our products')
  await frame.locator('.shape-link[aria-label="Our products"]').waitFor({ state: 'attached' })
  assert.ok(await frame.locator('.shape-link').isHidden())
  await page.keyboard.press('Escape')
  await frame.locator('#farmer-videos img').first().dblclick()
  await panel.getByLabel('Story title').fill('Harvest notes')
  await frame.locator('#farmer-videos a[aria-label="Harvest notes"]').waitFor()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await browser.newPage()
  t.after(() => visitor.close())
  visitor.setDefaultTimeout(5000)
  await visitor.goto(baseURL)
  await visitor.locator('.shape-link').press('Enter')
  await visitor.waitForURL(baseURL + '/products')
})
