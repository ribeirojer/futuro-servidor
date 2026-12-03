import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  ArrowLeft,
  Bell,
  BookOpen,
  FileText,
  Home,
  LifeBuoy,
  LogOut,
  ReceiptText,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { signOut } from '@/lib/auth/actions'
import { brand } from '@/lib/brand'
import styles from './student-shell.module.css'

type Section =
  | 'sala'
  | 'pacotes'
  | 'materiais'
  | 'pedidos'
  | 'notificacoes'
  | 'suporte'
  | 'seguranca'
  | 'perfil'

type NavItem = { id: Section; label: string; href: string; icon: typeof BookOpen }

const navGroups: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Estudar',
    items: [
      { id: 'sala', label: 'Sala de estudos', href: '/app', icon: BookOpen },
      { id: 'pacotes', label: 'Meus pacotes', href: '/app/meus-pacotes', icon: Home },
      { id: 'materiais', label: 'Materiais', href: '/app/materiais', icon: FileText },
    ],
  },
  {
    label: 'Minha conta',
    items: [
      { id: 'pedidos', label: 'Pedidos', href: '/app/pedidos', icon: ReceiptText },
      { id: 'notificacoes', label: 'Notificações', href: '/app/notificacoes', icon: Bell },
      { id: 'perfil', label: 'Meu perfil', href: '/app/perfil', icon: UserRound },
      { id: 'seguranca', label: 'Segurança', href: '/app/seguranca', icon: ShieldCheck },
    ],
  },
  {
    label: 'Ajuda',
    items: [{ id: 'suporte', label: 'Suporte', href: '/app/suporte', icon: LifeBuoy }],
  },
]

export function StudentShell({
  user,
  active,
  section,
  backHref,
  backLabel,
  children,
}: {
  user: { name: string; email: string }
  active: Section
  section: string
  backHref?: string
  backLabel?: string
  children: ReactNode
}) {
  const initials =
    user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'FS'

  const renderNavItem = (item: NavItem) => {
    const Icon = item.icon
    return (
      <Link
        key={item.id}
        href={item.href}
        className={`${styles.navItem} ${active === item.id ? styles.navItemActive : ''}`}
      >
        <Icon size={17} aria-hidden="true" />
        <span>{item.label}</span>
      </Link>
    )
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <Link href="/app" className={styles.brand} aria-label={`${brand.name} — área do aluno`}>
          <span className={styles.brandMark}>
            <Image src="/brand/monogram.svg" alt="" width={26} height={26} priority />
          </span>
          <span>
            <strong>{brand.wordmark}.</strong>
            <small>{brand.descriptor.toUpperCase()}</small>
          </span>
        </Link>

        <div className={styles.navGroups}>
          {navGroups.map((group) => (
            <div key={group.label} className={styles.navGroup}>
              <span className={styles.navLabel}>{group.label}</span>
              <nav className={styles.nav} aria-label={`Área do aluno — ${group.label}`}>
                {group.items.map(renderNavItem)}
              </nav>
            </div>
          ))}
        </div>

        <div className={styles.sidebarBottom}>
          <Link href="/app/perfil" className={styles.profile}>
            <span className={styles.avatar}>{initials}</span>
            <span className={styles.profileText}>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </Link>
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
            {backHref ? (
              <Link href={backHref} className={styles.back}>
                <ArrowLeft size={13} aria-hidden="true" /> {backLabel ?? 'Voltar'}
              </Link>
            ) : (
              <span>
                Meus estudos <span aria-hidden="true">/</span> <strong>{section}</strong>
              </span>
            )}
          </div>
          <div className={styles.topUser}>
            <span>{user.name}</span>
            <span className={styles.topAvatar}>{initials}</span>
          </div>
        </header>

        <nav className={styles.mobileNav} aria-label="Área do aluno no celular">
          {navGroups.map((group) => (
            <div key={group.label} className={styles.mobileGroup}>
              <span className={styles.mobileGroupLabel}>{group.label}</span>
              {group.items.map(renderNavItem)}
            </div>
          ))}
        </nav>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  )
}
