/**
 * Comparação de vozes para o piloto.
 *
 * Gera o mesmo trecho em três vozes neurais da Microsoft (via edge-tts) e no
 * Google Translate TTS (google-tts-api). As vozes da Microsoft são as mesmas
 * oferecidas pelo Azure; o edge-tts serve só para escolher a voz sem custo.
 *
 * Uso:
 *   node compare-voices.mjs
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as googleTTS from 'google-tts-api'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, 'out', 'comparacao-vozes')
const slidePath = path.join(here, 'out', 'teste-google-tts', 'slides', 'slide-03.png')

const baseText =
  'Artigo quinto, inciso segundo. A presunção de legitimidade é relativa. O ato nasce com aparência de validade, mas admite prova em contrário. Atenção à exceção: a banca troca relativa por absoluta.'

const samples = [
  { id: 'francisca', label: 'Francisca', engine: 'edge', voice: 'pt-BR-FranciscaNeural' },
  { id: 'antonio', label: 'Antonio', engine: 'edge', voice: 'pt-BR-AntonioNeural' },
  { id: 'thalita', label: 'Thalita', engine: 'edge', voice: 'pt-BR-ThalitaMultilingualNeural' },
  { id: 'google', label: 'Google Translate', engine: 'google' },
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

async function toWav(mp3, wav) {
  await ffmpeg(['-i', mp3, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', wav])
}

async function normalizeWav(input, output) {
  await ffmpeg([
    '-i',
    input,
    '-af',
    'loudnorm=I=-16:TP=-1.5:LRA=11',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-c:a',
    'pcm_s16le',
    output,
  ])
}

async function makeSilence(file, seconds) {
  await ffmpeg([
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=48000:cl=mono',
    '-t',
    String(seconds),
    '-c:a',
    'pcm_s16le',
    file,
  ])
}

async function concatWavs(files, output, silenceFile) {
  const list = path.join(outDir, 'concat.txt')
  const lines = []
  files.forEach((file, index) => {
    lines.push(file)
    if (index < files.length - 1 && silenceFile) lines.push(silenceFile)
  })
  await fs.writeFile(
    list,
    lines.map((file) => `file '${file.replace(/'/g, "'\\''")}'`).join('\n'),
    'utf8',
  )
  await ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', output])
}

async function edgeSample(sample, text) {
  const mp3 = path.join(outDir, `${sample.id}.mp3`)
  console.log(`[EDGE] ${sample.label} (${sample.voice})`)
  await run('uvx', [
    'edge-tts',
    '--voice',
    sample.voice,
    '--rate=-5%',
    '--text',
    `Esta é a voz ${sample.label}. ${text}`,
    '--write-media',
    mp3,
  ])
  return mp3
}

async function googleSample(text) {
  console.log('[GOOGLE] Google Translate TTS')
  const chunks = await googleTTS.getAllAudioBase64(`Esta é a voz Google Translate. ${text}`, {
    lang: 'pt',
    slow: false,
    splitPunct: ',.?;!',
    timeout: 30000,
  })

  const wavs = []
  for (const [index, chunk] of chunks.entries()) {
    const mp3 = path.join(outDir, `google-chunk-${index + 1}.mp3`)
    const wav = path.join(outDir, `google-chunk-${index + 1}.wav`)
    await fs.writeFile(mp3, Buffer.from(chunk.base64, 'base64'))
    await toWav(mp3, wav)
    wavs.push(wav)
    await delay(350)
  }

  const silence = path.join(outDir, 'silencio-250ms.wav')
  await makeSilence(silence, 0.25)
  const raw = path.join(outDir, 'google-raw.wav')
  await concatWavs(wavs, raw, silence)

  const mp3 = path.join(outDir, 'google.mp3')
  await ffmpeg(['-i', raw, '-c:a', 'libmp3lame', '-b:a', '128k', mp3])
  return mp3
}

async function main() {
  await fs.mkdir(outDir, { recursive: true })

  const normalized = []
  for (const sample of samples) {
    const mp3 =
      sample.engine === 'edge' ? await edgeSample(sample, baseText) : await googleSample(baseText)
    const wav = path.join(outDir, `${sample.id}.wav`)
    await toWav(mp3, wav)

    const normalizedWav = path.join(outDir, `${sample.id}-normalizado.wav`)
    await normalizeWav(wav, normalizedWav)
    normalized.push({ ...sample, mp3, wav: normalizedWav })
  }

  const gap = path.join(outDir, 'silencio-1s.wav')
  await makeSilence(gap, 1)
  const combinedWav = path.join(outDir, 'comparacao-vozes.wav')
  await concatWavs(
    normalized.map((sample) => sample.wav),
    combinedWav,
    gap,
  )

  const combinedMp3 = path.join(outDir, 'comparacao-vozes.mp3')
  await ffmpeg(['-i', combinedWav, '-c:a', 'libmp3lame', '-b:a', '128k', combinedMp3])

  let hasSlide = true
  try {
    await fs.access(slidePath)
  } catch {
    hasSlide = false
  }

  if (hasSlide) {
    for (const sample of normalized) {
      const clip = path.join(outDir, `comparacao-${sample.id}.mp4`)
      await ffmpeg([
        '-loop',
        '1',
        '-framerate',
        '30',
        '-i',
        slidePath,
        '-i',
        sample.wav,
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
    }
  }

  console.log(`\nComparação: ${combinedMp3}`)
  for (const sample of normalized) {
    console.log(`${sample.label}: ${(await durationSeconds(sample.wav)).toFixed(1)}s`)
  }
  if (hasSlide) console.log(`Vídeos individuais: ${outDir}/comparacao-<voz>.mp4`)
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
