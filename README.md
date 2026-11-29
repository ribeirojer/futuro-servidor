<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/logo-dark.svg">
    <img src="public/brand/logo.svg" alt="Futuro Servidor — Escola de Concursos" width="360">
  </picture>
</p>

# Futuro Servidor

Plataforma de preparação para concursos públicos. A marca é **Futuro Servidor**; nome, tagline, domínio e cores ficam centralizados em `lib/brand.ts`, e a estratégia em [`docs/marca.md`](docs/marca.md).

## Status

Etapa 0 concluída em 28/11/2026:

- Marca definida: **Futuro Servidor** (`lib/brand.ts`), com tagline “A aprovação é o começo.”.
- Identidade aplicada: logo, símbolo da cadeira, favicons e imagem de compartilhamento.
- Homepage pública em `/`, catálogo em `/catalogo` e dashboard em `/app`.
- Repositório publicado em [github.com/ribeirojer/futuro-servidor](https://github.com/ribeirojer/futuro-servidor), com o protótipo preservado em `/app`.
- Estrutura de rotas públicas, de autenticação, da área do aluno e de API.
- Projeto Supabase atual: **`lfomqpmlcvbyiwqvcoyj`** (São Paulo), com cinco migrações aplicadas e RLS validada.
- Tipos TypeScript do banco em `lib/database.types.ts` (gerados a partir das mesmas migrações).
- Smoke test de RLS: catálogo público responde `200`; dados sensíveis negam `anon` com `401`.
- Projeto Vercel **trilha** (nome interno) conectado ao GitHub, com deploy de produção em [trilha-bice.vercel.app](https://trilha-bice.vercel.app) e funções em `gru1`.
- CI configurada em `.github/workflows/ci.yml` e rodando no GitHub Actions.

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
| `pnpm smoke:rls` | Valida catálogo público e bloqueio de dados sensíveis |

## Deploy

- Produção: <https://trilha-bice.vercel.app> (alias temporário; domínio final será `futuroservidor.com.br`)
- Projeto Vercel: `trilha` (`prj_6Xk0x7jY2bop1N8HZ7EOdKFMKfHa`, nome interno)
- Repositório: `ribeirojer/futuro-servidor`
- Região das funções: `gru1` (São Paulo)
- Deploy automático a cada push na `main`

Variáveis já configuradas na Vercel (Production + Preview): `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY`.

> Supabase e Vercel estão na mesma região (São Paulo), reduzindo a latência das consultas e do login.

**Pendente:** adicionar `NEXT_PUBLIC_SUPABASE_ANON_KEY` e `SUPABASE_SERVICE_ROLE_KEY` na Vercel (podem ser copiadas do `.env.local` local) antes da Etapa 1.

> O projeto `trilha-unlinked` foi criado antes da conexão com o Git e pode ser excluído no dashboard da Vercel.

## Estrutura

```
app/
  (public)/          Homepage, catálogo, concursos, checkout, pedido e páginas legais
  (auth)/            Entrar, criar conta e recuperar senha
  (app)/app/         Dashboard da área do aluno (protótipo)
  api/health/        Health check
components/
  ui/                Componentes shadcn
  catalog-page.tsx   Protótipo do catálogo
  catalog-route.tsx  Rota pública do catálogo
  checkout-page.tsx  Protótipo do checkout
lib/
  brand.ts           Nome, domínio, e-mail e cores da marca
  database.types.ts  Tipos gerados do Supabase
scripts/
  db.sh              Executa comandos do Supabase via pooler
  db-types.sh        Regenera os tipos com segurança
  smoke-rls.sh       Smoke test de RLS
supabase/
  config.toml        Configuração local
  migrations/        Schema versionado
  seed.sql           Seed de desenvolvimento
docs/
  plano-mvp.md       Plano de produto, arquitetura e roadmap
  marca.md           Estratégia, identidade e diretrizes da marca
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

1. Configurar Site URL e redirect URLs no Supabase novo (`http://localhost:3000` e `https://trilha-bice.vercel.app`).
2. Registrar `futuroservidor.com.br` e configurar o domínio na Vercel.
3. Etapa 1: autenticação com Supabase, middleware e seed do catálogo.
4. Etapa 2: checkout Mercado Pago, webhook e entitlements.
5. Etapa 3: player Cloudflare Stream, progresso e área do aluno.
