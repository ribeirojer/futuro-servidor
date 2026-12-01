# AGENTS.md — Futuro Servidor

Antes de alterar interface, leia:

1. [`docs/ui-rules.md`](docs/ui-rules.md) — regras normativas para pessoas e agentes.
2. [`docs/design-system.md`](docs/design-system.md) — tokens, componentes e acessibilidade.
3. [`docs/patterns.md`](docs/patterns.md) — contratos dos patterns de produto.

Regras curtas:

- Use `components/patterns` antes de criar uma composição nova.
- Use tokens `--ds-*`; não invente cor, raio, sombra ou espaçamento.
- Não recrie `Button`, `Input`, `Badge`, `Dialog` ou `Card`.
- Não crie variante, token ou componente global em silêncio.
- Toda tela assíncrona precisa de empty, loading/refresh e error.
- Valide teclado, foco, contraste, mobile e `prefers-reduced-motion`.
- Antes de concluir: lint, typecheck, build e screenshot quando a mudança é visual.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
