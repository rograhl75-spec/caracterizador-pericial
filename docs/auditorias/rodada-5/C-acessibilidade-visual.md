# Auditoria 5 (rodada 5): acessibilidade (WCAG 2.2 AA), compatibilidade, visual/responsivo, impressão e usabilidade

**App:** Caracterizador Pericial, versão 37 de 01/12/2026 (commit `5a4ae37`). **Data:** 01/12/2026. **Auditor:** independente. Nenhum arquivo do repositório foi alterado.
**Pasta de evidências:** `(pasta de trabalho da auditoria)/` (todos os caminhos abaixo são relativos a ela).

## Método

- Chromium (Playwright), `file://…/index.html#rota`, locale pt-BR, com Google Fonts carregadas (as capturas usam as fontes reais). Termos aceitos e tutorial fechado por `localStorage`.
- Larguras de 390, 768 e 1280 px; temas claro e escuro (`colorScheme`). 200 % de zoom emulado como viewport de 640×450.
- **axe-core** (cópia de `auditorias/node_modules`) com as tags wcag2a/aa, wcag21a/aa, wcag22aa e best-practice, em 20 estados × 2 temas, mais `casos-teste.html`. Resultado bruto em `axe-results.json`.
- Testes próprios:
  - teclado e devolução do foco: `kb.js`, `kb2.js`, `held.js`;
  - árvore de acessibilidade por CDP e `ariaSnapshot`: `sr.js`;
  - contraste calculado sobre as cores computadas, com o fundo composto: `contrast.js`;
  - métricas de layout: rolagem horizontal, filhos que vazam das zonas e `display` de `.casehead` (`shots.js`, `zoom.js`, `sn.js`);
  - impressão: `printOut()` com `window.print` neutralizado, `emulateMedia('print')` e `page.pdf`. Depois `pdftotext` e `pdftoppm` (`print.js`, `print-*.pdf`/`.txt`).
- Não houve `pageerror` em nenhuma rota. As únicas mensagens de console são as do axe tentando ler o CSS por XHR em `file://`, e não vêm do app.

## Resumo

| # | Sev. | Achado | WCAG |
|---|---|---|---|
| C1 | **Alta** | Na impressão da ficha de agente, a tabela de resultado da simulação sai com as colunas "Trecho" e "Dias" esmagadas (um ou dois caracteres por linha) e os cabeçalhos ficam quase invisíveis | — (impressão) |
| C2 | Média | As instruções das zonas e o ícone "i" são **impressos** nas folhas de NR-15, NR-16 e fichas | — |
| C3 | Média | Os campos obrigatórios vazios **não ficam tracejados**: a regra `.zona input.vazio` perde em especificidade | 3.3.2 (apoio) |
| C4 | Média | Bordas dos campos dentro das zonas com 2,63:1 (claro) e 2,83:1 (escuro). É uma regressão da correção A11Y-05 | 1.4.11 |
| C5 | Média | Celular (≤ 600 px): o texto das instruções fica espremido numa coluna de 1 a 3 palavras ao lado de "Ocultar instruções" | 1.4.10 (qualidade do reflow) |
| C6 | Média | "Ocultar/Mostrar instruções", "Ler vínculos", "Fechar" (CNIS), "Adicionar nível" e "Adicionar equipamento" deixam o foco no `<body>` | 2.4.3 |
| C7 | Média | O nome acessível dos campos inclui "obrigatório", "Onde encontrar: …" e "Lida como …" (o nome muda enquanto se digita); o obrigatório não é exposto programaticamente | 1.3.1, 4.1.2 (boa prática), 3.3.2 |
| C8 | Média | As zonas "Seus dados" e "Resultado" não têm semântica: são `<div>` e `<p>`, sem papel, sem título e sem nome. O leitor de tela anuncia "✎ Seus dados" e "= Resultado" | 1.3.1 |
| C9 | Média | `zonear()` quebra layouts: `.casehead` deixa de ser grade (campos empilhados, sem espaço entre eles) e o `fieldset.fr` do Perfil perde o flex/gap, com rádios de 18 px colados (axe target-size) | 2.5.8 (perfil) |
| C10 | Média | A navegação de 5 cartões (`.subnav`) fica espremida de 1100 a 1440 px ou mais: os títulos saem uma palavra por linha e os cartões têm 237 px de altura. O selo continua em fonte mono (a correção V21 não pegou) | — |
| C11 | Baixa | Desalinhamento vertical dos campos na grade `.fields`: as dicas "Onde encontrar" têm alturas diferentes | — |
| C12 | Baixa | A barra "Peso na dose/exposição" fica invisível no tema escuro (1,25:1 contra o trilho) | (decorativa, o % está no texto) |
| C13 | Baixa | Resultados calculados (dose parcial, peso, pontos, frase "responde por X%") ficam dentro da zona azul "Seus dados" | — (usabilidade) |
| C14 | Baixa | A instrução da linha do caso se repete em cada período (5×), e no celular a página do caso chega a ~15.000 px | — |
| C15 | Baixa | "Ocultar instruções" também some com "Onde encontrar" sem avisar, e o alvo tem 95×18 px | 2.5.8 (limítrofe) |
| C16 | Baixa | O painel CNIS não segue o padrão de zona; a lista "Conferência do PPP" usa "☐", que parece caixa de marcar mas não é interativa | — |
| C17 | Baixa | Impressão do caso: o título "Memória de cálculo" cai no pé da página 2 com um item só; "Pontos de atenção" fica colado no parágrafo anterior | — |
| C18 | Baixa | Anexo 8, "Por equipamento": o campo do nome do equipamento corta o texto ("Pá carregadeir") | — |
| C19 | Baixa | No celular, o rótulo "Protetor auditivo informado (considerado a partir de 03/12/1998)" ainda quebra em duas colunas (a correção V26 só vale no desktop) | — |
| — | (anterior, aberto) | `empty-table-header` em "Comparar agentes" e no Anexo 11 (A11Y-18) continua | 1.3.1 |

---

## Achados

### C1 — Alta — Impressão da ficha: a tabela da simulação sai ilegível
- **Onde:** ficha de agente com a simulação (ex.: `#ir/ag:calor`, botão "Imprimir / PDF"). A tabela gerada por `rsSimular`/`simHtml` fica dentro da `.zres`.
- **Evidência:**
  - `ev-print-ficha-calor-p3.png`, que é a página 3 de `print-ficha-calor.pdf`: datas "01/ 01/ 199 0 05/ 03/ 199 7", dias "2. 6 2 1";
  - `pdf-ficha-calor-montagem.png`, com as 6 páginas;
  - os cabeçalhos "TRECHO", "DIAS" e "BASE" saem em cinza sobre a faixa azul-marinho, praticamente invisíveis.
- **Causa provável:** a regra de impressão V1 (`.pbody td{overflow-wrap:anywhere; min-width:0}` + `.pbody .mono{white-space:normal}`) junto com `table-layout:auto` dá às colunas de texto longo ("Nota do especialista" e "INSS") toda a largura. As colunas mono ficam no mínimo de `anywhere`. O `th` herda `color:var(--muted)` em cima do fundo da faixa.
- **Correção:**
  ```css
  .pbody td.mono,.pbody td:first-child{overflow-wrap:normal; white-space:nowrap}
  .pbody table th{color:#fff}
  .pbody table.rt td:nth-child(1){width:11ch} .pbody table.rt td:nth-child(2){width:6ch}
  ```
  Outra saída é quebrar o trecho com `<br>` antes do "a", como já sugerido no V6. Conferir também `print-ficha-ruido-simular.pdf`.

### C2 — Média — Instruções das zonas aparecem na folha impressa
- **Onde:** impressões de NR-15 (`printOut('insal')`), NR-16 (`'peric'`) e fichas (`'ficha'`). Na folha do caso isso não acontece.
- **Evidência:** `print-insal-a1.txt`, linhas 9 e 10 ("i" / "Lance o nível e o tempo…"), e `pdf-insal-a1-montagem.png`. O mesmo ocorre em `print-insal-a8-equip.txt`, `print-insal-a11.txt`, `print-peric.txt`, `print-ficha-calor.txt:54` e `print-ficha-ruido-simular.txt` (3 vezes).
- **Causa:** `splitRows()` (js/app.js ~1345) "achata" o `div.instr`, que tem mais de um filho, e empurra `<b class="i">` e `<span>` soltos. A classe `.instr` se perde, e `.pbody .instr{display:none}` deixa de valer. As regras de `.zt`, `.obr` e `.onde` funcionam, porque esses elementos chegam inteiros (P e LABEL).
- **Correção:** em `freeze()`, antes de `walk`, fazer `tmp.querySelectorAll('.instr,.zt,.zt .ver').forEach(e=>e.remove())`. Também dá para incluir `.instr` no `keep()` (aí ele chega inteiro e o CSS o esconde).

### C3 — Média — O campo obrigatório vazio não fica tracejado
- **Onde:** todas as zonas, por exemplo Lavg vazio no período 2 de `#aposentadoria/caso`.
- **Evidência:** `k-lavg-vazio.png`. Com o campo vazio, `classList` tem `vazio`, mas `border-top-style` é `solid` (`kb.js`: `{"vazio":true,"bs":"solid"}`). O campo obrigatório vazio fica igual ao opcional "NE q = 3".
- **Causa:** `css/estilo.css:837`. O seletor `.zona input:not([type=checkbox]):not([type=radio]):not([type=file])` tem especificidade (0,4,1) e vence `.zona input.vazio` (0,2,1) na linha 838.
- **Correção:**
  ```css
  .zona input.vazio:not([type=checkbox]):not([type=radio]):not([type=file]){border-style:dashed}
  ```
  Outra opção é usar `:where()` no seletor da linha 837. Junto, pôr `aria-required="true"` no campo (ver C7).

### C4 — Média — Contraste da borda dos campos nas zonas (regressão de A11Y-05)
- **Onde:** todo campo dentro de `.zona`.
- **Evidência:** `contrast.js`.
  - Tema claro: `--in-fline` #7F97B8 sobre `--in-bg` #EAF1FA dá **2,63:1** (2,99:1 contra o branco do campo).
  - Tema escuro: #4E6A92 sobre #13243B dá **2,83:1**.
  - Fora das zonas, `--field-line:#7D8BA0` mantém os 3,46:1 da correção anterior.
- **Critério:** 1.4.11 (contraste não textual).
- **Correção:** claro `--in-fline:#5F7799` (≈ 3,9:1 sobre #EAF1FA); escuro `--in-fline:#6A88B4` (≈ 4:1 sobre #13243B).

### C5 — Média — Celular: instruções espremidas numa coluna estreita
- **Onde:** qualquer `.instr` abaixo de 600 px. Os piores casos são `.simbox` (fichas) e `article.row` (caso).
- **Evidência:**
  - `ev-instr-caso-390.png` (coluna do meio): 15 linhas de 1 a 3 palavras;
  - `ev-simbox-ruido-390.png`: cerca de 95 px de largura para o texto;
  - `e-a15-8-equip-m-dark.png`.
- **Causa:** `@media (max-width:600px){ .instr{flex-wrap:wrap} }`, mas `.instr span{flex:1; min-width:0}` deixa o span encolher, e o botão nunca vai para a linha de baixo.
- **Correção:**
  ```css
  @media (max-width:600px){ .instr span{flex:1 1 calc(100% - 32px)} .instr .oc{margin-left:32px} }
  ```
  Também ajuda reduzir o aninhamento no celular (`.row .zona{margin-inline:-8px; padding-inline:10px}`). Hoje o conteúdo do simulador tem só 252 px úteis em 390 px.

### C6 — Média — Foco perdido em ações novas
- **Evidência** (`kb.js`, `kb2.js`), todos os casos com `document.activeElement === body`:
  - "Ocultar instruções" e depois "Mostrar instruções"; o Tab seguinte volta ao "Como usar esta tela";
  - CNIS: "Ler vínculos" e "Fechar";
  - Anexo 1: "Adicionar nível" (`data-nps-add`);
  - Anexo 8, "Por equipamento": "Adicionar equipamento" (`data-vib-add`).
- **O que funciona:** a digitação em todos os campos das zonas mantém foco e cursor (Lavg, empresa com digitação no meio do texto, nome do caso, NPS sem `id`, tabela de equipamentos, Perfil, data de referência). O select "Por equipamento", as abas de anexo, os agentes e "Remover" com o toast também mantêm.
- **Critério:** 2.4.3.
- **Causa:** `assinaturaFoco()` (js/app.js:1097) só reconhece `data-(a15|a16|ag|tf|…)`. Ficam de fora `data-instr`, `data-cnisler`, `data-cnisx`, `data-nps-add`, `data-li-add` e `data-vib-add`. Os botões de instrução trocam de identidade ("oc" vira "ver").
- **Correção:**
  - acrescentar esses atributos à regex;
  - ao ocultar, focar o "Mostrar instruções" da mesma zona (`.zona[data-zk=…] .ver`), e vice-versa;
  - depois de "Ler vínculos", focar a tabela ou o primeiro checkbox;
  - em "Fechar", devolver o foco a `[data-cnisabrir]`;
  - em "Adicionar", focar o primeiro campo da nova linha.

### C7 — Média — Nome acessível dos campos inchado e obrigatório não exposto
- **Evidência** (`sr.js`, `Accessibility.getPartialAXTree`):
  - `#r0-ini` tem o nome "Início obrigatório Onde encontrar: PPP, campo 15.1 (período), ou carteira de trabalho Lida como 1 de fevereiro de 1991.";
  - `#r1-d-lavg` tem o nome "Lavg dB(A) · q = 5 obrigatório Onde encontrar: …", com `required=false`.
  - O "Lida como …" faz parte do nome e muda a cada data digitada.
- **Critérios:** 1.3.1, 3.3.2 e 4.1.2. O nome deve identificar o campo; a ajuda vai na descrição.
- **Correção:**
  - em `marcaOnde`, criar `<small class="onde" id="X-onde">` **fora do `<span>` do rótulo** e ligá-lo por `aria-describedby`;
  - fazer o mesmo com a nota "Lida como";
  - em `marcaObrig`, `inp.setAttribute('aria-required','true')` e `<em class="obr" aria-hidden="true">`, mantendo o texto visível.

### C8 — Média — Zonas sem semântica e ícones lidos pelo leitor de tela
- **Evidência** (`sr.js`):
  - o snapshot traz `paragraph: ✎ Seus dados` e, na zona de resultado, "= Resultado". O NVDA e o VoiceOver leem "lápis… Seus dados" e "igual Resultado";
  - `.zona`/`.zres` são `div` sem papel nem nome, e os títulos da tela continuam só os dois `h2`. Quem navega por títulos ou por regiões não encontra as zonas.
- **Ponto positivo:** as regiões vivas `#res-N` e `#totbar` continuam dentro de `.zres`.
- **Critério:** 1.3.1.
- **Correção:**
  - `zona.setAttribute('role','group')` com `aria-labelledby` apontando para o `.zt` (dar `id`);
  - em `.zres`, `role="group" aria-label="Resultado do período N"`;
  - nos pseudo-elementos, texto alternativo vazio: `content:"✎" / ""` e `content:"=" / ""` (Chrome 77+, Safari 17.4+, Firefox 128+; em navegadores antigos o CSS é ignorado). Como reserva, trocar o pseudo-elemento por `<span aria-hidden="true">`.

### C9 — Média — `zonear()` desfaz layouts de contêineres que já tinham grade ou flex
- **`.casehead`:**
  - **Evidência:** `ev-subnav-casehead-1280.png` e `e-casehead-m-light.png`. A 1280 px, "Segurado" (Homem/Mulher) ocupa 1174 px de largura. Os blocos ficam colados, sem espaço entre o campo, o rótulo seguinte e os botões. Medido: `display:block`, `h=267`; antes era a grade `2fr .6fr auto`.
  - **Causa:** `.zona.zself{display:block}` (css:831, especificidade 0,2,0) vence `.casehead{display:grid}` (css:117).
- **Perfil, "Timbrado":**
  - **Evidência:** `ev-perfil-1280.png`. O `fieldset.fr` vira `display:block`, os rádios ficam empilhados a 22 px um do outro e o axe aponta `target-size` (sério) em `#tb-simples`, `#tb-proprio` e `#tb-grahl` (18×18 px, sobrepostos).
- **Critério:** 2.5.8 (no Perfil).
- **Correção:**
  - trocar por `.zona.zself:not(.casehead):not(.fr):not(.fields):not(.rdbar){display:block}`;
  - ou não forçar `display` em `.zself`; nesse caso, `.zona.zself > .zt{grid-column:1/-1}` resolve o título na grade;
  - no `.fr`: `.zona.fr{display:flex; flex-wrap:wrap; gap:8px 18px}`.

### C10 — Média — Navegação de 5 passos espremida em telas médias e largas
- **Evidência:**
  - `ev-subnav-casehead-1280.png` e `e-subnav-1280.png`: "Simulação / de / enquadramento", "Resultado / da / simulação" e as descrições uma palavra por linha;
  - os cartões têm 237 px de altura de 1100 a 1440 px;
  - o selo `.sn-b` continua em "JetBrains Mono" (`sn.js`), então a correção V21 não pegou: outra regra vence `.sn-b{font-family:var(--f-body)}`.
- **Causa:** a correção V16 (`repeat(5,minmax(0,1fr))` a partir de 1100 px) com número, texto e selo lado a lado em cerca de 233 px.
- **Correção:** dentro do cartão, pôr o selo abaixo do título (`.subnav a{flex-wrap:wrap} .sn-b{order:3; margin-left:32px}`) ou esconder a descrição `<small>` a partir de 1100 px. Para o V21, usar `.subnav .sn-b{font-family:var(--f-body)!important}` ou achar a regra que o sobrepõe.

### C11 — Baixa — Campos da mesma linha em alturas diferentes
- **Evidência:** `ev-caso-campos-1280.png`. "Agente nocivo" fica cerca de 32 px acima de "Início"/"Fim". "Como a medição foi informada" fica acima de "Jornada Te", porque um tem a dica "Onde encontrar" (2 linhas) e o outro não. A causa é `.fields{align-items:start}`, da correção T6.
- **Correção:** `label.f{display:grid; grid-template-rows:auto 1fr auto auto}` com a dica `.onde` em `min-height:2.6em` dentro das grades `.fields`. Outra opção é alinhar os campos pela base e deixar as mensagens de validação fora do fluxo.

### C12 — Baixa — Barra de peso invisível no tema escuro
- **Evidência:** `e-a15-1-d-dark.png` e `contrast.js`: barra #06101E (`--band`) sobre trilho `--surface-2` dá **1,25:1**. No tema claro dá 9,7:1.
- **Correção:** `.pbar i{background:var(--in-acc)}`, que no escuro é #8FB4E8. O percentual em texto continua sendo a informação principal (`aria-hidden` está correto).

### C13 — Baixa — Resultado dentro da zona "Seus dados"
- **Onde e evidência:**
  - Anexo 1 (`e-a15-1-d-dark.png`): a tabela NPS com "Tempo máximo", "Dose parcial", "Peso na dose" e a frase "responde por 55% da dose";
  - Anexo 8, "Por equipamento" (`e-a15-8-equip-d-light.png`): "Pontos" e "Peso".
  - Os dois ficam dentro da zona azul de entrada, porque `zonear()` corta no último campo, que é "Incerteza" no Anexo 1.
- **Correção:** mover `pesoNota()` e a frase para depois do último campo. Ou então marcar essas colunas como resultado (`<td class="out">` com fundo neutro). A alternativa é aceitar a divisão e documentar.

### C14 — Baixa — Instruções repetidas em cada período
- **Evidência:** o mesmo texto de 3 linhas aparece em cada um dos 5 `article.row` (`ev-caso-resultado-1280.png`). Em 390 px a página do caso tem 15.264 px de altura.
- **Correção:** mostrar a instrução só no 1º período ou no `.casehead`, e nos demais deixar só o "Onde encontrar".

### C15 — Baixa — "Ocultar instruções" também esconde "Onde encontrar"
- **Evidência:** depois de ocultar, `onde count 0` (`kb.js`), porque `marcaOnde` retorna cedo quando `instrOff()`. O botão tem 95×18 px (`zoom.js`).
- **Correção:** separar as duas preferências, ou mudar o rótulo para "Ocultar instruções e dicas". Dar ao botão `padding:4px 6px` para chegar a 24 px de altura.

### C16 — Baixa — Painel CNIS e lista de conferência
- O painel "Importar vínculos do CNIS" (`e-cnis-m-light.png`, `k-cnis-d-light.png`) é uma área de digitação fora do padrão azul "Seus dados". A tabela "Incluir / Seq. / Empregador…" exige rolagem horizontal em 390 px, mas a sombra de rolagem aparece.
- "Conferência do PPP" usa `list-style:"☐  "` (`e-pontos-d-dark.png`). Parece checklist interativo, e o leitor de tela pode ler "caixa de votação".
- **Correção:** aplicar `.zona` ao `.cnisbox`. Na conferência, usar checkboxes reais (sem salvar, ou salvando no caso) ou o marcador "•" com o título "Itens a conferir".

### C17 — Baixa — Quebras na folha de consulta do caso
- **Evidência:** `ev-print-caso-p2.png` e `hc-3.png`. O título "Memória de cálculo" fica no pé da página 2 com só o item 01; os itens 02 a 05 vão para a página 3. "Pontos de atenção" fica a cerca de 4 px do parágrafo anterior.
- **Correção:** `.pbody h2{break-after:avoid; margin-top:14px}` e `.pbody ul.mem{break-inside:avoid-page}` (ou `orphans:3`).

### C18 — Baixa — Nome do equipamento cortado (Anexo 8)
- **Evidência:** `e-a15-8-equip-d-light.png` ("Pá carregadeir") e `e-a15-8-equip-m-dark.png` ("Pá carrega").
- **Correção:** `table.calc td:first-child input{min-width:16ch}`, ou `textarea rows=1` com quebra automática.

### C19 — Baixa — Rótulo do protetor auditivo no celular
- **Evidência:** `ev-instr-caso-390.png` (3ª coluna): "Protetor auditivo informado" e "(considerado a partir de 03/12/1998)" em duas colunas estreitas. A correção V26 (`.cb > span small{display:block}`) não cobre esse marcador; no desktop está certo.
- **Correção:** `.cb{flex-wrap:wrap} .cb > span{flex:1 1 0; min-width:0}`, com o complemento como `<small>`.

---

## Verificado e OK

- **Rolagem horizontal:** zero em todas as rotas, nas larguras de 390, 768 e 1280 px, nos dois temas e com 200 % de zoom. Nenhum filho vaza das zonas `.zona`/`.zres`, fora as tabelas em `.scrollx`.
- **axe:** sem violações nas telas novas, exceto `target-size` no Perfil (C9) e `empty-table-header` (A11Y-18, aberto). `color-contrast` passou em todos os estados nos dois temas. Em `casos-teste.html` não houve violações nos dois temas ("20 de 20 casos").
- **Contraste dos elementos novos:**

  | Elemento | Claro | Escuro |
  |---|---|---|
  | `.zt` "Seus dados" | 10,1:1 | 7,3:1 |
  | `.onde` | 6,2:1 | 8,3:1 |
  | `.obr` | 6,7:1 | 6,7:1 |
  | `.instr` (texto) | 17:1 | 14,8:1 |
  | "Ocultar instruções" | 6,1:1 | 7,5:1 |
  | "Mostrar instruções" | 5,3:1 | 6,6:1 |
  | Selo "conferida em" | 6,1:1 | 7,1:1 |
  | Rodapé com a versão | 5,5:1 | 7,8:1 |
  | Pontos de atenção | 14,8:1 | 11,5:1 |

  A borda esquerda da zona tem 8 a 11:1, então a zona é reconhecível mesmo com fundo de 1,03 a 1,18:1.
- **Digitação nas zonas:** foco e posição do cursor se mantêm a cada tecla (inclusive em campos sem `id`, na tabela NPS e na tabela de equipamentos). A classe `vazio` é atualizada em tempo real; só o estilo falha (C3). O tracejado não aparece na impressão porque os campos viram texto (`inputs:0` no `#printroot`).
- **Folha impressa:** os títulos "Seus dados" e "Resultado", "obrigatório" e "Onde encontrar" **não** saem em nenhuma folha (`pdftotext` em todos os PDFs). Fundo e borda das zonas não aparecem, inclusive com o tema escuro ativo (`print-caso-dark.pdf`, `print-insal-a1-dark.pdf`). A exceção é a instrução (C2).
- **Folha do caso** (`print-caso.pdf`, A4 paisagem, 3 páginas): sai com quadro de períodos, totais, "Pontos de atenção", "Memória de cálculo", fórmulas e aviso final. Cabeçalho simples por padrão (V4 corrigido). A tabela cabe na folha (V1 corrigido para o caso). As células não têm grafismo atrás.
- **Ficha de calor impressa:** traz a tabela eSocial (Tabela 24, com a fonte "conferida em 01/12/2026") e o roteiro de quesitos.
- **Selo "conferida em" das teses:** legível e com quebra correta (`e-tese-d-light.png`). Botões das teses alinhados ao pé (V14 corrigido).
- **Rodapé:** "Caracterizador Pericial, versão 37 de 01/12/2026", com link para os casos de teste (`e-footer-m-light.png`).
- **Ficha rápida do Anexo 11** (`e-a11ficha-*.png`) e Anexo 8 "Por equipamento": legíveis nos dois temas.
- **Correções anteriores que se mantêm:**
  - A11Y-01: as abas de anexo e os agentes mantêm o foco;
  - A11Y-02: "Remover" leva o foco a "Desfazer (Ctrl+Z)";
  - A11Y-05 fora das zonas: `--field-line` 3,46:1;
  - A11Y-06: o foco na faixa usa dourado;
  - A11Y-12: `document.title` por seção;
  - A11Y-16: há link "Pular para o conteúdo";
  - T4: `aria-live` em `#totbar` e `#res-N`;
  - COMP-01: aparece a nota "Lida como …" ao lado das datas (o navegador mostra mm/dd/aaaa com a interface em inglês, e a nota esclarece);
  - V10: o botão primário no escuro usa dourado.

## Correções anteriores que não se mantêm ou estão parciais

- A11Y-05: vale fora das zonas, mas regrediu dentro delas (C4).
- V21: o selo continua em fonte mono (C10).
- V26: certo no desktop, falha no celular (C19).
- A11Y-18: `<th>` vazio em "Comparar agentes" e no Anexo 11 continua.
- T3/A11Y-01 (padrão de devolver o foco): não foi aplicado aos botões novos (C6).

## Limites

Só o Chromium foi executado; Firefox e WebKit não foram testados. Os pseudo-elementos com texto alternativo (C8) dependem da versão do navegador. Não houve teste com leitor de tela real; a leitura foi inferida da árvore de acessibilidade do Chromium. A impressão foi gerada por `page.pdf`, que é o motor do Chrome; o Safari não aplica `@page size`, como já apontado em COMP-04.
