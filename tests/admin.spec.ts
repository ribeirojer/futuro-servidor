import { expect, test } from '@playwright/test'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const cloudflareAccountId = process.env.CLOUDFLARE_ACCOUNT_ID
const cloudflareToken = process.env.CLOUDFLARE_STREAM_API_TOKEN
const password = 'Teste123!'

test.describe('admin de conteúdo', () => {
  const stamp = Date.now()
  const courseTitle = `Curso Admin E2E ${stamp}`
  const adminEmail = `admin-e2e-${stamp}@futuroservidor.com.br`
  const studentEmail = `aluno-admin-e2e-${stamp}@futuroservidor.com.br`
  let adminUserId: string | undefined
  let studentUserId: string | undefined
  let courseId: string | undefined
  let lessonId: string | undefined
  let streamUid: string | undefined

  test.skip(
    process.env.RUN_ADMIN_E2E !== '1',
    'Defina RUN_ADMIN_E2E=1 para executar os testes do admin.'
  )
  test.setTimeout(120_000)

  function adminClient() {
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Credenciais do Supabase ausentes.')
    }
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }

  test.beforeAll(async () => {
    const admin = adminClient()

    const { data: adminUser, error: adminError } = await admin.auth.admin.createUser({
      email: adminEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Admin E2E' },
    })
    if (adminError) throw adminError
    adminUserId = adminUser.user.id

    const { error: roleError } = await admin
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', adminUserId)
    if (roleError) throw roleError

    const { data: studentUser, error: studentError } =
      await admin.auth.admin.createUser({
        email: studentEmail,
        password,
        email_confirm: true,
        user_metadata: { full_name: 'Aluno E2E' },
      })
    if (studentError) throw studentError
    studentUserId = studentUser.user.id
  })

  test.afterAll(async () => {
    const admin = adminClient()

    if (streamUid && cloudflareAccountId && cloudflareToken) {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}/stream/${streamUid}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${cloudflareToken}` },
        }
      )
      if (!response.ok) {
        console.log('STREAM DELETE:', response.status, await response.text())
      }
    }

    await admin.from('courses').delete().like('title', `Curso Admin E2E ${stamp}%`)

    if (adminUserId) await admin.auth.admin.deleteUser(adminUserId)
    if (studentUserId) await admin.auth.admin.deleteUser(studentUserId)
  })

  async function login(page: import('@playwright/test').Page, email: string) {
    await page.goto('/entrar')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 })
  }

  async function waitForStreamReady(uid: string) {
    if (!cloudflareAccountId || !cloudflareToken) {
      throw new Error('Credenciais da Cloudflare ausentes.')
    }

    for (let attempt = 0; attempt < 30; attempt++) {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}/stream/${uid}`,
        { headers: { Authorization: `Bearer ${cloudflareToken}` } }
      )
      const payload = await response.json()
      const state = payload?.result?.status?.state

      if (state === 'ready') return
      if (state === 'error') {
        throw new Error('O Cloudflare Stream não conseguiu processar o vídeo.')
      }

      await new Promise(resolve => setTimeout(resolve, 2_000))
    }

    throw new Error('O vídeo não ficou pronto no tempo esperado.')
  }

  test('aluno comum não acessa o painel', async ({ page }) => {
    await login(page, studentEmail)
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/app\?acesso=restrito/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Painel de conteúdo' })).toHaveCount(0)
  })

  test('cria, publica e exclui um curso completo', async ({ page }) => {
    await login(page, adminEmail)

    await page.goto('/admin')
    await expect(
      page.getByRole('heading', { name: 'Painel de conteúdo' })
    ).toBeVisible()

    await page.goto('/admin/cursos')
    await expect(page.getByRole('heading', { name: 'Cursos e aulas' })).toBeVisible()

    await page.getByLabel('Produto *').selectOption({ index: 1 })
    await page.getByLabel('Título do curso *').fill(courseTitle)
    await page.getByLabel('Descrição').fill('Curso criado pelo teste E2E do admin.')
    await page.getByRole('button', { name: 'Criar curso' }).click()

    await expect(page).toHaveURL(/\/admin\/cursos\/[0-9a-f-]+/, { timeout: 20_000 })
    courseId = new URL(page.url()).pathname.split('/').pop()
    await expect(page.getByRole('heading', { name: courseTitle })).toBeVisible()
    await expect(page.getByText('Curso criado.')).toBeVisible()

    await page.getByLabel('Título do módulo *').fill('Módulo 1 — E2E')
    await page.getByRole('button', { name: 'Criar módulo' }).click()
    await expect(page.getByText('Módulo criado.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Módulo 1 — E2E' })).toBeVisible()

    await page.getByText('Adicionar aula', { exact: true }).click()
    await page.getByLabel('Título da aula *').fill('Aula 1 — E2E')
    await page.getByLabel('Duração (min)').fill('5')
    await page.getByLabel('Publicar agora').check()
    await page.getByLabel('Aula grátis').check()
    await page.getByRole('button', { name: 'Criar aula' }).click()

    await expect(page).toHaveURL(/\/admin\/cursos\/[0-9a-f-]+\/aulas\/[0-9a-f-]+/, {
      timeout: 20_000,
    })
    lessonId = new URL(page.url()).pathname.split('/').pop()
    await expect(page.getByRole('heading', { name: 'Aula 1 — E2E' })).toBeVisible()
    await expect(page.getByText('Aula criada.')).toBeVisible()

    await page.getByLabel('Título *', { exact: true }).fill('Aula 1 — E2E editada')
    await page.getByRole('button', { name: 'Salvar aula' }).click()
    await expect(page.getByText('Aula atualizada.')).toBeVisible()

    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64'
    )
    await page
      .locator('input[type="file"][accept*="image"]')
      .setInputFiles({ name: 'thumb-e2e.png', mimeType: 'image/png', buffer: png })
    await expect(page.getByText('Thumbnail atualizada.')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByAltText('Thumbnail atual da aula')).toBeVisible()

    await page.getByLabel('Título do material').fill('PDF E2E')
    await page
      .locator('input[type="file"][accept*="application/pdf"]')
      .setInputFiles({
        name: 'material-e2e.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF'),
      })
    await expect(page.getByText('Material anexado.')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByText('PDF E2E')).toBeVisible()

    await page
      .locator('input[type="file"][accept*="video"]')
      .setInputFiles(path.join(process.cwd(), 'tests/fixtures/stream-e2e.mp4'))
    await expect(page.getByText('Vídeo enviado ao Stream.')).toBeVisible({
      timeout: 90_000,
    })

    const admin = adminClient()
    const { data: lessonRow, error: lessonError } = await admin
      .from('lessons')
      .select('stream_uid')
      .eq('id', lessonId ?? '')
      .single()

    if (lessonError) throw lessonError
    streamUid = lessonRow?.stream_uid ?? undefined
    expect(streamUid).toBeTruthy()
    await waitForStreamReady(streamUid ?? '')

    const tokenResponse = await page.request.post('/api/video/token', {
      data: { lessonId },
    })
    const tokenBody = await tokenResponse.text()
    if (!tokenResponse.ok()) {
      console.log('TOKEN API:', tokenResponse.status(), tokenBody.slice(0, 600))
    }
    expect(tokenResponse.ok()).toBeTruthy()
    const tokenData = JSON.parse(tokenBody)
    expect(tokenData.customerCode).toBe('ytndhr63syj94q8f')
    expect(typeof tokenData.token).toBe('string')
    expect(tokenData.token.length).toBeGreaterThan(20)

    const adminLessonUrl = page.url()
    await page.goto(`/app/curso/${courseId}/aula/${lessonId}`)
    await expect(
      page.getByRole('heading', { name: 'Aula 1 — E2E editada' })
    ).toBeVisible()
    await expect(
      page.locator('iframe[src*="cloudflarestream.com"]').first()
    ).toBeVisible({ timeout: 30_000 })
    await page.goto(adminLessonUrl)

    await page.getByRole('link', { name: /Voltar para/ }).click()
    await expect(page.getByRole('heading', { name: courseTitle })).toBeVisible()
    await expect(
      page.getByRole('link', { name: /Aula 1 — E2E editada/ })
    ).toBeVisible()
    await expect(page.getByText('Publicada', { exact: true })).toBeVisible()

    await page.getByRole('link', { name: /Aula 1 — E2E editada/ }).click()
    page.once('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: 'Excluir aula' }).click()
    await expect(page.getByText('Aula excluída.')).toBeVisible()
    await expect(
      page.getByRole('link', { name: /Aula 1 — E2E editada/ })
    ).toHaveCount(0)

    const [{ data: thumbObjects }, { data: materialObjects }] = await Promise.all([
      admin.storage.from('thumbnails').list(`lessons/${lessonId}`),
      admin.storage.from('materials').list(`lessons/${lessonId}`),
    ])
    expect(thumbObjects ?? []).toHaveLength(0)
    expect(materialObjects ?? []).toHaveLength(0)

    page.once('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: /^Excluir$/ }).click()
    await expect(page.getByText('Módulo excluído.')).toBeVisible()

    page.once('dialog', dialog => dialog.accept())
    await page.getByRole('button', { name: 'Excluir curso' }).click()
    await expect(page).toHaveURL(/\/admin\/cursos(\?|$)/, { timeout: 20_000 })
    await expect(page.getByText('Curso excluído.')).toBeVisible()
    await expect(page.getByText(courseTitle)).toHaveCount(0)
  })
})
