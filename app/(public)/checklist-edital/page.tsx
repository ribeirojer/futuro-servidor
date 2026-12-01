import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Clock3 } from 'lucide-react'
import { PageHeader } from '@/components/patterns/page-header'
import styles from './checklist.module.css'

export const metadata: Metadata = {
  title: 'Checklist do edital',
  description:
    'Dez verificações para transformar o edital do concurso em um plano de estudo claro, do primeiro requisito à reta final.',
  alternates: { canonical: '/checklist-edital' },
}

const items = [
  {
    title: 'Leia o edital e os retificados',
    text: 'Antes de montar o plano, confirme se existe retificação. Ela pode mudar datas, conteúdos e regras de prova.',
  },
  {
    title: 'Confirme cargo, requisitos e etapas',
    text: 'Verifique escolaridade, idade, formação e todas as fases: objetiva, discursiva, prática, títulos ou investigação social.',
  },
  {
    title: 'Marque todas as datas',
    text: 'Inscrição, pagamento da taxa, pedido de isenção, prova, resultado e recursos. Coloque tudo no mesmo calendário.',
  },
  {
    title: 'Liste disciplinas e pesos',
    text: 'Anote o número de questões e o peso de cada disciplina. O esforço deve seguir o que a banca realmente cobra.',
  },
  {
    title: 'Entenda o estilo da banca',
    text: 'Procure provas anteriores e identifique o padrão: enunciado longo, pegadinha, interpretação, cálculo ou decoreba.',
  },
  {
    title: 'Defina uma rotina realista',
    text: 'Escolha quantos dias e horas por semana você consegue sustentar. Um plano possível vence um plano ideal abandonado.',
  },
  {
    title: 'Separe as fontes',
    text: 'Para cada disciplina, defina a lei, o material-base e o caderno de questões. Evite abrir dez fontes para o mesmo assunto.',
  },
  {
    title: 'Programe revisões e questões',
    text: 'Estude, resolva questões e volte ao conteúdo em intervalos. A revisão precisa estar no calendário, não na intenção.',
  },
  {
    title: 'Acompanhe as atualizações',
    text: 'Salve a página do concurso e acompanhe o diário oficial. Mudança de edital não pode pegar seu plano desatualizado.',
  },
  {
    title: 'Planeje a reta final',
    text: 'Reserve as últimas semanas para revisão, simulados e leitura dos pontos mais frágeis. Não deixe conteúdo novo para a véspera.',
  },
]

export default async function ChecklistPage() {
  return (
    <div className={styles.page}>
      <main className={styles.content}>
        <PageHeader
          kicker="Material gratuito"
          title="Checklist do edital."
          description="Dez verificações para transformar o edital em um plano de estudo claro — do primeiro requisito à reta final."
          meta={
            <span className={styles.meta}>
              <Clock3 size={13} aria-hidden="true" /> 10 verificações · leitura de 5 minutos
            </span>
          }
        />

        <section className={styles.intro} aria-label="Como usar o checklist">
          <p>
            Use este checklist com o edital aberto ao lado. A ideia não é decorar o documento:
            é extrair dele as decisões que organizam a sua preparação.
          </p>
        </section>

        <ol className={styles.list}>
          {items.map((item, index) => (
            <li key={item.title} className={styles.item}>
              <span className={styles.number} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h2>{item.title}</h2>
                <p>{item.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <section className={styles.cta} aria-labelledby="checklist-cta-title">
          <div>
            <span className={styles.ctaKicker}>Próximo passo</span>
            <h2 id="checklist-cta-title">Quer o plano já organizado?</h2>
            <p>
              O preparatório reúne aulas, materiais e uma trilha por disciplina para você não
              perder tempo decidindo por onde começar.
            </p>
          </div>
          <Link href="/catalogo" className="ds-button ds-button--primary">
            Ver preparatórios <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </section>
      </main>
    </div>
  )
}
