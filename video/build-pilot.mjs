/**
 * Build de videoaula — Língua Portuguesa SEE-SP.
 *
 * Lê o roteiro em Markdown, gera áudio por cena com OpenAI TTS, renderiza os
 * slides com Playwright e monta o MP4 com FFmpeg.
 *
 * Uso:
 *   node build-pilot.mjs                      # crase, modo final (compatibilidade)
 *   node build-pilot.mjs --aula <roteiro.md>  # outra aula
 *   node build-pilot.mjs --preview            # prévia com marca d'água
 *   node build-pilot.mjs --out <pasta>        # pasta em video/out/
 *
 * Requer OPENAI_API_KEY no video/.env ou no .env.local da raiz.
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { slideHtml, SLIDE_VERSION } from './slides.mjs'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')

const args = process.argv.slice(2)
const argValue = (name, fallback) => {
  const index = args.indexOf(name)
  if (index === -1) return fallback
  const value = args[index + 1]
  return value && !value.startsWith('--') ? value : fallback
}

const PREVIEW = args.includes('--preview')
const roteiroPath = path.resolve(
  root,
  argValue('--aula', path.join('aulas', 'lingua-portuguesa-see-sp', 'crase', 'roteiro.md')),
)
const slug = path.basename(path.dirname(roteiroPath))
const defaultOut = slug === 'crase' ? 'piloto-crase' : slug
const outName = path.basename(argValue('--out', defaultOut))
const outDir = path.join(here, 'out', outName)
const audioDir = path.join(outDir, 'audio')
const slidesDir = path.join(outDir, 'slides')
const clipsDir = path.join(outDir, 'clips')
const finalVideo = path.join(outDir, `${outName}.mp4`)

const FFMPEG_PRESET = PREVIEW ? 'veryfast' : 'medium'
const FFMPEG_CRF = PREVIEW ? '22' : '20'
const FFMPEG_FPS = PREVIEW ? 15 : 30
const TRANSITION_SECONDS = 0.25
const PRICE_PER_MILLION_CHARS = 30 // referência tts-1-hd

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function run(command, args) {
  const { stdout, stderr } = await execFileAsync(command, args, {
    maxBuffer: 40 * 1024 * 1024,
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

async function exists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

async function reuseAudioByHash(audioKey, target) {
  const files = await fs.readdir(audioDir)
  const match = files.find((file) => file.endsWith(`-${audioKey}-norm.wav`))
  if (!match) return false
  await fs.copyFile(path.join(audioDir, match), target)
  return true
}

function parseRoteiro(markdown) {
  const frontmatter = markdown.match(/^---\n([\s\S]*?)\n---\n/)
  if (!frontmatter) throw new Error('Frontmatter ausente no roteiro.')

  const meta = {}
  for (const line of frontmatter[1].split('\n')) {
    const separator = line.indexOf(':')
    if (separator === -1) continue
    const key = line.slice(0, separator).trim()
    const value = line
      .slice(separator + 1)
      .trim()
      .replace(/^"(.*)"$/, '$1')
    if (key) meta[key] = value
  }

  const body = markdown.slice(frontmatter[0].length)
  const blocks = body.split(/^## Cena /m).slice(1)

  const scenes = blocks.map((block, index) => {
    const lines = block.split('\n')
    const title = lines[0].replace(/^\d+\s*—\s*/, '').trim()
    const tipo = block.match(/<!--\s*tipo:\s*([^\s]+)\s*-->/)?.[1] ?? 'conceito'
    const secao = block.match(/<!--\s*secao:\s*([^\s]+)\s*-->/)?.[1] ?? ''
    const voz = block.match(/<!--\s*voz:\s*([^\s]+)\s*-->/)?.[1] ?? meta.voz_principal
    const fonte = block.match(/<!--\s*fonte:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''
    const takeaway = block.match(/<!--\s*takeaway:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''
    const exemplo = block.match(/<!--\s*exemplo:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''
    const contraexemplo =
      block.match(/<!--\s*contraexemplo:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''
    const banner = block.match(/<!--\s*banner:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''
    const resposta = block.match(/<!--\s*resposta:\s*([A-D])\s*-->/)?.[1] ?? ''
    const nota = block.match(/<!--\s*nota:\s*([\s\S]*?)-->/)?.[1]?.trim() ?? ''

    const slideSection =
      block.match(/### Slide\n([\s\S]*?)(?=\n### Narração)/)?.[1] ?? ''
    const narration =
      block
        .match(/### Narração\n([\s\S]*?)(?=\n## |\n### |$)/)?.[1]
        ?.trim()
        .replace(/\n+/g, ' ') ?? ''

    const bullets = slideSection
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2).trim())

    return {
      index: index + 1,
      title,
      tipo,
      secao,
      voz,
      fonte,
      takeaway,
      exemplo,
      contraexemplo,
      banner,
      resposta,
      nota,
      bullets,
      narration,
    }
  })

  return { meta, scenes }
}

function voiceConfig(scene, meta) {
  const isBanca = scene.voz === meta.voz_banca
  return {
    voice: isBanca ? meta.voz_banca : meta.voz_principal,
    speed: Number(
      isBanca ? meta.velocidade_banca ?? '1' : meta.velocidade_principal ?? '0.8',
    ),
  }
}

function audioHash(scene, voice, speed, model) {
  return crypto
    .createHash('sha256')
    .update(`${scene.narration}|${voice}|${speed}|${model}`)
    .digest('hex')
    .slice(0, 12)
}

function slideHash(scene, meta, total) {
  return crypto
    .createHash('sha256')
    .update(
      [
        SLIDE_VERSION,
        PREVIEW,
        meta.aula,
        meta.banca,
        meta.disciplina,
        meta.curso,
        meta.capa_visual,
        meta.capa_card_label,
        meta.capa_card_text,
        meta.capa_meta,
        meta.gancho_visual,
        meta.sintese_titulo,
        meta.sintese_rotulo,
        meta.sintese_destaque,
        scene.index,
        total,
        scene.title,
        scene.tipo,
        scene.secao,
        scene.takeaway,
        scene.exemplo,
        scene.contraexemplo,
        scene.banner,
        scene.resposta,
        scene.nota,
        scene.bullets.join('|'),
      ].join('||'),
    )
    .digest('hex')
    .slice(0, 12)
}

function clipHash(audio, slide) {
  return crypto
    .createHash('sha256')
    .update(`${audio}|${slide}|${FFMPEG_PRESET}|${FFMPEG_CRF}|${FFMPEG_FPS}`)
    .digest('hex')
    .slice(0, 12)
}

async function synthesize(scene, voice, speed, model, targetWav) {
  if (await exists(targetWav)) {
    return { cached: true }
  }

  const body = {
    model,
    voice,
    input: scene.narration,
    response_format: 'wav',
    speed,
  }

  if (model === 'gpt-4o-mini-tts') {
    body.instructions =
      'Fale em português do Brasil com tom de professor didático, ritmo pausado, dicção clara e ênfase natural nas exceções.'
  }

  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`OpenAI ${voice}: ${response.status} ${detail.slice(0, 500)}`)
  }

  const rawWav = targetWav.replace('-norm.wav', '-raw.wav')
  await fs.writeFile(rawWav, Buffer.from(await response.arrayBuffer()))

  await ffmpeg([
    '-i',
    rawWav,
    '-af',
    'loudnorm=I=-16:TP=-1.5:LRA=11,adelay=250:all=1,apad=pad_dur=0.35',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    targetWav,
  ])

  return { cached: false }
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error('OPENAI_API_KEY ausente. Coloque em video/.env ou no .env.local da raiz.')
    process.exit(1)
  }

  const markdown = await fs.readFile(roteiroPath, 'utf8')
  const { meta, scenes } = parseRoteiro(markdown)
  if (!scenes.length) throw new Error('Nenhuma cena encontrada no roteiro.')

  await fs.mkdir(audioDir, { recursive: true })
  await fs.mkdir(slidesDir, { recursive: true })
  await fs.mkdir(clipsDir, { recursive: true })

  const [logoLight, logoDark, lexend] = await Promise.all([
    fs.readFile(path.join(here, 'assets', 'brand', 'logo-slide.svg'), 'utf8'),
    fs.readFile(path.join(here, 'assets', 'brand', 'logo-slide-dark.svg'), 'utf8'),
    fs.readFile(path.join(here, 'assets', 'fonts', 'lexend-latin.woff2')),
  ])
  const logos = { light: logoLight, dark: logoDark }
  const fontCss = `@font-face{font-family:'Lexend';font-style:normal;font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${lexend.toString('base64')}) format('woff2');}`

  const model = meta.modelo_tts ?? 'tts-1-hd'
  const totalChars = scenes.reduce((sum, scene) => sum + scene.narration.length, 0)
  console.log(
    `Aula: ${meta.aula}\nRoteiro: ${roteiroPath}\nCenas: ${scenes.length} · ${totalChars} caracteres · modelo ${model}\nPrévia: ${PREVIEW ? 'sim' : 'não'} · saída: ${outDir}\n`,
  )

  const browser = await chromium.launch()
  const results = []
  let fontChecked = false

  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })

    for (const scene of scenes) {
      const number = String(scene.index).padStart(2, '0')
      const { voice, speed } = voiceConfig(scene, meta)
      const audioKey = audioHash(scene, voice, speed, model)
      const slideKey = slideHash(scene, meta, scenes.length)
      const clipKey = clipHash(audioKey, slideKey)

      const audio = path.join(audioDir, `cena-${number}-${audioKey}-norm.wav`)
      const slide = path.join(slidesDir, `slide-${number}-${slideKey}.png`)
      const clip = path.join(clipsDir, `clip-${number}-${clipKey}.mp4`)

      console.log(
        `Cena ${number}: ${scene.title} · ${voice} ${speed} · ${scene.narration.split(/\s+/).length} palavras`,
      )

      if (!(await exists(audio))) {
        if (await reuseAudioByHash(audioKey, audio)) {
          console.log('  [cache] áudio por hash')
        } else {
          await synthesize(scene, voice, speed, model, audio)
          await delay(350)
        }
      } else {
        console.log('  [cache] áudio')
      }

      const duration = await durationSeconds(audio)

      if (!(await exists(clip))) {
        if (!(await exists(slide))) {
          await page.setContent(
            slideHtml({
              scene,
              index: scene.index,
              total: scenes.length,
              meta,
              logos,
              preview: PREVIEW,
              fontCss,
            }),
            { waitUntil: 'load' },
          )
          await page.evaluate(() => document.fonts.ready)

          if (!fontChecked) {
            const loaded = await page.evaluate(() => document.fonts.check('16px Lexend'))
            console.log(`  [fonte] Lexend: ${loaded ? 'ok' : 'fallback'}`)
            fontChecked = true
          }

          const overflow = await page.evaluate(() => {
            const main = document.querySelector('main')
            return main ? main.scrollHeight - main.clientHeight > 2 : false
          })
          if (overflow) console.warn(`  [aviso] possível overflow na cena ${number}`)

          await page.screenshot({ path: slide, type: 'png' })
        } else {
          console.log('  [cache] slide')
        }

        await ffmpeg([
          '-loop',
          '1',
          '-framerate',
          String(FFMPEG_FPS),
          '-i',
          slide,
          '-i',
          audio,
          '-c:v',
          'libx264',
          '-preset',
          FFMPEG_PRESET,
          '-crf',
          FFMPEG_CRF,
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
      } else {
        console.log('  [cache] clipe')
      }

      const clipDuration = await durationSeconds(clip)

      results.push({
        index: scene.index,
        title: scene.title,
        tipo: scene.tipo,
        voz: voice,
        speed,
        audioKey,
        slideKey,
        clipKey,
        duration,
        clipDuration,
        slide,
        clip,
        fonte: scene.fonte,
        resposta: scene.resposta,
      })
      console.log(`  [ok] ${duration.toFixed(1)}s`)
    }
  } finally {
    await browser.close()
  }

  const inputs = results.flatMap((result) => ['-i', result.clip])
  const filters = []
  let accumulated = results[0].clipDuration
  let videoLabel = '0:v'
  let audioLabel = '0:a'

  for (let i = 0; i < results.length - 1; i += 1) {
    const nextVideo = `v${i + 1}`
    const nextAudio = `a${i + 1}`
    const offset = Math.max(0, accumulated - TRANSITION_SECONDS)
    const touchesDark =
      results[i].tipo === 'capa' ||
      results[i].tipo === 'sintese' ||
      results[i + 1].tipo === 'capa' ||
      results[i + 1].tipo === 'sintese'
    const transition = touchesDark ? 'fadeblack' : 'fade'

    filters.push(
      `[${videoLabel}][${i + 1}:v]xfade=transition=${transition}:duration=${TRANSITION_SECONDS}:offset=${offset.toFixed(3)}[${nextVideo}]`,
    )
    filters.push(
      `[${audioLabel}][${i + 1}:a]acrossfade=d=${TRANSITION_SECONDS}:c1=tri:c2=tri[${nextAudio}]`,
    )

    videoLabel = nextVideo
    audioLabel = nextAudio
    accumulated = accumulated + results[i + 1].clipDuration - TRANSITION_SECONDS
  }

  const fadeOutStart = Math.max(0, accumulated - 0.15)
  filters.push(
    `[${audioLabel}]loudnorm=I=-16:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.02,afade=t=out:st=${fadeOutStart.toFixed(3)}:d=0.15[aout]`,
  )

  const final = finalVideo
  await ffmpeg([
    ...inputs,
    '-filter_complex',
    filters.join(';'),
    '-map',
    `[${videoLabel}]`,
    '-map',
    '[aout]',
    '-c:v',
    'libx264',
    '-preset',
    FFMPEG_PRESET,
    '-crf',
    FFMPEG_CRF,
    '-pix_fmt',
    'yuv420p',
    '-r',
    String(FFMPEG_FPS),
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-movflags',
    '+faststart',
    final,
  ])

  const totalDuration = await durationSeconds(final)
  const estimatedCost = (totalChars / 1_000_000) * PRICE_PER_MILLION_CHARS

  const manifest = {
    aula: meta.aula,
    curso: meta.curso,
    disciplina: meta.disciplina,
    banca: meta.banca,
    modelo: model,
    preview: PREVIEW,
    status: meta.status,
    slideVersion: SLIDE_VERSION,
    cenas: results.map((result) => ({
      index: result.index,
      title: result.title,
      tipo: result.tipo,
      voz: result.voz,
      speed: result.speed,
      audioKey: result.audioKey,
      slideKey: result.slideKey,
      clipKey: result.clipKey,
      duration: Number(result.duration.toFixed(3)),
      clipDuration: Number(result.clipDuration.toFixed(3)),
      fonte: result.fonte,
      resposta: result.resposta,
    })),
    transitionSeconds: TRANSITION_SECONDS,
    totalDuration: Number(totalDuration.toFixed(3)),
    characters: totalChars,
    estimatedCostUsd: Number(estimatedCost.toFixed(3)),
    video: final,
  }

  await fs.writeFile(
    path.join(outDir, 'manifest.json'),
    JSON.stringify(manifest, null, 2),
    'utf8',
  )

  console.log(`\nVídeo: ${final}`)
  console.log(`Duração: ${totalDuration.toFixed(1)}s`)
  console.log(`Custo estimado de TTS: US$ ${estimatedCost.toFixed(3)}`)
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
