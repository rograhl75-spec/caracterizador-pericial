# Caracterizador Pericial — estrutura do site

> **© 2025-2026 Grahl Consultoria e Treinamentos Ltda. Todos os direitos reservados.** O código está público apenas para a publicação no GitHub Pages; isso não autoriza cópia, modificação ou redistribuição. Veja o arquivo [`LICENSE`](LICENSE).

Site estático (HTML, CSS e JavaScript), sem servidor e sem banco de dados. Funciona no GitHub Pages, no Netlify ou aberto direto no navegador.

## Pasta de legislação de referência

Cópias da legislação usada na conferência (decretos, NRs, instruções normativas) ficam na pasta do OneDrive:
<https://1drv.ms/f/c/a738093afe3b4216/IgAWQjv-Ogk4IICnrloBAAAAAZ7Orl_Z130TNUxpTs4Q7UY?e=QSfZuk>.
Ao atualizar um texto legal no site, confira primeiro a redação oficial (Planalto, DOU, MTE) e use essa pasta como apoio.

## Pastas e arquivos

| Arquivo | O que contém | Quando mexer |
|---|---|---|
| `index.html` | Estrutura da página (cabeçalho, rodapé) | Raramente |
| `css/estilo.css` | Cores, fontes e layout (temas claro e escuro) | Mudar visual |
| `img/` | Logo e papel timbrado (retrato e paisagem) | Trocar a marca: substitua mantendo os nomes |
| `dados/normas-base.js` | Marcos legais, agentes do previdenciário, teses, anexos da NR-15, fatores de conversão | Nova tese, novo marco, texto de critério |
| `dados/atualizacoes.js` | Vibração (ISO), cancerígenos (Dec. 10.410/20), palavras-chave da busca | Ajustes de critérios |
| `dados/nr15-anexo11.js` | Quadro 1 do Anexo 11 com sinônimos | Corrigir LT ou incluir outro nome |
| `dados/nr15-anexo13.js` | Anexo 13 completo e Quadro 2 do Anexo 3 | Atualização da NR-15 |
| `dados/nr16.js` | NR-16 completa, anexo por anexo | Atualização da NR-16 |
| `dados/in128-artigos.js` | Texto literal da IN 128/2022 (arts. 286–302) | Nova IN alterando esses artigos |
| `dados/saude.js` | Exposição e vigilância por agente químico: vias de absorção, cancerígenos (IARC e LINACH) e vigilância (NR-07); sem doenças nem CID (nexo é atribuição médica) | Nova monografia IARC, mudança na NR-07 |
| `dados/biblioteca.js` | Quadros dos decretos, LINACH e textos das planilhas | Raramente |
| `dados/fontes.js` | Fontes oficiais: versão considerada no app, data da conferência e o que o robô vigia | Depois de revisar uma alteração |
| `dados/novidades.js` | Novidades na base (o que mudou, quando e onde consultar), exibidas no Início | A cada atualização da base |
| `dados/textos.js` | NR-01 (item 1.5 e Anexo I, do texto consolidado do MTE 2025-I-3) e itens gerais da NR-15 (15.1 a 15.7) para os textos legais navegáveis; a IN 128, a NR-16 e a Lei 8.213 vêm de `in128-artigos.js`, `nr16.js` e `biblioteca.js` | Atualizar quando a NR-01 ou a NR-15 mudar |
| `dados/historico-nr.js` | Histórico de alterações das NR-01, NR-15 e NR-16 (cabeçalho e anotações dos textos consolidados do MTE) | Incluir cada nova portaria de alteração |
| `dados/funcoes.js` | Consulta por função: agentes, anexos e teses a investigar em cada atividade (pontos de partida, não enquadramento) | Incluir ou ajustar funções |
| `dados/ajuda.js` | Tutorial de boas-vindas e textos de "Como usar esta tela" de cada aba | Mudar ou incluir dicas |
| `dados/glossario.js` | Glossário técnico e jurídico (aparece na Biblioteca e na busca) | Incluir ou ajustar termo |
| `dados/alertas.js` | Alertas gravados pelo robô (aparecem como faixa no topo do site) | Marcar alerta como `revisado` |
| `scripts/monitor.mjs` | Robô que verifica as fontes oficiais todo dia | Incluir ou ajustar fonte vigiada (em `fontes.js`) |
| `js/motor.js` | Regras de enquadramento por período (cálculos) | Mudar critério de cálculo |
| `js/app.js` | Telas, busca, impressão, casos salvos, perfil do profissional | Mudar funcionamento das telas |
| `termos.html`, `privacidade.html` | Termos de uso e política de privacidade (minutas) | Após revisão jurídica |
| `tests/` | Testes automáticos da lógica de enquadramento | Ao mudar `js/motor.js` ou regras |

A ordem de carregamento dos scripts no `index.html` importa: dados primeiro, depois `motor.js`, por último `app.js`.

## Publicar no GitHub Pages

1. Crie um repositório público (ex.: `caracterizador-pericial`).
2. Envie todo o conteúdo desta pasta (Add file → Upload files), mantendo as subpastas.
3. Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
4. Endereço: `https://SEU-USUARIO.github.io/caracterizador-pericial`.

Para atualizar, edite o arquivo no próprio GitHub (ícone de lápis) ou envie a nova versão por cima. O site atualiza em um ou dois minutos.

### Domínio próprio: `caracterizador.grahlconsultoria.com.br`

Situação: ativo desde 02/12/2026 (CNAME no Registro.br, arquivo `CNAME`, HTTPS obrigatório). O domínio `grahlconsultoria.com.br` está verificado no GitHub Pages pelo registro TXT `_github-pages-challenge-rograhl75-spec`: não apague esse TXT nem o CNAME `caracterizador`.

O app usa só endereços relativos e funciona em qualquer domínio. A troca segue esta ordem (fora dela, o site sai do ar, porque o endereço `github.io` passa a redirecionar para o domínio assim que ele é ativado):

1. **DNS (Registro.br):** em registro.br → domínio `grahlconsultoria.com.br` → DNS → Editar zona → Nova entrada: tipo **CNAME**, nome **caracterizador**, dados **rograhl75-spec.github.io.** → Salvar. A propagação leva de minutos a algumas horas.
2. **Proteção do domínio (recomendado):** em github.com → Settings (da conta) → Pages → Add a domain → `grahlconsultoria.com.br`; o GitHub mostra um registro **TXT** para criar na mesma zona do Registro.br. Isso impede que outra conta do GitHub use subdomínios da Grahl.
3. **Backup:** os dados salvos (casos, perfil, favoritos) ficam presos ao endereço. Antes da troca, no endereço atual: Perfil e dados → Baixar backup completo. Depois, no endereço novo: Restaurar backup (as imagens do timbrado precisam ser escolhidas de novo).
4. **Ativar:** com o DNS respondendo, o arquivo `CNAME` (com `caracterizador.grahlconsultoria.com.br`) entra na branch `main`, ou o domínio é informado em Settings → Pages → Custom domain. Depois que o certificado sair (minutos), marque **Enforce HTTPS**.
5. **Conferir:** `https://caracterizador.grahlconsultoria.com.br` abre o app, o endereço antigo redireciona para ele e o modo sem internet volta a funcionar após a primeira visita.

## Recursos de consulta

- **Regra na data** (Aposentadoria especial): escolha uma data e veja, agente por agente, a norma e o critério do período, com os marcos gerais (categoria profissional, EPI, formulário, conversão, cancerígenos).
- **Comparar duas datas** (Regra na data → "Comparar com outra data"): marcos gerais e regra de cada agente lado a lado, com selo "mudou" e a opção de mostrar só os agentes cuja regra muda.
- **Teses:** etiqueta de situação (firmada, embargos pendentes, em julgamento, em revisão), filtro por situação, "Copiar citação" e "Copiar link" (endereço `#teses/<código>`). A situação de cada tese fica em `SITUACAO_TESE`, em `dados/normas-base.js`.
- **Novidades na base** (Início) e **Glossário** (Biblioteca), ambos pesquisáveis na busca geral.
- **Textos legais navegáveis** (Biblioteca → Textos legais navegáveis): Lei 8.213/91 arts. 57 e 58, IN 128/2022 arts. 286 a 302, NR-01 (item 1.5, GRO/PGR, e Anexo I, definições), NR-15 itens 15.1 a 15.7 e itens gerais da NR-16, com índice, filtro, "Copiar citação" e "Copiar link" por artigo ou item (endereço `#biblioteca/textos/<documento>/<item>`, ex.: `#biblioteca/textos/in128/290`).
- **Consultados recentemente** (Início): as 10 últimas fichas, anexos, funções, teses e textos legais abertos, guardados só no navegador (`caracterizador:recentes`), com botão Limpar.
- **Siglas explicadas no texto:** a primeira ocorrência de cada sigla do glossário em cada tela (PPP, LTCAT, NEN, IBUTG, LINACH, EPI…) fica sublinhada e abre a definição ao clicar. O mapa sigla → termo é `SIGLAS`, em `js/app.js`; textos legais literais não são marcados.
- **Ver também:** no fim da ficha do agente e dos anexos da NR-15 e da NR-16, atalhos para os anexos, agentes e funções relacionados. As ligações vêm do campo `nr15` de cada agente (`dados/normas-base.js`) e dos campos `ag`, `nr15` e `nr16` de `dados/funcoes.js`.
- **Impressão de teses e textos legais:** cada tese tem "Imprimir"; acima da lista, "Imprimir estas N teses" imprime o filtro atual. Nos textos legais navegáveis, "Imprimir este texto" imprime o documento (ou só os itens encontrados, se houver filtro). Usa o mesmo timbrado das fichas.
- **Histórico das NRs** (Biblioteca): portarias do cabeçalho "Alterações/Atualizações" da NR-01, NR-15 e NR-16, com o que as anotações do texto consolidado do MTE indicam (anexo ou item incluído, alterado, revogado). Dados em `dados/historico-nr.js`, gerados dos PDFs oficiais por `scripts/gerar-historico-nr.py` (uso no cabeçalho do script); atualize quando o robô avisar de nova portaria.
- **Zonas de entrada:** onde o usuário digita, os campos ficam num bloco azul-claro "Seus dados", separado do bloco "Resultado". A divisão é feita depois de cada desenho da tela por `zonear()` (`js/app.js`), conforme a lista `ZONAS` (simulações das fichas, períodos do caso, calculadoras da NR-15, NR-16, Regra na data e perfil). Os campos principais (`OBRIG`) mostram "obrigatório" e ficam com borda tracejada enquanto vazios. Na impressão, cores e títulos das zonas não aparecem.
- **Instruções e "onde encontrar":** cada zona "Seus dados" abre com uma instrução curta (`instrPara`, `INSTR_SIM`, `INSTR_INS`) e os campos principais mostram de onde tirar o dado (`ONDE`: campo do PPP, LTCAT, laudo, CA). "Ocultar instruções" esconde instruções e "onde encontrar" em todas as telas; "Mostrar instruções" traz de volta (guardado neste navegador).
- **Data de conferência das teses:** cada tese mostra "conferida em dd/mm/aaaa" ao lado da situação. A data vem de `TESE_CONF` (exceções) e `TESE_CONF_PADRAO` em `dados/normas-base.js`; a revisão semanal atualiza a data das teses cuja situação conseguiu confirmar e mantém a anterior nas demais.
- **Peso de cada situação na dose (ruído):** nas leituras instantâneas da ficha do ruído e na calculadora do Anexo 1 da NR-15, a coluna "Peso na dose" mostra a fração Ci/Ti de cada situação sobre a dose total, com barra, e uma frase indica a situação que mais pesa (`pesoCel`, `pesoNota`).
- **eSocial, Tabela 24:** cada ficha de agente mostra o(s) código(s) do S-2240 (`ESOCIAL24` em `dados/atualizacoes.js`, leiaute S-1.3 consolidado até a NT 08/2026, conferido em 01/12/2026). Agentes fora do Anexo IV mostram a orientação sobre 05.01.001 e 09.01.001. Um teste confere que todo agente do Anexo IV tem código. Ao sair nova nota técnica, confira a tabela e atualize `ESOCIAL24_FONTE`.
- **Transparência dos cálculos:** a folha de consulta do caso traz a "Memória de cálculo" (dados informados por período, valores derivados e fórmulas; `memoriaCalculo` em `js/app.js`) e, no rodapé de toda folha, a data da base normativa (intervalo das datas "conferido" de `dados/fontes.js`). A página pública `casos-teste.html` roda no navegador os casos de `js/casos.js` (enquadramento e fórmulas, com o resultado esperado e o fundamento); o mesmo arquivo roda nos testes do repositório. Ao mudar uma regra, atualize ou acrescente o caso correspondente.
- **Data prevista do tempo especial:** quando faltam dias para 15, 20 ou 25 anos, a barra de totais e a folha de consulta mostram em que data o tempo seria completado se a exposição continuasse sem interrupção depois do último dia especial reconhecido (`situacaoTempo`). Não considera carência, idade mínima nem regras de transição: comparar regras de aposentadoria fica fora do escopo do app.
- **Protetor auditivo na insalubridade:** a calculadora do Anexo 1 tem o campo opcional NRRsf; o app subtrai a atenuação de cada nível (ou do Lavg), recalcula a dose e diz se o protetor neutraliza (dose até 100%), com as Súmulas 80 e 289 do TST e o aviso de que, para a aposentadoria especial, o EPI não descaracteriza o ruído (STF, Tema 555) (`protAud`).
- **Pontos de atenção do caso:** na tela do caso, regras fixas (sem IA) apontam o que conferir no PPP e no LTCAT conforme os períodos (técnica do ruído após 19/11/2003, NE para o INSS, TE no calor até 1997, agente fora do Anexo IV, categoria após 28/04/1995, EPI antes de 03/12/1998, LINACH, conversão até 13/11/2019, condição não marcada), mais uma lista de conferência do PPP (`pontosAtencao`). Os pontos também saem na folha de consulta.
- **Roteiro de quesitos:** `dados/quesitos.js` traz quesitos gerais da aposentadoria especial, específicos por tipo de agente (ruído, calor, vibração, químicos, biológicos, eletricidade, radiações e demais), de insalubridade (NR-15) e de periculosidade (NR-16). Aparecem nas fichas dos agentes (ruído: passo "Documentar") e na lateral das telas da NR-15 e da NR-16, com botão "Copiar quesitos". São roteiro de consulta, não modelo de laudo ou petição.
- **Ficha rápida do Anexo 11:** `dados/a11-ficha.js` traz o CAS das 147 entradas do Quadro 1 (PubChem, conferido em 01/12/2026, com dígito verificador validado em teste) e, para os agentes citados no Anexo IV do Decreto 3.048/99, o código e o código da Tabela 24 do eSocial. Ao escolher um agente ("Usar" ou "Ficha"), a calculadora mostra CAS, LT, grau, teto, pele, LINACH (pelo CAS, em `LIB.linach`) e o enquadramento previdenciário. A pesquisa aceita o CAS.
- **Importar do CNIS:** na tela do caso, "Importar do CNIS" lê o texto colado do Extrato Previdenciário (`cnisLer` em `js/cnis.js`, só no navegador, sem gravar o texto): reconhece cada vínculo pelo CNPJ ou CEI, com empregador, início, fim (ou fim estimado pela última remuneração) e o indicador IEAN. O usuário escolhe os vínculos e o agente e os adiciona como períodos. O CNIS não prova atividade especial; o aviso fica na tela. Se o leiaute do extrato mudar, ajuste `cnisLer` e o teste com o texto de exemplo.
- **Vibração por equipamento:** na calculadora do Anexo 8 (redação de 2014), "Por equipamento" recebe a aceleração e as horas de cada equipamento e calcula o aren combinado, aren = √(Σ aᵢ² · Tᵢ / 8 h) (NHO-09 e NHO-10), o peso de cada equipamento e os "pontos" (convenção do HSE adaptada: 100 pontos no nível de ação da NR-09, Anexo 1; limite em 400 pontos para mãos e braços e 484 para corpo inteiro). O critério legal continua sendo o aren; o VDVR é avaliado à parte.
- **Incerteza de medição (informativa):** só na calculadora do Anexo 1 da NR-15, o campo opcional "Incerteza expandida U" mostra a faixa NEN ± U e se o limite de 85 dB(A) fica dentro dela (`incertezaHtml`). Não muda o resultado: a NR-15, a NHO-01 e a IN 128 comparam o valor medido com o limite. De propósito, não aparece nas fichas de aposentadoria especial.
- **Atualização automática:** o service worker busca os arquivos com revalidação (`cache: 'no-cache'`), para não misturar versões nos 10 minutos de cache do GitHub Pages. Quando um service worker novo assume a aba (`controllerchange`), a página recarrega sozinha se estiver em segundo plano ou se ninguém estiver digitando; com um campo em uso, mostra a faixa e recarrega assim que a pessoa para de digitar (até 1 minuto) ou sai da aba. Depois da recarga, um aviso mostra a versão nova. A verificação roda ao voltar para a aba, ao focar a janela e a cada 15 minutos.
- **Anexos qualitativos da NR-15 (5, 6, 7, 9, 10, 13, 13-A e 14):** `dados/nr15-quali.js` traz o texto literal dos itens de cada anexo e a linha do quadro "Graus de insalubridade" (PDFs oficiais do MTE, conferidos em 02/12/2026), os critérios do próprio texto que decidem o resultado (necessários, alternativos ou excludentes) e um check-list de caracterização (roteiro de inspeção; não muda o resultado e sai na folha). No Anexo 9, o check-list usa critérios de referência da ACGIH (TLV para estresse por frio). O Anexo 13-A é só informativo: não caracteriza insalubridade e remete ao Anexo 13. O Anexo 5 compara as doses da dosimetria com os limites da CNEN NN-3.01. O art. 253 da CLT não é usado na caracterização.
- **Versão do app:** aparece no cabeçalho, abaixo do nome ("Versão 44 · 01/12/2026 às 18:38", hora de Brasília da publicação), e nas folhas impressas. A cada publicação, aumente `APP_VERSAO` (número, data e hora) em `js/app.js` junto com `VERSAO` em `sw.js`; um teste confere que as duas são iguais.
- **Google Fonts só após o aceite:** as fontes do Google são carregadas por `carregarFontes()` depois do aceite dos termos (o Google recebe o IP do acesso); antes, valem as fontes do sistema.
- **Calor por período:** até 05/03/1997 o Decreto 53.831/64 (1.1.1) fala em temperatura efetiva (TE) acima de 28 °C; a partir de 06/03/1997 vale o IBUTG do Anexo 3 da NR-15. A linha de calor tem a calculadora "Calcular a partir das leituras": com tbs, tbu e velocidade do ar dá a umidade relativa (psicrômetro) e a TE (fórmula de Missenard modificada); com o globo, a TE corrigida (TEC); com tbn, tg e tbs, o IBUTG. Os botões "Usar" copiam o valor para o campo. Sem TE informada, o IBUTG é usado como referência e o resultado avisa. As funções ficam em `js/motor.js` (`ibutgDe`, `urPsicrometro`, `temperaturaEfetiva`).
- **Calculadoras da NR-15 por redação:** a do Anexo 3 escolhe a redação pela data da exposição: a original (Quadros 1 e 2, regime × atividade, até 10/12/2019, com a OJ 173, II, para céu aberto) ou a da Portaria 1.359/2019 (M em W). Ambas calculam o IBUTG a partir de tbn, tg e tbs. A do Anexo 8 tem a redação original (até 13/08/2014: perícia com base na ISO 2631/5349) e a da Portaria 1.297/2014 (aren e VDVR).
- **Frio e vibração até 05/03/1997:** frio enquadra com temperatura do local inferior a 12 °C (53.831/64, 1.1.2) ou câmara frigorífica/fabricação de gelo (83.080/79); vibração enquadra com martelete ou máquina a ar comprimido acima de 120 golpes por minuto (53.831/64, 1.1.5).
- **Campos de entrada:** todo campo numérico mostra um exemplo, aceita vírgula ou ponto e avisa, embaixo do campo, quando o valor não é número ou está fora da faixa usual (ex.: dB(A) entre 30 e 140, IBUTG entre 0 e 60 °C). Datas avisam fim anterior ao início, período antes de 26/08/1960 e data futura. As faixas ficam em `REGRAS_CAMPO`, em `js/app.js`. A Simulação de enquadramento tem o guia "Como preencher". Termos técnicos (Te, Lavg, NE, IBUTG, M, aren, VDVR, NRRsf) são explicados em uma linha embaixo dos campos (`DICAS`). Ponto como milhar ("1.500") é aceito e o campo mostra como foi entendido. A pesquisa geral acha as calculadoras e a simulação ("simulação", "calculadora"); Enter ou seta para baixo vão ao primeiro resultado e Esc volta à tela anterior.
- **Links diretos:** fichas de agentes, anexos da NR-15 e da NR-16 e funções têm "Copiar link". O endereço `#ir/<destino>` abre direto o conteúdo (ex.: `#ir/ag:calor`, `#ir/a15:3`, `#ir/a16:a2`, `#ir/funcao:soldador`); as funções usam o nome, não a posição na lista.
- **Busca geral:** prioriza palavras que começam pelo termo digitado; só procura no meio das palavras se não houver resultado. Os botões de área (Aposentadoria especial, Funções, NR-15, NR-16, Teses, Textos legais, Biblioteca, Novidades) mostram quantos resultados há em cada uma e filtram a lista; filtrada, a lista mostra até 60 resultados por seção.

## Uso sem internet (app instalável)

O `sw.js` (service worker) e o `manifest.webmanifest` permitem instalar o app no celular ou no computador e abri-lo sem conexão. Com internet, ele sempre busca a versão mais nova; sem internet, usa a última cópia salva. **Ao criar um arquivo novo no site, inclua-o na lista `ARQUIVOS` do `sw.js` e mude `VERSAO`.** Funciona só na versão publicada (https), não abrindo o `index.html` direto do computador.

## Casos, perfil e privacidade

- **Vários casos:** em Aposentadoria especial → Simulação de enquadramento, a barra "Meus casos" cria, duplica, exclui, exporta e importa casos (arquivos `.json`). O formato antigo (um caso só) é migrado automaticamente.
- **Perfil e dados:** nome, profissão, registro (CREA, CRM, OAB) e timbrado próprio (imagem A4) ou cabeçalho simples. Esses dados saem no cabeçalho e na identificação das folhas de consulta. Ali também ficam o backup completo e o botão para apagar todos os dados.
- **Privacidade:** tudo fica no navegador do usuário (localStorage); nada é enviado a servidor. No primeiro acesso aparece o aviso de aceite dos Termos de uso.

## Testes

`node --test tests/motor.test.mjs` roda os testes da lógica (limites de ruído por período, regras da IN 170/2024, EPI, Tema 383 da TNU, conversão até 13/11/2019, totais do caso-exemplo e integridade da base). O GitHub roda os mesmos testes a cada pull request (`.github/workflows/testes.yml`). Se uma mudança alterar um resultado, o teste falha e mostra a diferença.

## Atualização automática da legislação

O robô `scripts/monitor.mjs` roda duas vezes por dia no GitHub Actions (`.github/workflows/monitor-legislacao.yml`, 07:17 e 18:43 de Brasília, ou pelo botão **Actions → Monitor da legislação → Run workflow**). Ele:

1. abre as páginas oficiais listadas em `dados/fontes.js` (NR-01, 09, 10, 15 e 16 no MTE; portarias SST do ano; INs do INSS; Lei 8.213, Decreto 3.048 e EC 103 no Planalto; NHO da Fundacentro; busca no Diário Oficial);
2. compara com a verificação anterior (`scripts/estado.json`);
3. se aparecer documento novo ou o texto mudar, grava um alerta em `dados/alertas.js` (o site mostra a faixa "aguardando revisão") e **abre uma Issue** no GitHub, que chega por e-mail.

Nada no conteúdo jurídico muda sozinho. Para concluir uma revisão: corrija os arquivos de `dados/` se for o caso, atualize `versao` e `conferido` da fonte em `dados/fontes.js`, troque o `status` do alerta para `revisado` em `dados/alertas.js` e feche a Issue.

**Análise pelo Claude (opcional):** cadastre o segredo `ANTHROPIC_API_KEY` em Settings → Secrets and variables → Actions. Com ele, cada documento novo é lido e a Issue traz um resumo do impacto ("Impacto: alto/médio/nenhum"). Sem o segredo o robô funciona igual, só sem o resumo.

**Permissões:** em Settings → Actions → General → Workflow permissions, marque *Read and write permissions* para o robô poder gravar os alertas.

**Limites:** sites do governo às vezes bloqueiam acessos de fora do Brasil (os servidores do GitHub ficam nos EUA). Se uma fonte ficar 7 verificações seguidas sem resposta, o robô abre um alerta avisando. A jurisprudência (STF, STJ, TNU, TST) não tem página fácil de comparar: fica a cargo da auditoria semanal.

Teste local: `node scripts/monitor.mjs --dry` (não grava nada).

## Observação

Ferramenta de apoio técnico. Não substitui a análise do caso concreto nem a redação oficial das normas.

## Segurança e desempenho

- **Arquivos importados** (backup ou caso) são validados: ids, datas, tempos, campos de medição, favoritos e perfil passam por listas de campos e tamanhos; o aceite dos termos e as imagens não são importados. Se algum dado salvo travar uma tela, aparece um aviso com saída, nunca a tela em branco.
- **CSP** no `index.html`: scripts só do próprio site; estilos e fontes também do Google Fonts. Links de alertas do robô só para sites oficiais em https (`gov.br`, `jus.br`, `leg.br`).
- **Robô (GitHub Actions)**: actions fixadas por SHA, SDK do Claude com versão travada (`scripts/package-lock.json`, `npm ci --ignore-scripts`), token de escrita só no passo de gravação; Dependabot avisa de atualizações (`.github/dependabot.yml`).
- **Service worker**: em conexão lenta usa a cópia local e atualiza o cache quando a resposta chega.
- **Navegador antigo** (sem ES2020): `js/compat.js` mostra um aviso em vez da tela em branco.
- Relatórios completos em `docs/auditorias/`.
