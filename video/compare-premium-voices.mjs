/**
 * Comparação de vozes premium: Azure HD e OpenAI.
 *
 * Requer video/.env com:
 *   OPENAI_API_KEY=...
 *   AZURE_SPEECH_KEY=...
 *   AZURE_SPEECH_REGION=brazilsouth
 *
 * Uso:
 *   node --env-file-if-exists=.env compare-premium-voices.mjs
 *
 * O script pula o provedor cuja chave não estiver configurada e continua com
 * os demais. Nenhuma chave é impressa.
 */

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const execFileAsync = promisify(execFile)
const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, 'out', 'comparacao-premium')
const slidePath = path.join(here, 'out', 'teste-google-tts', 'slides', 'slide-03.png')

const baseText =
  'Artigo quinto, inciso segundo. A presunção de legitimidade é relativa. O ato nasce com aparência de validade, mas admite prova em contrário. Atenção à exceção: a banca troca relativa por absoluta.'

const samples = [
  {
    id: 'azure-thalita-hd',
    label: 'Azure Thalita HD',
    provider: 'azure',
    voice: 'pt-BR-Thalita:DragonHDLatestNeural',
  },
  {
    id: 'azure-macerio-hd',
    label: 'Azure Macerio HD',
    provider: 'azure',
    voice: 'pt-BR-Macerio:DragonHDLatestNeural',
  },
  {
    id: 'azure-luana-hd',
    label: 'Azure Luana HD',
    provider: 'azure',
    voice: 'pt-BR-Luana:MAI-Voice-2',
  },
  {
    id: 'azure-pedro-hd',
    label: 'Azure Pedro HD',
    provider: 'azure',
    voice: 'pt-BR-Pedro:MAI-Voice-2',
  },
  {
    id: 'openai-alloy',
    label: 'OpenAI Alloy',
    provider: 'openai',
    model: 'gpt-4o-mini-tts',
    voice: 'alloy',
  },
  {
    id: 'openai-onyx',
    label: 'OpenAI Onyx',
    provider: 'openai',
    model: 'gpt-4o-mini-tts',
    voice: 'onyx',
  },
]

const hasAzure = Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION)
const hasOpenAI = Boolean(process.env.OPENAI_API_KEY)

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

class SkipSample extends Error {}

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

async function toWav(input, output) {
  await ffmpeg(['-i', input, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s16le', output])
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

async function azureRequest(ssml) {
  const region = process.env.AZURE_SPEECH_REGION
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`

  return fetch(endpoint, {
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

async function azureSample(sample, text) {
  if (!hasAzure) throw new SkipSample('Azure sem AZURE_SPEECH_KEY/REGION')

  const voice = escapeXml(sample.voice)
  const body = escapeXml(text)
  const ssmlWithRate = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><voice name="${voice}"><prosody rate="-5%">${body}</prosody></voice></speak>`
  const ssmlPlain = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="pt-BR"><voice name="${voice}">${body}</voice></speak>`

  let response = await azureRequest(ssmlWithRate)
  if (!response.ok && response.status === 400) {
    response = await azureRequest(ssmlPlain)
  }

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Azure ${sample.voice}: ${response.status} ${detail.slice(0, 400)}`)
  }

  const file = path.join(outDir, `${sample.id}.mp3`)
  await fs.writeFile(file, Buffer.from(await response.arrayBuffer()))
  return file
}

async function openaiRequest(body) {
  return fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })
}

async function openaiSample(sample, text) {
  if (!hasOpenAI) throw new SkipSample('OpenAI sem OPENAI_API_KEY')

  const body = {
    model: sample.model,
    voice: sample.voice,
    input: text,
    response_format: 'wav',
  }

  if (sample.model === 'gpt-4o-mini-tts') {
    body.instructions =
      'Fale em português do Brasil com tom de professor didático, ritmo pausado, dicção clara e ênfase natural na palavra exceção.'
  }

  let response = await openaiRequest(body)

  if (!response.ok) {
    const detail = await response.text()
    // Alguns projetos ainda não têm o gpt-4o-mini-tts liberado; cai para o tts-1-hd.
    if (sample.model === 'gpt-4o-mini-tts' && (response.status === 404 || response.status === 400)) {
      const fallback = { ...body, model: 'tts-1-hd' }
      delete fallback.instructions
      response = await openaiRequest(fallback)
      if (response.ok) {
        console.log(`  [fallback] ${sample.label} usando tts-1-hd`)
      }
    }

    if (!response.ok) {
      throw new Error(`OpenAI ${sample.voice}: ${response.status} ${detail.slice(0, 400)}`)
    }
  }

  const file = path.join(outDir, `${sample.id}.wav`)
  await fs.writeFile(file, Buffer.from(await response.arrayBuffer()))
  return file
}

async function generate(sample, text) {
  const audio =
    sample.provider === 'azure' ? await azureSample(sample, text) : await openaiSample(sample, text)

  const wav = path.join(outDir, `${sample.id}.wav`)
  if (!audio.endsWith('.wav')) await toWav(audio, wav)
  else if (audio !== wav) await fs.copyFile(audio, wav)

  const normalized = path.join(outDir, `${sample.id}-normalizado.wav`)
  await normalizeWav(wav, normalized)
  return { ...sample, wav: normalized }
}

async function main() {
  await fs.mkdir(outDir, { recursive: true })

  if (!hasAzure && !hasOpenAI) {
    console.error(
      'Nenhuma chave encontrada. Crie video/.env com OPENAI_API_KEY e/ou AZURE_SPEECH_KEY + AZURE_SPEECH_REGION.',
    )
    process.exit(1)
  }

  console.log(`Azure: ${hasAzure ? 'configurado' : 'sem chave'} · OpenAI: ${hasOpenAI ? 'configurado' : 'sem chave'}\n`)

  const results = []
  for (const sample of samples) {
    if (sample.provider === 'azure' && !hasAzure) continue
    if (sample.provider === 'openai' && !hasOpenAI) continue

    console.log(`[GERANDO] ${sample.label}`)
    try {
      const result = await generate(sample, `Esta é a voz ${sample.label}. ${baseText}`)
      results.push(result)
      console.log(`  [OK] ${(await durationSeconds(result.wav)).toFixed(1)}s`)
    } catch (error) {
      if (error instanceof SkipSample) {
        console.log(`  [SKIP] ${error.message}`)
      } else {
        console.error(`  [ERRO] ${error.message}`)
      }
    }
    await delay(400)
  }

  if (!results.length) {
    console.error('\nNenhuma amostra foi gerada. Confira as chaves, a região e os nomes das vozes.')
    process.exit(1)
  }

  const gap = path.join(outDir, 'silencio-1s.wav')
  await makeSilence(gap, 1)

  const combinedWav = path.join(outDir, 'comparacao-premium.wav')
  await concatWavs(
    results.map((result) => result.wav),
    combinedWav,
    gap,
  )

  const combinedMp3 = path.join(outDir, 'comparacao-premium.mp3')
  await ffmpeg(['-i', combinedWav, '-c:a', 'libmp3lame', '-b:a', '128k', combinedMp3])

  let hasSlide = true
  try {
    await fs.access(slidePath)
  } catch {
    hasSlide = false
  }

  if (hasSlide) {
    for (const result of results) {
      const clip = path.join(outDir, `comparacao-premium-${result.id}.mp4`)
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
  console.log(`Amostras: ${results.map((result) => result.label).join(' · ')}`)
  if (hasSlide) console.log(`Vídeos: ${outDir}/comparacao-premium-<voz>.mp4`)
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
