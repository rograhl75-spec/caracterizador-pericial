# Auditoria 5-D: conteúdo, redação e citações legais (rodada 5)

Data: 01/12/2026. Repositório: `/home/user/caracterizador-pericial`, versão 37. Nenhum arquivo do repositório foi alterado.

**Escopo.** Foram lidos:
- `dados/normas-base.js`, `atualizacoes.js` (inclusive HIST e ESOCIAL24), `funcoes.js`, `quesitos.js`, `a11-ficha.js`, `fontes.js`, `novidades.js`, `ajuda.js`, `glossario.js` e `textos.js` (cabeçalho e itens da NR-15);
- as strings visíveis de `js/app.js` (DICAS, INSTR_*, ONDE, pontosAtencao, memoriaCalculo, reportCaso, protAud, incertezaHtml, esocialHtml, a11Ficha, cnisHtml, RS_MANUAL, RS_HARM, marcosNaData, Início e impressão) e os textos de resultado de `js/motor.js`;
- `js/casos.js`, `LEIA-ME.md` e a auditoria anterior (`docs/auditorias/5-visual-6-redacao.md`).

Os artigos da IN 128/2022 foram conferidos com o texto literal que está em `dados/in128-artigos.js`. Os códigos dos decretos foram conferidos com `dados/biblioteca.js`.

**Fontes externas.**
- **Tabela 24.** Lida na página oficial do eSocial, que abriu. A leitura foi feita por ferramenta que resume a página: os códigos foram confirmados um a um, mas as descrições vieram resumidas.
- **Modelo do PPP.** O texto oficial do gov.br não foi obtido. Os campos foram conferidos em fonte secundária, que reproduz o formulário e as instruções de preenchimento (IN 85/2016, que substituiu o Anexo XV da IN 77/2015), e pelos resultados da busca, que apontam a mesma estrutura no Anexo XVII da IN 128/2022.
- **Fatos de 2026.** Fatos posteriores a meados de 2026 (embargos, ADPF 1.337, EC 140/2026, IN 216, NR-10 nova) não puderam ser confirmados em fonte externa. Só se apontam as contradições internas sobre eles.

Escala de severidade: **Alta** (o usuário recebe orientação errada ou contraditória sobre direito ou enquadramento), **Média** (dado ou data inconsistente entre telas, ou afirmação imprecisa) e **Baixa** (redação, terminologia, precisão menor).

---

## 1. Contradições e erros de conteúdo jurídico

### C1. Alta. Nota da NR-16 sobre troca de GLP de empilhadeira contradiz o TST, Tema 87
- **Onde:** `dados/nr16.js:80`. O conflito é com `dados/normas-base.js:261` (tst87) e `dados/funcoes.js:17`.
- **Texto atual:** "Nota do perito — empilhadeira a GLP" … "e da frequência de exposição, nos termos da Súmula 364 do TST (exposição eventual ou por tempo extremamente reduzido não gera o adicional)."
- **Problema:** o Tema 87 (IRR, Pleno, 24/03/2025), cadastrado no próprio app, fixa que o adicional "é devido ao trabalhador que abastece empilhadeiras trocando cilindros de GLP, ainda que a operação dure tempo extremamente reduzido". A nota da NR-16 leva à conclusão oposta, e a ficha da NR-16 não cita o Tema 87, embora a tese esteja na base. O título também usa "Nota do perito", quando o termo padrão do app é "nota do especialista".
- **Correção proposta:** `{tit:'Nota do especialista — empilhadeira a GLP', txt:'A troca do cilindro de GLP de empilhadeira não consta expressamente do Anexo 2 nem do Quadro do item 3. O TST (Tema 87, IRR, 24/03/2025) fixou que o adicional é devido a quem abastece empilhadeiras trocando cilindros de GLP, ainda que a operação dure tempo extremamente reduzido. Para as demais situações vale a Súmula 364. O tanque de consumo próprio da máquina não conta para o item 16.6 (16.6.1 e 16.6.1.1).'}`. Incluir `'tst87'` em `j:` do Anexo 2.
- **Fonte:** tese tst87 da base (`normas-base.js:261`, RRAg 1000840-29.2018.5.02.0471).
- **Confiança:** alta.

### C2. Alta. Resultado da eletricidade após 05/03/1997 cita só o Tema 534, que está em reexame
- **Onde:** `js/motor.js:223`. Ver também `js/app.js:249`, em pontosAtencao, e `dados/normas-base.js:110`, no perito da eletricidade.
- **Texto atual:** "Só pela via judicial (STJ, Tema 534); ver STF, Tema 1209." Em app.js:249: "…não está no Anexo IV: depois de 05/03/1997, o enquadramento só pela via judicial, com prova técnica (STJ, Tema 534)."
- **Problema:** a base registra que o STJ afetou o Tema 1475, com suspensão nacional dos processos (DJEN de 15/10/2026), e que o Tema 534 está "em reexame" (`normas-base.js:210, 222`; `SITUACAO_TESE.stj534 = 'revisao'`). O chip "Controverso" da simulação e o ponto de atenção apresentam o Tema 534 como fundamento vigente, sem mencionar a suspensão. As teses, as novidades, funcoes.js:9 e quesitos.js:29 já mencionam o Tema 1475.
- **Correção proposta:**
  - motor.js:223: `'Só pela via judicial. A questão está suspensa no STJ (Tema 1475, com o Tema 534 em reexame); ver também STF, Tema 1209.'`
  - app.js:249, para `a.id==='eletricidade'`: `'eletricidade não está no Anexo IV: depois de 05/03/1997, o enquadramento só pela via judicial, com prova técnica; os processos estão suspensos até o julgamento do STJ, Tema 1475.'` Para os demais agentes fora do Anexo IV, manter o texto atual.
- **Fonte:** teses stj534 e stj1475 da própria base. A situação de 2026 não foi conferida externamente.
- **Confiança:** alta, quanto à inconsistência interna.

### C3. Média. Última IN de alteração da IN 128: 212 ou 216
- **Onde:**
  - `dados/normas-base.js:19`: "alterada por INs posteriores, até a 212/2026 (…) As de 2026 não alteram agentes nocivos.";
  - `js/app.js:68`: "IN PRES/INSS 128/2022 e alterações posteriores, até a IN 212/2026";
  - em sentido contrário, `dados/fontes.js:33`: "INs até a 216/2026 conferidas" e `dados/in128-artigos.js:1`: "as INs posteriores, até a 216/2026, não alteram estes artigos".
- **Problema:** duas telas informam um limite de conferência diferente do registrado na tabela de fontes.
- **Correção proposta:**
  - normas-base.js:19: `s:'Revoga a IN 77/2015; alterada por INs posteriores, até a 216/2026 (entre elas 133, 141, 170, 203, 208 e 212). As de 2026 não alteram os arts. 286 a 302.'`
  - app.js:68: `…e alterações posteriores, até a IN 216/2026`.
  - A frase "não alteram agentes nocivos" deve ser trocada pelo alcance de fato conferido (arts. 286 a 302).
- **Fonte:** interna (fontes.js e in128-artigos.js).
- **Confiança:** alta.

### C4. Média. Anexo 8 da NR-15: data de vigência na calculadora trabalhista
- **Onde:** `js/app.js:764`, que diverge de `dados/normas-base.js:289` (mesma tela, NR-15).
- **Texto atual (app.js:764):** "Portaria MTE 1.297/2014 — a partir de 13/08/2014" e "Redação original — até 12/08/2014".
- **Texto em normas-base.js:289:** "Vigente desde 14/08/2014 (Portaria MTE 1.297/2014, publicada e em vigor nessa data; a IN 128 do INSS usa 13/08/2014)."
- **Problema:** a própria ficha do Anexo 8 afirma que, para a NR-15, o marco é 14/08/2014, data da publicação no DOU. O seletor da calculadora trabalhista usa a data da IN do INSS, que só vale para o previdenciário.
- **Correção proposta:** `[['2014','Portaria MTE 1.297/2014 — a partir de 14/08/2014'],['orig','Redação original — até 13/08/2014']]`. Se a lógica da calculadora usar a data, ajustar também. LEIA-ME.md, linha do item "Calculadoras da NR-15 por redação": "até 13/08/2014".
- **Fonte:** publicação no DOU de 14/08/2014 (https://www.coad.com.br/home/noticias-detalhe/60350/mte-disciplina-normas-sobre-exposicao-as-vibracoes-mecanicas-que-afetem-a-seguranca-e-saude-dos-trabalhadores; https://www.legisweb.com.br/legislacao/?id=273605). A cláusula "entra em vigor na data de sua publicação" não foi confirmada nos resultados; o app já a afirma em normas-base.js:289.
- **Confiança:** média-alta.

### C5. Média. "NE/NEN exigido pelo INSS desde 19/11/2003"
- **Onde:**
  - `js/app.js:146` (DICAS.ne3): "nível de exposição pela NHO-01 (a dose dobra a cada 3 dB), cobrado pelo INSS desde 19/11/2003.";
  - `js/app.js:245`: "para o trecho a partir de 19/11/2003, confira se o PPP informa a técnica (campo 15.5): o INSS exige o NEN pela NHO-01, e "dosímetro" sozinho não basta (TNU, Temas 174 e 317).";
  - `dados/normas-base.js:59`: "Para períodos a partir de 19/11/2003, o PPP precisa informar a técnica (NHO-01/NEN)."
- **Problema:** pela IN 128, art. 292, III e IV, de 19/11 a 31/12/2003 vale o valor medido acima de 85 dB(A), e o NEN é facultativo. O NEN da NHO-01 é exigido a partir de 01/01/2004. É o que dizem normas-base.js:57-58, RS_MANUAL, RS_HARM e novidades.js:5. A exigência de técnica expressa desde 19/11/2003 é da TNU (Tema 174: NHO-01 **ou** NR-15), não do INSS.
- **Correção proposta:**
  - DICAS.ne3: `'<b>NE (q = 3)</b>: nível de exposição pela NHO-01 (a dose dobra a cada 3 dB). O INSS exige o NEN da NHO-01 a partir de 01/01/2004 (facultativo de 19/11 a 31/12/2003).'`
  - app.js:245: `'para o trecho a partir de 19/11/2003, confira se o PPP informa a técnica (campo 15.5): a TNU exige menção expressa à NHO-01 ou à NR-15 (Temas 174 e 317), e o INSS exige o NEN da NHO-01 a partir de 01/01/2004; "dosímetro" sozinho não basta.'`
  - normas-base.js:59: `'A partir de 01/01/2004, o PPP precisa informar o NEN ou a NHO-01; neste caso, com medição referida a 8 h (art. 292, §1º). Citar só "dosímetro" ou "dosimetria" não basta, para o INSS (Manual 2018) e para a TNU, que exige a técnica desde 19/11/2003 (Temas 174 e 317, este rejulgado em 18/09/2025).'`
- **Fonte:** IN 128/2022, art. 292, III, IV e §1º (texto em `dados/in128-artigos.js:53-57`).
- **Confiança:** alta.

### C6. Média. EPI e cancerígenos da LINACH: regra de 01/07/2020 omitida em três telas
- **Onde:**
  - `js/app.js:1526` (Regra na data): "…exceto para ruído (STF, Tema 555) e cancerígenos da LINACH.";
  - `js/app.js:293`: "…salvo ruído e cancerígenos LINACH.";
  - `js/app.js:202`: "Agente com cancerígeno do Grupo 1 da LINACH: a partir de 08/10/2014 o EPI não afasta a especialidade (Decreto 8.123/2013; IN 128/2022).";
  - `dados/normas-base.js:15` (MARCOS): "INSS: Grupo 1 com CAS — EPI/EPC não descaracterizam."
- **Problema:** a ressalva aparece sem limite final. A linha seguinte da mesma tela (app.js:1529), pontosAtencao (app.js:253), os períodos dos químicos (atualizacoes.js:55) e a IN 128, art. 298, III e §2º, dizem que, a partir de 01/07/2020 (Decreto 10.410/20), medidas de controle que eliminem a nocividade podem descaracterizar a exposição.
- **Correção proposta:**
  - app.js:1526: `'…exceto para ruído (STF, Tema 555) e, de 08/10/2014 a 30/06/2020, para cancerígenos da LINACH (a partir de 01/07/2020, só medidas que eliminem a nocividade).'`
  - app.js:293: `'…salvo ruído e cancerígenos LINACH (estes, de 08/10/2014 a 30/06/2020).'`
  - app.js:202: `'…de 08/10/2014 a 30/06/2020 o EPI não afasta a especialidade (IN 128/2022, art. 298); a partir de 01/07/2020, só medidas de controle que eliminem a nocividade (Decreto 10.410/2020).'`
  - MARCOS: `s:'INSS: Grupo 1 com CAS e no Anexo IV — avaliação qualitativa; EPI/EPC não descaracterizam (até 30/06/2020).'`
- **Fonte:** IN 128/2022, art. 298, §§1º e 2º (`dados/in128-artigos.js:94-100`).
- **Confiança:** alta.

### C7. Média. Níquel: tratado como cancerígeno da LINACH na função, mas não na ficha do agente
- **Onde:** `dados/funcoes.js:53` ("cromo hexavalente e níquel são cancerígenos da LINACH"), que diverge de `dados/normas-base.js:148` (agente `niquel` sem `linach:true`, sem nota).
- **Problema:**
  - A LINACH, Grupo 1, lista "Compostos de níquel", com CAS "Não se aplica" (`biblioteca.js`, LIB.linach).
  - O INSS exige CAS (IN 128, art. 298, I) e por isso não aplica a regra.
  - A leitura do art. 68, §4º, com a TNU, Tema 170, não exige CAS.
  - A ficha do níquel não diz nada disso, e a nota da função afirma o caráter cancerígeno sem a ressalva.
- **Correção proposta:**
  - funcoes.js:53: `'Cromagem e niquelagem eletrolítica (compostos de cromo VI estão no Grupo 1 da LINACH com CAS; "compostos de níquel" constam do Grupo 1 sem CAS, o que afasta a regra do art. 298 da IN 128 no INSS).'`
  - Em atualizacoes.js, HIST: `niquel:'Os "compostos de níquel" constam do Grupo 1 da LINACH sem número CAS: o INSS não aplica a regra de cancerígenos (IN 128/2022, art. 298, I); a aplicação pelo art. 68, §4º, do Decreto 3.048/99 depende de interpretação.'`
- **Fonte:** LINACH na base (`dados/biblioteca.js`, entrada "Compostos de níquel"); IN 128, art. 298, I.
- **Confiança:** alta (interna).

### C8. Média. eSocial: o estireno cai na ficha "Outras substâncias", mas o código dele é 01.03.002
- **Onde:** `dados/atualizacoes.js:142` (ESOCIAL24.outras), `:17` (MXX.outras cita estireno) e `:91` (KW.outras: 'estireno').
- **Texto atual:** `outras:[['01.19.001 a 01.19.041','Outras substâncias químicas do código 1.0.19, uma por código (ex.: …)']]`
- **Problema:** a busca "estireno" leva à ficha 1.0.19, e o Anexo IV lista o estireno no Grupo I do 1.0.19. Mas a Tabela 24 o codifica como **01.03.002 Estireno (vinilbenzeno)**, que o app só mostra na ficha do benzeno. Por esse caminho, o usuário escolheria um código 01.19.xxx inexistente para o estireno. O `a11-ficha.js:158-162` já faz certo.
- **Correção proposta:** `outras:[['01.19.001 a 01.19.041','Outras substâncias químicas do código 1.0.19, uma por código (ex.: 01.19.001 butadieno-estireno, 01.19.002 acrilonitrila, 01.19.005 n-hexano, 01.19.006 TDI, 01.19.034 óxido de etileno, 01.19.036 creosoto, 01.19.038 benzidina)'],['01.03.002','Estireno (vinilbenzeno): embora listado no 1.0.19, a Tabela 24 o codifica junto do benzeno'],['01.09.002 a 01.09.006','MOCA, bis(clorometil) éter, éter dicloroetílico, clorambucil e cloropreno, também listados no 1.0.19: a Tabela 24 os codifica no grupo do cloro']]`.
- **Fonte:** Tabela 24 (https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-08-2026/tabelas.html). Confirmados: 01.03.002 Estireno (vinilbenzeno); 01.09.002–006; 01.19.001 Butadieno-estireno.
- **Confiança:** alta.

### C9. Baixa. Ficha do Anexo 11: rótulo junta duas substâncias diferentes
- **Onde:** `dados/a11-ficha.js:196` (CAS 111-44-4).
- **Texto atual:** "Grupo II (bisclorometiléter/biscloroetiléter)".
- **Problema:** o CAS 111-44-4 é o éter bis(2-cloroetílico) (éter dicloroetílico, do Anexo 11). O bis(clorometil) éter (CAS 542-88-1) é outra substância, cancerígena do Grupo 1, com código próprio (01.09.003). O rótulo induz a associar o éter dicloroetílico à LINACH.
- **Correção proposta:** `"Grupo II (biscloroetiléter, éter dicloroetílico)"`.
- **Fonte:** Tabela 24: 01.09.003 "Bis(clorometil) éter" e 01.09.004 "Biscloroetileter (éter dicloroetílico)".
- **Confiança:** alta.

### C10. Baixa. Quadro do ruído (formato do Manual 2018): lei do EPI
- **Onde:** `js/app.js:451` (RS_MANUAL, linha "03/12/1998 a 06/05/1999").
- **Texto atual:** `'Decreto 2.172/97; Lei 9.528/97'`, ao lado de "Informação sobre EPC e EPI".
- **Problema:** a informação sobre EPI vem da MP 1.729/98, convertida na Lei 9.732/98 (IN 128, art. 291; MARCOS, normas-base.js:8; Regra na data, app.js:1526). A Lei 9.528/97 é a conversão da MP 1.523/96 (EPC/LTCAT).
- **Correção proposta:** `'Decreto 2.172/97; Leis 9.528/97 e 9.732/98'`. Se o Quadro 17 do Manual trouxer só a 9.528, marcar o acréscimo com (+), como no restante do quadro.
- **Fonte:** IN 128/2022, arts. 290 e 291 (`dados/in128-artigos.js:34, 40`).
- **Confiança:** média, porque o texto do Manual não foi conferido.

### C11. Baixa. Código de categoria para ceramista e vidreiro
- **Onde:** `dados/funcoes.js:81`.
- **Texto atual:** "Até 28/04/1995, categoria profissional nas indústrias de vidro e de cerâmica (Decreto 53.831/64, 2.5.3; …)".
- **Problema:** no Decreto 53.831/64, o 2.5.3 é "Soldagem, galvanização, caldeiraria" (soldadores, galvanizadores, chapeadores e caldeireiros dessas indústrias). Fundidores, laminadores e moldadores de vidro e cerâmica estão no 2.5.2 ("Fundição, cozimento, laminação, trefilação, moldagem").
- **Correção proposta:** `(Decreto 53.831/64, 2.5.2 e 2.5.3, conforme a função; Decreto 83.080/79, Anexo II, 2.5.5, fabricação de vidros e cristais)`.
- **Fonte:** quadro do Decreto 53.831/64 na base (`dados/biblioteca.js`, códigos 2.5.2 e 2.5.3).
- **Confiança:** alta.

### C12. Baixa. Amianto: decisão do STF citada de dois modos
- **Onde:** `dados/funcoes.js:49` ("até a proibição pelo STF (ADI 3.937, 2017)"), que diverge de `dados/atualizacoes.js:116` (HIST: ADIs 3.406 e 3.470, de 29/11/2017, com efeito para todo o país; a ADI 3.937 tratou a questão incidentalmente).
- **Correção proposta:** `…foram rotina até a proibição em todo o país pelo STF (ADIs 3.406 e 3.470, 29/11/2017).`
- **Fonte:** interna (HIST). A data de 29/11/2017 é a do julgamento das ADIs 3.406/3.470.
- **Confiança:** alta.

### C13. Baixa. Anexos da NR-16 numerados ora em algarismos arábicos, ora romanos
- **Onde:**
  - `normas-base.js:106` (`nr15:'— (NR-16, Anexo IV)'`), `:263-264` ("Anexo V"), `:262` ("Anexo 5");
  - `novidades.js:12` ("Anexo V");
  - `fontes.js:49` ("Anexo V", "Anexo VI" e "Anexo 4");
  - `nr16.js:120/131` (`n:'Anexo V'`/`'Anexo VI'`, mas "O Anexo 5 anterior");
  - `funcoes.js:69, 71` ("Anexo 5", "Anexo 6");
  - `atualizacoes.js:122` ("Anexo 4").
- **Problema:** a mesma norma aparece como "Anexo IV/4" e "Anexo V/5", às vezes no mesmo bloco. O histórico gerado dos PDFs do MTE (`historico-nr.js:387-410`) usa romanos para os anexos novos, e o app usa arábicos para os demais (a1 a a4).
- **Correção proposta:** adotar uma forma única no texto do app, por exemplo arábicos: "Anexo 4", "Anexo 5", "Anexo 6". Em normas-base.js:106, usar `nr15:'— (NR-16, Anexo 4)'`. Uma nota no glossário pode registrar que o texto consolidado do MTE usa romanos nos anexos V e VI.
- **Fonte:** interna.
- **Confiança:** alta, quanto à inconsistência.

### C14. Baixa. Situação do Tema 209 do TST com data de conferência posterior ao texto
- **Onde:** `dados/normas-base.js:266` ("sem julgamento até 21/11/2026") e `:271-272` (tst209 não consta de TESE_CONF, logo recebe TESE_CONF_PADRAO = 01/12/2026).
- **Problema:** a tese aparece como "conferida em 01/12/2026", mas o texto registra a situação de 21/11/2026.
- **Correção proposta:** incluir `tst209:'2026-11-21'` em TESE_CONF ou, se foi conferida hoje, trocar o texto por "sem julgamento até 01/12/2026".
- **Confiança:** alta.

### C15. Baixa. Quesito de vibração omite a ISO 5349
- **Onde:** `dados/quesitos.js:22`.
- **Texto atual:** "…ou a referência ISO 2631 no período anterior?"
- **Problema:** a IN 128, art. 296, II, cita as ISO 2631 e ISO/DIS 5349, e a 5349 é a de mãos e braços.
- **Correção proposta:** `…ou as referências ISO 2631 (corpo inteiro) e ISO/DIS 5349 (mãos e braços) no período de 06/03/1997 a 12/08/2014?`
- **Fonte:** IN 128, art. 296, II (`dados/in128-artigos.js:85`).
- **Confiança:** alta.

### C16. Baixa. Instrução genérica afirma que "basta a atividade constar do PPP"
- **Onde:** `js/app.js:1125` (INSTR_SIM.outro, usada também para eletricidade, radiações ionizantes, biológicos e categoria, motores sem instrução própria).
- **Texto atual:** "Informe o período e marque a condição descrita na norma. A avaliação é qualitativa: basta a atividade constar do PPP ou do LTCAT."
- **Problema:** é uma afirmação excessiva. Exigem mais do que constar do PPP: a eletricidade (tensão acima de 250 V, permanente), as radiações (o INSS exige superar o LT do Anexo 5), a categoria (só até 28/04/1995) e a exposição permanente após a Lei 9.032/95.
- **Correção proposta:** `'Informe o período e marque a condição descrita na norma, se ela constar do PPP, do LTCAT ou de outro documento. A avaliação é qualitativa, mas a exposição deve ser habitual e permanente e corresponder à descrição da norma de cada período.'`
- **Confiança:** alta.

### C17. Baixa. Iodo: "rol exemplificativo" pode ser lido como rol de agentes
- **Onde:** `dados/atualizacoes.js:111`.
- **Texto atual:** "…(rol exemplificativo do Anexo IV para químicos, art. 287, §4º)."
- **Problema:** o §4º do art. 287 torna exemplificativas as **atividades** dos agentes químicos. O rol de **agentes** é exaustivo (art. 287, §3º; normas-base.js:193; app.js:802).
- **Correção proposta:** `…(as atividades listadas para agentes químicos no Anexo IV são exemplificativas: IN 128/2022, art. 287, §4º).`
- **Fonte:** IN 128, art. 287, §§3º e 4º (`dados/in128-artigos.js`).
- **Confiança:** alta.

---

## 2. Redação e terminologia

### R1. Média. "Nota do perito" e "atribuído pelo perito"
- **Onde:** `dados/nr16.js:80` (título "Nota do perito — empilhadeira a GLP") e `dados/normas-base.js:295` (13-A: "o grau é atribuído pelo perito").
- **Problema:** o termo padrão é "nota do especialista". A calculadora do 13-A já diz "Grau adotado pelo profissional" (app.js:852).
- **Correção:** "Nota do especialista — empilhadeira a GLP" (ver C1); `s:'… Não fixa grau de insalubridade: o grau é atribuído pelo profissional (interpretação usual: por analogia com o Anexo 13).'`.

### R2. Baixa. "Critério oficial" e "critério do especialista"
- **Onde:** `js/app.js:67` ("com a nota do especialista ao lado do critério oficial"), `dados/ajuda.js:5` ("a nota do especialista e o critério oficial lado a lado") e `dados/ajuda.js:41` ("pelo critério do especialista e pelo do INSS").
- **Problema:** "critério oficial" sugere que a nota do especialista seria não oficial e que o INSS teria a palavra final. O termo usado no resto do app é "critério do INSS".
- **Correção:** "com a nota do especialista ao lado do critério do INSS"; "a nota do especialista e o critério do INSS lado a lado"; "Mostra o tempo especial simulado pela nota do especialista e pelo critério do INSS, e os trechos em que divergem."

### R3. Baixa. "Assinatura dos relatórios": correção da auditoria anterior aplicada pela metade
- **Onde:** `js/app.js:1442` ("Seus dados aparecem no cabeçalho e na assinatura dos relatórios impressos."), `dados/ajuda.js:62` ("…no cabeçalho e na assinatura das impressões.") e `LEIA-ME.md` (Perfil: "na assinatura dos relatórios").
- **Problema:** a auditoria anterior (B4) trocou o rótulo por "Identificação nas impressões" (app.js:1451) e o bloco por "Consulta realizada por" (app.js:1474), mas estes três textos continuam falando em assinatura e relatório.
- **Correção:** "Seus dados aparecem no cabeçalho e na identificação das folhas de consulta impressas." (app.js e ajuda.js; no LEIA-ME, "na identificação das folhas de consulta").

### R4. Baixa. "Conferidos linha a linha": recomendação anterior não aplicada
- **Onde:** `dados/novidades.js:16`.
- **Texto atual:** "…Lei 8.213 e IN 128 conferidos linha a linha."
- **Problema:** afirmação excessiva. A IN 128 tem conferência registrada apenas dos arts. 286 a 302, e a Lei 8.213 só dos arts. 57 e 58 (fontes.js:29, 33).
- **Correção:** `resumo:'Anexos 1, 2, 3, 8, 11, 12, 13 e 14 da NR-15, os anexos da NR-16, LINACH, Decretos 53.831, 83.080, 2.172 e 3.048 (Anexo IV), Lei 8.213 (arts. 57 e 58) e IN 128 (arts. 286 a 302) conferidos com os textos oficiais em 21/11/2026.'`

### R5. Baixa. "Robô" em texto visível: recomendação anterior não aplicada
- **Onde:** `js/app.js:1996` ("duas vezes por dia um robô abre as páginas oficiais") e `js/app.js:2007` ("…recusando o acesso do robô").
- **Correção:** "duas vezes por dia, um monitoramento automático abre as páginas oficiais…" e "…recusando o acesso do monitoramento automático".

### R6. Baixa. Chips da simulação: "Especial / Não especial"
- **Onde:** `js/app.js:7` (`ST`).
- **Problema:** na NR-15 e na NR-16 o veredicto já é "Enquadra / Não enquadra pelos dados informados". Na aposentadoria, "Não especial" soa como conclusão sobre o período.
- **Correção (opcional):** `{E:'Enquadra', N:'Não enquadra', C:'Controverso', I:'Dados insuficientes'}`, com a legenda "pelos dados informados" no cabeçalho da tabela e na folha de consulta.

### R7. Baixa. Ministério na revogação do item 15.1.2
- **Onde:** `dados/textos.js` (NR15_CORPO, 15.1.2: "Revogado pela Portaria MTE nº 3.751, de 23 de novembro de 1990"), que diverge de `dados/normas-base.js:285` ("Portaria MTPS 3.751/1990").
- **Problema:** em 1990, o órgão era o Ministério do Trabalho e da Previdência Social (MTPS).
- **Correção:** "(Revogado pela Portaria MTPS nº 3.751, de 23 de novembro de 1990)", se o texto consolidado do MTE trouxer essa forma; confira antes de alterar a transcrição.
- **Confiança:** média.

### R8. Baixa. Comentários internos desatualizados
- `dados/normas-base.js:31` "substituído em data2.js (patch)": o arquivo é `atualizacoes.js`.
- `dados/atualizacoes.js:105` "critério do perito".
- Não aparecem para o usuário; corrigir para "atualizacoes.js" e "nota do especialista".

---

## 3. Itens conferidos e corretos

- **Campos do PPP** (modelo em papel, IN 85/2016 e Anexo XVII da IN 128/2022): 13 (lotação e atribuição; 13.7 código de ocorrência GFIP), 14 (profissiografia), 15.1 (período), 15.2 (tipo), 15.3 (fator de risco), 15.4 (intensidade/concentração, até 15 caracteres), 15.5 (técnica, até 40 caracteres), 15.7 (EPI eficaz), 15.8 (CA), 16 (responsável pelos registros ambientais), 19 (data de emissão) e 20 (representante legal). Também confere a regra de que "mudança em 15.2 a 15.8 abre nova linha". Usos conferidos em app.js:245, 258, 630 e 1133 e em ONDE. Fonte secundária: https://www.normaslegais.com.br/guia/clientes/formulario-do-perfil-profissiografico-previdenciario-ppp.htm.
- **PPP eletrônico** exclusivo desde 01/01/2023 (glossário, Regra na data, rsDocumentar), confirmado na mesma fonte.
- **Tabela 24 do eSocial** (ESOCIAL24 e A11_IV): todos os códigos de 01.01.001 a 01.18.001, 01.09.002–006, 01.19.001/002/003/004/005/006/023/034/035/036/038/041, 02.01.001–018, 03.01.001–007, 04.01.001–002, 05.01.001 e 09.01.001 conferem com a página oficial. A ressalva de C8 sobre o estireno continua valendo.
- **Vibração:** a data 10/09/2012 de NHO-09/10 confere com o art. 296, III, da IN 128. O "1.1.4 (83.080) qualitativo / 1.1.5 (53.831) 120 golpes/min" confere com o art. 296, I. A divergência de 13/08 e 14/08/2014 está explicada nas notas previdenciárias.
- **IN 128:** art. 287, §4º (atividades de químicos exemplificativas); art. 289 (normas da época da avaliação; NHO a partir de 01/01/2004); art. 290 (EPC desde 14/10/1996); art. 291 (EPI desde 03/12/1998; incisos I a V iguais às caixas do app); art. 292, §2º (valores múltiplos até 02/12/1998); art. 298 (LINACH com CAS e no Anexo IV desde 08/10/2014; controle desde 01/07/2020).
- **Códigos do Anexo IV** citados em funcoes.js, com alínea, conferidos com o texto do Decreto 2.172/97 e 3.048/99 da base: 1.0.2 a/b/d; 1.0.3 d; 1.0.6 c/d; 1.0.8 b/c/d/g/h/i/j; 1.0.14 b/e; 1.0.15 a/d/i/n; 1.0.18 c; 1.0.19 Grupo I a/b e Grupo II h; 3.0.1 e/g.
- **Códigos dos decretos antigos:** 2.4.4 (motoristas e cobradores), 2.4.5 (telefonistas), 2.3.3, 2.2.1, 2.5.5 do 53.831 (indústrias poligráficas) e 2.5.1/2.5.2/2.5.5 do 83.080 (calor). Os códigos do 83.080 (1.2.9 ouro, 1.2.10 hidrocarbonetos, 1.2.11 outros tóxicos, 1.2.12 sílica) conferem com o quadro da base. A nota HIST do iodo confere.
- **NR-15:** Anexo 1 (itens 4, 5, 6 e 7 citados corretamente), Anexo 2 (130 dB lin / 120 dB(C); 140 / 130 para risco grave), Anexo 4 revogado em 1990, Q1 de 2019 (M = 300 W → 28,2 °C, caso de teste), Q1 original e glossário (15.1.5, 15.2, Anexo 2).
- **Datas:** marcos de 28/04/1995, 05 e 06/03/1997, 03/12/1998, 07/05/1999, 18 e 19/11/2003, 01/01/2004, 17/10/2013, 08/10/2014, 11/12/2019, 13/11/2019 (EC 103, art. 25, §2º) e 01/07/2020. Estão iguais em MARCOS, períodos, Regra na data, pontosAtencao, glossário, casos de teste e LEIA-ME.
- **Fatores de conversão** (1,4/1,2 para 25 anos) consistentes entre FATORES e glossário.
- **ADI 6309:** a mesma data (03/06/2026) e o mesmo alcance em MARCOS, TESES, NOVIDADES e FONTES.
- **Situação das teses:** Temas 1209, 1307, 101 e 1475, ADPF 1.337, Temas 397/399 e Tema 1470 iguais em TESES, SITUACAO_TESE, funcoes.js (vigilante, motoristas, motociclista, ACS/ACE, marceneiro), quesitos.js:29 e novidades.js.
- **Notas HIST** de benzeno (Portaria Interministerial 3/1982; Anexo 13-A, Portaria SSST 14/1995), frentistas (Anexo 2 da NR-9, Portaria 1.109/2016), sílica (Portaria SIT 99/2004), eletricidade (Decreto 93.412/86, Lei 7.369/85 revogada pela Lei 12.740/2012, Anexo 4 pela Portaria 1.078/2014) e cloro/fósforo (agentes da LINACH com CAS). Nada a corrigir.
- **Correções da auditoria anterior que se mantiveram:**
  - hero sem "laudos/fundamentar";
  - "Consulta gerada em" e disclaimer da folha de consulta;
  - rodapé com a frase canônica;
  - sem linha de assinatura;
  - sem "Você não precisa escolher entre as normas", sem "Texto literal conferido no DOU" e sem "conferidas fonte a fonte";
  - textos das funções empilhadeira e vigilante;
  - "Confira sempre a redação oficial na fonte indicada";
  - veredictos "Enquadra / Não enquadra pelos dados informados" na NR-15 e na NR-16;
  - "Contexto jurídico (não é critério técnico)".

  Não se mantiveram: R3, R4 e R5.
