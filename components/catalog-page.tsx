'use client'

import { useMemo, useState } from 'react'
import { Search, Sparkles, X } from 'lucide-react'
import { CourseCard } from '@/components/patterns/course-card'
import { EmptyState } from '@/components/patterns/state-panel'
import { SectionHeader } from '@/components/patterns/section-header'
import { toCourseCardData } from '@/lib/catalog-card'
import { demoExams } from '@/lib/catalog-demo'
import type { CatalogExam } from '@/lib/catalog-types'
import styles from './catalog-page.module.css'

const filters = [
  'Todos',
  'Edital Aberto',
  'Autorizado',
  'Previsto',
  'Carreiras Policiais',
  'Tribunais',
  'Administrativo',
]

export function CatalogPage({ exams = demoExams }: { exams?: CatalogExam[] }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [board, setBoard] = useState('')
  const boards = useMemo(
    () => Array.from(new Set(exams.map((exam) => exam.board))).sort(),
    [exams]
  )
  const filteredExams = useMemo(
    () =>
      exams.filter((exam) => {
        const term = search.toLocaleLowerCase('pt-BR')
        const matchesSearch =
          !term ||
          `${exam.title} ${exam.role} ${exam.board} ${exam.category}`
            .toLocaleLowerCase('pt-BR')
            .includes(term)
        const matchesFilter =
          filter === 'Todos' ||
          exam.status.toLocaleLowerCase('pt-BR') === filter.toLocaleLowerCase('pt-BR') ||
          exam.category === filter
        return matchesSearch && matchesFilter && (!board || exam.board === board)
      }),
    [exams, search, filter, board]
  )

  function clearFilters() {
    setFilter('Todos')
    setBoard('')
    setSearch('')
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>
            <Sparkles size={13} aria-hidden="true" /> Escola de quem vai servir
          </span>
          <h1 className={styles.heroTitle}>
            Seu próximo cargo
            <br />
            <em>começa aqui.</em>
          </h1>
          <p className={styles.heroText}>
            Encontre o pacote certo para o concurso que vai transformar sua carreira.
          </p>
        </div>

        <div className={styles.search}>
          <Search size={18} aria-hidden="true" />
          <input
            className={styles.searchInput}
            aria-label="Buscar concursos"
            placeholder="Busque por órgão, cargo ou banca..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <span className={styles.shortcut}>⌘ K</span>
        </div>

        <div className={styles.heroFoot}>
          <span className={styles.heroFootLeft}>
            <i className={styles.dot} /> Atualizado diariamente com os principais editais
          </span>
          <span>
            CURSOS COMPLETOS <b>·</b> DO EDITAL À POSSE
          </span>
        </div>
      </section>

      <section className={styles.controls} aria-label="Filtros de concursos">
        <div className={styles.filterLine}>
          <span className={styles.filterLabel}>EXPLORAR</span>
          <div
            className={styles.pills}
            role="group"
            aria-label="Filtrar por status ou carreira"
          >
            {filters.map((item) => (
              <button
                key={item}
                type="button"
                className={styles.pill}
                data-active={filter === item}
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.boardLine}>
          <span className={styles.filterLabel}>BANCA</span>
          <div className={styles.pills} role="group" aria-label="Filtrar por banca">
            <button
              type="button"
              className={styles.pill}
              data-active={!board}
              onClick={() => setBoard('')}
              aria-pressed={!board}
            >
              Todas
            </button>
            {boards.map((item) => (
              <button
                key={item}
                type="button"
                className={styles.pill}
                data-active={board === item}
                onClick={() => setBoard(board === item ? '' : item)}
                aria-pressed={board === item}
              >
                {item}
              </button>
            ))}
          </div>
          <span className={styles.resultCount}>{filteredExams.length} pacotes encontrados</span>
        </div>
      </section>

      <section className={styles.results} aria-label="Pacotes preparatórios">
        <div className={styles.resultsHead}>
          <SectionHeader
            kicker="Sua próxima conquista"
            title="Pacotes em destaque"
            action={
              <button
                type="button"
                className="ds-button ds-button--ghost ds-button--sm"
                onClick={clearFilters}
              >
                Limpar filtros <X size={14} aria-hidden="true" />
              </button>
            }
          />
        </div>

        {filteredExams.length ? (
          <div className={styles.grid}>
            {filteredExams.map((exam) => (
              <CourseCard
                key={exam.id}
                course={toCourseCardData(exam)}
                ctaLabel="Ver preparatório"
              />
            ))}
          </div>
        ) : (
          <EmptyState
            kind="search"
            icon={<Search size={20} aria-hidden="true" />}
            title="Nenhum pacote encontrado"
            description="Tente outra busca ou remova alguns filtros para ver mais resultados."
            action={
              <button
                type="button"
                className="ds-button ds-button--secondary ds-button--sm"
                onClick={clearFilters}
              >
                Limpar filtros
              </button>
            }
          />
        )}
      </section>
    </main>
  )
}
