/**
 * Comparação de vozes Azure para PT-BR, com foco nas HD.
 *
 * Requer:
 *   AZURE_SPEECH_KEY=...
 *   AZURE_SPEECH_REGION=brazilsouth
 *
 * Uso:
 *   npm run compare:azure-hd
 *
 * O script consulta a lista de vozes da região, mostra as disponíveis em pt-BR
 * e gera apenas as que existem. Nenhuma chave é impressa.
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, 'out', 'comparacao-azure-hd')
const slidePath = path.join(here, 'out', 'teste-google-tts', 'slides', 'slide-03.png')

const baseText =
  'Artigo quinto, inciso segundo. A presunção de legitimidade é relativa. O ato nasce com aparência de validade, mas admite prova em contrário. Atenção à exceção: a banca troca relativa por absoluta.'

const candidates = [
  {
    id: 'thalita-hd',
    label: 'Thalita HD',
    voice: 'pt-BR-Thalita:DragonHDLatestNeural',
  },
  {
    id: 'macerio-hd',
    label: 'Macerio HD',
    voice: 'pt-BR-Macerio:DragonHDLatestNeural',
  },
  {
    id: 'luana-hd',
    label: 'Luana HD',
    voice: 'pt-BR-Luana:MAI-Voice-2',
  },
  {
    id: 'pedro-hd',
    label: 'Pedro HD',
    voice: 'pt-BR-Pedro:MAI-Voice-2',
  },
  {
    id: 'antonio-standard',
    label: 'Antonio standard',
    voice: 'pt-BR-AntonioNeural',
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

function escapeXml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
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

function endpoint() {
  return `https://${process.env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`
}

async function listVoices() {
  const response = await fetch(
    `https://${process.env.AZURE_SPEECH_REGION}.tts.speech.microsoft.com/cognitiveservices/voices/list`,
    {
      headers: {
        'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
      },
    },
  )

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Lista de vozes: ${response.status} ${detail.slice(0, 400)}`)
  }

  const voices = await response.json()
  return voices.filter((voice) => voice.Locale === 'pt-BR')
}

async function azureRequest(ssml) {
  return fetch(endpoint(), {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
      'User-Agent': 'futuro-servidor-video-test',
    },
    body: ssml,
  })
}

async function synthesize(candidate) {
  const voice = escapeXml(candidate.voice)
  const body = escapeXml(`Esta é a voz ${candidate.label}. ${baseText}`)
  const withRate = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><voice name="${voice}"><prosody rate="-5%">${body}</prosody></voice></speak>`
  const plain = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><voice name="${voice}">${body}</voice></speak>`

  let response = await azureRequest(withRate)
  if (!response.ok && response.status === 400) {
    response = await azureRequest(plain)
  }

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`${candidate.voice}: ${response.status} ${detail.slice(0, 500)}`)
  }

  const mp3 = path.join(outDir, `${candidate.id}.mp3`)
  await fs.writeFile(mp3, Buffer.from(await response.arrayBuffer()))
  return mp3
}

async function main() {
  if (!process.env.AZURE_SPEECH_KEY || !process.env.AZURE_SPEECH_REGION) {
    console.error(
      'AZURE_SPEECH_KEY e AZURE_SPEECH_REGION são obrigatórios. Coloque em video/.env ou no .env.local da raiz.',
    )
    process.exit(1)
  }

  await fs.mkdir(outDir, { recursive: true })

  console.log(`Região: ${process.env.AZURE_SPEECH_REGION}\n`)
  const voices = await listVoices()
  await fs.writeFile(
    path.join(outDir, 'vozes-pt-br.json'),
    JSON.stringify(voices, null, 2),
    'utf8',
  )

  console.log('Vozes pt-BR disponíveis nesta região:')
  for (const voice of voices) {
    console.log(`- ${voice.ShortName} · ${voice.Gender} · ${voice.VoiceType}`)
  }
  console.log('')

  const available = new Set(voices.map((voice) => voice.ShortName))
  const selected = candidates.filter((candidate) => available.has(candidate.voice))
  const missing = candidates.filter((candidate) => !available.has(candidate.voice))

  for (const candidate of missing) {
    console.log(`[SKIP] ${candidate.label}: ${candidate.voice} não disponível na região.`)
  }

  if (!selected.length) {
    console.error(
      '\nNenhuma voz candidata está disponível. Tente outra região (ex.: eastus) ou confira os nomes no JSON gerado.',
    )
    process.exit(1)
  }

  console.log('')
  const results = []
  for (const candidate of selected) {
    console.log(`[GERANDO] ${candidate.label} (${candidate.voice})`)
    try {
      const mp3 = await synthesize(candidate)
      const wav = path.join(outDir, `${candidate.id}.wav`)
      await ffmpeg(['-i', mp3, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', wav])

      const normalized = path.join(outDir, `${candidate.id}-normalizado.wav`)
      await normalizeWav(wav, normalized)
      const duration = await durationSeconds(normalized)
      results.push({ ...candidate, wav: normalized, duration })
      console.log(`  [OK] ${duration.toFixed(1)}s`)
    } catch (error) {
      console.error(`  [ERRO] ${error.message}`)
    }
    await delay(400)
  }

  if (!results.length) {
    console.error('\nNenhuma amostra foi gerada.')
    process.exit(1)
  }

  const gap = path.join(outDir, 'silencio-1s.wav')
  await makeSilence(gap, 1)

  const combinedWav = path.join(outDir, 'comparacao-azure-hd.wav')
  await concatWavs(
    results.map((result) => result.wav),
    combinedWav,
    gap,
  )

  const combinedMp3 = path.join(outDir, 'comparacao-azure-hd.mp3')
  await ffmpeg(['-i', combinedWav, '-c:a', 'libmp3lame', '-b:a', '128k', combinedMp3])

  let hasSlide = true
  try {
    await fs.access(slidePath)
  } catch {
    hasSlide = false
  }

  if (hasSlide) {
    for (const result of results) {
      const clip = path.join(outDir, `comparacao-azure-hd-${result.id}.mp4`)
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
    `Vozes: ${results.map((result) => `${result.label} (${result.duration.toFixed(1)}s)`).join(' · ')}`,
  )
  if (hasSlide) console.log(`Vídeos: ${outDir}/comparacao-azure-hd-<voz>.mp4`)
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
