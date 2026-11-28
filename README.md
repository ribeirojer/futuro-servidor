# Trilha

Plataforma de cursos em vídeo para concurseiros. **Trilha** é o nome provisório; a marca definitiva será centralizada em `lib/brand.ts`.

## Status

Etapa 0 — fundação concluída localmente. O protótipo visual original continua disponível em `/`. As demais rotas são placeholders das próximas etapas.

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

## Estrutura

```
app/
  (public)/          Catálogo, concursos, checkout, pedido e páginas legais
  (auth)/            Entrar, criar conta e recuperar senha
  (app)/app/         Área autenticada do aluno
  api/health/        Health check
components/
  ui/                Componentes shadcn
  catalog-page.tsx   Protótipo do catálogo
  checkout-page.tsx  Protótipo do checkout
lib/
  brand.ts           Nome, domínio, e-mail e cores da marca
supabase/
  config.toml        Configuração local
  migrations/        Schema versionado
  seed.sql           Seed de desenvolvimento
docs/
  plano-mvp.md       Plano de produto, arquitetura e roadmap
```

## Banco de dados

A migração inicial está em `supabase/migrations/20261128120000_initial_schema.sql`.

> **Importante:** o MCP do Supabase conectado a este ambiente aponta para o projeto `flashcards-premium`, que tem dados de produção. **Não aplique as migrações nele.** Crie um projeto dedicado à Trilha.

Fluxo previsto:

```bash
supabase link --project-ref <REF_DO_PROJETO_TRILHA>
supabase db push
supabase gen types typescript --linked > lib/database.types.ts
```

Sem Docker, o Supabase local não sobe neste ambiente. A validação do schema será feita no projeto dedicado.

## Decisões já fechadas

- Login obrigatório no checkout.
- Acesso por 12 meses.
- Cupom percentual simples, sem empilhamento.
- Cloudflare Stream com URL assinada.
- Mercado Pago Orders API (Pix + cartão).
- Marca provisória até definição do nome/domínio.
- Conteúdo em produção; admin mínimo na Etapa 3.5.

## Próximos passos

1. Criar o projeto Supabase dedicado e aplicar a migração.
2. Configurar autenticação e middleware.
3. Integrar catálogo e seed ao banco.
