/* ===== Atualizações (2ª versão): textos literais, vibração ISO, LINACH pós-Decreto 10.410/2020, palavras-chave ===== */
const ISO_VIB = [
 {id:'iso97', tipo:'vci', rot:'ISO 2631-1:1997 — limite superior da zona de cautela (HGCZ)', v:0.9, un:'m/s² (8 h)', vdv:17, nota:'Anexo B da ISO 2631-1:1997: zona de cautela entre 0,45 e 0,9 m/s² para 8 h (VDV entre 8,5 e 17 m/s¹·⁷⁵). Acima do limite superior, riscos à saúde são prováveis.'},
 {id:'iso97i', tipo:'vci', rot:'ISO 2631-1:1997 — limite inferior da zona de cautela', v:0.45, un:'m/s² (8 h)', vdv:8.5, nota:'Limite inferior da zona de cautela: abaixo dele os efeitos à saúde não foram documentados.'},
 {id:'iso85', tipo:'vci', rot:'ISO 2631:1985 — limite de exposição (eixo z, 4–8 Hz)', v:0.63, un:'m/s² (8 h)', vdv:null, nota:'ISO 2631/1-1985: limite de exposição = 2 × fronteira de proficiência reduzida por fadiga (0,315 m/s² para 8 h, eixo vertical, 4–8 Hz).'},
 {id:'iso5349', tipo:'vmb', rot:'ISO 5349 (mãos e braços) — sem limite de tolerância', v:null, un:'', vdv:null, nota:'A ISO 5349 (1986/DIS e 5349-1:2001) traz relação dose-resposta (Anexo C: Dy = 31,8 · A(8)^−1,06 anos para 10% de prevalência de dedos brancos), não um LT. Por isso o Manual do INSS (2018) trata o período como qualitativo.'}
];


/* Células "mistas" do mapa: rótulo específico e explicação */
const MXX = {
 vibracao:{rot:'Atividade ou ISO', nota:'Vibração (1997–2014): o Decreto enquadra pela atividade (perfuratrizes e marteletes pneumáticos, cód. 2.0.2); a IN 128/2022 exige superar os limites das ISO 2631 e ISO/DIS 5349; o Manual do INSS (2018) trata o período como qualitativo. A partir de 13/08/2014 vale o LT do Anexo 8 da NR-15.'},
 rad_ion:{rot:'Atividade ou LT', nota:'Radiações ionizantes (após 05/03/1997): o Decreto lista atividades (cód. 2.0.3); a IN 128/2022 (art. 294) exige superar o LT do Anexo 5 da NR-15 (CNEN NN-3.01).'},
 chumbo:{rot:'Qualitativo ou LT', nota:'Chumbo: quantitativo pelo Anexo 11 da NR-15 (LT 0,1 mg/m³), mas algumas atividades estão no Anexo 13 e são avaliadas qualitativamente.'},
 mercurio:{rot:'Qualitativo ou LT', nota:'Mercúrio: formas inorgânicas pelo Anexo 11 (LT 0,04 mg/m³); compostos orgânicos pelo Anexo 13 (qualitativo).'},
 cloro:{rot:'Qualitativo ou LT', nota:'Cloro e compostos: cloro, cloreto de vinila e outros têm LT no Anexo 11; organoclorados e demais atividades do cód. 1.0.9 são avaliados qualitativamente. Cloreto de vinila e PCB são cancerígenos LINACH.'},
 calor:{rot:'Atividade ou LT', nota:'Calor (até 05/03/1997): o Decreto 53.831/64 (1.1.1) exige temperatura efetiva acima de 28 °C, medida; o Decreto 83.080/79 (1.1.1) enquadra também pela atividade (alimentação de caldeiras a carvão ou lenha e atividades do Anexo II, códigos 2.5.1, 2.5.2 e 2.5.5).'},
 silica:{rot:'LT, depois LINACH', nota:'Sílica livre: LT do Anexo 12 da NR-15 até 16/10/2013; a partir de 17/10/2013 (Decreto 8.123/13), e para o INSS desde 08/10/2014 (IN 128/2022, art. 298), avaliação qualitativa como cancerígeno do Grupo 1 da LINACH.'},
 asbestos:{rot:'LT, depois LINACH', nota:'Asbesto: LT do Anexo 12 da NR-15 até 16/10/2013; a partir de 17/10/2013 (Decreto 8.123/13), e para o INSS desde 08/10/2014 (IN 128/2022, art. 298), avaliação qualitativa como cancerígeno do Grupo 1 da LINACH.'},
 outras:{rot:'Qualitativo ou LT', nota:'Outras substâncias (cód. 1.0.19): algumas têm LT no Anexo 11 (estireno, butadieno, acrilonitrila, TDI); as demais, como aminas aromáticas, são qualitativas. Várias são cancerígenas da LINACH.'}
};

(function patch(){
  const A = id => AGENTS.find(a=>a.id===id);
  /* artigos literais da IN 128/2022 por agente */
  const ART = {ruido:['292','291'], calor:['293'], vibracao:['296'], rad_ion:['294','295'], pressao:['300'], eletricidade:['301'], frio:['301'], umidade:['301'], rni:['301'], biologico:['299'], mineracao:['302'], categoria:[]};
  AGENTS.forEach(a=>{ a.art = ART[a.id] || (a.engine==='quimico' ? (a.linach?['297','298']:['297']) : []); });

  /* VIBRAÇÃO: Decreto × IN × Manual */
  const v=A('vibracao');
  v.periodos=[
   ['até 05/03/1997','Dec. 53.831/64 (1.1.5) e 83.080/79 (1.1.4)','Perfuratrizes e marteletes pneumáticos; máquinas a ar comprimido acima de 120 golpes/min'],
   ['06/03/1997 a 09/09/2012','Dec. 2.172/97 e 3.048/99 (2.0.2)','Decreto: trabalhos com perfuratrizes e marteletes (cód. 2.0.0: LT especificados ou atividades descritas). IN: limites das ISO 2631 e ISO/DIS 5349'],
   ['10/09/2012 a 12/08/2014','Idem + NHO-09/NHO-10 facultadas','Metodologia Fundacentro já disponível; LT do Anexo 8 ainda não vigente'],
   ['a partir de 13/08/2014','Dec. 3.048/99 (2.0.2) + Anexo 8 da NR-15','VCI: aren > 1,1 m/s² ou VDVR > 21,0 m/s¹·⁷⁵; VMB: aren > 5 m/s²']];
  v.mx=['Q','X','X','L'];
  v.mxp=['Q','X','X','L'];
  v.perito=[PERITO_PADRAO,
   'De 06/03/1997 a 12/08/2014, o Decreto enquadra os trabalhos com perfuratrizes e marteletes pneumáticos (2.0.2). Como o código 2.0.0 admite "exposição acima dos limites de tolerância especificados", a ferramenta também enquadra a medição acima da referência ISO escolhida.',
   'O EPI não atenua vibração de forma comprovada: a informação de EPI eficaz não afasta o enquadramento (Manual INSS 2018, item 2.7.1.5).'];
  v.inss=['IN 128/2022, art. 296, II: de 06/03/1997 a 12/08/2014, enquadra quando ultrapassados os limites das ISO 2631 e ISO/DIS 5349.',
   'Manual de Aposentadoria Especial (INSS, 2018): no mesmo período a avaliação é qualitativa, porque as ISO não definem limites de tolerância. Na prática, só perfuratrizes e marteletes pneumáticos.',
   'A partir de 13/08/2014: Anexo 8 da NR-15, com NHO-09 e NHO-10 (facultadas desde 10/09/2012).',
   'Atenção à data: a IN 128 usa 13/08/2014 (data da Portaria MTE 1.297/2014); o Manual INSS 2018 adota 14/08/2014 (publicação no DOU). A ferramenta segue a IN.'];
  v.comp = {
    cols:['Período','Decreto (Anexo IV)','IN 128/2022','Manual INSS 2018'],
    rows:[
     ['até 05/03/1997','1.1.5 (53.831): > 120 golpes/min · 1.1.4 (83.080): perfuratrizes e marteletes','Qualitativo (1.1.4) ou quantitativo (120 golpes/min)','Idem'],
     ['06/03/1997 a 12/08/2014','2.0.2: perfuratrizes e marteletes pneumáticos; 2.0.0 aceita "LT especificados"','Quantitativo: limites das ISO 2631 e ISO/DIS 5349','Qualitativo: as ISO não fixam LT; só perfuratrizes e marteletes'],
     ['a partir de 13/08/2014','2.0.2 + art. 68, §11/§12: LT da NR-15 e metodologia Fundacentro','Anexo 8 da NR-15 (NHO-09/10)','Anexo 8: VMB aren > 5; VCI aren > 1,1 ou VDVR > 21,0']]
  };
  v.juris=['T:stj1307','T:stj1090'];

  /* LINACH: só o que está de fato no Grupo 1 (decisão do especialista, 12/2026) */
  AGENTS.forEach(a=>{ if(a.id==='fosforo') a.linach=false; if(['cloro','cromo','carvao','petroleo','outras'].includes(a.id)) a.linachParcial=true; if(a.id==='niquel'){ a.linach=true; a.linachParcial=true; } });
  /* QUÍMICOS / LINACH — Decreto 10.410/2020 */
  AGENTS.filter(a=>a.engine==='quimico').forEach(a=>{
    a.periodos = a.periodos.filter(p=>!p[0].startsWith('a partir de 17/10/2013'));
    if(a.linach){
      a.periodos.push(['17/10/2013 a 07/10/2014','Dec. 3.048/99, art. 68, §4º (red. Dec. 8.123/13), antes da publicação da LINACH','Interpretação: a lista LINACH só saiu em 08/10/2014 (Portaria Interministerial nº 9/2014). O INSS aplica o critério de cancerígeno só desde 08/10/2014 (IN 128, art. 298, §1º); a TNU (Tema 170) admite aplicar a redação do art. 68, §4º (Dec. 8.123/2013) a qualquer período, inclusive anterior a 17/10/2013, sem avaliação quantitativa e sem descaracterização por EPI. Nesta ferramenta, a nota do especialista aplica o critério a partir de 17/10/2013']);
      a.periodos.push(['08/10/2014 a 30/06/2020','Dec. 3.048/99, art. 68, §4º (red. Dec. 8.123/13) + LINACH Grupo 1 (Portaria Interministerial nº 9/2014)','Cancerígeno: a presença com possibilidade de exposição basta; EPI não descaracteriza']);
      a.periodos.push(['a partir de 01/07/2020','Dec. 3.048/99, art. 68, §4º (red. Dec. 10.410/20)','Avaliação qualitativa, mas medidas de controle que eliminem a nocividade descaracterizam a exposição']);
      if(a.mxp&&a.mxp.length===a.periodos.length-1){ const k=a.periodos.findIndex(p=>p[0].startsWith('17/10/2013')); a.mxp.splice(k,0,a.mxp[k]); }
    }
    a.inss = [
     'IN 128/2022, art. 297: até 05/03/1997, qualitativo por presunção (códigos 1.2.x dos Decretos 53.831/64 e 83.080/79); a partir de 06/03/1997, Anexo IV com os Anexos 11, 12, 13 e 13-A da NR-15; a partir de 01/01/2004, NHO-02, 03, 04 e 07.',
     'Art. 287, §4º: no Anexo IV, as atividades listadas para agentes químicos são exemplificativas (as demais são exaustivas).',
     'Art. 298 (cancerígenos): Grupo 1 da LINACH, com CAS e constante do Anexo IV, avaliação qualitativa para períodos a partir de 08/10/2014; a partir de 01/07/2020, medidas de controle que eliminem a nocividade podem descaracterizar a exposição.',
     'Arts. 290–291: EPI eficaz só é considerado em demonstrações ambientais a partir de 03/12/1998, com hierarquia de controle, CA válido, troca e higienização registradas.'];
  });

  /* palavras-chave para a busca */
  const KW = {
   ruido:['barulho','dosímetro','dosimetria','NEN','Lavg','NHO-01','decibel','dB'],
   calor:['IBUTG','forno','caldeira','fundição','forneiro','siderurgia','NHO-06','temperatura'],
   vibracao:['martelete','perfuratriz','caminhão','motorista','trator','ônibus','empilhadeira','VCI','VMB','aren','VDV','ISO 2631','ISO 5349','NHO-09','NHO-10'],
   rad_ion:['raio X','radiologia','radioterapia','nuclear','CNEN','NHO-05'],
   pressao:['mergulho','mergulhador','tubulão','hiperbárica','escafandro','ar comprimido'],
   eletricidade:['eletricista','alta tensão','250 V','energia elétrica','NR-10'],
   frio:['câmara frigorífica','frigorífico','gelo'],
   umidade:['alagado','encharcado','lavador','tinturaria','salina'],
   rni:['solda','soldador','ultravioleta','infravermelho','laser','micro-ondas'],
   arsenio:['arsina','arsênico','agrotóxico'],
   asbestos:['amianto','crisotila','fibrocimento','telha','lona de freio'],
   benzeno:['benzol','solvente','gasolina','coqueria','petroquímica','VRT'],
   berilio:['glicínio'],
   cadmio:['níquel-cádmio','bateria'],
   carvao:['piche','alcatrão','betume','breu','coque','antraceno','negro de fumo','creosoto'],
   chumbo:['solda','bateria','acumulador','tinta','litargírio','zarcão'],
   cloro:['PVC','cloreto de vinila','PCB','organoclorado','clorofórmio','tetracloreto de carbono','piscina'],
   cromo:['cromato','bicromato','cromagem','galvanoplastia','solda inox','curtume'],
   dissulfeto:['viscose','raiom','sulfeto de carbono'],
   fosforo:['organofosforado','agrotóxico','defensivo','fertilizante'],
   manganes:['eletrodo','solda','pilha'],
   mercurio:['amálgama','termômetro','lâmpada'],
   niquel:['niquelagem','galvanoplastia'],
   petroleo:['gasolina','diesel','querosene','nafta','refinaria','frentista','asfalto','gás natural','xisto','óleo mineral','óleos minerais','parafina','graxa','óleo lubrificante','óleo queimado','óleo de corte','fluido de corte'],
   silica:['quartzo','cristobalita','jateamento','areia','pedreira','cerâmica','refratário','mármore','granito'],
   outras:['estireno','butadieno','acrilonitrila','TDI','isocianato','n-hexano','óxido de etileno','MOCA','creosoto','aminas aromáticas','benzidina','borracha','pneu'],
   biologico:['hospital','enfermagem','enfermeiro','técnico de enfermagem','médico','dentista','laboratório','esgoto','lixo','coleta','gari','cemitério','coveiro','autópsia','vírus','bactéria'],
   mineracao:['mina','subsolo','minerador'],
   categoria:['motorista','vigilante','telefonista','soldador','professor','engenheiro','CTPS']
  };
  AGENTS.forEach(a=>a.kw=KW[a.id]||[]);

  /* novas teses / ajustes */
  TESES.tnu170.tese += ' Atenção: o Decreto 10.410/2020 (vigente desde 01/07/2020) passou a admitir a descaracterização por medidas de controle que eliminem a nocividade.';
})();

/* Anexo 1 da NR-15 — Quadro (nível dB(A) → minutos) */
const A1_QUADRO = [[85,480],[86,420],[87,360],[88,300],[89,270],[90,240],[91,210],[92,180],[93,160],[94,135],[95,120],[96,105],[98,75],[100,60],[102,45],[104,35],[105,30],[106,25],[108,20],[110,15],[112,10],[114,8],[115,7]];

/* nota do especialista: óleos minerais e diesel → só 1.0.17 */
(function(){
  const P=AGENTS.find(a=>a.id==='petroleo'), C=AGENTS.find(a=>a.id==='carvao'), I=AGENTS.find(a=>a.id==='iodo');
  const n='Óleos minerais (lubrificantes, de corte, graxas, óleo queimado) e parafinas: o Anexo IV cita expressamente a “extração, produção e utilização de óleos minerais e parafinas” no código 1.0.7, alínea b, que é o enquadramento literal. Como são derivados de petróleo, também cabe o código 1.0.17 quando a exposição ocorre em unidades de extração, plantas petrolíferas e petroquímicas ou com misturas asfálticas (alíneas a e b). Escolha o código conforme a atividade e informe o mesmo no PPP.';
  if(P){ P.perito=(Array.isArray(P.perito)?P.perito:[P.perito||PERITO_PADRAO]).filter(x=>x!==PERITO_PADRAO).concat([n]); }
  if(C){ C.perito=(Array.isArray(C.perito)?C.perito:[C.perito||PERITO_PADRAO]).filter(x=>x!==PERITO_PADRAO).concat(['O código 1.0.7 cobre carvão mineral e seus derivados (alcatrão, breu, betume, piche) e, pela alínea b, a extração, produção e utilização de óleos minerais e parafinas: é o enquadramento literal para quem utiliza óleo mineral (lubrificante, de corte, graxa). Quando a atividade ocorre em unidades de extração, plantas petrolíferas ou petroquímicas, ou envolve misturas asfálticas, também cabe o código 1.0.17.']); }
  if(I){ I.inss=(I.inss||[]).concat(['Iodo não consta dos Anexos 11 e 13 da NR-15: após 05/03/1997, o enquadramento depende de demonstrar exposição nociva (as atividades listadas para agentes químicos no Anexo IV são exemplificativas: IN 128/2022, art. 287, §4º).']); }
})();
/* Contexto histórico de exposição (auditoria de 01/12/2026): notas do especialista para períodos de 20 a 40 anos atrás */
(function(){
  const HIST={
   asbestos:'Até a decisão do STF de 29/11/2017 (ADIs 3.406 e 3.470, que estenderam a todo o país a inconstitucionalidade do art. 2º da Lei 9.055/1995, também reconhecida na ADI 3.937), o amianto crisotila era permitido e muito usado em telhas e caixas d\'água de fibrocimento, lonas e pastilhas de freio, juntas e isolamentos térmicos: nessas atividades, investigue a exposição em períodos anteriores.',
   benzeno:'O benzeno foi componente de colas, tintas e solventes até a Portaria Interministerial MS/MTb 3/1982, que passou a admiti-lo só como contaminante até 1% em volume; desde 1995, a exposição é regida pelo Anexo 13-A da NR-15 (Portaria SSST 14/1995).',
   petroleo:'A gasolina contém benzeno. Regras próprias de controle da exposição de frentistas só vieram com o Anexo 2 da NR-9 (Portaria MTb 1.109/2016), transferido para o Anexo IV da NR-20 pela Portaria MTP 427/2021 (vigente desde 03/01/2022): em períodos anteriores, raramente há medidas de controle documentadas.',
   chumbo:'Até a eliminação do chumbo tetraetila da gasolina (iniciada em 1989 e concluída por volta de 1992), os Decretos 53.831/64 e 83.080/79 (código 1.2.4) previam expressamente a limpeza e a reparação de tanques de gasolina com esse aditivo.',
   silica:'O jateamento com areia, seca ou úmida, comum na limpeza de superfícies metálicas, foi proibido pela Portaria SIT 99/2004 (DOU de 21/10/2004, vigência 90 dias depois); em períodos anteriores, essa atividade indica exposição elevada à sílica cristalina.',
   calor:'Até 05/03/1997, o limite de 28 °C do Decreto 53.831/64 é expresso em temperatura efetiva (TE), índice diferente do IBUTG adotado pelo Anexo 3 da NR-15 desde 1978; a IN 128/2022 dispensa a medição em IBUTG nesse período.',
   eletricidade:'Para a prova técnica de períodos posteriores a 05/03/1997, as áreas de risco elétrico eram definidas pelo Decreto 93.412/1986, que regulamentou a Lei 7.369/1985 (revogada pela Lei 12.740/2012), e, desde 2014, pelo Anexo 4 da NR-16 (Portaria MTE 1.078/2014).',
   ruido:'Em períodos antigos, formulários e laudos costumam registrar medições pontuais com decibelímetro, sem dosimetria da jornada; a NHO-01 da Fundacentro é de 2001.',
   iodo:'O código 1.2.11 do Decreto 83.080/79 cita flúor, cloro e bromo, e não o iodo: até 05/03/1997, o enquadramento do iodo por esse código é feito por analogia.',
   cloro:'O cloro elementar não está no Grupo 1 da LINACH: a regra de cancerígenos vale só para compostos listados, como o cloreto de vinila, o éter bis(clorometílico) e as bifenilas policloradas (PCB). Por isso a forma de avaliação começa como quantitativa; escolha “Cancerígeno LINACH” só quando o composto listado estiver identificado, com CAS.',
   cromo:'Só os compostos de cromo hexavalente (Cr VI) estão no Grupo 1 da LINACH; cromo metálico e cromo trivalente (Cr III) não. Escolha “Cancerígeno LINACH” só quando a exposição a Cr VI estiver identificada (galvanoplastia com ácido crômico, cromatos, solda de aço inoxidável).',
   carvao:'Estão no Grupo 1 da LINACH: breu e destilação do alcatrão de hulha, produção de coque, gaseificação de carvão, fuligem e óleos minerais não tratados ou pouco tratados. Óleos minerais altamente refinados não estão. Escolha “Cancerígeno LINACH” conforme o produto identificado.',
   petroleo:'Estão no Grupo 1 da LINACH: óleos de xisto, óleos minerais não tratados ou pouco tratados e a exaustão de motor diesel (o benzeno tem ficha própria). Derivados refinados não estão. Escolha “Cancerígeno LINACH” conforme o produto identificado.',
   outras:'O código 1.0.19 reúne substâncias diversas: só algumas estão no Grupo 1 da LINACH (ex.: 1,3-butadieno, cloreto de vinila, benzidina, 4-aminobifenila, 2-naftilamina, orto-toluidina, óxido de etileno, formaldeído, tricloroetileno, MOCA). Escolha “Cancerígeno LINACH” quando a substância listada estiver identificada, com CAS.',
   niquel:'Os "compostos de níquel" constam do Grupo 1 da LINACH sem número CAS (o níquel metálico não): o INSS não aplica a regra de cancerígenos (IN 128/2022, art. 298, I); a aplicação pelo art. 68, §4º, do Decreto 3.048/99 depende de interpretação. A opção “Cancerígeno LINACH” fica disponível, mas não é o padrão.',
   fosforo:'O fósforo e seus compostos não estão no Grupo 1 da LINACH. O único listado é o fósforo-32 (como fosfato), que é radioativo: essa exposição se avalia como radiação ionizante (código 2.0.3), não por este código.'
  };
  AGENTS.forEach(a=>{ const h=HIST[a.id]; if(!h) return; a.perito=(Array.isArray(a.perito)?a.perito:[a.perito||PERITO_PADRAO]).concat([h]); });
})();
/* eSocial, Tabela 24 (Agentes Nocivos e Atividades - Aposentadoria Especial), leiaute S-1.3 consolidado até a NT 08/2026,
   conferida em 01/12/2026 em gov.br/esocial (documentação técnica, tabelas). Usada no evento S-2240. */
const ESOCIAL24_FONTE = {rot:'Tabela 24 do eSocial (leiaute S-1.3, NT 08/2026)', url:'https://www.gov.br/esocial/pt-br/documentacao-tecnica/leiautes-esocial-versao-s-1-3-nt-08-2026/tabelas.html', conf:'2026-12-01'};
const ESOCIAL24 = {
 arsenio:[['01.01.001','Arsênio e seus compostos']], asbestos:[['01.02.001','Asbestos (ou amianto)']],
 benzeno:[['01.03.001','Benzeno e seus compostos tóxicos (exceto os especificados no Anexo IV)'],['01.03.002','Estireno (vinilbenzeno)']],
 berilio:[['01.04.001','Berílio e seus compostos tóxicos']], bromo:[['01.05.001','Bromo e seus compostos tóxicos']], cadmio:[['01.06.001','Cádmio e seus compostos tóxicos']],
 carvao:[['01.07.001','Carvão mineral e seus derivados']], chumbo:[['01.08.001','Chumbo e seus compostos tóxicos']],
 cloro:[['01.09.001','Cloro e seus compostos tóxicos (exceto os especificados no Anexo IV)'],['01.09.002','Metileno-ortocloroanilina (MOCA, MBOCA)'],['01.09.003','Bis (cloro metil) éter'],['01.09.004','Biscloroetileter (éter dicloroetílico)'],['01.09.005','Clorambucil'],['01.09.006','Cloropreno']],
 cromo:[['01.10.001','Cromo e seus compostos tóxicos']], dissulfeto:[['01.11.001','Dissulfeto de carbono']], fosforo:[['01.12.001','Fósforo e seus compostos tóxicos']],
 iodo:[['01.13.001','Iodo']], manganes:[['01.14.001','Manganês e seus compostos']], mercurio:[['01.15.001','Mercúrio e seus compostos']], niquel:[['01.16.001','Níquel e seus compostos tóxicos']],
 petroleo:[['01.17.001','Petróleo, xisto betuminoso, gás natural e seus derivados']], silica:[['01.18.001','Sílica livre']],
 outras:[['01.19.001 a 01.19.041','Outras substâncias químicas do código 1.0.19, uma por código (ex.: 01.19.001 butadieno-estireno, 01.19.002 acrilonitrila, 01.19.005 n-hexano, 01.19.006 TDI, 01.19.034 óxido de etileno, 01.19.036 creosoto, 01.19.038 benzidina)'],['01.03.002','Estireno (vinilbenzeno): embora listado no 1.0.19, a Tabela 24 o codifica junto do benzeno'],['01.09.002 a 01.09.006','MOCA, bis(clorometil) éter, éter dicloroetílico, clorambucil e cloropreno, também listados no 1.0.19: a Tabela 24 os codifica no grupo do cloro']],
 ruido:[['02.01.001','Ruído']],
 vibracao:[['02.01.002','Vibrações localizadas (mão-braço)'],['02.01.003','Vibração de corpo inteiro (aren)'],['02.01.004','Vibração de corpo inteiro (VDVR)'],['02.01.005','Trabalhos com perfuratrizes e marteletes pneumáticos']],
 rad_ion:[['02.01.006','Radiações ionizantes'],['02.01.007 a 02.01.013','Atividades específicas: minerais radioativos, radônio, reatores e fontes, raios alfa, beta, gama e X, produtos radioativos, pesquisa']],
 calor:[['02.01.014','Trabalhos com exposição ao calor nos termos da NR-15']],
 pressao:[['02.01.015','Pressão atmosférica anormal'],['02.01.016','Caixões ou câmaras hiperbáricas'],['02.01.017','Tubulões ou túneis sob ar comprimido'],['02.01.018','Mergulho com escafandros ou outros equipamentos']],
 biologico:[['03.01.001','Estabelecimentos de saúde: pacientes com doenças infectocontagiosas ou materiais contaminados'],['03.01.002','Animais infectados (tratamento, soro, vacinas)'],['03.01.003','Laboratórios de autópsia, anatomia e anátomo-histologia'],['03.01.004','Exumação e resíduos de animais deteriorados'],['03.01.005','Galerias, fossas e tanques de esgoto'],['03.01.006','Esvaziamento de biodigestores'],['03.01.007','Coleta e industrialização do lixo']],
 mineracao:[['04.01.001','Mineração subterrânea, afastada das frentes de produção'],['04.01.002','Subsolo de mineração subterrânea, em frente de produção']]
};
/* agentes fora do Anexo IV: sem código próprio; 05.01.001 só quando incluído por decisão judicial ou administrativa */
const ESOCIAL24_FORA = [['05.01.001','Agentes nocivos não constantes no Anexo IV, incluídos por decisão judicial ou administrativa'],['09.01.001','Ausência de agente nocivo ou de atividades previstas no Anexo IV']];
MARCOS.sort((x,y)=>x.d<y.d?-1:1);

/* Item da auditoria: 20 anos só até a vigência do Dec. 2.172/97 */
(function(){ const T20={
  arsenio:'Dec. 53.831/64, cód. 1.2.1 I e II (extração; fabricação de compostos e derivados)',
  chumbo:'Dec. 53.831/64, cód. 1.2.4 I (fundição, refino, moldagens, trefilação e laminação)',
  fosforo:'Dec. 53.831/64, cód. 1.2.6 I e II (extração e depuração do fósforo branco; fabricação de produtos fosforados)',
  mercurio:'Dec. 53.831/64, cód. 1.2.8 I (extração e tratamento de amálgamas e compostos)',
  pressao:'Dec. 63.230/68, Quadro I, cód. 1.1.6 (desde 17/09/1968), e Dec. 83.080/79, Anexo I, cód. 1.1.6 (caixões, tubulões, escafandro, mergulho, túneis pressurizados); antes de 17/09/1968 o Dec. 53.831/64 (1.1.7) exigia 25 anos, e os 20 anos dependem da aplicação simultânea dos anexos (Dec. 611/92, art. 292; IN 128/2022, art. 300, I)'};
  AGENTS.forEach(a=>{ if(T20[a.id]) a.t20=T20[a.id]; }); })();
/* Asbestos: 20 anos só a partir de 06/03/1997 (Anexo IV, 1.0.2); até 05/03/1997, 25 anos fora do subsolo (Dec. 53.831/64, 1.2.10 III; Dec. 83.080/79, 1.2.12) */
(function(){ const A=AGENTS.find(a=>a.id==='asbestos'); if(A) A.t25ate97='Dec. 53.831/64, cód. 1.2.10 III, e Dec. 83.080/79, Anexo I, cód. 1.2.12'; })();
