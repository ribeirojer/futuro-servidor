# Próximos passos — do deploy ao lançamento

> **Status:** produto em produção no alias `trilha-bice.vercel.app` · 30/11/2026
> **Estrutura SEE-SP:** produto ativo em **modo teste** com 4 cursos, 37 módulos e 192 aulas; 0 aulas publicadas. Catálogo reduzido ao SEE-SP.
> **Decisões de 30/11/2026:** piloto **SEE-SP**; catálogo reduzido ao SEE-SP; **venda aberta**; **sem certificado** por enquanto; **Google login habilitado**.
> **Premissa:** não abrir novas frentes de produto antes de conteúdo, jurídico, pagamento e operação estarem coerentes com o que o site promete.

## 1. O que já está pronto

- Site público, catálogo, concursos, blog, ajuda, FAQ, depoimentos, termos e privacidade.
- Autenticação, checkout, pedido, webhook, entitlement e reconciliação.
- Área do aluno: dashboard, pacotes, curso, aula/player, materiais, pedidos, notificações, suporte, segurança e perfil.
- Admin: conteúdo, produtos, alunos, usuários, pedidos, cupons, relatórios, suporte, avaliações, auditoria e configurações.
- Design system, estados de loading/erro/vazio e layouts responsivos.
- Simulados e certificados fora do escopo atual, com planos registrados.

## 2. Bloqueios P0 — não lançar sem resolver

### 2.1 Conteúdo real x catálogo

Hoje o banco tem **6 produtos ativos**, mas o seed cria **64 aulas de demonstração sem vídeo**. O catálogo ainda anuncia faixas de **360–640 horas de vídeo e 152–296 PDFs** por preparatório. Isso é a maior promessa não sustentada do produto.

**Decisão fechada:** o piloto é o **SEE-SP** e o catálogo será reduzido a ele. O plano específico está em [`plano-see-sp.md`](plano-see-sp.md).

**Tarefas:**
- Auditar o catálogo do SEE-SP: horas, PDFs, banca, disciplinas, preço, acesso e inclusos.
- Subir vídeo piloto no Cloudflare Stream, com legenda e thumbnail.
- Publicar PDFs reais e vincular materiais às aulas.
- Ajustar `video_hours` e `pdf_count` para o que existe.
- Desativar no catálogo os seis produtos atuais e ativar apenas o SEE-SP.
- Revisar promessas de “edital completo” e “atualizações” conforme a entrega.

**Aceite:** nenhum produto comprável anuncia conteúdo que o aluno não consegue acessar.

### 2.2 Domínio e e-mail

A produção ainda usa `trilha-bice.vercel.app` e o Resend envia por `flashcardspro.com.br`.

**Tarefas:**
- Registrar `futuroservidor.com.br`.
- Configurar domínio na Vercel e `NEXT_PUBLIC_APP_URL`.
- Verificar o domínio no Resend e atualizar `EMAIL_FROM`, `RESEND_API_KEY`, `brand.supportEmail` e `emailDomain`.
- Atualizar Site URL e redirects no Supabase.
- Testar confirmação de conta, recuperação de senha e resposta de suporte no domínio novo.

**Aceite:** links de e-mail e redirects usam o domínio definitivo, com SPF/DKIM/DMARC válidos.

### 2.3 Revisão jurídica

Termos e Privacidade existem, mas ainda são placeholders revisáveis.

**Tarefas:**
- Revisar Termos de Uso, Privacidade, reembolso, garantia de 7 dias e cancelamento.
- Definir CNPJ, endereço, encarregado de dados e canal de privacidade.
- Revisar cookies, analytics e base legal.
- Definir retenção de pedidos, certificados, suporte e logs de auditoria.
- Validar o fluxo de exclusão de conta com retenção legal.

**Aceite:** documentos revisados e publicados antes da primeira venda real.

### 2.4 Pagamento de produção

As variáveis do Mercado Pago existem na Vercel, mas a validação de produção ainda está pendente.

**Tarefas:**
- Confirmar credenciais de produção e webhook no app definitivo.
- Fazer uma compra real de baixo valor com Pix e cartão.
- Validar confirmação síncrona, webhook, polling, entitlement e e-mail.
- Testar reembolso, chargeback simulado e conciliação.
- Validar o cron de reconciliação em produção.
- Definir política e operação de reembolso.

**Aceite:** compra real libera acesso; reembolso revoga acesso; nenhum pedido fica preso.

### 2.5 Backup, monitoramento e operação

**Tarefas:**
- Confirmar backup automático do Supabase e fazer um teste de restauração.
- Ativar Sentry ou equivalente para erros de produção.
- Configurar monitor de uptime para home, catálogo, login e health check.
- Definir alerta para falha de webhook, cron e picos de erro.
- Definir SLA inicial de suporte e horário de atendimento.
- Adicionar rate limit/anti-spam no contato e no suporte.
- Revisar logs de auditoria e retenção.

**Aceite:** falha de produção é detectada e existe procedimento de recuperação.

## 3. Fase 1 — validação interna

**Objetivo:** validar a jornada antes de abrir a venda, sem tratar como beta fechado.

- QA interno de compra, acesso, player, progresso, materiais, suporte e reembolso.
- Acompanhar ativação: primeiro login, primeira aula, primeira semana, conclusão.
- Corrigir os principais atritos antes de divulgar.
- Rodar Lighthouse e revisão de acessibilidade nas rotas críticas.
- Fazer um bug bash com pagamento, reembolso e exclusão de conta.

**Aceite:** aluno consegue comprar, assistir, baixar material, pedir suporte e receber resposta sem intervenção manual.

## 4. Fase 2 — abertura da venda

- Configurar Google Search Console e enviar sitemap.
- Medir funil no Vercel Analytics: catálogo → concurso → checkout → compra → primeira aula.
- Revisar SEO das páginas do SEE-SP e publicar conteúdo editorial.
- Definir calendário de conteúdo e próxima produção.
- Habilitar Google login depois de configurar o provider e as credenciais OAuth.
- Acompanhar reembolso, chargeback, suporte e estabilidade.
- Coletar as primeiras avaliações reais para `/depoimentos`.

**Aceite:** venda aberta com catálogo coerente, jurídico revisado e operação monitorada.

## 5. Fase 3 — simulados

**Status:** bloqueado por especificação e conteúdo. Plano em [`plano-simulados.md`](plano-simulados.md).

Gates:
1. Fechar especificação oficial do SEE-SP: banca, questões, duração, disciplinas e correção.
2. Definir produto piloto e preço.
3. Produzir e revisar uma prova completa com questões originais.
4. Implementar schema, RLS, tentativas, resultado, admin e importação.
5. Só então voltar a anunciar quantidade de simulados no catálogo.

Não iniciar código antes dos gates 1–3. Não usar “simulados em produção” como promessa comercial.

## 6. Fase 4 — certificados

**Status:** arquivado em 30/11/2026. Não implementar por enquanto. Plano em [`plano-certificados.md`](plano-certificados.md).

Não criar `/app/certificados`, validação pública, tabela, PDF ou emissão até nova decisão de produto.

## 7. Backlog — depois do lançamento

- Edital verticalizado e plano de estudos.
- Google login (em implantação; depende de credenciais OAuth).
- Relatórios em SQL/RPC quando passar de 2.000 pedidos/5.000 progressos.
- Comunidade, ranking e gamificação.
- Assinatura recorrente, afiliados e cupons mais complexos.
- Aplicativo nativo e download offline.

## 8. Ordem recomendada

1. Produzir e publicar as 30 aulas de Gestão de Sala de Aula.
2. Validar player, progresso, materiais e e-mail com uma aula real.
3. Rodar o cutover do catálogo e desativar os outros produtos.
4. Revisar Termos/Privacidade e definir dados legais.
5. Registrar domínio, migrar e-mail e atualizar URLs.
6. Validar pagamento de produção com compra real.
7. Configurar backup, Sentry, uptime e rate limit.
8. Configurar Google OAuth e habilitar o login.
9. Fazer QA interno e abrir a venda.
10. Retomar simulados somente após spec e conteúdo; certificados ficam arquivados.

## 9. Decisões fechadas e pendências

**Fechadas em 30/11/2026**
- Piloto: SEE-SP.
- Catálogo: apenas SEE-SP.
- Oferta: combo de 64h (Gestão + Língua Portuguesa).
- Preço: R$ 397,00/ano, em até 12x.
- Venda: catálogo reduzido e SEE-SP ativo em modo teste; venda pública após as 30 aulas de Gestão publicadas.
- Certificados: arquivados.
- Google login: provider configurado, variável ativa e botão publicado; falta validar um login real.

**Ainda precisam de decisão**
1. Data-alvo para publicar as 30 aulas de Gestão.
2. Validar o primeiro login real com uma conta Google.
