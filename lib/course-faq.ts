import type { CatalogExam } from '@/lib/catalog-types'

export type CourseFaqItem = {
  question: string
  answer: string
}

export function getCourseFaq(exam: CatalogExam): CourseFaqItem[] {
  const accessMonths = Math.max(1, Math.round(exam.accessDays / 30))
  const materialPhrase = exam.pdfs > 0 ? `, com ${exam.pdfs} PDFs` : ''

  return [
    {
      question: `O acesso ao preparatório de ${exam.title} é imediato?`,
      answer:
        'Sim. Assim que o pagamento é confirmado, o acesso ao pacote é liberado na sua área do aluno.',
    },
    {
      question: 'Por quanto tempo eu tenho acesso?',
      answer: `Você tem ${accessMonths} meses de acesso a partir da liberação da compra, incluindo as atualizações do edital.`,
    },
    {
      question: 'O conteúdo cobre as disciplinas do edital?',
      answer: `A trilha reúne ${exam.subjects.length} disciplinas e ${exam.hours} horas de vídeo${materialPhrase} para revisar o conteúdo.`,
    },
    {
      question: 'As atualizações do edital estão inclusas?',
      answer:
        'Sim. O preparatório acompanha o edital e as atualizações de conteúdo ficam disponíveis na sua área do aluno sem custo adicional.',
    },
    {
      question: 'Consigo estudar pelo celular?',
      answer:
        'Sim. A área do aluno e o player são responsivos, então você pode assistir às aulas e acompanhar o progresso pelo celular, tablet ou computador.',
    },
    {
      question: 'E se eu não gostar do preparatório?',
      answer:
        'Você tem 7 dias de garantia. Se o preparatório não fizer sentido para a sua preparação, é só falar com o suporte dentro desse prazo.',
    },
  ]
}
