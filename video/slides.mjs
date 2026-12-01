/**
 * Templates dos slides do piloto.
 *
 * Identidade do Futuro Servidor: papel #f5f7fb, tinta #0f172a, azul #2563eb,
 * laranja #f97316 e Lexend embutida em base64. Sem a trilha lateral: o conteúdo
 * ocupa a largura toda e a ideia-chave vira uma faixa de destaque.
 */

export const SLIDE_VERSION = 'v9-licao-generica'

const SECTIONS = [
  { key: 'conta', label: 'A conta', accent: '#2563eb', text: '#1d4ed8', band: '#1d4ed8' },
  {
    key: 'pronome',
    label: 'Colocação',
    accent: '#2563eb',
    text: '#1d4ed8',
    band: '#1d4ed8',
  },
  {
    key: 'obrigatoria',
    label: 'Obrigatória',
    accent: '#2563eb',
    text: '#1d4ed8',
    band: '#1d4ed8',
  },
  {
    key: 'proibida',
    label: 'Proibida',
    accent: '#ea580c',
    text: '#c2410c',
    band: '#c2410c',
  },
  {
    key: 'facultativa',
    label: 'Facultativa',
    accent: '#b45309',
    text: '#92400e',
    band: '#92400e',
  },
  { key: 'banca', label: 'Banca', accent: '#ea580c', text: '#c2410c', band: '#c2410c' },
  {
    key: 'questao',
    label: 'Questão',
    accent: '#2563eb',
    text: '#1d4ed8',
    band: '#1d4ed8',
  },
  {
    key: 'sintese',
    label: 'Síntese',
    accent: '#f97316',
    text: '#fdba74',
    band: '#c2410c',
  },
]

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function inline(value) {
  return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
}

function capitalize(value) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value
}

export function sectionFor(scene) {
  if (scene.secao) {
    const found = SECTIONS.find((section) => section.key === scene.secao)
    if (found) return found
  }
  if (scene.tipo === 'sintese') return SECTIONS.find((section) => section.key === 'sintese')
  if (scene.tipo === 'questao') return SECTIONS.find((section) => section.key === 'questao')
  if (scene.tipo === 'pegadinha') return SECTIONS.find((section) => section.key === 'banca')

  const title = scene.title.toLowerCase()
  if (title.includes('obrigatória')) return SECTIONS.find((section) => section.key === 'obrigatoria')
  if (title.includes('proibida')) return SECTIONS.find((section) => section.key === 'proibida')
  if (title.includes('facultativa')) return SECTIONS.find((section) => section.key === 'facultativa')
  return SECTIONS.find((section) => section.key === 'conta')
}

function headerHtml(meta, logos, dark) {
  return `<header>
    <div class="logo">${dark ? logos.dark : logos.light}</div>
    <div class="header-right">
      <span class="lesson-name">${escapeHtml(meta.aula)}</span>
      <span class="board-badge">${escapeHtml(meta.banca)}</span>
    </div>
  </header>`
}

function footerHtml(index, total, accent, dark, preview) {
  const progress = Math.round((index / total) * 100)
  return `<footer>
    <div class="footer-left">
      <span>Slide ${index} de ${total}</span>
      <span class="footer-sep">/</span>
      <span>A cadeira é sua.</span>
      ${preview ? '<span class="preview-note">Prévia</span>' : ''}
    </div>
    <div class="footer-progress">
      <span>${progress}%</span>
      <div class="progress-track"><div class="progress-bar" style="width:${progress}%; background:${accent}"></div></div>
    </div>
  </footer>`
}

function baseCss({ dark, accent, fontCss }) {
  return `
  ${fontCss}
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; }
  body {
    font-family: 'Lexend', Arial, sans-serif;
    background: ${dark ? '#080e18' : '#f5f7fb'};
    color: ${dark ? '#f8fafc' : '#0f172a'};
    padding: 54px 88px 60px;
    display: flex;
    flex-direction: column;
  }
  header { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid ${dark ? 'rgba(255,255,255,.14)' : '#dfe5ee'}; padding-bottom:18px; flex-shrink:0; }
  .logo svg { height:48px; width:auto; display:block; }
  .header-right { display:flex; align-items:center; gap:16px; color:${dark ? '#cbd5e1' : '#475569'}; font-size:20px; }
  .lesson-name { max-width:640px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:${dark ? '#cbd5e1' : '#475569'}; }
  .board-badge { border:1px solid ${dark ? 'rgba(255,255,255,.18)' : '#dfe5ee'}; background:${dark ? '#0f172a' : '#fff'}; border-radius:999px; padding:9px 18px; font-size:20px; color:${dark ? '#f8fafc' : '#0f172a'}; font-weight:600; }
  footer { display:flex; justify-content:space-between; align-items:center; color:${dark ? '#94a3b8' : '#64748b'}; font-size:20px; border-top:1px solid ${dark ? 'rgba(255,255,255,.14)' : '#dfe5ee'}; padding-top:16px; flex-shrink:0; }
  .footer-left { display:flex; align-items:center; gap:12px; }
  .footer-sep { color:${dark ? '#475569' : '#cbd5e1'}; }
  .preview-note { color:${dark ? '#64748b' : '#94a3b8'}; font-size:14px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; margin-left:6px; }
  .footer-progress { display:flex; align-items:center; gap:12px; }
  .progress-track { width:240px; height:6px; border-radius:999px; background:${dark ? 'rgba(255,255,255,.14)' : '#dfe5ee'}; overflow:hidden; }
  .progress-bar { height:100%; }
  main { flex:1; display:flex; flex-direction:column; justify-content:center; padding:22px 0; min-height:0; }
  .content-main { width:100%; max-width:1100px; margin:0 auto; }
  .gancho-main { width:100%; max-width:1600px; margin:0 auto; }
  .formula-main { width:100%; max-width:1100px; margin:0 auto; }
  .kicker { display:flex; align-items:center; gap:10px; color:${accent}; font-size:19px; font-weight:700; letter-spacing:.13em; text-transform:uppercase; margin-bottom:16px; }
  .kicker-dot { width:10px; height:10px; border-radius:999px; background:${accent}; display:inline-block; }
  h1 { font-size:68px; line-height:1.06; letter-spacing:-.048em; font-weight:600; max-width:1720px; }
  .lead { margin-top:18px; color:${dark ? '#cbd5e1' : '#475569'}; font-size:30px; line-height:1.4; max-width:1300px; }
  .bullets { list-style:none; display:flex; flex-direction:column; gap:14px; margin-top:26px; }
  .bullets li { display:flex; align-items:flex-start; gap:18px; background:${dark ? '#0f172a' : '#fff'}; border:1px solid ${dark ? '#29384c' : '#dfe5ee'}; border-left:4px solid ${accent}; border-radius:13px; padding:22px 28px; font-size:36px; line-height:1.28; }
  .bullet-index { font-size:13px; font-weight:700; color:${accent}; letter-spacing:.08em; padding-top:8px; flex-shrink:0; }
  .bullets strong { font-weight:700; }
  .takeaway-band { margin-top:24px; background:${accent}; border-radius:14px; padding:20px 26px; display:flex; align-items:center; gap:20px; color:#fff; }
  .takeaway-label { font-size:14px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; opacity:.9; white-space:nowrap; }
  .takeaway-band p { font-size:29px; line-height:1.3; font-weight:500; }
  .options { display:flex; flex-direction:column; gap:12px; margin-top:24px; }
  .option { display:flex; align-items:center; gap:18px; background:${dark ? '#0f172a' : '#fff'}; border:1px solid ${dark ? '#29384c' : '#dfe5ee'}; border-radius:12px; padding:16px 22px; font-size:30px; line-height:1.3; }
  .option-letter { width:42px; height:42px; display:grid; place-items:center; border:1px solid ${dark ? '#475569' : '#cbd5e1'}; border-radius:999px; color:${accent}; font-size:17px; font-weight:700; flex-shrink:0; }
  .option.correct { border-color:#16a34a; background:#f0fdf4; box-shadow:inset 0 0 0 1px #16a34a; }
  .option.correct .option-letter { background:#15803d; border-color:#15803d; color:#fff; }
  .option-tag { margin-left:auto; color:#15803d; font-size:14px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
  .option-note { margin-top:12px; color:${dark ? '#94a3b8' : '#64748b'}; font-size:16px; }
  .gancho-lead { margin-top:16px; color:${dark ? '#cbd5e1' : '#475569'}; font-size:30px; line-height:1.35; }
  .formula-grid { display:grid; grid-template-columns:1fr 1fr; gap:22px; margin-top:26px; }
  .formula-card { background:${dark ? '#0f172a' : '#fff'}; border:1px solid ${dark ? '#29384c' : '#dfe5ee'}; border-radius:16px; padding:24px 28px; }
  .formula-card .card-label { font-size:14px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; }
  .formula-card.closes .card-label { color:#1d4ed8; }
  .formula-card.opens .card-label { color:#c2410c; }
  .equation { display:flex; align-items:center; gap:12px; margin-top:18px; }
  .token { width:108px; height:112px; border-radius:14px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; border:1px solid #e2e8f0; }
  .token-letter { font-size:52px; line-height:1; font-weight:600; }
  .token-label { font-size:10px; text-transform:uppercase; letter-spacing:.1em; font-weight:700; }
  .token.prep { background:#eff6ff; border-color:#bfdbfe; color:#1d4ed8; }
  .token.art { background:#fff7ed; border-color:#fed7aa; color:#c2410c; }
  .token.result { background:#1d4ed8; border-color:#1d4ed8; color:#fff; }
  .token.empty { background:#f1f5f9; border-color:#e2e8f0; color:#64748b; }
  .token.plain { background:#f8fafc; border-color:#e2e8f0; color:#334155; }
  .operator { font-size:32px; color:#94a3b8; font-weight:400; }
  .formula-example { margin-top:16px; font-size:26px; line-height:1.4; color:${dark ? '#cbd5e1' : '#334155'}; }
  .formula-example strong { color:#c2410c; font-weight:700; }
  .contrast-example { margin-top:18px; font-size:44px; line-height:1.15; color:#0f172a; font-weight:600; letter-spacing:-.03em; }
  .contrast-example.muted { color:#c2410c; }
  .counter-list { margin-top:14px; display:flex; flex-direction:column; gap:8px; font-size:26px; line-height:1.4; color:${dark ? '#cbd5e1' : '#334155'}; }
  .counter-list strong { color:#c2410c; font-weight:700; }
  .formula-line { margin-top:4px; font-size:36px; line-height:1.3; color:${dark ? '#f8fafc' : '#0f172a'}; }
  .formula-layout { display:flex; flex-direction:column; gap:16px; margin-top:22px; }
  .formula-layout .formula-card { padding:22px 28px; }
  .decomp { display:flex; align-items:center; gap:12px; margin-top:16px; }
  .token.wide { width:auto; min-width:150px; padding:0 18px; }
  .token.wide .token-letter { font-size:30px; }
  .counter-note { margin-top:10px; color:${dark ? '#94a3b8' : '#6b7280'}; font-size:16px; }
  .synthesis { flex:1; display:flex; flex-direction:column; justify-content:center; padding:22px 0; }
  .summary-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; margin-top:30px; }
  .summary-card { background:#0f172a; border:1px solid #29384c; border-top:4px solid var(--card-accent); border-radius:14px; padding:24px 24px 26px; }
  .summary-num { font-size:14px; font-weight:700; color:var(--card-accent); letter-spacing:.1em; }
  .summary-card h2 { margin-top:14px; font-size:28px; font-weight:600; letter-spacing:-.02em; }
  .summary-card p { margin-top:12px; color:#cbd5e1; font-size:24px; line-height:1.45; }
  .synthesis-banner { margin-top:22px; display:flex; flex-direction:column; align-items:flex-start; gap:8px; background:#fff7ed; border:1px solid #fdba74; border-radius:12px; padding:18px 22px; color:#7c2d12; font-size:24px; line-height:1.4; }
  .synthesis-banner strong { color:#c2410c; }
  .banner-extra { color:#9a3412; font-size:20px; line-height:1.4; }
  .cover-layout { flex:1; display:grid; grid-template-columns:minmax(0,1fr) 520px; gap:64px; align-items:center; min-height:0; }
  .cover-copy .kicker { font-size:20px; margin-bottom:20px; }
  .cover-copy h1 { font-size:94px; line-height:.97; letter-spacing:-.055em; max-width:1040px; }
  .cover-copy .lead { font-size:30px; max-width:900px; }
  .cover-meta { margin-top:26px; display:flex; align-items:center; gap:12px; color:${dark ? '#94a3b8' : '#6b7280'}; font-size:18px; }
  .cover-meta i { width:6px; height:6px; border-radius:999px; background:#f97316; display:inline-block; }
  .cover-art { border-left:1px solid rgba(255,255,255,.14); padding-left:48px; display:flex; flex-direction:column; justify-content:center; gap:26px; }
  .equation-cover { display:flex; align-items:baseline; gap:14px; font-size:104px; font-weight:600; letter-spacing:-.07em; color:#f8fafc; }
  .equation-cover .op { color:#64748b; font-weight:400; }
  .equation-cover .result { color:#f97316; }
  .position-cover { display:flex; flex-direction:column; gap:12px; }
  .position-row { display:flex; align-items:baseline; justify-content:space-between; gap:24px; background:#0f172a; border:1px solid #29384c; border-radius:12px; padding:18px 22px; }
  .position-label { color:#94a3b8; font-size:13px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
  .position-row strong { color:#f8fafc; font-size:30px; font-weight:600; letter-spacing:-.03em; }
  .position-row:nth-child(2) strong { color:#f97316; }
  .cover-card { background:#0f172a; border:1px solid #29384c; border-radius:14px; padding:22px 24px; }
  .cover-card span { display:block; color:#f97316; font-size:12px; font-weight:700; letter-spacing:.14em; text-transform:uppercase; }
  .cover-card strong { display:block; margin-top:10px; color:#f8fafc; font-size:23px; line-height:1.4; font-weight:500; }
  .cover-grid-bg { position:absolute; inset:0; background-image:linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px); background-size:100% 52px; pointer-events:none; }
  .cover-glow { position:absolute; inset:0; background:radial-gradient(ellipse at 82% 18%, rgba(37,99,235,.22), transparent 42%), radial-gradient(ellipse at 15% 90%, rgba(249,115,22,.10), transparent 40%); pointer-events:none; }
  `
}

function coverHtml(meta, index, total, logos, preview, fontCss) {
  const coverVisual = meta.capa_visual || 'equacao'
  const coverCardLabel = meta.capa_card_label || '3 listas'
  const coverCardText = meta.capa_card_text || 'obrigatória · proibida · facultativa'
  const coverMeta = meta.capa_meta || 'Aula piloto'
  const coverArt =
    coverVisual === 'posicoes'
      ? `<div class="position-cover">
      <div class="position-row"><span class="position-label">antes</span><strong>próclise</strong></div>
      <div class="position-row"><span class="position-label">meio</span><strong>mesóclise</strong></div>
      <div class="position-row"><span class="position-label">depois</span><strong>ênclise</strong></div>
    </div>`
      : `<div class="equation-cover"><span>a</span><span class="op">+</span><span>a</span><span class="op">=</span><span class="result">à</span></div>`

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>
  ${baseCss({ dark: true, accent: '#f97316', fontCss })}
  body { position:relative; padding:58px 88px 60px; }
  header, .cover-layout, footer { position:relative; z-index:1; }
  footer { color:#94a3b8; border-color:rgba(255,255,255,.14); }
</style></head>
<body>
  <div class="cover-glow"></div>
  <div class="cover-grid-bg"></div>
  ${headerHtml(meta, logos, true)}
  <div class="cover-layout">
    <main class="cover-copy">
      <div class="kicker"><span class="kicker-dot"></span>${escapeHtml(meta.disciplina)} · ${escapeHtml(meta.curso)}</div>
      <h1>${escapeHtml(meta.aula)}</h1>
      <p class="lead">${escapeHtml(meta.topico_edital)}</p>
      <div class="cover-meta"><i></i><span>${escapeHtml(coverMeta)} · ${escapeHtml(meta.banca)}</span></div>
    </main>
    <div class="cover-art">
      ${coverArt}
      <div class="cover-card">
        <span>${escapeHtml(coverCardLabel)}</span>
        <strong>${escapeHtml(coverCardText)}</strong>
      </div>
    </div>
  </div>
  ${footerHtml(index, total, '#f97316', true, preview)}
</body></html>`
}

function ganchoHtml(scene, index, total, meta, logos, preview, fontCss) {
  const section = sectionFor(scene)
  const [headline, ...rest] = scene.bullets
  const lead = rest[0] ?? 'É uma conta de soma: preposição + artigo.'
  const takeaway = scene.takeaway || 'Se a conta não fecha, não há acento.'
  const ganchoVisual = meta.gancho_visual === 'contraste'
  const visual = ganchoVisual
    ? `<div class="formula-grid">
      <div class="formula-card closes">
        <span class="card-label">Norma</span>
        <p class="contrast-example">${inline(scene.exemplo || 'Avise-me.')}</p>
        <p class="counter-note">A forma que a prova cobra.</p>
      </div>
      <div class="formula-card opens">
        <span class="card-label">Fala</span>
        <p class="contrast-example muted">${inline(scene.contraexemplo || 'Me avise.')}</p>
        <p class="counter-note">${escapeHtml(scene.bullets[2] || 'Comum na fala; evite na prova.')}</p>
      </div>
    </div>`
    : `<div class="formula-grid">
      <div class="formula-card closes">
        <span class="card-label">A conta que fecha</span>
        <div class="equation">
          <div class="token prep"><span class="token-letter">a</span><span class="token-label">preposição</span></div>
          <span class="operator">+</span>
          <div class="token art"><span class="token-letter">a</span><span class="token-label">artigo</span></div>
          <span class="operator">=</span>
          <div class="token result"><span class="token-letter">à</span><span class="token-label">crase</span></div>
        </div>
        <p class="formula-example">Entreguei o documento <strong>à</strong> diretora.</p>
      </div>
      <div class="formula-card opens">
        <span class="card-label">A conta que não fecha</span>
        <div class="equation">
          <div class="token prep"><span class="token-letter">a</span><span class="token-label">preposição</span></div>
          <span class="operator">+</span>
          <div class="token empty"><span class="token-letter">∅</span><span class="token-label">sem artigo</span></div>
          <span class="operator">=</span>
          <div class="token plain"><span class="token-letter">a</span><span class="token-label">sem crase</span></div>
        </div>
        <div class="counter-list">
          <span>Vou <strong>a</strong> pé.</span>
          <span>Fui <strong>a</strong> Roma.</span>
        </div>
      </div>
    </div>`

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>
  ${baseCss({ dark: false, accent: section.accent, fontCss })}
  h1 { font-size:76px; }
</style></head>
<body>
  ${headerHtml(meta, logos, false)}
  <main class="gancho-main">
    <div class="kicker"><span class="kicker-dot"></span>O ponto de partida</div>
    <h1>${inline(headline ?? scene.title)}</h1>
    <p class="gancho-lead">${inline(lead)}</p>
    ${visual}
    <div class="takeaway-band" style="background:${section.band}">
      <span class="takeaway-label">Fique com</span>
      <p>${escapeHtml(takeaway)}</p>
    </div>
  </main>
  ${footerHtml(index, total, section.accent, false, preview)}
</body></html>`
}

function formulaHtml(scene, index, total, meta, logos, preview, fontCss) {
  const section = sectionFor(scene)
  const formula = scene.bullets[0] ?? 'preposição a + artigo a(s)'
  const exemplo = scene.exemplo || 'Entreguei o documento **à** diretora.'
  const contraexemplo = scene.contraexemplo || 'Vou **a** pé.'

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>
  ${baseCss({ dark: false, accent: section.accent, fontCss })}
</style></head>
<body>
  ${headerHtml(meta, logos, false)}
  <main class="formula-main">
    <div class="kicker"><span class="kicker-dot"></span>A fórmula</div>
    <h1>${inline(scene.title)}</h1>
    <p class="formula-line">${inline(formula)}</p>
    <div class="formula-layout">
      <div class="formula-card closes">
        <span class="card-label">Na prática</span>
        <p class="formula-example">${inline(exemplo)}</p>
        <div class="decomp">
          <div class="token prep"><span class="token-letter">a</span><span class="token-label">preposição</span></div>
          <span class="operator">+</span>
          <div class="token wide art"><span class="token-letter">a diretora</span><span class="token-label">artigo + substantivo</span></div>
          <span class="operator">→</span>
          <div class="token wide result"><span class="token-letter">à diretora</span><span class="token-label">crase</span></div>
        </div>
      </div>
      <div class="formula-card opens">
        <span class="card-label">Quando não fecha</span>
        <p class="formula-example">${inline(contraexemplo)}</p>
        <div class="decomp">
          <div class="token prep"><span class="token-letter">a</span><span class="token-label">preposição</span></div>
          <span class="operator">+</span>
          <div class="token empty"><span class="token-letter">∅</span><span class="token-label">sem artigo</span></div>
          <span class="operator">→</span>
          <div class="token plain"><span class="token-letter">a</span><span class="token-label">sem crase</span></div>
        </div>
        <p class="counter-note">Sem artigo, a conta não fecha.</p>
      </div>
    </div>
    <div class="takeaway-band" style="background:${section.band}"><span class="takeaway-label">Fique com</span><p>${escapeHtml(scene.takeaway || '')}</p></div>
  </main>
  ${footerHtml(index, total, section.accent, false, preview)}
</body></html>`
}

function contentHtml(scene, index, total, meta, logos, preview, fontCss) {
  const section = sectionFor(scene)
  const accent = section.accent
  const dark = section.key === 'sintese'
  const kicker =
    scene.tipo === 'pegadinha'
      ? 'Pegadinha da banca'
      : scene.tipo === 'questao'
        ? 'Questão modelo'
        : section.label
  const synthesisTitle = meta.sintese_titulo || 'As três listas'
  const synthesisLabel = meta.sintese_rotulo || 'Na dúvida:'
  const synthesisText =
    meta.sintese_destaque || 'troque por masculino. Se aparecer “ao”, há crase.'

  let main = ''

  if (scene.tipo === 'sintese') {
    const cards = scene.bullets
      .map((bullet, cardIndex) => {
        const separator = bullet.indexOf(':')
        const label = separator === -1 ? bullet : bullet.slice(0, separator)
        const text = separator === -1 ? '' : bullet.slice(separator + 1).trim()
        const cardAccent = ['#2563eb', '#ea580c', '#b45309'][cardIndex] ?? '#f97316'
        return `<div class="summary-card" style="--card-accent:${cardAccent}">
          <span class="summary-num">${String(cardIndex + 1).padStart(2, '0')}</span>
          <h2>${inline(label)}</h2>
          <p>${inline(text)}</p>
        </div>`
      })
      .join('')

    main = `<main class="synthesis">
      <div class="kicker" style="color:${accent}"><span class="kicker-dot" style="background:${accent}"></span>Síntese</div>
      <h1>${escapeHtml(synthesisTitle)}</h1>
      <div class="summary-grid">${cards}</div>
      <div class="synthesis-banner">
        <div><strong>${escapeHtml(synthesisLabel)}</strong> ${escapeHtml(synthesisText)}</div>
        ${scene.banner ? `<div class="banner-extra">${escapeHtml(scene.banner)}</div>` : ''}
      </div>
    </main>`
  } else if (scene.tipo === 'questao') {
    const [question, ...alternatives] = scene.bullets
    const correct = (scene.resposta || '').toUpperCase()
    main = `<main class="content-main">
      <div class="kicker"><span class="kicker-dot"></span>${kicker}</div>
      <h1 style="font-size:56px">${inline(question ?? scene.title)}</h1>
      <div class="options">${alternatives
        .map((alternative) => {
          const match = alternative.match(/^([A-D])\)\s*(.*)$/)
          const letter = match?.[1] ?? '•'
          const isCorrect = Boolean(correct) && letter === correct
          return `<div class="option${isCorrect ? ' correct' : ''}"><span class="option-letter">${letter}</span><span>${inline(match?.[2] ?? alternative)}</span>${isCorrect ? '<span class="option-tag">Resposta</span>' : ''}</div>`
        })
        .join('')}</div>
      <div class="option-note">${scene.resposta ? 'Alternativa correta destacada em verde.' : escapeHtml(scene.nota || 'Resposta comentada na narração.')}</div>
      <div class="takeaway-band" style="background:${section.band}"><span class="takeaway-label">Fique com</span><p>${escapeHtml(scene.takeaway || '')}</p></div>
    </main>`
  } else {
    const title =
      scene.tipo === 'pegadinha'
        ? capitalize(scene.title.replace(/^Pegadinha:\s*/i, ''))
        : scene.title
    main = `<main class="content-main">
      <div class="kicker"><span class="kicker-dot"></span>${kicker}</div>
      <h1>${inline(title)}</h1>
      <ul class="bullets">${scene.bullets
        .map(
          (bullet, bulletIndex) =>
            `<li><span class="bullet-index">${String(bulletIndex + 1).padStart(2, '0')}</span><span>${inline(bullet)}</span></li>`,
        )
        .join('')}</ul>
      <div class="takeaway-band" style="background:${section.band}"><span class="takeaway-label">Fique com</span><p>${escapeHtml(scene.takeaway || '')}</p></div>
    </main>`
  }

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><style>
  ${baseCss({ dark, accent, fontCss })}
</style></head>
<body>
  ${headerHtml(meta, logos, dark)}
  ${main}
  ${footerHtml(index, total, accent, dark, preview)}
</body></html>`
}

export function slideHtml({ scene, index, total, meta, logos, preview, fontCss }) {
  if (scene.tipo === 'capa') {
    return coverHtml(meta, index, total, logos, preview, fontCss)
  }
  if (scene.tipo === 'gancho') {
    return ganchoHtml(scene, index, total, meta, logos, preview, fontCss)
  }
  if (scene.tipo === 'formula') {
    return formulaHtml(scene, index, total, meta, logos, preview, fontCss)
  }
  return contentHtml(scene, index, total, meta, logos, preview, fontCss)
}
