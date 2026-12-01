/**
 * Comparação de vozes da OpenAI com tts-1-hd (ou outro modelo via env).
 *
 * Uso:
 *   npm run compare:openai-hd
 *   OPENAI_TTS_MODEL=gpt-4o-mini-tts OPENAI_TTS_VOICES=alloy,onyx,nova npm run compare:openai-hd
 *
 * Requer OPENAI_API_KEY no video/.env ou no .env.local da raiz.
 * Nenhuma chave é impressa.
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const model = process.env.OPENAI_TTS_MODEL ?? 'tts-1-hd'
const speed = Number(process.env.OPENAI_TTS_SPEED ?? '1')
const voices = (process.env.OPENAI_TTS_VOICES ?? 'alloy,onyx,nova,echo,shimmer')
  .split(',')
  .map((voice) => voice.trim())
  .filter(Boolean)

if (!Number.isFinite(speed) || speed < 0.25 || speed > 4) {
  console.error('OPENAI_TTS_SPEED deve ficar entre 0.25 e 4.0.')
  process.exit(1)
}

const speedSuffix = speed === 1 ? '' : `-speed-${speed}`
const outDir = path.join(here, 'out', `comparacao-${model}${speedSuffix}`)
const slidePath = path.join(here, 'out', 'teste-google-tts', 'slides', 'slide-03.png')

const baseText =
  'Artigo quinto, inciso segundo. A presunção de legitimidade é relativa. O ato nasce com aparência de validade, mas admite prova em contrário. Atenção à exceção: a banca troca relativa por absoluta.'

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

async function requestSpeech(body) {
  return fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

async function synthesize(voice) {
  const body = {
    model,
    voice,
    input: `Esta é a voz ${voice}. ${baseText}`,
    response_format: 'wav',
    speed,
  }

  if (model === 'gpt-4o-mini-tts') {
    body.instructions =
      'Fale em português do Brasil com tom de professor didático, ritmo pausado, dicção clara e ênfase natural na palavra exceção.'
  }

  let response = await requestSpeech(body)

  if (!response.ok) {
    const detail = await response.text()
    if (response.status === 400 || response.status === 404) {
      const fallback = { ...body, model: 'tts-1' }
      delete fallback.instructions
      response = await requestSpeech(fallback)
      if (response.ok) {
        console.log(`  [fallback] ${voice} usando tts-1`)
      }
    }

    if (!response.ok) {
      throw new Error(`${voice}: ${response.status} ${detail.slice(0, 400)}`)
    }
  }

  const wav = path.join(outDir, `${voice}.wav`)
  await fs.writeFile(wav, Buffer.from(await response.arrayBuffer()))
  return wav
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error('OPENAI_API_KEY ausente. Coloque em video/.env ou no .env.local da raiz.')
    process.exit(1)
  }

  await fs.mkdir(outDir, { recursive: true })
  console.log(`Modelo: ${model}\nVelocidade: ${speed}\nVozes: ${voices.join(', ')}\n`)

  const results = []
  for (const voice of voices) {
    console.log(`[GERANDO] ${voice}`)
    try {
      const raw = await synthesize(voice)
      const normalized = path.join(outDir, `${voice}-normalizado.wav`)
      await normalizeWav(raw, normalized)
      const duration = await durationSeconds(normalized)
      results.push({ voice, wav: normalized, duration })
      console.log(`  [OK] ${duration.toFixed(1)}s`)
    } catch (error) {
      console.error(`  [ERRO] ${error.message}`)
    }
    await delay(400)
  }

  if (!results.length) {
    console.error('\nNenhuma amostra foi gerada. Confira o modelo e as vozes.')
    process.exit(1)
  }

  const gap = path.join(outDir, 'silencio-1s.wav')
  await makeSilence(gap, 1)

  const combinedWav = path.join(outDir, `comparacao-${model}${speedSuffix}.wav`)
  await concatWavs(
    results.map((result) => result.wav),
    combinedWav,
    gap,
  )

  const combinedMp3 = path.join(outDir, `comparacao-${model}${speedSuffix}.mp3`)
  await ffmpeg(['-i', combinedWav, '-c:a', 'libmp3lame', '-b:a', '128k', combinedMp3])

  let hasSlide = true
  try {
    await fs.access(slidePath)
  } catch {
    hasSlide = false
  }

  if (hasSlide) {
    for (const result of results) {
      const clip = path.join(outDir, `comparacao-${model}${speedSuffix}-${result.voice}.mp4`)
      await ffmpeg([
        '-loop',
        '1',
        '-framerate',
        '30',
        '-i',
        slidePath,
        '-i',
        result.wav,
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
  console.log(
    `Vozes: ${results.map((result) => `${result.voice} (${result.duration.toFixed(1)}s)`).join(' · ')}`,
  )
  if (hasSlide) console.log(`Vídeos: ${outDir}/comparacao-${model}${speedSuffix}-<voz>.mp4`)
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
