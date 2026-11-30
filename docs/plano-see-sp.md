# Plano de lançamento — SEE-SP

> **Status:** piloto em **modo teste** desde 30/11/2026 · catálogo reduzido ao SEE-SP · produto ativo com 0/30 aulas de Gestão publicadas · conteúdo em produção
> **Concurso:** SEE SP / SEDUC-SP — Professor de Ensino Fundamental e Médio (PEFM)
> **Edital:** nº 01/2026, banca FGV, retificado em 25/11/2026
> **Provas:** 25/04/2027
> **Conteúdo:** [`docs/conteudo/see-sp/README.md`](../conteudo/see-sp/README.md)

## 1. Decisões fechadas

- O primeiro produto será o **SEE-SP**.
- O catálogo será reduzido ao SEE-SP; os outros cinco preparatórios saem do catálogo até terem conteúdo real.
- A venda será **aberta**, sem beta fechado.
- O produto será o **combo de 64h**: Gestão de Sala de Aula + Língua Portuguesa.
- Preço base: **R$ 397,00/ano**, acesso por 365 dias.
- A venda abre **depois que as 30 aulas de Gestão estiverem publicadas**.
- Certificados ficam arquivados por enquanto.
- Google login será habilitado; você vai configurar o provider no Supabase.

## 2. Oferta recomendada

**Combo SEE-SP — Gestão de Sala de Aula + Língua Portuguesa**

| Bloco | Horas | Aulas | Módulos |
|---|---:|---:|---:|
| Gestão de Sala de Aula | 10h | 30 | 10 |
| Língua Portuguesa — específico | 40h | 120 | 20 |
| Língua Portuguesa — discursiva | 6h | 18 | 3 |
| Língua Portuguesa — prática | 8h | 24 | 4 |
| **Combo** | **64h** | **192** | **37** |

O bloco de Gestão é comum a todos os candidatos e cobre 10 das 30 questões da objetiva. A ordem de produção recomendada é Gestão primeiro, depois LP em lotes.

### Inclusos no lançamento

- Gestão de Sala de Aula disponível no lançamento.
- Língua Portuguesa liberada em lotes até março de 2027.
- Questões comentadas em vídeo.
- Atualizações do edital.
- Acesso por 365 dias.
- Garantia de 7 dias.

No modo teste, o item de Gestão aparece como **“em produção”** para não prometer aula que ainda não existe. O cutover definitivo troca para “disponível no lançamento”.

### Preço e acesso

- **Preço:** R$ 397,00/ano.
- **Acesso:** 365 dias.
- **Parcelamento:** 12x.
- **Garantia:** 7 dias.
- **Cupom de lançamento:** opcional.

O produto foi criado no banco como **inativo** com esse preço. O checkout só deve ser aberto no cutover.

## 3. Catálogo

A estrutura já existe no banco:

- Concurso `see-sp-pefm`.
- Produto `see-sp-pefm-completo`, ativo em modo teste, R$ 397,00, 64h, 0 PDFs e 0 simulados.
- 4 cursos, 37 módulos e 192 aulas, todas ainda sem vídeo e não publicadas.

O catálogo já foi reduzido ao SEE-SP em **modo teste**. Para reverter temporariamente:

```bash
pnpm seed:see-sp -- --rollback
```

Para o lançamento real, o cutover continua protegido e só passa sem `--force` depois de 30 aulas de Gestão publicadas com vídeo:

- Criar o concurso `see-sp-pefm` e o produto `see-sp-pefm-completo`.
- Vincular os quatro cursos ao produto.
- Desativar os seis produtos atuais (`is_active = false`).
- Não usar fallback de demonstração no catálogo público.
- Ajustar `video_hours` para 64, `pdf_count` para o número real publicado e `mock_count` para 0.
- Criar a página pública com edital, disciplinas, FAQ, preço e CTA.
- Atualizar sitemap, homepage, hub de concursos e links internos.

Enquanto o conteúdo não estiver publicado, o produto deve ficar **inativo**. Venda aberta não significa vender aula inexistente.

## 4. Conteúdo

### Estado atual

- Existem planos detalhados para 192 aulas e 37 módulos.
- A estrutura completa já foi criada no banco: 4 cursos, 37 módulos e 192 aulas.
- Existe roteiro piloto de Língua Portuguesa (crase).
- **Nenhuma aula está publicada com vídeo.**
- PDFs e materiais ainda não estão vinculados.

### Ordem de produção

1. Gestão de Sala de Aula — 30 aulas.
2. LP — gêneros, leitura e argumentação.
3. LP — gramática e literatura.
4. LP — produção, reescrita e discursiva.
5. LP — prática de simulação.

Cada aula precisa de roteiro, revisão, gravação/TTS, slides, edição, legenda, upload no Stream, thumbnail e publicação. O vídeo só entra na aula depois de revisado.

### Critério para ativar a venda

- Pelo menos o bloco de Gestão com 30 aulas publicadas e assistíveis.
- Player, progresso, materiais e suporte testados.
- Cronograma público de liberação do restante do combo.
- Se a venda abrir antes do combo completo, deixar explícito o que já está disponível e quando o restante será liberado.

## 5. Google login

O código já suporta Google OAuth. Para habilitar:

1. Criar OAuth Client no Google Cloud.
2. Configurar o provider Google no Supabase com Client ID/Secret.
3. Redirect URI: `https://lfomqpmlcvbyiwqvcoyj.supabase.co/auth/v1/callback`.
4. Definir `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true` na Vercel.
5. Testar login, criação de perfil e vínculo com e-mail existente.
6. Fazer deploy.

**Bloqueio atual:** o provider está desabilitado no Supabase (`Unsupported provider`) e não há Client ID/Secret no projeto.

## 6. Critérios de aceite do lançamento

- Catálogo contém apenas SEE-SP.
- Produto comprável tem conteúdo publicado suficiente para a promessa da página.
- Compra real libera acesso e e-mail.
- Aluno assiste à primeira aula, salva progresso e baixa material.
- Suporte responde pelo e-mail da conta.
- Google login funciona ou fica explicitamente fora do lançamento.
- Nenhum outro concurso aparece no catálogo, sitemap ou homepage.

## 7. Próximas ações

1. Produzir e publicar as 30 aulas de Gestão de Sala de Aula.
2. Validar player, progresso, materiais e e-mail com uma aula real.
3. Rodar o cutover definitivo sem `--force` (ou manter o modo teste enquanto necessário).
4. Configurar Google OAuth no Supabase e habilitar `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`.
5. Testar compra real, acesso e suporte.
6. Abrir a venda pública — **não divulgar a venda enquanto 0/30 aulas estiverem publicadas**.
