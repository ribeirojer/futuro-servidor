# Plano do MVP — Futuro Servidor

> **Status:** Etapa 0 concluída em 28/11/2026 · próximas etapas: 1 a 4
> **Pendências:** registro do domínio, preço/reembolso e calendário de conteúdo
> **Base:** protótipo em Next.js 16 + shadcn já presente no repositório
> **Marca:** "Futuro Servidor" · tagline "A aprovação é o começo." · detalhes em [`marca.md`](marca.md)

---

## 1. Resumo executivo

O Futuro Servidor vende pacotes preparatórios para concursos públicos, com aulas em vídeo, materiais de apoio e acompanhamento de progresso. O MVP cobre a jornada completa do aluno:

**catálogo → página do pacote → cadastro/login → checkout com Pix ou cartão → liberação automática do acesso → player de vídeo → progresso**

O que **não** entra no MVP: painel administrativo completo, simulados, edital verticalizado, assinatura recorrente, afiliados, aplicativo nativo e download offline. Esses itens ficam para a fase 2, mas o modelo de dados já nasce preparado para eles.

### Stack escolhida

| Camada | Tecnologia | Papel |
|---|---|---|
| Frontend/Backend | Next.js 16 (App Router) na Vercel | Páginas, server actions, route handlers |
| Banco/Auth/Arquivos | Supabase (Postgres + Auth + Storage) | Usuários, catálogo, pedidos, progresso, PDFs |
| Vídeo | Cloudflare Stream | Upload, encoding, CDN e player com URL assinada |
| Pagamento | Mercado Pago — Orders API | Checkout transparente com Pix e cartão |
| E-mail | Resend | Confirmação de compra, acesso e reset de senha |
| Observabilidade | Sentry + Vercel Analytics | Erros, funil e métricas |

### Decisões fechadas

- **Login obrigatório no checkout** — não haverá compra como visitante.
- **Acesso por 12 meses** a partir da confirmação do pagamento.
- **Cupom simples** — percentual, um por pedido, sem empilhamento.
- **Marca definida** — "Futuro Servidor", com a tagline "A aprovação é o começo.", centralizada em `lib/brand.ts`.
- **Conteúdo em produção** — o desenvolvimento usa seed/demo; o lançamento depende do calendário de gravação.

### Estimativa

Com 1 desenvolvedor em tempo integral, conteúdo pronto e sem admin: **15 a 22 dias úteis** de execução. Em tempo parcial, **4 a 6 semanas**. Um admin mínimo de conteúdo adiciona **2 a 3 dias**. A aprovação da conta de produção do Mercado Pago, o domínio e a verificação do domínio de e-mail podem adicionar **1 a 2 semanas de calendário** — vale começar esses cadastros agora.

Como o conteúdo ainda será produzido, a data de lançamento depende também do calendário de gravação e edição. O código pode ficar pronto antes da biblioteca.

---

## 2. Escopo do MVP

### 2.1 Entra no MVP

- Catálogo público de concursos/pacotes, com páginas indexáveis (SEO).
- Página do pacote com currículo, duração, preço, parcelamento e benefícios.
- Cadastro e login (Google + e-mail/senha), confirmação de e-mail e recuperação de senha. **O checkout exige login.**
- Checkout transparente com **Pix** e **cartão de crédito** via Mercado Pago.
- Página de pedido com status do Pix (QR code, copia-e-cola e expiração) e polling.
- Liberação automática de acesso após confirmação do pagamento, com **validade de 12 meses**.
- Cupom **percentual simples**, um por pedido, sem empilhamento.
- Área do aluno: "Meus pacotes", cursos, módulos e aulas.
- Player de vídeo com retomada de onde parou.
- Progresso por aula e percentual do curso.
- Materiais em PDF por aula (download protegido).
- E-mails transacionais: boas-vindas, compra aprovada, acesso liberado, reembolso.
- Páginas de Termos de Uso e Política de Privacidade.
- Admin mínimo interno para cadastrar cursos, módulos e aulas e enviar vídeos.
- Painel de acompanhamento mínimo (logs, Sentry, analytics).

### 2.2 Fica para a fase 2

- Painel admin completo (alunos, relatórios, permissões, reembolsos e cupons).
- Edital verticalizado interativo.
- Simulados, banco de questões e desempenho.
- Assinatura/recorrência e planos.
- Programa de afiliados.
- Certificados.
- App nativo e download offline.
- DRM, marca d'água e limite de telas simultâneas.
- Multi-idioma.

### 2.3 Critérios de sucesso do MVP

- Um aluno consegue comprar com Pix no sandbox e assistir à primeira aula **em menos de 2 minutos** após o pagamento.
- Webhooks válidos são processados de forma **idempotente**; nenhum pagamento aprovado fica sem acesso.
- O progresso é salvo e retomado corretamente em desktop e celular.
- Nenhum dado de cartão passa ou fica armazenado no servidor.
- Um usuário não consegue acessar pedido, progresso, PDF ou vídeo de outro.
- Checkout e player funcionam em 3G/4G, com layout mobile utilizável.

---

## 3. Arquitetura

```
┌──────────────────────────────────────────────────────────────┐
│  Navegador (desktop / mobile)                                │
└───────────────┬──────────────────────────────────────────────┘
                │ HTTPS
┌───────────────▼──────────────────────────────────────────────┐
│  Next.js 16 na Vercel (região gru1 — São Paulo)              │
│                                                              │
│  Público: /, /concursos/[slug], /checkout/[slug]             │
│  Aluno:   /app, /app/curso/[slug], /app/aula/[id]            │
│  APIs:    /api/checkout, /api/webhooks/mercadopago           │
│           /api/video/token, /api/cron/reconcile-orders       │
│                                                              │
│  Server Components + Server Actions + Route Handlers         │
└───────┬──────────────────────┬───────────────────┬───────────┘
        │                      │                   │
┌───────▼────────┐   ┌─────────▼─────────┐   ┌─────▼──────────┐
│ Supabase       │   │ Mercado Pago      │   │ Cloudflare     │
│ - Auth         │   │ - Orders API      │   │ Stream         │
│ - Postgres/RLS │   │ - Pix / cartão    │   │ - HLS assinado │
│ - Storage PDFs │   │ - Webhooks        │   │ - Player       │
│ - sa-east-1    │   └───────────────────┘   └────────────────┘
└────────────────┘
        │
┌───────▼────────┐
│ Resend         │
│ e-mails        │
└────────────────┘
```

### Decisões de arquitetura

- **Supabase na região `sa-east-1`** para reduzir latência e facilitar conformidade com a LGPD.
- **Vercel na região `gru1`** para as funções ficarem próximas do banco.
- **RLS em todas as tabelas sensíveis.** O cliente nunca recebe a `service_role`.
- **Route Handlers** para webhook, token de vídeo, cron e checkout. **Server Actions** para progresso e dados de perfil.
- **Preço sempre calculado no servidor** a partir do banco. O cliente envia apenas o ID do produto e o cupom.
- **Um único projeto Supabase de produção + um de staging.** Para um time pequeno, isso é mais simples do que branching de banco no início.

### Dívida técnica do protótipo

O protótipo atual é ótimo para validar visual, mas precisa de ajustes antes de virar produto:

| Item atual | Ação |
|---|---|
| `app/page.tsx` com centenas de linhas e muitos estados | Quebrar em rotas e componentes por domínio |
| CSS autoral minificado em `app/globals.css` | Desminificar, extrair tokens de design e migrar aos poucos para Tailwind |
| Dados mockados (`lessons`, `exams`) | Substituir por consultas ao Supabase |
| Player fake | Substituir pelo Cloudflare Stream |
| Checkout fake | Substituir pela Orders API do Mercado Pago |
| Edital e simulados | Congelar para a fase 2 |
| Sem repositório Git | `git init` antes de qualquer alteração |

**Recomendação:** preservar a identidade visual (dark focus / light reading, Lexend, azul + laranja) e reconstruir as telas com Tailwind + shadcn, rota por rota. Não tentar portar o CSS inteiro de uma vez.

> Atenção: o projeto usa a variante **base-nova** do shadcn (Base UI, não Radix). Ao adicionar componentes, manter essa variante para não misturar primitivas.

---

## 4. Modelo de dados

### 4.1 Catálogo e conteúdo

| Tabela | Campos principais | Observações |
|---|---|---|
| `profiles` | `id` (FK auth.users), `full_name`, `email`, `phone`, `cpf`, `role`, `created_at` | Criado por trigger no signup. `role`: `student` ou `admin` |
| `exams` | `id`, `slug`, `title`, `board`, `role_title`, `salary_cents`, `status`, `category`, `description`, `cover_url`, `is_active` | Metadados do concurso |
| `products` | `id`, `exam_id`, `slug`, `title`, `subtitle`, `price_cents`, `compare_at_cents`, `installments`, `access_days`, `includes`, `is_active` | Pacote vendido. `access_days` padrão **365**; `null` fica reservado para acesso vitalício |
| `courses` | `id`, `product_id`, `slug`, `title`, `description`, `order_index` | Disciplinas dentro do pacote |
| `modules` | `id`, `course_id`, `title`, `order_index` | Agrupamento de aulas |
| `lessons` | `id`, `module_id`, `slug`, `title`, `description`, `duration_seconds`, `stream_uid`, `thumbnail_url`, `is_free`, `order_index`, `published_at` | `stream_uid` é o ID no Cloudflare Stream |
| `lesson_materials` | `id`, `lesson_id`, `title`, `storage_path`, `kind`, `size_bytes` | PDFs no bucket privado |

### 4.2 Compra e acesso

| Tabela | Campos principais | Observações |
|---|---|---|
| `orders` | `id`, `user_id`, `status`, `subtotal_cents`, `discount_cents`, `total_cents`, `coupon_id`, `provider`, `provider_order_id`, `pix_qr_code`, `pix_copy_paste`, `expires_at`, `paid_at`, `created_at` | `provider_order_id` único |
| `order_items` | `id`, `order_id`, `product_id`, `title_snapshot`, `price_cents` | Guarda o preço no momento da compra |
| `payments` | `id`, `order_id`, `provider_payment_id`, `method`, `amount_cents`, `status`, `status_detail`, `raw`, `created_at` | Uma order pode ter mais de uma tentativa |
| `entitlements` | `id`, `user_id`, `product_id`, `order_id`, `granted_at`, `expires_at`, `revoked_at` | Direito de acesso. `expires_at = granted_at + access_days`; renovação gera novo pedido. Único por `(user_id, product_id)` |
| `coupons` | `id`, `code`, `type`, `value`, `valid_from`, `valid_until`, `max_redemptions`, `redemptions`, `min_total_cents`, `is_active` | MVP: `type = percent`, um cupom por pedido, sem empilhamento |
| `webhook_events` | `id`, `provider`, `provider_event_id`, `type`, `payload`, `received_at`, `processed_at`, `error` | Idempotência dos webhooks |

### 4.3 Progresso

| Tabela | Campos principais | Observações |
|---|---|---|
| `lesson_progress` | `user_id`, `lesson_id`, `position_seconds`, `completed_at`, `updated_at` | PK composta `(user_id, lesson_id)` |

### 4.4 Fase 2 (já previsto)

`exam_topics`, `user_topic_progress`, `question_banks`, `questions`, `mock_exams`, `attempts`, `answers`, `subscriptions`.

### 4.5 RLS — resumo

- `profiles`: usuário lê/edita apenas o próprio; admin lê todos.
- Catálogo (`exams`, `products`, `courses`, `modules`, `lessons`): leitura pública apenas de itens ativos/publicados.
- `orders`, `payments`, `entitlements`, `lesson_progress`: usuário lê apenas os próprios registros.
- `coupons`: leitura/escrita somente por admin e server-side.
- `lesson_materials`: download emitido pelo servidor após checar entitlement.
- Escritas sensíveis (criar pedido, liberar acesso, atualizar pagamento) passam por server-side com `service_role` ou funções `security definer`.
- `webhook_events`: somente `service_role`.
- **Nunca** expor `stream_uid` como segredo: a proteção real é a URL assinada. Ainda assim, evitar enviá-lo ao cliente quando não for necessário.

### 4.6 Migrações

- Usar **Supabase CLI** com migrações versionadas em `supabase/migrations/`.
- Tipos TypeScript gerados com `supabase gen types typescript`.
- Seed de desenvolvimento com 2 concursos, 2 produtos, 3 cursos e ~10 aulas.
- Testes de RLS com dois usuários distintos (aluno A não vê dados do aluno B).

---

## 5. Fluxos principais

### 5.1 Compra com Pix

1. Aluno abre `/checkout/[slug]`. Se não estiver autenticado, o middleware redireciona para `/entrar?next=/checkout/[slug]`; após o login, ele volta ao checkout.
2. Servidor valida produto ativo, preço, cupom percentual (se houver) e se o aluno já tem acesso vigente.
3. Cria `orders` com status `pending` e gera uma chave de idempotência.
4. Chama `POST /v1/orders` do Mercado Pago com:
   - `processing_mode: "automatic"`
   - `external_reference` = ID interno do pedido
   - `total_amount` calculado no servidor
   - `payment_method.id = "pix"`
   - expiração do Pix (ex.: 30 minutos)
5. Salva `provider_order_id`, QR code em base64 e código copia-e-cola.
6. Exibe a tela de pedido com contagem regressiva e polling a cada 5 segundos.
7. Mercado Pago envia o webhook `order.processed` (ou equivalente).
8. Webhook valida assinatura, busca a order na API do MP e confirma o status real.
9. Em transação: atualiza `orders`/`payments`, cria `entitlements` com `expires_at = now() + 365 dias` e registra o evento.
10. Envia e-mail de confirmação e libera `/app`. A tela exibe "Acesso até dd/mm/aaaa".

**Cupom:** código normalizado (maiúsculas, sem espaços), validação no servidor de janela de validade, limite de usos, valor mínimo e percentual. Sem empilhamento. Cupom inválido não impede a compra; apenas remove o desconto.

**Fallback:** se o webhook atrasar ou falhar, o polling e o cron de reconciliação consultam o MP e atualizam o pedido.

### 5.2 Compra com cartão

1. No navegador, o MercadoPago.js tokeniza os dados do cartão. O servidor **nunca** vê o número do cartão.
2. O servidor cria a order com `token`, `payment_method_id`, `installments` e identificação do pagador.
3. Se o MP exigir 3DS, tratar o desafio e concluir a order.
4. O restante do fluxo é igual ao Pix: webhook → confirmação → entitlement → e-mail.

### 5.3 Webhook do Mercado Pago

- Configurar o tópico de **orders** no painel da aplicação.
- Validar o header `x-signature` com HMAC-SHA256:
  - canonical: `id:{data.id};request-id:{x-request-id};ts:{ts};`
  - comparar `v1` em tempo constante.
- Rejeitar timestamp fora de uma janela de tolerância (ex.: 5 minutos).
- **Nunca confiar no status do corpo**: sempre buscar a order em `/v1/orders/{id}`.
- Responder `200` em menos de 22 segundos; processar o restante com `after()` ou de forma assíncrona.
- Gravar `webhook_events` com `provider_event_id` único antes de processar.
- Processamento idempotente: o mesmo evento pode chegar mais de uma vez.
- Webhook inválido: `401` ou `400`, sem alterar dados.

### 5.4 Acesso e player

1. Aluno abre a aula.
2. Server Component verifica sessão + `entitlements` ativo e **não expirado** para o produto da aula. Acesso vencido mostra tela de renovação, sem apagar o progresso.
3. Servidor gera um **token JWT RS256** para o Cloudflare Stream:
   - `sub` = UID do vídeo
   - `kid` = ID da chave de assinatura
   - `exp` = no máximo 2 horas (limite do Cloudflare: 24h)
   - `downloadable: false`
4. O cliente usa o player do Cloudflare com esse token (nunca o UID puro).
5. Eventos `timeupdate`, `pause` e `ended` alimentam o progresso:
   - salvar a posição a cada ~15 segundos;
   - salvar ao pausar e ao sair;
   - marcar como concluída em 90% ou no `ended`.
6. Ao reabrir, o player começa em `position_seconds` (com um pequeno retrocesso de 5 segundos para contexto).

**Player no MVP:** usar o player oficial do Cloudflare (`@cloudflare/stream-react`), que já entrega legendas, seletor de qualidade, fullscreen e boa performance mobile, com `primaryColor` da marca. O player customizado do protótipo pode voltar na fase 2, se a identidade visual exigir.

### 5.5 Reembolso e chargeback

- Reembolso manual no painel do MP no MVP, com botão interno administrativo depois.
- Webhook de reembolso/chargeback atualiza `orders` e revoga `entitlements`.
- Definir política: reembolso em até 7 dias (CDC art. 49) e acesso revogado após o estorno.
- Registrar motivo e data para auditoria.

---

## 6. Integrações em detalhe

### 6.1 Mercado Pago

- Usar **Orders API** (`/v1/orders`), que é o caminho recomendado atualmente para Checkout Transparente. A Payments API é legada.
- Pix: `payment_method.id = "pix"`, QR code e copia-e-cola retornados na order.
- Cartão: tokenização no cliente com MercadoPago.js; servidor recebe apenas o token.
- `X-Idempotency-Key` em todas as criações de order.
- Webhook com validação HMAC e reconferência do status.
- Sandbox: criar usuários de teste e cartões de teste; validar Pix, cartão aprovado, recusado e 3DS.
- Produção: conta de vendedor aprovada, credenciais de produção e URL de webhook com HTTPS.
- **Não** armazenar dados de cartão. O escopo PCI fica reduzido (SAQ A).
- Conferir taxas atuais por meio de pagamento antes de fechar o preço.

### 6.2 Cloudflare Stream

- Upload por **Direct Creator Upload** ou API, via admin mínimo (Etapa 3.5) ou script interno.
- Marcar todos os vídeos com `requireSignedURLs: true`.
- Configurar `allowedOrigins` para o domínio da plataforma.
- Gerar tokens com chave de assinatura (RS256) no servidor, usando `jose` ou Web Crypto.
- Guardar a chave privada apenas em variável de ambiente; nunca no cliente.
- Legendas: exigir arquivo `.vtt` no upload (acessibilidade e retenção).
- Thumbnails: usar a URL de thumbnail do Stream; não gerar frames no cliente.
- Sem downloads de MP4 no MVP.

**Custos atuais (conferidos em 28/11/2026):**

| Item | Preço |
|---|---|
| Minutos armazenados | US$ 5 por 1.000 min/mês (blocos pré-pagos) |
| Minutos entregues | US$ 1 por 1.000 min |
| Encoding, ingest e banda | inclusos |
| Mínimo | US$ 5/mês |

> Preload e buffering contam como entrega. Autoplay de previews pode virar custo relevante.

### 6.3 Supabase

- Auth com Google OAuth + e-mail/senha; confirmação de e-mail e reset.
- `@supabase/ssr` para cookies e refresh de sessão no middleware.
- Storage privado para PDFs, com signed URLs de curta duração.
- RLS desde a primeira migração.
- Backups automáticos no plano Pro antes do lançamento.
- Região `sa-east-1`.

### 6.4 Resend

- SMTP customizado no Supabase Auth para e-mails de verificação e reset.
- API para e-mails transacionais de compra e acesso.
- Configurar SPF, DKIM e DMARC no domínio.
- Templates em React Email (ou HTML simples) com a identidade do Futuro Servidor.
- Começar a aquecer o domínio antes do lançamento.

### 6.5 Vercel

- Projeto conectado ao repositório, deploys automáticos.
- Plano **Pro** (o Hobby não permite uso comercial).
- Funções na região `gru1`.
- Cron de reconciliação a cada 15 minutos.
- Analytics para funil de páginas e eventos customizados.
- Preview deployments para testar PRs.

### 6.6 Pipeline de conteúdo (produção em andamento)

Como os vídeos ainda serão produzidos, o desenvolvimento usa conteúdo de demonstração e o lançamento depende do calendário de gravação. Definir desde já:

**Padrão de vídeo**

- 1080p, 16:9, MP4 H.264 + AAC.
- Aulas de 10–25 minutos; dividir conteúdos longos em partes.
- Áudio normalizado e sem ruído.
- Legendas `.vtt` em pt-BR (obrigatórias).
- Thumbnail 1280×720.
- Nome padronizado: `curso-modulo-aula.mp4`.

**Fluxo de publicação**

1. Gravar, editar e nomear.
2. Subir para o Cloudflare Stream (admin mínimo ou script).
3. Aguardar o status `ready` e obter UID, duração e thumbnail.
4. Cadastrar a aula no banco, vinculada ao módulo.
5. Revisar no player em desktop e celular.
6. Publicar (`published_at`).

**Ferramenta**

- Recomendado: admin mínimo na Etapa 3.5, com upload via Direct Creator Upload.
- Alternativa: script `pnpm content:upload` com manifesto JSON, suficiente para o piloto.
- Guardar os arquivos originais fora do Stream (backup e reedição).
- Subir um vídeo piloto na Etapa 1 para validar encoding, legenda e token assinado.

---

## 7. Rotas e telas

### Público

| Rota | Função |
|---|---|
| `/` | Homepage pública: proposta de valor, destaques, como funciona e FAQ |
| `/catalogo` | Catálogo público com busca, filtros e destaques |
| `/concursos/[slug]` | Página do concurso/pacote, currículo, preço e CTA |
| `/checkout/[slug]` | Checkout (exige login; redireciona de volta após autenticar) |
| `/pedido/[id]` | Status do pedido, QR Pix, polling e sucesso |
| `/entrar` | Login (Google + e-mail/senha) |
| `/criar-conta` | Cadastro |
| `/recuperar-senha` | Reset de senha |
| `/termos` e `/privacidade` | Documentos legais |

### Área do aluno

| Rota | Função |
|---|---|
| `/app` | Sala de estudos: continuar de onde parou, meta, cursos |
| `/app/meus-pacotes` | Pacotes comprados |
| `/app/curso/[slug]` | Curso, módulos e aulas |
| `/app/curso/[slug]/aula/[lessonId]` | Player + materiais + navegação |
| `/app/perfil` | Dados pessoais e segurança |

### APIs

| Rota | Função |
|---|---|
| `POST /api/checkout` | Cria pedido e order no MP |
| `GET /api/orders/[id]` | Status do pedido para polling |
| `POST /api/webhooks/mercadopago` | Webhook assinado |
| `POST /api/video/token` | Emite token de vídeo após checar acesso |
| `POST /api/progress` | Salva progresso (ou Server Action) |
| `GET /api/cron/reconcile-orders` | Reconcilia pedidos pendentes |
| `POST /api/refund` | Reembolso administrativo (fase 1.5) |

### SEO

As páginas públicas precisam ser renderizadas no servidor, com:

- `metadata` por concurso (title, description, canonical, OG image);
- JSON-LD de `Course`;
- sitemap e robots;
- URLs limpas e conteúdo textual do currículo.

O protótipo atual é client-side; essa é uma das principais mudanças estruturais.

---

## 8. Segurança e LGPD

### Segurança

- RLS em todas as tabelas; testar com dois usuários.
- `service_role` só no servidor; nunca em `NEXT_PUBLIC_*`.
- Preço, desconto e disponibilidade sempre validados no servidor.
- Token de vídeo curto, com verificação de entitlement a cada emissão.
- `allowedOrigins` no Cloudflare + `requireSignedURLs`.
- Rate limit em checkout, login, emissão de token e webhook (Vercel Firewall ou Upstash).
- Validação de entrada com Zod em todas as rotas.
- Webhook: HMAC + timestamp + idempotência + reconferência na API.
- Logs sem PII e sem token; mascarar CPF e e-mail quando necessário.
- 2FA nas contas de Supabase, Vercel, Cloudflare, MP e Resend.
- Rotação de chaves documentada.

### LGPD

- Coletar o mínimo: nome, e-mail, CPF (exigido pelo MP) e telefone opcional.
- Base legal: execução de contrato; consentimento separado para marketing.
- Política de Privacidade e Termos de Uso claros.
- Direito de exclusão: apagar dados pessoais e manter apenas registros fiscais exigidos.
- Processadores: Supabase, Vercel, Cloudflare, Mercado Pago e Resend — divulgar transferência internacional.
- Retenção definida para pedidos, pagamentos e logs.
- Canal de contato para titulares (e-mail ou formulário).
- Revisar cookies: Vercel Analytics é cookieless, mas divulgar mesmo assim.

---

## 9. Custos e unit economics

### Cloudflare Stream — cenários

| Cenário | Biblioteca | Alunos ativos | Horas/mês por aluno | Custo mensal (Stream) |
|---|---:|---:|---:|---:|
| Piloto | 50h (3.000 min) | 50 | 10h (30.000 min) | US$ 45 |
| Tração | 150h (9.000 min) | 300 | 15h (270.000 min) | US$ 315 |
| Escala | 300h (18.000 min) | 1.000 | 20h (1.200.000 min) | US$ 1.290 |

*Câmbio de referência: US$ 1 ≈ R$ 5,50. Não inclui Supabase (~US$ 25), Vercel (~US$ 20), e-mail e domínio.*

**Leitura:** o custo variável por aluno é baixo (cerca de US$ 1,20/mês para quem assiste 20h). O risco está na **biblioteca**: 420h de vídeo por pacote custariam ~US$ 126/mês só de armazenamento. O número "420h" do protótipo provavelmente inclui PDFs e questões — é preciso medir as horas reais de vídeo antes de precificar.

### Guardrails

- Não usar autoplay com som nem previews longos no catálogo.
- Limitar trailers a 60–90 segundos.
- Revisar a biblioteca trimestralmente e remover conteúdo obsoleto.
- Alertas de orçamento no Cloudflare.
- Considerar plano com limite de horas ou acesso por 12 meses no MVP.
- Reavaliar provedor se a relação minutos assistidos / minutos armazenados passar de ~30:1.

---

## 10. Roadmap de execução

### Etapa 0 — Fundação (1–2 dias)

- `git init`, primeiro commit do protótipo.
- `pnpm install` e validação do build atual.
- Criar projeto Supabase (staging e produção) e Vercel.
- Configurar variáveis de ambiente e `.env.example`.
- Estrutura de pastas por domínio: `(public)`, `(auth)`, `(app)`, `api`.
- Migrações iniciais + tipos gerados.
- Lint, typecheck e CI mínimo.

**Aceite:** build passa, deploy de preview funciona, banco conectado.

> **Trilha paralela de conteúdo:** gravar um vídeo piloto de 10–15 minutos com legenda e subir para o Stream ainda na Etapa 1. O restante da biblioteca pode ser produzido em lotes até a Etapa 4.

### Etapa 1 — Catálogo e autenticação (3–4 dias)

- Migrações de `profiles`, `exams`, `products`, `courses`, `modules`, `lessons`.
- Seed com conteúdo de demonstração.
- Catálogo e página do pacote lendo do banco, com SEO.
- Auth (Google + e-mail/senha), middleware e perfil.
- Layout público com a identidade visual do protótipo.
- Vídeo piloto no Stream para validar o pipeline de encoding e legenda.

**Aceite:** visitante navega e vê o currículo; usuário cria conta e mantém sessão; vídeo piloto toca com token assinado.

### Etapa 2 — Checkout e acesso (4–6 dias)

- `orders`, `order_items`, `payments`, `entitlements`, `webhook_events`.
- Criação de order no MP (Pix e cartão).
- Tela de pedido com QR code, copia-e-cola, expiração e polling.
- Webhook com HMAC, idempotência e reconferência.
- Liberação de acesso com **validade de 12 meses** + e-mail de confirmação.
- Cupom percentual simples, validado no servidor.
- Cron de reconciliação.
- Testes no sandbox: Pix, cartão aprovado, recusado e 3DS.

**Aceite:** compra sandbox libera a área do aluno automaticamente; reenvio de webhook não duplica acesso; cupom aplica e respeita o limite de usos.

### Etapa 3 — Sala de estudos e player (4–6 dias)

- "Meus pacotes" e dashboard do aluno, com data de validade do acesso.
- Player Cloudflare com token assinado.
- Progresso, retomada e conclusão.
- Materiais PDF com signed URL.
- Navegação entre aulas e cursos.
- Ajustes mobile.

**Aceite:** aluno assiste, sai, volta e retoma; progresso e percentual corretos; acesso negado sem entitlement ou com acesso vencido.

### Etapa 3.5 — Admin mínimo de conteúdo (2–3 dias)

- Rota `/admin` protegida por `role = admin`.
- CRUD de cursos, módulos e aulas.
- Upload de vídeo via Direct Creator Upload, com progresso.
- Campo de legenda `.vtt` e thumbnail.
- Upload de PDF de material.
- Botão publicar/despublicar.

**Aceite:** é possível publicar uma aula completa sem tocar no banco.

### Etapa 4 — Endurecimento e lançamento (3–4 dias)

- Testes de RLS, webhook e checkout.
- Rate limiting.
- Sentry, analytics de funil e alertas.
- Termos, privacidade, cookies e canal LGPD.
- Revisão de acessibilidade (teclado, contraste, legendas).
- Checklist de produção (domínio, DNS, e-mail, backups, MP produção).
- Teste de carga leve no player e no checkout.

**Aceite:** checklist completo, monitoramento ativo e compra real de baixo valor validada.

### Fase 2 (depois do lançamento)

1. Painel admin completo (alunos, relatórios, permissões).
2. Edital verticalizado.
3. Simulados e desempenho.
4. Afiliados.
5. Assinatura e planos.
6. Limite de telas simultâneas + marca d'água.

---

## 11. Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Webhook perdido ou duplicado | Aluno paga e não recebe acesso | Idempotência + polling + cron de reconciliação |
| Custo de vídeo cresce | Margem pressionada | Monitorar minutos, limitar trailers, revisar biblioteca e preço |
| Pirataria / links compartilhados | Perda de receita | Token curto, `allowedOrigins`, sem download; fase 2: limite de telas e marca d'água |
| Escopo incha (edital/simulados) | Atraso | Congelar fase 2; MVP focado na jornada de compra e aula |
| CSS do protótipo difícil de manter | Velocidade de evolução | Refatorar por rota, tokens de design e Tailwind |
| Aprovação/credenciais do MP demoram | Bloqueia lançamento | Abrir conta e iniciar verificação agora |
| Produção de conteúdo atrasa | Lançamento sem biblioteca suficiente | Calendário de gravação, vídeo piloto cedo e lançamento com pacote inicial |
| Encoding de vídeos demora | Atraso de publicação | Subir em lotes e acompanhar o status `ready` no Stream |
| E-mail cai em spam | Aluno não recebe acesso | SPF/DKIM/DMARC + aquecimento + fallback na tela |
| Vazamento de dados / LGPD | Multa e reputação | RLS, minimização, contratos e política de retenção |
| Dependências Next 16/React 19 | Instabilidade | Versões fixas, testes de build e preview |

---

## 12. Decisões tomadas e pendências

### 12.1 Fechadas

| Data | Decisão | Efeito no plano |
|---|---|---|
| 28/11/2026 | Login obrigatório no checkout | Sem guest checkout; `orders.user_id` sempre presente; redirect pós-login |
| 28/11/2026 | Acesso por 12 meses | `products.access_days = 365`; `entitlements.expires_at`; tela de renovação |
| 28/11/2026 | Cupom percentual simples | Tabela `coupons`; validação server-side; sem empilhamento |
| 28/11/2026 | Marca definida: "Futuro Servidor" | Nome, tagline, domínio e cores em `lib/brand.ts`; símbolo da cadeira e brandbook em `docs/marca.md` |
| 28/11/2026 | Conteúdo em produção | Seed/demo no desenvolvimento; admin mínimo e calendário de gravação |

### 12.2 Pendências

1. **Domínio e e-mail** — marca definida (Futuro Servidor); falta registrar `futuroservidor.com.br`/`.com` e configurar o e-mail. Bloqueia páginas legais finais e lançamento.
2. **Preço, parcelamento e política de reembolso** — definir antes do checkout.
3. **CPF** — confirmar exigência do Mercado Pago e armazenar o mínimo, mascarado nos logs.
4. **Conteúdo** — quantas horas, quantos pacotes e calendário de gravação.
5. **Admin mínimo** — construir na Etapa 3.5 (recomendado) ou usar script de upload no MVP.

### 12.3 Configuração de marca

A marca está definida. Estratégia completa em [`marca.md`](marca.md).

- usar "Futuro Servidor" como marca;
- centralizar nome, tagline, domínio, e-mail remetente, cores e logo em `lib/brand.ts`;
- registrar `futuroservidor.com.br` e `futuroservidor.com`;
- usar `NEXT_PUBLIC_APP_URL` apontando para preview/local até o domínio estar ativo;
- manter Termos e Privacidade com placeholders revisáveis.

---

## 13. Checklist de kickoff

### Contas e credenciais

- [ ] Repositório Git criado (o diretório atual ainda não é um repo).
- [ ] Projeto Supabase staging + produção (`sa-east-1`).
- [ ] Projeto Vercel vinculado ao repositório.
- [ ] Conta Cloudflare + Stream habilitado.
- [ ] API Token do Stream + chave de assinatura RS256 + customer code.
- [ ] Aplicação no Mercado Pago + credenciais de teste e produção.
- [ ] Segredo de webhook do Mercado Pago.
- [ ] Conta Resend + domínio verificado (SPF/DKIM/DMARC).
- [ ] Domínio definitivo (`futuroservidor.com.br`) e DNS.
- [ ] Sentry (opcional no início).

### Conteúdo

- [ ] Calendário de gravação e lista de pacotes.
- [ ] Padrão de vídeo definido (1080p, 16:9, MP4, legenda `.vtt`).
- [ ] Vídeo piloto gravado, legendado e enviado ao Stream.
- [ ] Originais com backup fora do Stream.

### Produto

- [ ] Preço, parcelamento e política de reembolso definidos.
- [ ] Regras do cupom definidas (percentual, validade, limite).
- [ ] Termos e Privacidade revisados com a marca Futuro Servidor.

### Variáveis de ambiente previstas

```bash
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

MERCADO_PAGO_ACCESS_TOKEN=
NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY=
MERCADO_PAGO_WEBHOOK_SECRET=

CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_STREAM_API_TOKEN=
CLOUDFLARE_STREAM_SIGNING_KEY_ID=
CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64=
NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE=

RESEND_API_KEY=
EMAIL_FROM=

CRON_SECRET=
SENTRY_DSN=
```

### Dependências previstas

`@supabase/supabase-js`, `@supabase/ssr`, `mercadopago` (ou REST para Orders), `jose`, `@cloudflare/stream-react`, `zod`, `resend`, `@react-email/components` (opcional), `vitest`, `@playwright/test`.

---

## 14. Próximos passos

A Etapa 0 está concluída. O caminho agora:

1. **Registrar o domínio** `futuroservidor.com.br` (e `.com`) e reservar os handles da marca.
2. **Conectar um repositório GitHub ao Vercel** e configurar as variáveis de ambiente de produção.
3. Executar a **Etapa 1**: autenticação com Supabase, middleware, seed do catálogo e home lendo do banco.
4. Gravar um **vídeo piloto** de 10–15 minutos com legenda para validar encoding, token e player.
5. Abrir as contas do Mercado Pago, Cloudflare e Resend, se ainda não estiverem ativas.
6. Definir preço, parcelamento e política de reembolso antes de implementar o checkout.

Enquanto o conteúdo é produzido, o desenvolvimento avança com seed/demo. O lançamento só acontece quando houver biblioteca inicial + domínio + contas aprovadas.

---

## 15. Status de execução

### 28/11/2026 — Etapa 0 concluída

- Marca definida: **Futuro Servidor**; configuração em `lib/brand.ts` e brandbook em `docs/marca.md`.
- Repositório publicado em [github.com/ribeirojer/futuro-servidor](https://github.com/ribeirojer/futuro-servidor).
- Estrutura de rotas: públicas, autenticação, área do aluno e health check.
- Projeto Supabase atual: **`dglddutznhfghnyvehez`** em **us-west-2 (Oregon)**, acessado pelo pooler `aws-1-us-west-2`.
- Quatro migrações aplicadas: schema inicial, endurecimento de funções, otimização de políticas e grants mínimos.
- RLS ativa nas 14 tabelas; lint de schema sem erros; smoke test público `200` e dados sensíveis `401`.
- `lib/database.types.ts` gerado a partir das mesmas migrações.
- Projeto Vercel **trilha** (nome interno) conectado ao GitHub, com deploy de produção em [trilha-bice.vercel.app](https://trilha-bice.vercel.app) e funções em `gru1`.
- Variáveis do Supabase configuradas na Vercel (URL, anon key e service role).
- CI no GitHub Actions: lint, typecheck e build passando.
- `.env.local` local preenchido e ignorado pelo Git.

**Pendências da Etapa 0:** configurar Site URL/redirects no Supabase novo e o domínio definitivo. O projeto antigo `trilha-dev` (`hjtcwnpquzdomvihdccj`, São Paulo) foi substituído e pode ser excluído.

**Atenção:** o Supabase está em Oregon e a Vercel em São Paulo; se a latência incomodar, recriar o projeto em `sa-east-1` é rápido, pois o schema é o mesmo.

**Próxima etapa:** autenticação com Supabase, middleware, seed do catálogo e integração da home ao banco.
