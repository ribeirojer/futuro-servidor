# Patterns de Produto — Futuro Servidor

> **Versão:** 1.1 · 29/11/2026
> **Implementação:** `components/patterns/`
> **Vitrine:** [`/design-system/patterns`](https://trilha-bice.vercel.app/design-system/patterns)
> **Design system:** [`docs/design-system.md`](design-system.md)
> **Regras para agentes:** [`docs/ui-rules.md`](ui-rules.md)

Padrões são decisões recorrentes de produto. Componentes são peças; patterns são a composição que resolve um problema real sem reinventar a interface em cada tela.

A biblioteca não cresce por quantidade. Ela amadurece quando cada pattern tem contrato, estados, comportamento, acessibilidade e uma aplicação real.

---

## 1. Biblioteca

| Pattern | Componente | Arquivo | Quando usar |
|---|---|---|---|
| Page header | `PageHeader` | `components/patterns/page-header.tsx` | Topo de uma página, uma vez |
| Section header | `SectionHeader` | `components/patterns/section-header.tsx` | Blocos internos de uma página longa |
| Course card | `CourseCard` | `components/patterns/course-card.tsx` | Catálogo, pacotes, destaques |
| Empty state | `EmptyState` | `components/patterns/state-panel.tsx` | Lista vazia, busca sem resultado |
| Error state | `ErrorState` | `components/patterns/state-panel.tsx` | Falha de carregamento ou ação |
| Skeleton | `CourseCardSkeleton` | `components/patterns/loading-state.tsx` | Primeiro carregamento de cards |
| Refresh | `RefreshingState` | `components/patterns/state-panel.tsx` | Atualização sem trocar o conteúdo |
| Form layout | `FormLayout` + `FormField` | `components/patterns/form-layout.tsx` | Perfil, checkout, admin |
| Confirmação | `ConfirmDialog` | `components/patterns/confirm-dialog.tsx` | Ação com consequência relevante |
| Lesson layout | `LessonLayout` | `components/patterns/lesson-layout.tsx` | Aula, player, materiais e currículo |

Todos são exportados por `components/patterns/index.ts`.

---

## 2. Contratos

### 2.1 PageHeader

**Propósito.** Dar contexto no topo da página: onde o usuário está, o que ele vai fazer e qual é a ação principal.

**Anatomia.** Breadcrumb (opcional) · kicker (opcional) · título · descrição (opcional) · meta (opcional) · ações (opcionais).

**Regras**

- Um `h1` por página. `titleAs="h2"` só em previews, subpáginas ou composições.
- Uma ação principal por contexto. Secundárias ficam visualmente subordinadas e agrupadas.
- A ordem reflete prioridade, não o tipo do botão.
- Sem descrição, sem ação e com breadcrumb são casos válidos.
- Em páginas de detalhe, o breadcrumb carrega o contexto e evita repetir um hero.
- No mobile, empilha; as ações ocupam a largura e podem dividir a linha.

**Não use** para separar blocos dentro da mesma página. Para isso existe `SectionHeader`.

### 2.2 SectionHeader

**Propósito.** Separar um bloco dentro de uma página longa sem repetir o peso do page header.

**Anatomia.** Kicker (opcional) · título · descrição (opcional) · meta (opcional) · ação (opcional).

**Regras**

- `h2` por seção; `level={3}` em subseções.
- `action` é uma ação de leitura (“Ver todos”), não um CTA de venda.
- `meta` carrega contador, status ou filtro aplicado; não compete com o título.
- Título sozinho é válido. O componente não deve virar um conjunto de exceções.
- No mobile, o bloco à direita desce e se alinha à esquerda.

### 2.3 CourseCard

**Propósito.** Ajudar a decidir e comparar um preparatório, não reproduzir uma landing page dentro do card.

**Hierarquia obrigatória**

| Nível | Informação | Onde aparece |
|---|---|---|
| 1 — Decisão | Status, concurso, cargo | Sempre |
| 2 — Valor | Remuneração, carga, PDFs, simulados, inclusos | `default` e `featured` |
| 3 — Compra | Preço, Pix, parcelamento, CTA | Sempre |

**Variantes**

- `featured`: um destaque por seção; inclui o que está incluso. Não use vários na mesma grade.
- `default`: grade principal. Mostra métricas e remuneração, sem a lista de inclusos.
- `compact`: comparação. Mostra decisão, remuneração e compra; corta métricas, categoria e inclusos. Não é apenas um card com menos padding.

**Regras**

- Um CTA por card; o label descreve a ação.
- Preço com “à vista no Pix”; `compareAt` opcional para o valor original; parcelamento quando existir.
- `salary`, `metrics`, `installment` e `includes` são opcionais; não invente dado para preencher o layout.
- `href` leva à página do concurso; `footerAction` fica para ações específicas do contexto.
- Não empilhe todos os atributos em todos os cards. Em uma grade de três, métricas iguais competem entre si e não explicam cobertura.

**Acessibilidade.** O card é um `article` nomeado pelo título. O foco visível do CTA também destaca o card. Badge de status nunca é o único sinal: sempre há texto.

**Aplicação real.** O catálogo público usa `CourseCard` com `compareAt`, métricas e CTA para `/concursos/[slug]`. A página de detalhe é indexável, tem canonical, JSON-LD, FAQ, preparatórios relacionados e nota do fundador.

### 2.4 EmptyState

**Propósito.** Explicar por que não há conteúdo e oferecer uma saída.

**Dois contextos**

| Contexto | Pergunta | Ação |
|---|---|---|
| `initial` | O usuário ainda não criou ou iniciou nada | Criar, começar, importar |
| `search` | A busca ou os filtros não retornaram nada | Limpar filtros, mudar termo |

- `kind` documenta o contexto; o texto e a ação continuam sendo responsabilidade da tela.
- Empty não é erro.
- Título, descrição e ação devem ser específicos.
- `size="compact"` para blocos menores; o padrão é para áreas de conteúdo.

### 2.5 ErrorState

**Propósito.** Dizer o que aconteceu, o que fazer e como tentar de novo.

- Usa `role="alert"`.
- Erro recuperável: “Tentar novamente”.
- Erro não recuperável: orientar suporte ou caminho alternativo; não oferecer retry inútil.
- Nunca dependa só de cor; título, texto e ícone.
- Não use skeleton para substituir erro.

### 2.6 Loading e atualização

**Primeiro carregamento.** `CourseCardSkeleton` mantém a estrutura e evita layout shift. Texto acessível via `role="status"` + `.ds-sr-only`.

**Atualização.** `RefreshingState` mantém o conteúdo visível e anuncia só a atualização. Não substitua a tela inteira por skeleton a cada filtro.

- Respeite `prefers-reduced-motion`.
- Não use spinner indefinido como único estado.
- Se a atualização falhar, preserve o conteúdo antigo e mostre um erro recuperável.

### 2.7 FormLayout / FormField

**Propósito.** Dar ritmo, hierarquia e erro claro a formulários reais.

**Colunas**

| Tipo de formulário | Layout |
|---|---|
| Cadastro simples | 1 coluna |
| Dados pessoais extensos | 2 colunas apenas para campos relacionados |
| Checkout | Blocos progressivos |
| Filtros | Toolbar horizontal, não form layout |
| Configurações | Seções verticais |
| Admin denso | Depende dos dados; 1 coluna como base |

**Regras**

- Uma coluna é o padrão; `columns={2}` é uma decisão explícita.
- Label sempre visível; placeholder não substitui label.
- `required` marca obrigatório; `optional` marca opcional quando a maioria é obrigatória.
- Hint para contexto; erro com instrução de correção.
- Erro usa `aria-invalid` no controle e texto; não apenas borda vermelha.
- Ação primária no fim; cancelar como ghost.
- Não use `success` permanente em todo campo válido; ausência de erro já comunica.

**Acessibilidade.** O `FormField` envolve o controle em `<label>`, associando label e campo. Para erros/hints mais complexos, o consumidor deve ligar `aria-describedby` ao texto correspondente.

### 2.8 ConfirmDialog

**Propósito.** Proteger o usuário de uma consequência relevante.

**Use quando houver**

- Perda de dados.
- Exclusão.
- Revogação de acesso.
- Ação difícil de desfazer.

**Não use quando**

- A ação é reversível e trivial.
- Existe undo imediato.
- O modal só repete uma decisão já confirmada na mesma tela.

**Regras**

- Título específico: “Excluir este curso?”, não “Tem certeza?”.
- Descrição com consequência e reversibilidade.
- Botão destrutivo + cancelar; foco começa em uma ação segura.
- `onConfirm` pode ser assíncrono; enquanto pendente, os botões ficam desabilitados e o diálogo não fecha.
- Em caso de erro, o diálogo permanece aberto e `onConfirmError` recebe o erro para a tela mostrar feedback e permitir nova tentativa.

### 2.9 LessonLayout

**Propósito.** Organizar a experiência de aula: player, materiais, progresso, currículo e navegação.

**Estados da aula**

| Estado | Uso |
|---|---|
| `not-started` | Aula disponível, ainda não iniciada |
| `in-progress` | Player aberto ou progresso parcial |
| `completed` | Aula concluída |
| `locked` | Aula bloqueada por pré-requisito ou plano |
| `unavailable` | Conteúdo indisponível ou com falha |

**Regras**

- Player em destaque; o slot `player` não desenha o chrome do player — o componente real é responsável por moldura, vídeo e controles.
- Currículo ao lado no desktop; abaixo do player no mobile.
- `subtitle`, `description` e `meta` carregam módulo, duração, aula grátis e contexto sem competir com o título.
- Progresso precisa dizer o que mede: vídeo, aula, módulo, edital ou preparatório. Uma barra sem rótulo não é suficiente.
- Navegação (`navigation`) define anterior, próxima e concluir; o layout não decide comportamento.
- Materiais abaixo do player, com hierarquia clara.
- Tabs alternam conteúdo da mesma aula; não são navegação entre páginas.
- O player real deve tratar retomada, falha, próxima aula e persistência de progresso fora deste layout.

**Aplicação real.** A aula em `/app/curso/[courseId]/aula/[lessonId]` usa `LessonLayout` com player, materiais, navegação, progresso do curso e currículo. O estado da aula é sincronizado pelo player via callback.

**Limitação atual.** O layout não implementa comportamento de player, bloqueio, autoplay ou persistência. Isso pertence à página de aula e ao `LessonPlayer`.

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
  kind="search"
  title="Nenhum preparatório encontrado"
  description="Tente outra busca ou remova alguns filtros."
  action={<button className="ds-button ds-button--secondary ds-button--sm">Limpar filtros</button>}
/>
```

---

## 4. Regras de uso

1. **Use o pattern antes de criar uma composição nova.** Se ele não resolver, documente a lacuna.
2. **Um pattern novo precisa de contrato, estados, comportamento e responsividade.**
3. **Não copie o markup da vitrine.** Importe de `components/patterns`.
4. **Não crie variante de card para uma página.** Use `featured`, `default` ou `compact`.
5. **Empty, loading, refresh e error são obrigatórios em toda tela assíncrona.**
6. **Valide em 360, 768 e 1440 px; teclado, foco, contraste e reduced motion.**
7. **Atualize a vitrine e este documento junto com o componente.**
8. **Não transforme flexibilidade em abstração:** se a composição só existe em uma tela, ela ainda não é pattern.

---

## 5. Migração

Ordem recomendada, por impacto:

1. **Lesson layout:** aplicado na aula real, com estados, player, progresso e currículo.
2. **Course card e página de concurso:** revisar densidade, SEO e conversão com dados reais.
3. **Estados:** catálogo, aluno, checkout e admin.
4. **Form layout:** auth, checkout e admin.
5. **Confirmação:** exclusões e revogações no admin.

O catálogo usa `SectionHeader`, `EmptyState` e `CourseCard`, e cada card leva à página indexável do concurso. A aula usa `LessonLayout` e `LessonPlayer`; checkout e admin migram por tela, com screenshot antes/depois.

---

## 6. Definition of done

- [ ] Importa de `components/patterns` quando o pattern existe.
- [ ] Usa tokens `--ds-*`; sem cores soltas.
- [ ] Estados de default, hover/focus, disabled e erro quando aplicável.
- [ ] Empty, loading, refresh e error tratados.
- [ ] Comportamento documentado, não só aparência.
- [ ] Responsivo em 360, 768 e 1440 px.
- [ ] Teclado, foco e contraste validados.
- [ ] `prefers-reduced-motion` respeitado.
- [ ] Vitrine e documentação atualizadas.
