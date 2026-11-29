'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowDown, ArrowRight, BookOpen, Check, Clock3, FileText, GraduationCap, Search, ShieldCheck, Sparkles, Video, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EmptyState } from '@/components/patterns/state-panel'
import { SectionHeader } from '@/components/patterns/section-header'
import { demoExams } from '@/lib/catalog-demo'
import type { CatalogExam } from '@/lib/catalog-types'

const iconMap = {
  shield: ShieldCheck,
  book: BookOpen,
  graduation: GraduationCap,
  file: FileText,
} as const

const filters = ['Todos', 'Edital Aberto', 'Autorizado', 'Previsto', 'Carreiras Policiais', 'Tribunais', 'Administrativo']
const bonuses = ['Edital Verticalizado Interativo', 'Vade Mecum Digital', '5 Simulados Inéditos']
const originalPrice = (price: string) => {
  const numericPrice = Number(price.replace('R$ ', '').replaceAll('.', '').replace(',', '.'))
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericPrice / 0.9)
}

export function CatalogPage({
  exams = demoExams,
  isAuthenticated = true,
}: {
  exams?: CatalogExam[]
  isAuthenticated?: boolean
}) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Todos')
  const [board, setBoard] = useState('')
  const [selectedExam, setSelectedExam] = useState<CatalogExam | null>(null)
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

  function handleCheckout(exam: CatalogExam) {
    if (!isAuthenticated) {
      router.push(`/entrar?next=${encodeURIComponent(`/checkout/${exam.slug}`)}`)
      return
    }

    router.push(`/checkout/${exam.slug}`)
  }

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
      {filteredExams.length ? <div className="catalog-grid">{filteredExams.map((exam, index) => <ExamCard key={exam.id} exam={exam} index={index} onSelect={() => setSelectedExam(exam)}/>)}</div> : <EmptyState kind="search" icon={<Search size={20}/>} title="Nenhum pacote encontrado" description="Tente outra busca ou remova alguns filtros para ver mais resultados." action={<button type="button" className="ds-button ds-button--secondary ds-button--sm" onClick={clearFilters}>Limpar filtros</button>} />}
    </section>
    <PackageDialog exam={selectedExam} onClose={() => setSelectedExam(null)} onCheckout={handleCheckout} isAuthenticated={isAuthenticated}/>
  </main>
}

function ExamCard({ exam, index, onSelect }: { exam: CatalogExam; index: number; onSelect: () => void }) {
  const ExamIcon = iconMap[exam.iconName]
  return <article className="catalog-card">
    <div className="catalog-card-art"><div className="catalog-art-grid"/><span className={`exam-status ${exam.status === 'EDITAL ABERTO' ? 'status-open' : 'status-blue'}`}><i/>{exam.status}</span><span className="exam-board">{exam.board}</span><div className="catalog-art-icon"><ExamIcon size={30}/></div><span className="catalog-art-index">{String(index + 1).padStart(2, '0')}</span></div>
    <div className="catalog-card-content"><div className="catalog-card-category">{exam.category.toUpperCase()} <span>·</span> PREPARATÓRIO COMPLETO</div><h3>{exam.title}</h3><p className="catalog-role">{exam.role}</p><div className="catalog-salary"><span>REMUNERAÇÃO</span><strong>{exam.salary}</strong></div>
      <div className="catalog-metrics"><span><Video size={15}/><b>{exam.hours}h</b> de vídeo</span><span><FileText size={15}/><b>{exam.pdfs}</b> PDFs</span><span><Check size={15}/><b>{exam.mocks}</b> simulados</span></div>
      <div className="catalog-pricing"><div><span>À vista no Pix <b>com 10% OFF</b></span><strong>{exam.price}</strong></div><div className="catalog-installment">ou <b>{exam.installment}</b> no cartão</div></div>
      <button className="catalog-cta" onClick={onSelect}>Ver Conteúdo do Pacote <ArrowRight size={16}/></button>
    </div>
  </article>
}

function PackageDialog({ exam, onClose, onCheckout, isAuthenticated }: { exam: CatalogExam | null; onClose: () => void; onCheckout: (exam: CatalogExam) => void; isAuthenticated: boolean }) {
  return <Dialog open={Boolean(exam)} onOpenChange={open => { if (!open) onClose() }}>
    <DialogContent className="catalog-dialog">
      {exam && <>
        <DialogHeader className="catalog-dialog-header"><div><span className={`exam-status ${exam.status === 'EDITAL ABERTO' ? 'status-open' : 'status-blue'}`}><i/>{exam.status}</span><span className="exam-board">{exam.board}</span></div><DialogTitle>{exam.title}</DialogTitle><DialogDescription>{exam.role} <span>·</span> Remuneração de {exam.salary}</DialogDescription></DialogHeader>
        <div className="catalog-dialog-body"><div className="catalog-syllabus"><div className="catalog-modal-section-head"><div><span className="catalog-eyebrow">TRILHA DE APROVAÇÃO</span><h3>O que você vai estudar</h3></div><span>{exam.subjects.length} disciplinas</span></div>
          {exam.subjects.map((subject, index) => <div className="catalog-subject" key={subject}><div className="catalog-subject-heading"><span className="catalog-subject-number">{String(index + 1).padStart(2, '0')}</span><div><strong>{subject}</strong><small>{index === 0 ? 18 : 12 + index * 2} aulas <i/> PDF esquematizado</small></div><ArrowDown size={15}/></div><div className="catalog-lesson"><span className="catalog-play"><Video size={13}/></span><div><strong>Aula 01 · Conceitos fundamentais</strong><small><Clock3 size={11}/> 32 min <i/> PDF + aula em vídeo</small></div><span className="free-sample"><Sparkles size={11}/> Aula Demonstrativa Grátis</span></div></div>)}
          <div className="catalog-bonuses"><span className="catalog-eyebrow">INCLUÍDO NO SEU PACOTE</span><h3>Bônus para acelerar sua preparação</h3>{bonuses.map((bonus, index) => <div key={bonus}><span className="bonus-check"><Check size={12}/></span><strong>{bonus}</strong><span>{index === 2 ? 'Exclusivo' : 'Incluso'}</span></div>)}</div>
        </div><aside className="catalog-checkout"><span className="catalog-eyebrow">INVESTIMENTO NO SEU FUTURO</span><h3>Pacote completo</h3><p>{exam.title} · {exam.role}</p><div className="checkout-old-price">De <s>{exam.compareAt || originalPrice(exam.price)}</s> por</div><div className="checkout-price">{exam.price}<span>no Pix</span></div><div className="checkout-discount"><Check size={12}/> 10% de desconto no Pix</div><div className="checkout-divider"/><div className="checkout-installments"><span>ou em até 12x</span><strong>{exam.installment}</strong></div><ul><li><Check size={13}/> Acesso imediato após a compra</li><li><Check size={13}/> Atualizações do edital inclusas</li><li><Check size={13}/> Garantia de 7 dias</li></ul><button className="catalog-cta checkout-cta" onClick={() => { onCheckout(exam); onClose() }}>{isAuthenticated ? 'Garantir meu acesso' : 'Entrar para garantir acesso'} <ArrowRight size={16}/></button><span className="checkout-secure"><ShieldCheck size={13}/> Pagamento seguro</span></aside></div>
      </>}
    </DialogContent>
  </Dialog>
}
