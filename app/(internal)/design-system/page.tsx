import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CheckCircle2, Info, Inbox } from 'lucide-react'
import styles from './design-system.module.css'
import { CopyToken } from './copy-token'
import { ThemeToggle } from './theme-toggle'

export const metadata: Metadata = {
  title: 'Design System',
  description: 'Tokens, componentes e padrões visuais do Futuro Servidor.',
  robots: { index: false, follow: false },
}

const brandColors = [
  { name: 'Navy 950', token: '--fs-navy-950', hex: '#080E18', note: 'Canvas' },
  { name: 'Navy 850', token: '--fs-navy-850', hex: '#0F172A', note: 'Sidebar e layout' },
  { name: 'Navy 750', token: '--fs-navy-750', hex: '#141F32', note: 'Cards' },
  { name: 'Navy 650', token: '--fs-navy-650', hex: '#1A2A42', note: 'Elevação e interação' },
  { name: 'Blue 500', token: '--fs-blue-500', hex: '#3B82F6', note: 'Links e foco' },
  { name: 'Blue 600', token: '--fs-blue-600', hex: '#2563EB', note: 'Ação secundária' },
  { name: 'Orange 500', token: '--fs-orange-500', hex: '#F97316', note: 'Ação principal' },
  { name: 'Orange 400', token: '--fs-orange-400', hex: '#FB923C', note: 'Hover e foco' },
  { name: 'Paper 200', token: '--fs-paper-200', hex: '#F5F7FB', note: 'Modo leitura' },
  { name: 'Slate 900', token: '--fs-slate-900', hex: '#0F172A', note: 'Texto no claro' },
]

const semanticColors = [
  { name: 'Background', token: '--ds-bg', note: 'Canvas do produto' },
  { name: 'Background subtle', token: '--ds-bg-subtle', note: 'Áreas de contraste' },
  { name: 'Sidebar', token: '--ds-sidebar', note: 'Navegação e layout' },
  { name: 'Surface', token: '--ds-surface', note: 'Cards' },
  { name: 'Surface raised', token: '--ds-surface-raised', note: 'Modais e elevação' },
  { name: 'Border', token: '--ds-border', note: 'Divisores e contornos' },
  { name: 'Border strong', token: '--ds-border-strong', note: 'Contornos de ênfase' },
  { name: 'Text', token: '--ds-text', note: 'Texto principal' },
  { name: 'Text muted', token: '--ds-text-muted', note: 'Texto secundário' },
  { name: 'Text subtle', token: '--ds-text-subtle', note: 'Legendas e hints' },
  { name: 'Accent', token: '--ds-accent', note: 'Ação principal' },
  { name: 'Success', token: '--ds-success', note: 'Conclusão e progresso' },
  { name: 'Warning', token: '--ds-warning', note: 'Atenção' },
  { name: 'Danger', token: '--ds-danger', note: 'Erro e destruição' },
]

const typeScale = [
  { name: 'Display', token: '--ds-text-display', className: 'ds-display', sample: 'Sua cadeira' },
  { name: 'H1', token: '--ds-text-3xl', className: 'ds-h1', sample: 'A aprovação é o começo.' },
  { name: 'H2', token: '--ds-text-2xl', className: 'ds-h2', sample: 'Um plano para cada cadeira.' },
  { name: 'H3', token: '--ds-text-xl', className: 'ds-h3', sample: 'Tribunal de Justiça — SP' },
  { name: 'Body', token: '--ds-text-base', className: 'ds-body', sample: 'Prepare-se com método, conteúdo sério e direção.' },
  { name: 'Body small', token: '--ds-text-sm', className: 'ds-body-sm', sample: 'Aulas em vídeo, PDFs e revisão.' },
  { name: 'Caption', token: '--ds-text-xs', className: 'ds-caption', sample: 'Atualizado em 29/11/2026' },
]

const spacing = [
  { value: 4, token: '--ds-space-1' },
  { value: 8, token: '--ds-space-2' },
  { value: 12, token: '--ds-space-3' },
  { value: 16, token: '--ds-space-4' },
  { value: 24, token: '--ds-space-6' },
  { value: 32, token: '--ds-space-8' },
  { value: 48, token: '--ds-space-12' },
  { value: 64, token: '--ds-space-16' },
]
const spacingRules = [
  ['Label → input', '8 px'],
  ['Dentro de um card', '12–16 px'],
  ['Padding de card', '20–24 px'],
  ['Cards relacionados', '16–24 px'],
  ['Seções da página', '48–80 px'],
  ['Hero → próximo bloco', '64–96 px'],
]
const radii = [
  { name: 'xs', token: '--ds-radius-xs', value: '4px', use: 'Badge' },
  { name: 'sm', token: '--ds-radius-sm', value: '6px', use: 'Controle compacto' },
  { name: 'md', token: '--ds-radius-md', value: '10px', use: 'Input e botão' },
  { name: 'lg', token: '--ds-radius-lg', value: '14px', use: 'Card' },
  { name: 'xl', token: '--ds-radius-xl', value: '20px', use: 'Hero e modal' },
  { name: 'pill', token: '--ds-radius-pill', value: '999px', use: 'Pill e avatar' },
]

const shadows = [
  { name: 'xs', token: '--ds-shadow-xs' },
  { name: 'sm', token: '--ds-shadow-sm' },
  { name: 'md', token: '--ds-shadow-md' },
  { name: 'lg', token: '--ds-shadow-lg' },
  { name: 'glow blue', token: '--ds-shadow-glow-blue' },
  { name: 'glow orange', token: '--ds-shadow-glow-orange' },
]

const principles = [
  {
    title: 'Foco antes de decoração',
    text: 'O modo foco é escuro e denso; o modo leitura é claro e arejado. A interface muda de acordo com o trabalho do aluno.',
  },
  {
    title: 'Contraste com propósito',
    text: 'O laranja é reservado para ação, progresso e atenção. Azul carrega confiança e links. O resto fica quieto.',
  },
  {
    title: 'Editorial, não corporativo',
    text: 'Lexend na interface, Newsreader nas citações. Menos “plataforma”, mais escola séria que respeita o tempo de quem estuda.',
  },
  {
    title: 'Acessível por padrão',
    text: 'Texto legível, foco visível, alvos de toque confortáveis e movimento respeitando prefers-reduced-motion.',
  },
]

const a11yGroups = [
  {
    title: 'Visual',
    items: [
      'Contraste mínimo AA para texto, ícones e controles.',
      'Status não depende apenas de cor.',
      'Texto redimensionável até 200% sem quebrar o layout.',
      'Estados de foco, erro e sucesso são distinguíveis.',
    ],
  },
  {
    title: 'Teclado',
    items: [
      'Todos os controles interativos são alcançáveis por Tab.',
      'A ordem de tabulação segue a leitura da tela.',
      'Modal prende o foco; Escape fecha overlays.',
      'Ações destrutivas exigem confirmação.',
    ],
  },
  {
    title: 'Leitores de tela',
    items: [
      'Labels associados aos campos.',
      'Semântica HTML correta em títulos, listas e botões.',
      'Mensagens de erro são anunciadas e têm instrução.',
      'Imagens decorativas usam alt vazio.',
    ],
  },
  {
    title: 'Movimento',
    items: [
      'prefers-reduced-motion respeitado em toda animação.',
      'Nenhuma animação é essencial para compreender o conteúdo.',
      'Transições não atrasam a interação.',
      'Loading tem alternativa textual.',
    ],
  },
]

export default function DesignSystemPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div>
            <Link href="/" className={styles.brand} aria-label="Futuro Servidor — início">
              <span className={styles.logoDark}>
                <Image src="/brand/logo-compact-dark.svg" alt="Futuro Servidor" width={220} height={36} />
              </span>
              <span className={styles.logoLight}>
                <Image src="/brand/logo-compact.svg" alt="Futuro Servidor" width={220} height={36} />
              </span>
            </Link>
            <p className={styles.brandMeta}>Design System · v2.0</p>
          </div>

          <nav className={styles.nav} aria-label="Seções do design system">
            <a href="#principios">Princípios</a>
            <a href="#cores">Cores</a>
            <a href="#tipografia">Tipografia</a>
            <a href="#espaco">Espaço</a>
            <a href="#raio-sombra">Raio e sombra</a>
            <a href="#componentes">Componentes</a>
            <a href="#estados">Estados</a>
            <a href="#padroes">Padrões</a>
            <Link href="/design-system/patterns">Patterns de produto</Link>
            <Link href="/design-system/emails">E-mails</Link>
            <a href="#acessibilidade">Acessibilidade</a>
            <a href="#implementacao">Implementação</a>
            <a href="#roadmap">Roadmap</a>
          </nav>

          <div className={styles.sidebarFooter}>
            <ThemeToggle />
            <Link href="/" className={styles.back}>
              <ArrowLeft size={14} aria-hidden="true" /> Voltar para a home
            </Link>
            <span>Última atualização · 29/11/2026</span>
          </div>
        </aside>

        <main className={styles.main}>
          <header className={styles.header}>
            <span className="ds-kicker">Sistema de design</span>
            <h1 className={styles.headerTitle}>Fundamentos, componentes e padrões.</h1>
            <p className={styles.headerLead}>
              Uma linguagem visual para o Futuro Servidor — e um contrato para que cada tela nova
              não invente a própria interface. Tokens, estados, padrões e regras de acessibilidade
              em um só lugar.
            </p>
            <div className={styles.metaRow}>
              <span className="ds-badge ds-badge--accent">v2.0</span>
              <span className="ds-badge ds-badge--neutral">Tokens em 4 camadas</span>
              <span className="ds-badge ds-badge--neutral">Estados</span>
              <span className="ds-badge ds-badge--neutral">Light / Dark</span>
              <span className="ds-badge ds-badge--neutral">Acessível</span>
            </div>
          </header>

          <section id="principios" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Princípios</span>
              <h2 className="ds-h2">O que guia as decisões.</h2>
              <p className="ds-body">
                O sistema não é um catálogo de componentes. É um conjunto de escolhas para manter
                a marca reconhecível e o estudo confortável.
              </p>
            </div>
            <div className={styles.principles}>
              {principles.map((principle) => (
                <article key={principle.title} className={styles.principle}>
                  <strong>{principle.title}</strong>
                  <p>{principle.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="cores" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Cores</span>
              <h2 className="ds-h2">Uma paleta com função.</h2>
              <p className="ds-body">
                Azul para confiança, laranja para ação, navy para foco e papel para leitura. Os
                tokens semânticos mudam com o tema; os primitivos não.
              </p>
            </div>

            <h3 className={styles.subhead}>Primitivas de marca</h3>
            <div className={styles.swatchGrid}>
              {brandColors.map((color) => (
                <div key={color.token} className={styles.swatch}>
                  <div className={styles.swatchColor} style={{ background: `var(${color.token})` }} />
                  <div className={styles.swatchBody}>
                    <strong>{color.name}</strong>
                    <CopyToken value={color.token} />
                    <span>
                      <CopyToken value={color.hex} /> · {color.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <h3 className={styles.subhead}>Semânticas</h3>
            <div className={styles.semanticGrid}>
              {semanticColors.map((color) => (
                <div key={color.token} className={styles.semanticRow}>
                  <span className={styles.semanticDot} style={{ background: `var(${color.token})` }} />
                  <div>
                    <strong>{color.name}</strong>
                    <CopyToken value={color.token} />
                  </div>
                  <span className={styles.semanticNote}>{color.note}</span>
                </div>
              ))}
            </div>

            <p className={styles.ruleNote}>
              Hierarquia: <strong>canvas → sidebar → surface → raised</strong>. A borda entra
              apenas quando a diferença de superfície não resolve; no escuro, ela é alpha de
              14–24%, não uma cor sólida.
            </p>

            <div className={styles.themeCompare}>
              <div className={`${styles.themePanel} theme-dark`}>
                <span className={styles.themeLabel}>Tema escuro</span>
                <div className={styles.themeCard}>
                  <span className="ds-badge ds-badge--accent">Foco</span>
                  <strong>Atos administrativos</strong>
                  <p>Modo foco para assistir, revisar e resolver questões.</p>
                  <button className="ds-button ds-button--primary ds-button--sm">
                    Continuar aula <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className={styles.themePanel} data-theme="light">
                <span className={styles.themeLabel}>Tema claro</span>
                <div className={styles.themeCard}>
                  <span className="ds-badge ds-badge--accent">Leitura</span>
                  <strong>Resumo da aula</strong>
                  <p>Modo leitura para PDFs, lei seca e revisão tranquila.</p>
                  <button className="ds-button ds-button--primary ds-button--sm">
                    Abrir material <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section id="tipografia" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Tipografia</span>
              <h2 className="ds-h2">Duas vozes, um sistema.</h2>
              <p className="ds-body">
                Lexend carrega a interface com clareza e energia. Newsreader entra só em citações e
                trechos editoriais, para dar peso e humanidade.
              </p>
            </div>

            <div className={styles.typeFamilies}>
              <div className={styles.typeFamily}>
                <span className="ds-caption">Interface · Lexend</span>
                <p className={styles.typeFamilySample}>Sua cadeira está esperando.</p>
              </div>
              <div className={styles.typeFamily}>
                <span className="ds-caption">Editorial · Newsreader</span>
                <p className={`${styles.typeFamilySample} ${styles.serifSample}`}>
                  “Você não está estudando para uma prova.”
                </p>
              </div>
            </div>

            <div className={styles.typeScale}>
              {typeScale.map((item) => (
                <div key={item.name} className={styles.typeRow}>
                  <div className={styles.typeMeta}>
                    <strong>{item.name}</strong>
                    <CopyToken value={item.token} />
                  </div>
                  <p className={item.className}>{item.sample}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="espaco" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Espaço</span>
              <h2 className="ds-h2">Uma escala de 4 px.</h2>
              <p className="ds-body">
                Espaçamento é ritmo. Use os tokens em vez de valores soltos para manter a
                respiração consistente entre seções, cards e controles.
              </p>
            </div>
            <div className={styles.spacingList}>
              {spacing.map((value) => (
                <div key={value.token} className={styles.spacingRow}>
                  <span className={styles.spacingLabel}>{value.value}px</span>
                  <span
                    className={styles.spacingBar}
                    style={{ width: `${(value.value / 64) * 100}%` }}
                  />
                  <CopyToken value={value.token} />
                </div>
              ))}
            </div>
            <div className={styles.spacingRules}>
              {spacingRules.map(([label, rule]) => (
                <div key={label} className={styles.spacingRule}>
                  <span>{label}</span>
                  <strong>{rule}</strong>
                </div>
              ))}
            </div>
          </section>

          <section id="raio-sombra" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Raio e sombra</span>
              <h2 className="ds-h2">Formas com hierarquia.</h2>
              <p className="ds-body">
                Quatro níveis funcionais, mais o pill. Controles usam raios curtos; cards usam 14
                px; hero e modal chegam a 20 px. O resto é exceção, não regra.
              </p>
            </div>

            <div className={styles.radiusGrid}>
              {radii.map((radius) => (
                <div key={radius.token} className={styles.radiusItem}>
                  <div
                    className={styles.radiusBox}
                    style={{ borderRadius: `var(${radius.token})` }}
                  />
                  <strong>{radius.name}</strong>
                  <CopyToken value={radius.token} />
                  <span>{radius.value} · {radius.use}</span>
                </div>
              ))}
            </div>

            <div className={styles.shadowGrid}>
              {shadows.map((shadow) => (
                <div key={shadow.token} className={styles.shadowItem}>
                  <div
                    className={styles.shadowBox}
                    style={{ boxShadow: `var(${shadow.token})` }}
                  />
                  <strong>{shadow.name}</strong>
                  <CopyToken value={shadow.token} />
                </div>
              ))}
            </div>
          </section>

          <section id="componentes" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Componentes</span>
              <h2 className="ds-h2">Peças prontas para compor.</h2>
              <p className="ds-body">
                Classes globais com prefixo <code>ds-</code>. Use os tokens como base e mantenha
                variações dentro do mesmo contrato visual.
              </p>
            </div>

            <div className={styles.componentGrid}>
              <div className={styles.componentPanel}>
                <h3>Botões</h3>
                <div className={styles.componentRow}>
                  <button className="ds-button ds-button--primary">
                    Ver preparatórios <ArrowRight size={15} aria-hidden="true" />
                  </button>
                  <button className="ds-button ds-button--secondary">Como funciona</button>
                  <button className="ds-button ds-button--ghost">Cancelar</button>
                  <button className="ds-button ds-button--danger">Excluir</button>
                </div>
                <div className={styles.componentRow}>
                  <button className="ds-button ds-button--primary ds-button--sm">Small</button>
                  <button className="ds-button ds-button--primary ds-button--lg">Large</button>
                  <button className="ds-button ds-button--primary" disabled>
                    Desabilitado
                  </button>
                </div>
              </div>

              <div className={styles.componentPanel}>
                <h3>Badges</h3>
                <div className={styles.componentRow}>
                  <span className="ds-badge ds-badge--accent">Edital aberto</span>
                  <span className="ds-badge ds-badge--success">Aprovado</span>
                  <span className="ds-badge ds-badge--warning">Atenção</span>
                  <span className="ds-badge ds-badge--neutral">Rascunho</span>
                </div>
                <p className={styles.panelNote}>
                  O ponto antes do texto é parte do componente. Use para status, nunca para
                  decoração.
                </p>
              </div>

              <div className={styles.componentPanel}>
                <h3>Campos</h3>
                <div className={styles.componentStack}>
                  <label className="ds-field">
                    <span className="ds-label">E-mail</span>
                    <input className="ds-input" type="email" placeholder="voce@email.com.br" />
                    <span className="ds-hint">Usamos este e-mail para liberar seu acesso.</span>
                  </label>
                  <label className="ds-field">
                    <span className="ds-label">Cupom</span>
                    <input className="ds-input" placeholder="Digite seu cupom" aria-invalid="true" />
                    <span className="ds-error">Cupom inválido. Confira o código e tente novamente.</span>
                  </label>
                </div>
              </div>

              <div className={styles.componentPanel}>
                <h3>Acordeão</h3>
                <details className="ds-accordion" open>
                  <summary>Por quanto tempo tenho acesso?</summary>
                  <p>Por 12 meses a partir da confirmação do pagamento.</p>
                </details>
                <details className="ds-accordion">
                  <summary>Como funciona a garantia?</summary>
                  <p>Você tem 7 dias para pedir reembolso, conforme o CDC.</p>
                </details>
                <details className="ds-accordion">
                  <summary>Posso pagar com Pix?</summary>
                  <p>Sim. Pix e cartão de crédito, com desconto no Pix.</p>
                </details>
              </div>

              <div className={styles.componentPanel}>
                <h3>Alertas</h3>
                <div className={styles.componentStack}>
                  <div className="ds-alert ds-alert--info">
                    <Info size={16} aria-hidden="true" />
                    <div>
                      <strong>Informação</strong>
                      <span>Seu acesso está sendo liberado.</span>
                    </div>
                  </div>
                  <div className="ds-alert ds-alert--success">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <div>
                      <strong>Pagamento aprovado</strong>
                      <span>Acesso liberado por 12 meses.</span>
                    </div>
                  </div>
                  <div className="ds-alert ds-alert--danger">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <div>
                      <strong>Não foi possível continuar</strong>
                      <span>Tente novamente em alguns instantes.</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.componentPanel}>
                <h3>Progresso e skeleton</h3>
                <div className={styles.componentStack}>
                  <div>
                    <div className={styles.progressLabel}>
                      <span>Edital batido</span>
                      <strong>38%</strong>
                    </div>
                    <div className="ds-progress">
                      <span style={{ width: '38%' }} />
                    </div>
                  </div>
                  <div>
                    <div className={styles.progressLabel}>
                      <span>Concluído</span>
                      <strong>100%</strong>
                    </div>
                    <div className="ds-progress ds-progress--success">
                      <span style={{ width: '100%' }} />
                    </div>
                  </div>
                  <div className={styles.skeletonStack} aria-hidden="true">
                    <div className="ds-skeleton" style={{ width: '88%', height: 14 }} />
                    <div className="ds-skeleton" style={{ width: '64%', height: 14 }} />
                    <div className="ds-skeleton" style={{ width: '74%', height: 14 }} />
                  </div>
                </div>
              </div>

              <div className={styles.componentPanel}>
                <h3>Empty state</h3>
                <div className="ds-empty">
                  <Inbox size={22} aria-hidden="true" />
                  <strong>Nenhum preparatório encontrado</strong>
                  <p>Tente outra busca ou remova alguns filtros para ver mais resultados.</p>
                  <button className="ds-button ds-button--secondary ds-button--sm">
                    Limpar filtros
                  </button>
                </div>
              </div>

              <div className={styles.componentPanel}>
                <h3>Tabs</h3>
                <div className="ds-tabs">
                  <button type="button" className="ds-tab" data-active="true">
                    Material
                  </button>
                  <button type="button" className="ds-tab" data-active="false">
                    Questões
                  </button>
                  <button type="button" className="ds-tab" data-active="false">
                    Anotações
                  </button>
                </div>
                <p className={styles.panelNote}>
                  Exemplo visual. O comportamento de teclado e seleção será implementado quando o
                  padrão entrar em uso.
                </p>
              </div>
            </div>
          </section>

          <section id="estados" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Estados</span>
              <h2 className="ds-h2">Aparência não é contrato. Estados são.</h2>
              <p className="ds-body">
                Cada componente interativo precisa mostrar hover, foco, ativo, desabilitado e
                loading. Campo também precisa de erro, sucesso e preenchido. O estado nunca pode
                depender só da cor.
              </p>
            </div>

            <div className={styles.stateGrid}>
              <div className={styles.statePanel}>
                <h3 className="ds-h3">Button</h3>
                <div className={styles.stateRows}>
                  <div className={styles.stateRow}>
                    <span>Default</span>
                    <button className="ds-button ds-button--primary">Ver preparatórios</button>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Hover</span>
                    <button className="ds-button ds-button--primary ds-button--state-hover">
                      Ver preparatórios
                    </button>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Focus</span>
                    <button className="ds-button ds-button--primary ds-button--state-focus">
                      Ver preparatórios
                    </button>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Active</span>
                    <button className="ds-button ds-button--primary ds-button--state-active">
                      Ver preparatórios
                    </button>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Disabled</span>
                    <button className="ds-button ds-button--primary" disabled>
                      Ver preparatórios
                    </button>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Loading</span>
                    <button
                      className="ds-button ds-button--primary ds-button--state-loading"
                      aria-busy="true"
                    >
                      <span className="ds-spinner" aria-hidden="true" /> Carregando
                    </button>
                  </div>
                </div>
              </div>

              <div className={styles.statePanel}>
                <h3 className="ds-h3">Input</h3>
                <div className={styles.stateRows}>
                  <div className={styles.stateRow}>
                    <span>Default</span>
                    <input className="ds-input" placeholder="Digite seu e-mail" />
                  </div>
                  <div className={styles.stateRow}>
                    <span>Focus</span>
                    <input
                      className="ds-input ds-input--state-focus"
                      defaultValue="aluno@email.com"
                    />
                  </div>
                  <div className={styles.stateRow}>
                    <span>Filled</span>
                    <input className="ds-input" defaultValue="aluno@email.com" />
                  </div>
                  <div className={styles.stateRow}>
                    <span>Error</span>
                    <div>
                      <input
                        className="ds-input ds-input--state-error"
                        defaultValue="email-invalido"
                        aria-invalid="true"
                      />
                      <span className="ds-error" style={{ display: 'block', marginTop: 6 }}>
                        E-mail inválido.
                      </span>
                    </div>
                  </div>
                  <div className={styles.stateRow}>
                    <span>Success</span>
                    <input
                      className="ds-input ds-input--state-success"
                      defaultValue="aluno@email.com"
                    />
                  </div>
                  <div className={styles.stateRow}>
                    <span>Disabled</span>
                    <input
                      className="ds-input ds-input--state-disabled"
                      placeholder="Desabilitado"
                      disabled
                    />
                  </div>
                </div>
              </div>
            </div>
            <p className={styles.ruleNote}>
              Matriz completa: Default · Hover · Focus-visible · Active · Disabled · Loading ·
              Error · Success · Selected · Empty. Documente o estado; não deixe o CSS decidir
              sozinho.
            </p>
          </section>

          <section id="padroes" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Padrões</span>
              <h2 className="ds-h2">Como as peças se juntam.</h2>
              <p className="ds-body">
                Um card de preparatório, um cabeçalho de seção e um bloco de fechamento. Estes
                são os padrões que a homepage e o catálogo compartilham.
              </p>
            </div>

            <div className={styles.patternGrid}>
              <article className={styles.patternCard}>
                <div className={styles.patternTop}>
                  <span className="ds-badge ds-badge--accent">Edital aberto</span>
                  <span className={styles.patternBoard}>FGV</span>
                </div>
                <span className={styles.patternCategory}>Tribunais · Preparatório completo</span>
                <h3>Tribunal de Justiça — SP</h3>
                <p>Escrevente Técnico Judiciário</p>
                <div className={styles.patternMeta}>
                  <span>R$ 8.450,00</span>
                  <span>420h · 186 PDFs</span>
                </div>
                <div className={styles.patternFooter}>
                  <div>
                    <span>À vista no Pix</span>
                    <strong>R$ 1.079,10</strong>
                  </div>
                  <button className="ds-button ds-button--primary ds-button--sm">
                    Ver preparatório <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>

              <div className={styles.patternPanel}>
                <span className="ds-kicker">Cabeçalho de seção</span>
                <h3 className="ds-h2">Um plano para cada cadeira.</h3>
                <p className="ds-body">
                  Kicker com ponto laranja, título em Lexend e uma frase de apoio curta. O
                  espaçamento vem da escala, não do acaso.
                </p>
                <div className={styles.patternDivider} />
                <span className={styles.patternQuote}>
                  “Você não está estudando para uma prova. Está se preparando para servir.”
                </span>
              </div>
            </div>

            <div className={`${styles.patternGrid} ${styles.patternGridSecondary}`}>
              <div className={styles.patternPanel}>
                <span className={styles.patternCategory}>Page header</span>
                <div className={styles.pageHeaderPreview}>
                  <div>
                    <span className="ds-kicker">Área do aluno</span>
                    <h3 className="ds-h2">Sala de estudos</h3>
                    <p className="ds-body-sm">Retome de onde parou e acompanhe seu plano.</p>
                  </div>
                  <button className="ds-button ds-button--secondary ds-button--sm">
                    Modo revisão
                  </button>
                </div>
              </div>

              <div className={styles.patternPanel}>
                <span className={styles.patternCategory}>Form layout</span>
                <div className={styles.formPreview}>
                  <label className="ds-field">
                    <span className="ds-label">Nome</span>
                    <input className="ds-input" placeholder="Como no documento" />
                  </label>
                  <label className="ds-field">
                    <span className="ds-label">E-mail</span>
                    <input className="ds-input" placeholder="voce@email.com" />
                  </label>
                  <button className="ds-button ds-button--primary ds-button--sm">
                    Salvar dados
                  </button>
                </div>
              </div>
            </div>

            <div className={styles.patternsLink}>
              <Link href="/design-system/patterns" className="ds-button ds-button--secondary">
                Abrir a biblioteca de patterns <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link href="/design-system/emails" className="ds-button ds-button--secondary">
                Ver os e-mails <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section id="acessibilidade" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Acessibilidade</span>
              <h2 className="ds-h2">Padrão, não extra.</h2>
              <p className="ds-body">
                A marca é séria porque respeita o aluno. Acessibilidade é parte da promessa, não
                uma etapa opcional.
              </p>
            </div>
            <div className={styles.a11yGroups}>
              {a11yGroups.map((group) => (
                <div key={group.title} className={styles.a11yGroup}>
                  <h3>{group.title}</h3>
                  <div className={styles.a11yItems}>
                    {group.items.map((item) => (
                      <div key={item} className={styles.a11yItem}>
                        <Check size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className={styles.ruleNote}>
              Requisitos WCAG são obrigatórios para conformidade. Recomendações internas de
              produto não podem ser confundidas com norma — mas também não devem ser ignoradas.
            </p>
            <div className={styles.focusExample}>
              <span className={styles.focusLabel}>Exemplo de foco visível</span>
              <button className={`ds-button ds-button--secondary ${styles.focusRing}`}>
                Foco sempre visível
              </button>
            </div>
          </section>

          <section id="implementacao" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Implementação</span>
              <h2 className="ds-h2">Tokens primeiro, componentes depois.</h2>
              <p className="ds-body">
                A camada global vive em <code>app/design-system.css</code> e é importada depois de{' '}
                <code>globals.css</code>. São quatro camadas: primitivas, semânticas, tokens de
                componente e padrões de produto. O app real usa CSS modules; a migração é
                incremental, tela por tela.
              </p>
            </div>

            <pre className={styles.codeBlock}>
{`/* cor semântica */
background: var(--ds-surface);
color: var(--ds-text-muted);

/* componente */
<button className="ds-button ds-button--primary">
  Ver preparatórios
</button>`}
            </pre>

            <div className={styles.implementationGrid}>
              <div className={styles.implementationItem}>
                <strong>Tokens</strong>
                <code>app/design-system.css</code>
                <span>Primitivas, semânticas, tokens de componente, tipografia, espaço, raio, sombra e motion.</span>
              </div>
              <div className={styles.implementationItem}>
                <strong>Componentes</strong>
                <code>.ds-button · .ds-input · .ds-alert · .ds-progress · .ds-skeleton · .ds-tabs</code>
                <span>Classes globais com contrato visual, estados e foco acessível.</span>
              </div>
              <div className={styles.implementationItem}>
                <strong>Documentação</strong>
                <code>docs/design-system.md</code>
                <span>Tokens, contratos, estados, padrões, acessibilidade e regras para agentes.</span>
              </div>
              <div className={styles.implementationItem}>
                <strong>Ferramentas da vitrine</strong>
                <code>copy-token.tsx · theme-toggle.tsx</code>
                <span>Tokens clicáveis, cópia para a área de transferência e preview claro/escuro.</span>
              </div>
            </div>

            <div id="roadmap" className={styles.roadmap}>
              <span className="ds-kicker">Roadmap v2</span>
              <h3 className="ds-h3">O que já está pronto e o que vem depois.</h3>
              <div className={styles.roadmapGrid}>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusDone}>Concluído</span>
                  <strong>Foundations v2</strong>
                  <p>Canvas → surface → raised, tipografia 16/14/12, raio reduzido e motion.</p>
                </div>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusDone}>Concluído</span>
                  <strong>Estados essenciais</strong>
                  <p>Button e input com default, hover, focus, active, disabled, loading, erro e sucesso.</p>
                </div>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusDone}>Concluído</span>
                  <strong>Componentes P0</strong>
                  <p>Button, input, badge, card, alert, progress, skeleton, empty e tabs visuais.</p>
                </div>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusDone}>Concluído</span>
                  <strong>Docs interativas</strong>
                  <p>Tokens clicáveis, cópia, preview de tema claro e escuro e exemplos de estados.</p>
                </div>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusSoon}>Em andamento</span>
                  <strong>Patterns de produto</strong>
                  <p>Page header, form layout, catálogo, aula, checkout e feedback de compra.</p>
                </div>
                <div className={styles.roadmapItem}>
                  <span className={styles.statusNext}>Próximo</span>
                  <strong>Auditar o app real</strong>
                  <p>Auth, checkout, aluno e admin: trocar valores fixos por tokens e remover CSS legado.</p>
                </div>
              </div>
            </div>
          </section>

          <footer className={styles.footer}>
            <span>Futuro Servidor · Design System v2.0</span>
            <span>Feito para quem vai servir.</span>
          </footer>
        </main>
      </div>
    </div>
  )
}
