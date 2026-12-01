/**
 * Tokens do design system traduzidos para e-mail.
 *
 * Clientes de e-mail não aceitam `var(--ds-*)`, então os valores semânticos
 * são fixados em hex. A fonte de verdade continua sendo `app/design-system.css`
 * (tema escuro) e `lib/brand.ts` para os valores da marca.
 */
import { brand } from '@/lib/brand'

export const emailTheme = {
  colors: {
    canvas: '#080E18',
    surface: '#141F32',
    surfaceMuted: '#1A2A42',
    header: brand.colors.background,
    borderSubtle: '#29384C',
    text: '#F8FAFC',
    textStrong: '#FFFFFF',
    textMuted: '#CBD5E1',
    textSubtle: '#94A3B8',
    textOnDark: '#F8FAFC',
    textOnDarkSubtle: '#94A3B8',
    accent: brand.colors.accent,
    accentContrast: '#0B1220',
    // blue-400 garante AA sobre surface e surface-raised no tema escuro.
    link: '#60A5FA',
    badgeAccentBorder: '#643C28',
    badgeAccentBackground: '#262630',
    badgeAccentText: '#FDBA74',
  },
  font: {
    sans: "'Lexend', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  radius: {
    xs: '4px',
    md: '10px',
    lg: '14px',
    pill: '999px',
  },
  width: '560px',
} as const
