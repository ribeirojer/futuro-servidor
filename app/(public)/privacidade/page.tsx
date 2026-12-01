import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'
import { brand } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description:
    'Como o Futuro Servidor coleta, usa, compartilha e protege dados pessoais, com os direitos do titular previstos na LGPD.',
  alternates: { canonical: '/privacidade' },
}

export default async function PrivacyPage() {
  return (
    <LegalPage
      kicker="Legal · Privacidade"
      title="Política de Privacidade"
      description="Como tratamos seus dados para liberar o acesso, processar pagamentos e melhorar sua experiência de estudo."
      updatedAt="1º de dezembro de 2026"
      sections={[
        {
          id: 'controlador',
          title: '1. Controlador e contato',
          content: (
            <>
              <p>
                O <strong>{brand.name}</strong> é o controlador dos dados pessoais tratados
                nesta plataforma. Para exercer seus direitos ou tirar dúvidas sobre
                privacidade, fale com nosso encarregado pelo e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
              </p>
              <p>
                Esta política se aplica ao site, à área do aluno, ao checkout, aos cursos,
                materiais e canais de atendimento.
              </p>
            </>
          ),
        },
        {
          id: 'dados',
          title: '2. Quais dados coletamos',
          content: (
            <>
              <p>Podemos tratar as seguintes categorias de dados:</p>
              <ul>
                <li>
                  <strong>Cadastro:</strong> nome, e-mail, senha protegida, telefone e CPF
                  quando necessário para pagamento.
                </li>
                <li>
                  <strong>Compra:</strong> produto adquirido, valor, status do pedido,
                  parcelamento, cupom e identificadores do provedor de pagamento.
                </li>
                <li>
                  <strong>Uso:</strong> aulas assistidas, progresso, materiais acessados,
                  avaliações enviadas e preferências de estudo.
                </li>
                <li>
                  <strong>Suporte:</strong> mensagens, solicitações e histórico de
                  atendimento.
                </li>
                <li>
                  <strong>Newsletter:</strong> e-mail, data do consentimento e origem da
                  inscrição, quando você opta por receber avisos de edital e conteúdos.
                </li>
                <li>
                  <strong>Técnicos:</strong> endereço IP, navegador, dispositivo, data e hora
                  de acesso, logs de segurança e eventos de erro.
                </li>
              </ul>
              <p>
                Não solicitamos dados sensíveis para a prestação do serviço. Evite enviar
                informações sensíveis em campos livres, avaliações ou mensagens de suporte.
              </p>
            </>
          ),
        },
        {
          id: 'finalidades',
          title: '3. Para que usamos e com qual base legal',
          content: (
            <>
              <p>Tratamos dados pessoais para:</p>
              <ul>
                <li>criar e manter sua conta, autenticar seu acesso e prestar suporte;</li>
                <li>processar pagamentos, confirmar compras e liberar o acesso ao conteúdo;</li>
                <li>registrar progresso, recomendar próximos passos e melhorar a experiência;</li>
                <li>cumprir obrigações legais, fiscais, regulatórias e de prevenção a fraude;</li>
                <li>enviar comunicações operacionais e, quando autorizado, promoções;</li>
                <li>
                  enviar avisos de editais e conteúdos, quando você confirma a inscrição na
                  newsletter;
                </li>
                <li>proteger a plataforma, investigar abusos e manter logs de segurança.</li>
              </ul>
              <p>
                A inscrição na newsletter é opcional. Usamos o seu e-mail para enviar os
                avisos e o checklist, com base no consentimento. A inscrição só é ativada
                depois da confirmação por e-mail, e o descadastro pode ser feito a qualquer
                momento pelo link presente em cada mensagem.
              </p>
              <p>
                As bases legais podem ser a execução do contrato, o cumprimento de obrigação
                legal, o legítimo interesse, o consentimento e o exercício regular de
                direitos, conforme a Lei nº 13.709/2018 (LGPD).
              </p>
            </>
          ),
        },
        {
          id: 'cookies',
          title: '4. Cookies e tecnologias semelhantes',
          content: (
            <>
              <p>
                Usamos cookies e armazenamento local necessários para manter sua sessão,
                proteger o login e lembrar preferências. Também podemos usar métricas
                agregadas de acesso para entender o desempenho do site.
              </p>
              <p>
                Não vendemos dados pessoais. Você pode bloquear cookies no navegador, mas
                isso pode impedir o funcionamento da autenticação e de partes da área do
                aluno.
              </p>
            </>
          ),
        },
        {
          id: 'compartilhamento',
          title: '5. Compartilhamento e operadores',
          content: (
            <>
              <p>
                Compartilhamos apenas o necessário com fornecedores que ajudam a operar a
                plataforma, sob obrigações de confidencialidade e segurança:
              </p>
              <ul>
                <li><strong>Mercado Pago:</strong> processamento de Pix e cartão;</li>
                <li><strong>Supabase:</strong> banco de dados, autenticação e armazenamento;</li>
                <li><strong>Vercel:</strong> hospedagem e infraestrutura do site;</li>
                <li><strong>Cloudflare Stream:</strong> hospedagem e entrega de vídeos;</li>
                <li><strong>Resend:</strong> envio de e-mails transacionais e de newsletter;</li>
                <li><strong>Google:</strong> login com Google, quando essa opção estiver habilitada;</li>
                <li><strong>Ferramentas de análise:</strong> métricas agregadas de uso e desempenho.</li>
              </ul>
              <p>
                Também podemos compartilhar dados por determinação legal, ordem judicial ou
                para exercer direitos, sempre dentro dos limites da lei.
              </p>
            </>
          ),
        },
        {
          id: 'transferencia',
          title: '6. Transferência internacional',
          content: (
            <p>
              Alguns fornecedores podem processar dados fora do Brasil. Quando isso ocorre,
              buscamos contratos e salvaguardas adequadas, incluindo cláusulas contratuais
              padrão e avaliação de segurança, conforme a LGPD.
            </p>
          ),
        },
        {
          id: 'retencao',
          title: '7. Por quanto tempo guardamos',
          content: (
            <>
              <p>
                Mantemos dados de conta enquanto ela estiver ativa e pelo período necessário
                para prestar o serviço. Registros financeiros, fiscais e de segurança podem
                ser mantidos pelos prazos legais aplicáveis.
              </p>
              <p>
                Depois do prazo, os dados são eliminados, anonimizados ou mantidos de forma
                agregada, quando não houver outra base legal para conservação.
              </p>
            </>
          ),
        },
        {
          id: 'direitos',
          title: '8. Seus direitos',
          content: (
            <>
              <p>Nos termos da LGPD, você pode solicitar:</p>
              <ul>
                <li>confirmação da existência de tratamento e acesso aos dados;</li>
                <li>correção de dados incompletos, inexatos ou desatualizados;</li>
                <li>anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos;</li>
                <li>portabilidade, quando aplicável;</li>
                <li>informação sobre compartilhamentos e sobre a possibilidade de não consentir;</li>
                <li>revogação do consentimento e oposição a tratamentos específicos;</li>
                <li>revisão de decisões automatizadas, quando houver.</li>
              </ul>
              <p>
                Para exercer seus direitos, envie a solicitação para{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>. Podemos
                pedir informações adicionais para confirmar sua identidade e evitar acesso
                indevido.
              </p>
            </>
          ),
        },
        {
          id: 'seguranca',
          title: '9. Segurança',
          content: (
            <>
              <p>
                Adotamos medidas técnicas e organizacionais para proteger os dados, como
                controle de acesso, políticas de banco de dados, criptografia em trânsito,
                registros de auditoria e restrição de acesso administrativo.
              </p>
              <p>
                Nenhum sistema é completamente imune a incidentes. Se ocorrer um incidente
                relevante, adotaremos as medidas de contenção e comunicação previstas na
                legislação aplicável.
              </p>
            </>
          ),
        },
        {
          id: 'menores',
          title: '10. Crianças e adolescentes',
          content: (
            <p>
              A plataforma é destinada a pessoas que estão se preparando para concursos
              públicos. Menores de 18 anos devem utilizar os serviços com supervisão e
              consentimento de responsável legal. Se identificarmos tratamento indevido de
              dados de menor, adotaremos as medidas de eliminação cabíveis.
            </p>
          ),
        },
        {
          id: 'alteracoes',
          title: '11. Alterações desta política',
          content: (
            <p>
              Esta política pode ser atualizada para refletir mudanças no produto, nos
              fornecedores ou na legislação. A versão vigente fica sempre nesta página, com
              a data da última atualização. Mudanças relevantes podem ser comunicadas pelos
              canais de contato da conta.
            </p>
          ),
        },
        {
          id: 'contato',
          title: '12. Contato',
          content: (
            <>
              <p>
                Para dúvidas, solicitações de titulares ou assuntos de privacidade, fale com
                o encarregado de dados pelo e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
              </p>
              <p>
                Você também pode apresentar reclamação à Autoridade Nacional de Proteção de
                Dados (ANPD), sem prejuízo do contato direto com o Futuro Servidor.
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
