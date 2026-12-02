/* ===== NR-15: anexos de avaliação qualitativa (e o Anexo 5, cujo LT é o da CNEN) =====
   Texto transcrito dos PDFs oficiais do MTE (normas-regulamentadoras-vigentes), conferido em 02/12/2026.
   Cada anexo:
   - texto: itens literais do anexo e a linha do quadro "Graus de insalubridade" da NR-15;
   - criterios: requisitos do próprio texto que decidem o resultado ('req' necessário, 'ou' alternativo, 'exc' excludente);
   - checklist: roteiro de inspeção para a caracterização (não muda o resultado; sai na folha de consulta);
   - acgih: referência técnica da ACGIH (valores-limite de exposição, edição 2026), só para entender o risco; não é critério legal e não muda o resultado;
   - notas, fonte. info:true = anexo sem caracterização de insalubridade (só consulta). */
var NR15_BASE_URL = 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/';
var QUALI15 = {
 '5': {
  texto:[
   ['Anexo 5', 'Nas atividades ou operações onde trabalhadores possam ser expostos a radiações ionizantes, os limites de tolerância, os princípios, as obrigações e controles básicos para a proteção do homem e do seu meio ambiente contra possíveis efeitos indevidos causados pela radiação ionizante, são os constantes da Norma CNEN-NN-3.01: "Diretrizes Básicas de Proteção Radiológica", de março de 2014, aprovada pela Resolução CNEN n.º 164/2014, ou daquela que venha a substituí-la. (Atualizado pela Portaria MTb n.º 1.084, de 18 de dezembro de 2018)'],
   ['15.1.1', 'São consideradas atividades ou operações insalubres as que se desenvolvem acima dos limites de tolerância previstos nos Anexos nº 1, 2, 3, 5, 11 e 12.'],
   ['Quadro de graus', 'Anexo 5 — Níveis de radiações ionizantes com radioatividade superior aos limites de tolerância fixados neste Anexo: 40%.']
  ],
  dose:true,
  notas:[
   'Limites de dose para trabalhadores na CNEN NN-3.01 (2014): dose efetiva de 20 mSv por ano, como média em 5 anos consecutivos, sem exceder 50 mSv em nenhum ano; dose equivalente de 20 mSv/ano no cristalino e de 500 mSv/ano na pele e nas extremidades (mãos e pés). Confira os valores na norma da CNEN vigente.',
   'A prova usual é o histórico de dosimetria individual (dosímetro de tórax ou de extremidade) mantido pelo serviço de radioproteção.',
   'Periculosidade: a exposição a radiações ionizantes ou substâncias radioativas nas atividades da Portaria MTE 518/2003 gera adicional de periculosidade (OJ 345 da SDI-1 do TST). Os adicionais não se acumulam (TST, IRR Tema 17).'
  ],
  acgih:[
   'Valor-limite para radiação ionizante (documentação de 2021): a ACGIH adota as diretrizes do Conselho Nacional de Proteção Radiológica dos EUA e da Comissão Internacional de Proteção Radiológica; princípios de justificação, otimização (doses tão baixas quanto razoavelmente exequível) e limite de dose',
   'Para os efeitos estocásticos (câncer) não há limiar de dose identificado: qualquer dose acrescenta risco, por isso a ênfase é manter as doses tão baixas quanto razoavelmente exequível, bem abaixo do limite',
   'Limites da ACGIH: dose efetiva de até 50 mSv por ano e acumulada de até 10 mSv vezes a idade em anos; cristalino até 50 mGy por ano; pele e extremidades até 500 mGy por ano',
   'Radônio entra na dose anual quando a concentração no ar passar de 300 Bq/m³ após as medidas de mitigação',
   'Na NR-15 o limite é o da CNEN NN-3.01 (mais restritivo na média anual: 20 mSv por ano em 5 anos), e é ele que decide o Anexo 5'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-05.pdf'
 },
 '6': {
  texto:[
   ['Anexo 6', 'Este Anexo trata dos trabalhos sob ar comprimido e dos trabalhos submersos.'],
   ['1.1', 'Trabalhos sob ar comprimido são os efetuados em ambientes onde o trabalhador é obrigado a suportar pressões maiores que a atmosférica e onde se exige cuidadosa descompressão, de acordo com as tabelas anexas.'],
   ['1.3', 'O disposto neste item aplica-se a trabalhos sob ar comprimido em tubulões pneumáticos e túneis pressurizados.'],
   ['1.3.19', 'As atividades ou operações realizadas sob ar comprimido serão consideradas insalubres de grau máximo.'],
   ['2.1, XVII', 'Mergulhador: o profissional qualificado e legalmente habilitado para utilização de equipamentos de mergulho, submersos.'],
   ['2.1, XX', 'Operação de Mergulho: toda aquela que envolve trabalhos submersos e que se estende desde os procedimentos iniciais de preparação até o final do período de observação.'],
   ['2.14.2', 'A atividade de mergulho é considerada como atividade insalubre em grau máximo.'],
   ['Quadro de graus', 'Anexo 6 — Ar comprimido: 40%.']
  ],
  criterios:[
   {k:'ar', rot:'Trabalho sob ar comprimido, com pressão maior que a atmosférica, em tubulão pneumático ou túnel pressurizado', item:'1.1, 1.3 e 1.3.19', tipo:'ou'},
   {k:'merg', rot:'Atividade de mergulho (trabalho submerso, em operação de mergulho)', item:'2.1, XVII e XX, e 2.14.2', tipo:'ou'}
  ],
  checklist:[
   {g:'Ar comprimido (item 1)', itens:[
    'Local identificado como tubulão pneumático ou túnel pressurizado (1.2, j e l; 1.3)',
    'Pressão de trabalho registrada, maior que a atmosférica (1.2, i)',
    'Há câmara de trabalho e campânula ou eclusa de pessoal (1.2, a, c e d)',
    'Compressão e descompressão controladas pelas tabelas do anexo, com registro (1.1)',
    'Encarregado de ar comprimido e médico qualificado designados (1.2, e e f)']},
   {g:'Mergulho (item 2)', itens:[
    'Trabalhador é mergulhador qualificado e legalmente habilitado (2.1, XVII)',
    'Atividade faz parte de operação de mergulho, da preparação ao período de observação (2.1, XX)',
    'Trabalhador com 18 anos ou mais (2.14.1)']}
  ],
  notas:['O anexo define a insalubridade pela própria atividade (item 15.1.3): basta a atividade descrita, sem medição. O restante do anexo (itens 1.3.1 a 1.3.18 e 2.2 a 2.13) trata de procedimentos, tabelas de descompressão e obrigações do contratante.'],
  acgih:[
   'A ACGIH não tem valor-limite para pressão hiperbárica: o tema está na lista de assuntos em estudo da edição 2026',
   'Não há, portanto, critério da ACGIH a aplicar: a NR-15 caracteriza a insalubridade pela própria atividade (ar comprimido ou mergulho), sem medição'
  ],
  fonte:'normas-regulamentadora/normas-regulamentadoras-vigentes/nr-15-anexo-6-trabalho-sob-condicoes-hiperbaricas.pdf'
 },
 '7': {
  texto:[
   ['1', 'Para os efeitos desta norma, são radiações não-ionizantes as microondas, ultravioletas e laser.'],
   ['2', 'As operações ou atividades que exponham os trabalhadores às radiações não-ionizantes, sem a proteção adequada, serão consideradas insalubres, em decorrência de laudo de inspeção realizada no local de trabalho.'],
   ['3', 'As atividades ou operações que exponham os trabalhadores às radiações da luz negra (ultravioleta na faixa - 400-320 nanômetros) não serão consideradas insalubres.'],
   ['15.1.4', 'São consideradas atividades ou operações insalubres as que se desenvolvem comprovadas através de laudo de inspeção do local de trabalho, constantes dos Anexos nº 7, 8, 9 e 10.'],
   ['Quadro de graus', 'Anexo 7 — Radiações não-ionizantes consideradas insalubres em decorrência de inspeção realizada no local de trabalho: 20%.']
  ],
  criterios:[
   {k:'fonte', rot:'Exposição a micro-ondas, radiação ultravioleta ou laser', item:'1', tipo:'req'},
   {k:'semprot', rot:'Sem a proteção adequada (proteção coletiva ou EPI eficaz e efetivamente usado)', item:'2', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'2 e 15.1.4', tipo:'req'},
   {k:'luzneg', rot:'A fonte é luz negra (ultravioleta de 400 a 320 nm)', item:'3', tipo:'exc'}
  ],
  checklist:[
   {g:'Fonte e exposição', itens:[
    'Fonte identificada: ultravioleta (ex.: arco de solda elétrica, lâmpadas germicidas, cura por UV), micro-ondas (ex.: secadores e fornos industriais, diatermia) ou laser (classe do equipamento)',
    'A fonte não é luz negra (UV de 400 a 320 nm) nem radiação solar (OJ 173, I)',
    'Tarefa, tempo de exposição na jornada e distância da fonte descritos',
    'Exposição habitual, como parte da rotina, e não eventual']},
   {g:'Proteção', itens:[
    'Proteções coletivas verificadas (enclausuramento, cortinas ou biombos de solda, intertravamentos, sinalização)',
    'EPI específico para a radiação (ex.: máscara de solda com filtro de tonalidade adequada; óculos para o comprimento de onda do laser) com CA válido',
    'Uso efetivo, treinamento, fiscalização e troca do EPI comprovados (Súmulas 80 e 289 do TST)']}
  ],
  notas:['A radiação solar não gera o adicional (OJ 173, I, da SDI-1 do TST: falta de previsão legal).','O anexo não fixa limite de exposição: a conclusão depende da inspeção e da avaliação da proteção.'],
  acgih:[
   'Ultravioleta (180 a 400 nm, documentação de 2023): o valor-limite protege contra efeitos agudos (eritema da pele e fotoceratite, a “queimadura” da córnea); fontes citadas: arco de solda, lâmpadas germicidas, de descarga e fluorescentes, e o sol',
   'Dose efetiva diária de UV actínico (ponderada pela curva de eficácia espectral, pico em 270 nm) de até 3 mJ/cm²; para UV-A (315 a 400 nm), até 1.000 mJ/cm² em menos de 1.000 s ou 1,0 mW/cm² em exposições mais longas',
   'O risco de câncer de pele depende da dose acumulada e da suscetibilidade individual; substâncias fotossensibilizantes (alguns medicamentos, derivados de alcatrão, corantes) causam reação abaixo do valor-limite',
   'Laser (documentação de 2020): o controle segue a classe do equipamento informada na etiqueta do fabricante; medidas de controle valem para todas as classes, exceto a Classe 1, e normalmente não é preciso medir',
   'Micro-ondas e radiofrequência (30 kHz a 300 GHz, documentação de 2016): o valor-limite restringe o aquecimento dos tecidos (acima de 0,1 MHz) e a eletroestimulação (abaixo); de 3 a 300 GHz, densidade de potência de 100 W/m² (10 mW/cm²); a tabela da ACGIH dá os valores por frequência e o tempo de média',
   'Portadores de marca-passo ou outros implantes eletrônicos podem não estar protegidos pelos valores-limite de campos eletromagnéticos'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-07.pdf'
 },
 '9': {
  texto:[
   ['1', 'As atividades ou operações executadas no interior de câmaras frigoríficas, ou em locais que apresentem condições similares, que exponham os trabalhadores ao frio, sem a proteção adequada, serão consideradas insalubres em decorrência de laudo de inspeção realizada no local de trabalho.'],
   ['15.1.4', 'São consideradas atividades ou operações insalubres as que se desenvolvem comprovadas através de laudo de inspeção do local de trabalho, constantes dos Anexos nº 7, 8, 9 e 10.'],
   ['Quadro de graus', 'Anexo 9 — Frio considerado insalubre em decorrência de inspeção realizada no local de trabalho: 20%.']
  ],
  criterios:[
   {k:'camara', rot:'Trabalho no interior de câmara frigorífica ou em local com condições similares', item:'1', tipo:'req'},
   {k:'semprot', rot:'Exposição ao frio sem a proteção adequada', item:'1', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'1 e 15.1.4', tipo:'req'}
  ],
  checklist:[
   {g:'Ambiente', itens:[
    'Câmara frigorífica ou local com condições similares identificado (temperatura mantida por meio artificial)',
    'Temperatura do ar medida no posto de trabalho (°C), com o instrumento e o horário',
    'Velocidade do ar medida no posto (m/s); em câmara frigorífica, a ACGIH recomenda no máximo 1 m/s no local de trabalho',
    'Índice de sensação térmica do vento (WCT, sigla em inglês de temperatura de sensação do vento) obtido da tabela da ACGIH quando há medição de vento',
    'Tempo de permanência no frio por entrada e na jornada descrito',
    'Termometria no local abaixo de 16 °C; abaixo de −1 °C, temperatura do ar medida e registrada ao menos a cada 4 h']},
   {g:'Proteção adequada à luz da ACGIH (valores-limite de 2026 para estresse por frio; referência técnica, não critério legal)', itens:[
    'Objetivo do valor-limite: impedir que a temperatura interna do corpo caia abaixo de 36 °C e prevenir o congelamento das extremidades',
    'Vestimenta para o corpo inteiro com isolamento compatível com a temperatura do ar e o ritmo de trabalho (figura da ACGIH com o isolamento da vestimenta, em clo), em camadas; camada externa impermeável se houver umidade e corta-vento se houver vento',
    'Vestimenta úmida (suor ou condensação) trocada por roupa seca antes de entrar ou voltar ao frio; meias e palmilhas trocadas diariamente',
    'Calçado adequado à condição (impermeável em local úmido; bota específica abaixo de −18 °C)',
    'Proteção das mãos: luvas abaixo de 16 °C em trabalho sedentário, de 4 °C em trabalho leve e de −7 °C em trabalho moderado (sem exigência de destreza fina); mitenes a −17,5 °C ou menos',
    'Trabalho manual fino sem luvas por mais de 10 a 20 min abaixo de 16 °C: há meio de manter as mãos aquecidas (jato de ar quente, aquecedor radiante, placa aquecida)',
    'Cabos de ferramentas e barras de controle metálicos isolados termicamente abaixo de −1 °C; aviso contra o contato da pele nua com superfícies abaixo de −7 °C',
    'Trabalho contínuo com WCT de −7 °C ou menos: abrigo aquecido próximo, com uso em intervalos regulares',
    'Com WCT de −12 °C ou menos: observação constante (dupla ou supervisão), ritmo que não cause suor intenso, adaptação gradual de novos empregados, pausas que evitem ficar parado por longo tempo e assentos metálicos sem proteção',
    'Treinamento: reaquecimento e primeiros socorros, uso da vestimenta, alimentação e hidratação, sinais de congelamento e de hipotermia, práticas seguras de trabalho',
    'Câmara frigorífica: vestimenta corta-vento compatível com a velocidade do ar existente',
    'Controle médico: afastamento do frio a −1 °C ou menos de quem tem doença ou usa medicamento que prejudica a regulação da temperatura; aptidão médica para exposição habitual abaixo de −24 °C (vento até 2 m/s) ou abaixo de −18 °C (vento acima de 2 m/s)']}
  ],
  notas:['A NR-15 não fixa limite de tolerância para o frio: o Anexo 9 é qualitativo; a “proteção adequada” e as “condições similares” são avaliadas na inspeção.','Os critérios da ACGIH são referência técnica para avaliar a "proteção adequada" e as "condições similares"; não são critério legal. Fonte: ACGIH, livro de valores-limite de exposição (TLVs) e índices biológicos (BEIs) de 2026, capítulo de estresse térmico, seção de estresse por frio (documentação de 2018), p. 223–235. A edição atual não traz mais a tabela de regime de trabalho e aquecimento para turno de 4 h nem o limite de −32 °C de temperatura equivalente de resfriamento das edições antigas: o risco de congelamento é avaliado pela tabela de WCT e o regime de aquecimento pelos patamares de −7 °C e −12 °C de WCT.','Previdenciário: o frio só enquadra até 05/03/1997 (temperatura inferior a 12 °C, de fonte artificial).'],
  acgih:[
   'O valor-limite para estresse por frio visa impedir que a temperatura interna do corpo caia abaixo de 36 °C (hipotermia começa abaixo de 35 °C) e prevenir o congelamento das extremidades, que só ocorre com o ar abaixo de 0 °C',
   'Frio, umidade e vento juntos são a condição de maior risco de hipotermia; o vento acelera o resfriamento da pele exposta (índice de sensação térmica do vento, WCT)',
   'Lesão por frio não congelante pode ocorrer com a pele molhada ou imersa por longo tempo entre 0 e 15 °C',
   'Fatores individuais de risco: inatividade, cansaço, doenças endócrinas, idade, lesões de pele, neuropatias, álcool e drogas; fenômeno de Raynaud e medicamentos vasoconstritores para o congelamento',
   'Os critérios de proteção da ACGIH estão no check-list acima'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-09.pdf'
 },
 '10': {
  texto:[
   ['1', 'As atividades ou operações executadas em locais alagados ou encharcados, com umidade excessiva, capazes de produzir danos à saúde dos trabalhadores, serão consideradas insalubres em decorrência de laudo de inspeção realizada no local de trabalho.'],
   ['15.1.4', 'São consideradas atividades ou operações insalubres as que se desenvolvem comprovadas através de laudo de inspeção do local de trabalho, constantes dos Anexos nº 7, 8, 9 e 10.'],
   ['Quadro de graus', 'Anexo 10 — Umidade considerada insalubre em decorrência de inspeção realizada no local de trabalho: 20%.']
  ],
  criterios:[
   {k:'alagado', rot:'Atividade em local alagado ou encharcado, com umidade excessiva', item:'1', tipo:'req'},
   {k:'dano', rot:'Umidade capaz de produzir danos à saúde', item:'1', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'1 e 15.1.4', tipo:'req'}
  ],
  checklist:[
   {g:'Ambiente e exposição', itens:[
    'Piso alagado ou encharcado, ou lâmina d\'água no posto de trabalho, descrito com fotos ou medições',
    'Partes do corpo molhadas (pés, mãos, roupa) e por quanto tempo na jornada',
    'Contato habitual com a água, como parte da rotina, e não eventual',
    'Origem da umidade (processo, lavagem, vazamento, intempérie) identificada']},
   {g:'Proteção', itens:[
    'Medidas coletivas verificadas (drenagem, estrados, ralos, contenção de respingos)',
    'Botas, luvas e aventais impermeáveis com CA válido',
    'Uso efetivo, fornecimento, fiscalização e troca do EPI comprovados (Súmulas 80 e 289 do TST)']}
  ],
  notas:['O anexo não fixa limite: a conclusão depende da inspeção. EPI que elimine o contato com a água, com uso efetivo, pode neutralizar (Súmulas 80 e 289 do TST).','Previdenciário: a umidade só enquadra até 05/03/1997 (Decreto 53.831/64, código 1.1.3).'],
  acgih:[
   'A ACGIH não tem valor-limite para umidade',
   'No valor-limite para estresse por frio, a ACGIH registra que a pele molhada ou imersa por longo tempo em temperatura de 0 a 15 °C pode causar lesão por frio não congelante (por exemplo, o “pé de imersão”), e que a pele molhada perde calor mais depressa',
   'A tabela de imersão em água fria da ACGIH mostra que a imersão por mais de 6 horas aumenta muito o risco dessa lesão; em água de 10 a 12 °C, o tempo até a temperatura interna de 35,5 °C é de cerca de 13 h com água na altura do joelho e menos de 2 h na cintura',
   'Esses critérios ajudam a avaliar o “dano à saúde” exigido pelo anexo, sobretudo em água fria; a NR-15 não fixa temperatura nem tempo'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-10.pdf'
 },
 '13': {
  texto:[
   ['1', 'Relação das atividades e operações envolvendo agentes químicos, consideradas, insalubres em decorrência de inspeção realizada no local de trabalho. Excluam-se desta relação as atividades ou operações com os agentes químicos constantes dos Anexos 11 e 12.'],
   ['Quadro de graus', 'Anexo 13 — Atividades ou operações, envolvendo agentes químicos, consideradas insalubres em decorrência de inspeção realizada no local de trabalho: 10%, 20% e 40%.']
  ],
  criterios:[
   {k:'insp', rot:'Atividade constatada em inspeção no local de trabalho', item:'1', tipo:'req'},
   {k:'nao1112', rot:'O agente não está nos Anexos 11 e 12 (se estiver, a avaliação é pelo limite de tolerância)', item:'1', tipo:'req'}
  ],
  checklist:[
   {g:'Agente e atividade', itens:[
    'Agente químico identificado no processo (rótulo, FDS/FISPQ, composição do produto)',
    'A atividade realizada corresponde à descrição do item escolhido na lista',
    'Forma de exposição descrita (manipulação, contato com a pele, vapores, névoas, fumos)',
    'Exposição habitual, como parte da rotina, e não eventual']},
   {g:'Proteção', itens:[
    'Medidas coletivas verificadas (enclausuramento, ventilação local exaustora, substituição do produto)',
    'EPI adequado ao agente (luvas e vestimenta compatíveis, proteção respiratória) com CA válido',
    'Uso efetivo, treinamento, fiscalização e troca do EPI comprovados (Súmulas 80 e 289 do TST)']}
  ],
  notas:['O Anexo 13 é qualitativo: não há medição. O grau é o do item da lista. A eliminação da insalubridade por EPI depende de prova da neutralização (Súmulas 80 e 289 do TST).','Produtos de limpeza de uso doméstico diluídos não se equiparam aos álcalis cáusticos do anexo (TST, Tema 180).'],
  acgih:[
   'Para os agentes químicos, a ACGIH publica valores-limite por substância (média ponderada de 8 h, limite de curta duração de 15 min e valor teto); a NR-15 já usa o limite de tolerância nos Anexos 11 e 12, e o Anexo 13 é qualitativo (não há comparação com valor-limite)',
   'Classificação de carcinogenicidade da ACGIH: A1 cancerígeno humano confirmado; A2 suspeito; A3 cancerígeno animal de relevância desconhecida para humanos; A4 não classificável; A5 não suspeito',
   'Para cancerígenos A1 sem valor-limite, a exposição deve ser eliminada tanto quanto possível; para A1 com valor-limite e para A2 e A3, controlada por todas as vias no menor nível possível abaixo do valor-limite',
   'A notação de pele (“Skin”) indica que a absorção pela pele (inclusive mucosas e olhos) contribui de forma importante para a dose: pode haver superexposição por contato com líquidos e aerossóis mesmo com o ar abaixo do valor-limite — reforça a importância da luva e da vestimenta adequadas',
   'Os índices biológicos de exposição (BEI) da ACGIH ajudam a confirmar a absorção, quando houver monitoração biológica'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-13.pdf'
 },
 '13-A': {
  info:true,
  texto:[
   ['1', 'O presente Anexo tem como objetivo regulamentar ações, atribuições e procedimentos de prevenção da exposição ocupacional ao benzeno, visando à proteção da saúde do trabalhador, visto tratar-se de um produto comprovadamente cancerígeno.'],
   ['2', 'O presente Anexo se aplica a todas as empresas que produzem, transportam, armazenam, utilizam ou manipulam benzeno e suas misturas líquidas contendo 1% (um por cento) ou mais de volume e aquelas por elas contratadas, no que couber.'],
   ['2.1', 'O presente Anexo não se aplica às atividades de armazenamento, transporte, distribuição, venda e uso de combustíveis derivados de petróleo.'],
   ['3', 'Fica proibida a utilização do benzeno, a partir de 01 de janeiro de 1997, para qualquer emprego, exceto nas indústrias e laboratórios que: a) o produzem; b) o utilizem em processos de síntese química; c) o empreguem em combustíveis derivados de petróleo; d) o empreguem em trabalhos de análise ou investigação realizados em laboratório, quando não for possível sua substituição.'],
   ['7', 'Os valores estabelecidos para os VRT-MPT são: 1,0 (um) ppm para as empresas abrangidas por este Anexo (com exceção das empresas siderúrgicas, as produtoras de álcool anidro e aquelas que deverão substituir o benzeno a partir de 01/01/97); 2,5 (dois e meio) ppm para as empresas siderúrgicas.']
  ],
  notas:['O Anexo 13-A não caracteriza insalubridade: é um anexo de prevenção da exposição ao benzeno (cadastro, programa de prevenção, vigilância, VRT-MPT). Ele não consta do quadro "Graus de insalubridade" da NR-15, e o VRT-MPT é valor de referência tecnológica, não limite de tolerância.','A caracterização da insalubridade por exposição ao benzeno e a outros hidrocarbonetos é feita pelo Anexo 13 (hidrocarbonetos e outros compostos de carbono), por inspeção.','Postos de combustíveis: o item 2.1 exclui o anexo; valia o Anexo 2 da NR-9 (Portaria MTb 1.109/2016), hoje Anexo IV da NR-20 (Portaria MTP 427/2021).'],
  acgih:[
   'ACGIH 2026: benzeno com valor-limite (média de 8 h) de 0,02 ppm (revisão de 2023), com notação de absorção pela pele, classificação A1 (cancerígeno humano confirmado) e índice biológico de exposição; efeitos considerados: síndrome mielodisplásica, leucemia mieloide aguda, efeitos hematológicos e dano cromossômico',
   'Índices biológicos de exposição ao benzeno, no fim da jornada: ácido S-fenilmercaptúrico na urina de 25 µg/g de creatinina e ácido trans,trans-mucônico de 500 µg/g de creatinina',
   'O valor-limite da ACGIH é 50 vezes menor que o VRT-MPT de 1 ppm do Anexo 13-A: o VRT-MPT é valor de referência tecnológica, não um nível seguro'
  ],
  fonte:'normas-regulamentadora/normas-regulamentadoras-vigentes/nr-15-atualizada-2025.pdf'
 },
 '14': {
  texto:[
   ['Anexo 14', 'Relação das atividades que envolvem agentes biológicos, cuja insalubridade é caracterizada pela avaliação qualitativa.'],
   ['Grau máximo', 'Trabalho ou operações, em contato permanente com: pacientes em isolamento por doenças infecto-contagiosas, bem como objetos de seu uso, não previamente esterilizados; carnes, glândulas, vísceras, sangue, ossos, couros, pêlos e dejeções de animais portadores de doenças infecto-contagiosas (carbunculose, brucelose, tuberculose); esgotos (galerias e tanques); e lixo urbano (coleta e industrialização).'],
   ['Grau médio', 'Trabalhos e operações em contato permanente com pacientes, animais ou com material infecto-contagiante, em: hospitais, serviços de emergência, enfermarias, ambulatórios, postos de vacinação e outros estabelecimentos destinados aos cuidados da saúde humana (aplica-se unicamente ao pessoal que tenha contato com os pacientes, bem como aos que manuseiam objetos de uso desses pacientes, não previamente esterilizados); hospitais, ambulatórios, postos de vacinação e outros estabelecimentos destinados ao atendimento e tratamento de animais (aplica-se apenas ao pessoal que tenha contato com tais animais); contato em laboratórios, com animais destinados ao preparo de soro, vacinas e outros produtos; laboratórios de análise clínica e histopatologia (aplica-se tão-só ao pessoal técnico); gabinetes de autópsias, de anatomia e histoanatomopatologia (aplica-se somente ao pessoal técnico); cemitérios (exumação de corpos); estábulos e cavalariças; e resíduos de animais deteriorados.'],
   ['Quadro de graus', 'Anexo 14 — Agentes biológicos: 20% e 40%.']
  ],
  criterios:[
   {k:'perm', rot:'Contato permanente (habitual, inerente à função) com pacientes, animais, material infecto-contagiante, esgoto ou lixo urbano', item:'Anexo 14', tipo:'req'},
   {k:'insp', rot:'Atividade e local constatados em inspeção', item:'Anexo 14', tipo:'req'}
  ],
  checklist:[
   {g:'Atividade e contato', itens:[
    'Estabelecimento e setor correspondem ao item escolhido (ex.: hospital, ambulatório, laboratório de análises clínicas, coleta de lixo urbano)',
    'O trabalhador está no grupo a que o item se aplica (ex.: pessoal com contato com pacientes; pessoal técnico do laboratório)',
    'Tarefas com contato descritas (atendimento, manuseio de objetos não esterilizados, amostras, resíduos)',
    'Contato habitual, como parte da rotina, e não eventual',
    'Para grau máximo: isolamento por doença infecto-contagiosa, animais doentes, esgoto (galerias e tanques) ou lixo urbano (coleta e industrialização)']},
   {g:'Situações da jurisprudência', itens:[
    'Higienização de instalações sanitárias de uso público ou coletivo de grande circulação e coleta do respectivo lixo: grau máximo (Súmula 448, II, do TST)',
    'A limpeza de residências e escritórios, com o respectivo lixo, não se equipara a essa situação (Súmula 448, II)']}
  ],
  notas:['O EPI raramente neutraliza o risco biológico, porque o contato com o agente é inerente à atividade; a eliminação depende de prova (Súmulas 80 e 289 do TST).','Para aposentadoria especial vale o código 3.0.1 do Anexo IV do Decreto 3.048/99, e não o Anexo 14.'],
  acgih:[
   'A ACGIH não tem valores-limite para a grande maioria dos agentes biológicos; só há valor-limite para algumas substâncias definidas de origem biológica (por exemplo, subtilisinas e alguns gases)',
   'Segundo a ACGIH, a medição da concentração de bioaerossóis no ar não permite concluir se há risco à saúde; a avaliação recomendada é a inspeção do local, a identificação das fontes e o julgamento profissional',
   'Isso coincide com a lógica do Anexo 14: a caracterização é qualitativa, pela atividade e pelo contato, e não por medição'
  ],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-14.pdf'
 }
};
if (typeof module !== 'undefined') module.exports = {QUALI15, NR15_BASE_URL};
