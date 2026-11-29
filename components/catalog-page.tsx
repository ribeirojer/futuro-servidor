'use client'

import { useMemo, useState } from 'react'
import { Check, FileText, Search, Sparkles, Video, X } from 'lucide-react'
import { CourseCard } from '@/components/patterns/course-card'
import type { CourseCardData } from '@/components/patterns/course-card'
import { EmptyState } from '@/components/patterns/state-panel'
import { SectionHeader } from '@/components/patterns/section-header'
import { demoExams } from '@/lib/catalog-demo'
import { catalogStatusLabel, catalogStatusTone } from '@/lib/catalog-types'
import type { CatalogExam } from '@/lib/catalog-types'

const filters = ['Todos', 'Edital Aberto', 'Autorizado', 'Previsto', 'Carreiras Policiais', 'Tribunais', 'Administrativo']
const originalPrice = (price: string) => {
  const numericPrice = Number(price.replace('R$ ', '').replaceAll('.', '').replace(',', '.'))
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericPrice / 0.9)
}

function toCourseCard(exam: CatalogExam): CourseCardData {
  return {
    id: exam.id,
    status: catalogStatusLabel(exam.status),
    statusTone: catalogStatusTone[exam.status],
    board: exam.board,
    category: `${exam.category} · Preparatório completo`,
    title: exam.title,
    role: exam.role,
    salary: exam.salary,
    metrics: [
      { icon: <Video size={13} aria-hidden="true" />, label: <><b>{exam.hours}h</b> de vídeo</> },
      { icon: <FileText size={13} aria-hidden="true" />, label: <><b>{exam.pdfs}</b> PDFs</> },
      { icon: <Check size={13} aria-hidden="true" />, label: <><b>{exam.mocks}</b> simulados</> },
    ],
    price: exam.price,
    compareAt: exam.compareAt || originalPrice(exam.price),
    installment: exam.installment,
    href: `/concursos/${exam.slug}`,
  }
}

export function CatalogPage({ exams = demoExams }: { exams?: CatalogExam[] }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [board, setBoard] = useState('')
  const boards = useMemo(
    () => Array.from(new Set(exams.map(exam => exam.board))).sort(),
    [exams]
  )
  const filteredExams = useMemo(() => exams.filter(exam => {
    const term = search.toLocaleLowerCase('pt-BR')
    const matchesSearch = !term || `${exam.title} ${exam.role} ${exam.board} ${exam.category}`.toLocaleLowerCase('pt-BR').includes(term)
    const matchesFilter = filter === 'Todos' || exam.status.toLocaleLowerCase('pt-BR') === filter.toLocaleLowerCase('pt-BR') || exam.category === filter
    return matchesSearch && matchesFilter && (!board || exam.board === board)
  }), [exams, search, filter, board])

  function clearFilters() {
    setFilter('Todos')
    setBoard('')
    setSearch('')
  }

  return <main className="catalog-page">
    <section className="catalog-hero">
      <div className="catalog-hero-copy"><span className="catalog-eyebrow"><Sparkles size={13}/> ESCOLA DE QUEM VAI SERVIR</span><h1>Seu próximo cargo<br/><em>começa aqui.</em></h1><p>Encontre o pacote certo para o concurso que vai transformar sua carreira.</p></div>
      <div className="catalog-search"><Search size={18}/><input aria-label="Buscar concursos" placeholder="Busque por órgão, cargo ou banca..." value={search} onChange={event => setSearch(event.target.value)}/><span>⌘ K</span></div>
      <div className="catalog-hero-foot"><span><i/> Atualizado diariamente com os principais editais</span><span>CURSOS COMPLETOS <b>·</b> DO EDITAL À POSSE</span></div>
    </section>

    <section className="catalog-controls" aria-label="Filtros de concursos">
      <div className="catalog-filter-line"><span className="catalog-filter-label">EXPLORAR</span><div className="catalog-pills" role="group" aria-label="Filtrar por status ou carreira">{filters.map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>)}</div></div>
      <div className="catalog-board-line"><span className="catalog-filter-label">BANCA</span><div className="catalog-pills board-pills" role="group" aria-label="Filtrar por banca"><button className={!board ? 'selected' : ''} onClick={() => setBoard('')} aria-pressed={!board}>Todas</button>{boards.map(item => <button key={item} className={board === item ? 'selected' : ''} onClick={() => setBoard(board === item ? '' : item)} aria-pressed={board === item}>{item}</button>)}</div><span className="catalog-result-count">{filteredExams.length} pacotes encontrados</span></div>
    </section>

    <section className="catalog-results" aria-label="Pacotes preparatórios">
      <div style={{ marginBottom: 16 }}>
        <SectionHeader
          kicker="Sua próxima conquista"
          title="Pacotes em destaque"
          action={<button type="button" className="ds-button ds-button--ghost ds-button--sm" onClick={clearFilters}>Limpar filtros <X size={14} aria-hidden="true"/></button>}
        />
      </div>
      {filteredExams.length ? <div className="catalog-grid">{filteredExams.map((exam) => <CourseCard key={exam.id} course={toCourseCard(exam)} ctaLabel="Ver preparatório" />)}</div> : <EmptyState kind="search" icon={<Search size={20}/>} title="Nenhum pacote encontrado" description="Tente outra busca ou remova alguns filtros para ver mais resultados." action={<button type="button" className="ds-button ds-button--secondary ds-button--sm" onClick={clearFilters}>Limpar filtros</button>} />}
    </section>
  </main>
}
