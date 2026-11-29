import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal-page'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description:
    'Condições de uso da plataforma Futuro Servidor: conta, compra, acesso ao conteúdo, propriedade intelectual, garantia e suporte.',
  alternates: { canonical: '/termos' },
}

export default async function TermsPage() {
  const user = await getOptionalUser()

  return (
    <LegalPage
      isAuthenticated={Boolean(user)}
      kicker="Legal · Termos"
      title="Termos de Uso"
      description="As regras para usar a plataforma, comprar um preparatório e estudar com o Futuro Servidor."
      updatedAt="29 de novembro de 2026"
      sections={[
        {
          id: 'aceitacao',
          title: '1. Aceitação e escopo',
          content: (
            <>
              <p>
                Estes Termos de Uso regulam o acesso e a utilização da plataforma{' '}
                <strong>{brand.name}</strong>, incluindo o site, a área do aluno, os cursos
                em vídeo, os materiais em PDF, os simulados e os canais de suporte.
              </p>
              <p>
                Ao criar uma conta, comprar um preparatório ou utilizar a plataforma, você
                declara que leu e concorda com estes termos e com a{' '}
                <a href="/privacidade">Política de Privacidade</a>. Se não concordar, não
                utilize os serviços.
              </p>
            </>
          ),
        },
        {
          id: 'conta',
          title: '2. Conta e responsabilidade',
          content: (
            <>
              <p>
                Você é responsável pelas informações fornecidas no cadastro e pela
                segurança da sua senha. O acesso é pessoal e não pode ser compartilhado,
                revendido ou utilizado por terceiros.
              </p>
              <p>
                Informe dados verdadeiros e mantenha seu e-mail atualizado. Se identificar
                uso não autorizado da sua conta, fale com o suporte pelo e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
              </p>
            </>
          ),
        },
        {
          id: 'compra',
          title: '3. Compra, pagamento e acesso',
          content: (
            <>
              <p>
                Os preparatórios são vendidos pelo valor e pelas condições exibidas na
                página do concurso e no checkout. O pagamento é processado pelo Mercado
                Pago, por Pix ou cartão de crédito, conforme a disponibilidade da conta.
              </p>
              <p>
                O acesso é liberado após a confirmação do pagamento e fica disponível na
                área do aluno pelo período informado na compra. A confirmação pode levar
                alguns instantes, especialmente no Pix.
              </p>
              <p>
                Cupons, descontos e condições promocionais são temporários, pessoais e não
                acumulativos, salvo indicação expressa em contrário.
              </p>
            </>
          ),
        },
        {
          id: 'conteudo',
          title: '4. Conteúdo e propriedade intelectual',
          content: (
            <>
              <p>
                Aulas, PDFs, resumos, questões, marcas, identidade visual e demais materiais
                do {brand.name} são protegidos por direitos autorais e pertencem ao
                Futuro Servidor ou a seus licenciantes.
              </p>
              <p>
                A compra concede uma licença pessoal, limitada e não exclusiva de uso para
                estudo individual. É proibido copiar, gravar, redistribuir, vender,
                publicar ou disponibilizar o conteúdo a terceiros sem autorização escrita.
              </p>
            </>
          ),
        },
        {
          id: 'uso',
          title: '5. Uso permitido e condutas proibidas',
          content: (
            <>
              <p>Você se compromete a não:</p>
              <ul>
                <li>compartilhar credenciais ou permitir acesso de terceiros à sua conta;</li>
                <li>baixar, gravar ou redistribuir aulas e materiais fora das funções oferecidas;</li>
                <li>usar robôs, scrapers ou automações para extrair conteúdo da plataforma;</li>
                <li>tentar burlar pagamentos, controles de acesso ou mecanismos de segurança;</li>
                <li>publicar conteúdo ofensivo, ilegal ou que viole direitos de terceiros;</li>
                <li>utilizar a plataforma para atividade comercial não autorizada.</li>
              </ul>
              <p>
                O descumprimento pode levar à suspensão do acesso, sem prejuízo das medidas
                cabíveis.
              </p>
            </>
          ),
        },
        {
          id: 'garantia',
          title: '6. Garantia, arrependimento e reembolso',
          content: (
            <>
              <p>
                Você tem 7 dias, contados da compra, para exercer o direito de
                arrependimento previsto no Código de Defesa do Consumidor. Para solicitar,
                fale com o suporte pelo e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
              </p>
              <p>
                A solicitação dentro do prazo e sem uso indevido do conteúdo será analisada
                e, quando aplicável, o reembolso será processado pelo mesmo meio de
                pagamento. Prazos de estorno podem variar conforme a instituição financeira.
              </p>
            </>
          ),
        },
        {
          id: 'disponibilidade',
          title: '7. Disponibilidade, atualizações e suporte',
          content: (
            <>
              <p>
                Trabalhamos para manter a plataforma disponível, mas podem ocorrer
                manutenções, falhas de terceiros ou interrupções temporárias. O acesso pode
                ser suspenso para correções e melhorias.
              </p>
              <p>
                Atualizações do edital e ajustes de conteúdo são incluídos conforme o
                preparatório adquirido. O suporte funciona pelo e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`}>{brand.supportEmail}</a>.
              </p>
            </>
          ),
        },
        {
          id: 'cancelamento',
          title: '8. Cancelamento e encerramento',
          content: (
            <>
              <p>
                Você pode solicitar o encerramento da conta a qualquer momento. O
                encerramento não elimina obrigações de pagamento já assumidas nem direitos
                de terceiros.
              </p>
              <p>
                Podemos suspender ou encerrar o acesso em caso de violação destes termos,
                fraude, uso indevido ou determinação legal, com comunicação quando possível.
              </p>
            </>
          ),
        },
        {
          id: 'responsabilidade',
          title: '9. Limitação de responsabilidade',
          content: (
            <>
              <p>
                O Futuro Servidor oferece conteúdo educacional e não garante aprovação,
              classificação ou resultado em concurso. O desempenho depende de fatores
                próprios de cada estudante, como dedicação, repertório e condições da prova.
              </p>
              <p>
                Não nos responsabilizamos por indisponibilidades causadas por conexão do
                usuário, dispositivos incompatíveis, serviços de terceiros ou casos fortuitos
                e de força maior, sem afastar direitos do consumidor.
              </p>
            </>
          ),
        },
        {
          id: 'comunicacoes',
          title: '10. Comunicações, alterações e legislação',
          content: (
            <>
              <p>
                Podemos enviar comunicações operacionais sobre conta, compra, acesso e
                suporte. Mensagens promocionais podem ser canceladas pelos canais indicados
                no envio.
              </p>
              <p>
                Estes termos podem ser atualizados para refletir mudanças no produto ou na
                legislação. A versão vigente estará sempre nesta página, com a data de
                atualização.
              </p>
              <p>
                Aplica-se a legislação brasileira, em especial o Código de Defesa do
                Consumidor e a Lei Geral de Proteção de Dados. Fica eleito o foro do
                domicílio do consumidor quando aplicável.
              </p>
            </>
          ),
        },
      ]}
    />
  )
}
