/**
 * Gera legenda VTT/SRT do piloto.
 *
 * Estratégia:
 * 1. transcreve o áudio final com Whisper (word timestamps);
 * 2. alinha os words ao texto do roteiro (que tem a grafia correta);
 * 3. agrupa as palavras em cues curtas e escreve VTT + SRT.
 *
 * Uso:
 *   npm run captions:pilot
 */

import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '..')
const audioPath = path.join(here, 'out', 'piloto-crase', 'piloto-crase.mp3')
const roteiroPath = path.join(
  root,
  'aulas',
  'lingua-portuguesa-see-sp',
  'crase',
  'roteiro.md',
)
const outDir = path.join(here, 'out', 'piloto-crase')
const entregaDir = path.join(outDir, 'entrega')

function parseRoteiro(markdown) {
  const frontmatter = markdown.match(/^---\n([\s\S]*?)\n---\n/)
  if (!frontmatter) throw new Error('Frontmatter ausente no roteiro.')

  const body = markdown.slice(frontmatter[0].length)
  const blocks = body.split(/^## Cena /m).slice(1)

  return blocks.map((block, index) => {
    const title = block.split('\n')[0].replace(/^\d+\s*—\s*/, '').trim()
    const narration =
      block
        .match(/### Narração\n([\s\S]*?)(?=\n## |\n### |$)/)?.[1]
        ?.trim()
        .replace(/\n+/g, ' ') ?? ''
    return { index: index + 1, title, narration }
  })
}

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function buildScriptTokens(scenes) {
  const tokens = []
  scenes.forEach((scene, sceneIndex) => {
    const words = scene.narration.split(/\s+/).filter(Boolean)
    for (const word of words) {
      const key = normalize(word)
      if (!key) continue
      tokens.push({ text: word, key, scene: sceneIndex })
    }
  })
  return tokens
}

async function transcribe() {
  const buffer = await fs.readFile(audioPath)
  const form = new FormData()
  form.append('file', new Blob([buffer], { type: 'audio/mpeg' }), 'piloto-crase.mp3')
  form.append('model', 'whisper-1')
  form.append('language', 'pt')
  form.append('response_format', 'verbose_json')
  form.append('timestamp_granularities[]', 'word')
  form.append('timestamp_granularities[]', 'segment')
  form.append(
    'prompt',
    'Aula de crase em português do Brasil. Termos: crase, à, às, àquele, àquela, àquilo, à medida que, SEE-SP, FGV.',
  )

  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: form,
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(`Whisper: ${response.status} ${detail.slice(0, 500)}`)
  }

  const data = await response.json()
  await fs.writeFile(
    path.join(outDir, 'transcricao.json'),
    JSON.stringify(data, null, 2),
    'utf8',
  )
  return data
}

function align(script, words) {
  const n = script.length
  const m = words.length
  const gap = -1.2
  const match = 2
  const mismatch = -1
  const width = m + 1
  const dir = new Uint8Array((n + 1) * width)
  let prev = new Float32Array(width)
  let curr = new Float32Array(width)

  for (let j = 0; j <= m; j += 1) prev[j] = j * gap

  for (let i = 1; i <= n; i += 1) {
    curr[0] = i * gap
    for (let j = 1; j <= m; j += 1) {
      const diag =
        prev[j - 1] + (script[i - 1].key === words[j - 1].key ? match : mismatch)
      const up = prev[j] + gap
      const left = curr[j - 1] + gap

      let best = diag
      let direction = 1
      if (up > best) {
        best = up
        direction = 2
      }
      if (left > best) {
        best = left
        direction = 3
      }

      curr[j] = best
      dir[i * width + j] = direction
    }
    const swap = prev
    prev = curr
    curr = swap
  }

  const pairs = []
  let i = n
  let j = m

  while (i > 0 || j > 0) {
    if (i === 0) {
      j -= 1
      continue
    }
    if (j === 0) {
      i -= 1
      continue
    }

    const direction = dir[i * width + j]
    if (direction === 1) {
      if (script[i - 1].key === words[j - 1].key) pairs.push([i - 1, j - 1])
      i -= 1
      j -= 1
    } else if (direction === 2) {
      i -= 1
    } else {
      j -= 1
    }
  }

  pairs.reverse()
  return pairs
}

function interpolate(timed, duration) {
  const matched = timed
    .map((token, index) => (token.start == null ? null : index))
    .filter((index) => index != null)

  if (!matched.length) {
    const step = duration / timed.length
    timed.forEach((token, index) => {
      token.start = index * step
      token.end = token.start + step * 0.9
    })
    return
  }

  const first = matched[0]
  const firstStart = timed[first].start
  for (let i = 0; i < first; i += 1) {
    const step = firstStart / (first + 1)
    timed[i].start = i * step
    timed[i].end = timed[i].start + step * 0.9
  }

  for (let k = 0; k < matched.length - 1; k += 1) {
    const a = matched[k]
    const b = matched[k + 1]
    if (b - a <= 1) continue
    const startA = timed[a].end
    const startB = Math.max(timed[b].start, startA)
    const step = (startB - startA) / (b - a)
    for (let i = a + 1; i < b; i += 1) {
      timed[i].start = startA + step * (i - a)
      timed[i].end = timed[i].start + step * 0.9
    }
  }

  const last = matched[matched.length - 1]
  const lastEnd = Math.max(timed[last].end, 0)
  const remaining = Math.max(duration - lastEnd, 0)
  const tailCount = timed.length - last - 1
  if (tailCount > 0) {
    const step = remaining / (tailCount + 1)
    for (let i = last + 1; i < timed.length; i += 1) {
      timed[i].start = lastEnd + step * (i - last)
      timed[i].end = timed[i].start + step * 0.9
    }
  }

  let cursor = 0
  for (const token of timed) {
    token.start = Math.max(token.start, cursor)
    token.end = Math.max(token.end, token.start + 0.05)
    cursor = token.end
  }
}

function buildCues(timed, duration) {
  const cues = []
  let current = null

  const push = () => {
    if (!current) return
    cues.push(current)
    current = null
  }

  for (const token of timed) {
    const previousEndsSentence = current && /[.!?;:]"?$/.test(current.lastText)
    const pause = current ? token.start - current.end : 0
    const breaks =
      current &&
      (token.scene !== current.scene ||
        current.words >= 9 ||
        current.text.length + token.text.length + 1 > 80 ||
        pause > 0.65 ||
        (previousEndsSentence && current.words >= 4))

    if (breaks) push()

    if (!current) {
      current = {
        scene: token.scene,
        words: 0,
        text: '',
        start: token.start,
        end: token.end,
        lastText: '',
      }
    }

    current.text += `${current.text ? ' ' : ''}${token.text}`
    current.words += 1
    current.end = token.end
    current.lastText = token.text

    if (/[.!?]$/.test(token.text) && current.words >= 4) push()
  }

  push()

  for (let index = 0; index < cues.length; index += 1) {
    const cue = cues[index]
    const next = cues[index + 1]
    const maxEnd = next ? next.start - 0.02 : duration
    cue.end = Math.min(cue.end + 0.1, maxEnd, duration)
    if (cue.end <= cue.start) cue.end = Math.min(cue.start + 0.4, duration)
  }

  return cues
}

function timestamp(seconds, separator = '.') {
  const ms = Math.max(0, Math.round(seconds * 1000))
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  const s = Math.floor((ms % 60_000) / 1000)
  const milli = ms % 1000
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${separator}${String(milli).padStart(3, '0')}`
}

function wrap(text, max = 42) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    if (!line) {
      line = word
    } else if (line.length + 1 + word.length <= max) {
      line += ` ${word}`
    } else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  return lines.slice(0, 2).join('\n')
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error('OPENAI_API_KEY ausente. Coloque em video/.env ou no .env.local da raiz.')
    process.exit(1)
  }

  const markdown = await fs.readFile(roteiroPath, 'utf8')
  const scenes = parseRoteiro(markdown)
  const script = buildScriptTokens(scenes)
  const data = await transcribe()
  const words = (data.words ?? [])
    .map((word) => ({
      word: word.word.trim(),
      key: normalize(word.word),
      start: Number(word.start),
      end: Number(word.end),
    }))
    .filter((word) => word.key && Number.isFinite(word.start) && Number.isFinite(word.end))

  if (!words.length) {
    throw new Error('Whisper não retornou word timestamps.')
  }

  const pairs = align(script, words)
  const timed = script.map((token) => ({ ...token, start: null, end: null }))

  for (const [scriptIndex, wordIndex] of pairs) {
    timed[scriptIndex].start = words[wordIndex].start
    timed[scriptIndex].end = words[wordIndex].end
  }

  const duration = Number(data.duration) || Math.max(...words.map((word) => word.end))
  interpolate(timed, duration)
  const cues = buildCues(timed, duration)

  const vtt = ['WEBVTT', '']
  for (const cue of cues) {
    vtt.push(`${timestamp(cue.start)} --> ${timestamp(cue.end)}`)
    vtt.push(wrap(cue.text))
    vtt.push('')
  }

  const srt = []
  cues.forEach((cue, index) => {
    srt.push(String(index + 1))
    srt.push(`${timestamp(cue.start, ',')} --> ${timestamp(cue.end, ',')}`)
    srt.push(wrap(cue.text).replace(/\n/g, '\n'))
    srt.push('')
  })

  await fs.mkdir(entregaDir, { recursive: true })
  await fs.writeFile(path.join(outDir, 'legenda.vtt'), vtt.join('\n'), 'utf8')
  await fs.writeFile(path.join(outDir, 'legenda.srt'), srt.join('\n'), 'utf8')
  await fs.writeFile(path.join(entregaDir, 'legenda.vtt'), vtt.join('\n'), 'utf8')
  await fs.writeFile(path.join(entregaDir, 'legenda.srt'), srt.join('\n'), 'utf8')

  const total = script.length
  const matched = pairs.length
  console.log(`Cues: ${cues.length}`)
  console.log(`Duração: ${duration.toFixed(1)}s`)
  console.log(`Alinhamento: ${matched}/${total} palavras (${((matched / total) * 100).toFixed(1)}%)`)
  console.log(`VTT: ${path.join(outDir, 'legenda.vtt')}`)
  console.log(`SRT: ${path.join(outDir, 'legenda.srt')}`)
  console.log(`Custo estimado Whisper: US$ ${((duration / 60) * 0.006).toFixed(3)}`)
  console.log('\nPrimeiros cues:')
  for (const cue of cues.slice(0, 3)) {
    console.log(`\n[${timestamp(cue.start)} → ${timestamp(cue.end)}]\n${wrap(cue.text)}`)
  }
}

main().catch((error) => {
  console.error('\n[ERRO]', error)
  process.exit(1)
})
