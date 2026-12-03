import { expect, test } from '@playwright/test'
import { safeNext } from '../lib/auth/next'

test.describe('destino após autenticação', () => {
  test('mantém caminhos internos', () => {
    expect(safeNext('/app')).toBe('/app')
    expect(safeNext('/app/curso/123?aula=4')).toBe('/app/curso/123?aula=4')
    expect(safeNext('/checkout/tj-sp-escrevente-completo')).toBe(
      '/checkout/tj-sp-escrevente-completo'
    )
  })

  test('bloqueia destinos externos e caminhos malformados', () => {
    expect(safeNext(undefined)).toBe('/app')
    expect(safeNext('https://example.com')).toBe('/app')
    expect(safeNext('//example.com')).toBe('/app')
    expect(safeNext('/\\example.com')).toBe('/app')
    expect(safeNext('/%2F%2Fexample.com')).toBe('/app')
    expect(safeNext('/app\nLocation: https://example.com')).toBe('/app')
  })
})
