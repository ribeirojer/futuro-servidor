# Design System — Futuro Servidor

> **Versão:** 1.0 · 29/11/2026
> **Implementação:** `app/design-system.css`, importado depois de `globals.css`
> **Vitrine visual:** [`/design-system`](https://trilha-bice.vercel.app/design-system)
> **Marca:** [`docs/marca.md`](marca.md)

---

## 1. Princípios

1. **Foco antes de decoração.** O modo foco é escuro e denso; o modo leitura é claro e arejado. A interface muda conforme o trabalho do aluno.
2. **Contraste com propósito.** Laranja é ação, progresso e atenção. Azul é confiança e link. O resto fica quieto.
3. **Editorial, não corporativo.** Lexend na interface, Georgia em citações. Menos “plataforma”, mais escola séria que respeita o tempo de quem estuda.
4. **Acessível por padrão.** Contraste, foco visível, alvos de toque e movimento reduzido fazem parte do contrato, não são acabamento.

---

## 2. Arquitetura de tokens

O sistema tem três camadas:

| Camada | Prefixo | Papel | Exemplo |
|---|---|---|---|
| Primitivas | `--fs-` | Valores brutos da marca | `--fs-orange-500` |
| Semânticas | `--ds-` | Papel no produto, com tema claro/escuro | `--ds-accent`, `--ds-surface` |
| shadcn | sem prefixo | Compatibilidade com os componentes existentes | `--background`, `--primary` |

Regra: **componentes usam `--ds-*`; primitivas só aparecem nas definições semânticas e na documentação.** Não criar valores soltos em telas novas.

### Ponte com o shadcn

`app/design-system.css` redefine os tokens do shadcn para apontar para as semânticas:

```css
--background: var(--ds-bg);
--foreground: var(--ds-text);
--primary: var(--ds-accent);
--primary-foreground: var(--ds-accent-contrast);
--border: var(--ds-border);
--ring: var(--ds-focus);
```

Assim, `Button`, `Dialog` e futuros componentes shadcn herdam a paleta da marca sem precisar reescrever cada componente.

### Ponte com o protótipo legado

O protótipo antigo que ainda usa `.app-shell` em `globals.css` tem variáveis próprias (`--surface`, `--text`, `--blue`, `--orange`). Elas são mapeadas no mesmo arquivo. O app real em `components/student`, `checkout`, `auth` e `admin` usa CSS modules próprios e será migrado por bloco (seção 12).

```css
.app-shell {
  --surface: var(--ds-surface);
  --text: var(--ds-text);
  --blue: var(--ds-primary);
  --orange: var(--ds-accent);
}
```

Isso permite migrar tela por tela. As regras antigas com cores fixas continuam funcionando; a dívida está documentada na seção 12.

---

## 3. Cores

### 3.1 Primitivas de marca

| Token | Hex | Uso |
|---|---|---|
| `--fs-navy-950` | `#080E18` | Fundo mais profundo |
| `--fs-navy-900` | `#0B1220` | Contraste profundo |
| `--fs-navy-850` | `#0F172A` | Fundo do app |
| `--fs-navy-800` | `#111C2E` | Sidebar |
| `--fs-navy-750` | `#141F32` | Cards |
| `--fs-navy-700` | `#162338` | Superfície intermediária |
| `--fs-navy-650` | `#1A2A42` | Superfície elevada |
| `--fs-navy-600` | `#1C2F4A` | Hover de superfície |
| `--fs-navy-500` | `#29384C` | Borda |
| `--fs-blue-600` | `#2563EB` | Ação secundária, links |
| `--fs-blue-500` | `#3B82F6` | Destaque e foco |
| `--fs-orange-500` | `#F97316` | Ação principal, atenção |
| `--fs-orange-400` | `#FB923C` | Hover e foco |
| `--fs-orange-300` | `#FDBA74` | Texto sobre fundo escuro |
| `--fs-paper-50` | `#FFFFFF` | Superfície clara |
| `--fs-paper-200` | `#F5F7FB` | Modo leitura |
| `--fs-slate-900` | `#0F172A` | Texto no claro |
| `--fs-slate-500` | `#5D6B80` | Texto secundário no claro |

Feedback: `--fs-green-500` `#40C891`, `--fs-green-600` `#16A34A`, `--fs-red-500` `#EF4444`, `--fs-red-600` `#DC2626`, `--fs-amber-500` `#F59E0B`, `--fs-amber-700` `#B45309`.

### 3.2 Semânticas — tema escuro

| Token | Valor | Uso |
|---|---|---|
| `--ds-bg` | `#0F172A` | Fundo do produto |
| `--ds-bg-subtle` | `#080E18` | Áreas de contraste |
| `--ds-sidebar` | `#111C2E` | Sidebar da área do aluno |
| `--ds-surface` | `#141F32` | Cards |
| `--ds-surface-raised` | `#1A2A42` | Modais, hover, elevação |
| `--ds-surface-hover` | `#1C2F4A` | Hover de superfície |
| `--ds-border` | `#29384C` | Divisores e contornos |
| `--ds-border-subtle` | `#1F2D42` | Divisores discretos |
| `--ds-text` | `#E7EDF7` | Texto principal |
| `--ds-text-strong` | `#F8FAFC` | Títulos e ênfase |
| `--ds-text-muted` | `#9FB0C7` | Texto secundário |
| `--ds-text-subtle` | `#71829A` | Legendas e hints |
| `--ds-primary` | `#3B82F6` | Links, foco, progresso |
| `--ds-accent` | `#F97316` | Ação principal |
| `--ds-accent-hover` | `#FB923C` | Hover da ação |
| `--ds-accent-contrast` | `#0B1220` | Texto sobre laranja |
| `--ds-success` | `#40C891` | Conclusão |
| `--ds-warning` | `#F59E0B` | Atenção |
| `--ds-danger` | `#EF4444` | Erro e destruição |
| `--ds-focus` | `#FB923C` | Anel de foco |

### 3.3 Semânticas — tema claro

Ativado por `.light-mode` ou `[data-theme="light"]`.

| Token | Valor |
|---|---|
| `--ds-bg` | `#F5F7FB` |
| `--ds-bg-subtle` | `#FFFFFF` |
| `--ds-sidebar` | `#FFFFFF` |
| `--ds-surface` | `#FFFFFF` |
| `--ds-surface-raised` | `#F8FAFC` |
| `--ds-border` | `#DFE5EE` |
| `--ds-text` | `#0F172A` |
| `--ds-text-strong` | `#020617` |
| `--ds-text-muted` | `#5D6B80` |
| `--ds-text-subtle` | `#718096` |
| `--ds-primary` | `#2563EB` |
| `--ds-accent` | `#F97316` |
| `--ds-focus` | `#EA580C` |

### 3.4 Regras

- **Laranja com texto navy**, nunca com texto branco em textos pequenos. O contraste de branco sobre laranja fica abaixo de AA.
- **Azul não é cor de ação principal.** Use laranja para CTA; azul para links, progresso e foco secundário.
- **Status não depende só de cor.** Badges têm ponto + texto; erros têm texto + ícone.
- **Contraste mínimo AA.** Texto pequeno: 4,5:1. Texto grande e ícones: 3:1.

---

## 4. Tipografia

| Família | Uso |
|---|---|
| **Lexend** | Interface, títulos, botões, dados |
| **Georgia** | Citações, trechos editoriais, manifesto |

### Escala

| Token | Tamanho | Uso |
|---|---|---|
| `--ds-text-xs` | 11 px | Legendas, badges, hints |
| `--ds-text-sm` | 13 px | Corpo de UI, botões, labels |
| `--ds-text-base` | 15 px | Corpo principal |
| `--ds-text-md` | 16 px | Leads |
| `--ds-text-lg` | 18 px | Subtítulos |
| `--ds-text-xl` | 22 px | Títulos de card |
| `--ds-text-2xl` | 28 px | Títulos de seção compactos |
| `--ds-text-3xl` | 36 px | Títulos de seção |
| `--ds-text-4xl` | 48 px | Títulos de página |
| `--ds-text-display` | `clamp(44px, 5vw, 72px)` | Hero |

Line heights: `--ds-leading-tight` 1.02, `--ds-leading-snug` 1.2, `--ds-leading-normal` 1.55, `--ds-leading-relaxed` 1.75.

Pesos: `400` regular, `500` medium, `600` semibold, `700` bold. Tracking: `-0.045em` em displays, `0` no corpo, `0.06em` em labels.

### Regras

- Linhas de leitura com **menos de 80 caracteres**.
- Corpo de texto confortável: 15–17 px, line-height 1,6–1,8.
- Não usar all caps em labels; Sentence case é o padrão.
- O itálico é reservado para citações e ênfase editorial, não para palavras soltas em títulos.
- Em telas escuras, prefira `--ds-text-muted` a branco puro para textos longos.

---

## 5. Espaçamento

Base **4 px**. Use os tokens; não invente valores intermediários.

| Token | Valor |
|---|---|
| `--ds-space-1` | 4 px |
| `--ds-space-2` | 8 px |
| `--ds-space-3` | 12 px |
| `--ds-space-4` | 16 px |
| `--ds-space-5` | 20 px |
| `--ds-space-6` | 24 px |
| `--ds-space-8` | 32 px |
| `--ds-space-10` | 40 px |
| `--ds-space-12` | 48 px |
| `--ds-space-16` | 64 px |
| `--ds-space-20` | 80 px |
| `--ds-space-24` | 96 px |
| `--ds-space-32` | 128 px |

Ritmo padrão de seção: **72–120 px** no desktop, **56–64 px** no mobile. Entre título e texto: 12–16 px. Entre texto e CTA: 24–32 px.

---

## 6. Raio e sombra

### Raios

| Token | Valor | Uso |
|---|---|---|
| `--ds-radius-xs` | 4 px | Badges, chips |
| `--ds-radius-sm` | 6 px | Botões, inputs compactos |
| `--ds-radius-md` | 8 px | Inputs, cards compactos |
| `--ds-radius-lg` | 12 px | Cards, painéis |
| `--ds-radius-xl` | 18 px | Cards grandes, hero |
| `--ds-radius-2xl` | 24 px | Superfícies de destaque |
| `--ds-radius-pill` | 999 px | Avatares, dots, pills |

### Sombras

| Token | Uso |
|---|---|
| `--ds-shadow-xs` | Controles discretos |
| `--ds-shadow-sm` | Cards em repouso |
| `--ds-shadow-md` | Cards elevados, dropdowns |
| `--ds-shadow-lg` | Modais e hero |
| `--ds-shadow-glow-blue` | Destaque azul |
| `--ds-shadow-glow-orange` | CTA e foco |

Regra: **não empilhe sombra com borda forte.** Se o card tem borda, use sombra leve ou nenhuma.

---

## 7. Movimento

| Token | Valor |
|---|---|
| `--ds-duration-fast` | 120 ms |
| `--ds-duration` | 180 ms |
| `--ds-duration-slow` | 320 ms |
| `--ds-ease-standard` | `cubic-bezier(.2,.7,.2,1)` |
| `--ds-ease-out` | `cubic-bezier(.2,.8,.2,1)` |

- Use movimento para **explicar mudança**: abrir, confirmar, revelar progresso.
- Não anime seções inteiras na entrada; uma sequência orquestrada por página basta.
- Respeite `prefers-reduced-motion`; a home já desliga o desenho da cadeira nesse modo.
- Hover é feedback, não espetáculo: 120–180 ms.

---

## 8. Componentes

### 8.1 Botões

Classes: `.ds-button` + variante + tamanho.

| Variante | Uso |
|---|---|
| `--primary` | Ação principal (laranja com texto navy) |
| `--secondary` | Ação alternativa com borda |
| `--ghost` | Ação terciária, sem fundo |
| `--danger` | Exclusão e ações irreversíveis |

Tamanhos: `--sm` (36 px), padrão (44 px), `--lg` (50 px).

```html
<button class="ds-button ds-button--primary">Ver preparatórios</button>
<button class="ds-button ds-button--secondary">Como funciona</button>
```

Regras:
- Um CTA primário por bloco.
- Texto do botão descreve a ação: “Ver preparatórios”, não “Clique aqui”.
- Nunca use laranja com texto branco em botões pequenos.

### 8.2 Badges

Classes: `.ds-badge` + `--accent`, `--success`, `--warning`, `--neutral`.

- Usados para status: “Edital aberto”, “Autorizado”, “Aprovado”.
- O ponto antes do texto é parte do componente.
- Status não é decoração: se não muda a decisão do aluno, não use badge.

### 8.3 Campos

Classes: `.ds-field`, `.ds-label`, `.ds-input`, `.ds-hint`, `.ds-error`.

- Inputs com 44 px de altura.
- Label sempre visível; placeholder não substitui label.
- Erro com texto e `aria-invalid`; não dependa só da cor.
- Foco com borda laranja e anel suave.

### 8.4 Cards

Classes: `.ds-card`, `.ds-card--raised`.

- Card padrão: borda `--ds-border`, fundo `--ds-surface`, raio `--ds-radius-lg`, padding 24 px.
- Card elevado: fundo `--ds-surface-raised` + `--ds-shadow-md`.
- Evite cards idênticos em sequência; varie hierarquia (destaque + compactos).

### 8.5 Acordeão

Classes: `.ds-accordion` em `<details>`.

- `<summary>` sempre com pergunta clara.
- Ícone `+` gira para `×` quando aberto.
- Resposta curta e direta; links para páginas completas quando necessário.

### 8.6 Cabeçalho de seção

Padrão: `.ds-kicker` + `.ds-h2`/`.ds-h1` + `.ds-body`.

- Kicker com ponto laranja, sentence case.
- Título com tracking negativo.
- Lead com no máximo 70–80 caracteres por linha.

---

## 9. Padrões

### Hero

- Headline em duas linhas, com a cadeira como imagem principal.
- CTA primário + secundário; nota de confiança abaixo.
- Fundo escuro com grid sutil e glow azul.
- Um único momento de movimento: o desenho da cadeira.

### Card de preparatório

- Status + banca no topo.
- Categoria, título e cargo.
- Remuneração e métricas (vídeo, PDFs, simulados).
- Preço e CTA no rodapé.
- O card em destaque pode ser escuro; os compactos, claros.

### Timeline

- Só use números quando a ordem importa.
- Linha horizontal no desktop; vertical no mobile.
- O último passo é a cadeira (destino), não “04”.

### Citação

- Georgia itálico, 28–46 px, line-height 1,2.
- Use para manifesto e histórias; não para textos longos.

### CTA final

- Fundo navy, cadeira pequena, tagline + título + botão.
- Repetir o ponto laranja e a promessa principal.

---

## 10. Acessibilidade

- [ ] Contraste AA em texto, ícones e controles.
- [ ] Foco visível em links, botões, inputs e `summary`.
- [ ] Alvos de toque de 44 px para ações primárias.
- [ ] Texto de erro com instrução de correção.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Hierarquia de headings correta (`h1` único por página).
- [ ] Imagens decorativas com `alt=""`; logos com `alt` descritivo.
- [ ] Formulários com label associado e `aria-invalid` quando necessário.
- [ ] Não usar apenas cor para indicar status.
- [ ] Testar navegação por teclado no checkout e no player.

---

## 11. Implementação

### Arquivos

| Arquivo | Papel |
|---|---|
| `app/design-system.css` | Tokens, ponte shadcn/legado e classes `.ds-*` |
| `app/globals.css` | CSS legado do protótipo e base do Tailwind/shadcn |
| `app/(public)/home.module.css` | Estilos específicos da homepage |
| `app/(public)/design-system/` | Vitrine visual do sistema |
| `docs/design-system.md` | Esta documentação |
| `lib/brand.ts` | Valores concretos para e-mail, OG e exports |

### Ordem de importação

```tsx
import './globals.css'
import './design-system.css'
```

O `design-system.css` precisa vir depois para sobrescrever os tokens do shadcn e fazer a ponte do protótipo.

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
  border-radius: var(--ds-radius-lg);
  padding: var(--ds-space-6);
}
```

### Tailwind

Os utilitários do shadcn (`bg-primary`, `text-foreground`, `border-border`, `ring-ring`) continuam funcionando porque o `@theme inline` em `globals.css` aponta para os tokens. Para novos componentes, prefira tokens `--ds-*` ou classes `.ds-*`; use Tailwind para layout, não para cores soltas.

### Marca e tokens

`lib/brand.ts` guarda valores concretos (hex) usados em e-mail, OG image e exports. `app/design-system.css` guarda os tokens da UI. Ao mudar a paleta, atualize os dois e rode a vitrine `/design-system` para conferir.

---

## 12. Migração

O app real tem três blocos de UI:

| Bloco | Estado | Próximo passo |
|---|---|---|
| Homepage, catálogo público, páginas placeholder e vitrine | Usa `--ds-*` e `.ds-*` | Manter |
| Auth, checkout, área do aluno e admin | CSS modules próprios, ainda com valores fixos | Migrar por bloco |
| Protótipo antigo em `globals.css` | Legado; bridge `.app-shell` | Remover quando não houver mais telas usando |

Os CTAs laranja de auth, checkout, aluno e catálogo já foram ajustados para **texto navy**, porque branco sobre laranja não passa em AA para textos pequenos.

Ordem recomendada:

1. **Auth**: formulários, labels, foco e botão principal.
2. **Checkout e pedido**: inputs, resumo, status e links.
3. **Shell do aluno**: sidebar, topbar e cards de pacote.
4. **Player e currículo**: progresso, abas e estados.
5. **Admin**: tabelas, formulários e ações destrutivas.
6. **Protótipo antigo**: remover as regras de `globals.css` que não forem mais usadas.

Não faça uma reescrita total do `globals.css` de uma vez. O arquivo é minificado e cheio de exceções; a migração deve ser incremental e com screenshots de antes/depois. A vitrine em `/design-system` é a referência visual para comparar.

---

## 13. Definition of done

Antes de considerar uma tela pronta:

- [ ] Usa tokens `--ds-*`; nenhuma cor solta nova.
- [ ] Componentes usam `.ds-*` quando existirem.
- [ ] Funciona em 360 px, 768 px e 1440 px.
- [ ] Foco visível e navegação por teclado.
- [ ] Contraste AA validado.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Loading, vazio e erro têm texto claro.
- [ ] Screenshot desktop e mobile revisado.
- [ ] Textos em português, sentence case e voz da marca.
- [ ] Nenhum “lorem ipsum” ou placeholder esquecido.
