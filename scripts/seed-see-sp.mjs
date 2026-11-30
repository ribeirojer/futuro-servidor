import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceRoleKey) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.')
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const activate = process.argv.includes('--activate')
const rollback = process.argv.includes('--rollback')
const force = process.argv.includes('--force')
const seeSpSlug = 'see-sp-pefm-completo'

const courses = [
  {
    file: '01-gestao-de-sala-de-aula-detalhado.csv',
    slug: 'gestao-de-sala-de-aula',
    title: 'Gestão de Sala de Aula',
    description:
      'Bloco comum de 10h: planejamento, condução, metodologias ativas, avaliação e inclusão.',
    expectedModules: 10,
    expectedLessons: 30,
  },
  {
    file: '02-lingua-portuguesa-especifico-detalhado.csv',
    slug: 'lingua-portuguesa-especifico',
    title: 'Língua Portuguesa — Específico',
    description:
      'Leitura, gêneros, gramática, literatura e produção textual conforme o edital da FGV.',
    expectedModules: 20,
    expectedLessons: 120,
  },
  {
    file: '03-lingua-portuguesa-discursiva-detalhado.csv',
    slug: 'lingua-portuguesa-discursiva',
    title: 'Língua Portuguesa — Discursiva',
    description:
      'Critérios, estrutura e simulação das duas questões discursivas da prova.',
    expectedModules: 3,
    expectedLessons: 18,
  },
  {
    file: '04-lingua-portuguesa-pratica-detalhado.csv',
    slug: 'lingua-portuguesa-pratica',
    title: 'Língua Portuguesa — Prática',
    description:
      'Rubrica, aulas de referência e preparação do vídeo de simulação de aula.',
    expectedModules: 4,
    expectedLessons: 24,
  },
]

function parseCsv(text) {
  const source = text.replace(/^\uFEFF/, '')
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]

    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          quoted = false
        }
      } else {
        field += char
      }
      continue
    }

    if (char === '"') {
      quoted = true
    } else if (char === ';') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (char !== '\r') {
      field += char
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter((cells) => cells.some((cell) => cell.trim().length > 0))
}

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function readCourseCsv(course) {
  return readFile(path.join('docs/conteudo/see-sp', course.file), 'utf8').then((text) => {
    const [header, ...rows] = parseCsv(text)
    if (!header) throw new Error(`${course.file}: cabeçalho ausente.`)

    const index = new Map(header.map((name, position) => [name.trim(), position]))
    const required = ['Código', 'Módulo', 'Aula', 'Tema', 'Subtópicos', 'Tipo', 'Duração (min)']
    for (const column of required) {
      if (!index.has(column)) throw new Error(`${course.file}: coluna ${column} ausente.`)
    }

    const lessons = rows.map((cells) => {
      const value = (column) => cells[index.get(column)]?.trim() ?? ''
      return {
        code: value('Código'),
        module: value('Módulo'),
        lesson: value('Aula'),
        theme: value('Tema'),
        subtopics: value('Subtópicos'),
        type: value('Tipo'),
        minutes: Number.parseInt(value('Duração (min)'), 10),
      }
    })

    const modules = new Map()
    for (const lesson of lessons) {
      if (!lesson.module) continue
      if (!modules.has(lesson.module)) {
        const order = Number.parseInt(lesson.module.match(/^\d+/)?.[0] ?? '0', 10)
        modules.set(lesson.module, { title: lesson.module, order, lessons: [] })
      }
      modules.get(lesson.module).lessons.push(lesson)
    }

    if (modules.size !== course.expectedModules) {
      throw new Error(
        `${course.file}: esperados ${course.expectedModules} módulos, encontrados ${modules.size}.`
      )
    }

    if (lessons.length !== course.expectedLessons) {
      throw new Error(
        `${course.file}: esperadas ${course.expectedLessons} aulas, encontradas ${lessons.length}.`
      )
    }

    return {
      ...course,
      modules: [...modules.values()].sort((left, right) => left.order - right.order),
    }
  })
}

async function upsertCourse(productId, course, orderIndex) {
  const { data, error } = await supabase
    .from('courses')
    .upsert(
      {
        product_id: productId,
        slug: course.slug,
        title: course.title,
        description: course.description,
        order_index: orderIndex,
      },
      { onConflict: 'product_id,slug' }
    )
    .select('id')
    .single()

  if (error) throw error
  return data.id
}

async function syncModules(courseId, modules) {
  const { data: existing, error } = await supabase
    .from('modules')
    .select('id, title')
    .eq('course_id', courseId)

  if (error) throw error
  const byTitle = new Map((existing ?? []).map((moduleItem) => [moduleItem.title, moduleItem.id]))
  const result = new Map()

  for (const moduleItem of modules) {
    const currentId = byTitle.get(moduleItem.title)

    if (currentId) {
      const { error: updateError } = await supabase
        .from('modules')
        .update({ order_index: moduleItem.order })
        .eq('id', currentId)
      if (updateError) throw updateError
      result.set(moduleItem.title, currentId)
      continue
    }

    const { data, error: insertError } = await supabase
      .from('modules')
      .insert({
        course_id: courseId,
        title: moduleItem.title,
        order_index: moduleItem.order,
      })
      .select('id')
      .single()

    if (insertError) throw insertError
    result.set(moduleItem.title, data.id)
  }

  return result
}

async function syncLessons(moduleId, lessons) {
  const rows = lessons.map((lesson) => ({
    module_id: moduleId,
    slug: slugify(lesson.code),
    title: `Aula ${lesson.lesson.padStart(2, '0')} — ${lesson.theme}`,
    description: lesson.subtopics ? `${lesson.type} · ${lesson.subtopics}` : lesson.type,
    duration_seconds: Number.isFinite(lesson.minutes) ? lesson.minutes * 60 : 1200,
    order_index: Number.parseInt(lesson.lesson, 10) || 0,
  }))

  const { error } = await supabase
    .from('lessons')
    .upsert(rows, { onConflict: 'module_id,slug' })

  if (error) throw error
}

async function main() {
  const parsedCourses = await Promise.all(courses.map(readCourseCsv))

  const { data: exam, error: examError } = await supabase
    .from('exams')
    .upsert(
      {
        slug: 'see-sp-pefm',
        title: 'SEE-SP — SEDUC-SP',
        board: 'FGV',
        role_title: 'Professor de Ensino Fundamental e Médio',
        salary_cents: null,
        status: 'edital_aberto',
        category: 'Educação',
        description:
          'Preparatório para o PEFM da SEDUC-SP, edital nº 01/2026, banca FGV. Objetiva, discursiva, prática e gestão de sala de aula.',
        is_active: true,
      },
      { onConflict: 'slug' }
    )
    .select('id')
    .single()

  if (examError) throw examError

  const { data: existingProduct, error: productReadError } = await supabase
    .from('products')
    .select('id, is_active')
    .eq('slug', seeSpSlug)
    .maybeSingle()

  if (productReadError) throw productReadError

  const productPayload = {
    exam_id: exam.id,
    slug: seeSpSlug,
    title: 'SEE-SP — PEFM',
    subtitle: 'Professor de Ensino Fundamental e Médio',
    price_cents: 39700,
    compare_at_cents: null,
    installments: 12,
    access_days: 365,
    video_hours: 64,
    pdf_count: 0,
    mock_count: 0,
    display_order: 1,
    includes: [
      'Gestão de Sala de Aula em produção',
      'Língua Portuguesa liberada em lotes até março de 2027',
      'Questões comentadas em vídeo',
      'Atualizações do edital',
    ],
  }

  let productId
  if (existingProduct) {
    const { error } = await supabase
      .from('products')
      .update(productPayload)
      .eq('id', existingProduct.id)
    if (error) throw error
    productId = existingProduct.id
  } else {
    const { data, error } = await supabase
      .from('products')
      .insert({ ...productPayload, is_active: false })
      .select('id')
      .single()
    if (error) throw error
    productId = data.id
  }

  let moduleCount = 0
  let lessonCount = 0

  for (const [courseIndex, course] of parsedCourses.entries()) {
    const courseId = await upsertCourse(productId, course, courseIndex + 1)
    const moduleIds = await syncModules(courseId, course.modules)

    for (const moduleItem of course.modules) {
      const moduleId = moduleIds.get(moduleItem.title)
      if (!moduleId) throw new Error(`Módulo não encontrado: ${moduleItem.title}`)
      await syncLessons(moduleId, moduleItem.lessons)
      moduleCount += 1
      lessonCount += moduleItem.lessons.length
    }
  }

  if (rollback) {
    const { error: deactivateSeeSpError } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', productId)
    if (deactivateSeeSpError) throw deactivateSeeSpError

    const { error: reactivateError } = await supabase
      .from('products')
      .update({ is_active: true })
      .neq('slug', seeSpSlug)
    if (reactivateError) throw reactivateError

    console.log('Rollback aplicado: SEE-SP inativo e os produtos anteriores reativados.')
    return
  }

  if (activate) {
    const { data: gestaoCourse, error: gestaoError } = await supabase
      .from('courses')
      .select('id')
      .eq('product_id', productId)
      .eq('slug', 'gestao-de-sala-de-aula')
      .single()

    if (gestaoError) throw gestaoError

    const { data: gestaoModules, error: modulesError } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', gestaoCourse.id)

    if (modulesError) throw modulesError

    const moduleIds = (gestaoModules ?? []).map((module) => module.id)
    const { count: publishedGestao, error: countError } = await supabase
      .from('lessons')
      .select('*', { count: 'exact', head: true })
      .in('module_id', moduleIds)
      .not('published_at', 'is', null)
      .not('stream_uid', 'is', null)

    if (countError) throw countError

    if ((publishedGestao ?? 0) < 30 && !force) {
      throw new Error(
        `Cutover bloqueado: ${publishedGestao ?? 0}/30 aulas de Gestão estão publicadas com vídeo. Use --force apenas para teste.`
      )
    }

    if ((publishedGestao ?? 0) < 30) {
      console.warn(
        `ATENÇÃO: ativando em modo de teste com ${publishedGestao ?? 0}/30 aulas de Gestão publicadas.`
      )
    } else {
      const { error: includesError } = await supabase
        .from('products')
        .update({
          includes: [
            'Gestão de Sala de Aula disponível no lançamento',
            'Língua Portuguesa liberada em lotes até março de 2027',
            'Questões comentadas em vídeo',
            'Atualizações do edital',
          ],
        })
        .eq('id', productId)
      if (includesError) throw includesError
    }

    const { error: deactivateError } = await supabase
      .from('products')
      .update({ is_active: false })
      .neq('slug', seeSpSlug)
    if (deactivateError) throw deactivateError

    const { error: activateError } = await supabase
      .from('products')
      .update({ is_active: true })
      .eq('id', productId)
    if (activateError) throw activateError
  }

  console.log(
    `SEE-SP ${
      activate
        ? 'ATIVADO'
        : existingProduct?.is_active
          ? 'atualizado (produto permanece ativo)'
          : 'preparado inativo'
    }: ${parsedCourses.length} cursos, ${moduleCount} módulos, ${lessonCount} aulas.`
  )
  console.log(`Produto: ${seeSpSlug} · R$ 397,00/ano · 64h · 365 dias`)
  if (!activate) {
    console.log(
      existingProduct?.is_active
        ? 'Produto já está ativo em modo teste; o catálogo continua reduzido ao SEE-SP.'
        : 'O catálogo atual não foi alterado. Use --activate no cutover, após o conteúdo ser publicado.'
    )
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
