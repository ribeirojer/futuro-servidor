# Design System — Futuro Servidor

> **Versão:** 2.0 · 29/11/2026
> **Implementação:** `app/design-system.css`, importado depois de `globals.css`
> **Vitrine:** [`/design-system`](https://trilha-bice.vercel.app/design-system)
> **Marca:** [`docs/marca.md`](marca.md)

---

## 1. Princípios

1. **Hierarquia antes de borda.** Canvas, sidebar, surface e raised já criam profundidade. A borda entra só quando a diferença de superfície não resolve.
2. **Contraste com propósito.** Laranja é ação, progresso e atenção. Azul é confiança e link. O resto fica quieto.
3. **Editorial, não corporativo.** Lexend na interface, Newsreader em citações. Menos “plataforma”, mais escola séria que respeita o tempo de quem estuda.
4. **Acessível por padrão.** Contraste, foco visível, alvos de toque e movimento reduzido fazem parte do contrato.
5. **Uma decisão nova precisa de contrato.** Antes de criar variante, estado ou componente, verifique se o existente resolve. Se não resolver, documente a API antes de usar.

---

## 2. Arquitetura de tokens

O sistema tem quatro camadas:

| Camada | Prefixo | Papel | Exemplo |
|---|---|---|---|
| Primitivas | `--fs-` | Valores brutos da marca | `--fs-orange-500` |
| Semânticas | `--ds-` | Função visual, com tema claro/escuro | `--ds-accent`, `--ds-surface` |
| Componente | `--ds-*` específico | Decisão recorrente de um componente | `--ds-control-height-md`, `--ds-card-padding` |
| Padrões | classes `.ds-*` | Composições de produto | course card, page header, form layout |

Regra: **componentes usam semânticas e tokens de componente; primitivas só aparecem nas definições e na documentação.** Nem toda propriedade precisa virar token; tokenize o que é repetido, relevante ou precisa de governança.

### 2.1 Dark e light são a mesma estrutura

Os temas não são “modo foco” e “modo leitura” rígidos. São duas implementações dos mesmos tokens semânticos. O aluno pode usar qualquer tema em qualquer tarefa.

### 2.2 Ponte com shadcn

`app/design-system.css` redefine os tokens do shadcn:

```css
--background: var(--ds-bg);
--foreground: var(--ds-text);
--primary: var(--ds-accent);
--primary-foreground: var(--ds-accent-contrast);
--border: var(--ds-border);
--ring: var(--ds-focus);
--radius: 0.5625rem;
```

### 2.3 Legado removido

O protótipo `.app-shell`, o catálogo antigo (`catalog-*`) e o checkout antigo (`checkout-page`, `checkout-*`) foram removidos de `globals.css`. O arquivo ficou restrito a imports, reset, `:root`, tema Tailwind e `body`.

O bridge `.app-shell` também saiu de `design-system.css`. Todas as telas atuais usam CSS Modules com tokens do sistema.

---

## 3. Cores

### 3.1 Hierarquia

| Nível | Token | Dark | Uso |
|---|---|---|---|
| Canvas | `--ds-bg` | `#080E18` | Fundo do produto |
| Contrast | `--ds-bg-subtle` | `#0B1220` | Faixas, trust strip, footer |
| Sidebar | `--ds-sidebar` | `#0F172A` | Navegação e layout |
| Surface | `--ds-surface` | `#141F32` | Cards |
| Raised | `--ds-surface-raised` | `#1A2A42` | Modais, hover, elevação |
| Interactive | `--ds-surface-hover` | `#1C2F4A` | Seleção e hover |

**Regra de ouro:** primeiro diferença de superfície; depois espaçamento; depois borda; por último cor de destaque. Evite 30 caixas com borda competindo.

### 3.2 Dark

| Token | Valor | Uso |
|---|---|---|
| `--ds-bg` | `#080E18` | Canvas |
| `--ds-bg-subtle` | `#0B1220` | Áreas de contraste |
| `--ds-sidebar` | `#0F172A` | Sidebar |
| `--ds-surface` | `#141F32` | Cards |
| `--ds-surface-raised` | `#1A2A42` | Modais e elevação |
| `--ds-surface-hover` | `#1C2F4A` | Hover e seleção |
| `--ds-border` | `rgba(148,163,184,.14)` | Divisores |
| `--ds-border-strong` | `rgba(148,163,184,.24)` | Contornos de ênfase |
| `--ds-border-subtle` | `rgba(148,163,184,.08)` | Divisores discretos |
| `--ds-text` | `#F8FAFC` | Texto principal |
| `--ds-text-strong` | `#FFFFFF` | Títulos e ênfase |
| `--ds-text-muted` | `#CBD5E1` | Texto secundário |
| `--ds-text-subtle` | `#94A3B8` | Legendas e hints |
| `--ds-primary` | `#3B82F6` | Links, foco, progresso |
| `--ds-primary-strong` | `#2563EB` | Ação secundária |
| `--ds-accent` | `#F97316` | Ação principal |
| `--ds-accent-hover` | `#FB923C` | Hover e foco |
| `--ds-accent-contrast` | `#0B1220` | Texto sobre laranja |
| `--ds-success` | `#40C891` | Conclusão |
| `--ds-warning` | `#F59E0B` | Atenção |
| `--ds-danger` | `#EF4444` | Erro e destruição |
| `--ds-focus` | `#FB923C` | Anel de foco |

### 3.3 Light

Ativado por `.light-mode` ou `[data-theme="light"]`.

| Token | Valor |
|---|---|
| `--ds-bg` | `#F5F7FB` |
| `--ds-bg-subtle` | `#EEF2F7` |
| `--ds-sidebar` | `#FFFFFF` |
| `--ds-surface` | `#FFFFFF` |
| `--ds-surface-raised` | `#F8FAFC` |
| `--ds-surface-hover` | `#EEF2F7` |
| `--ds-border` | `rgba(15,23,42,.12)` |
| `--ds-border-strong` | `rgba(15,23,42,.20)` |
| `--ds-text` | `#0F172A` |
| `--ds-text-muted` | `#475569` |
| `--ds-text-subtle` | `#5D6B80` |
| `--ds-primary` | `#2563EB` |
| `--ds-accent` | `#F97316` |
| `--ds-focus` | `#EA580C` |

### 3.4 Primitivas principais

| Token | Hex |
|---|---|
| `--fs-navy-950` | `#080E18` |
| `--fs-navy-900` | `#0B1220` |
| `--fs-navy-850` | `#0F172A` |
| `--fs-navy-800` | `#111C2E` |
| `--fs-navy-750` | `#141F32` |
| `--fs-navy-700` | `#162338` |
| `--fs-navy-650` | `#1A2A42` |
| `--fs-navy-600` | `#1C2F4A` |
| `--fs-navy-500` | `#29384C` |
| `--fs-blue-500` | `#3B82F6` |
| `--fs-blue-600` | `#2563EB` |
| `--fs-orange-500` | `#F97316` |
| `--fs-orange-400` | `#FB923C` |
| `--fs-paper-200` | `#F5F7FB` |
| `--fs-slate-900` | `#0F172A` |

### 3.5 Regras

- **Laranja com texto navy**, nunca branco em textos pequenos.
- **Não use só cor para status.** Badge tem ponto + texto; erro tem texto + ícone.
- **Contraste mínimo AA:** 4,5:1 para texto pequeno; 3:1 para texto grande e ícones.
- **Borda é a última opção de hierarquia.** No escuro, prefira `rgba` 8–24% a uma cor sólida.
- Teste o laranja no tema claro; o contraste muda.

---

## 4. Tipografia

| Família | Uso |
|---|---|
| **Lexend** | Interface, títulos, botões, dados |
| **Newsreader** | Citações e trechos editoriais |

### 4.1 Escala de produto

| Token | Tamanho | Uso |
|---|---|---|
| `--ds-text-xs` | 12 px | Caption, badge, hint |
| `--ds-text-sm` | 14 px | Corpo pequeno, botão, label |
| `--ds-text-base` | 16 px | Corpo principal |
| `--ds-text-lg` | 18 px | Subtítulo |
| `--ds-text-xl` | 20 px | H3 |
| `--ds-text-2xl` | 24 px | H2 |
| `--ds-text-3xl` | 32 px | H1 |
| `--ds-text-4xl` | 40 px | Título de página |
| `--ds-text-display` | `clamp(40px, 4vw, 56px)` | Display de produto |

Campanhas e hero de marketing podem chegar a 64–72 px; a escala de produto não precisa acompanhar.

### 4.2 Regras

- Line-height: títulos 1,1–1,25; corpo 1,6–1,7.
- Largura de leitura: **60–75 caracteres**.
- Peso máximo em texto corrido: 400–500. Bold é hierarquia, não decoração.
- Não use 12 px para informação essencial; caption é apoio.
- All caps não é padrão de label; sentence case é o default.
- Itálico é reservado para citações e ênfase editorial.

---

## 5. Espaçamento

Base **4 px**.

| Token | Valor | Uso |
|---|---|---|
| `--ds-space-1` | 4 px | Ajuste mínimo |
| `--ds-space-2` | 8 px | Label → input |
| `--ds-space-3` | 12 px | Conteúdo compacto |
| `--ds-space-4` | 16 px | Padding padrão |
| `--ds-space-5` | 20 px | Separação interna |
| `--ds-space-6` | 24 px | Grupos e padding de card |
| `--ds-space-8` | 32 px | Seções compactas |
| `--ds-space-10` | 40 px | Separação de conteúdo |
| `--ds-space-12` | 48 px | Seções |
| `--ds-space-16` | 64 px | Grandes separações |
| `--ds-space-20` | 80 px | Seções de página |
| `--ds-space-24` | 96 px | Separação editorial |

### Regras de aplicação

- Label → input: **8 px**.
- Dentro de um card: **12–16 px**.
- Padding de card: **20–24 px**.
- Cards relacionados: **16–24 px**.
- Seções de página: **48–80 px**.
- Hero → próximo bloco: **64–96 px**.

A escala não é um convite para usar todos os valores. Use o menor que resolve a hierarquia.

---

## 6. Raio, sombra e movimento

### 6.1 Raio

Quatro níveis funcionais + pill:

| Token | Valor | Uso |
|---|---|---|
| `--ds-radius-xs` | 4 px | Badge |
| `--ds-radius-sm` | 6 px | Controle compacto |
| `--ds-radius-md` | 10 px | Input e botão |
| `--ds-radius-lg` | 14 px | Card |
| `--ds-radius-xl` | 20 px | Hero e modal |
| `--ds-radius-pill` | 999 px | Pill e avatar |

Não crie um raio novo para resolver um caso isolado; use uma exceção documentada.

### 6.2 Sombra

| Token | Uso |
|---|---|
| `--ds-shadow-xs` | Controle discreto |
| `--ds-shadow-sm` | Card em repouso |
| `--ds-shadow-md` | Card elevado, dropdown |
| `--ds-shadow-lg` | Modal e hero |
| `--ds-shadow-glow-blue` | Destaque azul |
| `--ds-shadow-glow-orange` | CTA e foco |

Não empilhe sombra forte com borda forte. Escolha um dos dois.

### 6.3 Movimento

| Token | Valor |
|---|---|
| `--ds-motion-fast` | 120 ms |
| `--ds-motion-normal` | 200 ms |
| `--ds-motion-slow` | 300 ms |
| `--ds-ease-standard` | `cubic-bezier(.2,0,0,1)` |
| `--ds-ease-emphasized` | `cubic-bezier(.2,.8,.2,1)` |

- Movimento explica mudança; não decora.
- Uma sequência orquestrada por página basta.
- Respeite `prefers-reduced-motion`.
- Loading tem alternativa textual.

---

## 7. Componentes e estados

### 7.1 Inventário

| Categoria | P0 | P1 | P2 |
|---|---|---|---|
| Actions | Button, link, icon button | Button group | — |
| Inputs | Input, label, hint, error | Textarea, select, checkbox, radio, switch, search | — |
| Feedback | Badge, alert, progress, skeleton, empty | Toast, tooltip | — |
| Navigation | Tabs (visual), sidebar item | Breadcrumb, pagination, dropdown | — |
| Layout | Card, container, divider | Modal, drawer | — |
| Data | — | Table, stat card, list, avatar | — |
| Education | — | — | Course card, lesson item, progress overview, exam card |

**P0** é o que o produto já usa. **P1** entra quando uma tela real pedir. **P2** é específico de domínio e nasce com o produto, não antes.

### 7.2 Contratos

#### Button

| Propriedade | Valores |
|---|---|
| Variant | Primary, Secondary, Ghost, Danger |
| Size | Small (36), Medium (44), Large (50) |
| State | Default, Hover, Focus, Active, Disabled, Loading |
| Icon | Left, Right, Icon-only (P1) |
| Behavior | Button ou link, sem confundir semântica |

Classes: `.ds-button`, `.ds-button--primary|secondary|ghost|danger`, `.ds-button--sm|lg`, `.ds-button--state-*`.

Regra: **não crie variante nova para uma página.** Primeiro verifique as existentes.

#### Input

| Estado | Uso |
|---|---|
| Default | Campo vazio |
| Focus | Foco visível com borda laranja e anel |
| Filled | Valor preenchido |
| Error | `aria-invalid`, borda vermelha, mensagem com instrução |
| Success | Validação positiva, quando fizer sentido |
| Disabled | Não editável e visualmente distinto |
| Read-only | Editável? Não; mas legível e copiável (P1) |

Classes: `.ds-field`, `.ds-label`, `.ds-input`, `.ds-hint`, `.ds-error`, `.ds-input--state-*`.

#### Badge

`--accent`, `--success`, `--warning`, `--neutral`. O ponto antes do texto faz parte do componente.

#### Alert

`--info`, `--success`, `--warning`, `--danger`. Título + mensagem; nunca só cor.

#### Progress

Trilha com `--accent` ou `--success`. Sempre acompanhada de valor textual.

#### Skeleton

Placeholder com shimmer; respeita `prefers-reduced-motion`.

#### Empty

Título, explicação e ação. Não é uma tela morta; é uma direção.

#### Tabs

Visual aprovado; comportamento de teclado e seleção entra quando o padrão for usado no produto.

#### Accordion

`<details>` com summary acessível; ícone `+` vira `×`.

#### Card

Default (`--ds-surface`) e raised (`--ds-surface-raised` + sombra). Evite cards idênticos em sequência.

### 7.3 Matriz de estados

| Estado | Documentar? |
|---|---|
| Default | Sim |
| Hover | Sim |
| Focus-visible | Sim |
| Active/Pressed | Sim |
| Disabled | Sim |
| Loading | Quando aplicável |
| Error | Quando aplicável |
| Success | Quando aplicável |
| Selected | Navegação e seleções |
| Empty | Conteúdo |

A matriz visual está na vitrine em [`/design-system#estados`](https://trilha-bice.vercel.app/design-system#estados).

---

## 8. Padrões de produto

Padrões são soluções recorrentes, não peças isoladas. A biblioteca viva está em `components/patterns` e na vitrine [`/design-system/patterns`](https://trilha-bice.vercel.app/design-system/patterns). Contratos detalhados em [`docs/patterns.md`](patterns.md); regras para pessoas e agentes em [`docs/ui-rules.md`](ui-rules.md).

| Pattern | Componente | Estado |
|---|---|---|
| Page header | `PageHeader` | Implementado · breadcrumb, meta e ações opcionais |
| Section header | `SectionHeader` | Implementado · meta/contador |
| Course card | `CourseCard` | Implementado · hierarquia em 3 níveis |
| Empty state | `EmptyState` | Implementado e aplicado no catálogo |
| Error state | `ErrorState` | Implementado |
| Loading skeleton | `CourseCardSkeleton` | Implementado |
| Refresh | `RefreshingState` | Implementado |
| Form layout | `FormLayout` + `FormField` | Implementado · 1 coluna por padrão |
| Confirmation dialog | `ConfirmDialog` | Implementado · confirmação assíncrona |
| Lesson layout | `LessonLayout` | Implementado e aplicado na aula real · status, descrição, meta e navegação |
| Course catalog | `CourseCard` + página `/concursos/[slug]` | Cards e detalhe migrados; conteúdo indexável |
| SEO | `sitemap.ts` + `robots.ts` | Catálogo e concursos indexáveis |

O catálogo público usa `SectionHeader`, `EmptyState` e `CourseCard`. Cada card leva a uma página de concurso com canonical, JSON-LD, sitemap e robots. Auth, checkout, pedido, shell do aluno, dashboard, curso e admin usam tokens do design system; perfil e editor de aulas seguem em migração.

### Regras

- Use o pattern antes de criar composição nova.
- Pattern novo só entra com contrato, estados, comportamento e responsividade.
- Não copie o markup da vitrine; importe de `components/patterns`.
- Empty, loading, refresh e error são obrigatórios em toda tela assíncrona.
- Não crie variante local para resolver uma necessidade que o pattern já cobre.
- Se a composição existe em uma única tela, ainda não é pattern.

---

## 9. Acessibilidade

### 9.1 Categorias

**Visual**
- Contraste AA.
- Informação não depende só de cor.
- Texto redimensionável até 200%.
- Estados distinguíveis.

**Teclado**
- Todos os controles acessíveis.
- Ordem de tabulação lógica.
- Modal prende o foco; Escape fecha overlays.
- Ações destrutivas exigem confirmação.

**Leitores de tela**
- Labels associados.
- Semântica HTML correta.
- Erros anunciados com instrução.
- Imagens decorativas com `alt=""`.

**Movimento**
- `prefers-reduced-motion` respeitado.
- Nenhuma animação essencial.
- Loading com alternativa textual.

### 9.2 Requisito, guideline e recomendação

- **WCAG:** obrigatório para conformidade.
- **Design system guideline:** recomendação interna de consistência.
- **UX recommendation:** decisão de experiência que pode variar por contexto.

Não trate uma recomendação interna como norma legal; nem ignore uma norma por ser “estilo”.

---

## 10. Documentação como ferramenta

A vitrine `/design-system` é `noindex` e não aparece na navegação pública. Ela permite:

- visualizar tokens e copiar nomes/valores com um clique;
- alternar entre tema claro e escuro;
- ver estados reais de button e input;
- compor page header, form layout, course card e section header;
- consultar acessibilidade, implementação e roadmap.

### Regras para agentes de IA

1. **Leia a vitrine e este documento antes de criar uma tela.**
2. **Use tokens `--ds-*`; não invente hex, px ou raio.**
3. **Use componentes `.ds-*` existentes antes de criar variantes.**
4. **Novo componente só com contrato:** variantes, tamanhos, estados e acessibilidade.
5. **Não crie uma variante de botão para uma página.**
6. **Valide em 360, 768 e 1440 px.**
7. **Valide teclado, foco, contraste e `prefers-reduced-motion`.**
8. **Trate loading, vazio e erro com texto claro.**
9. **Atualize a vitrine e este documento junto com o componente.**
10. **Se a decisão não existir no sistema, proponha o token/componente antes de usar.**

---

## 11. Implementação

### Arquivos

| Arquivo | Papel |
|---|---|
| `app/design-system.css` | Tokens, ponte shadcn/legado e classes `.ds-*` |
| `app/globals.css` | CSS legado e base do Tailwind/shadcn |
| `app/(public)/home.module.css` | Homepage |
| `app/(internal)/design-system/` | Vitrine, copy-token e theme-toggle |
| `app/(internal)/design-system/emails/` | Vitrine dos e-mails transacionais |
| `docs/design-system.md` | Esta documentação |
| `lib/brand.ts` | Valores concretos da marca para OG e exports |
| `lib/email/theme.ts` | Tokens do tema claro fixados para e-mail |
| `lib/email/layout.ts` | Cabeçalho, CTA, detalhes e rodapé dos e-mails |

### Ordem de importação

```tsx
import './globals.css'
import './design-system.css'
```

O `design-system.css` precisa vir depois para sobrescrever os tokens do shadcn e fazer a ponte do legado.

### Exemplo

```tsx
<section className="ds-card">
  <span className="ds-kicker">Preparatórios</span>
  <h2 className="ds-h2">Um plano para cada cadeira.</h2>
  <p className="ds-body">Conteúdo do edital à posse.</p>
  <button className="ds-button ds-button--primary">Ver preparatórios</button>
</section>
```

```css
.customCard {
  background: var(--ds-surface);
  border: 1px solid var(--ds-border);
  border-radius: var(--ds-card-radius);
  padding: var(--ds-card-padding);
}
```

### Tailwind e shadcn

Os utilitários do shadcn (`bg-primary`, `text-foreground`, `border-border`, `ring-ring`) continuam funcionando porque o `@theme inline` em `globals.css` aponta para os tokens. Use Tailwind para layout; use tokens para cor, tipografia, raio e sombra.

### Marca e tokens

`lib/brand.ts` guarda hex concretos para OG e exports. `lib/email/theme.ts` guarda os tokens do tema claro fixados para e-mail. `app/design-system.css` guarda os tokens da UI. Ao mudar a paleta, atualize os três e rode a vitrine.

### E-mails

Clientes de e-mail não leem `var(--ds-*)` nem CSS Modules. Por isso `lib/email/theme.ts` fixa os valores do tema claro e `lib/email/layout.ts` monta a composição com tabelas e estilos inline.

Contrato:

- 560 px de largura, corpo de 16 px e apoio de 14 px.
- Tema claro fixo: canvas `#F5F7FB`, superfície `#FFFFFF`, superfície suave `#F8FAFC` e cabeçalho `#0F172A`.
- Linha laranja de 3 px entre cabeçalho e conteúdo; um CTA laranja por mensagem, com texto `--ds-accent-contrast`.
- Links em blue-600 no claro para manter AA sobre superfície e elevação.
- `color-scheme: light` declarado; `bgcolor` nos blocos principais para clientes que ignoram CSS.
- Prévia na caixa de entrada e assunto próprios.
- Rodapé com domínio, privacidade, suporte e descadastro quando houver.
- Sem CSS externo, imagem de marca decorativa (o wordmark é texto) e nenhum conteúdo essencial depende de imagem.
- Ao mudar os tokens do tema claro, atualize `lib/email/theme.ts` e confira `/design-system/emails`.

---

## 12. Migração

| Bloco | Estado | Próximo passo |
|---|---|---|
| Homepage e vitrine | Usa tokens e classes `.ds-*` | Manter |
| Sobre e Contato | `PageHeader`, tokens e formulário de contato | Manter |
| Catálogo público | CSS Module próprio com tokens e states | Manter |
| Player da aula | CSS Module tokenizado e estados de loading/erro | Manter |
| 404, loading e error | `PageHeader`/`EmptyState`/skeletons | Manter |
| Auth | Migrado para `light-mode`, `.ds-input`, `.ds-button` e `.ds-alert` | Manter contrato e testar Google |
| Checkout e pedido | Migrados para tokens `--ds-*`, `light-mode` e raios do sistema | Revisar estados e mensagens |
| Área do aluno | Shell, dashboard real, curso, aula e perfil migrados para tokens e patterns | Revisar páginas antigas e limpar CSS restante |
| Admin | Shell, dashboard, cursos e avaliações tokenizados | Revisar editor de aulas e ações destrutivas |
| Termos e Privacidade | `LegalPage` com tokens, índice e conteúdo LGPD | Revisar com jurídico antes de publicar |
| Protótipo antigo em `globals.css` | Removido; arquivo restrito a reset, tema e body | Manter limpo |

A migração principal foi concluída: **auth → checkout → shell do aluno → player/currículo → admin → catálogo/homepage/legais → limpeza do legado.** O próximo trabalho é auditoria visual e regressão, não novas camadas de tokens.

---

## 13. Roadmap v2

### Concluído

- Foundations v2: canvas → surface → raised, bordas alpha, texto mais claro, tipografia 16/14/12, raio reduzido, motion e tokens de componente.
- Estados essenciais de button e input.
- P0: button, input, badge, card, alert, progress, skeleton, empty e tabs visuais.
- Vitrine com cópia de tokens e toggle de tema.

### Em andamento

- Patterns de produto v1.1: page header, section header, course card, empty/error/refresh/loading, form layout, confirmação e lesson layout estão implementados em `components/patterns`.
- Catálogo público usa `SectionHeader`, `EmptyState` e `CourseCard`; cada card leva à página indexável `/concursos/[slug]`. A aula real usa `LessonLayout` e o player tokenizado.
- Auth, checkout e pedido migrados para `light-mode`, tokens semânticos, `.ds-input`, `.ds-button` e `.ds-alert`.
- Shell do aluno, dashboard real, página do curso, perfil, admin, catálogo, homepage, player e páginas legais migrados para tokens; dashboard e aula usam patterns.
- Estados de rota: `loading.tsx`, `error.tsx` e `not-found.tsx` usando patterns do design system.
- Contratos de componentes P1: select, checkbox, radio, switch, modal, toast, tooltip, breadcrumb, pagination, table e drawer.
- Governança de UI para pessoas e agentes em [`docs/ui-rules.md`](ui-rules.md) e `AGENTS.md`.

### Próximo

- Auditar o app real e substituir valores fixos por tokens.
- Remover CSS legado de `globals.css`.
- Adicionar testes visuais (Playwright) para estados e temas.
- Revisar contraste do laranja no tema claro em cada contexto.

---

## 14. Definition of done

Antes de considerar uma tela pronta:

- [ ] Usa tokens `--ds-*`; nenhuma cor solta nova.
- [ ] Usa componentes `.ds-*` existentes ou documenta a nova API.
- [ ] Funciona em 360, 768 e 1440 px.
- [ ] Foco visível e navegação por teclado.
- [ ] Contraste AA validado.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Loading, vazio e erro têm texto claro.
- [ ] Screenshot desktop e mobile revisado.
- [ ] Textos em português, sentence case e voz da marca.
- [ ] Nenhum placeholder ou “lorem ipsum” esquecido.
- [ ] A vitrine e este documento foram atualizados.
