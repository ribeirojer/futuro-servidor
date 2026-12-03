import { expect, test } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const productSlug = 'pc-mg-investigador-completo'
const password = 'Teste123!'

test.describe('pagamento Mercado Pago (sandbox)', () => {
  let userId: string | undefined
  let productId: string | undefined
  let email: string

  test.skip(
    process.env.RUN_MP_E2E !== '1',
    'Defina RUN_MP_E2E=1 para executar o pagamento de sandbox.'
  )
  test.setTimeout(120_000)

  test.beforeEach(async () => {
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Credenciais do Supabase ausentes.')
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: product, error: productError } = await admin
      .from('products')
      .select('id')
      .eq('slug', productSlug)
      .single()

    if (productError) throw productError
    productId = product.id

    email = `mp-e2e-${Date.now()}@futuroservidor.com.br`

    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: 'Aluno Mercado Pago' },
    })

    if (error) throw error
    userId = data.user.id
  })

  test.afterEach(async () => {
    if (!supabaseUrl || !serviceRoleKey || !userId) return

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    await admin.from('entitlements').delete().eq('user_id', userId)
    await admin.from('orders').delete().eq('user_id', userId)
    await admin.auth.admin.deleteUser(userId)
    userId = undefined
  })

  test('paga com cartão de teste e libera o acesso', async ({ page }) => {
    await page.goto('/entrar')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 })

    await page.goto(`/checkout/${productSlug}`)
    await expect(page.getByText(/Pagamentos em configuração/)).toHaveCount(0)
    await expect(page.getByRole('tab', { name: /Cartão de crédito/ })).toBeVisible()

    await page.getByLabel('CPF').fill('12345678909')
    await page.getByRole('tab', { name: /Cartão de crédito/ }).click()

    await page.getByLabel('Número do cartão').fill('5480 8328 0103 3311')
    await page.getByLabel('Nome impresso').fill('APRO')
    await page.getByLabel('Validade').fill('11/30')
    await page.getByLabel('CVV').fill('123')

    const payButton = page.getByRole('button', { name: /Pagar com cartão/ })
    await expect(payButton).toBeEnabled({ timeout: 20_000 })
    await payButton.click()

    await page.waitForURL(/\/pedido\//, { timeout: 60_000 })
    await expect(
      page.getByRole('heading', { name: /Sua cadeira está liberada/ })
    ).toBeVisible({ timeout: 60_000 })

    if (!supabaseUrl || !serviceRoleKey || !userId || !productId) {
      throw new Error('Dados do teste ausentes.')
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    })

    const { data: entitlement } = await admin
      .from('entitlements')
      .select('id, expires_at')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .maybeSingle()

    expect(entitlement).toBeTruthy()
  })

  test('gera Pix com QR Code e código copia-e-cola', async ({ page }) => {
    await page.goto('/entrar')
    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha', { exact: true }).fill(password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()
    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 })

    await page.goto(`/checkout/${productSlug}`)
    await expect(page.getByText(/Pagamentos em configuração/)).toHaveCount(0)
    await page.getByLabel('CPF').fill('12345678909')

    const pixButton = page.getByRole('button', { name: /Gerar Pix de/ })
    await expect(pixButton).toBeEnabled()
    await pixButton.click()

    await page.waitForURL(/\/pedido\//, { timeout: 60_000 })
    await expect(page.getByText(/Pix gerado para você/)).toBeVisible()
    await expect(page.getByAltText('QR Code Pix')).toBeVisible()
    await expect(page.getByRole('button', { name: /Copiar código Pix/ })).toBeVisible()
  })
})
