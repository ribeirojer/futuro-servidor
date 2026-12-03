const INTERNAL_ORIGIN = 'https://futuro-servidor.invalid'

/**
 * Keeps post-login navigation inside the app.
 *
 * Accepts only root-relative paths, rejecting protocol-relative URLs,
 * backslashes and control characters used to smuggle another origin.
 */
export function safeNext(value: unknown, fallback = '/app') {
  if (typeof value !== 'string') return fallback

  const candidate = value.trim()
  if (!candidate || candidate.length > 2048) return fallback
  if (!candidate.startsWith('/') || candidate.startsWith('//')) return fallback
  if (candidate.includes('\\') || /[\u0000-\u001f\u007f]/.test(candidate)) return fallback
  if (/^\/(?:%2f|%5c)/i.test(candidate)) return fallback

  try {
    const url = new URL(candidate, INTERNAL_ORIGIN)
    if (url.origin !== INTERNAL_ORIGIN) return fallback

    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
