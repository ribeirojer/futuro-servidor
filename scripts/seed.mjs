import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceRoleKey) {
  throw new Error('NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias.')
}

const supabase = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

function slugify(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

async function ensureModule(courseId, title, orderIndex) {
  const { data: existing, error } = await supabase
    .from('modules')
    .select('id')
    .eq('course_id', courseId)
    .eq('title', title)
    .maybeSingle()

  if (error) throw error
  if (existing) return existing.id

  const { data, error: insertError } = await supabase
    .from('modules')
    .insert({
      course_id: courseId,
      title,
      order_index: orderIndex,
    })
    .select('id')
    .single()

  if (insertError) throw insertError
  return data.id
}

const catalog = [
  {
    exam: {
      slug: 'tj-sp-escrevente',
      title: 'Tribunal de Justiça — SP',
      board: 'FGV',
      role_title: 'Escrevente Técnico Judiciário',
      salary_cents: 845000,
      status: 'edital_aberto',
      category: 'Tribunais',
      description:
        'Preparatório completo para o TJ-SP, do edital à prova, com aulas, PDFs e simulados.',
      is_active: true,
    },
    product: {
      slug: 'tj-sp-escrevente-completo',
      title: 'Tribunal de Justiça — SP',
      subtitle: 'Escrevente Técnico Judiciário',
      price_cents: 107910,
      compare_at_cents: 119900,
      installments: 12,
      access_days: 365,
      video_hours: 420,
      pdf_count: 186,
      mock_count: 12,
      display_order: 1,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs esquematizados por disciplina',
        'Simulados e revisão pós-edital',
      ],
    },
    courses: [
      'Língua Portuguesa',
      'Direito Administrativo',
      'Direito Constitucional',
      'Direito Penal',
      'Normas da Corregedoria',
    ],
  },
  {
    exam: {
      slug: 'pf-agente',
      title: 'Polícia Federal',
      board: 'Cebraspe',
      role_title: 'Agente de Polícia Federal',
      salary_cents: 1416481,
      status: 'autorizado',
      category: 'Carreiras Policiais',
      description:
        'Preparatório para Agente da Polícia Federal com foco no formato Cebraspe.',
      is_active: true,
    },
    product: {
      slug: 'pf-agente-completo',
      title: 'Polícia Federal',
      subtitle: 'Agente de Polícia Federal',
      price_cents: 134910,
      compare_at_cents: 149900,
      installments: 12,
      access_days: 365,
      video_hours: 560,
      pdf_count: 242,
      mock_count: 15,
      display_order: 2,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs por disciplina',
        'Simulados no formato Cebraspe',
      ],
    },
    courses: [
      'Língua Portuguesa',
      'Direito Constitucional',
      'Direito Penal',
      'Informática',
      'Estatística',
      'Contabilidade',
    ],
  },
  {
    exam: {
      slug: 'inss-tecnico',
      title: 'INSS',
      board: 'FCC',
      role_title: 'Técnico do Seguro Social',
      salary_cents: 593852,
      status: 'edital_aberto',
      category: 'Administrativo',
      description:
        'Preparatório para Técnico do Seguro Social com seguridade social e língua portuguesa.',
      is_active: true,
    },
    product: {
      slug: 'inss-tecnico-completo',
      title: 'INSS',
      subtitle: 'Técnico do Seguro Social',
      price_cents: 89910,
      compare_at_cents: 99900,
      installments: 12,
      access_days: 365,
      video_hours: 380,
      pdf_count: 164,
      mock_count: 10,
      display_order: 3,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs esquematizados por disciplina',
        'Simulados e revisão pós-edital',
      ],
    },
    courses: [
      'Seguridade Social',
      'Língua Portuguesa',
      'Direito Constitucional',
      'Ética no Serviço Público',
      'Raciocínio Lógico',
    ],
  },
  {
    exam: {
      slug: 'trf3-analista',
      title: 'Tribunal Regional Federal — 3ª Região',
      board: 'Vunesp',
      role_title: 'Analista Judiciário',
      salary_cents: 1399478,
      status: 'autorizado',
      category: 'Tribunais',
      description:
        'Preparatório para Analista Judiciário do TRF-3 com foco em processo civil e gestão pública.',
      is_active: true,
    },
    product: {
      slug: 'trf3-analista-completo',
      title: 'Tribunal Regional Federal — 3ª Região',
      subtitle: 'Analista Judiciário',
      price_cents: 116910,
      compare_at_cents: 129900,
      installments: 12,
      access_days: 365,
      video_hours: 490,
      pdf_count: 208,
      mock_count: 14,
      display_order: 4,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs por disciplina',
        'Simulados no formato Vunesp',
      ],
    },
    courses: [
      'Língua Portuguesa',
      'Direito Administrativo',
      'Direito Constitucional',
      'Direito Processual Civil',
      'Gestão Pública',
    ],
  },
  {
    exam: {
      slug: 'receita-auditor',
      title: 'Receita Federal',
      board: 'Cebraspe',
      role_title: 'Auditor-Fiscal',
      salary_cents: 2292171,
      status: 'previsto',
      category: 'Administrativo',
      description:
        'Preparatório para Auditor-Fiscal da Receita Federal com tributário, contabilidade e auditoria.',
      is_active: true,
    },
    product: {
      slug: 'receita-auditor-completo',
      title: 'Receita Federal',
      subtitle: 'Auditor-Fiscal',
      price_cents: 161910,
      compare_at_cents: 179900,
      installments: 12,
      access_days: 365,
      video_hours: 640,
      pdf_count: 296,
      mock_count: 18,
      display_order: 5,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs por disciplina',
        'Simulados no formato Cebraspe',
      ],
    },
    courses: [
      'Direito Tributário',
      'Contabilidade',
      'Auditoria',
      'Legislação Aduaneira',
      'Língua Portuguesa',
      'Direito Constitucional',
    ],
  },
  {
    exam: {
      slug: 'pc-mg-investigador',
      title: 'Polícia Civil — MG',
      board: 'FGV',
      role_title: 'Investigador de Polícia',
      salary_cents: 533262,
      status: 'edital_aberto',
      category: 'Carreiras Policiais',
      description:
        'Preparatório para Investigador da Polícia Civil de Minas Gerais com foco na banca FGV.',
      is_active: true,
    },
    product: {
      slug: 'pc-mg-investigador-completo',
      title: 'Polícia Civil — MG',
      subtitle: 'Investigador de Polícia',
      price_cents: 80910,
      compare_at_cents: 89900,
      installments: 12,
      access_days: 365,
      video_hours: 360,
      pdf_count: 152,
      mock_count: 10,
      display_order: 6,
      is_active: true,
      includes: [
        'Aulas em vídeo do edital completo',
        'PDFs por disciplina',
        'Simulados no formato FGV',
      ],
    },
    courses: [
      'Direito Penal',
      'Direito Processual Penal',
      'Direitos Humanos',
      'Língua Portuguesa',
      'Informática',
    ],
  },
]

for (const item of catalog) {
  const { data: exam, error: examError } = await supabase
    .from('exams')
    .upsert(item.exam, { onConflict: 'slug' })
    .select('id')
    .single()

  if (examError) throw examError

  const { data: product, error: productError } = await supabase
    .from('products')
    .upsert(
      {
        ...item.product,
        exam_id: exam.id,
      },
      { onConflict: 'slug' }
    )
    .select('id')
    .single()

  if (productError) throw productError

  for (const [index, title] of item.courses.entries()) {
    const { data: course, error } = await supabase
      .from('courses')
      .upsert(
        {
          product_id: product.id,
          slug: slugify(title),
          title,
          order_index: index + 1,
        },
        { onConflict: 'product_id,slug' }
      )
      .select('id')
      .single()

    if (error) throw error

    const moduleId = await ensureModule(course.id, 'Módulo 01 — Fundamentos', 1)

    const lessons = [
      {
        slug: 'aula-01-fundamentos',
        title: 'Aula 01 — Fundamentos',
        duration_seconds: 1800,
      },
      {
        slug: 'aula-02-aplicacao',
        title: 'Aula 02 — Aplicação',
        duration_seconds: 2100,
      },
    ]

    for (const [lessonIndex, lesson] of lessons.entries()) {
      const { error: lessonError } = await supabase.from('lessons').upsert(
        {
          module_id: moduleId,
          slug: lesson.slug,
          title: lesson.title,
          duration_seconds: lesson.duration_seconds,
          is_free: index === 0 && lessonIndex === 0,
          order_index: lessonIndex + 1,
          published_at: new Date().toISOString(),
        },
        { onConflict: 'module_id,slug' }
      )

      if (lessonError) throw lessonError
    }
  }

  console.log(`seed: ${item.product.title} (${item.courses.length} disciplinas, 2 aulas cada)`)
}

const { error: couponError } = await supabase.from('coupons').upsert(
  {
    code: 'FUTURO5',
    type: 'percent',
    value: 5,
    is_active: true,
    min_total_cents: 0,
    max_redemptions: 500,
  },
  { onConflict: 'code' }
)

if (couponError) throw couponError
console.log('seed: cupom FUTURO5 (5%)')

console.log('Seed do catálogo concluído.')
