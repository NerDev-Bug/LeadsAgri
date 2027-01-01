import assert from 'node:assert/strict'
import { test } from 'node:test'
import { baseURL, browser, workbench as editor, fixture } from './studio-fixture.mjs'

const menu = ['/', '/products', '/news', '/about-us', '/#real-farmers', '/where-to-buy']
const routes = ['home', 'products', 'productDetail', 'news', 'newsDetail', 'whereToBuy', 'about']
const button = (page, name) => page.getByRole('button', { name, exact: true })
const hrefs = locator => locator.evaluateAll(links => links.map(link => link.getAttribute('href')))
const hidden = /kaagapay tips|solutions by crop|hybrid rice seeds|boss ng bukid|digisaka|contact us|careers|subscribe to updates/i

async function visit(t, path, width = 1366) {
  const page = await browser.newPage({ viewport: { width, height: 860 } })
  const errors = []
  page.setDefaultTimeout(6500)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && msg.text().includes('Hydration')) errors.push(msg.text())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await open(page, path)
  return page
}

async function open(page, path) {
  const response = await page.goto(baseURL + path)
  assert.equal(response.status(), 200, path)
  await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__)
  assert.doesNotMatch(await page.locator('body').innerText(), hidden)
}

function allowPublish(t, initial = {}) {
  fixture.published = initial
  t.after(() => { fixture.published = undefined })
  return initial
}

async function publish(page, name) {
  await button(page, name).click()
  await page.getByText('Published just now', { exact: true }).waitFor()
}

test('desktop and phone navigation expose all five areas, and Real Farmers scrolls to the carousel', async t => {
  for (const width of [1366, 390]) {
    const page = await visit(t, '/', width)
    assert.deepEqual(await hrefs(page.locator('header nav a')), menu)
    assert.deepEqual(await hrefs(page.locator('footer a[href^="/"]:not(:has(img))')), menu)
    assert.deepEqual(await page.locator('main [data-studio-block]').evaluateAll(blocks => blocks.map(el => el.dataset.studioBlock)),
      ['home-hero', 'home-search', 'home-farmers', 'home-dealer', 'home-news'])
    assert.equal(await page.locator('#farmer-videos a').count(), 5)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width === 390) await button(page, 'Open menu').click()
    await page.locator('header a[href="/#real-farmers"]').click()
    await page.waitForURL('**/#real-farmers')
    await page.waitForFunction(() => {
      const top = document.querySelector('#real-farmers h2').getBoundingClientRect().top
      return top >= document.querySelector('header').getBoundingClientRect().bottom && top < innerHeight / 2
    })
    assert.deepEqual(await page.locator('img').evaluateAll(images => images.filter(img => !img.naturalWidth).map(img => img.src)), [])
  }
})

test('old public, admin, custom preview and bundled asset URLs are unavailable even to a signed-in editor', async () => {
  for (const path of [
    '/kaagapay-tips', '/kaagapay-tips/el-nino', '/solutions-by-crop/rice', '/contact-us', '/careers',
    '/hybrid-rice-seeds', '/hybrid-rice-seeds/jackpot-102', '/boss-ng-bukid', '/search?q=rice',
    '/old-campaign?studioPreview=1&previewPage=products', '/admin-builder/crops', '/admin-builder/tips', '/admin-builder/homepage',
    '/admin-builder/navigation', '/admin-builder/media', '/admin-builder/pages',
    '/leads/banner-3.webp', '/leads/digicomposite.webp', '/leads/LAV%20777%20(1).png', '/leads/LEADS%20143%20(2).png',
  ]) {
    const res = await fetch(baseURL + path)
    await res.body.cancel()
    assert.equal(res.status, 404, path)
  }
})

test('old overrides cannot reintroduce hidden sections, pages, search results, slides, or menu items', async t => {
  const stale = { title: 'OLD-CONTENT', label: 'OLD-CONTENT', to: '/careers' }
  allowPublish(t, {
    builder: { layout: ['tips', 'seeds', 'news', 'digisaka', 'solutions', 'farmers'] },
    tips: [stale], crops: [stale], hero: { slides: [stale] },
    studio: { header: { nav: [stale], ctaTo: '/careers' }, pages: { careers: stale, campaign: { ...stale, custom: true } } },
    footer: { quickLinks: [stale] },
  })
  const page = await visit(t, '/')
  assert.doesNotMatch(await page.locator('body').innerText(), /OLD-CONTENT/)
  assert.deepEqual(await hrefs(page.locator('header nav a')), menu)
  await page.getByLabel('Search products').fill('OLD-CONTENT')
  await page.locator('.suggest p').waitFor()
  await open(page, '/admin-builder?view=careers')
  assert.equal(await page.locator('.pages [aria-current=page] span').innerText(), 'Homepage')
  assert.doesNotMatch(await page.locator('.wb-nav').innerText(), /OLD-CONTENT/)
})

test('product search routes to the filtered catalog and opens a product detail', async t => {
  const page = await visit(t, '/')
  const search = page.getByLabel('Search products')
  await search.fill('Rice')
  await page.locator('.suggest a').first().waitFor()
  assert.ok((await hrefs(page.locator('.suggest a'))).every(path => path.startsWith('/products/')))
  await search.press('Enter')
  await page.waitForURL('**/products?q=Rice')
  assert.equal(await page.locator('.toolbar input').inputValue(), 'Rice')
  const card = page.locator('main a[href^="/products/"]').first()
  const name = await card.locator('h3').innerText()
  await card.click()
  await page.getByRole('heading', { name, exact: true }).first().waitFor()
  await page.locator('main a[href="/where-to-buy"]').waitFor()
})

test('crop-specific records keep distinct detail URLs and crop filters match the selected crop', async t => {
  const page = await visit(t, '/products')
  const cards = page.locator('main a[href^="/products/"]')
  const paths = await hrefs(cards)
  assert.equal(new Set(paths).size, paths.length)
  assert.ok(paths.includes('/products/ismart-nano-urea'))
  await page.locator('.toolbar select').first().selectOption({ label: 'Corn' })
  const labels = await cards.locator('small').allTextContents()
  assert.ok(labels.length && labels.every(label => label.endsWith('· Corn')))
  await page.locator('main a[href="/products/ismart-nano-urea-corn"]').click()
  await page.locator('main a[aria-current="page"][href="/products/ismart-nano-urea-corn"]').filter({ hasText: /^Corn$/ }).waitFor()
  await page.locator('main p').filter({ hasText: /^Corn$/ }).waitFor()
})

test('page flow lists only available screens and routes product searches to the restricted catalog', async t => {
  const {page} = await editor(t)
  await button(page,'Show links from Product search').click()
  assert.equal(await page.locator('.pages .tree-row').count(),routes.length)
  assert.doesNotMatch(await page.locator('.wb-nav').innerText(),hidden)
  const targets = await page.locator('.linked iframe').evaluateAll(frames => frames.map(f => new URL(f.src).pathname))
  assert.ok(targets.length > 0 && targets.every(path => path === '/products'))
  await page.locator('.linked .loading').first().waitFor({state:'detached'})
  await page.getByLabel('Source section').selectOption('header')
  assert.doesNotMatch(await page.locator('.routes').innerText(),hidden)
  assert.ok(await button(page,'Publish').isDisabled())
})

test('restricted dashboard lists the five modules and the editor still publishes farmer and About changes', async t => {
  const saved = allowPublish(t)
  const page = await visit(t, '/admin-builder')
  await page.getByRole('link', {name:'Go to dashboard'}).click()
  await page.getByRole('heading', {name:'Dashboard'}).waitFor()
  assert.doesNotMatch(await page.locator('body').innerText(), hidden)
  const shortcuts = page.getByRole('navigation', { name: 'Admin modules' }).locator('.module-card')
  assert.deepEqual(await hrefs(shortcuts), ['/admin/products', '/admin/news', '/admin/dealers', '/admin/inbox', '/admin/archive'])
  assert.equal(await page.getByRole('heading', {name:'Homepage', exact:true}).count(), 0)
  assert.equal(await page.getByRole('link', {name:'Colors and text'}).count(), 0)
  assert.equal(await page.locator('.module-rail').count(), 0)
  await open(page, '/admin-builder?view=home&section=farmers')
  const stories = page.locator('.inspector .wb-fields details')
  await stories.first().locator('summary').click()
  assert.equal(await stories.count(), 5)
  await stories.first().getByLabel('Story title').fill('A new farmer story')
  const video = stories.first().getByLabel('Story video link')
  await video.fill('javascript:alert(1)')
  await button(page, 'Publish').click()
  await page.getByText(/Use a complete HTTPS link/).waitFor()
  assert.deepEqual(saved, {})
  await video.fill('https://www.facebook.com/leadsagri/videos/123/')
  await stories.first().getByText('HD · 720 × 1280').waitFor()
  await publish(page, 'Publish')
  assert.deepEqual(Object.keys(saved.studio.pages).sort(), [...routes].sort())
  // Only the farmer video settings in studio changed.
  assert.equal(saved.homepage, undefined)
  assert.equal(saved.tips, undefined)
  assert.equal(saved.crops, undefined)
  await open(page, '/admin-builder?view=about')
  await page.getByLabel('Page title', { exact: true }).fill('About our company')
  await publish(page, 'Publish')
  const visitor = await visit(t, '/')
  await visitor.locator('#farmer-videos').getByText('A new farmer story').waitFor()
  assert.equal(await visitor.getByRole('link', { name: 'A new farmer story' }).getAttribute('href'), 'https://www.facebook.com/leadsagri/videos/123/')
  await open(visitor, '/about-us')
  await visitor.getByRole('heading', { name: 'About our company', exact: true }).waitFor()
})

test('Products, News and Dealers publish through their dedicated forms to the public site', async t => {
  const saved = allowPublish(t)
  const page = await visit(t, '/admin/products')
  await page.getByPlaceholder('Product name').fill('Sample product')
  await publish(page, 'Publish products')
  assert.ok(saved.products.every(row => row[16].startsWith('/products/')))
  await open(page, '/admin/news')
  await page.getByLabel('Card headline').first().fill('New report')
  await page.getByLabel('Article headline').first().fill('Published report')
  await publish(page, 'Publish news & articles')
  await open(page, '/admin/dealers')
  await button(page, 'Edit').first().click()
  await page.getByPlaceholder('Business or dealer name').fill('Demo dealer')
  await button(page, 'Update dealer').click()
  await publish(page, 'Publish dealers')
  const visitor = await visit(t, '/products/sample-product')
  await visitor.getByRole('heading', { name: 'Sample product' }).waitFor()
  await open(visitor, '/news')
  await visitor.getByText('New report', { exact: true }).click()
  await visitor.getByRole('heading', { name: 'Published report' }).waitFor()
  await open(visitor, '/where-to-buy')
  await button(visitor, 'Find Dealers').click()
  await visitor.getByText('Demo dealer', { exact: true }).waitFor()
})

test('live editor limits routes and blocks and retains a new block through recovery and publish', async t => {
  const saved = allowPublish(t)
  const { page, frame, panel } = await editor(t)
  assert.deepEqual(await page.locator('.pages .tree-row span').allTextContents(),
    ['Homepage', 'Products page', 'Product detail', 'News page', 'News article', 'About LEADS', 'Where to Buy'])
  const drawer = page.locator('.wb-nav')
  assert.equal(await drawer.locator('.branch[draggable=true]').count(), 5)
  assert.doesNotMatch(await drawer.innerText(), hidden)
  assert.equal(await button(page, 'New page').count(), 0)
  await button(drawer, 'Assets').click()
  await button(drawer, 'Text and image').click()
  await page.getByRole('dialog').locator('textarea').fill('Local updates')
  await button(page.getByRole('dialog'), 'Insert layer').click()
  const title = panel.getByLabel('Title', { exact: true })
  await title.fill('Dealer announcements')
  await title.press('Control+s')
  await page.getByText(/Draft saved in this tab/).waitFor()
  assert.deepEqual(saved, {})
  page.once('dialog', dialog => dialog.accept())
  await page.reload()
  await button(page, 'Restore draft').click()
  await frame.getByText('Dealer announcements').waitFor()
  await button(page, 'Publish').click()
  await page.getByText('Published', { exact: true }).waitFor()
  const visitor = await visit(t, '/')
  await visitor.getByText('Dealer announcements').waitFor()
})
