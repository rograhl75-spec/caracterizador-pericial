/* ===== NR-15: anexos de avaliação qualitativa (e o Anexo 5, cujo LT é o da CNEN) =====
   Texto transcrito dos PDFs oficiais do MTE (normas-regulamentadoras-vigentes), conferido em 02/12/2026.
   Cada anexo: texto (itens literais), criterios (o que o profissional marca; 'req' = necessário para enquadrar,
   'exc' = se marcado, afasta), notas (contexto) e fonte. O grau vem de NR15 (dados/normas-base.js). */
var NR15_BASE_URL = 'https://www.gov.br/trabalho-e-emprego/pt-br/acesso-a-informacao/participacao-social/conselhos-e-orgaos-colegiados/comissao-tripartite-partitaria-permanente/';
var QUALI15 = {
 '5': {
  texto:[
   ['Anexo 5', 'Nas atividades ou operações onde trabalhadores possam ser expostos a radiações ionizantes, os limites de tolerância, os princípios, as obrigações e controles básicos para a proteção do homem e do seu meio ambiente contra possíveis efeitos indevidos causados pela radiação ionizante, são os constantes da Norma CNEN-NN-3.01: "Diretrizes Básicas de Proteção Radiológica", de março de 2014, aprovada pela Resolução CNEN n.º 164/2014, ou daquela que venha a substituí-la. (Atualizado pela Portaria MTb n.º 1.084, de 18 de dezembro de 2018)'],
   ['15.1.1', 'São consideradas atividades ou operações insalubres as que se desenvolvem acima dos limites de tolerância previstos nos Anexos nº 1, 2, 3, 5, 11 e 12.']
  ],
  dose:true,
  notas:[
   'Limites de dose para trabalhadores na CNEN NN-3.01 (2014): dose efetiva de 20 mSv por ano, como média em 5 anos consecutivos, sem exceder 50 mSv em nenhum ano; dose equivalente de 20 mSv/ano no cristalino e de 500 mSv/ano na pele e nas extremidades (mãos e pés). Confira os valores na norma da CNEN vigente.',
   'A prova usual é o histórico de dosimetria individual (dosímetro de tórax ou de extremidade) mantido pelo serviço de radioproteção.',
   'Periculosidade: a exposição a radiações ionizantes ou substâncias radioativas nas atividades da Portaria MTE 518/2003 gera adicional de periculosidade (OJ 345 da SDI-1 do TST). Os adicionais não se acumulam (TST, IRR Tema 17).'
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
   ['2.14.2', 'A atividade de mergulho é considerada como atividade insalubre em grau máximo.']
  ],
  criterios:[
   {k:'ar', rot:'Trabalho sob ar comprimido, com pressão maior que a atmosférica, em tubulão pneumático ou túnel pressurizado', item:'1.1, 1.3 e 1.3.19', tipo:'ou'},
   {k:'merg', rot:'Atividade de mergulho (trabalho submerso, em operação de mergulho)', item:'2.1, XVII e XX, e 2.14.2', tipo:'ou'}
  ],
  notas:['O anexo define a insalubridade pela própria atividade (item 15.1.3): basta a atividade descrita, sem medição. O restante do anexo (itens 1.3.1 a 1.3.18 e 2.2 a 2.13) trata de procedimentos, tabelas de descompressão e obrigações do contratante.'],
  fonte:'normas-regulamentadora/normas-regulamentadoras-vigentes/nr-15-anexo-6-trabalho-sob-condicoes-hiperbaricas.pdf'
 },
 '7': {
  texto:[
   ['1', 'Para os efeitos desta norma, são radiações não-ionizantes as microondas, ultravioletas e laser.'],
   ['2', 'As operações ou atividades que exponham os trabalhadores às radiações não-ionizantes, sem a proteção adequada, serão consideradas insalubres, em decorrência de laudo de inspeção realizada no local de trabalho.'],
   ['3', 'As atividades ou operações que exponham os trabalhadores às radiações da luz negra (ultravioleta na faixa - 400-320 nanômetros) não serão consideradas insalubres.'],
   ['15.1.4', 'São consideradas atividades ou operações insalubres as que se desenvolvem comprovadas através de laudo de inspeção do local de trabalho, constantes dos Anexos nº 7, 8, 9 e 10.']
  ],
  criterios:[
   {k:'fonte', rot:'Exposição a micro-ondas, radiação ultravioleta ou laser (ex.: arco de solda elétrica, lâmpadas germicidas, fornos de micro-ondas industriais, equipamentos a laser)', item:'1', tipo:'req'},
   {k:'semprot', rot:'Sem a proteção adequada (proteção coletiva ou EPI eficaz e efetivamente usado)', item:'2', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'2 e 15.1.4', tipo:'req'},
   {k:'luzneg', rot:'A fonte é luz negra (ultravioleta de 400 a 320 nm)', item:'3', tipo:'exc'}
  ],
  notas:['A radiação solar não gera o adicional (OJ 173, I, da SDI-1 do TST: falta de previsão legal).','O anexo não fixa limite de exposição: a conclusão depende da inspeção e da avaliação da proteção.'],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-07.pdf'
 },
 '9': {
  texto:[
   ['1', 'As atividades ou operações executadas no interior de câmaras frigoríficas, ou em locais que apresentem condições similares, que exponham os trabalhadores ao frio, sem a proteção adequada, serão consideradas insalubres em decorrência de laudo de inspeção realizada no local de trabalho.'],
   ['CLT, art. 253', 'Para os empregados que trabalham no interior das câmaras frigoríficas e para os que movimentam mercadorias do ambiente quente ou normal para o frio e vice-versa, depois de 1 (uma) hora e 40 (quarenta) minutos de trabalho contínuo, será assegurado um período de 20 (vinte) minutos de repouso, computado esse intervalo como de trabalho efetivo. Parágrafo único: Considera-se artificialmente frio, para os fins do presente artigo, o que for inferior, nas primeira, segunda e terceira zonas climáticas do mapa oficial do Ministério do Trabalho, Industria e Comercio, a 15º (quinze graus), na quarta zona a 12º (doze graus), e nas quinta, sexta e sétima zonas a 10º (dez graus).']
  ],
  criterios:[
   {k:'camara', rot:'Trabalho no interior de câmara frigorífica ou em local com condições similares (ambiente artificialmente frio)', item:'1', tipo:'req'},
   {k:'semprot', rot:'Sem a proteção adequada (vestimenta térmica, luvas, botas e demais medidas)', item:'1', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'1 e 15.1.4', tipo:'req'},
   {k:'semint', rot:'Sem o intervalo de recuperação térmica do art. 253 da CLT (20 min a cada 1 h 40 min)', item:'TST, Tema 80', tipo:'info'}
  ],
  notas:['TST, Tema 80 (IRR, Pleno, 24/03/2025): sem o intervalo do art. 253 da CLT, o adicional é devido mesmo com EPI.','Súmula 438 do TST: o intervalo do art. 253 vale também para quem trabalha em ambiente artificialmente frio fora de câmara frigorífica. Se a exposição precisa ser ininterrupta por 1 h 40 min está em discussão no TST (Tema 211).','Previdenciário: o frio só enquadra até 05/03/1997 (temperatura inferior a 12 °C, de fonte artificial).'],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-09.pdf'
 },
 '10': {
  texto:[
   ['1', 'As atividades ou operações executadas em locais alagados ou encharcados, com umidade excessiva, capazes de produzir danos à saúde dos trabalhadores, serão consideradas insalubres em decorrência de laudo de inspeção realizada no local de trabalho.']
  ],
  criterios:[
   {k:'alagado', rot:'Atividade em local alagado ou encharcado, com umidade excessiva', item:'1', tipo:'req'},
   {k:'dano', rot:'Umidade capaz de produzir danos à saúde (contato habitual com água, sem neutralização eficaz)', item:'1', tipo:'req'},
   {k:'laudo', rot:'Constatado em laudo de inspeção no local de trabalho', item:'1 e 15.1.4', tipo:'req'}
  ],
  notas:['O anexo não fixa limite: a conclusão depende da inspeção. EPI que elimine o contato (botas, aventais, luvas impermeáveis) com uso efetivo pode neutralizar (Súmulas 80 e 289 do TST).','Previdenciário: a umidade só enquadra até 05/03/1997 (Decreto 53.831/64, código 1.1.3).'],
  fonte:'arquivos/normas-regulamentadoras/nr-15-anexo-10.pdf'
 },
 '13-A': {
  texto:[
   ['1', 'O presente Anexo tem como objetivo regulamentar ações, atribuições e procedimentos de prevenção da exposição ocupacional ao benzeno, visando à proteção da saúde do trabalhador, visto tratar-se de um produto comprovadamente cancerígeno.'],
   ['2', 'O presente Anexo se aplica a todas as empresas que produzem, transportam, armazenam, utilizam ou manipulam benzeno e suas misturas líquidas contendo 1% (um por cento) ou mais de volume e aquelas por elas contratadas, no que couber.'],
   ['2.1', 'O presente Anexo não se aplica às atividades de armazenamento, transporte, distribuição, venda e uso de combustíveis derivados de petróleo.'],
   ['3', 'Fica proibida a utilização do benzeno, a partir de 01 de janeiro de 1997, para qualquer emprego, exceto nas indústrias e laboratórios que: a) o produzem; b) o utilizem em processos de síntese química; c) o empreguem em combustíveis derivados de petróleo; d) o empreguem em trabalhos de análise ou investigação realizados em laboratório, quando não for possível sua substituição.'],
   ['7', 'Os valores estabelecidos para os VRT-MPT são: 1,0 (um) ppm para as empresas abrangidas por este Anexo (com exceção das empresas siderúrgicas, as produtoras de álcool anidro e aquelas que deverão substituir o benzeno a partir de 01/01/97); 2,5 (dois e meio) ppm para as empresas siderúrgicas.']
  ],
  notas:['O VRT-MPT é valor de referência tecnológica, não limite de tolerância: a NR-15 não fixa grau para o 13-A, e o grau é atribuído pelo profissional, em geral por analogia com o Anexo 13 (hidrocarbonetos).','Postos de combustíveis: o item 2.1 exclui o anexo; vale o Anexo 2 da NR-9 (Portaria MTb 1.109/2016).'],
  fonte:'normas-regulamentadora/normas-regulamentadoras-vigentes/nr-15-atualizada-2025.pdf'
 }
};
if (typeof module !== 'undefined') module.exports = {QUALI15, NR15_BASE_URL};
