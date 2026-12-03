import type { BlogCategory } from './blog-taxonomy'

export type BlogSection = {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
}

export type BlogSource = {
  label: string
  href: string
}

export type BlogPost = {
  slug: string
  title: string
  excerpt: string
  category: BlogCategory
  publishedAt: string
  readingMinutes: number
  author: string
  featured?: boolean
  coverLabel?: string
  relatedExamSlug?: string
  sections: BlogSection[]
  sources: BlogSource[]
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'see-sp-2026-2027-como-funciona-a-prova',
    title: 'SEE-SP 2026/2027: como funciona a prova e por onde começar',
    excerpt:
      'Objetiva, discursiva, prática e títulos: entenda o peso de cada etapa, as datas principais e uma ordem possível de estudo para o concurso da SEE-SP.',
    category: 'Concursos',
    publishedAt: '2026-11-29T12:00:00-03:00',
    readingMinutes: 6,
    author: 'Redação Futuro Servidor',
    featured: true,
    coverLabel: 'SEE-SP',
    relatedExamSlug: 'see-sp-pefm-completo',
    sections: [
      {
        id: 'quatro-etapas',
        title: 'Uma seleção em quatro etapas',
        paragraphs: [
          'O concurso da SEE-SP não se decide em uma única prova. A nota final combina quatro etapas, e cada uma exige um tipo diferente de preparação.',
        ],
        bullets: [
          'Prova objetiva: 30 questões, sendo 10 de gestão de sala de aula e 20 específicas, valendo 30 pontos.',
          'Prova discursiva: duas questões, com até 20 linhas cada, valendo 20 pontos.',
          'Prova prática: vídeo de 5 a 7 minutos com simulação de aula, valendo 30 pontos.',
          'Títulos e experiência: avaliação documental, valendo 20 pontos.',
        ],
      },
      {
        id: 'datas',
        title: 'As datas que organizam o estudo',
        paragraphs: [
          'O calendário importa tanto quanto o conteúdo. A inscrição vai até 15 de fevereiro de 2027, e o pagamento da taxa até 16 de fevereiro. O vídeo da prova prática é enviado antes das provas objetiva e discursiva.',
        ],
        bullets: [
          'Inscrições: 26/11/2026 a 15/02/2027.',
          'Pagamento da taxa: até 16/02/2027.',
          'Envio do vídeo da prática: 19/03/2027 a 02/04/2027.',
          'Provas objetiva e discursiva: 25/04/2027.',
          'Classificação final: 06/08/2027.',
        ],
      },
      {
        id: 'cortes',
        title: 'Os cortes eliminam antes da nota final',
        paragraphs: [
          'Não basta somar pontos. A prova discursiva só é corrigida para quem alcança pelo menos 15 pontos na objetiva. A prova prática só é corrigida para quem passa pela objetiva. Os cortes são 15 na objetiva, 10 na discursiva e 15 na prática.',
          'Na prática, isso significa que a objetiva é uma porta de entrada. A discursiva e a prática decidem a posição de quem atravessa essa porta.',
        ],
      },
      {
        id: 'peso',
        title: 'O peso da discursiva e da prática',
        paragraphs: [
          'Metade da nota final está fora da objetiva: 20 pontos na discursiva e 30 na prática. Um plano que estuda apenas conteúdo específico deixa de fora justamente as etapas que mais diferenciam os candidatos.',
          'A prática também tem uma particularidade de calendário: o vídeo é enviado antes da prova objetiva. Por isso, a simulação de aula precisa entrar cedo na rotina, não apenas no fim.',
        ],
      },
      {
        id: 'ordem',
        title: 'Uma ordem possível de estudo',
        paragraphs: [
          'O bloco de Gestão de Sala de Aula é comum a todos os candidatos e sustenta tanto a objetiva quanto a prática e a discursiva. Ele é um bom ponto de partida.',
        ],
        bullets: [
          'Comece por Gestão de Sala de Aula e pela leitura do edital.',
          'Avance para leitura, gêneros e produção textual.',
          'Depois, gramática e literatura, sem perder a revisão semanal.',
          'Treine a discursiva com tempo e rubrica.',
          'Grave simulações de aula e revise postura, áudio e clareza.',
        ],
      },
      {
        id: 'fonte',
        title: 'Confirme o edital antes de decidir',
        paragraphs: [
          'Este artigo organiza o que está no edital e na retificação de 25/11/2026, mas não substitui a leitura da fonte oficial. Datas, regras e critérios podem mudar. Confirme sempre na página da FGV antes de montar o cronograma definitivo.',
        ],
      },
    ],
    sources: [
      {
        label: 'FGV — Concursos SEE-SP',
        href: 'https://conhecimento.fgv.br/concursos/concursoseducsp27',
      },
    ],
  },
  {
    slug: 'prova-discursiva-como-transformar-o-comando-em-resposta',
    title: 'Prova discursiva: como transformar o comando em resposta',
    excerpt:
      'Uma rotina simples para ler o comando, montar a estrutura, escrever dentro do tempo e revisar a resposta com critérios objetivos.',
    category: 'Método',
    publishedAt: '2026-11-29T12:00:00-03:00',
    readingMinutes: 5,
    author: 'Redação Futuro Servidor',
    relatedExamSlug: 'see-sp-pefm-completo',
    sections: [
      {
        id: 'comando',
        title: 'Leia o comando mais de uma vez',
        paragraphs: [
          'A resposta começa antes da primeira frase. Leia o comando e marque o tema, o que precisa ser explicado, o limite de linhas e o tipo de fundamentação pedido. Em provas de educação, o comando costuma pedir aplicação didática, não apenas definição.',
        ],
      },
      {
        id: 'rubrica',
        title: 'A rubrica orienta o que não pode faltar',
        paragraphs: [
          'Na discursiva da SEE-SP, os critérios distribuem os pontos entre pertinência, conteúdo, metodologia e organização com norma. Antes de escrever, transforme esses critérios em perguntas: respondi ao tema? fundamentei? mostrei aplicação? organizei a resposta com clareza?',
        ],
        bullets: [
          'Pertinência ao tema e ao comando.',
          'Conteúdo específico e atualizado.',
          'Fundamentação metodológica e aplicação didática.',
          'Organização, coesão e norma culta.',
        ],
      },
      {
        id: 'plano',
        title: 'Planeje em poucos minutos',
        paragraphs: [
          'Não comece pelo texto final. Faça um esboço com tese, dois ou três argumentos e uma conclusão possível. Esse plano evita repetição, ajuda a controlar as 20 linhas e mantém o foco no comando.',
        ],
      },
      {
        id: 'tempo',
        title: 'Treine com tempo, não só com conteúdo',
        paragraphs: [
          'Ler sobre discursiva não treina a discursiva. Escreva respostas completas com cronômetro, em folha ou editor, e depois compare com a rubrica. O objetivo é reduzir o tempo de planejamento e aumentar a precisão da primeira versão.',
        ],
      },
      {
        id: 'reescrita',
        title: 'Reescreva a mesma resposta',
        paragraphs: [
          'A reescrita é onde o aprendizado acontece. Marque o que ficou genérico, o que não respondeu ao comando e o que poderia ser dito com menos palavras. Uma resposta reescrita vale mais do que três respostas novas lidas por cima.',
        ],
      },
    ],
    sources: [
      {
        label: 'FGV — Concursos SEE-SP',
        href: 'https://conhecimento.fgv.br/concursos/concursoseducsp27',
      },
    ],
  },
  {
    slug: 'rotina-de-estudo-que-cabe-na-semana',
    title: 'Como montar uma rotina de estudo que caiba na semana',
    excerpt:
      'Blocos curtos, revisão espaçada e prática de questões: um jeito de organizar a preparação sem depender de dias perfeitos.',
    category: 'Planejamento',
    publishedAt: '2026-11-29T12:00:00-03:00',
    readingMinutes: 4,
    author: 'Redação Futuro Servidor',
    sections: [
      {
        id: 'blocos',
        title: 'Comece pelo tempo que existe',
        paragraphs: [
          'Uma rotina boa não é a que parece ideal no papel. É a que sobrevive a uma semana real. Em vez de reservar quatro horas que você não tem, marque blocos curtos e repetíveis: 30 minutos antes do trabalho, 40 minutos no almoço, uma hora em dois dias da semana.',
        ],
      },
      {
        id: 'revisao',
        title: 'Separe um bloco para revisar',
        paragraphs: [
          'Estudar conteúdo novo todos os dias sem revisar é encher uma gaveta sem abrir depois. A revisão espaçada pode ocupar um bloco fixo por semana: releia os pontos principais, refaça questões erradas e explique o conceito em voz alta sem consultar.',
        ],
      },
      {
        id: 'questoes',
        title: 'Questões não são prova, são diagnóstico',
        paragraphs: [
          'Resolver questões serve para descobrir o que você não sabe explicar. Corrija com calma, registre o motivo do erro e volte ao ponto da teoria. Se o erro foi de leitura, treine leitura. Se foi de conteúdo, revise a regra e a exceção.',
        ],
      },
      {
        id: 'ajuste',
        title: 'Ajuste a rotina toda semana',
        paragraphs: [
          'No fim da semana, olhe para o que foi cumprido e para o que foi abandonado. Corte o excesso, proteja o essencial e mantenha um bloco livre para imprevistos. Constância não é fazer tudo; é voltar ao plano depois de um dia ruim.',
        ],
      },
    ],
    sources: [],
  },
  {
    slug: 'como-produzimos-aulas-com-ia',
    title: 'Como produzimos aulas com IA sem terceirizar a verdade',
    excerpt:
      'O roteiro nasce de uma fonte, passa por revisão e só então vira voz, slide e vídeo. Entenda o processo que estamos construindo.',
    category: 'Por dentro',
    publishedAt: '2026-11-29T12:00:00-03:00',
    readingMinutes: 4,
    author: 'Redação Futuro Servidor',
    sections: [
      {
        id: 'fonte',
        title: 'A fonte vem antes do modelo',
        paragraphs: [
          'A IA não escolhe o recorte do edital nem decide o que é verdade. A curadoria define a fonte, o tópico e a profundidade. O roteiro só pode afirmar o que está na fonte ou é consenso verificável. Quando falta base, entra uma pendência de revisão, não uma invenção.',
        ],
      },
      {
        id: 'roteiro',
        title: 'O roteiro é a unidade de produção',
        paragraphs: [
          'Cada aula é escrita em Markdown, dividida em cenas curtas com slide, narração, fonte e tipo. Isso permite corrigir um trecho sem regravar a aula inteira e manter rastreabilidade entre o que foi falado e a referência usada.',
        ],
      },
      {
        id: 'portoes',
        title: 'Portões humanos antes da publicação',
        paragraphs: [
          'O processo prevê revisão técnica do roteiro, revisão auditiva do áudio e QA do vídeo. Nenhuma aula é publicada apenas porque o arquivo foi gerado. O build não infere aprovação: o estado precisa estar explícito no roteiro e no manifesto.',
        ],
      },
      {
        id: 'voz',
        title: 'Voz e slide são consequências do roteiro',
        paragraphs: [
          'Depois da aprovação, o texto é normalizado para fala, o áudio é gerado por TTS e os slides são renderizados na identidade visual. O vídeo é montado, legendado e enviado ao Cloudflare Stream. A IA acelera a produção; a decisão editorial continua sendo humana.',
        ],
      },
      {
        id: 'construcao',
        title: 'O que ainda estamos construindo',
        paragraphs: [
          'O pipeline está em implementação. O piloto local serve para testar voz, slide e montagem, mas ainda não é a operação final. A página “Como produzimos” detalha o método e o que ainda precisa amadurecer antes de escalar.',
        ],
      },
    ],
    sources: [
      {
        label: 'Como produzimos o conteúdo',
        href: '/como-produzimos',
      },
    ],
  },
]

export function getBlogPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug) ?? null
}

export const featuredBlogPost = blogPosts.find((post) => post.featured) ?? blogPosts[0]
