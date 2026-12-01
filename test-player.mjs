import { chromium } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const base = 'https://trilha-bice.vercel.app'
const lessonId = 'ccf043b0-e093-46df-8a4b-b56217ed2ec7'
const courseId = 'dd915a9d-a7ad-4d57-983c-baee7e96202c'
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = `e2e-player-${Date.now()}@example.com`
const password = 'TestePlayer123!'

const admin = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })
let userId = null
let browser = null

try {
  const created = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Aluno Player E2E' },
  })
  if (created.error) throw created.error
  userId = created.data.user.id

  const published = await admin
    .from('lessons')
    .update({ published_at: new Date().toISOString(), is_free: true })
    .eq('id', lessonId)
  if (published.error) throw published.error

  browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  let tokenStatus = null
  let tokenBody = null
  page.on('response', async (response) => {
    if (response.url().includes('/api/video/token')) {
      tokenStatus = response.status()
      tokenBody = await response.text().catch(() => null)
    }
  })

  await page.goto(`${base}/entrar`, { waitUntil: 'networkidle' })
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(password)
  await page.getByRole('button', { name: /^Entrar$/ }).click()
  await page.waitForURL(/\/app/, { timeout: 20000 })
  await page.goto(`${base}/app/curso/${courseId}/aula/${lessonId}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(8000)
  await page.screenshot({ path: '/tmp/opencode/player-test.png', fullPage: true })

  console.log('url:', page.url())
  console.log('token status:', tokenStatus)
  if (tokenBody) {
    try {
      const parsed = JSON.parse(tokenBody)
      console.log('token keys:', Object.keys(parsed), 'hasToken:', Boolean(parsed.token), 'customerCode:', parsed.customerCode)
    } catch {
      console.log('token body:', tokenBody.slice(0, 200))
    }
  }
  const text = await page.locator('body').innerText()
  console.log('page excerpt:', text.replace(/\s+/g, ' ').slice(0, 400))
} finally {
  if (browser) await browser.close()
  await admin.from('lessons').update({ published_at: null, is_free: false }).eq('id', lessonId)
  if (userId) await admin.auth.admin.deleteUser(userId)
  console.log('cleanup: aula voltou a rascunho; usuário de teste removido')
}
