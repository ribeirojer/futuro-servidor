import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Check,
  CreditCard,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { PublicHeader } from '@/components/public-header'
import { getOptionalUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { highlightedFaqItems } from '@/lib/faq'
import styles from './ajuda.module.css'

export const metadata: Metadata = {
  title: 'Central de ajuda',
  description:
    'Encontre respostas sobre acesso, compras, aulas, pagamentos e privacidade, ou fale com o suporte do Futuro Servidor.',
  alternates: { canonical: '/ajuda' },
}

const paths = [
  {
    icon: KeyRound,
    title: 'Acesso e conta',
    description:
      'Entre na área do aluno, recupere a senha ou entenda como o acesso é liberado.',
    links: [
      { label: 'Entrar na minha área', href: '/app' },
      { label: 'Recuperar senha', href: '/recuperar-senha' },
      { label: 'Dúvidas sobre acesso', href: '/faq#compra-e-acesso' },
    ],
  },
  {
    icon: CreditCard,
    title: 'Compra e pagamento',
    description: 'Pix, cartão, cupom, pedido e a garantia de 7 dias.',
    links: [
      { label: 'Ver preparatórios', href: '/catalogo' },
      { label: 'Formas de pagamento', href: '/faq#formas-pagamento' },
      { label: 'Garantia e reembolso', href: '/faq#garantia-7-dias' },
    ],
  },
  {
    icon: BookOpen,
    title: 'Aulas e materiais',
    description: 'Player, PDFs, progresso e o que fazer quando uma aula não carrega.',
    links: [
      { label: 'Minha área', href: '/app' },
      { label: 'Meus pacotes', href: '/app/meus-pacotes' },
      { label: 'Problemas no player', href: '/faq#aula-nao-carrega' },
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Privacidade e LGPD',
    description: 'Dados pessoais, termos, exclusão de conta e direitos do titular.',
    links: [
      { label: 'Política de Privacidade', href: '/privacidade' },
      { label: 'Termos de Uso', href: '/termos' },
      { label: 'Falar sobre meus dados', href: '/contato' },
    ],
  },
]

const steps: {
  title: string
  text: string
  href?: string
  linkLabel?: string
}[] = [
  {
    title: 'Confirme o pagamento',
    text: 'O acesso é liberado após a confirmação. Também enviamos um e-mail com as instruções.',
  },
  {
    title: 'Abra Meus pacotes',
    text: 'Todos os preparatórios ativos ficam vinculados à sua conta.',
    href: '/app/meus-pacotes',
    linkLabel: 'Abrir Meus pacotes',
  },
  {
    title: 'Comece pela primeira aula',
    text: 'Ou retome de onde parou. O dashboard reúne seus preparatórios para continuar.',
    href: '/app',
    linkLabel: 'Ir para Minha área',
  },
  {
    title: 'Acompanhe o progresso',
    text: 'Cada aula concluída atualiza o avanço do curso e ajuda a manter a constância.',
  },
]

const supportChecklist = [
  'O e-mail usado na conta',
  'O preparatório, curso ou aula envolvidos',
  'O identificador do pedido, quando houver compra',
  'Um print ou a mensagem de erro que aparece na tela',
]

export default async function HelpPage() {
  const user = await getOptionalUser()

  return (
    <div className={styles.page}>
      <PublicHeader isAuthenticated={Boolean(user)} backHref="/" backLabel="Voltar para a home" />

      <main className={styles.content}>
        <PageHeader
          kicker="Central de ajuda"
          title="Como podemos ajudar?"
          description="Encontre o caminho para resolver acesso, compra, aulas e privacidade — ou fale com a nossa equipe."
          meta={<span>Atendimento em português</span>}
          actions={
            <>
              <Link href="/contato" className="ds-button ds-button--primary">
                Falar com a gente <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/faq" className="ds-button ds-button--secondary">
                Perguntas frequentes
              </Link>
            </>
          }
        />

        <section className={styles.pathsSection} aria-label="Escolha um caminho">
          <SectionHeader
            kicker="Comece por aqui"
            title="Escolha um caminho."
            description="Cada área reúne os atalhos e as respostas mais usadas."
          />

          <div className={styles.paths}>
            {paths.map((path) => {
              const Icon = path.icon

              return (
                <article key={path.title} className={styles.path}>
                  <span className={styles.pathIcon}>
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <h3>{path.title}</h3>
                  <p>{path.description}</p>
                  <div className={styles.pathLinks}>
                    {path.links.map((link) => (
                      <Link key={link.href} href={link.href}>
                        {link.label} <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        </section>

        <section className={styles.section} aria-label="Primeiros passos">
          <SectionHeader
            kicker="Primeiros passos"
            title="Do pagamento à primeira aula."
            description="O caminho é curto. Se algo não aparecer no lugar esperado, comece por esta ordem."
          />

          <ol className={styles.steps}>
            {steps.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.href ? (
                  <Link href={step.href}>
                    {step.linkLabel} <ArrowRight size={13} aria-hidden="true" />
                  </Link>
                ) : null}
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-label="Perguntas frequentes">
          <SectionHeader
            title="As perguntas que mais aparecem."
            description="Respostas rápidas para os casos mais comuns no suporte."
            action={
              <Link href="/faq" className="ds-button ds-button--ghost ds-button--sm">
                Ver todas as perguntas <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          />

          <div className={styles.faqList}>
            {highlightedFaqItems.map((item) => (
              <details key={item.id} className="ds-accordion">
                <summary>{item.question}</summary>
                <p>
                  {item.answer}
                  {item.action ? (
                    <>
                      <br />
                      <Link href={item.action.href} className={styles.answerLink}>
                        {item.action.label} <ArrowRight size={13} aria-hidden="true" />
                      </Link>
                    </>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className={styles.support} aria-labelledby="support-title">
          <div className={styles.supportCopy}>
            <span className="ds-kicker">Suporte</span>
            <h2 id="support-title">Não encontrou o que precisava?</h2>
            <p>
              Envie o que aconteceu pelo formulário de contato. Respondemos pelo e-mail informado
              e, se houver pedido envolvido, use o mesmo e-mail da compra.
            </p>
            <div className={styles.supportActions}>
              <Link href="/contato" className="ds-button ds-button--primary">
                Enviar mensagem <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a
                href={`mailto:${brand.supportEmail}`}
                className="ds-button ds-button--secondary"
              >
                <Mail size={15} aria-hidden="true" /> Escrever por e-mail
              </a>
            </div>
            <p className={styles.supportEmail}>{brand.supportEmail}</p>
          </div>

          <div className={styles.checklist}>
            <strong>Para agilizar, tenha em mãos</strong>
            <ul>
              {supportChecklist.map((item) => (
                <li key={item}>
                  <Check size={14} aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
            <p className={styles.privacyNote}>
              <ShieldCheck size={14} aria-hidden="true" />
              Nunca envie senha, código de cartão ou dados sensíveis.
            </p>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>
            {brand.name} · {brand.descriptor}
          </span>
          <span>
            <Link href="/faq">FAQ</Link> · <Link href="/contato">Contato</Link> ·{' '}
            <Link href="/termos">Termos</Link> · <Link href="/privacidade">Privacidade</Link>
          </span>
        </footer>
      </main>
    </div>
  )
}
