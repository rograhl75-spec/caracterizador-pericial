# Auditoria 5B: segurança, privacidade (LGPD), desempenho e offline/PWA

- Data: 01/12/2026. Commit auditado: `5a4ae37`. **Nenhum arquivo do repositório foi alterado.** Os testes que precisavam de arquivo modificado (P1) usaram uma cópia em `aud5/r5/site/`.
- Base de comparação: `docs/auditorias/2-seguranca-7-desempenho.md` (rodada 2, commit `eb0cc99`). Os achados de lá não são repetidos. Só aparecem para dizer se a correção se manteve ou se ainda há resíduo.
- Método: leitura do código e testes reais com Chromium e Playwright:
  - `file://` com a CSP do `index.html` ativa;
  - servidor local com gzip e `max-age=600`, que imita o GitHub Pages;
  - CDP para throttling de rede e CPU, cache e heap.
- Scripts e logs ficam em `(pasta de trabalho da auditoria)/r5/`:
  - `xss.js` e `xss.log`: varredura de XSS;
  - `s8.js`: nós de texto no `splitRows`;
  - `perf.js`, `perf2.log` e `mem.js`: desempenho;
  - `sw.js`, `sw.log` e `p1.js`: offline e service worker;
  - `gz-server.js`: servidor local;
  - `xss-backup.json`: backup forjado com payload em todos os campos.

## Resumo executivo

**Nenhum XSS nem injeção de HTML a partir de dado do usuário ou de arquivo importado.** A detecção não depende só de execução: o teste procura no DOM `#pwn`, `img[src=x]` e `[onerror]`/`[onload]`, inclusive no `#printroot`, e registra eventos `securitypolicyviolation`. Foram testados:
- Payloads `"'><b id=pwn>…<img src=x onerror=…>` e `</textarea><svg onload=…>`.
- Nome do caso, empresa e função:
  - digitados pela interface;
  - e em 33 casos importados por backup, um por agente, com o payload nos 45 campos de `d.*`, inclusive `nps`.
- Perfil (5 campos) e favoritos (chaves e notas).
- **Texto do CNIS**, com empregador chamado `<img src=x onerror=…><b id=pwn>` e `</textarea><svg onload=…>`: tabela do painel, períodos criados, Resultado e impressão.
- **Nomes de equipamento do Anexo 8** (`S.ins.vib`) e campos `nrr`/`inc` do Anexo 1: tela e impressão "insal".
- Pesquisa do Anexo 11, busca geral, filtros (Biblioteca, Função, Teses, Textos) e rotas de hash (`%` malformado, `__proto__`, `lib:`/`txt:` com payload).
- Quadro-resumo copiado e `casos-teste.html`.

Resultado: 0 nós injetados, 0 execuções, 0 violações de CSP e 0 erros de página. A CSP nova não quebrou nenhuma tela, nem a impressão.

**O texto colado do CNIS nunca é gravado nem enviado.** A busca dos marcadores (CPF, nome, nome da mãe) em todo o `localStorage`, antes e depois de "Adicionar", deu negativo. O texto também não entra no backup, porque `S.cnis` fica fora de `DB`. A única requisição externa da sessão foi o Google Fonts.

**O que piorou:**
1. **`zonear()` deixou o `render()` 40–60% mais caro nas telas com campos.** Na Simulação com 30 períodos, o render vai de 0,53 s para **0,83 s** em CPU 4×, com o layout incluído.
2. A carga inicial cresceu para **25 requisições e 330 KB gzip**, contra 284 KB antes. No 3G rápido o conteúdo aparece em **4,4 s**.

Os demais achados novos são baixos ou informativos.

| ID | Sev. | Título |
|---|---|---|
| R1 | Média (desempenho) | `zonear()` após cada `render()`: +56% na Simulação (0,53 → 0,83 s com 30 períodos, CPU 4×), +66% no Anexo 11 |
| R2 | Baixa (LGPD) | Painel do CNIS: verificação ortográfica ligada no textarea (Enhanced Spellcheck/Microsoft Editor podem enviar o texto), texto mantido na memória e no DOM depois de "Fechar"; política não menciona o CNIS |
| R3 | Baixa | Importação do CNIS sem limite: vínculos ilimitados num caso que, ao recarregar, é truncado em 200 períodos sem aviso; nome de empregador sem limite na tabela |
| R4 | Baixa (PWA) | `ARQUIVOS` sem `img/icone-apple-180.png` e `img/icone-maskable-512.png`; fallback de navegação serve `index.html` em caminhos aninhados (página quebrada); nenhum teste confere a cobertura de `ARQUIVOS` |
| R5 | Baixa (desempenho) | Primeira carga: 25 req., 330 KB gzip (+16%), conteúdo em 4,4 s (3G rápido) / 15,3 s (3G lento); `biblioteca.js` e o logo PNG de 61 KB continuam na carga inicial |
| R6 | Baixa | Diálogo `confirm()` da restauração mostra `perfil.nome` do arquivo sem limite nem limpeza (texto forjado num diálogo nativo) |
| R7 | Informativa | `renderAlertas`: `brData(a.data)` sem `esc()` (sink latente; dado vem do robô) |
| R8 | Informativa | Chave `cp-instr` fora do prefixo `caracterizador:` e não apagada por "Apagar todos os meus dados" |

Resíduos da rodada 2 ainda abertos (detalhes no fim): S4 (origem `github.io` compartilhada), P5 (Google Fonts antes do aceite), P6 (cache cresce com query string), S8 (`splitRows`, ainda latente), S9 e S3 parciais, L1 parcial, aviso de "nova versão" ausente, CSP ausente em `termos.html`/`privacidade.html`.

---

## Achados novos

### R1. `zonear()` encarece cada `render()` (Média, desempenho)

**Onde:**
- `js/app.js:1169-1186` (`zonear`, `marcaObrig`, `marcaOnde`, `zonaTopo`/`instrHtml`).
- Chamado em `render()` (`js/app.js:1188`) depois de `renderInterno()`.

**Evidência** (`perf.js` e `mem.js`, servidor com gzip, viewport de 390 px):
- Mediana de 8 execuções intercaladas, "com" e "sem" `zonear` (substituído por função vazia).
- O tempo medido inclui o layout forçado (`render(); document.body.offsetHeight`).

| Tela | Nós em `#main` | 1×: com / sem / só `zonear` (ms) | 4×: com / sem / só `zonear` (ms) |
|---|---|---|---|
| Simulação, caso de 30 períodos (283 KB de HTML) | 5.098 | 175 / 119 / 75 | **828 / 531 / 341** |
| Simulação, caso exemplo (5 períodos) | 888 | 20 / 13 | 101 / 62 |
| Anexo 11 (Quadro 1 com ficha) | 2.212 | 72 / 59 / 10 | **128 / 77 / 42** |
| Periculosidade | 505 | 8,5 / 5,5 | 37 / 23 |
| Anexo 1 / Anexo 8 | 233–307 | 5 / 4 | 19–25 / 14–18 |
| Biblioteca, Teses, Início, Resultado | — | sem diferença (não há zonas) | sem diferença |

**Causa:**
- A zona é montada por pós-processamento do DOM recém-criado. Isso move os filhos para um `div` novo e insere `.instr`, `.zt`, `<em class="obr">` e `<small class="onde">` com `insertAdjacentHTML`, um a um.
- Para cada `label.f` roda uma lista de 30 regex (`ONDE.find`), e o layout inteiro é invalidado de novo.
- Na Simulação são 31 zonas. No Anexo 11, a tabela do Quadro 1 (cerca de 2 mil nós) é movida para dentro da zona.

**Impacto:**
- Uma tarefa longa de cerca de 0,8 s num celular intermediário a cada render completo da Simulação.
- O render completo é disparado por estas ações:
  - adicionar ou limpar período;
  - trocar o agente, o modo do ruído (`d.mr`), o regime (`d.regime`) ou o EPI (`d.epiu`);
  - abrir ou fechar o painel do CNIS;
  - **cada clique nas caixas "Incluir" do CNIS** (`js/app.js:2048` chama `render()` completo).
- A digitação não piorou, porque usa `refreshCaso` (atualização parcial): 30–60 ms por tecla em 4×.

**Correção proposta:**
1. Gerar a zona já no template, na string HTML (`zonaTopo` + abertura e fechamento do `div.zona`/`div.zres` nas funções que montam `.simbox`, `article.row`, `#calcbox` e `#pperic`). Sai a mutação pós-render; o texto do `ONDE` e o "obrigatório" podem entrar em `fld()`/`iin()` pelo rótulo (o mesmo regex, uma vez por campo, sem consultar o DOM).
2. Se mantiver o pós-processamento:
   - montar com `DocumentFragment`;
   - memorizar o resultado de `ONDE`/`OBRIG` por texto de rótulo (`Map`);
   - não mover a tabela do Quadro 1 para dentro da zona (`pula` para `.a11wrap`);
   - rodar `zonear` só no contêiner alterado.
3. Para a caixa "Incluir" do CNIS, atualizar só o botão "Adicionar N períodos", sem `render()`.
4. Para casos longos, usar `content-visibility:auto; contain-intrinsic-size` em `article.row`, ou recolher os períodos fora da tela.

### R2. Painel do CNIS: verificação ortográfica, retenção do texto e política (Baixa, LGPD)

**Onde:** `js/app.js:262-275` (`cnisHtml`), `:1270-1273` e `:2044-2048`; `privacidade.html`.

**Evidência** (`xss.js`):
- O `textarea#cnis-txt` não tem `spellcheck`, e `el.spellcheck === true` (atributo `null`, sem `autocomplete="off"`).
- O texto colado do CNIS traz CPF, NIT, nome da mãe, todos os vínculos e remunerações. Com "Verificação ortográfica aprimorada" do Chrome ou o Microsoft Editor do Edge ligados, o navegador envia o conteúdo do campo aos servidores do Google ou da Microsoft. Isso contraria a frase da tela "nada é enviado", embora quem envie seja o navegador, não o app.
- Ao clicar em "Fechar" ou trocar de aba, `S.cnis.txt` continua na memória (verificado: `true`). Ao reabrir, o texto volta para o `textarea` pelo `esc(c.txt)` do render.
- O texto só é descartado em "Adicionar" (`S.cnis=null`) ou ao recarregar a página.
- A política de privacidade não cita a leitura do CNIS nem a área de transferência: o usuário copia o extrato inteiro do PDF, e ele fica no clipboard do sistema, às vezes sincronizado na nuvem (Windows, iOS/macOS).

**Correção proposta:**
- No `textarea`: `spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"`, além de `data-gramm="false"` e `data-lt-active="false"`, contra extensões de correção que enviam texto.
- Ao fechar o painel, ao trocar de rota (`route()`) e depois de "Ler vínculos", limpar `S.cnis.txt` e manter só a lista reconhecida.
- Na política, §1 ou §2: "a leitura do extrato do CNIS é feita no navegador; o texto colado não é gravado; recomenda-se limpar a área de transferência depois de colar, porque o extrato contém CPF, NIT e nome da mãe".
- Mostrar no painel um aviso curto: "Desative extensões de correção ortográfica".

### R3. Importação do CNIS sem limite (Baixa, robustez)

**Onde:** `js/cnis.js:10-36`; `js/app.js:271` e `:1273`; `limpaCaso` (`js/app.js:36`) corta em 200 períodos.

**Evidência:**
- `cnisLer` com 20.000 vínculos (2,5 MB de texto) termina em 66 ms e devolve 20.000 itens. O app renderiza uma tabela de 20 mil linhas e "Adicionar" faz `push` de todos em `S.caso.rows`, sem limite.
- Ao recarregar, `limpaCaso` faz `.slice(0,200)`: **os períodos excedentes somem sem aviso**.
- O mesmo vale para "Adicionar período", que não tem teto.
- O nome do empregador é limitado a 200 caracteres só ao adicionar. Na tabela do painel, a primeira linha do bloco pode ter qualquer tamanho (teste com 5.000 caracteres), porque o limite `cur.length<600` vale só para as linhas de continuação.
- Regex sem backtracking catastrófico: as entradas patológicas levaram de 23 a 46 ms.

**Correção proposta:**
- Limitar a 200 o total de períodos do caso (o mesmo número do `limpaCaso`), com mensagem: "O caso tem o máximo de 200 períodos; crie outro caso".
- Na leitura, cortar `empresa` em 200 caracteres (`nome.slice(0,200)`) e a lista em, por exemplo, 150 vínculos.

### R4. Service worker: ícones fora do precache, fallback em caminho aninhado e falta de teste de cobertura (Baixa, PWA)

**Onde:** `sw.js:6-12` e `:51-56`; `index.html:16-17`; `manifest.webmanifest`.

**Evidência** (`sw.js`, offline depois da instalação):
- Todas as 14 rotas abriram sem conexão: Início, Função, as 5 subtelas de Aposentadoria, Insalubridade, Periculosidade, Teses, Biblioteca, Textos, Histórico e Perfil.
- Também abriram offline `casos-teste.html` ("20 de 20 casos com o resultado esperado"), `termos.html`, `privacidade.html`, `index.html?utm=x` e a impressão com o timbrado da marca.
- O cache `caracterizador-v37` tem 36 entradas, 1,11 MB (uso de armazenamento: 2,3 MB).
- **`VERSAO` (`v37`) coincide com `APP_VERSAO.n` (37)**, e o teste `motor.test.mjs:219` confere isso.
- Conferência automática dos `src`/`href` locais dos 4 HTML e do manifest contra `ARQUIVOS`:
  - **faltam `img/icone-apple-180.png`** (`index.html:16`) **e `img/icone-maskable-512.png`** (manifest);
  - todos os scripts e CSS de `index.html` e `casos-teste.html` estão listados, e nenhum item de `ARQUIVOS` deixa de existir.
- Sem conexão, uma navegação para um caminho fora do cache recebe `index.html` (`req.mode==='navigate'`). Em caminho aninhado, como `…/img/icone-apple-180.png` aberto como página ou `…/x/y`, os caminhos relativos quebram (`img/css/estilo.css`, `img/js/compat.js`… dão `ERR_FAILED`) e a página fica sem estilo e sem script.
- **P1 da rodada 2 corrigido e confirmado** (`p1.js`, `dados/alertas.js` atrasado 7 s):
  - o primeiro reload serviu a cópia em 5 s;
  - o cache foi atualizado em segundo plano quando a resposta chegou;
  - o segundo reload já mostrou o conteúdo novo.

**Correção proposta:**
- Acrescentar os dois ícones a `ARQUIVOS` e mudar `VERSAO`.
- No fallback, só servir `index.html` quando `url.pathname` estiver na raiz do escopo (`new URL(self.registration.scope).pathname`). Em outros casos, uma resposta 404 simples.
- Criar um teste em `tests/` que leia os 4 HTML e o manifest, extraia os `src`/`href` locais e exija que todos estejam em `ARQUIVOS`. Esse é o tipo de erro que quebra o offline sem ninguém notar.

### R5. Primeira carga maior (Baixa, desempenho)

**Evidência** (`perf.js`; servidor com gzip, cache desabilitado, SW bloqueado, Google Fonts bloqueado):

| Condição | Req. | Bytes (gzip) | FCP (só o cabeçalho) | DCL (conteúdo) | load |
|---|---|---|---|---|---|
| Sem limite, 1× | 25 | 330.192 | 44 ms | 106 ms | 111 ms |
| Sem limite, 4× | 25 | 330.192 | 68 ms | 233 ms | 254 ms |
| 3G rápido, 4× | 25 | 330.192 | 1.312 ms | **4.441 ms** | 5.358 ms |
| 3G lento, 4× | 25 | 330.192 | 4.456 ms | **15.306 ms** | 18.547 ms |

**Comparação com a rodada 2** (21 req., 284 KB, conteúdo em 3,5 s e 12,1 s):
- O `defer` foi aplicado (P2, item 1) e o FCP do cabeçalho melhorou.
- Mesmo assim, o conteúdo só aparece no DCL, depois do último script.
- O total cresceu, principalmente por causa de `app.js`: 241 → 300 KB bruto, 80 → 100 KB gzip.

**Continuam na carga inicial:**
- `dados/biblioteca.js` (52,6 KB gz), mais `textos.js`, `in128-artigos.js` e `historico-nr.js`, que só a Biblioteca e a busca usam;
- `img/logo-grahl.png`, com 61,6 KB, exibido a 34 px de altura;
- Google Fonts (~112 KB de terceiro).

Heap depois da carga: 9,5 MB. Não há vazamento: 300 renders alternando telas levaram o heap, depois do GC, de 2,5 para 2,9 MB, com os listeners estáveis em 70.

**Correção proposta:** a da rodada 2 (P2, itens 2–4, e P5):
- carregar sob demanda os quatro arquivos da Biblioteca;
- minificar e concatenar com `esbuild --minify` (estimativa: cerca de −30% no JS);
- logo em WebP ou SVG com menos de 10 KB;
- fontes self-hosted.

### R6. `confirm()` da restauração com texto do arquivo (Baixa)

- **Onde:** `js/app.js:1422`, `confirm('O backup tem o perfil de '+(o.perfil.nome||'outra pessoa')+'. Substituir…')`.
- **Evidência:** o `perfil.nome` do arquivo entra no diálogo nativo **antes** do `txtOk`: sem limite, com quebras de linha. Um backup forjado pode mostrar no diálogo do navegador um texto longo com instruções falsas, por exemplo "…Clique OK para validar sua licença".
- **Correção proposta:** `txtOk(o.perfil.nome,80).replace(/[\r\n\u0000-\u001f‪-‮⁦-⁩]/g,' ')` antes de montar a mensagem.

### R7. `brData(a.data)` sem `esc()` nos alertas (Informativa, defesa em profundidade)

- **Onde:** `js/app.js:2002` (`item` em `renderAlertas`) e `:1983` (`brData` não escapa).
- **Evidência:** um alerta forjado com `data:'2026-12-01"><b id=pwn>'` injetou 3 nós no `#alertas` (`xss.log`, linha "alertas com título/url/nota hostis"). Título, nota, fonte e URL estão corretos: escapados, com `safeUrl`, e o `javascript:` foi descartado, com o link trocado pela URL da fonte.
- **Risco:** só o robô (`data: HOJE`) ou um commit escrevem `alertas.js`, então não é explorável hoje. Mas o arquivo é gravado automaticamente na `main`.
- **Correção proposta:** `esc(brData(a.data))` ou `dataOk(a.data)`. Vale também para `brData(f.conferido)` em `fontesHtml`.

### R8. Preferência `cp-instr` (Informativa, LGPD e consistência)

- **Onde:** `js/app.js:1120`, `:1257` e `:1507`.
- A chave `cp-instr` não segue o prefixo `caracterizador:` e não é removida por "Apagar todos os meus dados". Não é dado pessoal, mas a política promete que esse botão remove os dados e preferências do app.
- **Correção proposta:** renomear para `caracterizador:instr` (lendo a antiga uma vez) e incluí-la na lista do botão.

---

## Situação dos achados da rodada 2

| ID | Situação | Observação |
|---|---|---|
| S1 (prototype pollution e DoS) | **Corrigido** | `DB.casos = Object.create(null)`, `idOk`, `limpaCaso`/`dOk`/`txtOk`/`dataOk`, `favLimpo`, perfil importado só com 6 campos, `render()` com `try/catch`. Backup com 33 casos hostis: sem erro e sem tela em branco |
| S2 (alerta com URL externa) | **Corrigido** | `normUrl` no robô e `safeUrl` no app (`javascript:` e domínios de fora viram texto); título limpo e limitado. Resíduo: R7 |
| S3 (cadeia de suprimentos) | **Parcial** | Agora há lockfile, `npm ci --ignore-scripts`, actions por SHA e `persist-credentials:false`. Resíduo: o passo "Verificar fontes oficiais" recebe `GITHUB_TOKEN` (job com `contents: write`) no mesmo processo que importa o SDK. Separar em dois jobs (monitor com `contents: read`, `issues: write`; commit sem npm) |
| S4 (origem compartilhada) | **Aberto** | Sem `CNAME`. Tem mais peso agora que o app recebe o extrato do CNIS (o texto não é gravado, mas os casos sim) |
| S5 (CSP) | **Corrigido em `index.html` e `casos-teste.html`** | Nenhuma violação em todas as telas e na impressão. `termos.html` e `privacidade.html` continuam sem meta CSP (páginas sem script: risco mínimo) |
| S6 (`%` malformado) | **Corrigido** | `decodificar` com `try` |
| S7 (destaque corrompendo marcação) | **Corrigido** | `marcar()` trabalha sobre o texto original e une os intervalos |
| S8 (`splitRows`) | **Aberto, latente** | `js/app.js:1346` ainda faz `out.push(ch.textContent)`. `s8.js`: nos 33 casos hostis, em todas as fichas, em 13 anexos (com `vib` hostil) e na NR-16, nenhum nó de texto solto chegou ao `splitRows`. Trocar por `esc(ch.textContent)` |
| S9 (Issue e crescimento) | **Parcial** | `limpaTitulo` remove `@`, crases e colchetes. Abertos: `a.analise` (saída do modelo a partir da página externa) vai crua para a Issue (`monitor.mjs:120`), permitindo @menções e links; sem limite de alertas novos por execução; `alertas.js` e o histórico do repositório publicam nomes de pessoas de atos de pessoal do DOU (ex.: alerta `b502d085ae6e`). Neutralizar `@` em `analise`, limitar a cerca de 20 por fonte e por execução e, nos alertas revisados, apagar `analise` e o título com nome de pessoa |
| S10 (diversos) | **Parcial** | Limite de 20 MB na importação, aceite não importado, `noopener` em todos os `_blank`, CAEPI em https. Abertos: sem limite de número de casos importados; 15 links `http://www.planalto.gov.br` e 1 `http://www.protecao.com.br` em `dados/biblioteca.js` |
| P1 (SW em rede lenta) | **Corrigido** | Confirmado com resposta atrasada (R4). Ainda sem aviso de "nova versão disponível" (`controllerchange`/`waiting`) e sem atualização atômica do conjunto `app.js` + `dados/*.js` |
| P2 (scripts síncronos) | **Parcial** | `defer` aplicado; o resto segue aberto (R5) |
| P3 (timbrado) | Não reauditado | Fora do foco desta rodada |
| P4 (filtro da Biblioteca) | **Corrigido** | Debounce de 220 ms: 14–20 ms por tecla em 4× (antes 38–463 ms) |
| P5 (Google Fonts) | **Aberto** | Ainda carregado antes do aceite (IP enviado ao Google); a CSP o permite |
| P6 (cache com query string) | **Aberto** | 10 `fetch('dados/biblioteca.js?v=i')` levaram o cache de 36 para 46 entradas |
| L1 (textos LGPD) | **Parcial** | Corrigidos: timbrado fora do backup e aceite não importado. Abertos: identificação do controlador e do encarregado, bases legais, lista das chaves gravadas, transferência internacional (Fonts) e o CNIS (R2) |

---

## Verificado e correto nesta rodada

**`zonear()`, instruções e "Onde encontrar":**
- Os textos inseridos vêm de constantes (`INSTR_*`, `ONDE`) e passam por `esc()`.
- `cp-instr` só aceita `'0'`/`'1'` (vem de `data-instr` fixo).
- Nenhum dado do usuário entra em `zonaTopo`.

**CNIS (`js/cnis.js` e painel):**
- Leitura 100% local: nenhuma requisição foi feita.
- O texto nunca vai ao `localStorage` nem ao backup.
- Nome, documento e sequência do empregador escapados na tabela.
- O `textarea` re-renderizado com `esc()`: o `</textarea>` no texto não fecha o elemento.
- Datas validadas (`cnisIso`/`cnisFimMes`) e empresa cortada em 200 caracteres ao adicionar.
- Regex lineares (2,5 MB em 66 ms).

**Anexo 8 e Anexo 1:**
- Nomes de equipamento escapados em `value="…"` e em `pesoNota`.
- Na impressão, `freeze()` troca os inputs por `span.textContent`.
- `nrr`/`inc` são numéricos (`num()`) ou escapados.
- `S.ins` não é persistido.

**Impressão e folha de consulta:**
- `reportCaso` e `memoriaCalculo` escapam nome, empresa, função e os valores de `d.*` (`esc(dados.join('; '))`).
- `pontosAtencao(c,true)` não injetou nada nos 33 casos.

**Biblioteca, quesitos e fontes:**
- `dados/quesitos.js` é escapado na lista. "Copiar quesitos" só usa `writeText`/`execCommand('copy')`, sem ler a área de transferência.
- `dados/a11-ficha.js`: CAS, LINACH, Anexo IV e Tabela 24 escapados.
- Links do `ESOCIAL24_FONTE` em https, com `esc` e `rel="noopener"`.
- Alertas: título sem caracteres de controle ou bidi e limitado a 160, nota escapada, `safeUrl`.
- `fontesHtml`: nome, versão e URL escapados.

**`casos-teste.html`:**
- CSP própria sem violações; `esc()` local.
- Funciona offline e mostra 20 de 20 casos com o resultado esperado.

**Importação e restauração:**
- Ids validados.
- `alterado` não string é descartado no recarregamento.
- Datas exibidas por `toLocaleDateString`.
- Perfil limitado a 200 caracteres por campo.
- Sem `aceite`/`tour`/imagens.

**Sem vazamento de memória:** 300 renders mantiveram o heap estável (2,5 → 2,9 MB depois do GC).

**Workflow:**
- `testes.yml` só lê o repositório.
- Nenhum `${{ }}` vindo de dado externo em `run:`.
- O push usa o token só na URL do passo de gravação.
