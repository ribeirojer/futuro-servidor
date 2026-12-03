'use client'

import { useId, useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import { BlogCard, type BlogCardPost } from '@/components/blog-card'
import { EmptyState } from '@/components/patterns/state-panel'
import { blogCategories, type BlogCategory } from '@/lib/blog-taxonomy'
import styles from './blog-explorer.module.css'

type BlogFilter = BlogCategory | 'Todos'

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
}

export function BlogExplorer({
  posts,
  excludeSlug,
}: {
  posts: BlogCardPost[]
  excludeSlug?: string
}) {
  const [category, setCategory] = useState<BlogFilter>('Todos')
  const [query, setQuery] = useState('')
  const searchId = useId()

  const counts = useMemo(() => {
    const result = new Map<BlogCategory, number>()
    for (const categoryInfo of blogCategories) {
      result.set(
        categoryInfo.name,
        posts.filter((post) => post.category === categoryInfo.name).length
      )
    }
    return result
  }, [posts])

  const visible = useMemo(() => {
    const term = normalize(query.trim())
    return posts
      .filter((post) => post.slug !== excludeSlug)
      .filter((post) => category === 'Todos' || post.category === category)
      .filter((post) => {
        if (!term) return true
        return normalize(`${post.title} ${post.excerpt} ${post.category}`).includes(term)
      })
  }, [category, excludeSlug, posts, query])

  const featuredOnly =
    !query.trim() &&
    category !== 'Todos' &&
    posts.some((post) => post.slug === excludeSlug && post.category === category)

  function clearFilters() {
    setCategory('Todos')
    setQuery('')
  }

  return (
    <section className={styles.explorer} aria-labelledby="explore-title">
      <div className={styles.head}>
        <div>
          <span className="ds-kicker">Explore o conhecimento</span>
          <h2 id="explore-title" className={styles.title}>
            Escolha por onde começar.
          </h2>
          <p className={styles.lead}>
            Concursos, método, planejamento e bastidores da produção. Quatro caminhos para
            entender o próximo passo.
          </p>
        </div>

        <div className={styles.search}>
          <label className={styles.searchLabel} htmlFor={`${searchId}-input`}>
            Buscar
          </label>
          <span className={styles.searchBox}>
            <Search size={15} aria-hidden="true" />
            <input
              id={`${searchId}-input`}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Título ou assunto"
            />
            {query ? (
              <button
                type="button"
                className={styles.clearSearch}
                onClick={() => setQuery('')}
                aria-label="Limpar busca"
              >
                <X size={14} aria-hidden="true" />
              </button>
            ) : null}
          </span>
        </div>
      </div>

      <div className={styles.categories} role="group" aria-label="Filtrar por assunto">
        {blogCategories.map((categoryInfo) => {
          const count = counts.get(categoryInfo.name) ?? 0
          return (
            <button
              key={categoryInfo.name}
              type="button"
              className={styles.categoryCard}
              data-active={category === categoryInfo.name}
              aria-pressed={category === categoryInfo.name}
              onClick={() =>
                setCategory((current) =>
                  current === categoryInfo.name ? 'Todos' : categoryInfo.name
                )
              }
            >
              <span className={styles.categoryName}>{categoryInfo.name}</span>
              <span className={styles.categoryDescription}>{categoryInfo.description}</span>
              <span className={styles.categoryCount}>
                {count} {count === 1 ? 'artigo' : 'artigos'}
              </span>
            </button>
          )
        })}
      </div>

      <div className={styles.latestHead}>
        <h3>Últimos artigos</h3>
        <div className={styles.latestActions}>
          <span>
            {visible.length} {visible.length === 1 ? 'artigo' : 'artigos'}
          </span>
          {category !== 'Todos' || query ? (
            <button type="button" className={styles.allFilter} onClick={clearFilters}>
              Ver todos
            </button>
          ) : null}
        </div>
      </div>

      {visible.length ? (
        <div className={styles.grid}>
          {visible.map((post, index) => (
            <BlogCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      ) : (
        <div className={styles.empty}>
          <EmptyState
            kind="search"
            icon={<Search size={20} aria-hidden="true" />}
            title="Nenhum artigo encontrado"
            description={
              featuredOnly
                ? `O artigo de ${category} está em destaque acima. Limpe os filtros para ver os demais.`
                : 'Tente outro termo ou remova os filtros para ver todos os artigos.'
            }
            action={
              <button type="button" className="ds-button ds-button--secondary ds-button--sm" onClick={clearFilters}>
                Limpar filtros
              </button>
            }
          />
        </div>
      )}
    </section>
  )
}
