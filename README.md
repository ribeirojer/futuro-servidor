<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
    <img src="public/brand/logo.svg" alt="Futuro Servidor — Escola de Concursos" width="360">
  </picture>
</p>

# Futuro Servidor

Plataforma de preparação para concursos públicos. A marca é **Futuro Servidor**; nome, tagline, domínio e cores ficam centralizados em `lib/brand.ts`, e a estratégia em [`docs/marca.md`](docs/marca.md).

Design system: [`docs/design-system.md`](docs/design-system.md) · patterns: [`docs/patterns.md`](docs/patterns.md) · regras de UI: [`docs/ui-rules.md`](docs/ui-rules.md) · vitrine em [`/design-system`](https://trilha-bice.vercel.app/design-system).

## Status

Etapas 0, 1, 2 e 3 implementadas (28–29/11/2026):

- Marca definida: **Futuro Servidor** (`lib/brand.ts`), com tagline “A aprovação é o começo.”.
- Identidade aplicada: logo, símbolo da cadeira, favicons e imagem de compartilhamento.
- Design system v2.0 com tokens em camadas, estados, componentes `.ds-*` e vitrine interativa em `/design-system`.
- Patterns de produto v1.1 em `components/patterns` e vitrine em `/design-system/patterns`; o catálogo já usa `SectionHeader`, `EmptyState` e `CourseCard`.
- Páginas de concurso indexáveis em `/concursos/[slug]`, com conteúdo programático, FAQ, preparatórios relacionados, nota do fundador, canonical, JSON-LD, sitemap e robots.
- Aula real usa `LessonLayout` com player, materiais, currículo, progresso do curso e navegação entre aulas.
- Avaliações reais: aluno com acesso envia nota e depoimento no curso; admin modera em `/admin/avaliacoes`; só publicadas aparecem na página do concurso.
- Auth, checkout e pedido migrados para o design system, com `light-mode`, tokens semânticos, inputs e botões oficiais.
- Shell do aluno, dashboard real, curso, perfil e admin migrados para tokens; dashboard e aula usam patterns.
- Termos e Privacidade com layout editorial, índice lateral, conteúdo de LGPD e links de suporte.
- Catálogo, homepage, player, 404 e estados de rota migrados para o design system; CSS legado removido de `globals.css`.
- `loading.tsx`, `error.tsx` e `not-found.tsx` cobrem carregamento, falha e rota inexistente com os patterns do DS.
- Páginas institucionais `/sobre`, `/contato`, `/ajuda` e `/faq`, com central de ajuda, perguntas frequentes indexáveis, canais de suporte e formulário de contato com envio real via Resend.
- Hub indexável em `/concursos`, agrupado por situação, com JSON-LD `CollectionPage` e `BreadcrumbList` e links canônicos para cada concurso.
- Blog editorial em `/blog`, com artigos sobre concursos, método e bastidores, JSON-LD `Blog`/`BlogPosting` e páginas individuais indexáveis.
- Página `/como-produzimos` com o pipeline editorial de curadoria, IA, revisão técnica, voz, slides e publicação.
- Página `/depoimentos` com avaliações reais moderadas e estado vazio para estimular novos alunos a começar e enviar a própria história.
- Autoatendimento em `/app/seguranca`: troca de senha, encerramento das outras sessões, exportação JSON dos dados e solicitação de exclusão com retenção legal.
- Biblioteca central em `/app/materiais`, com PDFs e arquivos das aulas dos pacotes ativos e links de download assinados.
- Suporte em `/app/suporte`: abertura de solicitações, histórico e acompanhamento de status, com fila operacional em `/admin/suporte`.
- Central de notificações em `/app/notificacoes`: pedidos, acesso, edital, suporte e avaliações, com estado de leitura persistido.
- Simulados e certificados **não implementados**. O piloto definido é o **SEE-SP**, com catálogo reduzido em modo teste. Certificados ficam arquivados por enquanto. Planos em [`docs/plano-simulados.md`](docs/plano-simulados.md), [`docs/plano-certificados.md`](docs/plano-certificados.md) e [`docs/plano-see-sp.md`](docs/plano-see-sp.md).
- Homepage pública em `/`, catálogo em `/catalogo` e dashboard em `/app`.
- Repositório publicado em [github.com/ribeirojer/futuro-servidor](https://github.com/ribeirojer/futuro-servidor).
- Projeto Supabase atual: **`lfomqpmlcvbyiwqvcoyj`** (São Paulo), com dezessete migrações aplicadas e RLS validada.
- Autenticação com e-mail/senha, confirmação de e-mail, recuperação de senha, perfil e logout.
- Rotas protegidas por proxy: `/app`, `/checkout` e `/pedido`; login obrigatório no checkout.
- Catálogo e homepage lendo do banco, com seed de 6 concursos, disciplinas e 64 aulas de demonstração.
- Checkout real com Pix e cartão via Mercado Pago Orders API, cupom e acompanhamento do pedido.
- Webhook idempotente com HMAC, cron de reconciliação e entitlement automático de 12 meses.
- Área do aluno com meus pacotes, biblioteca de materiais, histórico de pedidos, suporte, curso, aulas, player Cloudflare Stream, progresso e retomada.
- Admin de conteúdo em `/admin` com CRUD de cursos, módulos e aulas, upload de vídeo/thumbnail/legenda/PDF, catálogo comercial em `/admin/produtos`, operação de alunos, pedidos, cupons e suporte e relatórios em `/admin/relatorios`.
- Testes E2E de login, catálogo, checkout, pedido pendente, curso, aula/progresso, assinatura de webhook, cron, admin e pagamento de sandbox (cartão aprovado e Pix gerado).
- Projeto Vercel **trilha** (nome interno) conectado ao GitHub, com deploy de produção em [trilha-bice.vercel.app](https://trilha-bice.vercel.app) e funções em `gru1`.
- CI configurada em `.github/workflows/ci.yml` e rodando no GitHub Actions.

**Pendências de configuração:** Site URL/redirects no Supabase, provider Google, ativação das credenciais de produção do Mercado Pago e registro do domínio definitivo.

O plano completo está em [`docs/plano-mvp.md`](docs/plano-mvp.md).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn (variante base-nova)
- Supabase (Postgres, Auth, Storage, RLS)
- Cloudflare Stream (vídeo com URL assinada)
- Mercado Pago Orders API (Pix e cartão)
- Resend (e-mail transacional)
- Vercel (deploy) + Sentry (erros)

## Requisitos

- Node.js 22+
- pnpm 12 via Corepack (`corepack pnpm -v`)
- Supabase CLI (`supabase --version`)
- Docker apenas se for rodar o Supabase local

## Setup

```bash
corepack pnpm install
cp .env.example .env.local
corepack pnpm dev
```

Acesse <http://localhost:3000>. O health check fica em `/api/health`.

## Scripts

| Comando | Função |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` | Build de produção |
| `pnpm start` | Servir o build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript sem emitir arquivos |
| `pnpm db:push` | Aplica migrações no projeto via pooler (lê `.env.local`) |
| `pnpm db:lint` | Lint de schema no projeto atual |
| `pnpm db:types` | Regenera `lib/database.types.ts` (requer Docker ou projeto linkado) |
| `pnpm db:advisors` | Advisors de segurança e performance |
| `pnpm db:seed` | Popula o catálogo de demonstração no Supabase |
| `pnpm seed:see-sp` | Prepara o piloto SEE-SP inativo; `--activate --force` ativa em teste e `--rollback` restaura o catálogo anterior |
| `pnpm smoke:rls` | Valida catálogo público e bloqueio de dados sensíveis |
| `pnpm test:e2e` | Build + testes Playwright de auth e catálogo |

## Deploy

- Produção: <https://trilha-bice.vercel.app> (alias temporário; domínio final será `futuroservidor.com.br`)
- Projeto Vercel: `trilha` (`prj_6Xk0x7jY2bop1N8HZ7EOdKFMKfHa`, nome interno)
- Repositório: `ribeirojer/futuro-servidor`
- Região das funções: `gru1` (São Paulo)
- Deploy automático a cada push na `main`

Variáveis já configuradas na Vercel (Production + Preview): `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`, `CRON_SECRET`, `RESEND_API_KEY` e `EMAIL_FROM`.

> Supabase e Vercel estão na mesma região (São Paulo), reduzindo a latência das consultas e do login.

> O projeto `trilha-unlinked` foi criado antes da conexão com o Git e pode ser excluído no dashboard da Vercel.

## Autenticação

- Login por e-mail/senha com confirmação de e-mail e recuperação de senha.
- `proxy.ts` renova a sessão e protege `/app`, `/checkout` e `/pedido`.
- Rotas: `/entrar`, `/criar-conta`, `/recuperar-senha`, `/redefinir-senha`, `/auth/callback` e `/auth/confirm`.
- O perfil é criado automaticamente pelo trigger `handle_new_user`.
- Perfil e logout em `/app/perfil`.

O Google está implementado e **habilitado em produção desde 30/11/2026**. Em novos ambientes, começa desabilitado (`NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=false`). Para habilitar:

1. No Supabase: Authentication → Providers → Google, com Client ID/Secret.
2. No Google Cloud: redirect URI `https://lfomqpmlcvbyiwqvcoyj.supabase.co/auth/v1/callback`.
3. Defina `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true` na Vercel e no `.env.local`.
4. Redeploy.

Para e-mails de produção, configure o SMTP do Supabase (Resend) e ajuste **Site URL** e **Redirect URLs**:

- Site URL: `https://trilha-bice.vercel.app`
- Redirects: `http://localhost:3000/**` e `https://trilha-bice.vercel.app/**`

## Pagamentos

- Checkout transparente com **Pix** e **cartão** via Mercado Pago **Orders API**.
- Preço, cupom e disponibilidade são sempre validados no servidor.
- O cartão é tokenizado no navegador com MercadoPago.js; dados do cartão não passam pelo servidor.
- Webhook em `/api/webhooks/mercadopago` com validação HMAC, idempotência e reconferência na API.
- Cron de reconciliação em `/api/cron/reconcile-orders` diariamente às 03:00 UTC (`vercel.json`). No plano Pro, pode ser a cada 15 minutos.
- No pagamento aprovado, o entitlement de 12 meses é criado automaticamente.
- E-mail de compra via Resend, usando o remetente configurado em `EMAIL_FROM`.
- Cupom de demonstração: `FUTURO5` (5%).

**Para ativar os pagamentos:**

1. Crie uma aplicação no Mercado Pago Developers e obtenha as credenciais de teste.
2. Adicione no `.env.local` e na Vercel:
   - `MERCADO_PAGO_ACCESS_TOKEN`
   - `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`
   - `MERCADO_PAGO_WEBHOOK_SECRET`
3. No painel do Mercado Pago, configure o webhook:
   - URL: `https://trilha-bice.vercel.app/api/webhooks/mercadopago`
   - Evento: **Orders**
4. Faça um novo deploy. O checkout sai do aviso “Pagamentos em configuração”.
5. Teste Pix e cartão com usuários/cartões de teste do Mercado Pago.

Enquanto as credenciais não estiverem configuradas, a página de checkout continua navegável e a cotação de cupom funciona, mas os botões de pagamento ficam desabilitados.

## E-mail

- Domínio de envio temporário no Resend: **`flashcardspro.com.br`**, com SPF, DKIM e recebimento verificados.
- `EMAIL_FROM="Futuro Servidor <nao-responda@flashcardspro.com.br>"`.
- `RESEND_API_KEY` é uma chave somente de envio, restrita a esse domínio, configurada no `.env.local` e na Vercel (Production + Preview).
- O formulário `/contato` envia a mensagem pelo servidor para `contato@flashcardspro.com.br`, com `reply_to` do visitante, validação, honeypot e limite de tentativas por IP.
- O e-mail de compra em `lib/email/purchase.ts` usa o mesmo remetente.
- Inbox `contato@flashcardspro.com.br` ativo no Resend para receber as mensagens do site.

**Ao registrar `futuroservidor.com.br`:** verifique o novo domínio no Resend, crie uma chave de envio restrita a ele, atualize `RESEND_API_KEY` e `EMAIL_FROM` no `.env.local` e na Vercel, ajuste `emailDomain` e `supportEmail` em `lib/brand.ts` e faça um novo deploy.

## Vídeo e área do aluno

- `/app/pedidos` reúne o histórico de compras, status de pagamento, valores e atalhos para retomar um checkout ou refazer um pedido.
- `/app/seguranca` permite trocar a senha, encerrar outras sessões, baixar os dados da conta e solicitar exclusão com análise de retenção legal.
- `/app/materiais` reúne PDFs e arquivos de todas as aulas dos pacotes ativos, com links assinados de 1 hora.
- `/app/suporte` permite abrir solicitações, acompanhar status e consultar o histórico; a equipe responde pelo e-mail da conta.
- `/app/notificacoes` reúne avisos de pedidos, acesso, edital, suporte e avaliações; cada item pode ser marcado como lido.
- `/app/meus-pacotes` lista os pacotes ativos, validade e disciplinas.
- `/app/curso/[courseId]` mostra módulos, aulas, progresso e o botão de continuar.
- `/app/curso/[courseId]/aula/[lessonId]` entrega o player, materiais, navegação e conclusão.
- O player usa o **Cloudflare Stream** oficial com token assinado de 2 horas.
- O progresso é salvo a cada ~15 segundos, ao pausar e ao concluir; a aula retoma de onde parou.
- Aulas gratuitas são liberadas sem entitlement; as demais exigem acesso ao pacote.
- Sem `stream_uid` ou sem credenciais do Cloudflare, a página mostra o estado “Aula em produção” e permite concluir manualmente para testar o progresso.

**Para ativar os vídeos:**

1. No Cloudflare Stream, crie um API Token e uma chave de assinatura RS256.
2. Adicione no `.env.local` e na Vercel:
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_STREAM_API_TOKEN`
   - `CLOUDFLARE_STREAM_SIGNING_KEY_ID`
   - `CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64` (PEM em base64)
   - `NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE`
3. Em cada vídeo, ative `requireSignedURLs` e configure `allowedOrigins` para o domínio.
4. Suba o vídeo pelo admin (ou pelo dashboard do Stream), aguarde o status `ready` e confira o UID vinculado em `lessons.stream_uid`.
5. Redeploy. O player busca o token em `/api/video/token` somente após validar sessão e acesso.

O seed cria 64 aulas de demonstração sem vídeo. O admin de conteúdo já permite enviar o vídeo direto para o Stream e anexar thumbnail, legenda `.vtt` e materiais em PDF.

## Admin de conteúdo

- `/admin` é protegido por `profiles.role = 'admin'`; alunos são redirecionados para `/app`.
- `/admin/produtos` gerencia concursos/editais, preços, condições comerciais, status e vínculos com cursos. Alterações refletem no catálogo e nas páginas públicas.
- `/admin/alunos` lista cadastros, último login via Supabase Auth, situação de acesso, pacotes ativos e total pago. É uma visão somente leitura.
- `/admin/pedidos` é uma visão operacional somente leitura: busca, filtros por status, itens, pagamentos, IDs do Mercado Pago, falhas e estornos. Reembolsos continuam sendo feitos no painel do Mercado Pago.
- `/admin/cupons` permite criar, editar, ativar e desativar cupons percentuais, com validade, valor mínimo e limite de usos. O checkout valida tudo no servidor.
- `/admin/relatorios` reúne receita confirmada, conversão de pedidos, ticket médio, alunos ativos, aulas concluídas, avaliações e ranking de preparatórios por valor vendido.
- `/admin/suporte` lista as solicitações dos alunos, aplica filtros e atualiza o status acompanhado em `/app/suporte`.
- `/admin/usuarios` promove e revoga administradores com confirmação. O admin não altera o próprio papel e a troca passa por função no banco.
- `/admin/auditoria` mostra as alterações administrativas registradas por triggers: autor, entidade, alvo, data e metadados.
- `/admin/configuracoes` diagnostica presença das variáveis de ambiente e leva aos painéis de Supabase, Resend, Mercado Pago, Cloudflare e Vercel. Segredos não são exibidos.
- O painel permite criar e editar cursos, módulos e aulas, publicar/despublicar, reordenar, enviar vídeo (Direct Creator Upload), thumbnail, legenda e PDFs.
- Cursos herdam o acesso do produto: o aluno vê todas as aulas publicadas do curso ao comprar o preparatório.
- Aulas em rascunho não aparecem na área do aluno e a URL direta retorna 404.

**Para liberar seu acesso:**

1. Crie a conta normalmente em `/criar-conta`.
2. Rode:
   ```bash
   pnpm admin:grant seu-email@exemplo.com
   ```
   O comando confirma o e-mail e promove a conta a administrador. Isso permite entrar mesmo se o e-mail de confirmação não chegar.
3. Entre em `/admin`. O link “Painel administrativo” também aparece no seu perfil.

Depois do primeiro admin, outras contas podem ser promovidas ou rebaixadas em `/admin/usuarios`, com confirmação e registro em `/admin/auditoria`.

O upload de vídeo e legenda usa `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_STREAM_API_TOKEN`. Sem essas variáveis, o restante do admin funciona e o envio fica desabilitado com instrução na tela. Thumbnails vão para o bucket público `thumbnails`; PDFs vão para o bucket privado `materials`, com URL assinada de 1 hora.

## Testes

```bash
# instala o Chromium do Playwright (uma vez)
pnpm exec playwright install chromium

# build + servidor na porta 3210 + testes
pnpm test:e2e
```

O teste cria um usuário confirmado via Admin API e o remove ao final. Ele usa as credenciais do `.env.local`; não roda no CI por padrão para não depender de segredos. A suíte cobre login, catálogo, checkout, pedido pendente, assinatura HMAC do webhook, proteção do cron e o admin de conteúdo.

Testes opcionais que criam dados reais e limpam ao final:

```bash
RUN_ADMIN_E2E=1 pnpm exec playwright test tests/admin.spec.ts
E2E_BASE_URL=https://trilha-bice.vercel.app RUN_MP_E2E=1 pnpm exec playwright test tests/payment.spec.ts
```

## Estrutura

```
app/
  (public)/          Homepage, catálogo, concursos, blog, como produzimos, depoimentos, sobre, contato, checkout, pedido e páginas legais
  (public)/design-system/  Vitrine do design system e patterns
  (auth)/            Entrar, criar conta, recuperar e redefinir senha
  (app)/app/         Dashboard, meus pacotes, materiais, pedidos, notificações, suporte, segurança, curso, aula e perfil
  admin/             Painel de conteúdo, catálogo, alunos, usuários, pedidos, cupons, relatórios, suporte, auditoria e configurações
  api/admin/         Assinatura de upload e Direct Creator Upload do Stream
  api/checkout/      Cotação e criação de pedido
  api/orders/        Status do pedido
  api/progress/      Progresso das aulas
  api/video/         Token assinado do Cloudflare Stream
  api/webhooks/      Webhook do Mercado Pago
  api/cron/          Reconciliação de pedidos
  api/health/        Health check
  design-system.css  Tokens e componentes globais
  auth/              Callback e confirmação de e-mail
components/
  admin/             Shell, uploads e editor de conteúdo
  auth/              Layout e formulários de autenticação
  checkout/          Checkout real e acompanhamento do pedido
  student/           Shell, player, pacotes, curso e aula
  ui/                Componentes shadcn
  legal-page.tsx     Layout compartilhado de termos e privacidade
  patterns/          Page header, course card, estados, formulário, confirmação e aula
  catalog-page.tsx   Catálogo, filtros e cards
  catalog-route.tsx  Rota pública do catálogo
lib/
  admin/             Actions de CRUD, slug e validação
  auth/              Sessão, actions, admin e validação de next
  cloudflare/        Token assinado do Stream
  email/             E-mail transacional (Resend)
  payments/          Mercado Pago, preços, webhook e fulfillment
  supabase/          Clientes browser/server/admin/public e proxy
  brand.ts           Nome, domínio, e-mail e cores da marca
  blog.ts            Artigos editoriais e metadados do blog
  catalog.ts         Consulta do catálogo no Supabase
  catalog-demo.ts    Fallback de demonstração
  catalog-types.ts   Tipos compartilhados do catálogo
  database.types.ts  Tipos gerados do Supabase
  format.ts          Moeda, duração e datas
tests/
  auth.spec.ts       E2E de auth, checkout e pedido
  payments.spec.ts   Assinatura de webhook e proteção do cron
scripts/
  db.sh              Executa comandos do Supabase via pooler
  db-types.sh        Regenera os tipos com segurança
  seed.mjs           Popula o catálogo de demonstração
  seed-see-sp.mjs    Prepara o piloto SEE-SP e faz o cutover do catálogo
  smoke-rls.sh       Smoke test de RLS
video/
  test-google-tts.mjs  Protótipo de TTS + slides + FFmpeg
  build-pilot.mjs      Gera o piloto de Crase (Onyx + Shimmer)
aulas/
  lingua-portuguesa-see-sp/crase/roteiro.md  Roteiro-fonte do piloto
playwright.config.ts
proxy.ts             Renovação de sessão e proteção de rotas
vercel.json          Cron de reconciliação
supabase/
  config.toml        Configuração local
  migrations/        Schema versionado
  seed.sql           Placeholder; o seed real está em scripts/seed.mjs
docs/
  plano-mvp.md       Plano de produto, arquitetura e roadmap
  marca.md           Estratégia, identidade e diretrizes da marca
  design-system.md   Tokens, componentes e regras de interface
  patterns.md        Contratos dos padrões de produto
  avaliacoes.md      Coleta, moderação e exibição de avaliações
  plano-simulados.md  Planejamento da entrega de simulados
  plano-certificados.md  Planejamento e pendências de certificados
  plano-see-sp.md    Plano de lançamento do piloto SEE-SP
  proximos-passos.md  Roadmap do deploy ao lançamento
  conteudo/see-sp/   Planos de conteúdo e aulas do piloto SEE-SP
  ui-rules.md        Regras de UI para pessoas e agentes
  producao-videoaulas.md  Pipeline de roteiro, TTS, slides e vídeo
  prompts/roteiro-videoaula.md  Prompt de geração de roteiro
```

## Banco de dados

Projeto atual: **`lfomqpmlcvbyiwqvcoyj`**, região **São Paulo (`sa-east-1`)**, acessado pelo pooler `aws-0-sa-east-1.pooler.supabase.com`.

Os projetos antigos `trilha-dev` (`hjtcwnpquzdomvihdccj`, São Paulo) e o de Oregon (`dglddutznhfghnyvehez`) foram substituídos e podem ser excluídos.

Migrações aplicadas:

1. `20261128120000_initial_schema.sql` — catálogo, pedidos, entitlements, progresso, cupons, RLS e buckets.
2. `20261128130000_harden_functions.sql` — revogação de execução pública de funções `security definer` e fixação de `search_path`.
3. `20261128140000_optimize_admin_policies.sql` — políticas de admin separadas por operação.
4. `20261128150000_lock_down_privileges.sql` — grants mínimos por role e leitura pública sem depender de `is_admin()`.
5. `20261129120000_grant_service_role.sql` — garante os privilégios do `service_role` nas tabelas e funções.
6. `20261129140000_product_metrics.sql` — métricas de vitrine (`video_hours`, `pdf_count`, `mock_count`, `display_order`).
7. `20261129150000_coupon_functions.sql` — consumo e liberação atômica de cupons.
8. `20261129160000_free_lesson_access.sql` — aulas gratuitas contam como acesso para progresso e materiais.
9. `20261129180000_product_reviews.sql` — avaliações reais com moderação.
10. `20261129181000_optimize_review_policies.sql` — políticas de leitura e moderação de avaliações.
11. `20261129210000_support_requests.sql` — solicitações de suporte com status, RLS e fila administrativa.
12. `20261129220000_notification_reads.sql` — estado de leitura das notificações derivadas da conta.
13. `20261129230000_admin_audit.sql` — trilha de auditoria administrativa com triggers e leitura restrita a admins.
14. `20261129231000_admin_set_user_role.sql` — troca de papel via função protegida, sem expor a coluna `role` ao cliente.
15. `20261129232000_harden_admin_role_change.sql` — serializa trocas de papel e impede remover o último admin.
16. `20261129233000_fix_admin_role_guard.sql` — restringe a checagem de último admin a alvos que realmente são admins.
17. `20261129234000_remove_mock_promises.sql` — zera `mock_count` e remove itens de simulado dos produtos até a entrega existir.

> **Importante:** o MCP do Supabase conectado a este ambiente aponta para o projeto `flashcards-premium`, que tem dados de produção. **Não aplique as migrações nele.**

O projeto novo está em outra conta Supabase, então o CLI não usa `--linked`; os scripts montam uma conexão direta pelo pooler usando `SUPABASE_PROJECT_REF`, `SUPABASE_POOLER_HOST` e `SUPABASE_PROJECT_PASSWORD` do `.env.local`.

Comandos:

```bash
# .env.local contém as credenciais (não versionado)
pnpm db:push
pnpm db:lint
pnpm db:types
```

Para consultas pontuais:

```bash
bash scripts/db.sh db query "select * from public.exams;" --output table
```

O schema foi aplicado e o `pnpm smoke:rls` confirma que o `anon` lê o catálogo, mas recebe `401` em perfis, pedidos, pagamentos, progresso, materiais, cupons e webhooks. A geração de tipos via `db:types` exige Docker ou um projeto linkado; os tipos atuais vieram das mesmas migrações.

Catálogo de demonstração:

```bash
pnpm db:seed
```

O seed cria 6 concursos (TJ-SP, PF, INSS, TRF-3, Receita Federal e PC-MG), seus pacotes, preços, métricas e disciplinas. É idempotente por `slug`.

Piloto SEE-SP:

```bash
pnpm seed:see-sp
```

Cria o concurso e o produto `see-sp-pefm-completo` inativo, com 4 cursos, 37 módulos e 192 aulas.

Modo teste (catálogo reduzido, mesmo sem aulas publicadas):

```bash
pnpm seed:see-sp -- --activate --force
```

Cutover definitivo, permitido apenas depois de 30 aulas de Gestão publicadas com vídeo:

```bash
pnpm seed:see-sp -- --activate
```

Rollback do catálogo anterior:

```bash
pnpm seed:see-sp -- --rollback
```

Sem Docker, o Supabase local não sobe neste ambiente. O desenvolvimento usa o projeto remoto atual.

## Decisões já fechadas

- Login obrigatório no checkout.
- Acesso por 12 meses.
- Cupom percentual simples, sem empilhamento.
- Cloudflare Stream com URL assinada.
- Mercado Pago Orders API (Pix + cartão).
- Marca definida: **Futuro Servidor**, com tagline “A aprovação é o começo.”.
- Conteúdo em produção; admin mínimo na Etapa 3.5.

## Próximos passos

O roadmap priorizado está em [`docs/proximos-passos.md`](docs/proximos-passos.md). Resumo:

1. Escolher o produto piloto e alinhar catálogo, vídeos, PDFs e promessas ao conteúdo real.
2. Revisar Termos/Privacidade e registrar o domínio definitivo, migrando o Resend.
3. Validar pagamento de produção, webhook, reembolso e reconciliação.
4. Configurar backup, monitoramento, uptime e proteção contra spam.
5. Rodar beta fechado, coletar avaliações e só então abrir o lançamento público.
6. Retomar simulados após a especificação do SEE-SP; decidir certificados depois.
