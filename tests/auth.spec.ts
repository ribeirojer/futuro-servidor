import { expect, test } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const password = 'Teste123!'

test.describe('fluxo de autenticação', () => {
  let userId: string | undefined
  let pendingOrderId: string | undefined
  const email = `e2e-${Date.now()}@example.com`

  test.beforeAll(async () => {
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Credenciais do Supabase ausentes para o teste E2E.')
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: 'Aluno E2E',
      },
    })

    if (error) throw error
    userId = data.user.id
  })

  test.afterAll(async () => {
    if (!supabaseUrl || !serviceRoleKey || !userId) return

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    if (pendingOrderId) {
      await admin.from('entitlements').delete().eq('user_id', userId)
      await admin.from('orders').delete().eq('id', pendingOrderId)
    } else {
      await admin.from('entitlements').delete().eq('user_id', userId)
    }

    await admin.auth.admin.deleteUser(userId)
  })

  test('login, dashboard, perfil e logout', async ({ page }) => {
    await page.goto('/app/perfil')
    await expect(page).toHaveURL(/\/entrar\?next=%2Fapp%2Fperfil/)

    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()

    await expect(page).toHaveURL(/\/app\/perfil$/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Aluno E2E' })).toBeVisible()

    await page.goto('/app')
    await expect(
      page.getByRole('heading', { name: /Bom dia|Boa tarde|Boa noite/ })
    ).toBeVisible()
    await expect(page.getByText('Aluno E2E').first()).toBeVisible()

    await page.goto('/checkout/tj-sp-escrevente-completo')
    await expect(
      page.getByRole('heading', { name: 'Tribunal de Justiça — SP' })
    ).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Seus dados' })).toBeVisible()

    const quoteResponse = await page.request.post('/api/checkout/quote', {
      data: {
        productSlug: 'tj-sp-escrevente-completo',
        method: 'pix',
        couponCode: 'FUTURO5',
      },
    })
    expect(quoteResponse.ok()).toBeTruthy()
    const quote = await quoteResponse.json()
    expect(quote.discount).toBeGreaterThan(0)
    expect(quote.total).toBeLessThan(quote.subtotal)

    if (!supabaseUrl || !serviceRoleKey || !userId) {
      throw new Error('Credenciais ausentes para o teste de pedido.')
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: product, error: productError } = await admin
      .from('products')
      .select('id, title')
      .eq('slug', 'tj-sp-escrevente-completo')
      .single()

    if (productError) throw productError

    const { data: pendingOrder, error: orderError } = await admin
      .from('orders')
      .insert({
        user_id: userId,
        status: 'pending',
        subtotal_cents: 107910,
        discount_cents: 0,
        total_cents: 107910,
        expires_at: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      })
      .select('id')
      .single()

    if (orderError) throw orderError
    pendingOrderId = pendingOrder.id

    await admin.from('order_items').insert({
      order_id: pendingOrder.id,
      product_id: product.id,
      title_snapshot: product.title,
      price_cents: 107910,
    })

    await admin.from('payments').insert({
      order_id: pendingOrder.id,
      method: 'pix',
      amount_cents: 107910,
      status: 'pending',
      raw: {},
    })

    const { error: entitlementError } = await admin.from('entitlements').insert({
      user_id: userId,
      product_id: product.id,
      order_id: pendingOrder.id,
      granted_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 365 * 86_400_000).toISOString(),
    })

    if (entitlementError) throw entitlementError

    await page.goto(`/pedido/${pendingOrder.id}`)
    await expect(page.getByRole('heading', { name: /Finalize seu pagamento/ })).toBeVisible()
    await expect(page.getByText(/atualiza sozinha/)).toBeVisible()

    const orderResponse = await page.request.get(`/api/orders/${pendingOrder.id}`)
    expect(orderResponse.ok()).toBeTruthy()
    const orderData = await orderResponse.json()
    expect(orderData.status).toBe('pending')
    expect(orderData.items[0].title).toContain('Tribunal de Justiça')

    const { data: course, error: courseError } = await admin
      .from('courses')
      .select('id, title')
      .eq('product_id', product.id)
      .order('order_index')
      .limit(1)
      .single()

    if (courseError) throw courseError

    const { data: moduleRow, error: moduleError } = await admin
      .from('modules')
      .select('id')
      .eq('course_id', course.id)
      .order('order_index')
      .limit(1)
      .single()

    if (moduleError) throw moduleError

    const { data: lessonRow, error: lessonError } = await admin
      .from('lessons')
      .select('id, title')
      .eq('module_id', moduleRow.id)
      .order('order_index')
      .limit(1)
      .single()

    if (lessonError) throw lessonError

    await page.goto('/app/meus-pacotes')
    await expect(page.getByText('Tribunal de Justiça — SP').first()).toBeVisible()

    await page.goto(`/app/curso/${course.id}`)
    await expect(page.getByRole('heading', { name: course.title })).toBeVisible()

    await page.goto(`/app/curso/${course.id}/aula/${lessonRow.id}`)
    await expect(page.getByRole('heading', { name: lessonRow.title })).toBeVisible()

    await page.getByRole('button', { name: /Marcar como concluída/ }).click()
    await expect(page.getByText(/Aula concluída/)).toBeVisible()

    await page.reload()
    await expect(page.getByText(/Aula concluída/)).toBeVisible()

    await page.goto('/app/perfil')
    await expect(page.getByRole('heading', { name: 'Aluno E2E' })).toBeVisible()
    await expect(page.getByRole('button', { name: /Sair da conta/ })).toBeVisible()

    await page.getByRole('button', { name: /Sair da conta/ }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('link', { name: 'Entrar' }).first()).toBeVisible()
  })

  test('catálogo renderiza os dados do banco e exige login no checkout', async ({ page }) => {
    await page.goto('/catalogo')
    await expect(page.getByRole('heading', { name: 'Pacotes em destaque' })).toBeVisible()
    await expect(page.getByText('Tribunal de Justiça — SP').first()).toBeVisible()
    await expect(page.getByText('Polícia Federal').first()).toBeVisible()

    await page.getByRole('button', { name: 'Ver Conteúdo do Pacote' }).first().click()
    await page.getByRole('button', { name: 'Entrar para garantir acesso' }).click()
    await expect(page).toHaveURL(/\/entrar\?next=%2Fcheckout%2F/)
  })
})
