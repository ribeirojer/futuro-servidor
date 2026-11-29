# Avaliações de Alunos — Futuro Servidor

> **Versão:** 1.0 · 29/11/2026
> **Coleta:** curso do aluno, após o acesso ao preparatório
> **Moderação:** [`/admin/avaliacoes`](https://trilha-bice.vercel.app/admin/avaliacoes)
> **Exibição pública:** página `/concursos/[slug]`

O sistema de avaliações foi feito para receber **relatos reais** de alunos com acesso ativo ao preparatório. Nenhum depoimento é criado pelo sistema.

---

## 1. Regras do produto

- Só avalia quem tem entitlement ativo do produto.
- Uma avaliação por aluno por produto.
- Nota de 1 a 5 estrelas + título opcional + texto de 20 a 2.000 caracteres.
- O nome exibido vem do perfil do aluno (`full_name`). Não exibimos e-mail.
- Toda avaliação nasce como **pendente**.
- Só avaliações **publicadas** aparecem no site.
- Se o aluno editar uma avaliação publicada, ela volta para moderação.
- A página pública mostra média, quantidade e cards com nome, data e texto.
- O JSON-LD `Product` recebe `aggregateRating` apenas quando há avaliações publicadas.

## 2. Estados

| Status | Onde aparece | Significado |
|---|---|---|
| `pending` | Curso do aluno e admin | Aguardando moderação |
| `published` | Curso, admin e site | Aprovada e visível |
| `rejected` | Curso e admin | Não publicada; o aluno pode ajustar e reenviar |

## 3. Fluxo do aluno

1. Aluno compra o preparatório e recebe entitlement.
2. Entra no curso em `/app/curso/[courseId]`.
3. No fim da página, preenche nota, título e avaliação.
4. O formulário envia para `submitProductReview`.
5. A avaliação fica **Em moderação**.
6. Se publicada, aparece na página pública do concurso.

## 4. Fluxo do admin

1. Acesse `/admin/avaliacoes`.
2. Veja pendentes primeiro.
3. Use **Publicar**, **Rejeitar** ou **Voltar para pendente**.
4. A ação atualiza o status e revalida a página pública do concurso.

## 5. Segurança

- Tabela `product_reviews` com RLS.
- Leitura pública apenas de `status = 'published'`.
- Aluno lê a própria avaliação.
- Inserção exige `user_id = auth.uid()` e `has_entitlement_for_product(product_id)`.
- Trigger força `pending` para qualquer escrita de aluno.
- Admin acessa todas via `is_admin()`.
- O texto é renderizado como texto React; não há HTML do usuário.
- O servidor valida nota, tamanho e identificação do produto antes do insert.

## 6. Limitações atuais

- Não há upload de foto do aluno.
- Não há resultado de aprovação verificado.
- Não há resposta oficial do professor na avaliação.
- Não há paginação pública; a página carrega até 12 avaliações publicadas.

Esses itens só entram quando houver dado real e consentimento explícito do aluno.
