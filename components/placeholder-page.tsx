import Link from 'next/link'
import Image from 'next/image'
import type { CSSProperties, ReactNode } from 'react'
import { brand } from '@/lib/brand'

type PlaceholderPageProps = {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}

const linkStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: 40,
  padding: '0 16px',
  border: `1px solid ${brand.colors.border}`,
  borderRadius: 8,
  background: brand.colors.surfaceStrong,
  color: brand.colors.text,
  fontSize: 12,
  fontWeight: 600,
  textDecoration: 'none',
}

export function PlaceholderPage({ eyebrow, title, description, children }: PlaceholderPageProps) {
  return (
    <main
      style={{
        minHeight: '100dvh',
        boxSizing: 'border-box',
        display: 'grid',
        placeItems: 'center',
        padding: 'clamp(20px, 5vw, 48px)',
        background: `radial-gradient(ellipse at 78% 8%, #1d3c67 0, transparent 45%), ${brand.colors.background}`,
        color: brand.colors.text,
        fontFamily: 'Lexend, system-ui, sans-serif',
      }}
    >
      <section
        style={{
          width: 'min(680px, 100%)',
          boxSizing: 'border-box',
          padding: 'clamp(24px, 4vw, 40px)',
          border: `1px solid ${brand.colors.border}`,
          borderRadius: 14,
          background: brand.colors.surface,
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.35)',
        }}
      >
        <Image
          src="/brand/logo-dark.svg"
          alt="Futuro Servidor — Escola de Concursos"
          width={355}
          height={100}
          style={{ display: 'block', width: 300, height: 'auto', marginBottom: 24 }}
        />
        <span
          style={{
            color: '#8fa9cc',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '1.4px',
          }}
        >
          {eyebrow}
        </span>
        <h1
          style={{
            margin: '12px 0 10px',
            fontSize: 'clamp(26px, 4vw, 38px)',
            lineHeight: 1.1,
            letterSpacing: '-1px',
          }}
        >
          {title}
        </h1>
        <p style={{ margin: 0, color: brand.colors.muted, fontSize: 14, lineHeight: 1.7 }}>
          {description}
        </p>
        {children}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 26 }}>
          <Link href="/" style={linkStyle}>
            Voltar para a home
          </Link>
        </div>
      </section>
    </main>
  )
}
