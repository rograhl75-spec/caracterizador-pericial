/*
 * Base de saúde ocupacional — agentes químicos das fichas de aposentadoria especial.
 * Fontes legais conferidas no texto oficial (NR-07 conferida em 02/12/2026 no texto atualizado com a Portaria MTP 567/2022):
 *  - NR-07, Anexo I, Quadros 1 (IBE/EE) e 2 (IBE/SC): redação da Portaria SEPRT 6.734/2020,
 *    com o Anexo I alterado pela Portaria MTP 567/2022 (texto vigente consultado no gov.br).
 *  - NR-07, Anexo III (RX OIT e espirometria) e Anexo V (cancerígenos).
 *  - LDRT: Anexo LXXX da Portaria de Consolidação GM/MS 5/2017, na redação da Portaria GM/MS 5.674/2024
 *    (DOU 05/11/2024, que substituiu o anexo da Portaria GM/MS 1.999/2023, DOU 29/11/2023, Seção 1, p. 99 e
 *    seguintes), Lista A. Para os agentes desta base, os códigos são os mesmos nas duas versões (conferido no
 *    texto oficial do in.gov.br em 03/12/2026). As fichas trazem uma seleção, não a lista completa.
 *    Os códigos CID-10 seguem a LDRT, que usa em geral 3 caracteres (ex.: C92, não C92.0).
 *  - LINACH: Portaria Interministerial MTE/MS/MPS 9/2014 (DOU 08/10/2014, Seção 1, p. 140-142).
 * Formato de doencas: [nome, CID-10, 'LDRT' quando consta da Lista A da LDRT 2023, ou ''].
 * Regras gerais da NR-07: exames do Anexo I obrigatórios quando a exposição excede o nível de ação da
 * NR-09 ou o PGR indicar (item 7.5.12); Quadros 1 e 2 a cada 6 meses, antecipáveis ou postergáveis em
 * até 45 dias com justificativa (7.5.13), ou anual em atividade sazonal (7.5.14); Quadro 1 não
 * obrigatório no admissional, retorno, mudança de risco e demissional (7.5.15).
 * Xilenos: vale 1,5 g/g creat. (Portaria MTP 567/2022, DOU 01/04/2022); o PDF consolidado do gov.br
 * ainda mostra mg/g, erro de consolidação.
 */
const SAUDE = {
  arsenio: {
    vias: 'inalação (poeiras, fumos); ingestão; pele (absorção de alguns compostos); contato ocular',
    efeitos: [
      'agudos: irritação respiratória e ocular; distúrbios gastrintestinais',
      'crônicos cutâneos: hiperpigmentação, ceratose palmoplantar, dermatite',
      'perfuração do septo nasal',
      'neuropatia periférica sensitivo-motora',
      'lesão hepática (inclusive hipertensão portal)',
      'câncer de pulmão, pele e bexiga'
    ],
    orgaos: ['pele', 'pulmões', 'fígado', 'rins', 'sistema nervoso periférico', 'vias aéreas superiores'],
    doencas: [
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Neoplasia maligna da pele, outras', 'C44', 'LDRT'],
      ['Neoplasia maligna da bexiga', 'C67', 'LDRT'],
      ['Neoplasia maligna do fígado e vias biliares intra-hepáticas', 'C22', 'LDRT'],
      ['Ceratose adquirida palmar e plantar', 'L85.1', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos', 'G62.2', 'LDRT'],
      ['Hipertensão portal', 'K76.6', 'LDRT'],
      ['Efeito tóxico do arsênico e seus compostos', 'T57.0', 'LDRT']
    ],
    iarc: 'Grupo 1 (arsênio e compostos inorgânicos); arsenobetaína e compostos orgânicos não metabolizados: Grupo 3; ácido dimetilarsínico (DMA) e ácido monometilarsônico (MMA): Grupo 2B',
    linach: 'Grupo 1 (arsênio e compostos inorgânicos)',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1), arsênico elementar e compostos inorgânicos solúveis (exceto arsina e arsenato de gálio): arsênico inorgânico + metabólitos metilados na urina, 35 µg/L, coleta após 4 ou 5 jornadas consecutivas (FS); EPNE',
      'Agente cancerígeno: NR-07 Anexo V (prontuário por 40 anos; exames obrigatórios se exposição > 10% do LEO ou sem avaliação ambiental)',
      'Exame clínico dirigido a pele, septo nasal e sistema nervoso periférico'
    ],
    notas: 'O IBE avalia arsênico inorgânico e metabólitos metilados. A ingestão recente de frutos do mar pode interferir no arsênico total.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/5359596#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0038.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=19&toxid=3',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  asbestos: {
    vias: 'inalação de fibras respiráveis; ingestão (secundária); contato ocular',
    efeitos: [
      'asbestose: fibrose intersticial difusa, dispneia, restrição ventilatória',
      'placas pleurais, espessamento pleural difuso e derrame pleural benigno',
      'mesotelioma de pleura e peritônio',
      'câncer de pulmão, laringe e ovário',
      'latência longa (décadas) após o início da exposição'
    ],
    orgaos: ['pulmões', 'pleura', 'peritônio', 'laringe', 'ovários'],
    doencas: [
      ['Pneumoconiose devida a amianto (asbestose)', 'J61', 'LDRT'],
      ['Placas pleurais', 'J92', 'LDRT'],
      ['Derrame pleural não classificado em outra parte', 'J90', 'LDRT'],
      ['Mesotelioma', 'C45', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Neoplasia maligna da laringe', 'C32', 'LDRT'],
      ['Neoplasia maligna de ovário', 'C56', 'LDRT']
    ],
    iarc: 'Grupo 1 (todas as formas, inclusive crisotila)',
    linach: 'Grupo 1 (todas as formas; minerais que contenham amianto, como talco ou vermiculita, também são considerados cancerígenos)',
    vigilancia: [
      'Sem IBE na NR-07',
      'RX de tórax padrão OIT com periodicidade pelo Quadro 1 do Anexo III da NR-07 (conforme LSC em relação ao LEO; sem avaliação quantitativa: a cada 2 anos até 15 anos de exposição e anual após)',
      'Espirometria no admissional e a cada 2 anos (NR-07, Anexo III, item 3.1)',
      'Pós-demissional por no mínimo 30 anos: a cada 3 anos (exposição até 12 anos), 2 anos (12 a 20 anos) e anual (> 20 anos); espirometria com a mesma periodicidade (Anexo III, itens 2.17 e 3.5)',
      'Leitura radiológica 0/1 ou mais: avaliação por médico especializado (Quadro 1, Nota 1)'
    ],
    notas: 'Ver também NR-15 Anexo 12. Prontuário de expostos a cancerígenos guardado por 40 anos (NR-07, Anexo V).',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0041.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=29&toxid=4',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  },

  benzeno: {
    vias: 'inalação (principal); pele (absorção de líquido); ingestão; contato ocular',
    efeitos: [
      'agudos: depressão do SNC (tontura, cefaleia, náusea, marcha atáxica); irritação de olhos, pele e vias aéreas',
      'crônicos hematológicos: depressão da medula óssea (leucopenia, plaquetopenia, anemia aplástica)',
      'síndromes mielodisplásicas',
      'leucemias (sobretudo mieloide aguda) e linfomas',
      'dermatite irritativa por contato'
    ],
    orgaos: ['medula óssea', 'sangue', 'sistema nervoso central', 'pele', 'olhos', 'sistema respiratório'],
    doencas: [
      ['Leucemia mieloide', 'C92', 'LDRT'],
      ['Leucemia linfoide', 'C91', 'LDRT'],
      ['Linfoma não-Hodgkin difuso', 'C83', 'LDRT'],
      ['Síndromes mielodisplásicas', 'D46', 'LDRT'],
      ['Anemia aplástica devida a outros agentes externos', 'D61.2', 'LDRT'],
      ['Agranulocitose', 'D70', 'LDRT'],
      ['Púrpura e outras afecções hemorrágicas', 'D69', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Efeito tóxico do benzeno', 'T52.1', 'LDRT']
    ],
    iarc: 'Grupo 1 (carcinogênico para humanos)',
    linach: 'Grupo 1',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1): ácido S-fenilmercaptúrico (S-PMA) na urina 45 µg/g creat., final de jornada, valor para não fumantes; ou ácido trans,trans-mucônico (TTMA) na urina 750 µg/g creat., final de jornada (na siderurgia mantém-se a regra vigente)',
      'Vigilância conforme NR-07 Anexo V, item 4.2.1: IN SSST nº 2/1995 e Portaria de Consolidação MS nº 5/2017, Anexos LXVIII a LXXI',
      'Hemograma completo com contagem de plaquetas e reticulócitos, no máximo a cada 6 meses (IN SSST nº 2/1995, itens 2.1.3 e 3.1.2, hoje Anexo X da IN MTP nº 2/2021; a NR-07, Anexo V, item 4.2.1, remete a essa IN)',
      'Agente cancerígeno: prontuário guardado por 40 anos (NR-07, Anexo V, item 4.1)'
    ],
    notas: 'Regras próprias: NR-15 Anexo 13-A (VRT-MPT e PPEOB). S-PMA e TTMA são inespecíficos em fumantes e com ácido sórbico na dieta (TTMA).',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/241#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0049.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=38&toxid=14',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  berilio: {
    vias: 'inalação (poeiras e fumos); pele (sensibilização); contato ocular',
    efeitos: [
      'agudos: pneumonite química, edema pulmonar, traqueobronquite',
      'sensibilização imunológica (hipersensibilidade tardia)',
      'beriliose crônica: doença granulomatosa pulmonar, dispneia, emagrecimento',
      'dermatite e granulomas cutâneos',
      'câncer de pulmão'
    ],
    orgaos: ['pulmões', 'pele', 'olhos', 'sistema imunológico'],
    doencas: [
      ['Beriliose', 'J63.2', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Bronquite e pneumonite devidas a produtos químicos', 'J68.0', 'LDRT'],
      ['Edema pulmonar devido a produtos químicos', 'J68.1', 'LDRT'],
      ['Granuloma de corpo estranho da pele e do tecido subcutâneo', 'L92.3', 'LDRT'],
      ['Efeito tóxico do berilo e seus compostos', 'T56.7', 'LDRT']
    ],
    iarc: 'Grupo 1 (berílio e compostos)',
    linach: 'Grupo 1',
    vigilancia: [
      'Sem IBE na NR-07',
      'Espirometria se surgirem sinais ou sintomas respiratórios (NR-07, Anexo III, item 3.2: agente sensibilizante/irritante); RX de tórax a critério médico (item 7.5.18)',
      'Agente cancerígeno: NR-07 Anexo V (prontuário por 40 anos)',
      'Referência técnica, não legal: teste de proliferação linfocitária ao berílio (BeLPT) para detectar sensibilização'
    ],
    notas: 'A beriliose crônica pode surgir anos após o fim da exposição e com doses baixas.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/5460467#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0054.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=184&toxid=33',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  bromo: {
    vias: 'inalação (vapor); contato com pele e olhos; ingestão',
    efeitos: [
      'agudos: irritação intensa de olhos e vias aéreas, lacrimejamento, epistaxe, tosse',
      'pneumonite química e edema pulmonar',
      'queimaduras de pele e olhos; erupções cutâneas',
      'cefaleia e tontura',
      'crônicos: bronquite, laringotraqueíte e sinusite crônicas'
    ],
    orgaos: ['sistema respiratório', 'olhos', 'pele', 'sistema nervoso central'],
    doencas: [
      ['Bronquite e pneumonite devidas a produtos químicos', 'J68.0', 'LDRT'],
      ['Edema pulmonar devido a produtos químicos', 'J68.1', 'LDRT'],
      ['Afecções respiratórias crônicas devidas a produtos químicos', 'J68.4', 'LDRT'],
      ['Laringotraqueíte aguda', 'J04.2', 'LDRT'],
      ['Estomatite, outras formas', 'K12.1', 'LDRT'],
      ['Dermatite de contato por irritantes devida a outros produtos químicos', 'L24.5', 'LDRT']
    ],
    iarc: 'Não avaliado (bromo elementar). Compostos: brometo de vinila Grupo 2A; brometo de metila Grupo 3',
    linach: '',
    vigilancia: [
      'Sem IBE na NR-07',
      'Espirometria se surgirem sinais ou sintomas respiratórios (NR-07, Anexo III, item 3.2)',
      'Exame clínico dirigido a vias aéreas, olhos e pele'
    ],
    notas: 'Brometo de metila (fumigante) tem quadro neurológico próprio na LDRT (ex.: F06.7, G25.2, H46).',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/24408#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0064.html',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  cadmio: {
    vias: 'inalação (fumos e poeiras, principal); ingestão',
    efeitos: [
      'agudos (fumos): pneumonite química e edema pulmonar, quadro pseudogripal',
      'crônicos renais: lesão tubular proximal com proteinúria de baixo peso molecular',
      'enfisema e anosmia',
      'osteomalácia e osteoporose',
      'câncer de pulmão; associação com câncer de próstata e rim'
    ],
    orgaos: ['rins', 'pulmões', 'ossos', 'próstata', 'sangue'],
    doencas: [
      ['Nefropatia induzida por metais pesados', 'N14.3', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Neoplasia maligna da próstata', 'C61', 'LDRT'],
      ['Neoplasia maligna do rim, exceto pelve renal', 'C64', 'LDRT'],
      ['Edema pulmonar devido a produtos químicos', 'J68.1', 'LDRT'],
      ['Enfisema intersticial', 'J98.2', 'LDRT'],
      ['Outras osteomalácias do adulto induzidas por drogas', 'M83.5', 'LDRT'],
      ['Transtornos do nervo olfatório (anosmia)', 'G52.0', 'LDRT']
    ],
    iarc: 'Grupo 1 (cádmio e compostos)',
    linach: 'Grupo 1',
    vigilancia: [
      'IBE/SC (NR-07, Anexo I, Quadro 2): cádmio na urina 5 µg/g creat., coleta não crítica (NC); alteração indica disfunção orgânica (item 7.5.19.5: CAT e afastamento se necessário)',
      'Agente cancerígeno: NR-07 Anexo V (prontuário por 40 anos)',
      'Referência técnica, não legal: beta-2-microglobulina ou proteína ligadora de retinol na urina para função tubular'
    ],
    notas: 'O cádmio urinário reflete a carga corporal acumulada; o tabagismo eleva os valores basais.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/23973#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0087.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=47&toxid=15',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  carvao: {
    vias: 'inalação (voláteis de alcatrão/breu, fumos, poeira de carvão, névoas de óleo); pele (contato com alcatrão, breu, óleos minerais)',
    efeitos: [
      'cutâneos: dermatite irritativa e alérgica, fotossensibilização, hiperpigmentação, foliculite (elaioconiose)',
      'respiratórios: bronquite; pneumoconiose dos mineiros de carvão; DPOC',
      'câncer de pele, pulmão e bexiga (HPA: alcatrão, breu, fuligem, coque)',
      'névoas de óleo: pneumonite química'
    ],
    orgaos: ['pele', 'pulmões', 'bexiga', 'rins'],
    doencas: [
      ['Pneumoconiose dos mineiros de carvão', 'J60', 'LDRT'],
      ['Doenças pulmonares obstrutivas crônicas, outras (poeira de carvão)', 'J44', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões (alcatrão, coque, gaseificação, fuligem)', 'C34', 'LDRT'],
      ['Neoplasia maligna da pele, outras (alcatrão, destilação da hulha, fuligem, óleo de xisto)', 'C44', 'LDRT'],
      ['Neoplasia maligna da bexiga (alcatrão, fuligem)', 'C67', 'LDRT'],
      ['Hiperpigmentação pela melanina, outras formas', 'L81.4', 'LDRT'],
      ['Dermatite alérgica de contato devida a outros produtos químicos', 'L23.5', 'LDRT'],
      ['Dermatite de contato por irritantes devida a óleos e gorduras', 'L24.1', 'LDRT'],
      ['Artrite reumatoide com comprometimento de outros órgãos (síndrome de Caplan, poeira de carvão)', 'M05.3', 'LDRT'],
      ['Transtornos respiratórios em doenças sistêmicas do tecido conjuntivo (síndrome de Caplan, poeira de carvão)', 'J99.1', 'LDRT']
    ],
    iarc: 'Grupo 1: breu de alcatrão de hulha, destilação de alcatrão de hulha, produção de coque, gaseificação de carvão, fuligem, óleos minerais não tratados ou pouco tratados, óleos de xisto, benzo[a]pireno. Grupo 2A: betumes oxidados (impermeabilização). Grupo 2B: betumes duros e de destilação direta. Poeira de carvão mineral: Grupo 3.',
    linach: 'Grupo 1 (breu e destilação de alcatrão de hulha, produção de coque, gaseificação de carvão, fuligem, óleos minerais não tratados ou pouco tratados, óleos de xisto, benzo[a]pireno); Grupo 2A (betumes oxidados); Grupo 2B (betumes duros e de destilação direta)',
    vigilancia: [
      'Sem IBE na NR-07 para HPA',
      'Poeira de carvão mineral: RX de tórax padrão OIT pelo Quadro 1 do Anexo III e espirometria no admissional e a cada 2 anos (Anexo III, item 3.1)',
      'Exame dermatológico periódico (pele exposta, lesões pré-malignas); agentes cancerígenos: NR-07 Anexo V (prontuário por 40 anos)',
      '1-hidroxipireno urinário: indicador técnico de exposição a HPA, sem valor de referência na NR-07'
    ],
    notas: 'Grupo heterogêneo: o risco depende do teor de HPA. Poeira de carvão tem efeito pulmonar fibrosante; voláteis de alcatrão e breu, efeito carcinogênico.',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0145.html',
      'https://www.cdc.gov/niosh/npg/npgd0144.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=65&toxid=18',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  },

  chumbo: {
    vias: 'inalação (fumos e poeiras, principal); ingestão (mãos e alimentos contaminados); pele (compostos orgânicos, ex.: chumbo tetraetila)',
    efeitos: [
      'hematológicos: anemia por inibição da síntese do heme',
      'gastrintestinais: cólica saturnina, constipação, orla gengival',
      'neurológicos: encefalopatia, neuropatia periférica motora (punho e tornozelo caídos), alterações cognitivas e de humor',
      'renais: nefropatia crônica; gota saturnina; hipertensão arterial',
      'reprodutivos: infertilidade masculina; risco fetal'
    ],
    orgaos: ['sangue', 'sistema nervoso central e periférico', 'rins', 'trato gastrintestinal', 'sistema reprodutor', 'sistema cardiovascular'],
    doencas: [
      ['Anemias, outras', 'D64', 'LDRT'],
      ['Encefalopatia tóxica', 'G92', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos', 'G62.2', 'LDRT'],
      ['Nefropatia induzida por metais pesados', 'N14.3', 'LDRT'],
      ['Insuficiência renal crônica', 'N18', 'LDRT'],
      ['Gota induzida pelo chumbo', 'M10.1', 'LDRT'],
      ['Hipertensão essencial (primária)', 'I10', 'LDRT'],
      ['Infertilidade masculina', 'N46', 'LDRT'],
      ['Efeito tóxico do chumbo e seus compostos', 'T56.0', 'LDRT']
    ],
    iarc: 'Grupo 2A (compostos inorgânicos); Grupo 2B (chumbo metálico); Grupo 3 (compostos orgânicos)',
    linach: 'Grupo 2A (compostos inorgânicos de chumbo); Grupo 2B (chumbo)',
    vigilancia: [
      'IBE/SC (NR-07, Anexo I, Quadro 2), chumbo e compostos inorgânicos: chumbo no sangue (Pb-S) 60 µg/100 mL e ácido delta-aminolevulínico urinário (ALA-U) 10 mg/g creat.; coleta não crítica',
      'Mulheres em idade fértil com Pb-S a partir de 30 µg/100 mL devem ser afastadas da exposição (Quadro 2, nota M)',
      'Chumbo tetraetila: IBE/EE chumbo na urina 50 µg/L, final de jornada (Quadro 1)',
      'Alteração do Quadro 2: CAT e afastamento quando necessário (item 7.5.19.5)',
      'O IBE da NR-07 é o parâmetro legal para o PCMSO; valores técnicos mais baixos de outras referências não mudam a caracterização'
    ],
    notas: 'LDRT também relaciona compostos inorgânicos de chumbo a neoplasia maligna do estômago (C16).',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/5352425#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0368.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=93&toxid=22',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  cloro: {
    vias: 'inalação (gás); contato com pele e olhos (gás e líquido)',
    efeitos: [
      'agudos: ardor em olhos, nariz e boca; lacrimejamento, rinorreia, tosse, dor subesternal',
      'exposição intensa: edema pulmonar, pneumonite, hipoxemia',
      'síndrome de disfunção reativa das vias aéreas após exposição acidental',
      'crônicos: rinite, faringite e bronquite crônicas; DPOC',
      'dermatite; queimadura pelo frio (líquido)'
    ],
    orgaos: ['sistema respiratório', 'olhos', 'pele'],
    doencas: [
      ['Bronquite e pneumonite devidas a produtos químicos', 'J68.0', 'LDRT'],
      ['Edema pulmonar devido a produtos químicos', 'J68.1', 'LDRT'],
      ['Afecções respiratórias agudas e subagudas devidas a produtos químicos', 'J68.3', 'LDRT'],
      ['Afecções respiratórias crônicas devidas a produtos químicos', 'J68.4', 'LDRT'],
      ['Doenças pulmonares obstrutivas crônicas, outras', 'J44', 'LDRT'],
      ['Rinite crônica', 'J31.0', 'LDRT'],
      ['Efeito tóxico do cloro gasoso', 'T59.4', 'LDRT']
    ],
    iarc: 'Não avaliado (cloro elementar). Compostos clorados têm classificação própria (ex.: cloreto de vinila e tricloroetileno Grupo 1; tetracloroetileno Grupo 2A)',
    linach: '',
    vigilancia: [
      'Sem IBE na NR-07',
      'Espirometria se surgirem sinais ou sintomas respiratórios (NR-07, Anexo III, item 3.2: agente irritante)',
      'Usuários de proteção respiratória com doença respiratória crônica ou sintomas: espirometria no admissional ou mudança de risco (Anexo III, item 3.3)'
    ],
    notas: 'O código 1.0.9 abrange cloro e compostos; solventes clorados com IBE próprio (ex.: tricloroetileno, tetracloroetileno, diclorometano) seguem o Quadro 1.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/24526#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0115.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=200&toxid=36',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  cromo: {
    vias: 'inalação (névoas de ácido crômico, fumos de solda em aço inox, poeiras); pele; ingestão',
    efeitos: [
      'ulceração e perfuração do septo nasal',
      'úlceras cutâneas crônicas ("úlcera em casca de ovo") e dermatite alérgica',
      'rinite e asma ocupacional',
      'lesão hepática e renal',
      'câncer de pulmão e de cavidade nasal e seios da face (cromo VI)'
    ],
    orgaos: ['vias aéreas superiores', 'pulmões', 'pele', 'rins', 'fígado', 'olhos'],
    doencas: [
      ['Neoplasia maligna dos brônquios e dos pulmões (cromo VI)', 'C34', 'LDRT'],
      ['Neoplasia maligna da cavidade nasal (cromo VI)', 'C30.0', 'LDRT'],
      ['Neoplasia maligna dos seios da face (cromo VI)', 'C31', 'LDRT'],
      ['Transtornos especificados do nariz e seios paranasais (perfuração do septo)', 'J34.8', 'LDRT'],
      ['Úlcera crônica da pele', 'L98.4', 'LDRT'],
      ['Dermatite alérgica de contato devida a metais', 'L23.0', 'LDRT'],
      ['Asma', 'J45', 'LDRT'],
      ['Efeito tóxico do cromo e seus compostos', 'T56.2', 'LDRT']
    ],
    iarc: 'Grupo 1 (compostos de cromo VI); Grupo 3 (cromo metálico e compostos de cromo III)',
    linach: 'Grupo 1 (compostos de cromo VI)',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1), cromo hexavalente (compostos solúveis): cromo na urina 25 µg/L no final do último dia da semana (FJFS) ou aumento de 10 µg/L durante a jornada (AJ-FJ)',
      'Exame periódico da mucosa nasal e da pele',
      'Agente cancerígeno (cromo VI): NR-07 Anexo V (prontuário por 40 anos)'
    ],
    notas: 'O risco carcinogênico é do cromo hexavalente (galvanoplastia, cromatos, soldagem de inox).',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/23976#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0138.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=61&toxid=17',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  dissulfeto: {
    vias: 'inalação (principal); pele (absorção); ingestão; contato ocular',
    efeitos: [
      'agudos: tontura, cefaleia, irritabilidade; exposição intensa: psicose e coma',
      'neuropsiquiátricos crônicos: alterações de humor e cognição, síndrome parkinsoniana',
      'polineuropatia periférica',
      'cardiovasculares: aterosclerose acelerada e doença coronariana',
      'oculares: neurite óptica, alterações retinianas; ototoxicidade',
      'efeitos reprodutivos'
    ],
    orgaos: ['sistema nervoso central e periférico', 'sistema cardiovascular', 'olhos', 'rins', 'fígado', 'sistema reprodutor'],
    doencas: [
      ['Transtorno cognitivo leve', 'F06.7', 'LDRT'],
      ['Episódios depressivos', 'F32', 'LDRT'],
      ['Neurite óptica', 'H46', 'LDRT'],
      ['Perda de audição ototóxica', 'H91.0', 'LDRT'],
      ['Doença aterosclerótica do coração', 'I25.1', 'LDRT'],
      ['Infarto agudo do miocárdio', 'I21', 'LDRT'],
      ['Aterosclerose cerebral', 'I67.2', 'LDRT'],
      ['Efeito tóxico do dissulfeto de carbono', 'T65.4', 'LDRT']
    ],
    iarc: 'Não avaliado',
    linach: '',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1), sulfeto de carbono: ácido 2-tioxotiazolidina-4-carboxílico (TTCA) na urina 0,5 mg/g creat., final de jornada; EPNE e NE',
      'Exame clínico neurológico, psíquico e cardiovascular',
      'Referência técnica, não legal: perfil lipídico, ECG e avaliação oftalmológica'
    ],
    notas: 'A NR-07 denomina o agente "sulfeto de carbono" (CAS 75-15-0). O TTCA também aparece após uso de dissulfiram e consumo de crucíferas.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/6348#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0104.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=473&toxid=84',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  fosforo: {
    vias: 'inalação; ingestão; pele (queimaduras pelo fósforo branco; absorção de organofosforados)',
    efeitos: [
      'fósforo branco agudo: queimaduras graves de pele e olhos; irritação respiratória',
      'fósforo branco crônico: osteonecrose de mandíbula; lesão hepática; anemia',
      'organofosforados agudos: síndrome colinérgica por inibição da acetilcolinesterase',
      'organofosforados tardios: polineuropatia retardada',
      'dermatite irritativa e alérgica'
    ],
    orgaos: ['ossos (mandíbula)', 'fígado', 'rins', 'pele', 'olhos', 'sistema nervoso', 'sistema respiratório'],
    doencas: [
      ['Osteonecrose devida a drogas', 'M87.1', 'LDRT'],
      ['Doença hepática tóxica', 'K71', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos', 'G62.2', 'LDRT'],
      ['Dermatite de contato por irritantes devida a outros produtos químicos', 'L24.5', 'LDRT'],
      ['Bronquite não especificada como aguda ou crônica', 'J40', 'LDRT'],
      ['Efeito tóxico do fósforo e seus compostos', 'T57.1', 'LDRT']
    ],
    iarc: 'Fósforo elementar e compostos inorgânicos: não avaliados. Fósforo-32 (radioativo): Grupo 1. Organofosforados: malation, diazinon e glifosato (herbicida, não anticolinesterásico) Grupo 2A; paration, tetraclorvinfós e diclorvós Grupo 2B',
    linach: 'Fósforo elementar não listado. Grupo 1: fósforo-32, como fosfato (radioativo); Grupo 2B: diclorvós (organofosforado). Malation, diazinon, glifosato, paration e tetraclorvinfós não constam (LINACH de 2014, anterior ao Vol. 112 da IARC)',
    vigilancia: [
      'IBE/SC (NR-07, Anexo I, Quadro 2), inseticidas inibidores da colinesterase: atividade da acetilcolinesterase eritrocitária igual ou inferior a 70% da basal, ou da butilcolinesterase no plasma ou soro igual ou inferior a 60% da basal; coleta no final da jornada (FJ); NE; basal pré-ocupacional após 30 dias sem exposição',
      'Fósforo elementar: sem IBE na NR-07; exame odontológico e RX de mandíbula a critério médico (item 7.5.18)',
      'Função hepática a critério médico'
    ],
    notas: 'O código 1.0.12 abrange produtos fosforados e organofosforados. O fósforo-32 da LINACH é radioativo, não o fósforo estável.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/5462309#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0507.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=284&toxid=52',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  iodo: {
    vias: 'inalação (vapor); contato com pele e olhos; ingestão',
    efeitos: [
      'agudos: irritação de olhos, pele e vias aéreas; lacrimejamento, aperto torácico',
      'exposição intensa: edema pulmonar',
      'queimaduras e hipersensibilidade cutânea; erupção acneiforme (iododerma)',
      'cefaleia',
      'possível disfunção tireoidiana por excesso de iodo'
    ],
    orgaos: ['sistema respiratório', 'olhos', 'pele', 'tireoide', 'sistema nervoso central'],
    doencas: [
      ['Bronquite e pneumonite devidas a produtos químicos', 'J68.0', 'LDRT'],
      ['Edema pulmonar devido a produtos químicos', 'J68.1', 'LDRT'],
      ['Laringotraqueíte crônica', 'J37.1', 'LDRT'],
      ['Conjuntivite', 'H10', 'LDRT'],
      ['Dermatite alérgica de contato devida a outros produtos químicos', 'L23.5', 'LDRT'],
      ['Acne, outras formas', 'L70.8', 'LDRT']
    ],
    iarc: 'Não avaliado (iodo estável). Radioiodos, incluindo iodo-131: Grupo 1',
    linach: '',
    vigilancia: [
      'Sem IBE na NR-07',
      'Espirometria se surgirem sinais ou sintomas respiratórios (NR-07, Anexo III, item 3.2)',
      'Referência técnica, não legal: função tireoidiana (TSH, T4 livre) a critério médico'
    ],
    notas: 'Iodo radioativo é agente físico (radiação ionizante), com vigilância própria (NR-07 Anexo V, item 5).',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/807#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0342.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=478&toxid=85',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  manganes: {
    vias: 'inalação (fumos de solda e poeiras, principal); ingestão',
    efeitos: [
      'manganismo: síndrome parkinsoniana (bradicinesia, distonia, marcha alterada)',
      'fase inicial: astenia, insônia, irritabilidade, confusão mental ("loucura mangânica")',
      'febre dos fumos metálicos',
      'pneumonite química e bronquite',
      'efeitos reprodutivos'
    ],
    orgaos: ['sistema nervoso central (gânglios da base)', 'sistema respiratório', 'rins', 'sangue'],
    doencas: [
      ['Parkinsonismo secundário devido a outros agentes externos', 'G21.2', 'LDRT'],
      ['Transtorno cognitivo leve', 'F06.7', 'LDRT'],
      ['Episódios depressivos', 'F32', 'LDRT'],
      ['Bronquite e pneumonite devidas a produtos químicos', 'J68.0', 'LDRT'],
      ['Afecções respiratórias crônicas devidas a produtos químicos', 'J68.4', 'LDRT'],
      ['Efeito tóxico do manganês e seus compostos', 'T57.2', 'LDRT']
    ],
    iarc: 'Não avaliado',
    linach: '',
    vigilancia: [
      'Sem IBE na NR-07',
      'Exame neurológico periódico dirigido a sinais extrapiramidais e alterações de humor',
      'Referência técnica, não legal: manganês no sangue ou urina tem baixa correlação individual com exposição e efeito'
    ],
    notas: 'O manganismo pode ser irreversível e progredir após cessar a exposição.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/23930#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0379.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=101&toxid=23',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  mercurio: {
    vias: 'inalação de vapor de mercúrio metálico (principal); pele (compostos orgânicos e inorgânicos); ingestão',
    efeitos: [
      'agudos (vapor): pneumonite, bronquite, dor torácica',
      'neuropsiquiátricos crônicos: tremor intencional, eretismo (irritabilidade, timidez, insônia), déficit cognitivo',
      'estomatite, gengivite e salivação excessiva',
      'renais: proteinúria e glomerulopatia',
      'polineuropatia; perda auditiva ototóxica'
    ],
    orgaos: ['sistema nervoso central', 'rins', 'cavidade oral', 'sistema respiratório', 'pele', 'olhos'],
    doencas: [
      ['Formas especificadas de tremor, outras', 'G25.2', 'LDRT'],
      ['Encefalopatia tóxica', 'G92', 'LDRT'],
      ['Transtorno cognitivo leve', 'F06.7', 'LDRT'],
      ['Transtornos de personalidade e do comportamento devidos a doença cerebral', 'F07', 'LDRT'],
      ['Gengivite crônica', 'K05.1', 'LDRT'],
      ['Nefropatia induzida por metais pesados', 'N14.3', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos', 'G62.2', 'LDRT'],
      ['Efeito tóxico do mercúrio e seus compostos', 'T56.1', 'LDRT']
    ],
    iarc: 'Grupo 3 (mercúrio metálico e compostos inorgânicos); Grupo 2B (compostos de metilmercúrio)',
    linach: 'Grupo 2B (compostos de metilmercúrio)',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1), mercúrio metálico: mercúrio na urina 20 µg/g creat., antes da jornada (AJ); EPNE',
      'Exame clínico neurológico (tremor), psíquico e da cavidade oral; função renal a critério médico',
      'Compostos orgânicos: sem IBE na NR-07; referência técnica, não legal: mercúrio no sangue'
    ],
    notas: 'Amálgamas dentárias e consumo de peixe elevam valores basais.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/23931#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0383.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=113&toxid=24',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  niquel: {
    vias: 'inalação (poeiras, fumos, névoas de galvanoplastia); pele (sensibilização); ingestão',
    efeitos: [
      'dermatite alérgica de contato (sensibilização)',
      'rinite e asma ocupacional',
      'pneumonite química (carbonila de níquel: altamente tóxica)',
      'câncer de cavidade nasal, seios da face e pulmão (compostos de níquel)'
    ],
    orgaos: ['cavidade nasal e seios da face', 'pulmões', 'pele'],
    doencas: [
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Neoplasia maligna da cavidade nasal', 'C30.0', 'LDRT'],
      ['Neoplasia maligna dos seios da face', 'C31', 'LDRT'],
      ['Asma', 'J45', 'LDRT'],
      ['Rinites alérgicas, outras', 'J30.3', 'LDRT'],
      ['Dermatite alérgica de contato devida a metais', 'L23.0', 'LDRT']
    ],
    iarc: 'Grupo 1 (compostos de níquel); Grupo 2B (níquel metálico e ligas)',
    linach: 'Grupo 1 (compostos de níquel); Grupo 2B (níquel metálico e ligas)',
    vigilancia: [
      'Sem IBE na NR-07',
      'Exame da mucosa nasal e da pele; espirometria se surgirem sintomas respiratórios (Anexo III, item 3.2)',
      'Agente cancerígeno (compostos): NR-07 Anexo V (prontuário por 40 anos)',
      'Níquel urinário: indicador técnico de exposição, sem valor de referência na NR-07'
    ],
    notas: 'Refino, galvanoplastia e soldagem de aço inox são as fontes ocupacionais mais relevantes.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/935#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0445.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=244&toxid=44',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  },

  petroleo: {
    vias: 'inalação (vapores, névoas, gases); pele (absorção e contato com óleos e solventes); ingestão e aspiração acidental',
    efeitos: [
      'agudos: depressão do SNC (cefaleia, tontura, confusão); irritação de olhos, pele e mucosas',
      'aspiração de líquido: pneumonite química',
      'dermatites irritativas e foliculite por óleos',
      'hematotoxicidade e leucemias pelo benzeno presente nos derivados',
      'n-hexano: polineuropatia periférica; solventes aromáticos: ototoxicidade',
      'H2S em campos e refinarias: risco de morte súbita (a avaliar no processo)'
    ],
    orgaos: ['sistema nervoso central e periférico', 'medula óssea', 'pele', 'sistema respiratório', 'fígado', 'rins'],
    doencas: [
      ['Leucemia mieloide (hidrocarbonetos do refino de petróleo)', 'C92', 'LDRT'],
      ['Leucemia linfoide (hidrocarbonetos do refino de petróleo)', 'C91', 'LDRT'],
      ['Linfoma não-Hodgkin difuso (hidrocarbonetos do refino de petróleo)', 'C83', 'LDRT'],
      ['Neoplasia maligna da pele, outras (refino; óleo de xisto)', 'C44', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos (n-hexano)', 'G62.2', 'LDRT'],
      ['Transtornos mentais e comportamentais devidos a solventes voláteis (éter de petróleo)', 'F18', 'LDRT'],
      ['Dermatite de contato por irritantes devida a óleos e gorduras', 'L24.1', 'LDRT'],
      ['Bronquite e pneumonite devidas a produtos químicos (névoas de óleo de corte)', 'J68.0', 'LDRT']
    ],
    iarc: 'Refino de petróleo (exposição ocupacional): Grupo 2A. Gasolina automotiva: Grupo 1 (Vol. 138, 2025). Exaustão de motor diesel: Grupo 1. Óleos minerais não tratados ou pouco tratados: Grupo 1. Petróleo bruto: Grupo 3. Gás natural: não avaliado',
    linach: 'Grupo 1 (óleos minerais não tratados ou pouco tratados; óleos de xisto; exaustão de motor diesel; benzeno); Grupo 2A (refino de petróleo); Grupo 2B (gasolina e escape de motor a gasolina — LINACH de 2014, anterior à reclassificação da IARC)',
    vigilancia: [
      'Seguir os IBE dos componentes (NR-07, Anexo I, Quadro 1): benzeno (S-PMA 45 µg/g creat. ou TTMA 750 µg/g creat.); n-hexano (2,5-hexanodiona sem hidrólise 0,5 mg/L, FJ); tolueno (tolueno no sangue 0,02 mg/L no início da última jornada da semana, tolueno na urina 0,03 mg/L (FJ) ou orto-cresol com hidrólise 0,3 mg/g creat. (FJ; EPNE)); xilenos (ácido metilhipúrico na urina 1,5 g/g creat., FJ); etilbenzeno (soma dos ácidos mandélico e fenilglioxílico 0,15 g/g creat., FJ; NE)',
      'Exposição a benzeno: vigilância do NR-07 Anexo V, item 4.2.1 (IN SSST nº 2/1995 e PC MS nº 5/2017, Anexos LXVIII a LXXI), com hemograma completo, plaquetas e reticulócitos',
      'Exame dermatológico; audiometria quando houver solventes ototóxicos associados a ruído (a critério médico)'
    ],
    notas: 'A Portaria MTP nº 567/2022 (DOU 01/04/2022) corrigiu o IBE dos xilenos para 1,5 g/g creat. de ácido metilhipúrico (Nota Técnica SEI nº 50284/2021/ME); o PDF consolidado da NR-07 no gov.br ainda mostra "1,5 mg/g creat.", erro de consolidação. Para o benzeno em combustíveis, aplicar também a NR-15 Anexo 13-A e, em postos revendedores, o Anexo IV da NR-20 (Portaria MTP nº 427/2021; antes, Anexo 2 da NR-09, Portaria MTb 1.109/2016).',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0299.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=423&toxid=75',
      'https://monographs.iarc.who.int/news-events/volume-138-automotive-gasoline-and-some-oxygenated-gasoline-additives',
      'https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/sst-portarias/2022/portaria-no-567-de-10-de-marco-de-2022-alteracoes-na-nr-7.pdf',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  silica: {
    vias: 'inalação de poeira respirável (quartzo, cristobalita, tridimita)',
    efeitos: [
      'silicose crônica: fibrose nodular progressiva, dispneia, restrição',
      'silicose acelerada e aguda (silicoproteinose) em exposições intensas',
      'maior risco de tuberculose (silicotuberculose)',
      'DPOC e bronquite crônica',
      'câncer de pulmão',
      'doenças autoimunes associadas (síndrome de Caplan com artrite reumatoide)'
    ],
    orgaos: ['pulmões', 'linfonodos torácicos', 'olhos'],
    doencas: [
      ['Pneumoconiose devida a outras poeiras que contenham sílica (silicose)', 'J62.8', 'LDRT'],
      ['Pneumoconiose associada com tuberculose', 'J65', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões', 'C34', 'LDRT'],
      ['Doenças pulmonares obstrutivas crônicas, outras', 'J44', 'LDRT'],
      ['Artrite reumatoide com comprometimento de outros órgãos (síndrome de Caplan)', 'M05.3', 'LDRT'],
      ['Transtornos respiratórios em doenças sistêmicas do tecido conjuntivo (síndrome de Caplan)', 'J99.1', 'LDRT']
    ],
    iarc: 'Grupo 1 (sílica cristalina na forma de quartzo ou cristobalita); sílica amorfa: Grupo 3',
    linach: 'Grupo 1 (poeira de sílica cristalina — quartzo ou cristobalita)',
    vigilancia: [
      'Sem IBE na NR-07',
      'RX de tórax padrão OIT pelo Quadro 1 do Anexo III da NR-07: periodicidade conforme LSC em relação ao LEO (ex.: LSC > 100% LEO: anual; sem avaliação quantitativa: a cada 2 anos até 15 anos de exposição e anual após)',
      'Espirometria no admissional e a cada 2 anos (Anexo III, item 3.1)',
      'Leitura 0/1 ou mais: avaliação por médico especializado; manter a periodicidade do período de maior exposição (Notas 1 e 2)',
      'Agente cancerígeno: NR-07 Anexo V (prontuário por 40 anos)'
    ],
    notas: 'A LDRT também lista J60 sob sílica; para mineração de carvão ver o agente carvão. Investigar tuberculose em silicóticos.',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0684.html',
      'https://wwwn.cdc.gov/TSP/ToxFAQs/ToxFAQsDetails.aspx?faqid=1483&toxid=290',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  },

  outras: {
    vias: 'inalação (vapores e gases); pele (aminas aromáticas e alguns monômeros têm absorção cutânea relevante); ingestão',
    efeitos: [
      'aminas aromáticas: câncer de bexiga; metemoglobinemia; cistite',
      'cloreto de vinila: angiossarcoma hepático, hepatopatia e hipertensão portal, acro-osteólise, fenômeno de Raynaud',
      '1,3-butadieno, estireno e formaldeído: leucemias e linfomas',
      'formaldeído: câncer de nasofaringe; irritação e asma ocupacional',
      'estireno: depressão do SNC, ototoxicidade e irritação de vias aéreas'
    ],
    orgaos: ['bexiga', 'fígado', 'medula óssea', 'sistema nervoso central', 'vias aéreas', 'sangue (metemoglobina)', 'pele'],
    doencas: [
      ['Neoplasia maligna da bexiga (aminas aromáticas; formaldeído)', 'C67', 'LDRT'],
      ['Metemoglobinemia (aminas aromáticas)', 'D74', 'LDRT'],
      ['Neoplasia maligna do fígado e vias biliares intra-hepáticas (cloreto de vinila)', 'C22', 'LDRT'],
      ['Síndrome de Raynaud (cloreto de vinila)', 'I73.0', 'LDRT'],
      ['Osteólise (cloreto de vinila)', 'M89.5', 'LDRT'],
      ['Leucemia mieloide (1,3-butadieno, estireno, formaldeído)', 'C92', 'LDRT'],
      ['Neoplasia maligna da nasofaringe (formaldeído)', 'C11', 'LDRT'],
      ['Asma (formaldeído, aminas aromáticas, cloreto de vinila)', 'J45', 'LDRT']
    ],
    iarc: 'Grupo 1: 1,3-butadieno, cloreto de vinila, formaldeído, benzidina, 2-naftilamina, 4-aminobifenila, orto-toluidina, 4,4\'-metileno-bis(2-cloroanilina) (MOCA), óxido de etileno, acrilonitrila (2024). Grupo 2A: estireno (2018), anilina (2020)',
    linach: 'Grupo 1 (1,3-butadieno, cloreto de vinila, formaldeído, benzidina, 2-naftilamina, 4-aminobifenila, orto-toluidina, óxido de etileno, MOCA); Grupo 2B (estireno, acrilonitrila — LINACH de 2014, anterior às reclassificações da IARC)',
    vigilancia: [
      'IBE/EE (NR-07, Anexo I, Quadro 1): estireno — soma dos ácidos mandélico e fenilglioxílico 400 mg/g creat. (FJ) ou estireno na urina 40 µg/L (FJ); 1,3-butadieno — 1,2-di-hidroxi-4-(N-acetilcisteína)butano (DHBMA) na urina 2,5 mg/L (FJ); EPNE',
      'Quadro 1: anilina — p-aminofenol 50 mg/L ou metemoglobina 1,5% (FJ); indutores de metemoglobina — metemoglobina 1,5%; óxido de etileno — adutos N-(2-hidroxietil)valina (HEV) na hemoglobina 5.000 pmol/g Hb, coleta não crítica (NC); NE',
      'Cloreto de vinila e formaldeído: sem IBE na NR-07; função hepática (cloreto de vinila) a critério médico',
      'Agentes cancerígenos: NR-07 Anexo V (prontuário por 40 anos; exames se > 10% do LEO ou sem avaliação ambiental)'
    ],
    notas: 'Grupo heterogêneo: definir a vigilância por substância do inventário do PGR.',
    fontes: [
      'https://pubchem.ncbi.nlm.nih.gov/compound/7501#section=Safety-and-Hazards',
      'https://www.cdc.gov/niosh/npg/npgd0658.html',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  },

  ouro: {
    vias: 'inalação (poeira de rocha com sílica, vapor de mercúrio na queima de amálgama, HCN na cianetação); pele; ingestão',
    efeitos: [
      'silicose e câncer de pulmão pela poeira de rocha (mineração subterrânea e beneficiamento)',
      'intoxicação mercurial: tremor, eretismo, estomatite, nefropatia (garimpo e amalgamação)',
      'cianeto: hipóxia celular aguda, cefaleia, convulsões, morte; exposição crônica com efeitos tireoidianos e neurológicos',
      'arsênio associado a minérios sulfetados (arsenopirita)',
      'sais de ouro: hiperpigmentação e dermatite'
    ],
    orgaos: ['pulmões', 'sistema nervoso central', 'rins', 'tireoide', 'pele'],
    doencas: [
      ['Pneumoconiose devida a outras poeiras que contenham sílica (silicose)', 'J62.8', 'LDRT'],
      ['Neoplasia maligna dos brônquios e dos pulmões (sílica; arsênio)', 'C34', 'LDRT'],
      ['Formas especificadas de tremor, outras (mercúrio)', 'G25.2', 'LDRT'],
      ['Nefropatia induzida por metais pesados (mercúrio)', 'N14.3', 'LDRT'],
      ['Efeito tóxico do cianeto de hidrogênio', 'T57.3', 'LDRT'],
      ['Encefalopatia tóxica (cianetos; mercúrio)', 'G92', 'LDRT'],
      ['Hiperpigmentação pela melanina (sais de ouro)', 'L81.4', 'LDRT']
    ],
    iarc: 'Ouro: não avaliado pela IARC. Agentes do processo: sílica cristalina Grupo 1; arsênio inorgânico Grupo 1; mercúrio metálico Grupo 3; cianeto de hidrogênio não avaliado',
    linach: 'Ouro não listado; sílica cristalina e arsênio inorgânico: Grupo 1',
    vigilancia: [
      'Sem IBE para ouro na NR-07; vigiar os agentes do processo',
      'Sílica: RX de tórax padrão OIT (Anexo III, Quadro 1) e espirometria bienal',
      'Mercúrio metálico: mercúrio na urina 20 µg/g creat., antes da jornada (Quadro 1)',
      'Arsênio: arsênico inorgânico + metilados na urina 35 µg/L (Quadro 1)',
      'Cianeto: sem IBE na NR-07; referência técnica, não legal: tiocianato urinário (inespecífico em fumantes)'
    ],
    notas: 'Agente previsto apenas em decretos anteriores ao Decreto 3.048/99. Caracterizar pelos agentes efetivos do processo (sílica, mercúrio, cianeto, arsênio).',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0333.html',
      'https://www.cdc.gov/niosh/npg/npgd0684.html',
      'https://www.cdc.gov/niosh/npg/npgd0383.html',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99'
    ]
  },

  inorg: {
    vias: 'inalação (poeiras, fumos, gases); ingestão; pele, conforme a substância',
    efeitos: [
      'efeitos dependem do agente: irritação respiratória e ocular (flúor, selênio, vanádio)',
      'fluorose esquelética (flúor e fluoretos)',
      'neuropatia, encefalopatia e alopecia (tálio)',
      'anemia hemolítica (arsina; estibina, o hidreto de antimônio)',
      'arritmias e doença pulmonar por metal duro (cobalto)',
      'hipóxia celular (cianetos)'
    ],
    orgaos: ['sistema respiratório', 'ossos', 'sistema nervoso', 'sangue', 'rins', 'pele'],
    doencas: [
      ['Fluorose esquelética (flúor e compostos)', 'M85.1', 'LDRT'],
      ['Efeito tóxico do cianeto de hidrogênio', 'T57.3', 'LDRT'],
      ['Polineuropatia devida a outros agentes tóxicos (tálio)', 'G62.2', 'LDRT'],
      ['Alopecia areata (tálio)', 'L63', 'LDRT'],
      ['Anemias hemolíticas adquiridas, outras (antimônio)', 'D59.8', 'LDRT'],
      ['Afecções respiratórias crônicas devidas a produtos químicos (selênio; flúor)', 'J68.4', 'LDRT'],
      ['Arritmias cardíacas, outras (cobalto)', 'I49', 'LDRT']
    ],
    iarc: 'Varia por agente; classificar caso a caso. Ex.: cobalto metálico (com ou sem carbeto de tungstênio) e sais solúveis de cobalto(II) Grupo 2A; antimônio trivalente Grupo 2A; pentóxido de vanádio Grupo 2B; selênio e compostos Grupo 3; cianetos e tálio não avaliados pela IARC',
    linach: 'Varia por agente (ex.: cobalto metálico com carbeto de tungstênio Grupo 2A; cobalto e compostos Grupo 2B)',
    vigilancia: [
      'IBE/SC (NR-07, Anexo I, Quadro 2): flúor, ácido fluorídrico e fluoretos inorgânicos — fluoreto urinário 2 mg/L, antes da jornada com no mínimo 48 h sem exposição',
      'IBE/EE (Quadro 1): cobalto e compostos inorgânicos (exceto com carbeto de tungstênio) — cobalto na urina 15 µg/L (FJFS)',
      'Demais agentes sem IBE na NR-07: exames complementares a critério médico, justificados no PCMSO (item 7.5.18)'
    ],
    notas: 'Categoria residual dos decretos antigos. Identificar a substância concreta e aplicar a ficha específica quando houver (ex.: chumbo, cádmio, mercúrio, arsênio).',
    fontes: [
      'https://www.cdc.gov/niosh/npg/npgd0333.html',
      'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/normas-regulamentadora/normas-regulamentadoras-vigentes/nr-07-atualizada-2022-1.pdf',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=29/11/2023&jornal=515&pagina=99',
      'https://pesquisa.in.gov.br/imprensa/jsp/visualiza/index.jsp?data=08/10/2014&jornal=1&pagina=140'
    ]
  }
};

if (typeof module !== 'undefined') module.exports = { SAUDE };
