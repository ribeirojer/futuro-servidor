'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Captions,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trash2,
  Upload,
  Video,
} from 'lucide-react'
import { ConfirmButton } from '@/components/admin/confirm-button'
import {
  addMaterialAction,
  deleteMaterialAction,
  setLessonStreamAction,
  setLessonThumbnailAction,
} from '@/lib/admin/actions'
import styles from './admin.module.css'

type MaterialRow = {
  id: string
  title: string
  kind: string
  size_bytes: number | null
}

type UploadState = {
  state: 'idle' | 'working' | 'done' | 'error'
  progress: number
  message?: string
}

const idle: UploadState = { state: 'idle', progress: 0 }

function formatBytes(bytes: number | null) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function uploadWithProgress(
  url: string,
  method: 'POST' | 'PUT',
  body: XMLHttpRequestBodyInit,
  headers: Record<string, string>,
  onProgress: (percent: number) => void
) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open(method, url)

    Object.entries(headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value)
    })

    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve()
      } else {
        reject(new Error('O serviço recusou o arquivo. Tente novamente.'))
      }
    }

    xhr.onerror = () => reject(new Error('Falha de rede durante o upload.'))
    xhr.send(body)
  })
}

async function responseError(response: Response) {
  try {
    const data = await response.json()
    return data.error ?? 'Não foi possível concluir a operação.'
  } catch {
    return 'Não foi possível concluir a operação.'
  }
}

export function LessonAssets({
  lessonId,
  courseId,
  streamUid,
  thumbnailUrl,
  materials,
  streamUploadConfigured,
}: {
  lessonId: string
  courseId: string
  streamUid: string | null
  thumbnailUrl: string | null
  materials: MaterialRow[]
  streamUploadConfigured: boolean
}) {
  const router = useRouter()
  const materialFileRef = useRef<HTMLInputElement>(null)
  const [video, setVideo] = useState<UploadState>(idle)
  const [thumbnail, setThumbnail] = useState<UploadState>(idle)
  const [material, setMaterial] = useState<UploadState>(idle)
  const [caption, setCaption] = useState<UploadState>(idle)
  const [materialTitle, setMaterialTitle] = useState('')

  async function uploadVideo(file: File) {
    setVideo({ state: 'working', progress: 0, message: 'Preparando upload…' })

    try {
      const prepare = await fetch('/api/admin/stream/direct-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId }),
      })

      if (!prepare.ok) throw new Error(await responseError(prepare))
      const data = (await prepare.json()) as { uploadURL: string; uid: string }

      const form = new FormData()
      form.append('file', file)

      await uploadWithProgress(
        data.uploadURL,
        'POST',
        form,
        {},
        progress => setVideo({ state: 'working', progress, message: 'Enviando vídeo…' })
      )

      const saved = await setLessonStreamAction(lessonId, data.uid)
      if (!saved.ok) throw new Error(saved.error)

      setVideo({ state: 'done', progress: 100, message: 'Vídeo enviado ao Stream.' })
      router.refresh()
    } catch (error) {
      setVideo({
        state: 'error',
        progress: 0,
        message: error instanceof Error ? error.message : 'Falha no upload do vídeo.',
      })
    }
  }

  async function uploadThumbnail(file: File) {
    setThumbnail({ state: 'working', progress: 0, message: 'Preparando upload…' })

    try {
      const signResponse = await fetch('/api/admin/uploads/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket: 'thumbnails',
          lessonId,
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      })

      if (!signResponse.ok) throw new Error(await responseError(signResponse))
      const data = (await signResponse.json()) as {
        signedUrl: string
        publicUrl: string
      }

      if (!data.publicUrl) throw new Error('A thumbnail não retornou uma URL pública.')

      await uploadWithProgress(
        data.signedUrl,
        'PUT',
        file,
        { 'Content-Type': file.type, 'x-upsert': 'false' },
        progress =>
          setThumbnail({ state: 'working', progress, message: 'Enviando thumbnail…' })
      )

      const saved = await setLessonThumbnailAction(lessonId, data.publicUrl)
      if (!saved.ok) throw new Error(saved.error)

      setThumbnail({ state: 'done', progress: 100, message: 'Thumbnail atualizada.' })
      router.refresh()
    } catch (error) {
      setThumbnail({
        state: 'error',
        progress: 0,
        message:
          error instanceof Error ? error.message : 'Falha no upload da thumbnail.',
      })
    }
  }

  async function uploadMaterial(file: File) {
    const title = materialTitle.trim()
    if (title.length < 2) {
      setMaterial({ state: 'error', progress: 0, message: 'Informe um título.' })
      return
    }

    setMaterial({ state: 'working', progress: 0, message: 'Preparando upload…' })

    try {
      const signResponse = await fetch('/api/admin/uploads/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bucket: 'materials',
          lessonId,
          filename: file.name,
          contentType: file.type,
          size: file.size,
        }),
      })

      if (!signResponse.ok) throw new Error(await responseError(signResponse))
      const data = (await signResponse.json()) as { signedUrl: string; path: string }

      await uploadWithProgress(
        data.signedUrl,
        'PUT',
        file,
        { 'Content-Type': file.type, 'x-upsert': 'false' },
        progress =>
          setMaterial({ state: 'working', progress, message: 'Enviando material…' })
      )

      const saved = await addMaterialAction({
        lessonId,
        title,
        storagePath: data.path,
        sizeBytes: file.size,
      })
      if (!saved.ok) throw new Error(saved.error)

      setMaterial({ state: 'done', progress: 100, message: 'Material anexado.' })
      setMaterialTitle('')
      if (materialFileRef.current) materialFileRef.current.value = ''
      router.refresh()
    } catch (error) {
      setMaterial({
        state: 'error',
        progress: 0,
        message: error instanceof Error ? error.message : 'Falha no upload do material.',
      })
    }
  }

  async function uploadCaption(file: File, language: string) {
    setCaption({ state: 'working', progress: 0, message: 'Enviando legenda…' })

    try {
      const form = new FormData()
      form.append('lessonId', lessonId)
      form.append('language', language)
      form.append('file', file)

      const response = await fetch('/api/admin/stream/captions', {
        method: 'POST',
        body: form,
      })

      if (!response.ok) throw new Error(await responseError(response))
      setCaption({ state: 'done', progress: 100, message: 'Legenda enviada ao Stream.' })
    } catch (error) {
      setCaption({
        state: 'error',
        progress: 0,
        message: error instanceof Error ? error.message : 'Falha no envio da legenda.',
      })
    }
  }

  return (
    <>
      <article className={styles.assetCard}>
        <header className={styles.assetHead}>
          <h2 className={styles.assetTitle}>
            <Video size={13} aria-hidden="true" /> Vídeo da aula
          </h2>
        </header>
        <div className={styles.assetBody}>
          {streamUid ? (
            <div className={styles.streamBox}>
              <span className={styles.codeText}>{streamUid}</span>
              <span className={styles.pill}>Stream</span>
            </div>
          ) : (
            <p className={styles.fileMeta}>
              Nenhum vídeo vinculado. Envie o arquivo para gerar o UID no Cloudflare
              Stream.
            </p>
          )}

          {streamUploadConfigured ? (
            <label className={styles.field}>
              <span className={styles.label}>Enviar vídeo</span>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className={styles.fileInput}
                disabled={video.state === 'working'}
                onChange={event => {
                  const file = event.target.files?.[0]
                  if (file) void uploadVideo(file)
                }}
              />
            </label>
          ) : (
            <p className={styles.hint}>
              Configure <strong>CLOUDFLARE_ACCOUNT_ID</strong> e{' '}
              <strong>CLOUDFLARE_STREAM_API_TOKEN</strong> na Vercel para habilitar o
              upload direto.
            </p>
          )}

          {video.state !== 'idle' && (
            <>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${video.progress}%` }}
                />
              </div>
              <p
                className={styles.fileMeta}
                style={{ color: video.state === 'error' ? 'var(--ds-danger)' : undefined }}
              >
                {video.state === 'working' && <Loader2 size={10} aria-hidden="true" />}{' '}
                {video.message}
              </p>
            </>
          )}

          <p className={styles.hint}>
            O vídeo é enviado direto do navegador para o Cloudflare Stream. Depois do
            processamento, a aula já usa o player assinado.
          </p>
        </div>
      </article>

      <article className={styles.assetCard}>
        <header className={styles.assetHead}>
          <h2 className={styles.assetTitle}>
            <ImageIcon size={13} aria-hidden="true" /> Thumbnail
          </h2>
        </header>
        <div className={styles.assetBody}>
          {thumbnailUrl ? (
            <Image
              src={thumbnailUrl}
              alt="Thumbnail atual da aula"
              width={480}
              height={270}
              className={styles.assetPreview}
              unoptimized
            />
          ) : (
            <p className={styles.fileMeta}>Nenhuma thumbnail enviada.</p>
          )}

          <label className={styles.field}>
            <span className={styles.label}>Enviar imagem (JPG, PNG ou WebP)</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className={styles.fileInput}
              disabled={thumbnail.state === 'working'}
              onChange={event => {
                const file = event.target.files?.[0]
                if (file) void uploadThumbnail(file)
              }}
            />
          </label>

          {thumbnail.state !== 'idle' && (
            <>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${thumbnail.progress}%` }}
                />
              </div>
              <p
                className={styles.fileMeta}
                style={{ color: thumbnail.state === 'error' ? 'var(--ds-danger)' : undefined }}
              >
                {thumbnail.message}
              </p>
            </>
          )}
        </div>
      </article>

      <article className={styles.assetCard}>
        <header className={styles.assetHead}>
          <h2 className={styles.assetTitle}>
            <Captions size={13} aria-hidden="true" /> Legenda
          </h2>
        </header>
        <div className={styles.assetBody}>
          {streamUid ? (
            <label className={styles.field}>
              <span className={styles.label}>Enviar arquivo .vtt</span>
              <div className={styles.uploadRow}>
                <select
                  className={styles.select}
                  style={{ maxWidth: 92 }}
                  name="caption_language"
                  defaultValue="pt-BR"
                  id="caption-language"
                >
                  <option value="pt-BR">pt-BR</option>
                  <option value="en">en</option>
                  <option value="es">es</option>
                </select>
                <input
                  type="file"
                  accept=".vtt,text/vtt"
                  className={styles.fileInput}
                  disabled={caption.state === 'working'}
                  onChange={event => {
                    const file = event.target.files?.[0]
                    const language =
                      (
                        document.getElementById(
                          'caption-language'
                        ) as HTMLSelectElement | null
                      )?.value ?? 'pt-BR'
                    if (file) void uploadCaption(file, language)
                  }}
                />
              </div>
            </label>
          ) : (
            <p className={styles.fileMeta}>
              Envie o vídeo primeiro para poder anexar a legenda.
            </p>
          )}

          {caption.state !== 'idle' && (
            <p
              className={styles.fileMeta}
              style={{ color: caption.state === 'error' ? 'var(--ds-danger)' : undefined }}
            >
              {caption.message}
            </p>
          )}
        </div>
      </article>

      <article className={styles.assetCard}>
        <header className={styles.assetHead}>
          <h2 className={styles.assetTitle}>
            <FileText size={13} aria-hidden="true" /> Materiais
          </h2>
        </header>
        <div className={styles.assetBody}>
          {materials.length === 0 ? (
            <p className={styles.fileMeta}>Nenhum PDF anexado.</p>
          ) : (
            <div className={styles.materialList}>
              {materials.map(item => (
                <div key={item.id} className={styles.materialItem}>
                  <span className={styles.materialTitle}>
                    {item.title}
                    <span className={styles.materialMeta}>
                      PDF · {formatBytes(item.size_bytes)}
                    </span>
                  </span>
                  <form action={deleteMaterialAction}>
                    <input type="hidden" name="course_id" value={courseId} />
                    <input type="hidden" name="lesson_id" value={lessonId} />
                    <input type="hidden" name="material_id" value={item.id} />
                    <ConfirmButton
                      type="submit"
                      className={styles.ghostButton}
                      message={`Remover o material "${item.title}"?`}
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </ConfirmButton>
                  </form>
                </div>
              ))}
            </div>
          )}

          <div className={styles.divider} />

          <label className={styles.field}>
            <span className={styles.label}>Título do material</span>
            <input
              className={styles.input}
              value={materialTitle}
              onChange={event => setMaterialTitle(event.target.value)}
              placeholder="Ex.: Mapa mental em PDF"
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Arquivo PDF (até 50 MB)</span>
            <input
              ref={materialFileRef}
              type="file"
              accept="application/pdf,.pdf"
              className={styles.fileInput}
              disabled={material.state === 'working'}
              onChange={event => {
                const file = event.target.files?.[0]
                if (file) void uploadMaterial(file)
              }}
            />
          </label>

          {material.state !== 'idle' && (
            <>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${material.progress}%` }}
                />
              </div>
              <p
                className={styles.fileMeta}
                style={{ color: material.state === 'error' ? 'var(--ds-danger)' : undefined }}
              >
                {material.message}
              </p>
            </>
          )}

          <p className={styles.hint}>
            <Upload size={10} aria-hidden="true" /> O PDF fica em bucket privado e só é
            liberado para alunos com acesso ativo.
          </p>
        </div>
      </article>
    </>
  )
}
