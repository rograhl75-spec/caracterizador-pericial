/* ===== Roteiros de quesitos (consulta) =====
   Perguntas técnicas sugeridas para perito, assistente técnico e advogado. São roteiro de consulta, não modelo de laudo
   nem de petição: adapte ao caso. QUESITOS.ap: gerais da aposentadoria especial + específicos por motor (engine) do agente;
   QUESITOS.ins: insalubridade (NR-15); QUESITOS.per: periculosidade (NR-16). */
var QUESITOS = {
 ap_geral: [
  'Quais atividades o(a) segurado(a) exerceu em cada período, em que setor e em que local?',
  'Nessas atividades houve exposição ao agente nocivo indicado? Por qual fonte, processo ou tarefa?',
  'A exposição era habitual e permanente, não ocasional nem intermitente, durante a jornada?',
  'O PPP e o LTCAT do período descrevem corretamente o agente, a intensidade ou concentração e a técnica de avaliação? Há divergência entre os documentos e a realidade observada?',
  'O laudo é contemporâneo ao período? Se extemporâneo, houve alteração do ambiente, do leiaute, das máquinas ou das medidas de controle desde então (IN 128/2022, art. 279)?',
  'Havia proteção coletiva ou individual? Era eficaz para neutralizar o agente? Havia CA válido, treinamento, fiscalização do uso e troca periódica?'
 ],
 ap: {
  ruido: ['Qual o nível de exposição (Lavg ou NEN), a metodologia (NR-15 ou NHO-01), o fator de duplicação (q = 5 ou q = 3) e o equipamento usado (dosímetro ou medidor de leitura instantânea)?',
          'Qual a duração da jornada e o tempo de exposição em cada situação acústica?',
          'O nível supera o limite vigente em cada período: 80 dB(A) até 05/03/1997, 90 dB(A) até 18/11/2003 e NEN de 85 dB(A) a partir de 19/11/2003?'],
  calor: ['Qual o índice de calor do período: temperatura efetiva (TE) até 05/03/1997 ou IBUTG depois? Quais as leituras (tbs, tbu, tbn, tg)?',
          'A fonte de calor era artificial? Qual a taxa metabólica da atividade e o regime de trabalho e descanso?',
          'O valor supera o limite do Anexo 3 da NR-15 na redação vigente no período (Quadros originais até 10/12/2019 ou Portaria 1.359/2019)?'],
  vibracao: ['A vibração era de corpo inteiro ou de mãos e braços? Quais os valores de aren e VDVR e a metodologia (NHO-09 ou NHO-10)?',
             'Os valores superam o Anexo 8 da NR-15 (a partir de 13/08/2014) ou as referências ISO 2631 (corpo inteiro) e ISO/DIS 5349 (mãos e braços) no período de 06/03/1997 a 12/08/2014? Até 05/03/1997, havia martelete ou máquina a ar comprimido acima de 120 golpes por minuto?'],
  quimico: ['Quais os agentes químicos e em que forma (poeira, fumo, névoa, vapor, gás)? Constam do Anexo IV do Decreto 3.048/99?',
            'A avaliação do agente é qualitativa ou quantitativa? Se quantitativa, qual a concentração e o limite de tolerância (NR-15, Anexos 11 e 12)?',
            'O agente é cancerígeno do Grupo 1 da LINACH, com registro CAS? Havia medida de controle que eliminasse a nocividade a partir de 01/07/2020?'],
  biologico: ['O trabalho se enquadra em alguma alínea do código 3.0.1 do Anexo IV (estabelecimento de saúde com pacientes portadores de doenças infectocontagiosas ou materiais contaminados, coleta de lixo, esgoto etc.)?',
              'O contato com o agente era inerente à atividade, e não eventual? Em que setores e tarefas?'],
  eletricidade: ['Havia exposição a tensão superior a 250 V? Em que tarefas, instalações e com que frequência?',
                 'A exposição continuou após 05/03/1997? Há prova técnica do risco, considerando que o agente não consta do Anexo IV (STJ, Tema 534; Tema 1475 em julgamento)?'],
  radion: ['Qual a fonte de radiação ionizante, a atividade e a dose registrada pela dosimetria individual?', 'A exposição supera o limite do Anexo 5 da NR-15 (norma da CNEN)?'],
  outro: ['A atividade corresponde à descrita no código do decreto vigente em cada período?', 'Há prova documental (PPP, LTCAT, laudos da época) da condição descrita?']
 },
 ins: [
  'Quais as atividades e o local de trabalho do(a) reclamante?',
  'Há exposição a agente insalubre previsto na NR-15? Em qual anexo?',
  'Para agente avaliado por limite: qual a intensidade ou concentração medida, a metodologia e o limite de tolerância? A medição representa as condições habituais de trabalho?',
  'Para agente qualitativo: a atividade consta do anexo e foi constatada na inspeção do local?',
  'Houve fornecimento de EPI com CA, treinamento, fiscalização do uso e troca periódica? O EPI neutralizava o agente (Súmulas 80 e 289 do TST)?',
  'A exposição era permanente ou intermitente? (O trabalho intermitente não afasta, só por isso, o adicional: Súmula 47 do TST.)',
  'Qual o grau de insalubridade (mínimo, médio ou máximo) e em que período?'
 ],
 per: [
  'Quais as atividades e as áreas em que o(a) reclamante trabalhava?',
  'Houve atividade ou operação perigosa prevista na NR-16? Em qual anexo e item?',
  'O(a) reclamante ingressava ou permanecia em área de risco? Com que frequência e por quanto tempo (Súmula 364 do TST: permanente ou intermitente, e não eventual ou por tempo extremamente reduzido)?',
  'No caso de inflamáveis ou explosivos: quais as quantidades armazenadas e as distâncias do posto de trabalho até a área de risco?',
  'No caso de energia elétrica: havia trabalho no sistema elétrico de potência ou em instalações energizadas, na zona de risco ou na zona controlada (NR-10 e Anexo 4 da NR-16)?',
  'Em que período houve a exposição?'
 ]
};
if (typeof module !== 'undefined') module.exports = {QUESITOS};
