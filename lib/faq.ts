export type FaqAction = {
  label: string
  href: string
}

export type FaqItem = {
  id: string
  question: string
  answer: string
  action?: FaqAction
}

export type FaqCategory = {
  id: string
  title: string
  description: string
  items: FaqItem[]
}

export const faqCategories: FaqCategory[] = [
  {
    id: 'compra-e-acesso',
    title: 'Compra e acesso',
    description: 'Do pagamento à liberação do preparatório.',
    items: [
      {
        id: 'duracao-acesso',
        question: 'Por quanto tempo tenho acesso?',
        answer:
          'Os preparatórios são vendidos com 12 meses de acesso, contados da confirmação do pagamento. O prazo exato aparece na página do preparatório e no seu pedido.',
      },
      {
        id: 'liberacao-acesso',
        question: 'Quando o acesso é liberado?',
        answer:
          'Assim que o pagamento é confirmado. No Pix, a confirmação pode levar alguns instantes; no cartão, depende da aprovação da operadora. Quando o acesso é liberado, ele aparece em Minha área e enviamos um e-mail de confirmação.',
        action: { label: 'Ir para Minha área', href: '/app' },
      },
      {
        id: 'conta-para-comprar',
        question: 'Preciso de conta para comprar?',
        answer:
          'Sim. A compra fica vinculada à sua conta para liberar o acesso e permitir que você retome o estudo em qualquer dispositivo. Você pode criar a conta antes de finalizar o checkout.',
        action: { label: 'Criar conta', href: '/criar-conta' },
      },
      {
        id: 'varios-preparatorios',
        question: 'Posso comprar mais de um preparatório?',
        answer:
          'Sim. Cada compra é vinculada ao seu login e todos os pacotes ativos aparecem em Meus pacotes, na área do aluno.',
        action: { label: 'Ver Meus pacotes', href: '/app/meus-pacotes' },
      },
      {
        id: 'acesso-individual',
        question: 'O acesso pode ser compartilhado?',
        answer:
          'Não. A conta e o acesso são individuais, e o compartilhamento de credenciais é proibido pelos Termos de Uso. Se precisar estudar em mais de um dispositivo, entre com a mesma conta.',
        action: { label: 'Ler os Termos de Uso', href: '/termos' },
      },
    ],
  },
  {
    id: 'cursos-e-aulas',
    title: 'Cursos e aulas',
    description: 'Player, materiais, progresso e atualizações.',
    items: [
      {
        id: 'primeira-aula',
        question: 'Como começo a estudar?',
        answer:
          'Abra Minha área, escolha o preparatório em Meus pacotes e entre na primeira aula. Se já tiver começado, o dashboard reúne seus preparatórios para continuar de onde parou.',
        action: { label: 'Ir para Minha área', href: '/app' },
      },
      {
        id: 'materiais',
        question: 'Onde encontro PDFs e materiais?',
        answer:
          'Os materiais ficam na própria aula, abaixo do player. Quando o arquivo está disponível para download, o link aparece nessa seção.',
      },
      {
        id: 'progresso',
        question: 'Meu progresso fica salvo?',
        answer:
          'Sim. O progresso das aulas fica vinculado à sua conta e aparece no dashboard e na página do curso. Ao voltar, você pode continuar de onde parou.',
      },
      {
        id: 'celular',
        question: 'Consigo assistir pelo celular?',
        answer:
          'Sim. A área do aluno e o player funcionam no navegador do celular, tablet e computador. Você só precisa de conexão com a internet.',
      },
      {
        id: 'aula-nao-carrega',
        question: 'O que fazer se uma aula não carregar?',
        answer:
          'Atualize a página e tente novamente. Se o problema continuar, teste outro navegador ou outra conexão e desative extensões que possam bloquear o player. Persistindo, fale com o suporte e informe o curso, a aula e o que aparece na tela.',
        action: { label: 'Falar com o suporte', href: '/contato' },
      },
      {
        id: 'atualizacoes',
        question: 'As atualizações do edital estão incluídas?',
        answer:
          'Sim. Quando o preparatório recebe atualizações, elas ficam disponíveis na sua área do aluno sem custo adicional durante o período de acesso.',
      },
    ],
  },
  {
    id: 'pagamento-e-garantia',
    title: 'Pagamento e garantia',
    description: 'Pix, cartão, cupons e reembolso.',
    items: [
      {
        id: 'formas-pagamento',
        question: 'Quais formas de pagamento posso usar?',
        answer:
          'Pix e cartão de crédito, processados pelo Mercado Pago. O parcelamento disponível e o valor de cada parcela aparecem no checkout antes de confirmar.',
      },
      {
        id: 'pix-desconto',
        question: 'O Pix tem desconto?',
        answer:
          'Quando o preparatório tem preço promocional no Pix, o desconto é aplicado automaticamente ao escolher essa forma de pagamento. O valor final aparece no resumo do checkout.',
      },
      {
        id: 'cupom',
        question: 'Como uso um cupom?',
        answer:
          'Digite o código no campo Cupom, no checkout, antes de finalizar. O desconto é validado no servidor e aparece no resumo. Cupons podem ter prazo, limite de usos ou valor mínimo.',
      },
      {
        id: 'garantia-7-dias',
        question: 'Como funciona a garantia de 7 dias?',
        answer:
          'Você pode solicitar o reembolso em até 7 dias, contados da compra, conforme o Código de Defesa do Consumidor. Envie a solicitação pelo canal de contato; o estorno é feito pelo mesmo meio de pagamento, e o prazo bancário pode variar.',
        action: { label: 'Solicitar pelo contato', href: '/contato' },
      },
      {
        id: 'pagamento-sem-acesso',
        question: 'Paguei, mas o acesso não apareceu. O que faço?',
        answer:
          'A confirmação pode levar alguns minutos, especialmente no Pix. Atualize a página de Minha área e verifique se o e-mail de compra chegou. Se o pagamento constar como aprovado e o acesso continuar ausente, fale com o suporte informando o e-mail da conta e o identificador do pedido.',
        action: { label: 'Falar com o suporte', href: '/contato' },
      },
      {
        id: 'reembolso-depois',
        question: 'Posso pedir reembolso depois dos 7 dias?',
        answer:
          'Fora do prazo de arrependimento, a solicitação é analisada conforme os Termos de Uso e a legislação aplicável. Fale com o suporte para entender o seu caso.',
        action: { label: 'Ler os Termos de Uso', href: '/termos' },
      },
    ],
  },
  {
    id: 'conta-e-privacidade',
    title: 'Conta e privacidade',
    description: 'Senha, dados pessoais e direitos previstos na LGPD.',
    items: [
      {
        id: 'recuperar-senha',
        question: 'Esqueci minha senha. Como recupero o acesso?',
        answer:
          'Na tela de login, escolha “Esqueci minha senha” e informe o e-mail da conta. Enviaremos um link para criar uma nova senha. Se o link expirar, solicite outro.',
        action: { label: 'Recuperar senha', href: '/recuperar-senha' },
      },
      {
        id: 'alterar-dados',
        question: 'Como altero meu nome ou e-mail?',
        answer:
          'Hoje, alterações de nome ou e-mail são feitas pelo suporte para manter a conta e os pedidos consistentes. Envie a solicitação pelo formulário de contato com o e-mail atual da conta.',
        action: { label: 'Falar com o suporte', href: '/contato' },
      },
      {
        id: 'excluir-conta',
        question: 'Como excluo minha conta?',
        answer:
          'Envie a solicitação pelo contato ou para o e-mail de privacidade. Vamos confirmar sua identidade e orientar sobre dados que precisam ser mantidos por obrigação legal, como registros financeiros.',
        action: { label: 'Solicitar exclusão', href: '/contato' },
      },
      {
        id: 'compartilhar-conta',
        question: 'Posso usar a mesma conta em vários dispositivos?',
        answer:
          'Sim, você pode entrar com a mesma conta no celular, tablet e computador. O que não pode é compartilhar o login com outra pessoa; o acesso é individual.',
        action: { label: 'Ler os Termos de Uso', href: '/termos' },
      },
      {
        id: 'lgpd',
        question: 'Como faço uma solicitação de LGPD?',
        answer:
          'Você pode pedir confirmação de tratamento, acesso, correção, portabilidade ou eliminação de dados, entre outros direitos. Use o formulário de contato com o assunto “Privacidade e LGPD” ou o e-mail de privacidade.',
        action: { label: 'Abrir o contato', href: '/contato' },
      },
      {
        id: 'privacidade-dados',
        question: 'Onde vejo como meus dados são usados?',
        answer:
          'A Política de Privacidade descreve quais dados coletamos, as finalidades, os operadores e os seus direitos. Ela é atualizada quando o tratamento muda.',
        action: { label: 'Ler a Política de Privacidade', href: '/privacidade' },
      },
    ],
  },
  {
    id: 'suporte',
    title: 'Suporte',
    description: 'Canais, informações úteis e acompanhamento.',
    items: [
      {
        id: 'falar-suporte',
        question: 'Como falo com o suporte?',
        answer:
          'Use o formulário em Contato ou escreva para o e-mail de suporte. O atendimento é feito por e-mail, em português, e não temos chat ou telefone em tempo real.',
        action: { label: 'Abrir o contato', href: '/contato' },
      },
      {
        id: 'o-que-informar',
        question: 'O que devo informar ao pedir ajuda?',
        answer:
          'Informe o e-mail da conta, o preparatório ou aula envolvidos e o que aconteceu. Se houver pedido, inclua o identificador. Um print da tela ajuda, mas nunca envie senha, código de cartão ou dados sensíveis.',
      },
      {
        id: 'acompanhar-pedido',
        question: 'Onde acompanho meu pedido?',
        answer:
          'A página do pedido é aberta logo após o checkout e mostra o status do pagamento e do acesso. Se precisar reencontrá-la depois, fale com o suporte informando o e-mail usado na compra.',
        action: { label: 'Falar com o suporte', href: '/contato' },
      },
      {
        id: 'prazo-resposta',
        question: 'Qual é o prazo de resposta?',
        answer:
          'Respondemos pelo e-mail informado, na ordem de chegada. Para agilizar, envie todas as informações relevantes na primeira mensagem e evite abrir vários chamados sobre o mesmo assunto.',
      },
      {
        id: 'erro-conteudo',
        question: 'Encontrei um erro em uma aula ou material.',
        answer:
          'Envie o curso, a aula e, se possível, o minuto do vídeo ou o trecho do material. Vamos verificar e corrigir. Se o arquivo estiver indisponível, avise também.',
        action: { label: 'Falar com o suporte', href: '/contato' },
      },
    ],
  },
]

export const allFaqItems = faqCategories.flatMap((category) => category.items)

const faqById = new Map(allFaqItems.map((item) => [item.id, item]))

export const highlightedFaqItems = [
  'duracao-acesso',
  'liberacao-acesso',
  'formas-pagamento',
  'garantia-7-dias',
  'recuperar-senha',
  'aula-nao-carrega',
]
  .map((id) => faqById.get(id))
  .filter((item): item is FaqItem => Boolean(item))
