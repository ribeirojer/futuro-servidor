export type BlogCategory = 'Concursos' | 'Método' | 'Planejamento' | 'Por dentro'

export const blogCategories = [
  { name: 'Concursos', description: 'Editais, provas e cargos' },
  { name: 'Método', description: 'Como estudar melhor' },
  { name: 'Planejamento', description: 'Rotina e organização' },
  { name: 'Por dentro', description: 'Produção e metodologia' },
] as const satisfies readonly { name: BlogCategory; description: string }[]
