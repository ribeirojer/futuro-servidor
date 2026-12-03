import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Lexend, Newsreader } from 'next/font/google'
import { brand } from '@/lib/brand'
import './globals.css'
import './design-system.css'

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-lexend',
  display: 'swap',
})

const newsreader = Newsreader({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  applicationName: brand.name,
  title: {
    default: `${brand.name} — Preparação para Concursos Públicos`,
    template: `%s · ${brand.name}`,
  },
  description: brand.description,
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: brand.name,
    title: `${brand.name} — Preparação para Concursos Públicos`,
    description: brand.description,
    url: brand.url,
    images: [
      {
        url: '/brand/og.png',
        width: 1200,
        height: 630,
        alt: `${brand.name} — ${brand.tagline}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f7fb' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
}

const baseUrl = brand.url.replace(/\/$/, '')

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'EducationalOrganization',
      '@id': `${baseUrl}/#organization`,
      name: brand.name,
      alternateName: brand.wordmark,
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/brand/monogram-512.png`,
        width: 512,
        height: 512,
      },
      image: `${baseUrl}/brand/og.png`,
      description: brand.description,
      slogan: brand.tagline,
      email: brand.supportEmail,
      areaServed: {
        '@type': 'Country',
        name: 'Brasil',
      },
      knowsLanguage: 'pt-BR',
      founder: {
        '@type': 'Person',
        name: 'Eduardo Ribeiro',
        jobTitle: 'Fundador e desenvolvedor',
        url: `${baseUrl}/sobre`,
        sameAs: ['https://github.com/ribeirojer'],
      },
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: brand.supportEmail,
        url: `${baseUrl}/contato`,
        availableLanguage: ['pt-BR'],
      },
      publishingPrinciples: `${baseUrl}/como-produzimos`,
    },
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: baseUrl,
      name: brand.name,
      description: brand.description,
      inLanguage: 'pt-BR',
      publisher: {
        '@id': `${baseUrl}/#organization`,
      },
    },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${lexend.variable} ${newsreader.variable}`}>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
