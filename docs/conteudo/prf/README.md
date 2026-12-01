# PRF — plano de produção do núcleo de 160h

Planilhas de produção do **núcleo policial/judicial de 160h** para PRF, com uma aba/arquivo por disciplina e o resumo do pacote completo de 280h (núcleo + vertical de 120h).

**Base:** prova PRF 2021 (Cebraspe, 120 itens, 14 disciplinas + discursiva). O próximo edital pode mudar disciplinas e pesos; confirme antes de gravar.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `prf-core-160h.xlsx` | Workbook com 24 abas: resumo, 10 disciplinas, 10 planos detalhados, vertical, lotes e instruções |
| `00-resumo.csv` | Visão geral: horas, aulas, módulos, itens e prioridade |
| `01-lingua-portuguesa.csv` … `10-direitos-humanos.csv` | Uma planilha por disciplina, com módulos e aulas |
| `lingua-portuguesa-30h.md` + `01-lingua-portuguesa-detalhado.csv` | 90 aulas de Português com subtópicos |
| `raciocinio-logico-matematico-20h.md` + `02-raciocinio-logico-matematico-detalhado.csv` | 60 aulas de RLM com subtópicos |
| `informatica-15h.md` + `03-informatica-detalhado.csv` | 45 aulas de Informática com subtópicos |
| `etica-e-cidadania-10h.md` + `04-etica-e-cidadania-detalhado.csv` | 30 aulas de Ética com subtópicos |
| `direito-constitucional-20h.md` + `05-direito-constitucional-detalhado.csv` | 60 aulas de Constitucional com subtópicos |
| `direito-administrativo-20h.md` + `06-direito-administrativo-detalhado.csv` | 60 aulas de Administrativo com subtópicos |
| `direito-penal-15h.md` + `07-direito-penal-detalhado.csv` | 45 aulas de Penal com subtópicos |
| `direito-processual-penal-15h.md` + `08-direito-processual-penal-detalhado.csv` | 45 aulas de Processual Penal com subtópicos |
| `legislacao-especial-10h.md` + `09-legislacao-especial-detalhado.csv` | 30 aulas de Legislação Especial com subtópicos |
| `direitos-humanos-5h.md` + `10-direitos-humanos-detalhado.csv` | 15 aulas de Direitos Humanos com subtópicos |
| `11-vertical-prf.csv` | Alocação das 120h específicas da PRF |
| `12-lotes.csv` | Ordem de produção em 4 lotes |

Os CSVs usam separador `;` e UTF-8 com BOM, para abrir direto no Excel em português. No CSV, `Horas` vai arredondada para 4 casas; os totais ficam no resumo.

## Totais

| Bloco | Horas | Aulas (20 min) | Módulos | Itens PRF 2021 | % da prova |
|---|---:|---:|---:|---:|---:|
| Núcleo policial/judicial | 160h | 480 | 82 | 72 | 60% |
| Vertical PRF | 120h | 360 | 61 | 48 | 40% + discursiva |
| **Pacote PRF** | **280h** | **840** | **143** | **120** | **100% + discursiva** |

O núcleo cobre 72 dos 120 itens; o vertical cobre os 48 restantes (Trânsito, Física, Geopolítica e Língua Estrangeira) + a prova discursiva. O núcleo sozinho **não** é um pacote PRF completo, porque não inclui Legislação de Trânsito — a maior disciplina (30 itens, 25%).

## Planos detalhados prontos

| Disciplina | Horas | Aulas | Teoria | Questões |
|---|---:|---:|---:|---:|
| Língua Portuguesa | 30h | 90 | 75 | 15 |
| Raciocínio Lógico-Matemático | 20h | 60 | 50 | 10 |
| Informática | 15h | 45 | 37 | 8 |
| Ética e Cidadania | 10h | 30 | 25 | 5 |
| Direito Constitucional | 20h | 60 | 50 | 10 |
| Direito Administrativo | 20h | 60 | 50 | 10 |
| Direito Penal | 15h | 45 | 37 | 8 |
| Direito Processual Penal | 15h | 45 | 37 | 8 |
| Legislação Especial | 10h | 30 | 25 | 5 |
| Direitos Humanos | 5h | 15 | 12 | 3 |
| **Total** | **160h** | **480** | **398** | **82** |

Todos os 160h do núcleo estão detalhados. O vertical de 120h ainda está alocado por bloco; Trânsito, Física, Geopolítica, Língua Estrangeira e Redação serão detalhados na próxima etapa.

## Estrutura do workbook

- **00 Resumo** — visão geral, totais e leitura.
- **01 a 10** — uma aba por disciplina, com módulo, aula, título, tópico do edital, tipo, duração, prioridade, status e campos de produção.
- **01b a 10b** — as aulas com subtópicos de cada disciplina; os planos completos estão nos arquivos `.md` correspondentes. As abas são `01b Português`, `02b RLM`, `03b Informática`, `04b Ética`, `05b Constitucional`, `06b Administrativo`, `07b Penal`, `08b Processual Penal`, `09b Legislação Especial` e `10b Direitos Humanos`.
- **11 Vertical PRF** — alocação das 120h específicas (Trânsito 40h, Física 15h, Geopolítica 10h, Língua 5h, Redação 10h, aprofundamento 20h, revisão 20h).
- **12 Lotes** — sequência sugerida de produção:
  1. Trânsito + Português (70h; 40% da prova).
  2. Bloco jurídico do núcleo (85h; 29%).
  3. RLM + Informática + Ética (45h; 16%).
  4. Física + Geopolítica + Língua + Redação + aprofundamento + revisão (80h; 15% + discursiva).
- **13 Instruções** — como usar, status e premissas.

## Como usar

1. Abra `prf-core-160h.xlsx` e comece pelo **00 Resumo**.
2. Em cada aba de disciplina, filtre por `Status` e `Prioridade`.
3. Preencha `Responsável`, `Data prevista` e `Publicado em` conforme a produção avança.
4. Use `stream_uid` depois do upload no Cloudflare Stream.
5. Aulas têm 20 min. Cada módulo tem 6 aulas (5 de teoria + 1 de questões) ou 3 aulas (2 de teoria + 1 de questões, nos módulos de fechamento).
6. Status: `Não iniciado` → `Roteirizado` → `Gravado` → `Editado` → `Legendado` → `Publicado`.
7. Prioridade: `1` alta, `2` média, `3` baixa.

## Premissas

- Aulas de **20 minutos**, 6 aulas por módulo (ou 3 no fechamento).
- O núcleo é **policial/judicial**, não o núcleo universal de 115h. Ele reusa em PRF, PF, PM/PC, TRF/TJ e parcialmente INSS; para BB/Caixa/Correios, só ~75h aproveitam.
- O vertical está alocado por bloco; **Trânsito, Física, Geopolítica, Língua Estrangeira e Redação ainda não têm módulos/aulas detalhados**. A próxima planilha detalha o vertical.
- O pacote de 280h é o produto PRF completo. O lançamento recomendado é **núcleo + Trânsito = 200h (85% dos itens)**, com o restante entrando depois.

## Próximos passos

1. Confirmar o edital novo da PRF e ajustar pesos/disciplinas.
2. Detalhar o vertical (começando por Legislação de Trânsito); o núcleo de 160h já está detalhado.
3. Validar a duração real das aulas e o calendário de gravação.
4. Gerar o manifesto de upload (CSV/JSON) com código, título, duração e `stream_uid`.
5. Se o plano for multi-concurso, migrar para catálogo compartilhado (`catalog_courses` + `product_courses`) antes de produzir o núcleo para PF/PM.
