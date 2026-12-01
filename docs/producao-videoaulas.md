# Produção de videoaulas com IA — plano consolidado

> **Status:** consolidação da conversa com o Gemini em 29/11/2026 + protótipo local + piloto de Crase aprovado em 29/11/2026. O pipeline de produção ainda está em evolução.
> **Objetivo:** transformar a conversa em um plano executável para produzir videoaulas do Futuro Servidor com roteiro assistido por IA, voz TTS e slides sincronizados.
> **Relacionados:** [`plano-mvp.md`](plano-mvp.md) · [`marca.md`](marca.md) · [`design-system.md`](design-system.md) · [`patterns.md`](patterns.md)

---

## 1. Tese

A proposta é tratar cada videoaula como código: o roteiro em Markdown é a fonte única da verdade; cada cena é uma unidade independente de roteiro, áudio, slide e clipe; um hash por cena decide o que precisa ser regenerado.

O ganho não é apenas velocidade de produção. É custo de manutenção: quando uma lei muda, corrige-se o trecho e re-renderizam-se apenas as cenas afetadas, sem regravar a aula inteira.

A IA acelera o rascunho e a narração. Ela não substitui a curadoria da fonte nem a revisão técnica. Em concurso, um erro de prazo, competência ou exceção custa mais caro do que um slide sem animação.

> **Em uma frase:** Markdown é a fonte da verdade; cada cena é uma unidade independente; o hash decide o que regenerar; o humano aprova o que é verdadeiro e o que soa bem.

**O que o pipeline otimiza**

- Tempo entre “tópico definido” e “aula publicada”.
- Custo de correção de um trecho isolado.
- Consistência visual e de voz entre aulas.
- Rastreabilidade: cada fala tem fonte, versão e histórico.

**O que o pipeline não resolve**

- Curadoria do edital e do material-fonte.
- Revisão jurídica, normativa e didática.
- Decisão sobre o que é relevante para a banca.
- Naturalidade humana em conteúdos de maior profundidade.

**Reuso:** como o áudio é gerado por cena, o mesmo arquivo pode alimentar revisões em áudio, flashcards e resumos, não só a videoaula. O contrato de cena é o ativo reutilizável.

**Recomendação:** começar com uma aula piloto de 8–10 minutos, uma voz, slides estáticos na identidade do Futuro Servidor e dois portões humanos (roteiro e áudio). Medir tempo, custo e retrabalho antes de escalar.

---

## 2. Produto: hierarquia e formato

### 2.1 Três níveis, para eliminar a ambiguidade dos rascunhos

Os chats misturavam “bloco de 4–6 minutos” com “bloco de 60–110 palavras”. São níveis diferentes. A hierarquia proposta é:

| Nível | Duração | Papel | Unidade de produção |
|---|---:|---|---|
| **Aula** | 20–40 min | um tópico do edital | pasta |
| **Módulo** | 4–6 min | recorte conceitual | sequência de cenas |
| **Cena** | 25–45 s | uma ideia + um slide | TTS, cache e render |

Uma aula de 30 minutos tem 6–8 módulos e 40–60 cenas. Uma hora de fala consome aproximadamente 45–55 mil caracteres e 80–130 cenas. Um curso de 40 horas chega a milhares de cenas: por isso o gargalo real não é gerar áudio, é revisar.

### 2.2 Anatomia de um módulo

1. **Gancho** — 15–20 s: por que o tema cai e qual erro derruba o candidato.
2. **Regra geral** — 60–90 s: conceito claro, sem enrolação.
3. **Exceção** — 45–60 s: onde a banca costuma cobrar.
4. **Pegadinha** — 45–60 s: troca de termo, inversão de conceito ou falso absoluto.
5. **Síntese** — 30 s: regra central + principal exceção.

Total: 4–5 minutos. Cada passo pode ocupar mais de uma cena; o importante é não misturar duas ideias na mesma cena.

### 2.3 O que é uma boa cena

- Uma única ideia central.
- 60–110 palavras de narração.
- 3–4 bullets no slide, nenhum com mais de 12 palavras.
- Uma transição verbal no fim (“Agora, veja a exceção.”).
- Fonte registrada em metadado, mesmo que a narração não cite o artigo.
- Nenhuma sigla, número ou referência legal que o TTS não consiga pronunciar.

### 2.4 Entregáveis de uma aula

| Artefato | Uso |
|---|---|
| `aula.mp4` | publicação no Cloudflare Stream |
| `legenda.vtt` | acessibilidade e SEO |
| `capa.png` | thumbnail do curso/aula |
| `roteiro.md` | fonte da verdade e revisão futura |
| `manifest.json` | duração, cenas, voz, hashes e custo estimado |
| `qa.json` | resultado dos checks automáticos |

---

## 3. Arquitetura do pipeline

### 3.1 Fluxo

```text
Fonte (edital, lei, material revisado)
   │ curadoria humana
   ▼
Roteiro Markdown (frontmatter + cenas)
   │ LLM com grounding + revisão humana
   ▼
Roteiro aprovado (status)
   │ normalização fonética + SSML
   ▼
Áudio por cena (WAV 48 kHz mono)
   │ Playwright                    │ ffprobe
   ▼                               ▼
Slide PNG 1920×1080            duração exata
   │                               │
   └──────────── FFmpeg ───────────┘
                  ▼
         Clipe por cena (MP4)
                  │ concat
                  ▼
      Aula MP4 + VTT + capa + QA
                  │ upload
                  ▼
      Cloudflare Stream → lessons.stream_uid
```

### 3.2 Camadas independentes

| Camada | Artefato | Muda quando |
|---|---|---|
| Pedagógica | roteiro, fonte, objetivos | edital, lei ou estratégia didática muda |
| Fala | texto normalizado, SSML | roteiro, voz ou léxico muda |
| Visual | slide PNG | título, bullets, template ou marca muda |
| Mídia | WAV, clipe MP4 | áudio, slide ou parâmetro de encode muda |
| Distribuição | MP4 final, VTT, capa | qualquer camada anterior muda |

Separar as camadas é o que permite regenerar só o áudio de uma cena sem re-renderizar o vídeo inteiro, ou trocar a paleta sem regravar a narração.

### 3.3 Estrutura de pastas sugerida

```text
aulas/
  direito-administrativo/
    01-atos-administrativos/
      roteiro.md
      meta.json
      fontes/
        lei-9784.md
      lexico.json
      build/                  # artefatos intermediários (gitignored)
        audio/
        slides/
        clips/
        cache.json
        qa.json
      dist/                   # entrega (gitignored)
        aula.mp4
        legenda.vtt
        capa.png
        manifest.json
```

O código do pipeline deve ficar separado do app Next.js, por exemplo em `video/`, com seu próprio `package.json`. Playwright, FFmpeg e dependências de render não devem entrar no bundle de produção do site.

### 3.4 Princípios

1. **Markdown é a fonte única da verdade.** Nada de roteiro dentro de banco ou de interface proprietária.
2. **Uma cena = um artefato.** Áudio, slide e clipe têm nomes e hashes próprios.
3. **Cache por conteúdo, não por data.** O hash decide; não o horário do build.
4. **Build determinístico.** O mesmo roteiro, a mesma voz e o mesmo template geram o mesmo resultado.
5. **Portões humanos explícitos.** O pipeline não publica sozinho.
6. **Artefatos pesados fora do Git.** Versiona-se o roteiro, o léxico e os metadados; não o MP4.

---

## 4. Contrato do roteiro

### 4.1 Frontmatter da aula

```yaml
---
aula: "Atos administrativos"
curso: "PRF"
disciplina: "Direito Administrativo"
banca: "Cebraspe"
topico_edital: "Atos administrativos: conceito, requisitos e atributos"
voz: "pt-BR-FranciscaNeural"
velocidade: "+0%"
status: "rascunho"        # rascunho | revisao | aprovado | renderizado | publicado
audio_status: "pendente"  # pendente | aprovado
revisado_por: ""
data_revisao: ""
---
```

### 4.2 Estrutura de uma cena

```markdown
## Cena 02 — O que é ato administrativo

<!-- tipo: conceito -->
<!-- fonte: [preencher com a fonte exata] -->

### Slide

- Declaração unilateral do Estado
- Regime jurídico de direito público
- **Atenção:** nem todo ato da Administração é ato administrativo

### Narração

O ato administrativo é uma declaração unilateral do Estado, ou de quem lhe faça as vezes, sob regime de direito público. Ele produz efeitos jurídicos imediatos e está sujeito ao controle da própria Administração e do Judiciário. Atenção: nem todo ato praticado dentro da Administração é ato administrativo. Atos privados e atos de gestão não se confundem com ele.
```

### 4.3 Regras de parsing

- Cada cena começa com `## Cena NN — Título`.
- O bloco `### Slide` contém apenas bullets Markdown.
- O bloco `### Narração` contém texto corrido, sem Markdown.
- Comentários HTML (`<!-- ... -->`) carregam metadados e não vão para o TTS.
- O bloco opcional `## Pendências de revisão` no fim do arquivo não é renderizado nem narrado.
- `[VERIFICAR FONTE]` na narração é um bloqueio de publicação, não um texto a ser falado.

### 4.4 Tipos de cena

| Tipo | Uso | Layout sugerido |
|---|---|---|
| `gancho` | abertura do módulo | frase de impacto + dado de prova |
| `conceito` | definição | título + 3 bullets |
| `regra-excecao` | contrastes | duas colunas |
| `lei-seca` | citação normativa | card branco + Newsreader |
| `pegadinha` | erro clássico da banca | afirmação errada + correção |
| `questao` | aplicação | enunciado curto + alternativas |
| `sintese` | fechamento | 3 pontos numerados |
| `transicao` | respiro entre módulos | frase única em fundo escuro |

O tipo é uma dica de layout; o conteúdo continua sendo a fonte da verdade.

### 4.5 Validações de roteiro

- Toda cena tem slide e narração.
- Narração entre 60 e 110 palavras.
- Slide com 1 a 4 bullets.
- Título com até 60 caracteres.
- Nenhum marcador Markdown (`#`, `*` ou `-` no início da linha) nem links dentro da narração.
- Nenhum placeholder não resolvido, exceto `[VERIFICAR FONTE]`.
- `[VERIFICAR FONTE]` impede publicação.
- Toda cena tem `fonte` ou uma justificativa no bloco de pendências.

---

## 5. Fluxo de produção e portões

| # | Etapa | Entrada | Saída | Automático | Portão humano |
|---:|---|---|---|---|---|
| 0 | Curadoria | edital, lei, material | `fontes/` | não | **sim** |
| 1 | Roteiro | fonte + prompt | `roteiro.md` (`rascunho`) | sim | — |
| 2 | Revisão técnica | roteiro | `aprovado` | não | **sim** |
| 3 | Normalização | narração | texto fonético | sim | — |
| 4 | TTS | texto + voz | WAV + duração | sim | — |
| 5 | Revisão auditiva | WAV | `audio_status: aprovado` | não | **sim** |
| 6 | Slides | metadados | PNG | sim | — |
| 7 | Montagem | PNG + WAV | MP4 | sim | — |
| 8 | QA | MP4, VTT | `qa.json` | sim | — |
| 9 | Publicação | bundle | Stream + banco | sim | **sim** (spot-check) |

### 5.1 Estados

```text
rascunho → revisao → aprovado → renderizado → publicado
                         │
                         └── audio_status: pendente → aprovado
```

- `--preview` permite gerar vídeo em qualquer estado, com marca d'água “PRÉVIA — NÃO PUBLICAR” e 720p.
- `--publish` exige `status: renderizado`, `audio_status: aprovado`, ausência de `[VERIFICAR FONTE]` e `qa.json` sem erros.
- O estado fica no frontmatter e no `cache.json`; o build não infere aprovação pela existência do arquivo.

### 5.2 Papéis

| Papel | Responsabilidade |
|---|---|
| Curador | escolher fonte, recorte e profundidade |
| Revisor técnico | conferir lei, conceito, exceção e estilo de banca |
| Revisor de áudio | ouvir pronúncia, ritmo e cortes |
| Produção | rodar build, conferir QA e publicar |

No piloto, uma pessoa pode acumular papéis, mas os portões devem ser momentos distintos. Aprovar roteiro e áudio na mesma passada aumenta o risco de erro normativo passar batido.

---

## 6. Escrita para TTS

### 6.1 Princípio

Escreve-se para o ouvido, não para os olhos. O modelo lê caracteres e usa pontuação como guia de respiração. Tudo o que é convenção visual — `§`, `º`, `%`, `R$`, `art.`, parênteses, bullets — precisa virar fala.

### 6.2 Conversões obrigatórias

| Escrito | Falado |
|---|---|
| `art. 5º, II` | `artigo quinto, inciso segundo` |
| `§ 2º` | `parágrafo segundo` |
| `CF/88` | `Constituição Federal de oitenta e oito` |
| `Lei 8.666/93` | `Lei oito mil seiscentos e sessenta e seis, de mil novecentos e noventa e três` |
| `R$ 1.500,00` | `mil e quinhentos reais` |
| `15% a.a.` | `quinze por cento ao ano` |
| `STF` | `Supremo Tribunal Federal` (primeira menção) / `S T F` (depois) |
| `ex.:` | `por exemplo` |
| `etc.` | `e assim por diante` |
| `nº` | `número` |
| `1º` | `primeiro` |
| `10/01/2026` | `dez de janeiro de dois mil e vinte e seis` |

### 6.3 Regras de estilo

- Frases de 12 a 20 palavras; uma ideia por frase.
- Ponto final onde você faria uma pausa real, mesmo que a gramática permitisse vírgula.
- Sem parênteses: transforme o aposto em nova frase.
- Sem Markdown, bullets, tabelas, emojis ou rubricas de teatro.
- Sem saudações longas; comece pelo tema.
- Evite `...` e travessões em excesso; use-os para destacar uma exceção.
- Não escreva a sigla compacta no meio da fala; use a forma falada (`S T F`) ou por extenso.
- Não use barras (`/`), `&`, `§`, `º`, `ª`, `%`; troque por palavras.
- Números de lei, artigo e data por extenso; valores monetários por extenso.
- Termos estrangeiros ou latinos: forma fonética na narração, grafia correta no slide.
- Se você tropeça ao ler em voz alta, o TTS também vai tropeçar.

### 6.4 Léxico de pronúncia

Manter um `lexico.json` por curso, aplicado apenas à narração, com correspondência da expressão mais longa para a mais curta:

```json
{
  "habeas corpus": "ábias córpus",
  "STF": "S T F",
  "STJ": "S T J",
  "arts.": "artigos",
  "art.": "artigo"
}
```

O léxico é revisado a cada lote. Uma palavra nova em uma aula pode afetar todas as aulas do curso; por isso ele é versionado junto com o roteiro.

### 6.5 Pausas

- Quebra de parágrafo: 400–600 ms.
- Antes de exceção ou pegadinha: 600–800 ms.
- Entre cenas: 300–500 ms de silêncio.
- Se o provedor aceitar SSML, usar `<break time="500ms"/>`; caso contrário, obter o efeito com pontuação e parágrafos.
- Não inserir pausas longas no meio de uma frase explicativa; isso quebra a sensação de fluidez.

---

## 7. Voz e provedor

### 7.1 Comparativo

Preços de referência dos chats; confirmar antes de contratar.

| Provedor | Modelos | Preço/1M chars | PT-BR | Controle de prosódia | Observação |
|---|---|---:|---|---|---|
| Azure AI Speech | Neural, Neural HD (Dragon HD), MAI-Voice-2 | US$ 15 / US$ 22 | muito bom e estável | SSML completo | 0,5M chars/mês grátis (conferir); Francisca/Antonio no standard, Thalita/Macerio no HD |
| Google Cloud TTS | Neural2, Chirp 3 HD | US$ 16 / US$ 30 | natural | SSML + estilo | Chirp 3 HD mais natural; menos controle fino |
| OpenAI | tts-1, tts-1-hd, gpt-4o-mini-tts | US$ 15 / US$ 30; mini por token | fluido, leve sotaque | prompt de estilo | bom para rascunho e vídeos curtos |
| ElevenLabs | Multilingual v2, v4 | US$ 40–90+ | máxima naturalidade | estabilidade e tags | caro para longa duração; ótimo para topo de funil |
| Speechify | Simba | US$ 6–10 | bom | básico | validar qualidade e termos |

> **Teste de protótipo:** o script [`video/test-google-tts.mjs`](../video/test-google-tts.mjs) usa `google-tts-api` para validar o formato áudio por cena + slide + FFmpeg. É útil para ouvir a voz e ver o visual, mas **não serve para produção**: endpoint não oficial, sem SSML, limite de ~200 caracteres por requisição, `eval` na resposta e `axios@0.21`. O código de idioma aceito é `pt`, não `pt-BR`. Detalhes em [`video/README.md`](../video/README.md). Isso não muda a recomendação de provedor; só antecipa o teste do pipeline.
>
> **Comparação de vozes:** como o Google Translate não atingiu o padrão para aula paga, o script [`video/compare-voices.mjs`](../video/compare-voices.mjs) compara as vozes Microsoft/Azure Francisca, Antonio e Thalita com o Google. A saída fica em `video/out/comparacao-vozes/`; o `edge-tts` é usado só para escolher a voz sem custo, e a produção deve contratar Azure AI Speech com a voz aprovada.

### 7.2 Recomendação

- **Longa duração:** Azure Neural (Francisca/Antonio) ou Neural HD (Thalita/Macerio) como padrão; Google Chirp 3 HD como alternativa se o teste cego mostrar naturalidade claramente superior.
- **Vídeos curtos e topo de funil:** ElevenLabs ou OpenAI `gpt-4o-mini-tts`.
- **Uma voz por curso.** Trocar de voz entre aulas quebra a sensação de continuidade.
- **Não decidir por preço antes do teste.** A diferença de TTS por hora é pequena diante do custo de revisão humana.

### 7.3 Teste cego antes de fechar

Roteiro de 400–500 palavras com:

- artigo e inciso;
- número de lei com ano;
- valor em reais e percentual;
- termo em latim;
- sigla;
- uma exceção que precisa de ênfase;
- uma frase longa que deve ser quebrada.

Gerar com 2–3 provedores e 2 vozes. Ouvir em 1x e 1.5x. Pontuar de 1 a 5: pronúncia, naturalidade, consistência, fadiga e clareza da exceção. Repetir em dois dias diferentes para avaliar estabilidade.

### 7.4 Custo

- 1 hora de fala ≈ 50 mil caracteres.
- Azure standard ≈ US$ 0,75/h; Azure HD ≈ US$ 1,10/h.
- Google Neural2 ≈ US$ 0,80/h; Chirp 3 HD ≈ US$ 1,50/h.
- ElevenLabs ≈ US$ 2,00–4,50/h.
- Um curso de 40 horas custa cerca de US$ 30–44 em Azure ou US$ 90–180 em ElevenLabs.
- Se 1 hora de áudio exige 2–4 horas de revisão, o custo humano é maior que o do TTS. O esforço de otimização deve ir para revisão, templates e cache, não para economizar centavos de voz.

---

## 8. Identidade visual dos slides

### 8.1 Princípio

O site público do Futuro Servidor é editorial e claro; o app do aluno é escuro. Para videoaula, a melhor combinação é usar o tema claro nas cenas de conteúdo e o navy nas capas, transições e sínteses, criando ritmo sem perder legibilidade.

A regra do design system é “duas vozes, um sistema”: **Lexend na interface, Newsreader nas citações**. Os títulos não são serifados; a serifa é reservada para lei seca, citações e trechos editoriais.

### 8.2 Tokens reais

| Token | Valor | Uso no slide |
|---|---|---|
| `--fs-paper-200` | `#f5f7fb` | fundo de conteúdo |
| `--fs-paper-50` | `#ffffff` | cards |
| `--fs-slate-900` | `#0f172a` | texto principal |
| `--fs-slate-500` | `#5d6b80` | texto secundário |
| `--fs-slate-200` | `#dfe5ee` | bordas |
| `--fs-blue-600` | `#2563eb` | regra, link, destaque estrutural |
| `--fs-orange-500` | `#f97316` | acento, ponto, progresso |
| `--fs-navy-950` | `#080e18` | capa e transição |
| `--fs-navy-850` | `#0f172a` | card escuro |
| `--ds-text` | `#f8fafc` | texto sobre navy |
| `--ds-text-muted` | `#cbd5e1` | apoio sobre navy |

**Contraste:** laranja `#f97316` sobre papel tem contraste aproximado de 2,6:1; não use em texto corrido. Para texto laranja, usar `#c2410c` (≈4,8:1). O laranja funciona como ponto, barra, fundo de destaque e palavra grande em negrito.

No app, a camada semântica é `--ds-*`. O renderer de slides é standalone e consome os primitivos `--fs-*`; para não divergir, os dois devem compartilhar um `tokens.css` ou um arquivo de tema exportado do design system.

### 8.3 Tipografia

| Elemento | Fonte | Tamanho em 1920×1080 |
|---|---|---|
| Título | Lexend 600/700 | 64–72 px |
| Subtítulo | Lexend 500 | 36–40 px |
| Bullet | Lexend 400/500 | 32–36 px |
| Lei/citação | Newsreader itálico | 34–40 px |
| Rodapé | Lexend 400 | 20–22 px |

- Título com `letter-spacing` levemente negativo, como no site.
- Linha de título: no máximo 2 linhas.
- Corpo: `line-height` 1,4–1,5.
- Baixar e embutir as fontes (Lexend e Newsreader) no renderizador; não depender de rede na hora do screenshot.

### 8.4 Tipos de slide

| Tipo | Fundo | Estrutura |
|---|---|---|
| Capa | navy | título, disciplina, banca, número da aula |
| Conceito | papel | título + 3 bullets |
| Regra × Exceção | papel | duas colunas com rótulos |
| Lei seca | papel | card branco, Newsreader, borda azul |
| Pegadinha | navy ou papel | afirmação errada + correção em laranja |
| Questão | papel | enunciado curto + alternativas |
| Síntese | navy | 3 pontos numerados |
| Transição | navy | uma frase, muito espaço |

### 8.5 Regras de densidade

- Máximo de 4 bullets por slide.
- Máximo de 12 palavras por bullet.
- Uma ideia por slide; se a narração tem duas, divida em duas cenas.
- Máximo de 2 elementos de destaque por slide.
- Margem de 96 px; área segura inferior de 140 px para os controles do player.
- Não usar parágrafos, tabelas densas ou mais de 3 alternativas em slide de questão.
- Testar o slide reduzido a 360 px de largura; se não ler, não está pronto.

### 8.6 Playwright

- Abrir um browser e uma page por aula; usar `setContent` por cena.
- Aguardar `document.fonts.ready` antes do screenshot; `waitUntil: "load"` não garante fontes.
- `deviceScaleFactor: 1` é suficiente para 1080p; 2 só se houver downscale posterior.
- Escapar `&`, `<`, `>` e `"` no HTML.
- Renderizar somente slides com hash alterado.
- Usar o logo real (`public/brand/logo.svg`) no cabeçalho, não uma reconstrução com ponto e texto.

---

## 9. Build, cache e mídia

### 9.1 Hashes separados

O hash único do rascunho original misturava metadados que não afetam áudio e não separava o que afeta slide. O desenho melhor é:

```text
audioHash = sha256(textoNormalizado + voz + velocidade + provedor + versaoNormalizador + lexico)
slideHash = sha256(titulo + bullets + tipo + versaoTemplate + marca)
clipHash  = sha256(audioHash + slideHash + parametrosFFmpeg)
```

### 9.2 Cache

```json
{
  "versao": 1,
  "aula": "atos-administrativos",
  "cenas": {
    "03": {
      "audioHash": "…",
      "slideHash": "…",
      "clipHash": "…",
      "duracaoMs": 38240,
      "voz": "pt-BR-FranciscaNeural",
      "provedor": "azure",
      "normalizador": 3,
      "audioStatus": "aprovado"
    }
  }
}
```

### 9.3 Invalidação

| Mudança | Áudio | Slide | Clipe |
|---|---:|---:|---:|
| Narração | sim | não | sim |
| Bullets ou título | não | sim | sim |
| Voz, velocidade ou provedor | sim | não | sim |
| Léxico ou normalizador | sim | não | sim |
| Template, marca ou paleta | não | sim | sim |
| Parâmetro de FFmpeg | não | não | sim |
| `status` ou `revisado_por` | não | não | não |

### 9.4 Comandos

```bash
# build completo ou incremental
pnpm video:build aulas/direito-administrativo/01-atos-administrativos/roteiro.md

# prévia em 720p com marca d'água
pnpm video:build … --preview

# refazer uma cena
pnpm video:build … --only cena-03

# publicar após aprovação
pnpm video:build … --publish
```

### 9.5 Áudio

- WAV PCM 48 kHz, mono, 16 bits.
- 300–500 ms de silêncio no início e no fim de cada cena.
- Normalização de loudness por cena: `loudnorm=I=-16:TP=-1.5:LRA=11`.
- Verificar clipping com `volumedetect`; pico abaixo de -1 dB.
- Evitar música de fundo em conteúdo jurídico; se houver, ducking agressivo e teste de inteligibilidade.

### 9.6 Vídeo

```bash
ffmpeg -y \
  -loop 1 -framerate 30 -i slide-03.png \
  -i audio-03.wav \
  -c:v libx264 -preset medium -crf 20 -tune stillimage \
  -pix_fmt yuv420p \
  -c:a aac -b:a 128k -ar 48000 -ac 1 \
  -shortest -movflags +faststart \
  clip-03.mp4
```

```bash
ffmpeg -y -f concat -safe 0 -i concat.txt -c copy -movflags +faststart aula.mp4
```

- Todos os clipes com os mesmos parâmetros de codec, taxa de amostragem e pixel format.
- `-shortest` encerra o clipe quando o áudio termina.
- `+faststart` permite começar a tocar antes do download completo.
- Se houver transições ou zoom, concatenar com reencode; `-c copy` só funciona com parâmetros idênticos.

### 9.7 Legendas

- Preferência: capturar `WordBoundary` do Azure Speech SDK durante a síntese; os timestamps saem exatos, sem transcrição.
- Alternativa: `faster-whisper` ou `whisper.cpp` sobre o WAV, gerando VTT.
- Revisar nomes próprios, artigos e siglas; legenda errada em aula jurídica é erro de conteúdo.
- O admin já aceita upload de `.vtt`; o pipeline deve entregar o arquivo pronto.

### 9.8 Paralelismo e idempotência

- TTS com concorrência 2–4, respeitando rate limit.
- FFmpeg com concorrência 2–4.
- Playwright sequencial, uma page.
- Escrever em diretório temporário e renomear no fim; build interrompido não corrompe o anterior.
- Log por cena: hash, duração, custo estimado, status.

---

## 10. QA

### 10.1 Checks automáticos

| Área | Check | Ação |
|---|---|---|
| Roteiro | cena sem slide ou narração | erro |
| Roteiro | narração fora de 60–110 palavras | aviso |
| Roteiro | mais de 4 bullets | erro |
| Roteiro | bullet com mais de 12 palavras | aviso |
| Roteiro | Markdown dentro da narração | erro |
| Roteiro | `[VERIFICAR FONTE]` | bloqueio de publicação |
| Áudio | duração ausente ou zero | erro |
| Áudio | silêncio no fim / corte | erro |
| Áudio | loudness fora de -16 LUFS ±1 | aviso |
| Áudio | clipping | erro |
| Slide | dimensões diferentes de 1920×1080 | erro |
| Slide | overflow de conteúdo | erro |
| Vídeo | duração ≠ soma dos clipes | erro |
| Vídeo | codec/pixel format incompatível | erro |
| Legenda | cue fora da duração | erro |
| Publicação | status ou áudio não aprovado | bloqueio |

### 10.2 Checks humanos

- Conferir cada afirmação normativa contra a fonte.
- Comparar o estilo da questão com provas reais da banca.
- Ouvir em 1.25x–1.5x: pronúncia, pausas, monotonia e cortes.
- Assistir no celular: legibilidade e densidade.
- Spot-check do primeiro minuto e de cada transição antes de publicar.

### 10.3 `qa.json`

```json
{
  "aula": "atos-administrativos",
  "status": "ok",
  "cenas": 14,
  "duracaoMs": 612000,
  "erros": [],
  "avisos": [
    "Cena 07: narração com 112 palavras"
  ],
  "custoEstimadoUsd": 0.42
}
```

---

## 11. Publicação

O bundle final deve ser:

```text
dist/
  aula.mp4
  legenda.vtt
  capa.png
  manifest.json
  qa.json
```

Fluxo:

1. Upload do MP4 para o Cloudflare Stream. Arquivos grandes exigem TUS resumável; o upload simples tem limite de tamanho.
2. Upload da legenda e da capa.
3. Vínculo do `stream_uid` na aula (`lessons.stream_uid`).
4. Publicação da aula no admin.
5. Arquivamento do master e do `manifest.json` fora do Git.

O admin atual já faz upload de vídeo, thumbnail e `.vtt`; no MVP, a publicação manual pelo admin é suficiente. Um CLI `video:publish` pode automatizar o vínculo depois que o fluxo estiver estável.

---

## 12. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Alucinação normativa | alto | fonte da verdade, `[VERIFICAR FONTE]`, revisão obrigatória |
| Pronúncia errada de termo jurídico | médio | léxico por curso, teste cego, revisão auditiva |
| Voz robótica e fadiga | médio | cenas curtas, prosódia, variação de tipo de slide, teste em 1.5x |
| Custo de revisão maior que o previsto | alto | templates, checklist, revisão por exceção, lotes por disciplina |
| Direitos autorais da fonte | alto | usar lei seca e material próprio; licenciar o que for de terceiros |
| Desatualização legislativa | médio | data no frontmatter, hash, re-render do trecho afetado |
| Dependência de um provedor de TTS | médio | interface de provider, WAVs master, roteiro portátil |
| “Cara de IA” e perda de confiança | alto | voz consistente, exemplos reais, abertura humana em aulas âncora |
| Slide estático monótono | médio | tipos de slide, contraste claro/escuro, movimento sutil depois |
| Vazamento de artefatos pesados no Git | baixo | `.gitignore` para `build/`, `dist/` e masters |

---

## 13. Roadmap

### Fase 0 — Piloto (1 semana)

- Uma aula de 8–10 minutos, 12–15 cenas.
- Azure TTS, uma voz, slides estáticos.
- Revisão técnica e auditiva manuais.
- Medir: horas por minuto entregue, custo, número de cenas refeitas, erros de pronúncia.

**Critério de saída:** você assistiria à aula como aluno e ela representa a marca.

### Fase 1 — CLI (2–3 semanas)

- `parse → normalizar → TTS com cache → slides → clipes → concat`.
- Checks de QA e `--preview`.
- Legendas VTT.
- Três aulas piloto em disciplinas diferentes (jurídica, exata, português).

**Critério de saída:** mudar uma cena regenera só aquela cena e o vídeo final em poucos minutos.

### Fase 2 — Operação (3–4 semanas)

- Status e portões no frontmatter.
- Léxico por curso e templates de slide.
- Publicação no Stream e vínculo no banco.
- Build em lote e relatório de custo.

**Critério de saída:** produzir um módulo novo sem editar código.

### Fase 3 — Escala

- Movimento sutil (zoom, revelação de bullets) só se os dados de retenção justificarem.
- Voz humana ou clonada em aulas âncora.
- A/B de formato, duração e abertura.
- Automação de atualização legislativa por fonte.

### Métricas

- Tempo de produção por minuto de aula.
- Custo de TTS e de compute por hora de aula.
- Percentual de cenas refeitas após revisão.
- Erros de pronúncia por 10 minutos.
- Conclusão média e retenção por cena.
- Tickets de suporte por erro de conteúdo.

---

## 14. Decisões

### 14.1 Fechadas no piloto

| Decisão | Escolha |
|---|---|
| **Formato** | Só TTS, sem professor em vídeo |
| **Voz e provedor** | OpenAI `tts-1-hd`: **Onyx 1.0** na narração principal; **Shimmer 1.0** na “voz da banca” (pegadinhas, questão e síntese) |
| **Disciplina** | Língua Portuguesa — SEE-SP PEFM |
| **Aula piloto** | Crase: obrigatória, proibida e facultativa (`LP-14-03`), 8–10 min |
| **Slides** | Estáticos, PNG 1920×1080 |
| **Publicação** | Manual pelo admin no piloto |
| **Clonagem de voz** | Não |

**Piloto concluído:** 17 cenas, ~7min15, Onyx 1.0 na narração principal e Shimmer 1.0 na banca. Vídeo final em `video/out/piloto-crase/piloto-crase.mp4`, com `manifest.json` e roteiro em `aulas/lingua-portuguesa-see-sp/crase/roteiro.md`.

**Primeira aula derivada:** LP-14-04, Colocação pronominal, com 19 cenas e ~8min46 de prévia. Roteiro em `aulas/lingua-portuguesa-see-sp/colocacao-pronominal/roteiro.md`; vídeo em `video/out/colocacao-pronominal/colocacao-pronominal.mp4`. O build agora aceita `--aula`, `--out` e `--preview`, e os layouts de capa, gancho e síntese vêm do frontmatter. A questão modelo foi desdobrada em pergunta e resposta comentada, com a alternativa correta destacada em verde.

### 14.2 Pendentes

| # | Decisão | Opções | Recomendação | Status |
|---:|---|---|---|---|
| 1 | **Revisor e SLA** | você · professor · ambos | você aprova o piloto; definir revisor técnico antes de publicar | aberta |
| 2 | **Onde rodar em escala** | local · GitHub Actions · worker | local no piloto; Actions para lote | provisória |
| 3 | **Transparência de IA** | informar · não informar | informar em texto discreto (“produzido com apoio de IA e revisão humana”) | aberta |
| 4 | **Publicação em escala** | manual · CLI | manual no piloto; CLI depois | aberta |
| 5 | **Animação** | estático · FFmpeg zoompan · Remotion | estático no MVP; movimento só com evidência de retenção | provisória |

**Histórico do teste de voz:** o Google Translate foi reprovado para aula paga; as vozes Edge/Azure serviram para pré-seleção; OpenAI `tts-1-hd` foi testado em cinco vozes, em speed 1 e 0.8. Azure HD não foi testado porque a criação da conta não avançou. As comparações estão em [`video/compare-premium-voices.mjs`](../video/compare-premium-voices.mjs) e [`video/compare-openai-hd.mjs`](../video/compare-openai-hd.mjs).

---

## 15. Temas para aprofundar depois

- Estratégia de distribuição: YouTube, Instagram, área de aluno, aulas gratuitas.
- Integração com banco de questões e simulados.
- Analytics de retenção por cena e por tipo de slide.
- Acessibilidade além da legenda: audiodescrição, contraste, velocidade.
- Política de atualização pós-edital.
- Direitos autorais de fontes, imagens e vozes.
- Padrão de abertura e encerramento de aula.
- Papel do professor humano na marca.

---

## Glossário

| Termo | Significado |
|---|---|
| **SSOT** | *Single Source of Truth*; aqui, o `roteiro.md` |
| **TTS** | *Text-to-Speech*; síntese de voz |
| **SSML** | linguagem de marcação para controlar fala, pausas e ênfase |
| **VTT** | formato de legenda para web |
| **LUFS** | unidade de loudness percebido; -16 LUFS é uma referência para vídeo online |
| **Hash** | impressão digital do conteúdo, usada para cache |
| **Clipe** | vídeo de uma cena, com slide + áudio |
| **Master** | arquivo de alta qualidade guardado fora do Git |

---

## Anexos

- Prompt de roteiro: [`docs/prompts/roteiro-videoaula.md`](prompts/roteiro-videoaula.md)
- Design system: [`design-system.md`](design-system.md)
- Marca: [`marca.md`](marca.md)
