# Teste de TTS + slides + FFmpeg

Prova de conceito do pipeline de videoaulas. **Não é o pipeline final**: serve para ouvir a voz, ver o slide e medir o tempo de montagem antes de escolher o provedor definitivo.

## O que o teste faz

1. Usa `google-tts-api` para gerar o áudio de 3 cenas curtas.
2. Divide a narração em blocos de até 180 caracteres, sempre em fim de frase.
3. Converte cada bloco para WAV 48 kHz mono e concatena com 250 ms de silêncio.
4. Renderiza 3 slides em 1920×1080 com Playwright, usando os tokens do Futuro Servidor.
5. Monta um clipe por cena e concatena tudo em `out/teste-google-tts/teste-google-tts.mp4`.

## Como rodar

Pré-requisitos: Node.js 22+, FFmpeg e o Chromium do Playwright.

```bash
# na raiz do projeto
pnpm install
pnpm exec playwright install chromium

# na pasta video
cd video
npm install
node test-google-tts.mjs
```

O vídeo sai em:

```text
video/out/teste-google-tts/teste-google-tts.mp4
```

O áudio completo, para ouvir sem abrir o vídeo, fica em `video/out/teste-google-tts/audio-completo.mp3`. Os arquivos intermediários ficam em `out/teste-google-tts/audio`, `slides` e `clips`.

## O que o teste mostrou

- O código de idioma aceito é **`pt`**, não `pt-BR`. `pt-PT` também funciona, mas tem sotaque europeu e fala mais rápido.
- O áudio vem em **MP3 24 kHz mono, 64 kbps**; o pipeline converte para WAV 48 kHz mono antes de concatenar.
- O split automático do pacote para textos longos **corta no meio da frase** (no teste, entre “própria” e “Administração”). Por isso o script divide a narração por pontuação antes de chamar a API.
- O teste gerou **105,6 s** de vídeo em 1080p30, com cerca de 3 MB; o áudio final ficou em **-16 LUFS** e pico de **-1,5 dB**.
- As pausas entre frases são longas (0,7–1,2 s). Para uma aula, isso pode funcionar como respiro; se ficar lento demais, testar `atempo=1.08` no FFmpeg ou outro provedor.
- A segunda execução reaproveita os blocos de TTS por hash e só remonta os slides/clipes; o cache fica em `out/teste-google-tts/audio`.

## Comparação de vozes

O teste com `google-tts-api` não atingiu o padrão de qualidade para uma aula paga. Para comparar alternativas sem custo, o script `compare-voices.mjs` gera o mesmo trecho em três vozes neurais da Microsoft e no Google Translate:

```bash
node compare-voices.mjs
```

Saída:

```text
video/out/comparacao-vozes/comparacao-vozes.mp3   # as quatro vozes em sequência
video/out/comparacao-vozes/comparacao-<voz>.mp4  # slide + áudio de cada voz
```

Vozes testadas:

| ID | Voz | Duração do trecho |
|---|---|---:|
| `francisca` | `pt-BR-FranciscaNeural` | 16,5 s |
| `antonio` | `pt-BR-AntonioNeural` | 19,2 s |
| `thalita` | `pt-BR-ThalitaMultilingualNeural` | 17,2 s |
| `google` | Google Translate TTS | 25,1 s |

As três vozes Microsoft são as mesmas oferecidas pelo Azure. O `edge-tts` é usado apenas para escolher a voz sem custo; para produção, o caminho é contratar Azure AI Speech com a voz aprovada. O `edge-tts` também é um endpoint não oficial, com as mesmas ressalvas de SLA e termos de uso.

## Vozes premium (Azure HD + OpenAI)

Para o teste final de voz, o script `compare-premium-voices.mjs` usa as APIs oficiais:

- **Azure HD:** `pt-BR-Thalita:DragonHDLatestNeural`, `pt-BR-Macerio:DragonHDLatestNeural`, `pt-BR-Luana:MAI-Voice-2` e `pt-BR-Pedro:MAI-Voice-2`.
- **OpenAI:** Alloy e Onyx com `gpt-4o-mini-tts`; se o modelo não estiver liberado, o script cai para `tts-1-hd`.

### Configuração

```bash
cd video
cp .env.example .env
# edite .env com as chaves; não cole chaves no chat
npm run compare:premium
```

O `npm run compare:premium` lê primeiro `video/.env` e depois o `.env.local` da raiz, então também funciona se a chave já estiver no arquivo principal do projeto. O script pula o provedor sem chave e continua com o outro. Nenhuma chave é impressa.

### Saída

```text
video/out/comparacao-premium/comparacao-premium.mp3
video/out/comparacao-premium/comparacao-premium-<voz>.mp4
```

Resultado com a chave da OpenAI (sem Azure):

| Voz | Duração do trecho |
|---|---:|
| OpenAI Alloy | 20,5 s |
| OpenAI Onyx | 19,1 s |

O arquivo `video/out/comparacao-todas-vozes.mp3` junta Francisca, Antonio, Thalita, Alloy, Onyx e Google no mesmo áudio, com o nome falado antes de cada voz.

### Observações

- As vozes HD do Azure podem exigir um recurso pago e uma região que as suporte. Se der 401/404, confira `AZURE_SPEECH_REGION` e o nome da voz.
- O `gpt-4o-mini-tts` aceita instruções de estilo; o script pede tom de professor, ritmo pausado e ênfase em “exceção”.
- Se o Azure HD não estiver disponível na sua conta, o teste com OpenAI ainda roda.

## OpenAI tts-1-hd

O script `compare-openai-hd.mjs` testa o modelo `tts-1-hd` com as vozes clássicas da OpenAI:

```bash
cd video
npm run compare:openai-hd

# com velocidade menor e só algumas vozes
OPENAI_TTS_SPEED=0.8 OPENAI_TTS_VOICES=alloy,onyx,nova npm run compare:openai-hd
```

Resultados do mesmo trecho:

| Voz | tts-1-hd (speed 1) | tts-1-hd (speed 0.8) |
|---|---:|---:|
| Alloy | 13,6 s | 16,9 s |
| Onyx | 13,5 s | 16,7 s |
| Nova | 13,4 s | 16,2 s |
| Echo | 13,5 s | — |
| Shimmer | 13,7 s | — |

O `tts-1-hd` não aceita instruções de estilo; a única alavanca de ritmo é `speed`. O `gpt-4o-mini-tts` já tinha gerado Alloy (20,5 s) e Onyx (19,1 s) com instrução de tom professoral.

O arquivo `video/out/comparacao-todas-vozes-v2.mp3` junta as vozes em ordem: Francisca, Thalita, Antonio, OpenAI Alloy, OpenAI Onyx, tts-1-hd Alloy 0.8, tts-1-hd Onyx 0.8, tts-1-hd Nova 0.8 e Google.

Finalistas escolhidos na conversa: `video/out/comparacao-finalistas.mp3` (Antonio → Onyx 0.8 → Shimmer 0.8).

Comparação de velocidade: `video/out/comparacao-onyx-shimmer-velocidades.mp3` (Onyx 1.0 → Onyx 0.8 → Shimmer 1.0 → Shimmer 0.8 → Antonio). A tracklist está em `video/out/comparacao-onyx-shimmer-velocidades.txt`.

## Build de aulas

O `build-pilot.mjs` agora é genérico. Sem argumentos, ele mantém o piloto de crase; com `--aula`, constrói qualquer roteiro no mesmo contrato.

```bash
cd video

# aula nova, em prévia
npm run build:colocacao

# qualquer aula
npm run build:lesson -- \
  --aula aulas/lingua-portuguesa-see-sp/colocacao-pronominal/roteiro.md \
  --out colocacao-pronominal \
  --preview
```

Saídas em `video/out/<pasta>/<pasta>.mp4` e `manifest.json`, com áudio, slides e clipes intermediários na mesma pasta. `--preview` usa 15 fps, preset rápido e a marca “Prévia” no rodapé; sem a flag, o build é final em 30 fps.

Os layouts de capa, gancho e síntese são escolhidos pelo frontmatter:

- `capa_visual`: `equacao` (padrão da crase) ou `posicoes`;
- `gancho_visual`: `formula` (padrão da crase) ou `contraste`;
- `resposta`: A–D no comentário da cena de questão destaca a alternativa correta em verde;
- `sintese_titulo`, `sintese_rotulo` e `sintese_destaque`: textos da síntese.

## Piloto de Crase

O primeiro piloto usa o roteiro `aulas/lingua-portuguesa-see-sp/crase/roteiro.md` e as duas vozes escolhidas:

- **Onyx 1.0** na narração principal.
- **Shimmer 1.0** nas pegadinhas, na questão modelo e na síntese.
- **17 cenas** no total, incluindo “Horas e tempo” e “A exceção dos demonstrativos”.

```bash
cd video
npm run build:pilot
```

O script:

1. Lê o roteiro em Markdown.
2. Gera o áudio por cena com cache por hash em `out/piloto-crase/audio`.
3. Renderiza slides 1920×1080; no modo final, sem a nota “Prévia”.
4. Monta `out/piloto-crase/piloto-crase.mp4` e o `manifest.json`.

Sem `--preview`, o build é final: 30 fps, preset `medium`. Para gerar uma prévia rápida, use `npm run build:pilot -- --preview` (15 fps, preset `veryfast`, nota “Prévia” no rodapé). O roteiro está marcado como aprovado.

## Legendas do piloto

O script `make-captions.mjs` transcreve o áudio final com Whisper, alinha os word timestamps ao texto do roteiro e gera legenda com a grafia correta:

```bash
cd video
npm run captions:pilot
```

Saída:

```text
out/piloto-crase/legenda.vtt
out/piloto-crase/legenda.srt
out/piloto-crase/transcricao.json
```

No piloto: 183 cues, 98% das palavras alinhadas, custo de ~US$ 0,043. O `legenda.vtt` é o arquivo para o admin/Cloudflare Stream; o `.srt` serve para YouTube.

## Upload para o Cloudflare Stream

```bash
cd video
npm run stream:upload
```

O script cria um direct upload com `requireSignedURLs: true`, envia o MP4, aguarda o status `ready`, envia a legenda `pt-BR` e salva o UID em `out/piloto-crase/stream.json`.

Para o player do app funcionar, `CLOUDFLARE_STREAM_SIGNING_PRIVATE_KEY_B64` também precisa estar configurada.

## Azure HD — como testar

1. No [portal do Azure](https://portal.azure.com), crie um recurso **Speech** (Azure AI services → Speech).
2. Escolha a região. `brazilsouth` é a primeira tentativa; se as vozes HD não aparecerem, tente `eastus`.
3. Para HD, use o tier **S0** (pay-as-you-go). O free tier pode não liberar as vozes HD.
4. Depois de criar, abra **Keys and Endpoint** e copie **KEY 1** e **Location/Region**.
5. Crie `video/.env` (ou use o `.env.local` da raiz):

```bash
AZURE_SPEECH_KEY=sua-chave
AZURE_SPEECH_REGION=brazilsouth
```

6. Rode:

```bash
cd video
npm run compare:azure-hd
```

O script consulta a lista de vozes da região, imprime todas as `pt-BR` disponíveis, salva `out/comparacao-azure-hd/vozes-pt-br.json` e gera apenas as candidatas que existirem:

- `pt-BR-Thalita:DragonHDLatestNeural`
- `pt-BR-Macerio:DragonHDLatestNeural`
- `pt-BR-Luana:MAI-Voice-2`
- `pt-BR-Pedro:MAI-Voice-2`
- `pt-BR-AntonioNeural` (controle standard)

Saída: `out/comparacao-azure-hd/comparacao-azure-hd.mp3` e um MP4 por voz. O teste usa ~1.500 caracteres, então o custo é de centavos.

## Limitações (importantes)

- É um endpoint **não oficial** do Google Translate. Não tem SLA, pode ser bloqueado ou limitado sem aviso e não é adequado para produção comercial.
- Não aceita **SSML**, não escolhe voz e só oferece `slow: true/false`. Não dá para controlar ênfase, pausa ou pronúncia de um termo específico.
- Cada requisição aceita **até ~200 caracteres**; textos longos exigem várias chamadas e a prosódia reinicia em cada bloco.
- O pacote usa `eval` na resposta e depende de `axios@0.21`; há risco de segurança e manutenção. Use apenas em protótipo local.
- Para produção, trocar por Azure AI Speech, Google Cloud TTS ou ElevenLabs atrás de uma interface `TtsProvider`.

## Próximo passo

O teste valida o formato (áudio por cena + slide + FFmpeg + cache). A decisão de voz deve ser tomada com um teste cego entre Azure e Google Cloud, como descrito em [`../docs/producao-videoaulas.md`](../docs/producao-videoaulas.md), seção 7.
