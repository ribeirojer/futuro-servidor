# Plano de entrega — Simulados

> **Status:** plano salvo em 29/11/2026 · decisões iniciais aprovadas · implementação não iniciada
> **Pendência registrada:** nenhuma rota de simulado existe e as menções públicas foram removidas em 29/11/2026. O catálogo não anuncia mais a entrega; `mock_count` foi zerado e os itens de simulado saíram dos inclusos. A retomada depende da especificação oficial do SEE-SP e da produção das questões.
> **Base:** schema atual, catálogo, entitlements, admin de conteúdo e design system
> **Objetivo:** transformar o `mock_count` do catálogo em uma entrega real, sem prometer mais do que existe

### Decisões aprovadas

- **Simulado = prova completa**, no formato da prova oficial.
- **Piloto = SEE-SP.**
- **Questões originais**, sem cópia de provas anteriores.
- **Catálogo ajustado** para a quantidade real de simulados publicados.
- Nesta etapa, **apenas o plano**: nenhum código de simulado será criado.

---

## 1. O problema

Até 29/11/2026, o catálogo anunciava entre 10 e 18 simulados por preparatório (`products.mock_count`) e o texto de inclusos falava em “simulados e revisão pós-edital”. Nessa data, as menções públicas foram removidas do catálogo, da homepage, das páginas de concurso, do checkout, da FAQ, dos termos e da privacidade. O `mock_count` foi zerado e os itens de simulado saíram dos inclusos. O produto ainda não tem:

- tabela de questões, alternativas ou gabaritos;
- página de simulado na área do aluno;
- motor de tentativa, cronômetro ou correção;
- admin para cadastrar e publicar simulados;
- histórico de tentativas ou desempenho.

A quantidade anunciada não correspondia a nenhuma entrega disponível. **O primeiro problema era de verdade comercial, não de código.** A retomada precisa manter alinhado o que é prometido com o que está publicado.

### Modelos possíveis

| Modelo | Esforço inicial | Valor para o aluno | Recomendação |
|---|---|---|---|
| PDF para download | 1–2 semanas | Baixo; não corrige nem mede desempenho | Não como entrega final |
| Simulado online com correção | 4–6 semanas | Alto; treino, tempo e feedback | **Recomendado** |
| Banco de questões completo | 8–12 semanas | Muito alto; exige operação de conteúdo maior | Fase 2 |

**Recomendação:** simulado online, vinculado ao produto, com múltipla escolha e, quando a banca exigir, certo/errado; correção no servidor, revisão comentada e histórico. PDF pode existir como material complementar, mas não deve ser a única entrega.

---

## 2. Escopo recomendado da v1

### Entra

- Simulado vinculado a um **produto**, coberto pelo entitlement ativo.
- Questões de **múltipla escolha** (A–E) e, quando a banca exigir, **certo/errado**, com uma única resposta correta.
- Pontuação simples: acerto vale os pontos da questão; erro e branco valem zero.
- Duração configurável por simulado; tentativa com cronômetro e retomada.
- Salvamento automático das respostas e retomada em outro dispositivo.
- Múltiplas tentativas, com histórico por simulado.
- Resultado imediato após o envio: nota, acertos, erros, brancos, tempo e revisão com explicação.
- Admin para criar, editar, ordenar, importar, pré-visualizar e publicar simulados.
- Catálogo e página do concurso mostrando a quantidade real de simulados publicados.

### Não entra na v1

- Questões discursivas.
- Múltiplas respostas corretas na mesma questão.
- Pontuação negativa e regras específicas de outras bancas.
- Ranking público, premiação ou comparação entre alunos.
- Simulado adaptativo ou recomendação automática de questões.
- Certificado de conclusão.
- Download offline.
- Geração automática de questões por IA sem revisão humana.
- Banco de questões navegável pelo aluno (o schema já nasce preparado).

### Definição de “simulado”

**Decisão aprovada:** simulado é **prova completa**. No piloto SEE-SP, o número de questões, a duração, as disciplinas e o formato seguem a prova oficial da banca e do edital. A especificação exata deve ser registrada antes da produção do conteúdo.

- **Questões originais**, sem cópia de provas anteriores.
- Publicar 1 e anunciar 1. O catálogo será ajustado para o número real de simulados publicados.
- Se a banca usar um formato diferente de múltipla escolha, a especificação do piloto prevalece sobre o escopo genérico da v1.

Se a meta continuar sendo 12–18 simulados por produto, o gargalo será conteúdo: uma prova completa com N questões exige N questões por simulado, com alternativas, gabarito e explicação. Em 6 produtos, isso chega a milhares de questões. Exige um calendário editorial próprio, não apenas uma sprint de desenvolvimento.

---

## 3. Experiência do aluno

### Rotas

| Rota | Papel |
|---|---|
| `/app/simulados` | Lista os simulados disponíveis nos pacotes ativos |
| `/app/simulados/[mockId]` | Instruções, duração, histórico e início/retomada |
| `/app/simulados/[mockId]/tentativa/[attemptId]` | Execução da tentativa |
| `/app/simulados/[mockId]/resultado/[attemptId]` | Resultado e revisão comentada |

Adicionar **Simulados** à navegação do `StudentShell`. No mobile, a navegação já rola horizontalmente; quatro itens cabem sem redesenho.

### Fluxo

1. O aluno vê os simulados dos produtos com entitlement ativo, agrupados por preparatório.
2. O card mostra título, número de questões, duração, status e último resultado.
3. Ao abrir, lê as instruções e inicia ou retoma uma tentativa em andamento.
4. O servidor cria a tentativa, calcula `expires_at` e devolve apenas enunciados e alternativas, nunca o gabarito.
5. O aluno responde; cada mudança é salva com debounce e indicador “Salvando…/Salvo”.
6. Ao finalizar, um `ConfirmDialog` informa quantas questões estão em branco.
7. O servidor corrige, grava o resultado e redireciona para a revisão.
8. A revisão mostra resposta marcada, resposta correta e explicação; o histórico permite refazer.

### Estados obrigatórios

- **Lista vazia:** nenhum simulado publicado nos pacotes ativos; CTA para o catálogo.
- **Sem acesso:** produto sem entitlement; CTA para checkout, sem revelar conteúdo.
- **Carregando:** skeleton na lista e no detalhe.
- **Erro:** mensagem recuperável com “Tentar novamente”; erro de tentativa não perde respostas já salvas.
- **Em andamento:** retomar com tempo restante calculado no servidor.
- **Expirada:** finalizar automaticamente com as respostas salvas e explicar o ocorrido.
- **Enviada:** resultado disponível; nova tentativa permitida.
- **Arquivada:** não aparece para novas tentativas, mas resultados antigos continuam acessíveis.

### Cronômetro e autosave

- O horário oficial é o do servidor (`started_at`, `expires_at`), não o relógio do navegador.
- O cliente exibe o tempo restante; ao chegar a zero, envia automaticamente.
- Se o aluno fechar a aba e voltar, a tentativa continua com o tempo restante.
- Autosave por questão, com debounce de 300–500 ms; falha mantém a seleção local e mostra “Não foi possível salvar” com nova tentativa.
- Não usar `aria-live` a cada segundo. Anunciar apenas marcos (5 minutos, 1 minuto e envio).
- Respeitar `prefers-reduced-motion`; o cronômetro não deve piscar.

### Corrida e acessibilidade

- Cada questão usa `fieldset` + `legend` e inputs `radio` nativos.
- Alternativas com foco visível, área de toque adequada e texto que quebra sem overflow.
- Navegação por teclado entre alternativas, anterior/próxima e finalizar.
- Grade de questões no desktop; no mobile, um seletor/drawer acessível ou uma faixa horizontal.
- Marcar para revisar é opcional na v1; se entrar, precisa sobreviver ao recarregamento.
- Não depender só de cor para “respondida”, “em branco” ou “correta”.

### Resultado

- Nota, aproveitamento, tempo, acertos, erros e brancos.
- Desempenho por disciplina, quando a questão tiver disciplina.
- Revisão com filtros “todas”, “erradas” e “em branco”.
- Explicação da resposta correta.
- CTA para refazer e para voltar à lista.
- Nunca expor o gabarito antes do envio, nem no HTML, nem em JSON, nem em chamadas de rede.

---

## 4. Admin

### Rotas

| Rota | Papel |
|---|---|
| `/admin/simulados` | Lista por produto, status, questões e tentativas |
| `/admin/simulados/[mockId]` | Metadados, questões, ordem, preview e publicação |
| `/admin/simulados/[mockId]/importar` | Importação CSV com validação e dry-run |

Adicionar **Simulados** ao `AdminShell`. O badge pode mostrar rascunhos ou simulados sem questão.

### Editor

- Produto, título, slug, descrição, instruções e duração.
- Tipos de questão: múltipla escolha e certo/errado.
- Disciplina, dificuldade, banca, ano, fonte e explicação.
- Enunciado em texto simples; uma imagem opcional por questão na v1.1.
- Alternativas com letra, texto e marcação de correta.
- Reordenação por posição.
- Pré-visualização do simulado como aluno.
- Publicação bloqueada se houver questão sem exatamente uma correta, simulado sem questão ou duração inválida.
- Aviso ao editar simulado já publicado: alterações valem para novas tentativas; tentativas antigas usam o snapshot.

### Importação CSV

Formato sugerido:

```text
external_id,subject,type,statement,option_a,option_b,option_c,option_d,option_e,correct_option,explanation,difficulty,board,year,source
```

- `type`: `multiple_choice` ou `true_false`.
- `correct_option`: `A`–`E`, `C` ou `E` para certo/errado.
- Validação antes de gravar; relatório de linhas aceitas, ignoradas e erros.
- Idempotência por `external_id` para permitir reimportação.
- Nunca importar sem revisão humana do gabarito.

---

## 5. Modelo de dados

### Tabelas principais

```text
subjects                 disciplinas reutilizáveis (slug, nome)
questions                enunciado, tipo, disciplina, dificuldade, fonte, explicação
question_options         alternativas, ordem, correta
mock_exams               simulado por produto, duração, status, publicação
mock_exam_questions      vínculo simulado ↔ questão, ordem, pontos
mock_attempts            tentativa por aluno, status, notas, tempos
mock_attempt_payloads    snapshot do conteúdo e gabarito (somente servidor)
mock_attempt_answers     resposta escolhida, revisão, correção por questão
```

### Campos importantes

- `mock_exams`: `product_id`, `slug`, `title`, `description`, `instructions`, `duration_minutes`, `status`, `published_at`.
- `questions`: `subject_id`, `type`, `statement`, `explanation`, `difficulty`, `board`, `year`, `source`, `image_path`, `is_active`.
- `question_options`: `question_id`, `label`, `text`, `is_correct`, `order_index`.
- `mock_exam_questions`: `mock_exam_id`, `question_id`, `order_index`, `points`.
- `mock_attempts`: `mock_exam_id`, `user_id`, `status`, `started_at`, `expires_at`, `submitted_at`, `score`, `max_score`, `correct_count`, `wrong_count`, `blank_count`, `duration_seconds`.
- `mock_attempt_answers`: `attempt_id`, `question_id`, `selected_option_id`, `is_correct`, `points_earned`, `flagged`, `answered_at`.

### Snapshot da tentativa

Ao iniciar, o servidor copia para `mock_attempt_payloads`:

- conteúdo sanitizado (enunciados e alternativas, sem gabarito);
- gabarito, explicações e pontuação.

A tabela de payload não tem política de leitura para alunos; é acessada apenas no servidor. Isso protege o gabarito e garante que editar uma questão depois não mude o resultado de uma tentativa antiga.

### Integridade

- Exatamente uma alternativa correta por questão, validada no admin e por trigger/constraint.
- `mock_exam_questions` não permite a mesma questão duas vezes no mesmo simulado.
- `mock_attempts` pertence a um único usuário e a um único simulado.
- Respostas só podem ser salvas enquanto a tentativa está `in_progress`.
- Submissão idempotente: enviar duas vezes não duplica nota nem tentativa.
- Exclusão de questão usada em tentativa é restringida; prefira desativar.

### RLS e segurança

- `has_entitlement_for_mock(mock_id)`: verifica produto ativo, simulado publicado e entitlement vigente.
- Aluno lê metadados de simulados publicados dos produtos que possui; não lê questões, alternativas ou gabarito diretamente.
- `mock_attempts`: aluno lê apenas as próprias tentativas; escrita via server action com verificação de propriedade.
- `mock_attempt_payloads`: apenas service role/servidor; nenhuma policy para aluno.
- `mock_attempt_answers`: leitura de revisão apenas depois de submetida; durante a prova, o cliente recebe só a seleção local.
- Admin lê e gerencia tudo.
- Toda página e action verifica sessão, entitlement, propriedade e status da tentativa. Não confiar no `mockId` ou `attemptId` da URL.

### Catálogo

- Sincronizar `products.mock_count` com a quantidade de simulados publicados por produto, por trigger ou view.
- Página pública do concurso passa a listar os simulados publicados (título, questões, duração), sem expor questões.
- Enquanto não houver simulado publicado, o catálogo não deve anunciar quantidade.

---

## 6. Conteúdo e operação

### Piloto

O produto piloto é o **SEE-SP**. O simulado só pode ser vinculado quando o produto existir no catálogo, com página pública, preço, entitlement e acesso funcionando.

1. Registrar a especificação da prova SEE-SP: banca, número de questões, duração, disciplinas, formato e critérios de correção.
2. Produzir a **prova completa** com questões originais, gabarito e explicação.
3. Revisão dupla: uma pessoa responde sem gabarito; outra confere fundamento, alternativa ambígua e atualização legal.
4. Publicar 1 simulado e liberar para 10–20 alunos beta.
5. Medir conclusão, nota média, tempo, abandono, erros de interface e tickets de suporte.
6. Só depois ampliar a quantidade de simulados ou para outros produtos.

### Regras de conteúdo

- **Questões originais**, decisão aprovada. Não copiar provas anteriores nem bancos comerciais.
- Usar o formato, a banca e o edital apenas como referência de estrutura.
- Toda questão precisa de explicação; “gabarito seco” não ajuda o aluno.
- Evitar questão que dependa de imagem na v1; se a prova SEE-SP exigir, uma imagem por enunciado.
- Revisar legislação e entendimento da banca na data da publicação.
- Registrar banca, edital, disciplina e dificuldade para permitir filtros e relatórios futuros.

### Volume

| Entrega | Questões | Prazo de conteúdo |
|---|---|---|
| Piloto SEE-SP | Prova completa, conforme o formato oficial | 2–4 semanas para a primeira, com revisão |
| Ampliação | N questões por prova | 1–2 semanas por prova, conforme tamanho e revisão |
| 12 provas | 12N questões | meses de operação editorial |

**Decisão aprovada:** lançar com 1 simulado real do SEE-SP e ajustar o `mock_count` para o número publicado. A quantidade aspiracional pode aparecer como “em produção”, nunca como inclusa.

### Atualizações de conteúdo

- Mudou o edital? Publicar uma nova versão do simulado ou novas questões; tentativas antigas permanecem com o snapshot.
- Arquivar um simulado antigo não apaga o histórico.
- Simulados com erro de gabarito precisam de correção e comunicação; idealmente, invalidar a questão e recalcular apenas tentativas futuras, com nota de revisão.

---

## 7. Roadmap

Estimativas com 1 desenvolvedor familiarizado com o projeto, sem contar produção de conteúdo.

A publicação do piloto depende de o produto **SEE-SP** existir no catálogo com página, preço e entitlement, e de o pacote de questões originais estar revisado.

| Fase | Entrega | Estimativa | Critério de aceite |
|---|---|---|---|
| 0. Especificação | Formato oficial do SEE-SP, duração, disciplinas, política de tentativas | 2–3 dias | Especificação aprovada; conteúdo pode correr em paralelo |
| 1. Fundação | Migração, enum, tabelas, índices, RLS, helper de entitlement, tipos | 2–3 dias | Aluno com acesso lê metadados; sem acesso não lê; gabarito inacessível |
| 2. Admin | Lista, editor, reordenação, validação, preview, CSV | 4–5 dias | Criar e publicar a prova completa SEE-SP sem tocar no banco |
| 3. Aluno | Lista, detalhe, início, runner, autosave, retomada | 5–7 dias | Concluir e retomar uma tentativa no desktop e no mobile |
| 4. Resultado | Correção, revisão, histórico, catálogo | 3–4 dias | Nota reproduzível; revisão só depois do envio |
| 5. Qualidade | E2E, RLS, acessibilidade, beta, ajustes | 3–4 dias | Fluxo completo aprovado; catálogo SEE-SP verdadeiro |

**Total de engenharia:** 19–26 dias úteis, aproximadamente **4–5 semanas em tempo integral**. Com a produção da primeira prova SEE-SP e o beta, o calendário realista é **6–8 semanas**. Se o escopo incluir imagens e testes extensos, fica no topo da faixa.

### Fase 2

- Pontuação negativa e regras específicas de outras bancas.
- Banco de questões navegável e treino por disciplina.
- Filtros por banca, ano, dificuldade e assunto.
- Estatísticas por questão e relatório para o admin.
- Simulados adaptativos, metas e planos de estudo.
- Questões com múltiplas respostas corretas.
- Exportação/impressão de caderno de questões.

---

## 8. Testes e Definition of Done

### Testes obrigatórios

- Unitários de pontuação: acerto, erro, branco, peso e tentativa expirada.
- RLS: aluno A não acessa tentativa do aluno B; sem entitlement não inicia; anônimo não lê questão.
- Segurança: resposta da API do runner não contém `is_correct` nem explicação.
- E2E: listar, iniciar, responder, recarregar, retomar, finalizar, ver resultado e refazer.
- Timer: expiração e autoenvio com respostas salvas.
- Admin: publicar bloqueado sem questão/gabarito; importação com erro não grava parcialmente.
- Acessibilidade: teclado, foco, leitor de tela, contraste e 360 px.
- Regressão: catálogo, checkout, área do aluno e avaliações continuam funcionando.

### Definition of Done

- [ ] Migração aplicada e tipos regenerados.
- [ ] RLS e helpers testados com dois usuários.
- [ ] Nenhum gabarito no cliente antes do envio.
- [ ] Autosave e retomada funcionando após reload.
- [ ] Resultado e histórico acessíveis apenas ao dono.
- [ ] Admin publica e despublica sem SQL manual.
- [ ] Catálogo e página do concurso mostram apenas simulados publicados.
- [ ] Privacidade atualizada com histórico de simulados e respostas.
- [ ] FAQ e central de ajuda atualizados.
- [ ] Lint, typecheck, build, E2E e screenshots aprovados.

---

## 9. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Conteúdo insuficiente para os números do catálogo | Alto | Publicar 1, ajustar `mock_count`, comunicar “em produção” |
| Questão ambígua ou gabarito errado | Alto | Revisão dupla, fonte, canal de correção e versionamento |
| Gabarito vaza no cliente | Alto | Snapshot no servidor, payload separado, teste de rede |
| Aluno perde respostas ao cair a conexão | Médio | Autosave + fallback local + retry visível |
| Cronômetro baseado no navegador | Médio | `expires_at` no servidor e autoenvio |
| Escopo virar banco de questões completo | Alto | Congelar v1; schema preparado, UI mínima |
| Edição de questão alterar histórico | Médio | Snapshot por tentativa |
| Mobile com 60 questões e navegação ruim | Médio | Grade/drawer acessível, teste em 360 px |
| Formato da banca SEE-SP diferente do previsto | Médio | Confirmar edital antes da migração; adaptar tipos de questão e correção |
| Direito autoral das questões | Alto | Original/licenciado, fonte registrada, revisão jurídica |

---

## 10. Decisões aprovadas e pendências

### Aprovadas

- Simulado é **prova completa**.
- O piloto é o **SEE-SP**.
- As questões serão **originais**.
- O catálogo será ajustado para a quantidade real publicada.
- Por enquanto, apenas o plano; nenhum código de simulado será implementado.

### Pendentes

1. **Especificação oficial do SEE-SP:** banca, número de questões, duração, disciplinas, formato e critérios de correção.
2. **Produto SEE-SP no catálogo:** página, preço, access days, entitlement e vínculo com o simulado.
3. **Imagens:** a prova SEE-SP exige imagem no enunciado? A v1 precisa suportar?
4. **Tentativas:** ilimitadas ou limite por período? Mostrar gabarito imediatamente?
5. **Relatórios:** o admin precisa de nota média e conclusão por simulado já na v1?

**Próximo corte:** antes da migração, fechar a especificação da prova SEE-SP e confirmar o produto no catálogo. As demais decisões podem entrar como padrão da v1 e ser ajustadas após o beta.
