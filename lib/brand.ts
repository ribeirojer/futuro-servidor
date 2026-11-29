/**
 * Configuração central da marca.
 *
 * A marca é "Futuro Servidor". Alterações de nome, tagline, domínio,
 * e-mail e cores devem passar por este arquivo.
 */
export const brand = {
  name: 'Futuro Servidor',
  wordmark: 'futuro servidor',
  descriptor: 'Escola de concursos',
  tagline: 'A aprovação é o começo.',
  description:
    'Preparação para concursos públicos com aulas em vídeo, materiais de apoio e acompanhamento de progresso.',
  url: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  domain: 'futuroservidor.com.br',
  emailDomain: 'flashcardspro.com.br',
  supportEmail: 'contato@flashcardspro.com.br',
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
