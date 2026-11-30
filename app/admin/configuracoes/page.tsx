import type { Metadata } from 'next'
import {
  CheckCircle2,
  Cloud,
  CreditCard,
  ExternalLink,
  Mail,
  Server,
  Video,
  XCircle,
} from 'lucide-react'
import { requireAdmin } from '@/lib/auth/admin'
import { brand } from '@/lib/brand'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './configuracoes.module.css'

export const metadata: Metadata = {
  title: 'Configurações',
  robots: { index: false, follow: false },
}

type CheckItem = {
  label: string
  configured: boolean
  value?: string
  hint?: string
  optional?: boolean
}

type Provider = {
  id: string
  title: string
  description: string
  icon: typeof Cloud
  href: string
  linkLabel: string
  items: CheckItem[]
}

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? null
const emailFrom = process.env.EMAIL_FROM ?? null
const emailDomain = emailFrom?.match(/@([^>\s]+)/)?.[1] ?? null
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? null
const supabaseProjectRef = supabaseUrl?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1] ?? null
const environment = process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? 'unknown'

export default async function AdminSettingsPage() {
  const { supabase } = await requireAdmin('/admin/configuracoes')
  const { count: productCount, error: databaseError } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })

  const providers: Provider[] = [
    {
      id: 'supabase',
      title: 'Supabase',
      description: 'Banco, autenticação, storage e políticas de acesso.',
      icon: Cloud,
      href: supabaseProjectRef
        ? `https://supabase.com/dashboard/project/${supabaseProjectRef}`
        : 'https://supabase.com/dashboard',
      linkLabel: 'Abrir projeto',
      items: [
        {
          label: 'URL do projeto',
          configured: Boolean(supabaseUrl),
          value: supabaseProjectRef ? `Projeto ${supabaseProjectRef}` : undefined,
        },
        { label: 'Chave anônima', configured: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) },
        {
          label: 'Service role',
          configured: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
          hint: 'Usada apenas no servidor para operações administrativas.',
        },
      ],
    },
    {
      id: 'email',
      title: 'E-mail / Resend',
      description: 'Envio transacional, contato e domínio verificado.',
      icon: Mail,
      href: 'https://resend.com/domains',
      linkLabel: 'Abrir domínios',
      items: [
        {
          label: 'Chave de envio',
          configured: Boolean(process.env.RESEND_API_KEY),
        },
        {
          label: 'Remetente',
          configured: Boolean(emailFrom),
          value: emailFrom ?? undefined,
        },
        {
          label: 'Destino do contato',
          configured: Boolean(brand.supportEmail),
          value: brand.supportEmail,
        },
        {
          label: 'Domínio do remetente',
          configured: Boolean(emailDomain),
          value: emailDomain ?? undefined,
          hint: 'Domínio temporário até o registro do domínio definitivo.',
        },
      ],
    },
    {
      id: 'payments',
      title: 'Mercado Pago',
      description: 'Pix, cartão, webhook e conciliação de pedidos.',
      icon: CreditCard,
      href: 'https://www.mercadopago.com.br/developers/panel',
      linkLabel: 'Abrir developers',
      items: [
        {
          label: 'Access token',
          configured: Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN),
        },
        {
          label: 'Public key',
          configured: Boolean(process.env.NEXT_PUBLIC_MERCADO_PAGO_PUBLIC_KEY),
        },
        {
          label: 'Webhook secret',
          configured: Boolean(process.env.MERCADO_PAGO_WEBHOOK_SECRET),
        },
      ],
    },
    {
      id: 'stream',
      title: 'Cloudflare Stream',
      description: 'Upload, assinatura e entrega das videoaulas.',
      icon: Video,
      href: 'https://dash.cloudflare.com/',
      linkLabel: 'Abrir Cloudflare',
      items: [
        {
          label: 'Account ID',
          configured: Boolean(process.env.CLOUDFLARE_ACCOUNT_ID),
        },
        {
          label: 'API token',
          configured: Boolean(process.env.CLOUDFLARE_STREAM_API_TOKEN),
        },
        {
          label: 'Signing key ID',
          configured: Boolean(process.env.CLOUDFLARE_STREAM_SIGNING_KEY_ID),
        },
        {
          label: 'Chave privada de assinatura',
          configured: Boolean(process.env.CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64),
        },
        {
          label: 'Customer code público',
          configured: Boolean(process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_CUSTOMER_CODE),
        },
      ],
    },
    {
      id: 'infra',
      title: 'Aplicação e infraestrutura',
      description: 'URL pública, cron, observabilidade e ambiente Vercel.',
      icon: Server,
      href: 'https://vercel.com/dashboard',
      linkLabel: 'Abrir Vercel',
      items: [
        {
          label: 'URL pública',
          configured: Boolean(appUrl),
          value: appUrl ?? undefined,
        },
        {
          label: 'Cron secret',
          configured: Boolean(process.env.CRON_SECRET),
        },
        {
          label: 'Sentry DSN',
          configured: Boolean(process.env.SENTRY_DSN),
          hint: 'Opcional para o funcionamento atual.',
          optional: true,
        },
        {
          label: 'Ambiente',
          configured: true,
          value: environment,
        },
      ],
    },
  ]

  const allItems = providers.flatMap((provider) => provider.items)
  const requiredItems = allItems.filter((item) => !item.optional)
  const configured = requiredItems.filter((item) => item.configured).length
  const missing = requiredItems.length - configured

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>SISTEMA</span>
          <h1 className={adminStyles.title}>Configurações</h1>
          <p className={adminStyles.description}>
            Diagnóstico do ambiente e links para os painéis externos. Segredos não são
            exibidos nem editados aqui.
          </p>
        </div>
      </header>

      <div className={`ds-alert ds-alert--info ${styles.note}`} role="status">
        <Server size={16} aria-hidden="true" />
        <span>
          Variáveis sensíveis continuam no <code>.env.local</code> e na Vercel. Para alterar
          uma integração, atualize o painel externo correspondente e faça um novo deploy.
        </span>
      </div>

      <section className={adminStyles.statsGrid} aria-label="Resumo da configuração">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{configured}</strong>
          <span className={adminStyles.statLabel}>Verificações prontas</span>
          <span className={adminStyles.statHint}>{requiredItems.length} itens obrigatórios</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <XCircle size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{missing}</strong>
          <span className={adminStyles.statLabel}>Pendências</span>
          <span className={adminStyles.statHint}>Itens sem variável configurada</span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Cloud size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>
            {databaseError ? 'Falha' : 'Online'}
          </strong>
          <span className={adminStyles.statLabel}>Banco de dados</span>
          <span className={adminStyles.statHint}>
            {databaseError ? 'Não foi possível consultar produtos' : `${productCount ?? 0} produtos`}
          </span>
        </article>
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <Server size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{environment}</strong>
          <span className={adminStyles.statLabel}>Ambiente</span>
          <span className={adminStyles.statHint}>Definido pela Vercel/Node</span>
        </article>
      </section>

      <div className={styles.grid}>
        {providers.map((provider) => {
          const Icon = provider.icon

          return (
            <section key={provider.id} className={styles.card} aria-label={provider.title}>
              <header className={styles.cardHead}>
                <span className={styles.icon}>
                  <Icon size={17} aria-hidden="true" />
                </span>
                <div>
                  <h2>{provider.title}</h2>
                  <p>{provider.description}</p>
                </div>
                <a href={provider.href} target="_blank" rel="noreferrer" className={styles.external}>
                  {provider.linkLabel} <ExternalLink size={12} aria-hidden="true" />
                </a>
              </header>

              <ul className={styles.list}>
                {provider.items.map((item) => (
                  <li key={item.label} className={styles.item}>
                    <span
                      className={`${styles.statusIcon} ${
                        item.configured ? styles.ok : styles.missing
                      }`}
                    >
                      {item.configured ? (
                        <CheckCircle2 size={14} aria-hidden="true" />
                      ) : (
                        <XCircle size={14} aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <strong>{item.label}</strong>
                      {item.value ? <span className={styles.value}>{item.value}</span> : null}
                      <span className={styles.hint}>
                        {item.configured ? 'Configurado' : 'Ausente'}
                        {item.hint ? ` · ${item.hint}` : ''}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <p className={styles.footerNote}>
        Este diagnóstico não testa credenciais de terceiros. Ele verifica presença de
        configuração e conexão básica com o banco. Pagamentos, e-mails e vídeos devem ser
        validados nos respectivos painéis.
      </p>
    </>
  )
}
