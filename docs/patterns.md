# Patterns de Produto — Futuro Servidor

> **Versão:** 1.0 · 29/11/2026
> **Implementação:** `components/patterns/`
> **Vitrine:** [`/design-system/patterns`](https://trilha-bice.vercel.app/design-system/patterns)
> **Design system:** [`docs/design-system.md`](design-system.md)

Padrões são decisões recorrentes de produto. Componentes são peças; patterns são a composição que resolve um problema real sem reinventar a interface em cada tela.

---

## 1. Biblioteca

| Pattern | Componente | Arquivo | Quando usar |
|---|---|---|---|
| Page header | `PageHeader` | `components/patterns/page-header.tsx` | Topo de uma página, uma vez |
| Section header | `SectionHeader` | `components/patterns/section-header.tsx` | Blocos internos de uma página longa |
| Course card | `CourseCard` | `components/patterns/course-card.tsx` | Catálogo, pacotes, destaques |
| Empty state | `EmptyState` | `components/patterns/state-panel.tsx` | Busca sem resultado, lista vazia |
| Error state | `ErrorState` | `components/patterns/state-panel.tsx` | Falha de carregamento ou ação |
| Skeleton | `CourseCardSkeleton` | `components/patterns/loading-state.tsx` | Carregamento de cards |
| Form layout | `FormLayout` + `FormField` | `components/patterns/form-layout.tsx` | Formulários de perfil, checkout, admin |
| Confirmação | `ConfirmDialog` | `components/patterns/confirm-dialog.tsx` | Ação destrutiva ou irreversível |
| Lesson layout | `LessonLayout` | `components/patterns/lesson-layout.tsx` | Aula, player, materiais e currículo |

Todos são exportados por `components/patterns/index.ts`.

---

## 2. Contratos

### 2.1 PageHeader

- Um `h1` por página; use `titleAs="h2"` apenas em previews ou subpáginas.
- Kicker opcional; descrição em uma ou duas linhas.
- Uma ação primária; secundárias à esquerda.
- No mobile, empilha e as ações ocupam a largura.

### 2.2 SectionHeader

- `h2` por seção; `h3` em subseções (`level={3}`).
- Ação opcional, de leitura; não é CTA de venda.
- Lead curta; o conteúdo faz o resto.

### 2.3 CourseCard

Variantes: `featured`, `default`, `compact`.

- `featured`: um destaque por seção; inclui lista do que está incluso.
- `default`: grade principal.
- `compact`: comparação lado a lado.
- Status, banca, cargo, remuneração, métricas, preço e CTA são obrigatórios.
- Um CTA por card; label descreve a ação.
- Preço sempre com “à vista no Pix” e parcelamento.
- `footerAction` permite um botão customizado; sem ele, o card usa `href`.

### 2.4 EmptyState / ErrorState

- **Empty** não é erro: explica o que falta e oferece uma ação de recuperação.
- **Error** diz o que aconteceu e como tentar de novo; use `ErrorState`, com `role="alert"`.
- Nunca dependa só de cor; título, texto e ícone.
- A ação deve ser específica: “Limpar filtros”, “Tentar novamente”, “Falar com suporte”.

### 2.5 CourseCardSkeleton

- Usa `.ds-skeleton` e mantém a altura aproximada do card real.
- Texto acessível via `role="status"` + `.ds-sr-only`.
- Respeita `prefers-reduced-motion`.
- Não use skeleton para substituir erro; são estados diferentes.

### 2.6 FormLayout / FormField

- Duas colunas no desktop; uma no mobile.
- Label sempre visível; placeholder não substitui label.
- Hint para contexto; erro com instrução de correção.
- Ação primária no fim; cancelar como ghost.
- Erro usa `aria-invalid` e texto, não apenas borda vermelha.

### 2.7 ConfirmDialog

- Use para exclusão, revogação, cancelamento e perda de dados.
- Título específico: “Excluir este curso?”, não “Tem certeza?”.
- Descrição com consequência e reversibilidade.
- Botão destrutivo + cancelar; o foco começa em uma ação segura.
- `tone="danger"` para ações irreversíveis.

### 2.8 LessonLayout

- Player em destaque (16:9); currículo ao lado no desktop.
- No mobile, currículo vira bloco abaixo do player.
- Progresso visível e com valor textual.
- Materiais abaixo do player, com hierarquia clara.
- Tabs seguem o padrão de tabs; comportamento de teclado quando interativas.

---

## 3. Exemplo

```tsx
import {
  PageHeader,
  CourseCard,
  EmptyState,
} from '@/components/patterns'

<PageHeader
  kicker="Área do aluno"
  title="Sala de estudos"
  description="Retome de onde parou."
  actions={<Link className="ds-button ds-button--primary" href="/app">Continuar aula</Link>}
/>

<CourseCard course={course} variant="featured" />

<EmptyState
  title="Nenhum preparatório encontrado"
  description="Tente outra busca ou remova alguns filtros."
  action={<button className="ds-button ds-button--secondary ds-button--sm">Limpar filtros</button>}
/>
```

---

## 4. Regras de uso

1. **Use o pattern antes de criar uma composição nova.** Se ele não resolver, documente a lacuna.
2. **Um pattern novo precisa de contrato, estados e responsividade.**
3. **Não copie o markup da vitrine.** Importe de `components/patterns`.
4. **Não crie variante de card para uma página.** Use `featured`, `default` ou `compact`.
5. **Empty, loading e error são obrigatórios em toda tela assíncrona.**
6. **Valide em 360, 768 e 1440 px; teclado, foco, contraste e reduced motion.**
7. **Atualize a vitrine e este documento junto com o componente.**

---

## 5. Migração

Ordem recomendada:

1. Catálogo: empty state, page header, course cards.
2. Auth: form layout, inputs, erros.
3. Checkout: form layout, confirmação, resumo.
4. Área do aluno: page header, course card, lesson layout.
5. Admin: form layout, confirmação, estados.

O catálogo já usa `SectionHeader` e `EmptyState`; os demais blocos migram por tela, com screenshot antes/depois.

---

## 6. Definition of done

- [ ] Importa de `components/patterns` quando o pattern existe.
- [ ] Usa tokens `--ds-*`; sem cores soltas.
- [ ] Estados de default, hover/focus, disabled e erro quando aplicável.
- [ ] Empty, loading e error tratados.
- [ ] Responsivo em 360, 768 e 1440 px.
- [ ] Teclado, foco e contraste validados.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Vitrine e documentação atualizadas.
