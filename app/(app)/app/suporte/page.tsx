import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, LifeBuoy, ShieldCheck } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import { SectionHeader } from '@/components/patterns/section-header'
import { EmptyState } from '@/components/patterns/state-panel'
import { StudentShell } from '@/components/student/student-shell'
import { SupportRequestForm } from '@/components/student/support-request-form'
import { requireUser } from '@/lib/auth/session'
import { createClient } from '@/lib/supabase/server'
import {
  supportCategoryLabel,
  supportStatusLabel,
  supportStatusTone,
} from '@/lib/support/categories'
import styles from './suporte.module.css'

export const metadata: Metadata = {
  title: 'Suporte',
  robots: { index: false, follow: false },
}

const dateTime = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Sao_Paulo',
})

type SupportRequestRow = {
  id: string
  category: string
  subject: string
  message: string
  status: string
  created_at: string
  updated_at: string
  resolved_at: string | null
}

export default async function SupportPage() {
  const user = await requireUser('/app/suporte')
  const supabase = await createClient()

  const [{ data: profile }, { data: requests, error }] = await Promise.all([
    supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
    supabase
      .from('support_requests')
      .select('id, category, subject, message, status, created_at, updated_at, resolved_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50)
      .returns<SupportRequestRow[]>(),
  ])

  if (error) {
    throw new Error('Não foi possível carregar suas solicitações.')
  }

  const name = profile?.full_name?.trim() || user.email?.split('@')[0] || 'Aluno'
  const email = profile?.email || user.email || ''
  const items = requests ?? []

  return (
    <StudentShell
      user={{ name, email }}
      active="suporte"
      section="Suporte"
      backHref="/app"
      backLabel="Voltar para a sala de estudos"
    >
      <PageHeader
        kicker="Suporte"
        title="Fale com a gente."
        description="Abra uma solicitação e acompanhe o status por aqui. A resposta chega pelo e-mail da conta."
        meta={
          <span>
            {items.length} {items.length === 1 ? 'solicitação' : 'solicitações'}
          </span>
        }
      />

      <div className={styles.layout}>
        <section className={styles.formCard} aria-labelledby="nova-solicitacao-title">
          <div className={styles.formHead}>
            <span className="ds-kicker">Nova solicitação</span>
            <h2 id="nova-solicitacao-title">Conte o que aconteceu.</h2>
            <p>
              Quanto mais contexto, mais rápido conseguimos entender o caso. Não envie senha,
              código de cartão ou dados sensíveis.
            </p>
          </div>
          <SupportRequestForm />
        </section>

        <aside className={styles.aside}>
          <section className={styles.card}>
            <span className={styles.icon}>
              <LifeBuoy size={17} aria-hidden="true" />
            </span>
            <h2>Antes de abrir</h2>
            <p>
              Talvez a resposta esteja na central de ajuda ou nas perguntas frequentes.
            </p>
            <div className={styles.links}>
              <Link href="/ajuda">
                Central de ajuda <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link href="/faq">
                Perguntas frequentes <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link href="/contato">
                Canais de contato <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className={styles.card}>
            <span className={styles.icon}>
              <ShieldCheck size={17} aria-hidden="true" />
            </span>
            <h2>O que ajuda</h2>
            <ul>
              <li>E-mail usado na conta.</li>
              <li>Curso, aula ou pedido envolvido.</li>
              <li>O que você já tentou e a mensagem de erro.</li>
              <li>Um print da tela, se possível.</li>
            </ul>
            <p className={styles.note}>
              Nunca envie senha, código de cartão ou dados sensíveis.
            </p>
          </section>
        </aside>
      </div>

      <section className={styles.requests} aria-label="Seus atendimentos">
        <SectionHeader
          title="Seus atendimentos"
          description="O histórico fica disponível enquanto a sua conta existir."
          meta={
            <span>
              {items.length} {items.length === 1 ? 'solicitação' : 'solicitações'}
            </span>
          }
        />

        {items.length === 0 ? (
          <div className={styles.empty}>
            <EmptyState
              icon={<LifeBuoy size={20} aria-hidden="true" />}
              title="Nenhuma solicitação aberta."
              description="Se precisar de ajuda com acesso, pagamento, aulas ou privacidade, use o formulário acima."
            />
          </div>
        ) : (
          <div className={styles.list}>
            {items.map((request) => (
              <article key={request.id} className={styles.request}>
                <div className={styles.requestTop}>
                  <div>
                    <span className={styles.category}>{supportCategoryLabel(request.category)}</span>
                    <h2>{request.subject}</h2>
                    <span className={styles.date}>
                      Aberta em <time dateTime={request.created_at}>{dateTime.format(new Date(request.created_at))}</time>
                    </span>
                  </div>
                  <span
                    className={`ds-badge ds-badge--${supportStatusTone(request.status)}`}
                  >
                    {supportStatusLabel(request.status)}
                  </span>
                </div>

                <details className={styles.details}>
                  <summary>Ver mensagem</summary>
                  <p>{request.message}</p>
                </details>

                {request.status === 'resolved' || request.status === 'closed' ? (
                  <p className={styles.closedNote}>
                    Atendimento encerrado em{' '}
                    {request.resolved_at
                      ? dateTime.format(new Date(request.resolved_at))
                      : dateTime.format(new Date(request.updated_at))}
                    .
                  </p>
                ) : request.updated_at !== request.created_at ? (
                  <p className={styles.updatedNote}>
                    Atualizada em {dateTime.format(new Date(request.updated_at))}.
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </StudentShell>
  )
}
