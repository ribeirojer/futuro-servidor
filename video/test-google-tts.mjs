/**
 * Teste ponta a ponta com google-tts-api.
 *
 * Gera áudio por cena, renderiza slides na identidade do Futuro Servidor e
 * monta um MP4 curto com FFmpeg. É um teste de voz + visual, não o pipeline
 * final: a biblioteca usa o endpoint não oficial do Google Translate, não
 * aceita SSML, não escolhe voz e limita cada requisição a ~200 caracteres.
 *
 * Uso:
 *   pnpm --dir video test:google-tts
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as googleTTS from 'google-tts-api'
import { chromium } from '@playwright/test'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const outDir = path.join(here, 'out', 'teste-google-tts')
const lessonTitle = 'Atos administrativos'

const scenes = [
  {
    kind: 'cover',
    title: 'Atos administrativos',
    kicker: 'Direito Administrativo · PRF',
    lead: 'Conceito, atributos e a exceção que a banca cobra.',
    narration:
      'Nesta aula, você vai entender o que é ato administrativo e por que a presunção de legitimidade é uma das regras mais cobradas em prova. O ponto central é simples: o ato nasce com aparência de validade, mas essa presunção não é absoluta. A banca costuma explorar exatamente essa diferença. Fique atento ao contraste entre a regra e a exceção.',
  },
  {
    kind: 'concept',
    title: 'O que é ato administrativo',
    kicker: 'Conceito',
    bullets: [
      'Declaração unilateral do Estado',
      'Regime jurídico de direito público',
      'Atenção: nem todo ato da Administração é ato administrativo',
    ],
    narration:
      'O ato administrativo é uma declaração unilateral do Estado, ou de quem lhe faça as vezes, sob regime de direito público. Ele produz efeitos jurídicos imediatos e está sujeito ao controle da própria Administração e do Judiciário. Atenção: nem todo ato praticado dentro da Administração é ato administrativo. Atos privados e atos de gestão não se confundem com ele.',
  },
  {
    kind: 'contrast',
    title: 'Presunção de legitimidade',
    kicker: 'Regra × Exceção',
    rule: 'O ato nasce com aparência de validade.',
    exception: 'A presunção é relativa e admite prova em contrário.',
    narration:
      'A regra é a presunção de legitimidade: o ato nasce com aparência de validade. A exceção é que essa presunção é relativa. Ela não é absoluta e admite prova em contrário. Quem alega o vício precisa demonstrar. A banca costuma trocar relativa por absoluta e transformar a exceção em regra. Guarde o contraste: presunção relativa, não verdade absoluta.',
  },
]

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function run(command, args) {
  const { stdout, stderr } = await execFileAsync(command, args, {
    maxBuffer: 20 * 1024 * 1024,
  })
  return { stdout, stderr }
}

async function ffmpeg(args) {
  await run('ffmpeg', ['-y', '-v', 'error', ...args])
}

async function durationSeconds(file) {
  const { stdout } = await run('ffprobe', [
    '-v',
    'error',
    '-show_entries',
    'format=duration',
    '-of',
    'default=noprint_wrappers=1:nokey=1',
    file,
  ])
  return Number(stdout.trim())
}

/** Divide a narração em blocos de até 180 caracteres, sempre em fim de frase. */
function splitForTts(text, maxLength = 180) {
  const normalized = text.replace(/\s+/g, ' ').trim()
  const sentences = normalized
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean)

  const chunks = []
  let current = ''

  for (const sentence of sentences) {
    const candidate = current ? `${current} ${sentence}` : sentence
    if (candidate.length <= maxLength) {
      current = candidate
      continue
    }

    if (current) chunks.push(current)
    current = ''

    if (sentence.length <= maxLength) {
      current = sentence
      continue
    }

    // Frase longa: quebra em vírgula/ponto e vírgula/espaço antes do limite.
    let rest = sentence
    while (rest.length > maxLength) {
      let cut = Math.max(
        rest.lastIndexOf(',', maxLength),
        rest.lastIndexOf(';', maxLength),
        rest.lastIndexOf(':', maxLength),
      )
      if (cut < maxLength * 0.5) cut = rest.lastIndexOf(' ', maxLength)
      if (cut <= 0) cut = maxLength
      chunks.push(rest.slice(0, cut + 1).trim())
      rest = rest.slice(cut + 1).trim()
    }
    if (rest) current = rest
  }

  if (current) chunks.push(current)
  return chunks
}

async function synthesizeChunk(text, file) {
  let lastError
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const base64 = await googleTTS.getAudioBase64(text, {
        lang: 'pt',
        slow: false,
        timeout: 30000,
      })
      await fs.writeFile(file, Buffer.from(base64, 'base64'))
      return
    } catch (error) {
      lastError = error
      if (attempt < 3) await delay(1200 * attempt)
    }
  }
  throw lastError
}

async function synthesizeScene(scene, index, audioDir) {
  const sceneDir = path.join(audioDir, `cena-${String(index).padStart(2, '0')}`)
  await fs.mkdir(sceneDir, { recursive: true })

  const chunks = splitForTts(scene.narration)
  const mp3Files = []

  for (const [chunkIndex, chunk] of chunks.entries()) {
    const suffix = `${String(chunkIndex + 1).padStart(2, '0')}-${textHash(chunk)}`
    const mp3 = path.join(sceneDir, `chunk-${suffix}.mp3`)

    try {
      await fs.access(mp3)
      console.log(`  [CACHE] cena ${index}, bloco ${chunkIndex + 1}/${chunks.length}`)
    } catch {
      console.log(
        `  [TTS] cena ${index}, bloco ${chunkIndex + 1}/${chunks.length} (${chunk.length} chars)`,
      )
      await synthesizeChunk(chunk, mp3)
      await delay(350)
    }

    mp3Files.push(mp3)
  }

  const wavFiles = []
  for (const [chunkIndex, mp3] of mp3Files.entries()) {
    const wav = mp3.replace(/\.mp3$/, '.wav')
    try {
      await fs.access(wav)
    } catch {
      await ffmpeg(['-i', mp3, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', wav])
    }
    wavFiles.push(wav)
  }

  const silence = path.join(audioDir, 'silencio-250ms.wav')
  try {
    await fs.access(silence)
  } catch {
    await ffmpeg([
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=48000:cl=mono',
      '-t',
      '0.25',
      '-c:a',
      'pcm_s16le',
      silence,
    ])
  }

  const startSilence = path.join(audioDir, 'silencio-300ms.wav')
  try {
    await fs.access(startSilence)
  } catch {
    await ffmpeg([
      '-f',
      'lavfi',
      '-i',
      'anullsrc=r=48000:cl=mono',
      '-t',
      '0.3',
      '-c:a',
      'pcm_s16le',
      startSilence,
    ])
  }

  const concatList = path.join(sceneDir, 'concat.txt')
  const lines = [startSilence]
  wavFiles.forEach((wav, wavIndex) => {
    lines.push(wav)
    if (wavIndex < wavFiles.length - 1) lines.push(silence)
  })
  await fs.writeFile(
    concatList,
    lines.map((file) => `file '${file.replace(/'/g, "'\\''")}'`).join('\n'),
    'utf8',
  )

  const raw = path.join(sceneDir, 'raw.wav')
  const final = path.join(audioDir, `cena-${String(index).padStart(2, '0')}.wav`)

  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', concatList, '-c', 'copy', raw])
  await ffmpeg([
    '-i',
    raw,
    '-af',
    'loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.35',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    final,
  ])

  return { final, chunks: chunks.length, duration: await durationSeconds(final) }
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatBullet(value) {
  return escapeHtml(value).replace(/^([^:]{2,28}:)\s*/, '<strong>$1</strong> ')
}

function textHash(value) {
  return crypto.createHash('sha256').update(value).digest('hex').slice(0, 8)
}

function slideHtml(scene, index, total, logos) {
  const isCover = scene.kind === 'cover'
  const logo = isCover ? logos.dark : logos.light
  const progress = Math.round((index / total) * 100)
  const footer = `
    <footer>
      <div class="footer-left">
        <span>Slide ${index} de ${total}</span>
        <span class="footer-sep">/</span>
        <span>Do edital à posse</span>
      </div>
      <div class="progress">
        <span>${progress}%</span>
        <div class="track"><div class="bar" style="width:${progress}%"></div></div>
      </div>
    </footer>`

  if (isCover) {
    return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; }
  body {
    font-family: 'Lexend', Arial, sans-serif;
    background: #080e18;
    color: #f8fafc;
    padding: 72px 96px;
    display: flex; flex-direction: column; justify-content: space-between;
    position: relative;
  }
  body::before {
    content: ''; position: absolute; inset: 0;
    background:
      radial-gradient(ellipse at 82% 18%, rgba(37, 99, 235, .22), transparent 42%),
      radial-gradient(ellipse at 15% 90%, rgba(249, 115, 22, .10), transparent 40%);
    pointer-events: none;
  }
  body::after {
    content: ''; position: absolute; inset: 0;
    background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px);
    background-size: 100% 52px;
    pointer-events: none;
  }
  header, main, footer { position: relative; z-index: 1; }
  header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,.14); padding-bottom: 24px; }
  .logo svg { height: 42px; width: auto; display: block; }
  .badge { border: 1px solid rgba(255,255,255,.18); border-radius: 999px; padding: 10px 18px; font-size: 18px; color: #cbd5e1; letter-spacing: .02em; }
  main { max-width: 1500px; }
  .kicker { color: #f97316; font-size: 22px; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; margin-bottom: 26px; }
  h1 { font-size: 104px; line-height: .96; letter-spacing: -.055em; font-weight: 600; max-width: 1400px; }
  .lead { margin-top: 30px; color: #cbd5e1; font-size: 36px; line-height: 1.4; max-width: 1000px; }
  footer { display: flex; justify-content: space-between; align-items: center; color: #94a3b8; font-size: 20px; border-top: 1px solid rgba(255,255,255,.14); padding-top: 22px; }
  .footer-left { display: flex; gap: 14px; }
  .footer-sep { color: #475569; }
  .progress { display: flex; align-items: center; gap: 14px; }
  .track { width: 240px; height: 6px; border-radius: 999px; background: rgba(255,255,255,.14); overflow: hidden; }
  .bar { height: 100%; background: #f97316; }
</style></head>
<body>
  <header>
    <div class="logo">${logo}</div>
    <span class="badge">Aula teste · Google TTS</span>
  </header>
  <main>
    <div class="kicker">${escapeHtml(scene.kicker)}</div>
    <h1>${escapeHtml(scene.title)}</h1>
    <p class="lead">${escapeHtml(scene.lead)}</p>
  </main>
  ${footer}
</body></html>`
  }

  const bullets =
    scene.kind === 'concept'
      ? `<ul>${scene.bullets
          .map(
            (bullet) => `<li><span class="dot"></span><span>${formatBullet(bullet)}</span></li>`,
          )
          .join('')}</ul>`
      : `<div class="contrast">
          <div class="contrast-card rule">
            <span class="contrast-label">Regra</span>
            <p>${escapeHtml(scene.rule)}</p>
          </div>
          <div class="contrast-card exception">
            <span class="contrast-label">Exceção</span>
            <p>${escapeHtml(scene.exception)}</p>
          </div>
        </div>`

  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 1920px; height: 1080px; overflow: hidden; }
  body {
    font-family: 'Lexend', Arial, sans-serif;
    background: #f5f7fb;
    color: #0f172a;
    padding: 68px 96px;
    display: flex; flex-direction: column; justify-content: space-between;
  }
  header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #dfe5ee; padding-bottom: 24px; }
  .logo svg { height: 40px; width: auto; display: block; }
  .header-right { display: flex; align-items: center; gap: 18px; color: #5d6b80; font-size: 20px; }
  .lesson { color: #5d6b80; }
  .badge { border: 1px solid #dfe5ee; background: #fff; border-radius: 999px; padding: 8px 16px; font-size: 18px; color: #0f172a; font-weight: 600; }
  main { flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 28px 0; }
  .kicker { color: #f97316; font-size: 20px; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; margin-bottom: 18px; }
  h1 { font-size: 64px; line-height: 1.08; letter-spacing: -.045em; font-weight: 600; max-width: 1500px; }
  ul { list-style: none; display: flex; flex-direction: column; gap: 20px; margin-top: 40px; }
  li { display: flex; align-items: center; gap: 22px; background: #fff; border: 1px solid #dfe5ee; border-radius: 14px; padding: 24px 30px; font-size: 34px; line-height: 1.35; box-shadow: 0 1px 2px rgba(15,23,42,.04); }
  li strong { color: #0f172a; font-weight: 700; }
  .dot { width: 12px; height: 12px; border-radius: 999px; background: #f97316; flex-shrink: 0; }
  .contrast { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 44px; }
  .contrast-card { background: #fff; border: 1px solid #dfe5ee; border-radius: 16px; padding: 38px 40px; min-height: 300px; }
  .contrast-card.rule { border-top: 6px solid #2563eb; }
  .contrast-card.exception { border-top: 6px solid #f97316; }
  .contrast-label { display: block; font-size: 20px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; margin-bottom: 20px; }
  .rule .contrast-label { color: #2563eb; }
  .exception .contrast-label { color: #c2410c; }
  .contrast-card p { font-family: Georgia, 'Times New Roman', serif; font-size: 38px; line-height: 1.35; color: #1f2937; }
  footer { display: flex; justify-content: space-between; align-items: center; color: #6b7280; font-size: 20px; border-top: 1px solid #dfe5ee; padding-top: 22px; }
  .footer-left { display: flex; gap: 14px; }
  .footer-sep { color: #cbd5e1; }
  .progress { display: flex; align-items: center; gap: 14px; }
  .track { width: 240px; height: 6px; border-radius: 999px; background: #dfe5ee; overflow: hidden; }
  .bar { height: 100%; background: #f97316; }
</style></head>
<body>
  <header>
    <div class="logo">${logo}</div>
    <div class="header-right">
      <span class="lesson">${escapeHtml(lessonTitle)}</span>
      <span class="badge">PRF · Cebraspe</span>
    </div>
  </header>
  <main>
    <div class="kicker">${escapeHtml(scene.kicker)}</div>
    <h1>${escapeHtml(scene.title)}</h1>
    ${bullets}
  </main>
  ${footer}
</body></html>`
}

async function renderSlide(scene, index, total, slidesDir, logos) {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
    await page.setContent(slideHtml(scene, index, total, logos), { waitUntil: 'load' })
    await page.evaluate(() => document.fonts.ready)

    const file = path.join(slidesDir, `slide-${String(index).padStart(2, '0')}.png`)
    await page.screenshot({ path: file, type: 'png' })
    return file
  } finally {
    await browser.close()
  }
}

async function main() {
  const audioDir = path.join(outDir, 'audio')
  const slidesDir = path.join(outDir, 'slides')
  const clipsDir = path.join(outDir, 'clips')
  await fs.mkdir(audioDir, { recursive: true })
  await fs.mkdir(slidesDir, { recursive: true })
  await fs.mkdir(clipsDir, { recursive: true })

  const [logoLight, logoDark] = await Promise.all([
    fs.readFile(path.join(root, 'public', 'brand', 'logo.svg'), 'utf8'),
    fs.readFile(path.join(root, 'public', 'brand', 'logo-dark.svg'), 'utf8'),
  ])
  const logos = { light: logoLight, dark: logoDark }

  const results = []
  for (const [index, scene] of scenes.entries()) {
    const number = index + 1
    console.log(`\nCena ${number}/${scenes.length}: ${scene.title}`)
    const audio = await synthesizeScene(scene, number, audioDir)
    const slide = await renderSlide(scene, number, scenes.length, slidesDir, logos)

    const clip = path.join(clipsDir, `clip-${String(number).padStart(2, '0')}.mp4`)
    await ffmpeg([
      '-loop',
      '1',
      '-framerate',
      '30',
      '-i',
      slide,
      '-i',
      audio.final,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-tune',
      'stillimage',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '48000',
      '-ac',
      '1',
      '-shortest',
      '-movflags',
      '+faststart',
      clip,
    ])

    results.push({ ...audio, slide, clip, title: scene.title })
    console.log(
      `  [OK] ${audio.chunks} bloco(s) de TTS, ${audio.duration.toFixed(1)}s de áudio`,
    )
  }

  const concatList = path.join(outDir, 'concat.txt')
  await fs.writeFile(
    concatList,
    results.map((result) => `file '${result.clip.replace(/'/g, "'\\''")}'`).join('\n'),
    'utf8',
  )

  const final = path.join(outDir, 'teste-google-tts.mp4')
  await ffmpeg([
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    concatList,
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    final,
  ])

  const total = await durationSeconds(final)
  console.log(`\nVídeo: ${final}`)
  console.log(`Duração: ${total.toFixed(1)}s`)
  console.log(
    `Cenas: ${results.map((result) => `${result.title} (${result.duration.toFixed(1)}s)`).join(' · ')}`,
  )
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
