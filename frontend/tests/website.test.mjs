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
  api = spawn('php', ['-d', 'upload_tmp_dir=' + dir, '-S', '127.0.0.1:' + apiPort, router], { cwd: join(backend, 'public'), env, stdio: 'ignore' })
  nuxt = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: { ...process.env, NITRO_HOST: '127.0.0.1', NITRO_PORT: String(frontPort), NUXT_PUBLIC_API_BASE: apiUrl,
      NUXT_PUBLIC_SANCTUM_BASE_URL: apiUrl, NUXT_SANCTUM_BASE_URL: apiUrl },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  await once(nuxt.stdout, 'data')
  browser = await chromium.launch()
})

test('sign-in form fits each viewport and lets an administrator retry without losing their email', async t => {
  const page = await tab(t)
  await open(page, '/admin/login')
  for (const [width,height] of [[1440,900],[1280,720],[820,1000],[390,844],[320,568]]) {
    await page.setViewportSize({width,height})
    const dimensions = await page.evaluate(() => ({
      width:document.documentElement.scrollWidth,
      bottom:document.querySelector('button[type=submit]').getBoundingClientRect().bottom,
      artworkHeight:document.querySelector('.art-image').getBoundingClientRect().height,
    }))
    assert.equal(dimensions.width,width)
    assert.ok(dimensions.bottom <= height)
    if (width > 820) assert.ok(dimensions.artworkHeight > 300)
  }
  const email = page.getByLabel('Email address', {exact:true})
  const field = page.getByLabel('Password', {exact:true})
  await email.fill('admin@site.test')
  await field.fill('sample')
  await button(page,'Show password').click()
  assert.equal(await field.getAttribute('type'), 'text')
  await button(page,'Hide password').click()
  assert.equal(await field.getAttribute('type'), 'password')
  await page.route('**/api/login', route => route.fulfill({ status:422,
    headers:{'access-control-allow-origin':url,'access-control-allow-credentials':'true'},
    json:{ errors:{email:['Please check your credentials.']} } }),{times:1})
  await button(page, 'Sign in').click()
  await page.getByRole('alert').waitFor()
  assert.equal(await email.inputValue(),'admin@site.test')
  assert.ok(await button(page,'Sign in').isEnabled())
})

test('a database draft opens in a second session and publishes atomically', async t => {
  const first = await tab(t)
  await login(first, 'admin')
  await open(first, '/admin-builder?view=about')
  const saved = first.waitForResponse(res => res.url().endsWith('/admin/draft') && res.request().method() === 'PUT')
  await first.getByLabel('Page title', { exact: true }).fill('Updated company story')
  assert.equal((await saved).status(), 204)
  const second = await tab(t)
  await login(second, 'admin')
  await open(second, '/admin-builder')
  await button(second, 'Restore draft').click()
  await button(second, 'Content').click()
  assert.equal(await second.getByLabel('Page title', { exact: true }).inputValue(), 'Updated company story')
  await button(second, 'Publish').click()
  await second.getByText('Published just now').waitFor()
  const visitor = await tab(t)
  await open(visitor, '/about-us')
  await visitor.getByRole('heading', { name: 'Updated company story' }).waitFor()
})

test('builder sign-out closes the session and direct sign-in returns to the dashboard', async t => {
  const page = await tab(t)
  await login(page, 'admin')
  await open(page, '/admin-builder')
  await button(page, 'Open profile').click()
  const profile = page.getByRole('dialog', {name:'My profile'})
  await profile.getByText('admin@site.test', {exact:true}).waitFor()
  await profile.getByText('Administrator', {exact:true}).waitFor()
  await button(profile, 'Sign out').click()
  await page.waitForURL(url + '/admin/login')
  await page.goto(url + '/admin')
  await page.waitForURL(url + '/admin/login')
  await login(page, 'admin')
  assert.equal(await page.locator('.workbench').count(), 0)
})

test('a superadmin can sign out from the profile on a mobile module', async t => {
  const page = await tab(t, 390)
  await login(page, 'superadmin')
  await open(page, '/admin-builder/hero')
  await button(page, 'Open profile').click()
  const profile = page.getByRole('dialog', {name:'My profile'})
  await profile.getByText('LEADS Agri Superadmin', {exact:true}).waitFor()
  await profile.getByText('superadmin@site.test', {exact:true}).waitFor()
  await profile.getByText('Superadmin', {exact:true}).waitFor()
  await button(profile, 'Sign out').click()
  await page.waitForURL(url + '/admin/login')
  await page.goto(url + '/admin-builder/hero')
  await page.waitForURL(url + '/admin/login?**')
  assert.equal(new URL(page.url()).searchParams.get('redirect'), '/admin-builder/hero')
})

test('a linked component retains its source across a Laravel round trip', async t => {
  const page = await tab(t)
  await login(page, 'admin')
  await open(page, '/admin-builder')
  const editor = page.frameLocator('.sheet.current iframe')
  await editor.locator('html.studio-inspect-on').waitFor()
  await button(page, 'Add button').click()
  await button(page.getByRole('dialog'), 'Insert layer').click()
  const caption = page.getByLabel('Button text', { exact: true })
  await caption.fill('Locate a store')
  await button(page, 'Create component').click()
  await button(page, 'Layers').click()
  await button(page, 'News page').click()
  await button(page, 'Assets').click()
  await button(page, 'Locate a store').click()
  await editor.getByRole('link', { name:'Locate a store' }).waitFor()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact:true }).waitFor()
  await open(page, '/admin-builder?page=news')
  await editor.locator('html.studio-inspect-on').waitFor()
  await editor.getByRole('link', { name:'Locate a store' }).dblclick()
  await button(page, 'Edit main component').click()
  await caption.fill('Find a store')
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact:true }).waitFor()
  const visitor = await tab(t)
  for (const path of ['/', '/news']) {
    await open(visitor, path)
    const link = visitor.getByRole('link', { name:'Find a store', exact:true })
    assert.equal(await link.getAttribute('href'), '/where-to-buy')
  }
})

test('product content stays separate from layouts published through the builder', async t => {
  const page = await tab(t, 1440)
  await login(page, 'admin')
  await page.locator('.desk-bar').getByRole('heading', {name:'Dashboard'}).waitFor()
  assert.equal(await page.locator('.desk-bar img').count(),0)
  await page.getByRole('navigation', { name: 'Admin modules' }).getByRole('link', { name: 'Products' }).click()
  await page.waitForURL(url + '/admin/products')
  assert.equal(await page.locator('a[href^="/admin-builder"]').count(),0)
  await open(page, '/admin-builder?page=products')
  const frame = page.frameLocator('.sheet.current iframe')
  await frame.locator('[data-studio-block-page=products]').first().waitFor()
  await button(page, 'Assets').click()
  await button(page, 'Crop spotlight').click()
  await button(page.getByRole('dialog'), 'Insert layer').click()
  await frame.getByText('Growing rice', { exact: true }).waitFor()
  await page.getByRole('complementary', { name: 'Properties' }).getByLabel('Title', { exact: true }).fill('Rice spotlight')
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await tab(t)
  await open(visitor, '/products')
  await visitor.getByRole('heading', { name: 'Rice spotlight', exact: true }).waitFor()
  assert.equal(await visitor.locator('.studio-rich-copy a[href="/products"]').count(), 1)
})

test('News previews a reel, ignores a late response, and publishes just the selected thumbnail and link', async t => {
  const page = await tab(t, 390)
  await login(page, 'admin')
  const before = await (await fetch(apiUrl + '/api/content')).json()
  await page.locator('.catalog-link[href="/admin/news"]').click()
  await page.getByRole('link', { name: 'Real Farmers reels', exact: true }).click()
  const first = page.locator('.reel-card').first()
  const link = first.getByLabel('Story video link')
  const image = first.locator('.admin-image-preview img')
  const cover = '/leads/banner-2.webp'
  const headers = { 'access-control-allow-origin': url, 'access-control-allow-credentials': 'true' }
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/api/admin/reel-thumbnail', async route => {
    const { url: video } = route.request().postDataJSON()
    if (video.endsWith('/333')) return route.fulfill({ status: 422, headers, json: { message: 'No public thumbnail was available.' } })
    const delayed = video.endsWith('/111')
    if (delayed) await gate
    await route.fulfill({ headers, json: { width: 720, height: 1280, url: delayed ? '/leads/banner-1.webp' : cover } })
  })
  const request = page.waitForRequest(req => req.url().endsWith('/reel-thumbnail') && req.method() === 'POST')
  await link.fill('https://www.facebook.com/reel/111')
  await request
  assert.ok(await button(page, 'Getting thumbnails…').isDisabled())
  const url2 = 'https://www.facebook.com/reel/222'
  await link.fill(url2)
  await first.getByText('HD · 720 × 1280').waitFor()
  release()
  assert.equal(await image.getAttribute('src'), cover)
  const visitor = await tab(t)
  await open(visitor, '/')
  const card = visitor.locator('#farmer-videos a').first()
  assert.notEqual(await card.getAttribute('href'), url2)
  await first.getByLabel('Story title').fill('Growing together')
  const saving = page.waitForRequest(req => req.method() === 'PATCH')
  await button(page, 'Publish reels').click()
  assert.deepEqual((await saving).postDataJSON().fields, { farmerStory1: cover, farmerStory1Title: 'Growing together', farmerStory1Url: url2 })
  await page.getByText('Published just now').waitFor()
  const after = await (await fetch(apiUrl + '/api/content')).json()
  assert.deepEqual(after.news, before.news)
  assert.deepEqual(after.studio.pages.about, before.studio.pages.about)
  await open(visitor, '/')
  assert.equal(await card.getAttribute('href'), url2)
  assert.equal(await card.locator('img').getAttribute('src'), cover)
  await card.getByText('Growing together').waitFor()
  await link.fill('https://www.facebook.com/reel/333')
  await first.getByText('No public thumbnail was available.').waitFor()
  assert.equal(await image.getAttribute('src'), cover)
  await button(page, 'Publish reels').click()
  await page.getByText(/Choose a thumbnail or keep/).waitFor()
  await button(first, 'Keep current image').click()
  await button(page, 'Publish reels').click()
  await page.getByText('Published just now').waitFor()
  await open(visitor, '/')
  assert.equal(await card.getAttribute('href'), 'https://www.facebook.com/reel/333')
  assert.equal(await card.locator('img').getAttribute('src'), cover)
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
  await open(page, '/admin-builder')
  await button(page, 'News article').click()
  const preview = page.locator('.sheet.current iframe')
  await page.frameLocator('.sheet.current iframe').locator('[data-studio-block-page=newsDetail]').first().waitFor()
  assert.equal(new URL(await preview.evaluate(el => el.src)).pathname, news.cards[1].to)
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
  await page.locator('.overview').waitFor()
}
const button = (root, name) => root.getByRole('button', { name, exact: true })

test('only a superadmin can create and download a private backup on mobile', async t => {
  const admin = await tab(t)
  await login(admin, 'admin')
  await admin.getByRole('heading', {name:'Dashboard'}).waitFor()
  assert.equal(await admin.getByRole('link', { name: 'Backups' }).count(), 0)
  await admin.goto(url + '/admin/backups')
  await admin.waitForURL(url + '/admin')

  const owner = await tab(t, 390)
  await login(owner, 'superadmin')
  await button(owner, 'Browse modules').click()
  assert.equal(await owner.getByRole('dialog', { name: 'Module shortcuts' }).getByRole('link', { name: 'Backups', exact: true }).count(),0)
  await open(owner, '/admin/backups')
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
  const listed = page.locator('main article h3')
  const initial = await listed.allTextContents()
  assert.equal(initial.length, 3)
  await button(page, 'Next page').click()
  assert.notDeepEqual(await listed.allTextContents(), initial)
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

test('reuse an uploaded image, publish responsive cards and restore a removed card through Laravel', async t => {
  const page = await tab(t, 1440)
  await login(page, 'admin')
  await open(page, '/admin-builder/media')
  await page.getByRole('button', { name: 'Upload images', disabled: false }).waitFor()
  await page.locator('input[type=file]').setInputFiles({
    name: 'workshop-photo.png', mimeType: 'image/png',
    buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'),
  })
  await button(page, 'workshop-photo.png').waitFor()
  const address = await page.getByLabel('Image address').inputValue()
  assert.ok(address.startsWith(apiUrl + '/api/media/'), address + ' expected on ' + apiUrl)
  await open(page, '/admin-builder?page=about')
  const frame = page.frameLocator('.sheet.current iframe')
  await frame.locator('html.studio-inspect-on').waitFor()
  await button(page, 'Assets').click()
  await button(page, 'Auto layout').click()
  await button(page.getByRole('dialog'), 'Insert layer').click()
  const panel = page.getByRole('complementary', { name: 'Properties' })
  await button(panel, 'Choose image').click()
  const gallery = page.getByRole('dialog', { name: 'Choose an image' })
  await gallery.getByLabel('Search images').fill('workshop')
  await button(gallery, 'workshop-photo.png').click()
  await panel.getByLabel('Card title').fill('Workshop day')
  const heading = frame.getByRole('heading', { name: 'Workshop day' })
  await heading.click()
  await button(page, 'Laptop').click()
  await button(panel, 'Dark').click()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await tab(t, 1280)
  await open(visitor, '/about-us')
  const published = visitor.getByRole('heading', { name: 'Workshop day' })
  await published.waitFor()
  assert.equal(await visitor.locator('[data-studio-item] img').first().getAttribute('src'), address)
  const background = () => published.evaluate(el => getComputedStyle(el).backgroundColor)
  assert.equal(await background(), 'rgb(0, 76, 51)')
  await visitor.setViewportSize({ width: 1440, height: 900 })
  assert.notEqual(await background(), 'rgb(0, 76, 51)')
  await heading.dblclick()
  await button(panel, 'Archive card').click()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  await open(page, '/admin/archive')
  await page.getByText(/The archive is empty/).waitFor()
  await open(page, '/admin-builder/archive')
  await page.getByText('Workshop day', { exact: true }).waitFor()
  await button(page, 'Restore').click()
  await button(page, 'Restore item').click()
  await page.getByText(/The archive is empty/).waitFor()
  await open(visitor, '/about-us')
  await published.waitFor()
})

test('a catalog connection publishes to Laravel without changing its original record URL', async t => {
  const page = await tab(t, 1440)
  await login(page, 'admin')
  await open(page, '/admin-builder?page=products')
  const cards = page.frameLocator('.sheet.current iframe').locator('.product-grid a')
  const original = await cards.first().getAttribute('href')
  await page.locator('.linked').first().locator('.screen-label button').click()
  const picker = page.getByLabel('Find a destination')
  await picker.fill('/#real-farmers')
  await picker.press('Enter')
  await page.frameLocator('.sheet.current iframe').locator('.product-grid a[href="/#real-farmers"]').waitFor()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await tab(t, 1280)
  await open(visitor, '/products')
  assert.equal(await visitor.locator('.product-grid a').first().getAttribute('href'), '/#real-farmers')
  await visitor.locator('.product-grid a').first().click()
  await visitor.waitForURL(url + '/#real-farmers')
  await visitor.locator('#real-farmers').waitFor()
  assert.equal((await fetch(url + original)).status, 200)
})
