import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import styles from './design-system.module.css'

export const metadata: Metadata = {
  title: 'Design System',
  description: 'Tokens, componentes e padrões visuais do Futuro Servidor.',
  robots: { index: false, follow: false },
}

const brandColors = [
  { name: 'Navy 950', token: '--fs-navy-950', hex: '#080E18', note: 'Fundo profundo' },
  { name: 'Navy 850', token: '--fs-navy-850', hex: '#0F172A', note: 'Fundo do app' },
  { name: 'Navy 750', token: '--fs-navy-750', hex: '#141F32', note: 'Cards' },
  { name: 'Navy 650', token: '--fs-navy-650', hex: '#1A2A42', note: 'Superfície elevada' },
  { name: 'Blue 500', token: '--fs-blue-500', hex: '#3B82F6', note: 'Links e foco' },
  { name: 'Blue 600', token: '--fs-blue-600', hex: '#2563EB', note: 'Ação secundária' },
  { name: 'Orange 500', token: '--fs-orange-500', hex: '#F97316', note: 'Ação e atenção' },
  { name: 'Orange 400', token: '--fs-orange-400', hex: '#FB923C', note: 'Hover e foco' },
  { name: 'Paper 200', token: '--fs-paper-200', hex: '#F5F7FB', note: 'Modo leitura' },
  { name: 'Slate 900', token: '--fs-slate-900', hex: '#0F172A', note: 'Texto no claro' },
]

const semanticColors = [
  { name: 'Background', token: '--ds-bg', note: 'Fundo do produto' },
  { name: 'Background subtle', token: '--ds-bg-subtle', note: 'Áreas de contraste' },
  { name: 'Surface', token: '--ds-surface', note: 'Cards e sidebar' },
  { name: 'Surface raised', token: '--ds-surface-raised', note: 'Modais e hover' },
  { name: 'Border', token: '--ds-border', note: 'Divisores e contornos' },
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
  { name: 'H1', token: '--ds-text-4xl', className: 'ds-h1', sample: 'A aprovação é o começo.' },
  { name: 'H2', token: '--ds-text-3xl', className: 'ds-h2', sample: 'Um plano para cada cadeira.' },
  { name: 'H3', token: '--ds-text-2xl', className: 'ds-h3', sample: 'Tribunal de Justiça — SP' },
  { name: 'Body', token: '--ds-text-base', className: 'ds-body', sample: 'Prepare-se com método, conteúdo sério e direção.' },
  { name: 'Caption', token: '--ds-text-xs', className: 'ds-caption', sample: 'Atualizado em 29/11/2026' },
]

const spacing = [4, 8, 12, 16, 24, 32, 48, 64]
const radii = [
  { name: 'xs', token: '--ds-radius-xs', value: '4px' },
  { name: 'sm', token: '--ds-radius-sm', value: '6px' },
  { name: 'md', token: '--ds-radius-md', value: '8px' },
  { name: 'lg', token: '--ds-radius-lg', value: '12px' },
  { name: 'xl', token: '--ds-radius-xl', value: '18px' },
  { name: '2xl', token: '--ds-radius-2xl', value: '24px' },
  { name: 'pill', token: '--ds-radius-pill', value: '999px' },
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
    text: 'Lexend na interface, Georgia nas citações. Menos “plataforma”, mais escola séria que respeita o tempo de quem estuda.',
  },
  {
    title: 'Acessível por padrão',
    text: 'Texto legível, foco visível, alvos de toque confortáveis e movimento respeitando prefers-reduced-motion.',
  },
]

const a11y = [
  'Contraste mínimo AA para texto, ícones e controles.',
  'Foco visível de 2 px com offset de 3 px em todos os controles.',
  'Ações primárias com pelo menos 44 px de altura.',
  'Nunca usar laranja com texto branco em textos pequenos.',
  'Erro sempre com texto e ícone, nunca só com cor.',
  'Respeitar prefers-reduced-motion nas animações.',
]

export default function DesignSystemPage() {
  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div>
            <Link href="/" className={styles.brand} aria-label="Futuro Servidor — início">
              <Image src="/brand/logo-dark.svg" alt="Futuro Servidor" width={220} height={62} />
            </Link>
            <p className={styles.brandMeta}>Design System · v1.0</p>
          </div>

          <nav className={styles.nav} aria-label="Seções do design system">
            <a href="#principios">Princípios</a>
            <a href="#cores">Cores</a>
            <a href="#tipografia">Tipografia</a>
            <a href="#espaco">Espaço</a>
            <a href="#raio-sombra">Raio e sombra</a>
            <a href="#componentes">Componentes</a>
            <a href="#padroes">Padrões</a>
            <a href="#acessibilidade">Acessibilidade</a>
            <a href="#implementacao">Implementação</a>
          </nav>

          <div className={styles.sidebarFooter}>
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
              Uma linguagem visual para o Futuro Servidor: escura quando o aluno precisa focar,
              clara quando precisa ler, e sempre com o ponto laranja no lugar certo.
            </p>
            <div className={styles.metaRow}>
              <span className="ds-badge ds-badge--accent">Dark-first</span>
              <span className="ds-badge ds-badge--neutral">Lexend + Georgia</span>
              <span className="ds-badge ds-badge--neutral">Acessível</span>
              <span className="ds-badge ds-badge--neutral">CSS tokens</span>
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
                    <code>{color.token}</code>
                    <span>{color.hex} · {color.note}</span>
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
                    <code>{color.token}</code>
                  </div>
                  <span className={styles.semanticNote}>{color.note}</span>
                </div>
              ))}
            </div>

            <div className={styles.themeCompare}>
              <div className={styles.themePanel}>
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
                Lexend carrega a interface com clareza e energia. Georgia entra só em citações e
                trechos editoriais, para dar peso e humanidade.
              </p>
            </div>

            <div className={styles.typeFamilies}>
              <div className={styles.typeFamily}>
                <span className="ds-caption">Interface · Lexend</span>
                <p className={styles.typeFamilySample}>Sua cadeira está esperando.</p>
              </div>
              <div className={styles.typeFamily}>
                <span className="ds-caption">Editorial · Georgia</span>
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
                    <code>{item.token}</code>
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
                <div key={value} className={styles.spacingRow}>
                  <span className={styles.spacingLabel}>{value}px</span>
                  <span
                    className={styles.spacingBar}
                    style={{ width: `${(value / 64) * 100}%` }}
                  />
                  <code>--ds-space-{value === 4 ? '1' : value === 8 ? '2' : value === 12 ? '3' : value === 16 ? '4' : value === 24 ? '6' : value === 32 ? '8' : value === 48 ? '12' : '16'}</code>
                </div>
              ))}
            </div>
          </section>

          <section id="raio-sombra" className={styles.section}>
            <div className={styles.sectionHead}>
              <span className="ds-kicker">Raio e sombra</span>
              <h2 className="ds-h2">Formas com hierarquia.</h2>
              <p className="ds-body">
                Quanto mais alto o elemento, mais arredondado e mais profundo. Controles usam
                raios curtos; cards e superfícies usam raios médios; o herói pode ir até 24 px.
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
                  <code>{radius.token}</code>
                  <span>{radius.value}</span>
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
                  <code>{shadow.token}</code>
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
            </div>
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
                  <span>420h · 186 PDFs · 12 simulados</span>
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
            <div className={styles.a11yGrid}>
              {a11y.map((item) => (
                <div key={item} className={styles.a11yItem}>
                  <Check size={15} aria-hidden="true" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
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
                <code>globals.css</code>. O protótipo antigo é conectado por um bridge de
                variáveis; a migração pode ser incremental.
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
                <span>Primitivas, semânticas, tipografia, espaço, raio, sombra e motion.</span>
              </div>
              <div className={styles.implementationItem}>
                <strong>Componentes</strong>
                <code>.ds-button · .ds-badge · .ds-input · .ds-card · .ds-accordion</code>
                <span>Classes globais com contrato visual e foco acessível.</span>
              </div>
              <div className={styles.implementationItem}>
                <strong>Documentação</strong>
                <code>docs/design-system.md</code>
                <span>Tabela completa de tokens, regras e plano de migração.</span>
              </div>
            </div>
          </section>

          <footer className={styles.footer}>
            <span>Futuro Servidor · Design System v1.0</span>
            <span>Feito para quem vai servir.</span>
          </footer>
        </main>
      </div>
    </div>
  )
}
