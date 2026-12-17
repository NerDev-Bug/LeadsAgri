import assert from 'node:assert/strict'
import { spawn, execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'

// Exercise the real Laravel session, CSRF, permissions and publishing API in a disposable database.
const backend = fileURLToPath(new URL('../../backend/', import.meta.url))
const dir = mkdtempSync(join(backend, 'storage/framework/testing/web-'))
const db = join(dir, 'test.sqlite')
const password = randomBytes(18).toString('hex')
let api, nuxt, browser, url, apiUrl

async function port() {
  const server = createServer().listen(0, '127.0.0.1')
  await once(server, 'listening')
  const number = server.address().port
  await new Promise(resolve => server.close(resolve))
  return number
}

before(async () => {
  const apiPort = await port()
  const frontPort = await port()
  url = 'http://127.0.0.1:' + frontPort
  apiUrl = 'http://127.0.0.1:' + apiPort
  writeFileSync(db, '')
  const env = {
    ...process.env, APP_ENV: 'testing', APP_CONFIG_CACHE: join(dir, 'config.php'), DB_CONNECTION: 'sqlite', DB_DATABASE: db, DB_URL: '',
    APP_KEY: 'base64:' + randomBytes(32).toString('base64'), APP_URL: apiUrl, FRONTEND_URL: url,
    SESSION_DOMAIN: '127.0.0.1', SESSION_DRIVER: 'database', CACHE_STORE: 'array',
    SANCTUM_STATEFUL_DOMAINS: '127.0.0.1:' + frontPort, ADMIN_EMAIL: 'admin@site.test',
    LEADS_BACKUP_DIR: join(dir, 'backups'), LEADS_BACKUP_PASSWORD: randomBytes(32).toString('hex'),
    SUPERADMIN_EMAIL: 'superadmin@site.test', SUPERADMIN_PASSWORD: password, ADMIN_PASSWORD: password,
  }
  execFileSync('php', ['artisan', 'migrate', '--seed'], { cwd: backend, env })
  // Use the same front controller as artisan serve, including for .zip and image routes.
  const router = join(backend, 'vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php')
  api = spawn('php', ['-S', '127.0.0.1:' + apiPort, router], { cwd: join(backend, 'public'), env, stdio: 'ignore' })
  nuxt = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: String(frontPort), NUXT_PUBLIC_API_BASE: apiUrl,
      NUXT_PUBLIC_SANCTUM_BASE_URL: apiUrl, NUXT_SANCTUM_BASE_URL: apiUrl },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  await once(nuxt.stdout, 'data')
  browser = await chromium.launch()
})

test('a database draft opens in a second session and publishes atomically', async t => {
  const first = await tab(t)
  await login(first, 'admin')
  await open(first, '/admin/builder?view=about')
  const saved = first.waitForResponse(res => res.url().endsWith('/admin/draft') && res.request().method() === 'PUT')
  await first.getByLabel('Page title', { exact: true }).fill('Updated company story')
  assert.equal((await saved).status(), 204)
  const second = await tab(t)
  await login(second, 'admin')
  await open(second, '/admin/builder?view=about')
  await button(second, 'Restore draft').click()
  assert.equal(await second.getByLabel('Page title', { exact: true }).inputValue(), 'Updated company story')
  await button(second, 'Publish site').click()
  await second.getByText('Published just now').waitFor()
  const visitor = await tab(t)
  await open(visitor, '/about-us')
  await visitor.getByRole('heading', { name: 'Updated company story' }).waitFor()
})

test('archived news is absent from listings, direct URLs and search, and can be restored', async t => {
  const page = await tab(t)
  await login(page, 'admin')
  const news = (await (await fetch(apiUrl + '/api/content')).json()).news
  const card = news.cards[0]
  await open(page, '/admin/news')
  page.once('dialog', dialog => dialog.accept())
  await button(page, 'Archive story').first().click()
  await button(page, 'Publish news & articles').click()
  await page.getByText('Published just now').waitFor()
  assert.equal((await fetch(url + card.to)).status, 404)
  for (const path of ['/news', '/search?q=' + encodeURIComponent(card.title)]) {
    await open(page, path)
    assert.equal(await page.locator('a[href="' + card.to + '"]').count(), 0)
  }
  await open(page, '/admin/archive')
  await button(page, 'Restore').click()
  await button(page, 'Restore item').click()
  await page.getByText(/The archive is empty/).waitFor()
  await open(page, card.to)
})

after(async () => {
  await browser?.close()
  for (const server of [nuxt, api]) {
    if (server && server.exitCode === null) {
      const stopped = once(server, 'exit')
      server.kill()
      await stopped
    }
  }
  rmSync(dir, { recursive: true, maxRetries: 3 })
})

async function tab(t, width = 1366) {
  const page = await browser.newPage({ viewport: { width, height: 860 } })
  const errors = []
  page.setDefaultTimeout(8000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && msg.text().includes('Hydration')) errors.push(msg.text())
  })
  page.on('response', res => {
    if (res.url().startsWith(apiUrl) && res.status() >= 400 && !res.url().endsWith('/api/user')) {
      console.log(res.request().method(), res.url(), res.status())
    }
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  return page
}

async function open(page, path) {
  const response = await page.goto(url + path)
  assert.equal(response.status(), 200, path)
  await page.waitForFunction(() => window.__LEADS_CONTENT_READY__ && document.querySelector('#__nuxt')?.__vue_app__)
}

async function login(page, role) {
  await open(page, '/admin/login')
  await page.locator('[type=email]').fill(role + '@site.test')
  await page.locator('[type=password]').fill(password)
  await page.locator('button[type=submit]').click()
  await page.waitForURL(url + '/admin')
  await page.locator('.admin-hub-intro').waitFor()
}
const button = (root, name) => root.getByRole('button', { name, exact: true })

test('only a superadmin can create and download a private backup on mobile', async t => {
  const admin = await tab(t)
  await login(admin, 'admin')
  assert.equal(await admin.getByRole('link', { name: 'Backups' }).count(), 0)
  await admin.goto(url + '/admin/backups')
  await admin.waitForURL(url + '/admin')

  const owner = await tab(t, 390)
  await login(owner, 'superadmin')
  await owner.getByRole('link', { name: 'Backups', exact: true }).click()
  await owner.getByText(/No backups yet/).waitFor()
  await button(owner, 'Create backup').click()
  const download = button(owner, 'Download ZIP')
  await download.waitFor({ timeout: 30000 })
  assert.equal(await owner.evaluate(() => document.documentElement.scrollWidth), 390)
  const [file, response] = await Promise.all([
    owner.waitForEvent('download', { timeout: 30000 }),
    owner.waitForResponse(res => res.url().includes('/admin/backups/'), { timeout: 30000 }),
    download.click({ timeout: 30000 }),
  ])
  assert.equal(response.status(), 200)
  assert.equal(response.headers()['content-type'], 'application/zip')
  assert.match(file.suggestedFilename(), /^leads-[a-f0-9-]+\.zip$/)
  assert.equal(await file.failure(), null)
  await owner.reload()
  await download.waitFor()
})

test('restored pages, catalog, dealer pagination and both visitor forms', async t => {
  const page = await tab(t, 390)
  const paths = ['/', '/about-us', '/news', '/boss-ng-bukid', '/careers', '/hybrid-rice-seeds',
    '/solutions-by-crop/rice', '/kaagapay-tips', '/search?q=rice', '/products']
  for (const path of paths) {
    await open(page, path)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Overflow on ' + path)
  }
  const cards = page.locator('.product-grid h3')
  const titles = await cards.allTextContents()
  assert.equal(titles.length, 46)
  assert.equal(new Set(titles).size, 46)
  await page.locator('.toolbar select').first().selectOption({ label: 'Corn' })
  await page.locator('a[href="/products/ismart-nano-urea-corn"]').click()
  await page.getByText('Corn', { exact: true }).first().waitFor()
  await open(page, '/where-to-buy')
  await button(page, 'Find Dealers').click()
  await button(page, 'Show more dealers').click()
  assert.equal(await page.locator('main .card').count(), 48)
  await open(page, '/contact-us')
  for (const [key, value] of Object.entries({ name: 'Visitor', email: 'visitor@example.test', mobile: '09123456789',
    province: 'Cebu', city: 'Cebu', message: 'Hello from the test.' })) {
    await page.locator('form [name="' + key + '"]').fill(value)
  }
  await page.locator('[name=topic]').selectOption({ index: 1 })
  await page.locator('[name=consent]').check()
  await button(page, 'Submit Inquiry').click()
  await page.getByText(/We received your inquiry/).waitFor()
  await page.locator('footer input').fill('visitor@example.test')
  await button(page, 'Subscribe').click()
  await page.getByText(/Thank you for subscribing/).waitFor()
  await login(page, 'admin')
  await open(page, '/admin/inbox')
  await page.getByText('Hello from the test.').waitFor()
  await button(page, 'Subscriptions').click()
  await page.getByText('visitor@example.test', { exact: true }).waitFor()
})

test('admin can archive and restore, only a superadmin sees permanent deletion', async t => {
  const page = await tab(t)
  await login(page, 'admin')
  await open(page, '/admin/products')
  await button(page, 'Add product').click()
  await page.getByPlaceholder('Product name', { exact: true }).fill('  fusion   ZC ')
  await button(page, 'Publish products').click()
  await page.getByText(/names and links must be unique/).waitFor()
  await page.getByPlaceholder('Product name', { exact: true }).fill('Archive sample')
  await button(page, 'Publish products').click()
  await page.getByText('Published just now').waitFor()
  async function archive() {
    await open(page, '/admin/products')
    await page.locator('.admin-master-item').filter({ hasText: 'Archive sample' }).click()
    page.once('dialog', dialog => dialog.accept())
    await button(page, 'Archive').click()
    await button(page, 'Publish products').click()
    await page.getByText('Published just now').waitFor()
    await open(page, '/admin/archive')
    await page.getByText('Archive sample', { exact: true }).waitFor()
  }
  await archive()
  assert.equal(await button(page, 'Delete permanently').count(), 0)
  assert.equal((await fetch(url + '/products/archive-sample')).status, 404)
  await button(page, 'Restore').click()
  await button(page, 'Restore item').click()
  await page.getByText(/The archive is empty/).waitFor()
  await open(page, '/products/archive-sample')
  await archive()
  const owner = await tab(t, 390)
  await login(owner, 'superadmin')
  await open(owner, '/admin/archive')
  await button(owner, 'Delete permanently').click()
  const dialog = owner.getByRole('dialog')
  assert.ok(await button(dialog, 'Delete permanently').isDisabled())
  await dialog.locator('input').fill('DELETE')
  await button(dialog, 'Delete permanently').click()
  await owner.getByText(/The archive is empty/).waitFor()
})
