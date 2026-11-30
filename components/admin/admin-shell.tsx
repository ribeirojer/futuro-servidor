'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import {
  BookOpen,
  ChartNoAxesCombined,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Package,
  ReceiptText,
  ScrollText,
  Settings,
  Star,
  TicketPercent,
  UserCog,
  Users,
} from 'lucide-react'
import { signOut } from '@/lib/auth/actions'
import { brand } from '@/lib/brand'
import styles from './admin.module.css'

type AdminSection =
  | 'visao'
  | 'cursos'
  | 'produtos'
  | 'alunos'
  | 'usuarios'
  | 'pedidos'
  | 'cupons'
  | 'relatorios'
  | 'suporte'
  | 'auditoria'
  | 'avaliacoes'
  | 'configuracoes'

const navItems: Array<{
  id: AdminSection
  label: string
  href: string
  icon: typeof BookOpen
}> = [
  { id: 'visao', label: 'Visão geral', href: '/admin', icon: LayoutDashboard },
  { id: 'cursos', label: 'Cursos e aulas', href: '/admin/cursos', icon: BookOpen },
  { id: 'produtos', label: 'Produtos', href: '/admin/produtos', icon: Package },
  { id: 'alunos', label: 'Alunos', href: '/admin/alunos', icon: Users },
  { id: 'usuarios', label: 'Usuários', href: '/admin/usuarios', icon: UserCog },
  { id: 'pedidos', label: 'Pedidos', href: '/admin/pedidos', icon: ReceiptText },
  { id: 'cupons', label: 'Cupons', href: '/admin/cupons', icon: TicketPercent },
  {
    id: 'relatorios',
    label: 'Relatórios',
    href: '/admin/relatorios',
    icon: ChartNoAxesCombined,
  },
  { id: 'suporte', label: 'Suporte', href: '/admin/suporte', icon: LifeBuoy },
  { id: 'auditoria', label: 'Auditoria', href: '/admin/auditoria', icon: ScrollText },
  { id: 'avaliacoes', label: 'Avaliações', href: '/admin/avaliacoes', icon: Star },
  {
    id: 'configuracoes',
    label: 'Configurações',
    href: '/admin/configuracoes',
    icon: Settings,
  },
]

export function AdminShell({
  user,
  pendingReviews = 0,
  children,
}: {
  user: { name: string; email: string }
  pendingReviews?: number
  children: ReactNode
}) {
  const pathname = usePathname()
  const mobileNavRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const nav = mobileNavRef.current
    const current = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname])

  const active: AdminSection = pathname.startsWith('/admin/cursos')
    ? 'cursos'
    : pathname.startsWith('/admin/produtos')
      ? 'produtos'
      : pathname.startsWith('/admin/alunos')
        ? 'alunos'
        : pathname.startsWith('/admin/usuarios')
          ? 'usuarios'
          : pathname.startsWith('/admin/pedidos')
            ? 'pedidos'
            : pathname.startsWith('/admin/cupons')
              ? 'cupons'
              : pathname.startsWith('/admin/relatorios')
                ? 'relatorios'
                : pathname.startsWith('/admin/suporte')
                  ? 'suporte'
                  : pathname.startsWith('/admin/auditoria')
                    ? 'auditoria'
                    : pathname.startsWith('/admin/avaliacoes')
                      ? 'avaliacoes'
                      : pathname.startsWith('/admin/configuracoes')
                        ? 'configuracoes'
                        : 'visao'
  const section =
    active === 'cursos'
      ? 'Cursos e aulas'
      : active === 'produtos'
        ? 'Produtos'
        : active === 'alunos'
          ? 'Alunos'
          : active === 'usuarios'
            ? 'Usuários'
            : active === 'pedidos'
              ? 'Pedidos'
              : active === 'cupons'
                ? 'Cupons'
                : active === 'relatorios'
                  ? 'Relatórios'
                  : active === 'suporte'
                    ? 'Suporte'
                    : active === 'auditoria'
                      ? 'Auditoria'
                      : active === 'avaliacoes'
                        ? 'Avaliações'
                        : active === 'configuracoes'
                          ? 'Configurações'
                          : 'Visão geral'

  const initials =
    user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'FS'

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brand} aria-label={`${brand.name} — admin`}>
          <span className={styles.brandMark}>
            <Image src="/brand/monogram.svg" alt="" width={26} height={26} priority />
          </span>
          <span className={styles.brandText}>
            <strong>{brand.wordmark}.</strong>
            <small>PAINEL DE CONTEÚDO</small>
          </span>
        </Link>

        <span className={styles.navLabel}>ADMINISTRAÇÃO</span>
        <nav className={styles.nav} aria-label="Painel administrativo">
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? 'page' : undefined}
                className={`${styles.navItem} ${active === item.id ? styles.navItemActive : ''}`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'avaliacoes' && pendingReviews > 0 ? (
                  <span className={styles.navCount}>{pendingReviews}</span>
                ) : null}
              </Link>
            )
          })}
        </nav>

        <div className={styles.sidebarBottom}>
          <div className={styles.siteLinks}>
            <Link href="/app" className={styles.siteLink}>
              <GraduationCap size={14} aria-hidden="true" /> Área do aluno
            </Link>
            <Link href="/" className={styles.siteLink} target="_blank">
              <ExternalLink size={14} aria-hidden="true" /> Ver site
            </Link>
          </div>

          <div className={styles.profile}>
            <span className={styles.avatar}>{initials}</span>
            <span className={styles.profileText}>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </div>
          <form action={signOut}>
            <button type="submit" className={styles.signOut}>
              <LogOut size={13} aria-hidden="true" /> Sair da conta
            </button>
          </form>
        </div>
      </aside>

      <div className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.breadcrumb}>
            <span>Admin</span>
            <span aria-hidden="true">/</span>
            <strong>{section}</strong>
          </div>
          <span className={styles.badge}>PAINEL INTERNO</span>
        </header>

        <nav
          ref={mobileNavRef}
          className={styles.mobileNav}
          aria-label="Painel administrativo no celular"
        >
          {navItems.map(item => {
            const Icon = item.icon
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active === item.id ? 'page' : undefined}
                className={`${styles.navItem} ${active === item.id ? styles.navItemActive : ''}`}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === 'avaliacoes' && pendingReviews > 0 ? (
                  <span className={styles.navCount}>{pendingReviews}</span>
                ) : null}
              </Link>
            )
          })}
        </nav>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}
