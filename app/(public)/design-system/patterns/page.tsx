import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Play,
  Search,
  Target,
  Video,
} from 'lucide-react'
import {
  CourseCard,
  CourseCardSkeleton,
  EmptyState,
  ErrorState,
  FormField,
  FormLayout,
  LessonLayout,
  PageHeader,
  SectionHeader,
} from '@/components/patterns'
import type { CourseCardData } from '@/components/patterns'
import { ThemeToggle } from '../theme-toggle'
import { ConfirmDemo } from './confirm-demo'
import styles from './patterns.module.css'

export const metadata: Metadata = {
  title: 'Patterns de produto',
  description: 'Page header, section header, course card, estados, formulário, confirmação e aula.',
  robots: { index: false, follow: false },
}

const featuredCourse: CourseCardData = {
  id: 'tj-sp',
  status: 'Edital aberto',
  statusTone: 'accent',
  board: 'FGV',
  category: 'Tribunais · Preparatório completo',
  title: 'Tribunal de Justiça — SP',
  role: 'Escrevente Técnico Judiciário',
  salary: 'R$ 8.450,00',
  metrics: [
    { icon: <Video size={13} aria-hidden="true" />, label: <><b>420h</b> de vídeo</> },
    { icon: <FileText size={13} aria-hidden="true" />, label: <><b>186</b> PDFs</> },
    { icon: <Target size={13} aria-hidden="true" />, label: <><b>12</b> simulados</> },
  ],
  price: 'R$ 1.079,10',
  installment: '12x de R$ 99,92',
  includes: [
    'Aulas em vídeo do edital completo',
    'PDFs esquematizados por disciplina',
    'Simulados e revisão pós-edital',
  ],
  href: '/catalogo',
}

const compactCourses: CourseCardData[] = [
  {
    id: 'pf',
    status: 'Autorizado',
    statusTone: 'success',
    board: 'Cebraspe',
    category: 'Carreiras Policiais',
    title: 'Polícia Federal',
    role: 'Agente de Polícia Federal',
    salary: 'R$ 14.164,81',
    metrics: [
      { icon: <Video size={12} aria-hidden="true" />, label: '560h' },
      { icon: <FileText size={12} aria-hidden="true" />, label: '242 PDFs' },
      { icon: <Target size={12} aria-hidden="true" />, label: '15 simulados' },
    ],
    price: 'R$ 1.349,10',
    installment: '12x de R$ 124,92',
    href: '/catalogo',
  },
  {
    id: 'inss',
    status: 'Edital aberto',
    statusTone: 'accent',
    board: 'FCC',
    category: 'Administrativo',
    title: 'INSS',
    role: 'Técnico do Seguro Social',
    salary: 'R$ 5.938,52',
    metrics: [
      { icon: <Video size={12} aria-hidden="true" />, label: '380h' },
      { icon: <FileText size={12} aria-hidden="true" />, label: '164 PDFs' },
      { icon: <Target size={12} aria-hidden="true" />, label: '10 simulados' },
    ],
    price: 'R$ 899,10',
    installment: '12x de R$ 83,25',
    href: '/catalogo',
  },
]

function PatternSection({
  kicker,
  title,
  description,
  path,
  contract,
  children,
}: {
  kicker: string
  title: string
  description: string
  path: string
  contract: Array<[string, string]>
  children: ReactNode
}) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <div className={styles.sectionHeadCopy}>
          <span className="ds-kicker">{kicker}</span>
          <h2>{title}</h2>
          <p className={styles.sectionLead}>{description}</p>
        </div>
        <code className={styles.componentPath}>{path}</code>
      </div>
      <div className={styles.preview}>{children}</div>
      <div className={styles.contract}>
        {contract.map(([label, text]) => (
          <div key={label} className={styles.contractItem}>
            <strong>{label}</strong>
            <span>{text}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function PatternsPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerCopy}>
          <span className="ds-kicker">Design System · Patterns</span>
          <h1 className={styles.headerTitle}>Padrões de produto.</h1>
          <p className={styles.headerLead}>
            Componentes são peças. Padrões são decisões de produto: como uma página começa, como
            um curso aparece, como um erro se recupera e como uma aula se organiza. Use estes
            padrões antes de inventar uma nova composição.
          </p>
          <div className={styles.headerActions}>
            <Link href="/design-system" className="ds-button ds-button--secondary ds-button--sm">
              <ArrowLeft size={14} aria-hidden="true" /> Voltar ao design system
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <div className={styles.headerMeta}>
          <span className="ds-badge ds-badge--accent">P0</span>
          <span className="ds-badge ds-badge--neutral">Responsivo</span>
          <span className="ds-badge ds-badge--neutral">Acessível</span>
        </div>
      </header>

      <main className={styles.main}>
        <PatternSection
          kicker="Page header"
          title="Contexto, título e ação."
          description="O primeiro bloco de uma tela: onde o aluno está, o que ele vai fazer e qual é a ação principal."
          path="components/patterns/page-header.tsx"
          contract={[
            ['Quando usar', 'Uma vez por página, no topo do conteúdo.'],
            ['Título', 'h1; a descrição é opcional e curta.'],
            ['Ação', 'Uma primária; secundárias à esquerda dela.'],
            ['Mobile', 'Empilha e as ações ocupam a largura.'],
          ]}
        >
          <PageHeader
            titleAs="h2"
            kicker="Área do aluno"
            title="Sala de estudos"
            description="Retome de onde parou, acompanhe seu plano e mantenha o ritmo até a posse."
            actions={
              <div className={styles.inlineActions}>
                <button className="ds-button ds-button--secondary ds-button--sm">
                  Modo revisão
                </button>
                <button className="ds-button ds-button--primary ds-button--sm">
                  Continuar aula <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            }
          />
        </PatternSection>

        <PatternSection
          kicker="Section header"
          title="Um recorte com começo e fim."
          description="Separa blocos dentro da mesma página sem repetir o peso de um page header."
          path="components/patterns/section-header.tsx"
          contract={[
            ['Quando usar', 'Entre seções de uma página longa.'],
            ['Título', 'h2 por seção; h3 em subseções.'],
            ['Ação', 'Opcional; uma ação de leitura, não um CTA de venda.'],
            ['Lead', 'Uma ou duas linhas; o resto é conteúdo.'],
          ]}
        >
          <SectionHeader
            kicker="Preparatórios"
            title="Um plano para cada cadeira."
            description="Escolha o concurso que vai mudar a sua carreira. O preparatório já vem com aulas, materiais e um caminho claro até a prova."
            action={
              <button className="ds-button ds-button--secondary ds-button--sm">
                Ver todos <ArrowRight size={14} aria-hidden="true" />
              </button>
            }
          />
        </PatternSection>

        <PatternSection
          kicker="Course card"
          title="O curso em uma decisão."
          description="Status, cargo, remuneração, carga, preço e CTA no mesmo bloco. A variante featured destaca um curso; a compact permite comparar vários."
          path="components/patterns/course-card.tsx"
          contract={[
            ['Featured', 'Um destaque por seção; inclui o que está incluso.'],
            ['Compact', 'Comparação lado a lado; sem repetir tudo.'],
            ['CTA', 'Um por card; label descreve a ação.'],
            ['Preço', 'À vista no Pix + parcelamento, sempre claro.'],
          ]}
        >
          <div className={styles.cards}>
            <div className={styles.featuredCard}>
              <CourseCard course={featuredCourse} variant="featured" />
            </div>
            <div className={styles.compactStack}>
              {compactCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  variant="compact"
                  ctaLabel="Ver pacote"
                />
              ))}
            </div>
          </div>
        </PatternSection>

        <PatternSection
          kicker="Estados de conteúdo"
          title="Vazio, erro e carregando."
          description="Toda tela que busca dados precisa dos três. O vazio convida; o erro recupera; o skeleton mantém a estrutura."
          path="components/patterns/state-panel.tsx · loading-state.tsx"
          contract={[
            ['Empty', 'Explica o que falta e oferece uma ação.'],
            ['Error', 'Diz o que aconteceu e como tentar de novo.'],
            ['Loading', 'Skeleton sem layout shift e com texto acessível.'],
            ['Cor', 'Nunca é o único sinal; sempre texto e ícone.'],
          ]}
        >
          <div className={styles.states}>
            <EmptyState
              icon={<Search size={20} aria-hidden="true" />}
              title="Nenhum preparatório encontrado"
              description="Tente outra busca ou remova alguns filtros para ver mais resultados."
              action={
                <button className="ds-button ds-button--secondary ds-button--sm">
                  Limpar filtros
                </button>
              }
            />
            <ErrorState
              icon={<AlertTriangle size={20} aria-hidden="true" />}
              title="Não foi possível carregar"
              description="Verifique sua conexão e tente novamente. Se persistir, fale com o suporte."
              action={
                <button className="ds-button ds-button--secondary ds-button--sm">
                  Tentar novamente
                </button>
              }
            />
            <CourseCardSkeleton />
          </div>
        </PatternSection>

        <PatternSection
          kicker="Form layout"
          title="Campos com ritmo e erro claro."
          description="Duas colunas no desktop, uma no mobile. Label sempre visível; erro com instrução; ação primária no fim."
          path="components/patterns/form-layout.tsx"
          contract={[
            ['Colunas', '2 no desktop; 1 no mobile.'],
            ['Label', 'Sempre visível; placeholder não substitui.'],
            ['Erro', 'Texto com o que corrigir, não só borda vermelha.'],
            ['Ação', 'Primária no fim; cancelar como ghost.'],
          ]}
        >
          <div className={styles.formPreview}>
            <FormLayout
              title="Dados do aluno"
              description="Usamos estes dados para liberar seu acesso."
              actions={
                <>
                  <button className="ds-button ds-button--ghost ds-button--sm">Cancelar</button>
                  <button className="ds-button ds-button--primary">Salvar dados</button>
                </>
              }
            >
              <FormField label="Nome completo" hint="Como aparece no seu documento." span={2}>
                <input className="ds-input" placeholder="Seu nome completo" />
              </FormField>
              <FormField label="E-mail">
                <input className="ds-input" type="email" placeholder="voce@email.com.br" />
              </FormField>
              <FormField label="CPF" error="CPF inválido. Confira os 11 dígitos.">
                <input
                  className="ds-input ds-input--state-error"
                  placeholder="000.000.000-00"
                  aria-invalid="true"
                />
              </FormField>
            </FormLayout>
          </div>
        </PatternSection>

        <PatternSection
          kicker="Confirmação"
          title="Antes de uma ação irreversível."
          description="Uma ação destrutiva precisa de consequência explícita, botão de perigo e uma saída clara."
          path="components/patterns/confirm-dialog.tsx"
          contract={[
            ['Quando usar', 'Exclusão, revogação, cancelamento e perda de dados.'],
            ['Título', 'Pergunta específica, não “Tem certeza?”.'],
            ['Consequência', 'Diga o que será perdido e se pode ser desfeito.'],
            ['Ações', 'Destrutiva + cancelar; foco começa seguro.'],
          ]}
        >
          <ConfirmDemo />
        </PatternSection>

        <PatternSection
          kicker="Lesson layout"
          title="Aula, materiais e progresso."
          description="Player em destaque, currículo ao lado e progresso visível. No mobile, o currículo vira um bloco abaixo do player."
          path="components/patterns/lesson-layout.tsx"
          contract={[
            ['Player', 'Área principal, 16:9, sem competir com o currículo.'],
            ['Currículo', 'Lateral no desktop; abaixo no mobile.'],
            ['Progresso', 'Visível e com valor textual.'],
            ['Materiais', 'Abaixo do player, com hierarquia clara.'],
          ]}
        >
          <LessonLayout
            titleAs="h2"
            breadcrumb={<span>Direito Administrativo / Atos administrativos</span>}
            title="Atos administrativos"
            subtitle="Aula 04 · Prof.ª Camila Nogueira · TJ-SP"
            player={
              <div className={styles.playerPlaceholder}>
                <span className={styles.playOrb}>
                  <Play size={20} aria-hidden="true" />
                </span>
                <strong>Atos administrativos</strong>
                <span>48 min · Aula 04</span>
              </div>
            }
            tabs={
              <div className="ds-tabs">
                <button type="button" className="ds-tab" data-active="true">
                  Material & Lei Seca
                </button>
                <button type="button" className="ds-tab" data-active="false">
                  Questões da aula
                </button>
                <button type="button" className="ds-tab" data-active="false">
                  Anotações
                </button>
              </div>
            }
            materials={
              <div className={styles.materialPlaceholder}>
                <strong>Resumo da aula</strong>
                <p>
                  Manifestação unilateral de vontade da Administração Pública que produz efeitos
                  jurídicos imediatos.
                </p>
              </div>
            }
            progress={
              <div>
                <span className="ds-kicker">Seu progresso</span>
                <div className="ds-progress" style={{ marginTop: 10 }}>
                  <span style={{ width: '38%' }} />
                </div>
                <p className="ds-hint" style={{ marginTop: 8 }}>
                  38% do edital batido
                </p>
              </div>
            }
            curriculum={
              <div className={styles.curriculumList}>
                <div className={styles.curriculumRow}>
                  <Check size={13} aria-hidden="true" /> Princípios da Administração Pública
                </div>
                <div className={styles.curriculumRow}>
                  <Check size={13} aria-hidden="true" /> Poderes administrativos
                </div>
                <div className={`${styles.curriculumRow} ${styles.current}`}>
                  <Play size={13} aria-hidden="true" /> Atos administrativos
                </div>
                <div className={`${styles.curriculumRow} ${styles.pending}`}>
                  <Play size={13} aria-hidden="true" /> Agentes públicos
                </div>
              </div>
            }
          />
        </PatternSection>

        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div className={styles.sectionHeadCopy}>
              <span className="ds-kicker">Implementação</span>
              <h2>Use a biblioteca, não copie o markup.</h2>
              <p className={styles.sectionLead}>
                Os padrões vivem em <code>components/patterns</code> e são exportados pelo índice.
                A página do design system e o catálogo já consomem partes da biblioteca.
              </p>
            </div>
            <code className={styles.componentPath}>components/patterns/index.ts</code>
          </div>
          <pre className={styles.code}>
{`import {
  PageHeader,
  SectionHeader,
  CourseCard,
  EmptyState,
  ErrorState,
  CourseCardSkeleton,
  FormLayout,
  FormField,
  ConfirmDialog,
  LessonLayout,
} from '@/components/patterns'

<PageHeader
  kicker="Área do aluno"
  title="Sala de estudos"
  description="Retome de onde parou."
  actions={<Link className="ds-button ds-button--primary" href="/app">Continuar aula</Link>}
/>`}
          </pre>
          <div className={styles.contract}>
            <div className={styles.contractItem}>
              <strong>Regra</strong>
              <span>Novo pattern só entra com contrato, estados e responsividade.</span>
            </div>
            <div className={styles.contractItem}>
              <strong>Migração</strong>
              <span>Catálogo, aula, checkout e admin migram por bloco, sem reescrever tudo.</span>
            </div>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>Futuro Servidor · Patterns v1.0</span>
          <Link href="/design-system" className="ds-button ds-button--secondary ds-button--sm">
            <ArrowLeft size={14} aria-hidden="true" /> Voltar ao design system
          </Link>
        </footer>
      </main>
    </div>
  )
}
