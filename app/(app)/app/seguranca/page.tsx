import type { Metadata } from 'next'
import Link from 'next/link'
import {
  ArrowRight,
  Check,
  Download,
  ExternalLink,
  KeyRound,
  MonitorSmartphone,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { StudentShell } from '@/components/student/student-shell'
import { DeletionRequestForm, PasswordForm } from '@/components/student/security-forms'
import { requireUser } from '@/lib/auth/session'
import { brand } from '@/lib/brand'
import { signOutOtherSessionsAction } from '@/lib/account/actions'
import { createClient } from '@/lib/supabase/server'
import styles from './seguranca.module.css'

export const metadata: Metadata = {
  title: 'Segurança e privacidade',
  robots: { index: false, follow: false },
}

const rights = [
  'Confirmação da existência de tratamento e acesso aos dados.',
  'Correção de dados incompletos, inexatos ou desatualizados.',
  'Portabilidade dos dados, quando aplicável.',
  'Eliminação de dados desnecessários ou excessivos.',
  'Informação sobre compartilhamentos e sobre a possibilidade de não consentir.',
  'Revogação do consentimento e oposição a tratamentos específicos.',
]

export default async function SecurityPage({
  searchParams,
}: {
  searchParams: Promise<{ salvo?: string; erro?: string }>
}) {
  const params = await searchParams
  const user = await requireUser('/app/seguranca')
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email')
    .eq('id', user.id)
    .maybeSingle()

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const provider = user.app_metadata.provider ?? 'email'
  const isEmailProvider = provider === 'email'
  const providerLabel = provider === 'google' ? 'Google' : provider

  return (
    <StudentShell
      user={{ name, email }}
      active="seguranca"
      section="Segurança"
      backHref="/app/perfil"
      backLabel="Voltar para o perfil"
    >
      <PageHeader
        kicker="Minha conta"
        title="Segurança e privacidade"
        description="Proteja o acesso à sua conta, encerre sessões, baixe seus dados e exerça seus direitos de privacidade."
        meta={<span className="ds-badge ds-badge--success">Conta ativa</span>}
      />

      {params.erro ? (
        <div className={`ds-alert ds-alert--danger ${styles.pageAlert}`} role="alert">
          {params.erro}
        </div>
      ) : null}

      {params.salvo === 'sessoes' ? (
        <div className={`ds-alert ds-alert--success ${styles.pageAlert}`} role="status">
          As outras sessões foram encerradas. Esta sessão continua ativa.
        </div>
      ) : null}

      <section className={styles.grid} aria-label="Segurança da conta">
        <article className={styles.card} aria-labelledby="senha-title">
          <div className={styles.cardHead}>
            <span className={styles.icon}>
              <KeyRound size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="senha-title" className={styles.title}>
                Senha de acesso
              </h2>
              <p className={styles.text}>
                Troque sua senha periodicamente e não use a mesma em outros serviços.
              </p>
            </div>
          </div>

          {isEmailProvider ? (
            <PasswordForm />
          ) : (
            <>
              <div className="ds-alert ds-alert--info">
                <span>
                  Sua conta entra com <strong>{providerLabel}</strong>. A senha e a
                  verificação em duas etapas são gerenciadas no provedor de acesso.
                </span>
              </div>
              {provider === 'google' ? (
                <a
                  href="https://myaccount.google.com/security"
                  target="_blank"
                  rel="noreferrer"
                  className={styles.inlineLink}
                >
                  Abrir segurança da Conta Google{' '}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ) : null}
            </>
          )}
        </article>

        <article className={styles.card} aria-labelledby="sessoes-title">
          <div className={styles.cardHead}>
            <span className={styles.icon}>
              <MonitorSmartphone size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="sessoes-title" className={styles.title}>
                Sessões
              </h2>
              <p className={styles.text}>
                Se você entrou em um dispositivo que não reconhece, encerre as outras
                sessões. A sessão atual continuará ativa.
              </p>
            </div>
          </div>

          <div className={styles.cardActions}>
            <form action={signOutOtherSessionsAction}>
              <button type="submit" className="ds-button ds-button--secondary">
                <MonitorSmartphone size={15} aria-hidden="true" /> Sair dos outros
                dispositivos
              </button>
            </form>
          </div>
        </article>

        <article className={styles.card} aria-labelledby="dados-title">
          <div className={styles.cardHead}>
            <span className={styles.icon}>
              <Download size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="dados-title" className={styles.title}>
                Seus dados
              </h2>
              <p className={styles.text}>
                Baixe um arquivo JSON com os dados da sua conta, pedidos, pacotes,
                progresso e avaliações.
              </p>
            </div>
          </div>

          <p className={styles.accountEmail}>
            <strong>E-mail da conta:</strong> {email || 'Não informado'}
          </p>

          <div className={styles.cardActions}>
            <a href="/app/seguranca/exportar" className="ds-button ds-button--secondary">
              <Download size={15} aria-hidden="true" /> Baixar meus dados
            </a>
          </div>

          <p className={styles.note}>
            O arquivo não inclui dados internos de antifraude, tokens de sessão ou
            credenciais. Alterações de nome ou e-mail são feitas pelo suporte.
          </p>
        </article>

        <article className={`${styles.card} ${styles.dangerCard}`} aria-labelledby="exclusao-title">
          <div className={styles.cardHead}>
            <span className={`${styles.icon} ${styles.dangerIcon}`}>
              <Trash2 size={18} aria-hidden="true" />
            </span>
            <div>
              <h2 id="exclusao-title" className={styles.title}>
                Excluir conta
              </h2>
              <p className={styles.text}>
                A solicitação será analisada pela equipe. A exclusão não é imediata e
                registros financeiros podem ser mantidos por obrigação legal.
              </p>
            </div>
          </div>

          <DeletionRequestForm />
        </article>
      </section>

      <section className={styles.privacy} aria-label="Privacidade e LGPD">
        <SectionHeader
          kicker="Privacidade e LGPD"
          title="Seus direitos como titular."
          description="Você pode solicitar qualquer um dos direitos abaixo pelo canal de privacidade. Vamos confirmar sua identidade antes de atender."
        />

        <div className={styles.privacyBody}>
          <ul className={styles.rights}>
            {rights.map((right) => (
              <li key={right}>
                <Check size={14} aria-hidden="true" /> {right}
              </li>
            ))}
          </ul>

          <div className={styles.links}>
            <Link href="/privacidade">Ler a Política de Privacidade</Link>
            <Link href="/termos">Ler os Termos de Uso</Link>
            <Link href="/contato">
              Abrir uma solicitação <ArrowRight size={13} aria-hidden="true" />
            </Link>
            <a href={`mailto:${brand.supportEmail}`}>
              <ShieldCheck size={13} aria-hidden="true" /> {brand.supportEmail}
            </a>
          </div>
        </div>
      </section>
    </StudentShell>
  )
}
