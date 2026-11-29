import type { Metadata } from 'next'
import Link from 'next/link'
import {
  CalendarClock,
  CheckCircle2,
  Info,
  Plus,
  RefreshCw,
  TicketPercent,
} from 'lucide-react'
import { EmptyState } from '@/components/patterns/state-panel'
import { requireAdmin } from '@/lib/auth/admin'
import type { Database } from '@/lib/database.types'
import { formatBRL } from '@/lib/format'
import {
  couponStatusLabels,
  couponStatusTones,
  getCouponStatus,
  todayInput,
  toDateInput,
} from '@/lib/admin/coupons'
import {
  createCouponAction,
  toggleCouponAction,
  updateCouponAction,
} from '@/lib/admin/coupon-actions'
import adminStyles from '@/components/admin/admin.module.css'
import styles from './cupons.module.css'

export const metadata: Metadata = {
  title: 'Cupons',
}

type CouponRow = Database['public']['Tables']['coupons']['Row']
type CouponStatus = ReturnType<typeof getCouponStatus>

type CouponFilter = {
  id: string
  label: string
  statuses: CouponStatus[] | null
}

const filters: CouponFilter[] = [
  { id: 'todos', label: 'Todos', statuses: null },
  { id: 'active', label: 'Ativos', statuses: ['active'] },
  { id: 'scheduled', label: 'Agendados', statuses: ['scheduled'] },
  { id: 'closed', label: 'Encerrados', statuses: ['expired', 'exhausted', 'inactive'] },
]

const statusPriority: Record<CouponStatus, number> = {
  active: 0,
  scheduled: 1,
  exhausted: 2,
  expired: 3,
  inactive: 4,
}

const shortDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'America/Sao_Paulo',
})

function CouponFields({ coupon }: { coupon?: CouponRow }) {
  return (
    <div className={adminStyles.formGrid}>
      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Código *</span>
        <input
          name="code"
          className={adminStyles.input}
          defaultValue={coupon?.code ?? ''}
          placeholder="FUTURO10"
          maxLength={32}
          autoComplete="off"
          required
        />
        <span className={adminStyles.hint}>
          Letras, números e hífens. O código é salvo em maiúsculas.
        </span>
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Desconto (%) *</span>
        <input
          name="value"
          className={adminStyles.input}
          type="number"
          min={1}
          max={100}
          step={1}
          defaultValue={coupon?.value ?? ''}
          placeholder="10"
          required
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Valor mínimo (R$)</span>
        <input
          name="min_total"
          className={adminStyles.input}
          type="number"
          min={0}
          step="0.01"
          defaultValue={coupon ? (coupon.min_total_cents / 100).toFixed(2) : ''}
          placeholder="0,00"
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Limite de usos</span>
        <input
          name="max_redemptions"
          className={adminStyles.input}
          type="number"
          min={1}
          step={1}
          defaultValue={coupon?.max_redemptions ?? ''}
          placeholder="Ilimitado"
        />
        <span className={adminStyles.hint}>Deixe vazio para não limitar.</span>
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Válido a partir de *</span>
        <input
          name="valid_from"
          className={adminStyles.input}
          type="date"
          defaultValue={coupon ? toDateInput(coupon.valid_from) : todayInput()}
          required
        />
      </label>

      <label className={adminStyles.field}>
        <span className={adminStyles.label}>Válido até</span>
        <input
          name="valid_until"
          className={adminStyles.input}
          type="date"
          defaultValue={coupon?.valid_until ? toDateInput(coupon.valid_until) : ''}
        />
        <span className={adminStyles.hint}>Inclui o dia inteiro. Vazio = sem data final.</span>
      </label>

      {!coupon ? (
        <label className={`${adminStyles.checkboxRow} ${adminStyles.fieldWide}`}>
          <input type="checkbox" name="is_active" defaultChecked />
          Criar como cupom ativo
        </label>
      ) : (
        <p className={`${adminStyles.hint} ${adminStyles.fieldWide}`}>
          O status é alterado pelo botão Ativar/Desativar. Datas e limite valem para novas
          cotações; usos já registrados não são alterados.
        </p>
      )}
    </div>
  )
}

export default async function AdminCouponsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; erro?: string; salvo?: string }>
}) {
  const { supabase } = await requireAdmin('/admin/cupons')
  const params = await searchParams
  const activeFilter = filters.find((filter) => filter.id === params.status) ?? filters[0]

  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    throw new Error('Não foi possível carregar os cupons.')
  }

  const coupons = (data ?? [])
    .map((coupon) => ({
      ...coupon,
      status: getCouponStatus(coupon),
    }))
    .sort((a, b) => {
      const priority = statusPriority[a.status] - statusPriority[b.status]
      if (priority !== 0) return priority
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  const visibleCoupons = coupons.filter(
    (coupon) => !activeFilter.statuses || activeFilter.statuses.includes(coupon.status)
  )
  const activeCount = coupons.filter((coupon) => coupon.status === 'active').length
  const scheduledCount = coupons.filter((coupon) => coupon.status === 'scheduled').length
  const totalRedemptions = coupons.reduce((total, coupon) => total + coupon.redemptions, 0)

  return (
    <>
      <header className={adminStyles.pageHead}>
        <div>
          <span className={adminStyles.eyebrow}>COMERCIAL</span>
          <h1 className={adminStyles.title}>Cupons</h1>
          <p className={adminStyles.description}>
            Crie descontos percentuais, acompanhe usos e controle validade. O checkout valida
            código, prazo, limite e valor mínimo no servidor.
          </p>
        </div>
      </header>

      {params.erro ? <p className={adminStyles.errorBox}>{params.erro}</p> : null}
      {params.salvo ? <p className={adminStyles.successBox}>{params.salvo}</p> : null}

      <section className={adminStyles.statsGrid} aria-label="Resumo dos cupons">
        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <TicketPercent size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{coupons.length}</strong>
          <span className={adminStyles.statLabel}>Cupons</span>
          <span className={adminStyles.statHint}>Cadastrados no sistema</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CheckCircle2 size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{activeCount}</strong>
          <span className={adminStyles.statLabel}>Ativos</span>
          <span className={adminStyles.statHint}>Válidos e dentro do limite</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <CalendarClock size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{scheduledCount}</strong>
          <span className={adminStyles.statLabel}>Agendados</span>
          <span className={adminStyles.statHint}>Começam em uma data futura</span>
        </article>

        <article className={adminStyles.statCard}>
          <span className={adminStyles.statIcon}>
            <RefreshCw size={15} aria-hidden="true" />
          </span>
          <strong className={adminStyles.statValue}>{totalRedemptions}</strong>
          <span className={adminStyles.statLabel}>Usos registrados</span>
          <span className={adminStyles.statHint}>Somatório de resgates dos cupons</span>
        </article>
      </section>

      <section className={`${adminStyles.panel} ${styles.createPanel}`}>
        <header className={adminStyles.panelHead}>
          <div>
            <h2 className={adminStyles.panelTitle}>
              <Plus size={13} aria-hidden="true" /> Novo cupom
            </h2>
            <p className={adminStyles.panelText}>
              Desconto percentual simples, sem empilhamento. O código é normalizado para
              maiúsculas.
            </p>
          </div>
        </header>
        <div className={adminStyles.panelBody}>
          <form action={createCouponAction} className={adminStyles.form} aria-label="Novo cupom">
            <CouponFields />
            <div className={adminStyles.formActions}>
              <button type="submit" className={adminStyles.primaryButton}>
                <Plus size={14} aria-hidden="true" /> Criar cupom
              </button>
            </div>
          </form>
        </div>
      </section>

      {coupons.length === 0 ? (
        <div className={styles.empty}>
          <EmptyState
            icon={<TicketPercent size={20} aria-hidden="true" />}
            title="Nenhum cupom cadastrado."
            description="Crie o primeiro cupom no formulário acima para liberar descontos no checkout."
          />
        </div>
      ) : (
        <>
          <nav className={styles.filters} aria-label="Filtrar cupons">
            {filters.map((filter) => {
              const active = filter.id === activeFilter.id

              return (
                <Link
                  key={filter.id}
                  href={filter.id === 'todos' ? '/admin/cupons' : `/admin/cupons?status=${filter.id}`}
                  className={`${styles.filter} ${active ? styles.filterActive : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {filter.label}
                </Link>
              )
            })}
          </nav>

          {visibleCoupons.length === 0 ? (
            <EmptyState
              kind="search"
              icon={<TicketPercent size={20} aria-hidden="true" />}
              title="Nenhum cupom neste filtro."
              description="Troque o filtro para ver os outros cupons."
              action={
                <Link href="/admin/cupons" className="ds-button ds-button--secondary ds-button--sm">
                  Ver todos os cupons
                </Link>
              }
            />
          ) : (
            <div className={styles.list}>
              {visibleCoupons.map((coupon) => {
                const usagePercent =
                  coupon.max_redemptions !== null
                    ? Math.min(
                        100,
                        Math.round((coupon.redemptions / coupon.max_redemptions) * 100)
                      )
                    : null

                return (
                  <article key={coupon.id} className={styles.coupon}>
                    <div className={styles.couponTop}>
                      <div>
                        <span className={styles.code}>{coupon.code}</span>
                        <span className={styles.couponMeta}>
                          Criado em {shortDate.format(new Date(coupon.created_at))}
                        </span>
                      </div>
                      <span className={`ds-badge ds-badge--${couponStatusTones[coupon.status]}`}>
                        {couponStatusLabels[coupon.status]}
                      </span>
                    </div>

                    <dl className={styles.meta}>
                      <div>
                        <dt>Desconto</dt>
                        <dd>{coupon.value}%</dd>
                      </div>
                      <div>
                        <dt>Valor mínimo</dt>
                        <dd>
                          {coupon.min_total_cents > 0
                            ? formatBRL(coupon.min_total_cents)
                            : 'Sem mínimo'}
                        </dd>
                      </div>
                      <div>
                        <dt>Usos</dt>
                        <dd>
                          {coupon.max_redemptions === null
                            ? `${coupon.redemptions} / ilimitado`
                            : `${coupon.redemptions} / ${coupon.max_redemptions}`}
                        </dd>
                      </div>
                      <div>
                        <dt>Validade</dt>
                        <dd>
                          {shortDate.format(new Date(coupon.valid_from))}
                          {coupon.valid_until
                            ? ` — ${shortDate.format(new Date(coupon.valid_until))}`
                            : ' — sem data final'}
                        </dd>
                      </div>
                    </dl>

                    {usagePercent !== null ? (
                      <div className={styles.usage}>
                        <div className="ds-progress" aria-hidden="true">
                          <span style={{ width: `${usagePercent}%` }} />
                        </div>
                        <span>{usagePercent}% do limite utilizado</span>
                      </div>
                    ) : null}

                    <div className={styles.actions}>
                      <form
                        action={toggleCouponAction}
                        aria-label={`Alterar status do cupom ${coupon.code}`}
                      >
                        <input type="hidden" name="couponId" value={coupon.id} />
                        <input
                          type="hidden"
                          name="next"
                          value={coupon.status === 'inactive' ? 'true' : 'false'}
                        />
                        <button type="submit" className={adminStyles.secondaryButton}>
                          {coupon.status === 'inactive' ? 'Ativar' : 'Desativar'}
                        </button>
                      </form>
                    </div>

                    <details className={styles.edit}>
                      <summary>Editar cupom</summary>
                      <form
                        action={updateCouponAction}
                        className={adminStyles.form}
                        aria-label={`Editar cupom ${coupon.code}`}
                      >
                        <input type="hidden" name="couponId" value={coupon.id} />
                        <CouponFields coupon={coupon} />
                        <div className={adminStyles.formActions}>
                          <button type="submit" className={adminStyles.primaryButton}>
                            Salvar alterações
                          </button>
                        </div>
                      </form>
                    </details>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}

      <p className={styles.footerNote}>
        <Info size={13} aria-hidden="true" />
        Cupons são percentuais simples, sem empilhamento. Alterar um cupom já usado não
        recalcula pedidos anteriores.
      </p>
    </>
  )
}
