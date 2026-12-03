import { expect, test } from '@playwright/test'

const publicPages = ['/', '/catalogo', '/concursos', '/blog', '/faq', '/sobre']

test.describe('SEO técnico', () => {
  test('páginas públicas têm estrutura e metadados essenciais', async ({ request }) => {
    for (const path of publicPages) {
      const response = await request.get(path)
      const html = await response.text()

      expect(response.ok(), `${path} respondeu ${response.status()}`).toBeTruthy()
      expect(html.match(/<h1\b/g), `${path} deve ter um h1`).toHaveLength(1)
      expect(html.match(/<main\b/g), `${path} deve ter um main`).toHaveLength(1)
      expect(html).toContain('<link rel="canonical"')
      expect(html).toContain('<meta name="description"')
    }
  })

  test('home declara organização, site e perguntas frequentes', async ({ request }) => {
    const html = await (await request.get('/')).text()
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1]))
      .flatMap((item) => item['@graph']?.map((node: { '@type': string }) => node['@type']) ?? item['@type'])

    expect(jsonLd).toContain('EducationalOrganization')
    expect(jsonLd).toContain('WebSite')
    expect(jsonLd).toContain('FAQPage')
  })

  test('página de concurso declara produto, curso, FAQ e breadcrumb', async ({ request }) => {
    const html = await (
      await request.get('/concursos/see-sp-pefm-completo')
    ).text()
    const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1]))
      .flatMap((item) => item['@graph']?.map((node: { '@type': string }) => node['@type']) ?? item['@type'])

    expect(jsonLd).toContain('Product')
    expect(jsonLd).toContain('Course')
    expect(jsonLd).toContain('FAQPage')
    expect(jsonLd).toContain('BreadcrumbList')
  })

  test('áreas privadas e de autenticação não são indexáveis', async ({ request }) => {
    const login = await request.get('/entrar')
    expect(await login.text()).toContain('name="robots" content="noindex, nofollow"')

    const app = await request.get('/app')
    expect(app.url()).toContain('/entrar')
  })

  test('robots, sitemap, llms.txt e RSS estão acessíveis', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.ok()).toBeTruthy()
    const robotsText = await robots.text()
    expect(robotsText).toContain('Disallow: /app')
    expect(robotsText).toContain('Sitemap:')

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBeTruthy()
    const sitemapText = await sitemap.text()
    expect(sitemapText).toContain('<urlset')
    expect(sitemapText).toContain('<lastmod>')

    const llms = await request.get('/llms.txt')
    expect(llms.ok()).toBeTruthy()
    expect(await llms.text()).toContain('# Futuro Servidor')

    const rss = await request.get('/blog/rss.xml')
    expect(rss.ok()).toBeTruthy()
    expect(await rss.text()).toContain('<rss version="2.0"')
  })
})
