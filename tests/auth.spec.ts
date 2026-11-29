import { expect, test } from '@playwright/test'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const password = 'Teste123!'

test.describe('fluxo de autenticação', () => {
  let userId: string | undefined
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

    await admin.auth.admin.deleteUser(userId)
  })

  test('login, dashboard, perfil e logout', async ({ page }) => {
    await page.goto('/app')
    await expect(page).toHaveURL(/\/entrar\?next=%2Fapp/)

    await page.getByLabel('E-mail').fill(email)
    await page.getByLabel('Senha').fill(password)
    await page.getByRole('button', { name: /^Entrar$/ }).click()

    await expect(page).toHaveURL(/\/app$/, { timeout: 15_000 })
    await expect(page.getByRole('heading', { name: 'Sala de estudos' })).toBeVisible()
    await expect(page.getByText('Aluno E2E').first()).toBeVisible()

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
    await expect(page).toHaveURL(/\/entrar\?next=%2Fcatalogo/)
  })
})
