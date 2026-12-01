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

> **Planos por disciplina:** `docs/conteudo/prf/` — núcleo de 160h, vertical de 120h e planos detalhados das 10 disciplinas do núcleo (480 aulas, 20 min cada). O `prf-core-160h.xlsx` tem uma aba por disciplina e abas detalhadas (`01b` a `10b`).
>
> **Planos SEE SP:** `docs/conteudo/see-sp/` — Gestão de Sala de Aula (10h) + Língua Portuguesa (54h), combo de 64h. Edital PEFM nº 01/2026 (FGV), inscrições até 15/02/2027.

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

### 9.1 Cloudflare Stream — cenários

| Cenário | Biblioteca | Alunos ativos | Horas/mês por aluno | Custo mensal (Stream) |
|---|---:|---:|---:|---:|
| Piloto | 50h (3.000 min) | 50 | 10h (30.000 min) | US$ 45 |
| Tração | 150h (9.000 min) | 300 | 15h (270.000 min) | US$ 315 |
| Escala | 300h (18.000 min) | 1.000 | 20h (1.200.000 min) | US$ 1.290 |

*Câmbio de referência: US$ 1 ≈ R$ 5,50. Não inclui Supabase (~US$ 25), Vercel (~US$ 20), e-mail e domínio.*

**Leitura:** o custo variável por aluno é baixo (cerca de US$ 1,20/mês para quem assiste 20h). O risco está na **biblioteca**: 420h de vídeo por pacote custariam ~US$ 126/mês só de armazenamento (US$ 130 se o bloco de 1.000 min fechar para cima). O número "420h" do protótipo provavelmente inclui PDFs e questões — é preciso medir as horas reais de vídeo antes de precificar.

### 9.2 Premissas das simulações

As simulações abaixo respondem a duas perguntas: **com quantos alunos a margem fica saudável** e **quanto é preciso cobrar para manter essa margem**. Elas usam o cenário de 150h de biblioteca e margem de contribuição — antes de CAC, impostos e produção de conteúdo.

| Premissa | Valor | Observação |
|---|---:|---|
| Câmbio | US$ 1 = R$ 5,50 | Referência; revisar antes de fechar o preço |
| Biblioteca | 150h de vídeo | 9.000 min; US$ 45/mês de armazenamento |
| Infra mínima | US$ 50/mês | Supabase Pro (25) + Vercel Pro (20) + domínio/e-mail (5); outros custos em 9.6 |
| Taxa de pagamento | 7% da receita | Mix Pix/cartão; confirmar no MP, sobretudo no parcelado |
| Watch time | 10h/aluno/mês (base) | Média por aluno matriculado, não só por aluno ativo |
| Preços testados | R$ 297, R$ 397, R$ 497 e R$ 697/ano | R$ 24,75 a R$ 58,08/mês |
| Base | 50 a 1.000 alunos | Todos pagantes, sem churn ou reembolso no mês |
| Fora da conta | CAC, impostos, produção e tempo | A margem é de contribuição, não lucro |

Fórmula:

```text
receita_mensal (R$) = alunos × preço_anual / 12
custo_stream (US$) = armazenamento + alunos × horas × 0,06
custo (R$) = (custo_stream + infra) × 5,50 + 7% × receita
margem = receita - custo
```

> US$ 0,06/hora é o preço de entrega do Stream (US$ 1/1.000 min). O armazenamento é fixo e não cresce com o número de alunos. A simulação assume uma biblioteca compartilhada de 150h; se cada pacote tiver 150h exclusivas, multiplique o armazenamento pelo número de pacotes. Reutilizar o mesmo `stream_uid` entre pacotes evita pagar o vídeo duas vezes.

### 9.3 Margem por base e preço

As margens abaixo usam a infra mínima de 9.2. O impacto dos demais custos recorrentes está em 9.6.

**Cenário base — 10h assistidas por aluno/mês:**

| Alunos | R$ 297/ano | R$ 397/ano | R$ 497/ano | R$ 697/ano |
|---:|---:|---:|---:|---:|
| 50 | 37% | 51% | 60% | 69% |
| 100 | 59% | 67% | 72% | 78% |
| 300 | 73% | 78% | 81% | 84% |
| 500 | 75% | 80% | 83% | 86% |
| 1.000 | 78% | 81% | 84% | 86% |

**Cenário conservador — 15h assistidas por aluno/mês:**

| Alunos | R$ 297/ano | R$ 397/ano | R$ 497/ano | R$ 697/ano |
|---:|---:|---:|---:|---:|
| 50 | 31% | 46% | 56% | 66% |
| 100 | 52% | 62% | 68% | 75% |
| 300 | 66% | 73% | 77% | 81% |
| 500 | 69% | 75% | 79% | 83% |
| 1.000 | 71% | 76% | 80% | 84% |

> Cada 5h a mais de watch time custa 2–7 p.p. de margem, dependendo do preço: mais nos pacotes baratos, menos nos caros.

> Com 420h no lugar de 150h, a margem a R$ 397/ano e 10h cai de 78% para ~73% com 300 alunos, e de 51% para ~23% com 50. O armazenamento é o que mais pesa antes da escala.

### 9.4 Preço mínimo para a margem alvo

Preço anual necessário para atingir 60% ou 70% de margem de contribuição, antes de CAC e impostos:

| Alunos | 60% @ 10h | 70% @ 10h | 60% @ 15h | 70% @ 15h |
|---:|---:|---:|---:|---:|
| 50 | R$ 500 | R$ 717 | R$ 560 | R$ 803 |
| 100 | R$ 310 | R$ 445 | R$ 370 | R$ 531 |
| 300 | R$ 183 | R$ 263 | R$ 243 | R$ 349 |
| 500 | R$ 158 | R$ 227 | R$ 218 | R$ 313 |
| 1.000 | R$ 139 | R$ 199 | R$ 199 | R$ 286 |

> Com 420h de biblioteca, o mínimo a 50 alunos sobe para ~R$ 840 (60%) e ~R$ 1.205 (70%) a 10h; a 300 alunos, ~R$ 240 e ~R$ 344. O armazenamento pesa mais no início — outro argumento para não subir a biblioteca antes da base.

### 9.5 Leitura e recomendação de preço

As margens desta seção são as de 9.3 (infra mínima). A margem com todos os custos recorrentes está em 9.6.

- **R$ 397/ano** só passa de 60% de margem na conta simplificada a partir de ~100 alunos: 62–67% a 10–15h. Com 50 alunos, para 60–70% de margem, é preciso cobrar R$ 500–800/ano.
- **Preço de lançamento sugerido: R$ 497/ano** (~R$ 41/mês), com **lote fundador de R$ 397** para os primeiros 100 quando a aquisição for orgânica/pré-venda. Com mídia paga, use R$ 497 como lote fundador e R$ 697 como preço-cheio. A R$ 497, a margem simplificada é 56–60% com 50 alunos e 68–72% com 100, antes de CAC e impostos.
- **Evite R$ 297 como preço permanente**: a 50 alunos, a margem simplificada cai para 31–37% e não sobra espaço para CAC. Com os custos recorrentes de 9.6, fica em ~17%. Só faz sentido com 300+ alunos e watch time baixo.
- **R$ 697/ano** é o preço para uma base pequena ou para um pacote maior. A 50 alunos e 150h, entrega 66–69% de margem simplificada; com 420h, cai para ~50%.
- **CAC:** a margem acima é antes do CAC. Um CAC de R$ 100/aluno consome 25% de um pacote de R$ 397, 20% de R$ 497 e 14% de R$ 697. Com 50 alunos, a margem antes do CAC já é só 46–51% a R$ 397; o lote fundador precisa ser orgânico ou pré-vendido.
- **Impostos:** a 6% (Simples, faixa inicial), subtraia ~6 p.p. da margem; acima de ~R$ 180 mil/ano a alíquota sobe (11,2% na faixa seguinte). Confirmar o regime antes de fechar o preço.
- **Produção de conteúdo:** não está na conta. Se 150h custarem R$ 60 mil, o investimento é ~R$ 200/aluno com 300 alunos. A R$ 397, cada aluno deixa ~R$ 280/ano de margem cheia (antes de CAC/impostos), então são ~215 alunos para pagar a produção; a R$ 497, ~160; a R$ 697, ~110. Se custar R$ 150 mil, multiplique por 2,5 — a R$ 397/497, 300 alunos ainda não pagam no primeiro ano. O preço precisa cobrir produção, não só Stream. Validar com pré-venda/lote fundador antes de gravar 420h.
- **Com os custos recorrentes de 9.6:** R$ 397/ano fica em ~36/56/70/76%; R$ 497, ~47/64/75/79%; R$ 697, ~60/72/80/83% (50/100/300/1.000 alunos).

### 9.6 Outros custos

As simulações de 9.3 usam uma infra mínima de US$ 50/mês. Na operação real entram contabilidade, e-mail profissional, suporte, monitoramento e, se houver aquisição paga, CAC. A tabela abaixo é uma referência para 150h de biblioteca e 10h de watch time; SaaS em US$, custos locais convertidos a R$ 5,50. Para o piloto com 50h, o Stream cai para ~US$ 45 (9.1); a tabela usa 150h para comparar com 9.3.

**Custos recorrentes mensais (referência):**

| Item | Piloto (50) | Tração (300) | Escala (1.000) | Observação |
|---|---:|---:|---:|---|
| Cloudflare Stream | US$ 75 | US$ 225 | US$ 645 | 150h + 10h/aluno; detalhado em 9.1 |
| Supabase Pro | US$ 25 | US$ 25 | US$ 60 | Micro incluso; 100GB de storage; US$ 25–75 com upgrade de compute |
| Vercel Pro | US$ 20 | US$ 20 | US$ 40 | 1–2 assentos; +US$ 20 por assento extra |
| Resend | US$ 0 | US$ 20 | US$ 20 | Free: 3.000/mês e 100/dia; Pro 50k/mês |
| Sentry | US$ 0 | US$ 0 | US$ 26 | Free resolve no início; Team se precisar |
| Domínio + DNS | US$ 1 | US$ 1 | US$ 1 | `.com.br` ~R$ 40/ano; Cloudflare DNS grátis |
| E-mail profissional | US$ 6 | US$ 6 | US$ 12 | Google Workspace/Zoho; 1–2 caixas |
| Contabilidade | US$ 45 | US$ 45 | US$ 73 | ME/Simples; varia por escritório |
| Helpdesk | US$ 0 | US$ 20 | US$ 50 | Opcional; e-mail/WhatsApp no início |
| E-mail marketing | US$ 0 | US$ 40 | US$ 80 | Opcional; 5k–10k contatos |
| Monitoramento/analytics | US$ 0 | US$ 10 | US$ 20 | Opcional; Vercel Analytics/Sentry |
| **Total** | **~US$ 172** | **~US$ 412** | **~US$ 1.027** | **~R$ 946 / ~R$ 2.266 / ~R$ 5.649** |
| **Por aluno** | **US$ 3,44** | **US$ 1,37** | **US$ 1,03** | |

> Sem helpdesk e e-mail marketing (os primeiros a cortar), o total cai para ~US$ 172 / 352 / 897. Contabilidade e e-mail profissional são difíceis de cortar; o resto pode esperar tração. O Pro do Supabase cobre um projeto; um staging na mesma org custa ~US$ 10/mês (ou fica no Free, com pausa após uma semana). PITR é US$ 100/mês e não é necessário no MVP; o backup diário de 7 dias já vem no Pro. Overages de Vercel/Supabase/Resend ficam fora, mas os limites do Pro devem bastar no MVP.

**Impacto na margem (150h, 10h/aluno, taxa de pagamento de 7%; antes de impostos, CAC e produção):**

| Alunos | R$ 297/ano | R$ 397/ano | R$ 497/ano | R$ 697/ano |
|---:|---:|---:|---:|---:|
| 50 | 17% | 36% | 47% | 60% |
| 100 | 44% | 56% | 64% | 72% |
| 300 | 62% | 70% | 75% | 80% |
| 1.000 | 70% | 76% | 79% | 83% |

> Com 100 alunos, os custos recorrentes ficam em ~US$ 222/mês (sem helpdesk/e-mail marketing; com eles, ~US$ 282; a partir de 300, a tabela já os inclui). A 15h de watch time, subtraia ~4–7 p.p. (ver 9.3). Compare com 9.3: os custos recorrentes completos tiram ~5–8 p.p. de margem com 300–1.000 alunos e ~15–20 p.p. com 50. A R$ 397/ano, 50 alunos deixam de ser um cenário confortável.

**Custos variáveis que não estão na tabela:**

- **Taxa de pagamento:** a tabela de impacto já inclui 7%. Pix puro (~1%) melhora a margem; cartão em 12x pode passar de 10% e piorar. Confirmar no Mercado Pago.
- **Antecipação:** o modelo assume receita mensalizada; se antecipar parcelas do cartão, entra a taxa de antecipação do MP.
- **Impostos e regime:** o MEI cobre até ~R$ 81 mil/ano; a partir de ~160 alunos a R$ 497 (ou ~205 a R$ 397) a receita passa do limite e exige ME/Simples. O Simples começa em 6% e sobe para 11,2% e 13,5% com a receita; a 6%, subtraia 6 p.p. da margem.
- **Reembolsos e chargebacks:** reserve 1–3% da receita. O CDC dá 7 dias de arrependimento; chargeback pode ocorrer depois.
- **Câmbio e IOF:** os SaaS são em dólar; o câmbio de 5,50 e o IOF/cartão podem adicionar 1–4% sobre esses custos.
- **CAC:** R$ 50–200 por aluno é uma faixa realista; sem marca, mídia paga pode passar de R$ 200. A R$ 100, são R$ 5 mil para 50 alunos ou R$ 30 mil para 300. Sai da margem.
- **Produção de conteúdo:** R$ 400–1.500 por hora finalizada (gravação, edição, legenda, thumbnail). 150h = R$ 60 mil–225 mil. Se você mesmo produzir, o caixa cai, mas o tempo entra. É o maior custo do projeto e não está nas tabelas.
- **Materiais escritos e questões:** PDFs, resumos e banco de questões têm autoria, revisão e diagramação próprias; não estão nas horas de vídeo. Orçar separadamente — um banco extenso pode custar tanto quanto a gravação.
- **Suporte:** 0,5–1h por aluno/ano é uma estimativa; no início, é tempo do fundador, não caixa.

**Custos únicos de lançamento (referência):**

| Item | Faixa | Observação |
|---|---:|---|
| Abertura de empresa/contabilidade inicial | R$ 0–2.000 | MEI se couber no limite; ME/LTDA acima |
| Termos, Privacidade e revisão LGPD | R$ 1.000–3.000 | Advogado; começar com modelo e revisar |
| Equipamento de gravação | R$ 2.000–8.000 | Microfone, luz, câmera; se ainda não tiver |
| Vídeo piloto | R$ 0–5.000 | Edição/legenda; validar o pipeline |
| Domínio e e-mail | R$ 40–200/ano | `.com.br` + caixa profissional |
| Anúncios iniciais | R$ 2.000–5.000 | Teste de CAC; opcional |
| **Total** | **R$ 5.000–23.000** | Sem a biblioteca completa (vídeo, PDFs e questões) |

**Capital de giro:** reserve 3–6 meses de custos fixos (~R$ 780/mês na estrutura enxuta) para o ramp-up: ~R$ 2,3–4,7 mil. Isso cobre o período entre gravar, lançar e converter as primeiras vendas.

**Leitura:**

- **Com 50 alunos, custo recorrente é o inimigo.** A R$ 497/ano, custos recorrentes + taxa de pagamento comem ~53% da receita; a R$ 297, ~83%. Com 300, caem para ~25% e ~38%; com 1.000, ~21% e ~30%.
- **Break-even operacional:** com a estrutura enxuta (sem helpdesk/e-mail marketing), ~29 alunos a R$ 397, ~22 a R$ 497 ou ~40 a R$ 297 cobrem os custos recorrentes. O desafio não é a infraestrutura; é produção e CAC.
- **A R$ 397/ano, 50 alunos não pagam a operação com folga.** A margem cheia fica em ~36%, antes de CAC, impostos e produção. Para um lote fundador pago, o piso sobe para R$ 497–697; a R$ 397, ele precisa ser orgânico ou pré-vendido.
- **Com 420h de biblioteca:** a R$ 397/ano e 10h, a margem cheia cai para ~8% com 50 alunos, ~65% com 300 e ~75% com 1.000; a R$ 697, 50 alunos ficam em ~44%. O armazenamento extra (~US$ 85/mês) é pequeno na escala, mas decisivo no piloto.
- **Ferramentas opcionais podem esperar.** Helpdesk, e-mail marketing e Sentry só entram quando doerem; o free tier cobre o piloto.
- **Contabilidade e jurídico não são opcionais.** Mesmo no piloto, reserve ~R$ 250–400/mês para contabilidade e ~R$ 1–3 mil para revisão de termos/LGPD.
- **O maior custo não é software.** Produção de conteúdo, CAC e impostos são maiores que Stream + Supabase + Vercel. O preço precisa cobrir isso.

### 9.7 Guardrails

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
| CAC acima do previsto | Margem pressionada | Medir por canal, priorizar pré-venda/orgânico e manter preço com folga (9.5) |
| Custos fixos altos no piloto | Consome caixa antes da tração | Free tiers, adiar helpdesk/e-mail marketing e usar lote fundador (9.6) |
| Impostos e reembolsos não provisionados | Caixa negativo | Reservar 6–13,5% de imposto e 1–3% de reembolso/chargeback (9.6) |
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
2. **Preço, parcelamento e política de reembolso** — simulações em 9.3–9.6; hipótese de lançamento em R$ 497/ano com lote fundador de R$ 397 (orgânico/pré-venda). Definir antes do checkout.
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

As Etapas 0, 1, 2 e 3 estão implementadas. O caminho agora:

1. Configurar Cloudflare Stream, subir o vídeo piloto e vincular `lessons.stream_uid`.
2. Executar a **Etapa 3.5**: admin mínimo para cursos, aulas, upload e materiais.
3. Adicionar as credenciais do Mercado Pago e testar Pix/cartão no sandbox.
4. Configurar Site URL/Redirect URLs, provider Google e SMTP de produção no Supabase.
5. **Registrar o domínio** `futuroservidor.com.br` (e `.com`) e reservar os handles da marca.
6. Definir preço, parcelamento e política de reembolso antes do lançamento.

Enquanto o conteúdo é produzido, o desenvolvimento avança com seed/demo. O lançamento só acontece quando houver biblioteca inicial + domínio + contas aprovadas.

---

## 15. Status de execução

### 28/11/2026 — Etapa 0 concluída

- Marca definida: **Futuro Servidor**; configuração em `lib/brand.ts` e brandbook em `docs/marca.md`.
- Repositório publicado em [github.com/ribeirojer/futuro-servidor](https://github.com/ribeirojer/futuro-servidor).
- Estrutura de rotas: públicas, autenticação, área do aluno e health check.
- Projeto Supabase atual: **`lfomqpmlcvbyiwqvcoyj`** em **São Paulo (`sa-east-1`)**, acessado pelo pooler `aws-0-sa-east-1`.
- Oito migrações aplicadas: schema inicial, endurecimento de funções, otimização de políticas, grants mínimos, grants do `service_role`, métricas de vitrine, funções de cupom e acesso a aulas gratuitas.
- RLS ativa nas 14 tabelas; lint de schema sem erros; smoke test público `200` e dados sensíveis `401`.
- `lib/database.types.ts` gerado a partir das mesmas migrações.
- Projeto Vercel **trilha** (nome interno) conectado ao GitHub, com deploy de produção em [trilha-bice.vercel.app](https://trilha-bice.vercel.app) e funções em `gru1`.
- Variáveis do Supabase configuradas na Vercel (URL, anon key e service role).
- CI no GitHub Actions: lint, typecheck e build passando.
- `.env.local` local preenchido e ignorado pelo Git.

**Pendências da Etapa 0:** configurar Site URL/redirects no Supabase novo e o domínio definitivo. Os projetos antigos `trilha-dev` (`hjtcwnpquzdomvihdccj`, São Paulo) e o de Oregon (`dglddutznhfghnyvehez`) foram substituídos e podem ser excluídos.

### 29/11/2026 — Etapa 1 concluída

- Autenticação com Supabase: login por e-mail/senha, confirmação de e-mail, recuperação e redefinição de senha.
- Google OAuth implementado no código, oculto por padrão até o provider ser configurado (`NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`).
- `proxy.ts` (Next 16) renova a sessão e protege `/app`, `/checkout` e `/pedido`.
- Perfil criado automaticamente no signup; página `/app/perfil` com logout.
- Checkout do catálogo exige login; visitantes são levados a `/entrar?next=/checkout/[slug]`.
- Seed de 6 concursos, pacotes, preços, métricas e disciplinas aplicado no Supabase.
- Home e `/catalogo` lendo do banco, com fallback de demonstração.
- Teste E2E Playwright passando: login → dashboard → perfil → logout e catálogo → gate de checkout.
- Build, lint, typecheck, `db:lint` e `smoke:rls` passando.

**Pendências da Etapa 1:** configurar Site URL/Redirect URLs no Supabase, provider Google e SMTP de produção (Resend). O fluxo por e-mail funciona com o SMTP padrão do Supabase, sujeito a limites.

### 29/11/2026 — Etapa 2 implementada

- Checkout real em `/checkout/[slug]`, com resumo, CPF, cupom, Pix e cartão.
- Cotação server-side (`/api/checkout/quote`) e criação de pedido (`/api/checkout`).
- Mercado Pago Orders API para Pix e cartão; tokenização do cartão no navegador.
- Página de pedido `/pedido/[id]` com QR Pix, copia-e-cola, contagem regressiva e polling.
- Webhook `/api/webhooks/mercadopago` com HMAC, idempotência e reconferência na API.
- Cron `/api/cron/reconcile-orders` diário (Hobby) para recuperar webhooks perdidos; no Pro, a cada 15 minutos.
- Entitlement de 12 meses criado no pagamento aprovado; revogação em reembolso/chargeback.
- Cupom `FUTURO5` (5%) e consumo atômico via RPC.
- E-mail de compra via Resend quando `RESEND_API_KEY` estiver configurada.
- Testes E2E: login, catálogo/checkout, pedido pendente, assinatura HMAC e proteção do cron.
- Build, lint, typecheck, `db:lint` e `smoke:rls` passando.

**Pendências da Etapa 2:** as credenciais de teste foram configuradas em 29/11/2026 (aplicação `5009756606618769`, Checkout API/Orders) e o checkout saiu do aviso de configuração. Pagamento de cartão aprovado e Pix gerado no sandbox. Pendente: ativar credenciais de produção e validar o webhook no app definitivo — no sandbox, as credenciais pertencem ao app de teste automático, então a confirmação usa a resposta síncrona e o polling do pedido.

### 29/11/2026 — Etapa 3 implementada

- `/app/meus-pacotes` com pacotes ativos, validade e disciplinas.
- `/app/curso/[courseId]` com módulos, aulas, progresso e continuar de onde parou.
- `/app/curso/[courseId]/aula/[lessonId]` com player, materiais, navegação e conclusão.
- Player Cloudflare Stream via token RS256 de 2 horas, emitido em `/api/video/token` após validar sessão e acesso.
- Progresso salvo em `/api/progress` a cada ~15s, ao pausar e ao concluir; retomada por `position_seconds`.
- Aulas gratuitas liberadas sem entitlement; demais exigem pacote ativo.
- Seed com 64 aulas de demonstração (sem vídeo); estado “Aula em produção” e conclusão manual.
- E2E cobre meus pacotes, curso, aula, conclusão e persistência após reload.
- Build, lint, typecheck, `db:lint` e `smoke:rls` passando.

**Pendências da Etapa 3:** configurar Cloudflare Stream (API token, signing key, customer code), subir o vídeo piloto, marcar `requireSignedURLs`/`allowedOrigins` e vincular `lessons.stream_uid`. Sem isso, o player fica no estado de demonstração.

### 29/11/2026 — pagamentos de sandbox validados

- Aplicação **Futuro Servidor** criada no Mercado Pago (`5009756606618769`, MLB, Checkout API, Orders API, plataforma própria).
- Webhook de Orders configurado para `/api/webhooks/mercadopago`; segredo HMAC salvo na Vercel.
- Credenciais de teste (`MERCADO_PAGO_ACCESS_TOKEN`, `NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY`) configuradas em produção/preview.
- Pagamento com cartão de teste aprovado em produção: pedido `paid`, entitlement de 12 meses criado e acesso liberado.
- Pix gera QR Code e código copia-e-cola na página do pedido; expiração de 30 minutos.
- Polling do pedido sincroniza o status pendente direto na Orders API, cobrindo a ausência de webhook no app de teste automático. O cron diário segue como reconciliação.
- E2E de sandbox adicionado em `tests/payment.spec.ts` (protegido por `RUN_MP_E2E=1`).

### 29/11/2026 — Etapa 3.5 implementada

- `/admin` protegido por `profiles.role = 'admin'`, com redirecionamento de alunos e link no perfil.
- CRUD de cursos, módulos e aulas com ordem, slug, duração, aula grátis e publicar/despublicar.
- Upload de vídeo por Direct Creator Upload do Cloudflare Stream, com progresso no navegador.
- Upload de thumbnail no bucket público e PDF no bucket privado, ambos por URL assinada direto do navegador.
- Envio de legenda `.vtt` ao Cloudflare Stream por idioma.
- Aulas em rascunho somem da área do aluno e a URL direta retorna 404.
- E2E `tests/admin.spec.ts` cobre bloqueio de aluno, criação, edição, publicação e exclusão de curso/módulo/aula.
- Script `pnpm admin:grant <email>` para promover a primeira conta.

**Próxima etapa:** Etapa 4 — endurecimento e lançamento, assim que as credenciais do Cloudflare Stream e a produção do Mercado Pago estiverem disponíveis.
