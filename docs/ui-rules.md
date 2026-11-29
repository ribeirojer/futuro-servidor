# UI Development Rules — Futuro Servidor

> **Versão:** 1.0 · 29/11/2026
> **Base:** [`docs/design-system.md`](design-system.md) · [`docs/patterns.md`](patterns.md)
> **Implementação:** `app/design-system.css` · `components/patterns/`

Estas regras existem para que pessoas e agentes implementem telas dentro do sistema, sem inventar uma linguagem visual paralela. Em caso de conflito, o contrato documentado vence o gosto local.

---

## 1. Antes de implementar

1. Verifique se existe um **pattern** que resolve o problema em `components/patterns`.
2. Se não existir, componha com os componentes e tokens existentes.
3. Se a composição não resolver, implemente localmente.
4. Se a solução local se repetir, proponha a promoção ao design system.
5. Não crie token, variante global ou componente novo em silêncio.

**Regra:** uma tela nova não é justificativa para uma linguagem visual nova.

---

## 2. Design system

- Use tokens `--ds-*` definidos em `app/design-system.css`.
- Nunca invente cor de marca, gradiente ou sombra fora dos tokens.
- Não use hex/rgb direto para cor de interface; exceções só em arte ou dado externo documentado.
- Não crie tokens sem necessidade repetida e justificativa.
- Prefira componentes e classes `.ds-*` existentes.
- Não redefina `--ds-*` dentro de CSS Module para “ajustar” uma tela.

### CSS Modules

Permitido:

- Layout e estrutura específicos da página.
- Composição de componentes do design system.
- Valores únicos que não justificam token (dimensões de uma arte, por exemplo).

Evitar:

- Recriar botão, input, badge, alerta ou card.
- Criar raio, espaçamento ou cor próprios para um componente semelhante.
- Copiar estilos de uma página para outra.
- Criar variante global sem atualizar a documentação.
- Card dentro de card para compensar falta de hierarquia.

---

## 3. Componentes

- Não recrie `Button`, `Input`, `Badge`, `Alert`, `Dialog` ou `Card`.
- Use as variantes oficiais; não crie `--orange`, `--blue`, `--special` ou equivalentes.
- Respeite todos os estados: default, hover, focus-visible, active, disabled, loading e erro quando aplicável.
- Um botão primário por contexto de ação, não necessariamente por tela.
- `destructive` só para ação realmente destrutiva.
- Link continua link; não vire botão só porque o visual é de botão.
- Loading impede submissão duplicada.
- Icon-only exige nome acessível e tooltip quando necessário.
- Label de formulário é sempre visível; placeholder não substitui label.

### Patterns

- `PageHeader`: uma vez por página, uma ação principal.
- `SectionHeader`: bloco interno; ação de leitura, não CTA de venda.
- `CourseCard`: use `featured`, `default` ou `compact`; não invente uma quarta densidade.
- `EmptyState` / `ErrorState`: toda tela assíncrona precisa dos dois, com ação compatível.
- `RefreshingState`: atualização preserva o conteúdo; skeleton é para o primeiro carregamento.
- `FormLayout`: uma coluna é o padrão; duas só para campos relacionados.
- `ConfirmDialog`: só para consequência relevante; não para ação trivial e reversível.
- `LessonLayout`: o layout não decide comportamento de player, bloqueio ou progresso.

---

## 4. Layout

- Use a escala de spacing do design system.
- Não crie espaçamento arbitrário para “fazer caber”.
- Prefira hierarquia de superfície a borda; borda é exceção, não default.
- Evite card dentro de card.
- Não use borda para separar tudo.
- Uma ação principal por contexto; secundárias subordinadas.
- Texto corrido com largura de leitura controlada (cerca de 60–70ch).
- Mobile não é desktop encolhido: empilhe, reorganize e preserve prioridade.

---

## 5. Acessibilidade

- Toda interação deve funcionar por teclado.
- `focus-visible` nunca é removido sem substituto visível.
- Modal prende o foco; Escape fecha overlays.
- Não dependa somente de cor para status, erro ou seleção.
- Contraste mínimo AA.
- Texto redimensionável até 200% sem perda de conteúdo.
- Respeite `prefers-reduced-motion`.
- Loading, empty e error precisam ser anunciados quando mudam.
- Ícone decorativo usa `aria-hidden`; ícone com ação tem nome acessível.

---

## 6. Antes de concluir

- [ ] Verifiquei tema claro e escuro.
- [ ] Verifiquei loading, empty, refresh e error.
- [ ] Verifiquei mobile em 360 px, tablet em 768 px e desktop em 1440 px.
- [ ] Testei teclado, foco e Escape.
- [ ] Não criei token, variante ou componente fora do sistema.
- [ ] Reusei patterns e componentes existentes.
- [ ] Atualizei a vitrine e a documentação se o contrato mudou.
- [ ] Rodei lint, typecheck e build.
- [ ] Revisei screenshot antes/depois quando a mudança é visual.

---

## 7. Quando sair do design system

1. Documente a lacuna.
2. Implemente a menor solução local possível.
3. Não promova para global no mesmo commit sem contrato.
4. Se repetir, proponha pattern/componente com estados, acessibilidade e responsividade.
5. Atualize `docs/design-system.md` ou `docs/patterns.md` junto com a promoção.

**Exceção aceita:** uma tela específica pode ter layout próprio. Ela não pode ter uma linguagem visual própria.
