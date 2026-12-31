import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { after, before } from 'node:test'
import { chromium } from 'playwright'

// Exercise the production editor and preview together, without a real login or database.
export const fixture = { published: undefined, editorId: 1 }
const api = createServer(async (req, res) => {
  const { published, editorId } = fixture
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*')
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', 'accept, content-type, x-requested-with, x-xsrf-token')
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, OPTIONS')
  res.setHeader('Content-Type', 'application/json')
  if (req.method === 'OPTIONS') return res.end()
  if (req.method === 'POST' && req.url === '/api/admin/reel-thumbnail') return res.end(JSON.stringify({url:'/leads/news1.webp',width:720,height:1280}))
  if (req.method === 'PUT' && req.url === '/api/admin/draft') return res.writeHead(204).end()
  if (published && req.method === 'PUT' && req.url === '/api/admin/content') {
    let body = ''
    for await (const chunk of req) body += chunk
    const records = Object.entries(JSON.parse(body).entries).map(([key, { value }]) => {
      published[key] = value
      return { key, value }
    })
    return res.end(JSON.stringify(records))
  }
  if (published && req.method === 'PUT' && req.url.startsWith('/api/admin/content/')) {
    const key = req.url.split('/').at(-1)
    let body = ''
    for await (const chunk of req) body += chunk
    published[key] = JSON.parse(body).value
    return res.end(JSON.stringify({ key, value: published[key] }))
  }
  if (req.method !== 'GET') return res.writeHead(405).end()
  res.setHeader('Set-Cookie', 'XSRF-TOKEN=test; Path=/')
  if (req.url === '/api/admin/archives' || req.url === '/api/admin/content' || req.url === '/api/admin/media') return res.end('[]')
  if (req.url.startsWith('/api/admin/inbox/')) return res.end(JSON.stringify({ data: [], last_page: 1, total: 0 }))
  if (req.url === '/api/content') return res.end(JSON.stringify(published || {}))
  res.end(JSON.stringify(req.url === '/api/user' ? { id: editorId, name: 'Editor', is_admin: true } : {}))
})
let server
export let browser, baseURL

before(async () => {
  api.listen(0, '127.0.0.1')
  await once(api, 'listening')
  const apiURL = 'http://127.0.0.1:' + api.address().port
  server = spawn(process.execPath, ['.output/server/index.mjs'], {
    stdio: ['ignore', 'pipe', 'inherit'],
    env: {
      ...process.env,
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: '0',
      NUXT_PUBLIC_API_BASE: apiURL,
      NUXT_PUBLIC_SANCTUM_BASE_URL: apiURL,
      NUXT_SANCTUM_BASE_URL: apiURL,
    },
  })
  for await (const line of server.stdout) {
    baseURL = line.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
    if (baseURL) break
  }
  assert.ok(baseURL, 'Nuxt did not start')
  browser = await chromium.launch()
})

after(async () => {
  await browser?.close()
  server?.kill()
  api.close()
})

export async function editor(t, width = 1366, height = 768) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && msg.text().includes('Hydration')) errors.push(msg.text())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(8000)
  await page.goto(baseURL + '/admin-builder')
  const frame = page.frameLocator('iframe[title="Live website editor"]')
  await frame.locator('html.studio-inspect-on').waitFor()
  await page.locator('.studio-preview-loading').waitFor({ state: 'hidden' })
  await page.locator('.studio-tour').waitFor()
  const panel = page.locator('.studio-toolkit')
  assert.ok(await panel.isHidden())
  const toggle = page.locator('.studio-inspect-toggle')
  return { page, frame, panel, toggle }
}

export async function workbench(t, width = 1366, height = 840, query = '') {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => {
    if (msg.type() === 'error' && msg.text().includes('Hydration')) errors.push(msg.text())
  })
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(6200)
  await page.goto(baseURL + '/admin-builder' + query)
  const frame = page.frameLocator('.sheet.current iframe')
  await frame.locator('html.studio-inspect-on').waitFor()
  await page.locator('.sheet.current .loading').waitFor({ state: 'detached' })
  const panel = page.getByRole('complementary', { name: 'Properties' })
  return { page, frame, panel }
}
