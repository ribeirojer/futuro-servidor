/**
 * Configuração central da marca.
 *
 * "Trilha" é um nome provisório. Quando a marca fechar, altere apenas este
 * arquivo (nome, tagline, domínio, e-mail e cores) para refletir em todo o app.
 */
export const brand = {
  name: 'Trilha',
  tagline: 'Sua aprovação tem um caminho.',
  description:
    'Pacotes preparatórios para concursos públicos com aulas em vídeo, materiais de apoio e acompanhamento de progresso.',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  supportEmail: 'contato@trilha.local',
  colors: {
    background: '#0f172a',
    surface: '#141f32',
    surfaceStrong: '#1a2a42',
    border: '#29384c',
    primary: '#2563eb',
    accent: '#f97316',
    success: '#40c891',
    text: '#e7edf7',
    muted: '#98a7bb',
  },
} as const
