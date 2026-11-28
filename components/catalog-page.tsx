'use client'

import { useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, BookOpen, Check, Clock3, FileText, GraduationCap, Search, ShieldCheck, Sparkles, Video, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { CheckoutPage } from '@/components/checkout-page'

type Exam = {
  id: number
  status: 'EDITAL ABERTO' | 'AUTORIZADO' | 'PREVISTO'
  board: string
  category: string
  title: string
  role: string
  salary: string
  hours: number
  pdfs: number
  mocks: number
  price: string
  installment: string
  icon: typeof ShieldCheck
  subjects: string[]
}

const exams: Exam[] = [
  { id: 1, status: 'EDITAL ABERTO', board: 'FGV', category: 'Tribunais', title: 'Tribunal de Justiça — SP', role: 'Escrevente Técnico Judiciário', salary: 'R$ 8.450,00', hours: 420, pdfs: 186, mocks: 12, price: 'R$ 1.079,10', installment: '12x de R$ 99,92', icon: ShieldCheck, subjects: ['Língua Portuguesa', 'Direito Administrativo', 'Direito Constitucional', 'Direito Penal', 'Normas da Corregedoria'] },
  { id: 2, status: 'AUTORIZADO', board: 'Cebraspe', category: 'Carreiras Policiais', title: 'Polícia Federal', role: 'Agente de Polícia Federal', salary: 'R$ 14.164,81', hours: 560, pdfs: 242, mocks: 15, price: 'R$ 1.349,10', installment: '12x de R$ 124,92', icon: ShieldCheck, subjects: ['Língua Portuguesa', 'Direito Constitucional', 'Direito Penal', 'Informática', 'Estatística', 'Contabilidade'] },
  { id: 3, status: 'EDITAL ABERTO', board: 'FCC', category: 'Administrativo', title: 'INSS', role: 'Técnico do Seguro Social', salary: 'R$ 5.938,52', hours: 380, pdfs: 164, mocks: 10, price: 'R$ 899,10', installment: '12x de R$ 83,25', icon: BookOpen, subjects: ['Seguridade Social', 'Língua Portuguesa', 'Direito Constitucional', 'Ética no Serviço Público', 'Raciocínio Lógico'] },
  { id: 4, status: 'AUTORIZADO', board: 'Vunesp', category: 'Tribunais', title: 'Tribunal Regional Federal — 3ª Região', role: 'Analista Judiciário', salary: 'R$ 13.994,78', hours: 490, pdfs: 208, mocks: 14, price: 'R$ 1.169,10', installment: '12x de R$ 108,25', icon: GraduationCap, subjects: ['Língua Portuguesa', 'Direito Administrativo', 'Direito Constitucional', 'Direito Processual Civil', 'Gestão Pública'] },
  { id: 5, status: 'PREVISTO', board: 'Cebraspe', category: 'Administrativo', title: 'Receita Federal', role: 'Auditor-Fiscal', salary: 'R$ 22.921,71', hours: 640, pdfs: 296, mocks: 18, price: 'R$ 1.619,10', installment: '12x de R$ 149,92', icon: FileText, subjects: ['Direito Tributário', 'Contabilidade', 'Auditoria', 'Legislação Aduaneira', 'Língua Portuguesa', 'Direito Constitucional'] },
  { id: 6, status: 'EDITAL ABERTO', board: 'FGV', category: 'Carreiras Policiais', title: 'Polícia Civil — MG', role: 'Investigador de Polícia', salary: 'R$ 5.332,62', hours: 360, pdfs: 152, mocks: 10, price: 'R$ 809,10', installment: '12x de R$ 74,92', icon: ShieldCheck, subjects: ['Direito Penal', 'Direito Processual Penal', 'Direitos Humanos', 'Língua Portuguesa', 'Informática'] },
]

const filters = ['Todos', 'Edital Aberto', 'Autorizado', 'Previsto', 'Carreiras Policiais', 'Tribunais', 'Administrativo']
const boards = ['FGV', 'Cebraspe', 'FCC', 'Vunesp']
const bonuses = ['Edital Verticalizado Interativo', 'Vade Mecum Digital', '5 Simulados Inéditos']
const originalPrice = (price: string) => {
  const numericPrice = Number(price.replace('R$ ', '').replaceAll('.', '').replace(',', '.'))
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(numericPrice / 0.9)
}

export function CatalogPage({ onAccess }: { onAccess: () => void }) {
  const [search, setSearch] = useState('')
  const [checkoutExam, setCheckoutExam] = useState<Exam | null>(null)
  const [filter, setFilter] = useState('Todos')
  const [board, setBoard] = useState('')
  const [selectedExam, setSelectedExam] = useState<Exam | null>(null)
  const filteredExams = useMemo(() => exams.filter(exam => {
    const term = search.toLocaleLowerCase('pt-BR')
    const matchesSearch = !term || `${exam.title} ${exam.role} ${exam.board} ${exam.category}`.toLocaleLowerCase('pt-BR').includes(term)
    const matchesFilter = filter === 'Todos' || exam.status.toLocaleLowerCase('pt-BR') === filter.toLocaleLowerCase('pt-BR') || exam.category === filter
    return matchesSearch && matchesFilter && (!board || exam.board === board)
  }), [search, filter, board])

  if (checkoutExam) return <CheckoutPage course={checkoutExam} onBack={() => setCheckoutExam(null)} onAccess={onAccess}/>

  return <main className="catalog-page">
    <section className="catalog-hero">
      <div className="catalog-hero-copy"><span className="catalog-eyebrow"><Sparkles size={13}/> PREPARE-SE COM ESTRATÉGIA</span><h1>Seu próximo cargo<br/><em>começa aqui.</em></h1><p>Encontre o pacote certo para o concurso que vai transformar sua carreira.</p></div>
      <div className="catalog-search"><Search size={18}/><input aria-label="Buscar concursos" placeholder="Busque por órgão, cargo ou banca..." value={search} onChange={event => setSearch(event.target.value)}/><span>⌘ K</span></div>
      <div className="catalog-hero-foot"><span><i/> Atualizado diariamente com os principais editais</span><span>CURSOS COMPLETOS <b>·</b> DO EDITAL À APROVAÇÃO</span></div>
    </section>

    <section className="catalog-controls" aria-label="Filtros de concursos">
      <div className="catalog-filter-line"><span className="catalog-filter-label">EXPLORAR</span><div className="catalog-pills" role="group" aria-label="Filtrar por status ou carreira">{filters.map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)} aria-pressed={filter === item}>{item}</button>)}</div></div>
      <div className="catalog-board-line"><span className="catalog-filter-label">BANCA</span><div className="catalog-pills board-pills" role="group" aria-label="Filtrar por banca"><button className={!board ? 'selected' : ''} onClick={() => setBoard('')} aria-pressed={!board}>Todas</button>{boards.map(item => <button key={item} className={board === item ? 'selected' : ''} onClick={() => setBoard(board === item ? '' : item)} aria-pressed={board === item}>{item}</button>)}</div><span className="catalog-result-count">{filteredExams.length} pacotes encontrados</span></div>
    </section>

    <section className="catalog-results" aria-label="Pacotes preparatórios">
      <div className="catalog-section-title"><div><span className="catalog-eyebrow">A SUA PRÓXIMA CONQUISTA</span><h2>Pacotes em destaque</h2></div><button className="catalog-sort" onClick={() => { setFilter('Todos'); setBoard(''); setSearch('') }}>Limpar filtros <X size={14}/></button></div>
      {filteredExams.length ? <div className="catalog-grid">{filteredExams.map(exam => <ExamCard key={exam.id} exam={exam} onSelect={() => setSelectedExam(exam)}/>)}</div> : <div className="catalog-empty"><Search size={24}/><strong>Nenhum pacote encontrado</strong><span>Tente outra busca ou remova alguns filtros.</span></div>}
    </section>
    <PackageDialog exam={selectedExam} onClose={() => setSelectedExam(null)} onCheckout={setCheckoutExam}/>
  </main>
}

function ExamCard({ exam, onSelect }: { exam: Exam; onSelect: () => void }) {
  const ExamIcon = exam.icon
  return <article className="catalog-card">
    <div className="catalog-card-art"><div className="catalog-art-grid"/><span className={`exam-status ${exam.status === 'EDITAL ABERTO' ? 'status-open' : 'status-blue'}`}><i/>{exam.status}</span><span className="exam-board">{exam.board}</span><div className="catalog-art-icon"><ExamIcon size={30}/></div><span className="catalog-art-index">0{exam.id}</span></div>
    <div className="catalog-card-content"><div className="catalog-card-category">{exam.category.toUpperCase()} <span>·</span> PREPARATÓRIO COMPLETO</div><h3>{exam.title}</h3><p className="catalog-role">{exam.role}</p><div className="catalog-salary"><span>REMUNERAÇÃO</span><strong>{exam.salary}</strong></div>
      <div className="catalog-metrics"><span><Video size={15}/><b>{exam.hours}h</b> de vídeo</span><span><FileText size={15}/><b>{exam.pdfs}</b> PDFs</span><span><Check size={15}/><b>{exam.mocks}</b> simulados</span></div>
      <div className="catalog-pricing"><div><span>À vista no Pix <b>com 10% OFF</b></span><strong>{exam.price}</strong></div><div className="catalog-installment">ou <b>{exam.installment}</b> no cartão</div></div>
      <button className="catalog-cta" onClick={onSelect}>Ver Conteúdo do Pacote <ArrowRight size={16}/></button>
    </div>
  </article>
}

function PackageDialog({ exam, onClose, onCheckout }: { exam: Exam | null; onClose: () => void; onCheckout: (exam: Exam) => void }) {
  return <Dialog open={Boolean(exam)} onOpenChange={open => { if (!open) onClose() }}>
    <DialogContent className="catalog-dialog">
      {exam && <>
        <DialogHeader className="catalog-dialog-header"><div><span className={`exam-status ${exam.status === 'EDITAL ABERTO' ? 'status-open' : 'status-blue'}`}><i/>{exam.status}</span><span className="exam-board">{exam.board}</span></div><DialogTitle>{exam.title}</DialogTitle><DialogDescription>{exam.role} <span>·</span> Remuneração de {exam.salary}</DialogDescription></DialogHeader>
        <div className="catalog-dialog-body"><div className="catalog-syllabus"><div className="catalog-modal-section-head"><div><span className="catalog-eyebrow">TRILHA DE APROVAÇÃO</span><h3>O que você vai estudar</h3></div><span>{exam.subjects.length} disciplinas</span></div>
          {exam.subjects.map((subject, index) => <div className="catalog-subject" key={subject}><div className="catalog-subject-heading"><span className="catalog-subject-number">{String(index + 1).padStart(2, '0')}</span><div><strong>{subject}</strong><small>{index === 0 ? 18 : 12 + index * 2} aulas <i/> PDF esquematizado</small></div><ArrowDown size={15}/></div><div className="catalog-lesson"><span className="catalog-play"><Video size={13}/></span><div><strong>Aula 01 · Conceitos fundamentais</strong><small><Clock3 size={11}/> 32 min <i/> PDF + aula em vídeo</small></div><span className="free-sample"><Sparkles size={11}/> Aula Demonstrativa Grátis</span></div></div>)}
          <div className="catalog-bonuses"><span className="catalog-eyebrow">INCLUÍDO NO SEU PACOTE</span><h3>Bônus para acelerar sua preparação</h3>{bonuses.map((bonus, index) => <div key={bonus}><span className="bonus-check"><Check size={12}/></span><strong>{bonus}</strong><span>{index === 2 ? 'Exclusivo' : 'Incluso'}</span></div>)}</div>
        </div><aside className="catalog-checkout"><span className="catalog-eyebrow">INVESTIMENTO NO SEU FUTURO</span><h3>Pacote completo</h3><p>{exam.title} · {exam.role}</p><div className="checkout-old-price">De <s>{originalPrice(exam.price)}</s> por</div><div className="checkout-price">{exam.price}<span>no Pix</span></div><div className="checkout-discount"><Check size={12}/> 10% de desconto no Pix</div><div className="checkout-divider"/><div className="checkout-installments"><span>ou em até 12x</span><strong>{exam.installment}</strong></div><ul><li><Check size={13}/> Acesso imediato após a compra</li><li><Check size={13}/> Atualizações do edital inclusas</li><li><Check size={13}/> Garantia de 7 dias</li></ul><button className="catalog-cta checkout-cta" onClick={() => { onCheckout(exam); onClose() }}>Garantir Vaga Agora <ArrowRight size={16}/></button><span className="checkout-secure"><ShieldCheck size={13}/> Pagamento seguro</span></aside></div>
      </>}
    </DialogContent>
  </Dialog>
}
