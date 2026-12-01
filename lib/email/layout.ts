import { brand } from '@/lib/brand'
import { emailTheme } from './theme'

const { colors, font, radius, width } = emailTheme

export function emailAppUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL ?? brand.url).replace(/\/$/, '')
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

export function emailStrong(value: string) {
  return `<strong style="font-weight:600;color:${colors.textStrong};">${escapeHtml(value)}</strong>`
}

export function emailLink(href: string, label: string) {
  return `<a href="${escapeHtml(href)}" style="color:${colors.link};text-decoration:underline;">${escapeHtml(label)}</a>`
}

export function emailParagraph(html: string) {
  return `<p style="margin:0 0 16px;font-family:${font.sans};font-size:16px;line-height:1.7;color:${colors.textMuted};">${html}</p>`
}

export function emailCaption(html: string) {
  return `<p style="margin:12px 0 0;font-family:${font.sans};font-size:14px;line-height:1.6;color:${colors.textSubtle};">${html}</p>`
}

export function emailButton(href: string, label: string) {
  return `
    <div style="padding:8px 0 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td align="center" bgcolor="${colors.accent}" style="border-radius:${radius.md};mso-padding-alt:12px 18px;">
            <a href="${escapeHtml(href)}" target="_blank" style="display:inline-block;padding:12px 18px;font-family:${font.sans};font-size:16px;font-weight:600;line-height:20px;color:${colors.accentContrast};text-decoration:none;border-radius:${radius.md};">${escapeHtml(label)}</a>
          </td>
        </tr>
      </table>
    </div>
  `
}

export function emailBadge(label: string) {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
      <tr>
        <td style="padding:6px 9px;border:1px solid ${colors.badgeAccentBorder};border-radius:${radius.xs};background:${colors.badgeAccentBackground};font-family:${font.sans};font-size:12px;font-weight:600;line-height:1;color:${colors.badgeAccentText};">
          <span style="display:inline-block;width:5px;height:5px;border-radius:${radius.pill};background:${colors.badgeAccentText};vertical-align:middle;"></span>
          <span style="vertical-align:middle;padding-left:6px;">${escapeHtml(label)}</span>
        </td>
      </tr>
    </table>
  `
}

export function emailDetails(rows: Array<{ label: string; value: string }>) {
  const content = rows
    .map((row, index) => {
      const divider =
        index < rows.length - 1 ? `border-bottom:1px solid ${colors.borderSubtle};` : ''

      return `
        <tr>
          <td class="email-detail-label" style="padding:12px 0;${divider}font-family:${font.sans};font-size:14px;line-height:1.5;color:${colors.textSubtle};">${escapeHtml(row.label)}</td>
          <td class="email-detail-value" align="right" style="padding:12px 0 12px 16px;${divider}font-family:${font.sans};font-size:16px;font-weight:500;line-height:1.5;color:${colors.text};word-break:break-word;">${escapeHtml(row.value)}</td>
        </tr>
      `
    })
    .join('')

  return `
    <div style="margin:0 0 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;">
        <tr>
          <td bgcolor="${colors.surfaceMuted}" style="padding:4px 20px;background:${colors.surfaceMuted};border-radius:${radius.md};">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
              ${content}
            </table>
          </td>
        </tr>
      </table>
    </div>
  `
}

export function emailPanel(html: string) {
  return `
    <div style="margin:0 0 8px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:separate;">
        <tr>
          <td bgcolor="${colors.surfaceMuted}" style="padding:16px 20px;background:${colors.surfaceMuted};border-radius:${radius.md};font-family:${font.sans};font-size:16px;line-height:1.7;color:${colors.text};word-break:break-word;">
            ${html}
          </td>
        </tr>
      </table>
    </div>
  `
}

type EmailLayoutInput = {
  previewText: string
  eyebrow: string
  title: string
  content: string
  reason: string
  unsubscribeUrl?: string
}

export function renderEmailLayout(input: EmailLayoutInput) {
  const appUrl = emailAppUrl()
  const privacyUrl = `${appUrl}/privacidade`
  const wordmark = `${escapeHtml(brand.wordmark)}<span style="color:${colors.accent};">.</span>`

  const footerLinks = [
    `<a href="${escapeHtml(appUrl)}" style="color:${colors.textMuted};text-decoration:underline;">${escapeHtml(brand.domain)}</a>`,
    `<a href="${escapeHtml(privacyUrl)}" style="color:${colors.textMuted};text-decoration:underline;">Privacidade</a>`,
    `<a href="mailto:${escapeHtml(brand.supportEmail)}" style="color:${colors.textMuted};text-decoration:underline;">${escapeHtml(brand.supportEmail)}</a>`,
    input.unsubscribeUrl
      ? `<a href="${escapeHtml(input.unsubscribeUrl)}" style="color:${colors.textMuted};text-decoration:underline;">Cancelar inscrição</a>`
      : null,
  ]
    .filter((link): link is string => Boolean(link))
    .map(
      (link) => `<span class="email-footer-item" style="white-space:nowrap;">${link}</span>`
    )
    .join(
      `<span class="email-footer-separator" style="color:${colors.textSubtle};"> &nbsp;·&nbsp; </span>`
    )

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${escapeHtml(input.previewText)}</title>
  <style>
    @media (max-width: 480px) {
      .email-shell { padding: 16px 12px !important; }
      .email-header { padding: 16px 20px !important; }
      .email-body { padding: 24px 20px !important; }
      .email-title { font-size: 24px !important; line-height: 1.15 !important; }
      .email-detail-label { display: block !important; width: 100% !important; padding: 12px 0 0 !important; border: 0 !important; }
      .email-detail-value { display: block !important; width: 100% !important; padding: 4px 0 12px !important; text-align: left !important; }
      .email-footer-item { display: block !important; margin-top: 4px !important; }
      .email-footer-separator { display: none !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${colors.canvas};-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;" bgcolor="${colors.canvas}">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${colors.canvas};">
    ${escapeHtml(input.previewText)}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${colors.canvas}" style="background:${colors.canvas};border-collapse:collapse;">
    <tr>
      <td align="center" class="email-shell" style="padding:32px 16px;">
        <!--[if mso]>
        <table role="presentation" width="560" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td>
        <![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:${width};border-collapse:collapse;">
          <tr>
            <td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
                <tr>
                  <td class="email-header" bgcolor="${colors.header}" style="padding:20px 24px;background:${colors.header};border-radius:${radius.lg} ${radius.lg} 0 0;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td width="40" valign="middle" style="width:40px;">
                          <img src="${escapeHtml(`${appUrl}/brand/monogram-512.png`)}" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border:0;border-radius:${radius.md};" />
                        </td>
                        <td valign="middle" style="padding-left:12px;">
                          <div style="font-family:${font.sans};font-size:18px;font-weight:600;line-height:1.2;letter-spacing:-0.02em;color:${colors.textOnDark};">
                            ${wordmark}
                          </div>
                          <div style="padding-top:2px;font-family:${font.sans};font-size:12px;line-height:1.4;letter-spacing:0.12em;text-transform:uppercase;color:${colors.textOnDarkSubtle};">
                            Escola de concursos
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="height:3px;background:${colors.accent};font-size:0;line-height:0;" bgcolor="${colors.accent}">&nbsp;</td>
                </tr>
                <tr>
                  <td class="email-body" bgcolor="${colors.surface}" style="padding:32px;background:${colors.surface};border-radius:0 0 ${radius.lg} ${radius.lg};">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
                      <tr>
                        <td>
                          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                            <tr>
                              <td width="7" style="width:7px;">
                                <div style="width:7px;height:7px;border-radius:${radius.pill};background:${colors.accent};font-size:0;line-height:0;"></div>
                              </td>
                              <td style="padding-left:8px;font-family:${font.sans};font-size:14px;font-weight:500;line-height:1.2;color:${colors.textMuted};">
                                ${escapeHtml(input.eyebrow)}
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-top:12px;">
                          <h1 class="email-title" style="margin:0;font-family:${font.sans};font-size:32px;font-weight:600;line-height:1.1;letter-spacing:-0.045em;color:${colors.text};">
                            ${input.title}
                          </h1>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding-top:16px;">
                          ${input.content}
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 8px 0;text-align:center;">
              <p style="margin:0 0 8px;font-family:${font.sans};font-size:14px;line-height:1.6;color:${colors.textMuted};">
                <span style="font-weight:600;color:${colors.text};">${wordmark}</span> · Escola de concursos
              </p>
              <p style="margin:0 0 8px;font-family:${font.sans};font-size:12px;line-height:1.6;color:${colors.textSubtle};">
                ${escapeHtml(input.reason)}
              </p>
              <p style="margin:0;font-family:${font.sans};font-size:12px;line-height:1.8;color:${colors.textSubtle};">
                ${footerLinks}
              </p>
            </td>
          </tr>
        </table>
        <!--[if mso]>
        </td></tr></table>
        <![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`
}
