# Plano de entrega — Certificados

> **Status:** arquivado por decisão de produto em 30/11/2026 · não implementar por enquanto
> **Registrado em:** 29/11/2026
> **Objetivo:** manter o planejamento caso certificado volte a ser uma promessa real

## 1. Decisão atual

**Certificados não entram no lançamento do SEE-SP.** Não criar `/app/certificados`, página pública de validação, tabela, PDF ou emissão até nova decisão.

O restante deste documento fica como referência para uma retomada futura.

Hoje o certificado **não é uma promessa do produto**:

- não existe item “Certificados” na área do aluno;
- não existe página pública de validação;
- não existe tabela, PDF, código de autenticidade ou fluxo administrativo;
- nenhum texto do catálogo promete certificado.

O certificado só deve entrar se a equipe decidir que ele é uma entrega real, verificável e sustentável. Criar a página antes disso seria repetir o problema dos simulados: anunciar algo que ainda não existe.

## 2. Decisões que bloqueiam a implementação

1. **O que o certificado certifica:** curso, preparatório, trilha, conclusão de simulado ou carga horária.
2. **Critério de conclusão:** todas as aulas, percentual mínimo, avaliação, nota mínima ou presença.
3. **Validade e autenticidade:** código público, QR Code, URL de verificação, assinatura e política de revogação.
4. **Emissão:** automática após o critério ou manual pela equipe.
5. **PDF:** geração no servidor, template, identidade visual, nome do aluno, carga horária e responsável.
6. **Dados pessoais:** nome completo, CPF ou outro identificador; base legal, retenção e o que aparece na validação pública.
7. **Operação:** reemissão, correção de nome, cancelamento, reembolso e certificado de aluno sem acesso ativo.
8. **Escopo:** certificado de conclusão de simulado está fora da v1 de simulados e não deve ser usado como atalho.

## 3. Escopo mínimo se for aprovado

### Rotas

| Rota | Papel |
|---|---|
| `/app/certificados` | Lista os certificados do aluno, com download e código de validação |
| `/certificados/[code]` | Validação pública do certificado, com dados mínimos e status |
| `/admin/certificados` | Consulta, emissão manual, reemissão e revogação |

Adicionar **Certificados** à navegação do aluno somente depois que a entrega existir.

### Modelo de dados sugerido

```text
certificates
  id uuid
  user_id uuid
  product_id uuid
  course_id uuid null
  code text unique
  student_name text
  course_title text
  workload_hours integer
  issued_at timestamptz
  revoked_at timestamptz null
  revocation_reason text null
  pdf_path text
  metadata jsonb
```

- Snapshot de nome, curso e carga horária no momento da emissão.
- Código curto, aleatório e não sequencial.
- PDF em bucket privado; download assinado para o dono.
- Validação pública retorna apenas nome, curso, carga horária, data e status.
- RLS: aluno lê apenas os próprios certificados; admin gerencia.
- Emissão e revogação registradas na auditoria administrativa.

## 4. Critérios de aceite

- Critério de conclusão calculado no servidor, nunca no cliente.
- Emissão idempotente: uma conclusão não gera certificados duplicados.
- Código de validação impossível de adivinhar e sem dados sensíveis.
- Certificado revogado continua verificável como revogado.
- PDF com nome, curso, carga horária, data, código e identidade da marca.
- Download protegido por sessão e vínculo com o certificado.
- Estados de lista vazia, carregando, erro e certificado indisponível.
- Teste de RLS com dois alunos e um admin.
- Revisão jurídica dos dados expostos na validação pública.

## 5. Fora de escopo até a decisão

- Criar `/app/certificados` ou item de navegação.
- Prometer certificado no catálogo, checkout, termos ou páginas de concurso.
- Gerar PDF sem critério de conclusão definido.
- Certificado automático para simulado na v1.
- Ranking, medalha ou gamificação.

## 6. Checklist de retomada

- [ ] Decidir se certificado é promessa real do produto.
- [ ] Definir o que certifica e o critério de conclusão.
- [ ] Definir validade, código público e política de revogação.
- [ ] Definir dados pessoais exibidos e base legal.
- [ ] Aprovar o modelo de PDF e a identidade visual.
- [ ] Criar migração, RLS, bucket e auditoria.
- [ ] Implementar área do aluno, validação pública e admin.
- [ ] Testar emissão, download, revogação, RLS e responsividade.
- [ ] Só então anunciar o certificado nas páginas comerciais.
