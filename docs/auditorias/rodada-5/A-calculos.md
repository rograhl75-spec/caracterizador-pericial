# Auditoria 5-A — Cálculos e regras (Caracterizador Pericial)

Repositório: `/home/user/caracterizador-pericial` (HEAD `5a4ae37`). Nenhum arquivo do repositório foi alterado.
Base anterior: `docs/auditorias/1-calculos.md` (152 verificações, F1 a F13, V1 a V11).

Método: recálculo independente (fórmulas próprias) e comparação com o app. O motor e os dados foram rodados em Node (vm, via `tests/carregar.mjs`). As calculadoras de `js/app.js` foram rodadas no Chromium (Playwright), chamando `calcIns`, `calcCalorRes`, `situacaoTempo` e `pontosAtencao` na própria página. Os códigos da Tabela 24 foram conferidos na página oficial do eSocial (leiaute S-1.3, NT 08/2026), baixada em 01/12/2026.

Scripts nesta pasta (`aud5/`): `p1.mjs` (TE, IBUTG, calor, frio, vibração no motor), `p2.mjs` (CAS e Anexo IV do Anexo 11), `p3.mjs` (LINACH), `p4.cjs`/`p6.cjs` (CNIS), `p5.mjs` (num e ruído), `sonda.cjs` + `e1.js` (Anexo 1), `e2.js` (Anexos 3 e 8), `e3.js` (data prevista, pontos de atenção, TE na tela), `casos.cjs` (casos-teste.html).

Testes do repositório: `node --test tests/*.test.mjs` → 65 de 65 passam. `casos-teste.html` → 20 de 20.

---

## Resumo dos achados

| # | Severidade | Tema | Onde |
|---|---|---|---|
| A1 | **Alta** | "Golpes/min > 120", um campo de antes de 1997, enquadra como perfuratriz/martelete de 1997 em diante | `js/motor.js:190` (`mart`) |
| A2 | Média | Anexo 8: aren 1,14 dá "Enquadra" no modo laudo e "Não enquadra" no modo por equipamento (e o motor dá E) | `js/app.js:778-781` × `:771`; `js/motor.js:206` |
| A3 | Média | TE pela fórmula fica cerca de 0,3 °C acima do nomograma perto da saturação, justo no limite de 28 °C | `js/motor.js:50` (`teFormula`) |
| A4 | Média (verificar) | O botão "Usar TE" ignora o calor radiante (TEC) mesmo com tg muito acima do tbs | `js/app.js:158-168` |
| A5 | Média | Frio < 12 °C sem exigir fonte artificial; sem arredondar; sem faixa física | `js/motor.js:250-254`, `FAIXAS_D` |
| A6 | Média | CNIS: vínculo sem data de fim recebe uma data de outro bloco (CPF, contribuinte individual, rodapé) | `js/cnis.js:13-31` |
| A7 | Média (verificar) | Data prevista e "atingido" usam T × 365 dias, cerca de 6 dias antes dos T anos civis | `js/app.js:224-233` |
| A8 | Média | Ficha do Anexo 11: compostos de cloro, bromo e fósforo, inclusive o tricloroetileno (LINACH Grupo 1), aparecem como "não citados no Anexo IV" | `js/app.js:799-803`, `dados/a11-ficha.js` |
| A9 | Baixa | Anexo 1, NPS: sem nenhuma linha válida, o resultado é "Não enquadra" em vez de "Dados insuficientes" | `js/app.js:727-733` |
| A10 | Baixa | O NRRsf aceita valor negativo ("protetor" que aumenta o nível) | `js/app.js:699-704` |
| A11 | Baixa | TE: tbu impossível para o tbs dá UR 0% e TE sem aviso | `js/motor.js:48` |
| A12 | Baixa | Quadro 2 original: M ≤ 0 ou negativo cai na linha de 175 kcal/h | `js/motor.js:167`, `js/app.js:746` |
| A13 | Baixa | gpm e temperatura do frio comparados sem arredondar a 0,1 ("12,0 °C < 12 °C") | `js/motor.js:197, 253` |
| A14 | Baixa | Pontos de atenção: a nota "Lavg entre 85 e 90" usa o valor bruto e ignora os modos dose e NPS; frio com temperatura informada recebe "condição não marcada" | `js/app.js:247, 254` |
| A15 | Baixa | A ficha do calor diz que céu aberto a partir de 2019 é "controverso", mas o motor dá N | `dados/normas-base.js:71` × `js/motor.js:182` |
| A16 | Baixa | Anexo 8 por equipamento: horas sem validação (30 h, 120 "h") | `js/app.js:766-768` |
| A17 | Baixa | O caso público de TE só confere a fórmula com ela mesma | `js/casos.js` (CASOS_FORM, "te") |
| A18 | Baixa | F13 continua: "23 a 12 m 4 d" agora aparece também na data prevista | `js/motor.js:325` (`amd`) |
| V-a | Verificar | Calor antes de 1997 com TE ≤ 28 e IBUTG > 28: o INSS (art. 293, I, a) fala em "acima de 28 °C" e em "enquadramento mais favorável" | `js/motor.js:157` |
| V-b | Verificar | Vibração: o art. 296, III, faculta a NHO-09/10 a partir de 10/09/2012; não há corte nessa data | `js/motor.js:87` |

Falhas da auditoria 1 que continuam corrigidas: F1, F2, F3, F4, F5, F6, F7, F9, F10, F11 e F12. F8 foi mitigada (há uma nota explicando a diferença). V1 foi atenuada: o texto agora cita o Tema 555, mas o status continua N. F13 continua aberta (A18).

---

## Achados em detalhe

### A1 — Alta. "Golpes/min > 120" vira "perfuratriz ou martelete" depois de 1997
- **Onde:** `js/motor.js:190`: `mart=!!d.martelete||(gpm!==null&&gpm>120)`, usado em todos os trechos (linhas 199-210).
- **Evidência:** vibração de 1990 a 2016, `{gpm:150}`, "martelete" desmarcado:
  - 1990 a 05/03/1997: E/E (Decreto 53.831/64, 1.1.5). Correto.
  - 06/03/1997 a 12/08/2014: obtido **E/E**, "Atividade descrita no 2.0.2 (perfuratrizes e marteletes)". Esperado: I/I (falta o aren para comparar com a ISO; art. 296, II).
  - 13/08/2014 a 2016: obtido **E**/I, "Atividade descrita no 2.0.2". Esperado: I/I.
- **Causa:** o critério quantitativo do 53.831 (máquina a ar comprimido acima de 120 golpes/min) foi fundido com o critério qualitativo do 2.0.2 do Anexo IV ("perfuratrizes e marteletes pneumáticos"). O campo `gpm` tem o rótulo "até 05/03/1997", mas afeta todo o período. Uma rebitadeira ou outra ferramenta pneumática acima de 120 golpes/min não é perfuratriz nem martelete.
- **Correção:** usar `gpm` só no ramo `ate97`. Nos ramos seguintes, `mart=!!d.martelete`.

### A2 — Média. Anexo 8: o mesmo aren dá resultados opostos na mesma tela
- **Onde:** calculadora do Anexo 8 (2014). O modo "aren já calculado" compara o valor bruto, `ar>1.1` (`js/app.js:780`). O modo "Por equipamento" arredonda antes, `r1(aren)>LT` (`js/app.js:771`). O motor compara o valor bruto (`js/motor.js:206`).
- **Evidência:**
  - Modo laudo, VCI, aren 1,14: "Enquadra no grau médio".
  - Por equipamento, a = 1,14 m/s² por 8 h, aren combinado 1,14: "**Não enquadra**", ao lado de "Pontos 520, limite = 484 pontos". A tela se contradiz.
  - Motor, 2015, aren 1,14: E/E.
  - O mesmo vale para VMB 5,04 (laudo: enquadra) e para VDVR 21,04.
- **Correção:** escolher uma regra só. Como o Anexo 8 não fala em arredondamento, sugiro comparar o valor bruto nos três lugares. A alternativa é arredondar a 0,1 em todos e dizer isso na tela. Os pontos e o veredito precisam concordar.

### A3 — Média. TE pela fórmula de Missenard modificada fica acima do nomograma perto da saturação
- **Onde:** `teFormula` (`js/motor.js:50`). A reimplementação independente bateu nos 11 casos testados, então a fórmula está transcrita corretamente. O problema é a aproximação em si.
- **Evidência:** por definição (Houghten e Yaglou), a TE de ar saturado e parado é igual à temperatura do ar. Com tbs = tbu = 28 °C (UR 100%) e v = 0,1 m/s, a fórmula dá **28,33 °C**, arredondado para 28,3: "TE 28,3 > 28 °C", **E/E**. Pela definição, 28,0, **N**. O desvio é de +0,25 a +0,4 °C na faixa de 26 a 30 °C, e a fórmula só reproduz a identidade com v ≈ 0,2 m/s.
- **Causa:** a aproximação analítica tem viés, e o motor recebe a TE como número, sem saber que ela veio da fórmula. O aviso "confira na carta perto de 28 °C" existe, mas fica só no rodapé da calculadora.
- **Correção:** quando a TE calculada ficar entre cerca de 27 e 29 °C, mostrar um aviso forte junto ao botão "Usar TE", ou guardar uma marca `d.tefCalc` e o motor repetir o aviso no trecho. Incluir nos casos públicos um caso de saturação conferido no nomograma.

### A4 — Média (verificar). O botão usa a TE e não a TE corrigida (TEC), mesmo com calor radiante
- **Onde:** `calcCalorRes` (`js/app.js:158-168`). A TEC é calculada e exibida, mas o botão aplica `r.te`.
- **Evidência:** tbs 30, tbn 25 (sem tbu), tg 40 dão "TE aproximada **27,7** · TEC **32,5**", e o único botão é "Usar TE 27,7", que leva a N. Com a TEC, seria E. O código 1.1.1 cobre justamente forneiros, fundidores e forjadores, ou seja, fontes radiantes.
- **Correção:** com tg > tbs, oferecer também "Usar TEC" e explicar quando cabe. Ou ao menos avisar que a TE desconsidera o calor radiante. Conferir na literatura da época (Fundacentro, Portaria 491/65) qual índice os laudos usavam.

### A5 — Média. Frio (Decreto 53.831/64, 1.1.2) sem exigir fonte artificial
- **Onde:** `js/motor.js:250-254`.
- **Evidência:**
  - O texto do 1.1.2, em `dados/biblioteca.js:13-19`, diz: "temperatura excessivamente baixa (…) **proveniente de fontes artificiais** (…) inferior a 12º". O app enquadra com `tfrio<12` sozinho: 8 °C ao ar livre no inverno dá E/E.
  - Também aceita `tfrio = -300` (E/E), porque não há entrada para o frio em `FAIXAS_D`.
  - 11,96 °C aparece como "Temperatura **12,0 °C < 12 °C**", E/E (ver A13).
- **Correção:** acrescentar um campo "fonte artificial (câmara frigorífica, túnel de congelamento…)" e exigi-lo, como no calor. Incluir uma faixa física, por exemplo de −60 a 40 °C. Arredondar com `r1` antes de comparar.

### A6 — Média. CNIS: a data de fim de um vínculo aberto pode vir de outro bloco
- **Onde:** `cnisLer` (`js/cnis.js`). Linhas sem CNPJ ou CEI são anexadas ao bloco anterior, e a data de fim é `datas[1]`.
- **Evidência:**
  1. Vínculo sem data de fim, seguido de vínculo com empregador pessoa física (CPF): fim = **início do vínculo seguinte** (2001-05-01), sem a marca de estimado. O vínculo do CPF some da lista.
  2. Vínculo aberto seguido de bloco de contribuinte individual (sem CNPJ): fim = 2013-01-01, data do outro bloco.
  3. Vínculo aberto seguido de linha com "Data de emissão 01/12/2026": fim = **2026-12-01**.
  4. Vínculo aberto sem "Últ. Remun.", seguido da tabela de remunerações 01/2010 … 12/2012: fim estimado = **2010-01-31**, pela primeira competência e não pela última.
  5. Data inválida (31/02/2011) aceita como `2011-02-31`.
- **Correção:** aceitar CPF (`\d{3}\.\d{3}\.\d{3}-\d{2}`) como início de bloco. Procurar as duas datas só na linha do vínculo, ou até a primeira linha "Competência". Para estimar o fim, usar a **maior** competência do bloco. Validar a data com `toIso(toMs(x))===x`.

### A7 — Média (verificar). Tempo exigido = T × 365 dias
- **Onde:** `situacaoTempo` (`js/app.js:224-233`), com `req=T*365`.
- **Evidência:**
  - Período especial contínuo de 01/01/1980 a 25/12/2004 (9.126 dias): "**atingido**". Os 25 anos civis só se completam em 31/12/2004 (9.132 dias).
  - Um ano especial em 2000: "completaria em **24/12/2024**". Contando ano a ano, de 01/01/2000, são 25 anos civis em 31/12/2024. Os 6 a 7 dias de diferença vêm dos anos bissextos.
- **Correção:** definir e documentar a convenção. Se for a contagem de data a data, calcular a data em que o acumulado chega aos T anos civis. Se for a convenção 365/30, dizer isso ao lado do resultado. O mesmo vale para "faltam …".

### A8 — Média. Ficha do Anexo 11: compostos de cloro, bromo e fósforo sem associação ao Anexo IV
- **Onde:** `A11_IV` (`dados/a11-ficha.js:153-288`) e o texto de `a11Ficha`.
- **Evidência:**
  - "Cloro" (o elemento) foi associado ao 1.0.9, "cloro e seus compostos tóxicos", Tabela 24 01.09.001. Mas tricloroetileno, cloreto de metileno, percloroetileno, 1,2-dicloroetano, tetracloroetano e clorobenzeno aparecem como "não citado nominalmente no Anexo IV (…) só conta se se enquadrar em algum código (ex.: derivados de petróleo)". O mesmo ocorre com brometo de metila e bromofórmio (1.0.5, bromo e compostos) e com a fosfina (1.0.12, fósforo e compostos).
  - O **tricloroetileno** está na LINACH, Grupo 1, com CAS 79-01-6 (o app mostra isso), e é composto de cloro. A Tabela 24 oficial descreve o 01.09.001 como "Cloro e seus compostos tóxicos (exceto os abaixo especificados…)".
  - O próprio Anexo IV diz que as atividades são exemplificativas (código 1.0.0).
- **Correção:** para compostos halogenados ou fosforados do Quadro 1, indicar "pode enquadrar no código 1.0.9 (ou 1.0.5, ou 1.0.12) como composto do elemento; Tabela 24 01.09.001 (ou 01.05.001, ou 01.12.001)", e confirmar com o especialista. No mínimo, não sugerir o 1.0.17 como exemplo para esses casos.

### Baixa
- **A9.** Anexo 1, NPS com todas as linhas vazias ou inválidas: "Dose 0,0%, Lavg (0 min) —" e **"Não enquadra"**. Esperado: "Dados insuficientes". Correção: se nenhuma linha for válida, `resultado(null,…)`.
- **A10.** NRRsf −5 dá "Nível protegido 89,0; dose com protetor 174,1%". Correção: aceitar só NRRsf ≥ 0 e avisar acima de cerca de 35 dB.
- **A11.** tbs 30 °C com tbu 5 °C: UR calculada −…% vira 0% e a TE sai 22,4 °C, sem aviso. Com tbs de 30 °C, o tbu mínimo físico é cerca de 10,5 °C. Correção: quando a UR calculada for menor que 0, mostrar "tbu incompatível com o tbs" e não calcular.
- **A12.** Quadro 2 original, M = 0 ou −5 kcal/h: "→ linha 175", E/E. Correção: tratar M ≤ 0 como inválido. Abaixo de 175 continua como V10 (conservador).
- **A13.** 120,4 golpes/min: "120,4 > 120", E (sem `r1`, ao contrário do resto do motor). O frio 11,96 aparece como "12,0 °C < 12 °C". Correção: aplicar `r1` antes de comparar e exibir o mesmo valor que foi comparado.
- **A14.** Pontos de atenção:
  - Lavg 90,04 (1998 a 2002): o motor dá N (90,0), mas a nota "Lavg entre 85 e 90…" não aparece, porque `num(d.lavg)<=90` usa o valor bruto.
  - Nos modos dose e NPS, a nota nunca aparece, porque lê só `d.lavg`. Correção: usar `r1(ruidoDerive(d).lavg)`.
  - Frio com `tfrio` informado recebe "a condição descrita na norma não foi marcada". Correção: considerar `tfrio` na verificação.
- **A15.** `normas-base.js:71` diz: "a partir de 11/12/2019 (…) céu aberto (…) a ferramenta marca esse caso como controverso". O motor (linha 182) dá N para o perito. Correção: alinhar o texto ao código, ou o código ao texto.
- **A16.** Vibração por equipamento: 0,6 m/s² × 30 h dá aren 1,16, "Enquadra". Digitar 120 (minutos) no campo de horas dá aren 2,32. Correção: avisar quando ΣT > 24 h ou quando algum T > 12 h.
- **A17.** O caso público "TE 30/21,5 → 26,1 ± 0,5" foi gerado pela própria fórmula, então não detecta o viés de A3. Correção: incluir um ou dois casos lidos no nomograma oficial, inclusive um de saturação.
- **A18 (F13 continua).** `amd(8759)` dá "23 a 12 m 4 d", e isso agora aparece em "faltam … (completaria em …)".

### Pontos a verificar no texto oficial
- **V-a.** Calor antes de 06/03/1997: com a TE informada, o app usa só a TE. O art. 293, I, a, da IN 128 diz "acima de 28 °C (…) não sendo exigida a medição em IBUTG (…) aplicando-se o enquadramento mais favorável". Com TE 27 e IBUTG 30, o app dá N/N. Conferir se o INSS aceitaria a temperatura em outro índice.
- **V-b.** Vibração: o art. 296, III, faculta à empresa a NHO-09/10 desde 10/09/2012. Não há corte nessa data, e de 2012 a 2014 o app usa só a ISO.
- **Observação, sem erro.** A calculadora trabalhista do Anexo 3 original ignora o ajuste de vestimenta ("a redação original não previa"). O motor previdenciário aplica o ajuste de 2004 a 2019 (IN 128, art. 293, I, c: metodologia da NHO-06). É uma diferença coerente entre as esferas, mas convém explicá-la.

---

## Verificado e correto

**IBUTG e TE** (`ibutgDe`, `urPsicrometro`, `temperaturaEfetiva`)
- IBUTG 0,7·25 + 0,3·40 = 29,5. Com carga solar, 0,7·25 + 0,1·32 + 0,2·40 = 28,7. Com carga solar e sem tbs, null. "25,5"/"40,2" com vírgula dão 29,91.
- UR pelo psicrômetro (Tetens, A = 6,62·10⁻⁴/°C, P = 101,325 kPa) bate com a reimplementação: 30/21,5 → 47,0%; 35/30 → 69,5%; 40/25 → 29,3%. tbu > tbs dá null. Vazio dá null.
- TE de Missenard modificada: 11 casos idênticos à reimplementação (26,09; 31,84; 28,33; 31,94; 30,25; −1,90; 22,36; 26,72; 29,05). v vazio ou 0 vira 0,1.
- A TEC usa tg com a mesma pressão de vapor, e só quando tg ≥ tbs.
- A TE "aproximada" com tbn tem o aviso correto.

**Calor no motor**
- Antes de 1997: TE 28,04 N; 28,05 E (arredonda a 0,1); a TE tem prioridade sobre o IBUTG; sem fonte artificial, N/N (art. 293, I, e 1.1.1).
- Faixa 0 a 60 °C, com −1 e 61 indo para I.
- Corte em 06/03/1997 com TE só no trecho anterior ("Informe o IBUTG" depois).
- Corte em 01/01/2004 para a vestimenta (F4 corrigida): 26,5 + 0,5 dá N em 2003 e E em 2004.
- Quadro 2 em kcal/h (175 → 30,5 … 500 → 25,0): 260 vai à linha 300; 27,6 > 27,5 dá E.
- Q1_ORIG, 12 células, confere com o Anexo 3 original.
- 2019: ambiente fechado dá E/N até 10/12/2019 e E/E depois (art. 293, II).

**Calculadora do Anexo 3**
- Original: 26,7 N e 26,75 → 26,8 E (contínuo, moderada); 30/30 pesada 27,95 → 28,0 > 27,9; Quadro 2 com 300 → 27,5 (N) e 301 → linha 350 (26,5); acima de 500 dá I; o ajuste de vestimenta é ignorado.
- 2019: 28,2 N e 28,25 E com M 300; 27,8 + 0,5 = 28,3 E; M 99 dá I; M 606 → 24,7; céu aberto não se aplica.
- IBUTG pelas leituras, com e sem carga solar.

**Vibração**
- Antes de 1997: 120 N; martelete com 100 golpes/min E (83.080, 1.1.4).
- 2015: VCI 1,1 N; VMB 5,04 E.
- ISO 2631-1:1997: 0,904 > 0,9.
- Calculadora por equipamento:
  - aren = √(Σa²T/8): padrão VCI (0,7 × 5 h; 0,5 × 2 h) = 0,61; VMB (8 × 1 h; 4 × 2 h) = 3,46; (10 × 2 h; 3 × 6 h) = 5,63, E.
  - Pontos = a²T/8/NA² × 100 (148, 192, 508), e a soma das linhas fecha.
  - Limite em pontos: 1,1²/0,5² = 484 e 5²/2,5² = 400.
  - Nível de ação da NR-09, Anexo 1: 0,5 e 2,5 m/s².
  - O peso de cada equipamento é a fração de a²T.
  - Linhas vazias dão I.

**Anexo 1 (calculadora)**
- Lavg 85,04 → dose 100,0%, N (F9 corrigida). NPS 85,04 com o Quadro → 480 min, 100% (F10 corrigida). Fórmula com 85,04 → 100,6%, E, como documentado.
- Dose 150% com Tm 240 → 300%, Lavg/NEN 92,9. Te 600 com Lavg 90 → 250%, NEN 91,6. Te 360 com Lavg 86 → 86,2%, NEN 83,9.
- Protetor (NRRsf subtraído do dB(A)):
  - 90 − 10 → 80, 50%, neutraliza.
  - 90 − 4,9 → 85,1, 101,4%, não neutraliza.
  - Te 600: 90 − 5 → 85,0, 125%, não neutraliza.
  - NPS 92 × 480 − 7 → 85,0, 100%, neutraliza.
  - 116 × 10 + 85 × 470 com NRRsf 15 → 22,2%.
  - Dose 150%, Tm 240, NRRsf 10 → 82,9, 74,7%.
- Incerteza (informativa, NEN ± U arredondado):
  - 87 ± 2 → 85,0 a 89,0, "sensível".
  - 83,9 ± 1 → até 84,9, "até o limite mesmo somada".
  - NPS 95 × 240 → NEN 90 ± 3, "acima mesmo descontada".
  - U = 0 não aparece.
- Peso na dose: 54,5% e 45,5% no exemplo; níveis abaixo de 85 dB(A) com 0%; a nota escolhe a linha de maior fração; não aparece com uma linha só.

**Anexo 11 e eSocial**
- 147 de 147 entradas com CAS, todas com dígito verificador válido e sem duplicatas.
- 27 associações ao Anexo IV conferidas com o texto do Anexo IV em `biblioteca.js` (1.0.1 c, 1.0.3, 1.0.5, 1.0.7 c, 1.0.8, 1.0.9 d/e/f, 1.0.10, 1.0.11, 1.0.12 b, 1.0.15, 1.0.16, 1.0.19, Grupos I e II).
- Todos os códigos da Tabela 24 em `A11_IV` e em `ESOCIAL24` conferem com a página oficial (01.03.002 estireno, 01.09.004/006, 01.19.002/003/004/006/023/034/035, 02.01.001 a 018, 03.01.001 a 007, 04.01.001/002, 05.01.001, 09.01.001). Cada agente com `cIV` tem entrada; os agentes sem código levam à mensagem de 05.01.001/09.01.001.
- LINACH por CAS: 8 coincidências (benzeno, 1,3-butadieno, cloreto de vinila, formaldeído, óxido de etileno, tricloroetileno; acetaldeído e etanol marcados só como bebidas alcoólicas). Nenhum CAS se perde nas linhas da LINACH com vários CAS.

**Datas, totais e casos**
- Data prevista = último dia especial + dias faltantes (aritmética de `addDays` em UTC correta). Tempos mistos dão "misto". Sobreposição contada uma vez (3.288 dias, 1.096 sobrepostos). 15 anos: conversão 1.827 × 1,33 = 2.430.
- `num()`: "0.500" = 0,5; "0.050" = 0,05; "1.125" = 1,125 (milhar só com `milhar`); "1,500.00" = 1500; "Infinity" = null (F1 e F11 corrigidas).
- Motor NPS 92 × 240 com Te 480 → Lavg 87,0, N/N (F3 corrigida). `uSync` grava o NE da jornada e o Te base (F2 corrigida).
- Anexo 11 só com a maior amostra → `ok=null` (F7 corrigida).
- CNIS: casos simples (CNPJ, CEI, fim pela última remuneração ao fim do mês, IEAN, rodapé "Página") corretos.
- `casos-teste.html`: 20 de 20. `node --test`: 65 de 65.
