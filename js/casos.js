/* ===== Casos de teste públicos dos cálculos =====
   Cada caso tem a entrada, o resultado esperado pela legislação e a justificativa.
   A página casos-teste.html roda estes casos no navegador com o mesmo motor do app;
   tests/motor.test.mjs roda os mesmos casos no CI. Resultado: "E" enquadra, "N" não enquadra,
   "C" controverso, "I" dados insuficientes; "perito/INSS" por trecho, na ordem dos marcos legais. */
var CASOS_ENQ = [
 {grupo:'Ruído', desc:'Lavg 85 dB(A), 01/01/1990 a 31/12/1996', ag:'ruido', ini:'1990-01-01', fim:'1996-12-31', d:{lavg:85}, esperado:'E/E', por:'Até 05/03/1997 o limite é 80 dB(A) (Decreto 53.831/64, 1.1.6).'},
 {grupo:'Ruído', desc:'Lavg 88 dB(A), 01/01/1998 a 18/11/2003', ag:'ruido', ini:'1998-01-01', fim:'2003-11-18', d:{lavg:88}, esperado:'N/N', por:'De 06/03/1997 a 18/11/2003 o limite é 90 dB(A) (Decretos 2.172/97 e 3.048/99).'},
 {grupo:'Ruído', desc:'Lavg 92 dB(A), 01/01/1999 a 31/12/2002', ag:'ruido', ini:'1999-01-01', fim:'2002-12-31', d:{lavg:92}, esperado:'E/E', por:'Acima de 90 dB(A) no período de 06/03/1997 a 18/11/2003.'},
 {grupo:'Ruído', desc:'Lavg 86 e NE 86 dB(A), jornada de 8 h, ano de 2010', ag:'ruido', ini:'2010-01-01', fim:'2010-12-31', d:{lavg:86, ne3:86}, esperado:'E/E', por:'A partir de 19/11/2003, NEN acima de 85 dB(A) (Decreto 4.882/03); com 8 h, NEN = nível medido.'},
 {grupo:'Ruído', desc:'Lavg 84 e NE 84 dB(A), ano de 2010', ag:'ruido', ini:'2010-01-01', fim:'2010-12-31', d:{lavg:84, ne3:84}, esperado:'N/N', por:'NEN até 85 dB(A) não enquadra.'},
 {grupo:'Ruído', desc:'Lavg 86 dB(A), 01/01/1995 a 31/12/1999 (atravessa 06/03/1997)', ag:'ruido', ini:'1995-01-01', fim:'1999-12-31', d:{lavg:86}, esperado:'E/E N/N', por:'O período é dividido no marco de 06/03/1997: acima de 80 dB(A) antes; abaixo de 90 dB(A) depois.'},
 {grupo:'Calor', desc:'TE 28,4 °C, fonte artificial, 1990 a 1996', ag:'calor', ini:'1990-01-01', fim:'1996-12-31', d:{tef:28.4, fonte:'artificial'}, esperado:'E/E', por:'Até 05/03/1997: temperatura efetiva acima de 28 °C (Decreto 53.831/64, 1.1.1).'},
 {grupo:'Calor', desc:'TE 27,0 °C, fonte artificial, 1990 a 1996', ag:'calor', ini:'1990-01-01', fim:'1996-12-31', d:{tef:27, fonte:'artificial'}, esperado:'N/N', por:'TE até 28 °C não enquadra.'},
 {grupo:'Calor', desc:'IBUTG 27,5 °C, trabalho contínuo moderado, 2005', ag:'calor', ini:'2005-01-01', fim:'2005-12-31', d:{ibutg:27.5, regime:'cont', ativ:'moderada', fonte:'artificial'}, esperado:'E/E', por:'Anexo 3 original, Quadro 1: limite de 26,7 °C para atividade moderada contínua.'},
 {grupo:'Calor', desc:'IBUTG 29,0 °C, M = 300 W, 2021', ag:'calor', ini:'2021-01-01', fim:'2021-12-31', d:{ibutg:29, m:300, fonte:'artificial'}, esperado:'E/E', por:'Anexo 3 (Portaria 1.359/2019), Quadro 1: M = 300 W, limite de 28,2 °C.'},
 {grupo:'Frio', desc:'Temperatura do local 8 °C, 1990 a 1996', ag:'frio', ini:'1990-01-01', fim:'1996-12-31', d:{tfrio:8, fart:true}, esperado:'E/E', por:'Até 05/03/1997: temperatura inferior a 12 °C, de fonte artificial (Decreto 53.831/64, 1.1.2).'},
 {grupo:'Vibração', desc:'Máquina a ar comprimido com 1.500 golpes/min, 1990 a 1996', ag:'vibracao', ini:'1990-01-01', fim:'1996-12-31', d:{gpm:1500}, esperado:'E/E', por:'Até 05/03/1997: acima de 120 golpes por minuto (Decreto 53.831/64, 1.1.5).'},
 {grupo:'Vibração', desc:'Corpo inteiro, aren 1,2 m/s², 2015', ag:'vibracao', ini:'2015-01-01', fim:'2015-12-31', d:{tipo:'vci', aren:1.2}, esperado:'E/E', por:'Anexo 8 da NR-15 (desde 13/08/2014): limite de aren 1,1 m/s².'},
 {grupo:'Vibração', desc:'Corpo inteiro, aren 1,0 m/s², 2015', ag:'vibracao', ini:'2015-01-01', fim:'2015-12-31', d:{tipo:'vci', aren:1.0}, esperado:'N/N', por:'aren até 1,1 m/s² não enquadra.'}
];
/* fórmulas: valor esperado e tolerância */
var CASOS_FORM = [
 {grupo:'Calor', desc:'IBUTG sem carga solar: tbn 25 °C, tg 40 °C', f:'ibutg', args:[25,40], esperado:29.5, tol:0.05, por:'IBUTG = 0,7 tbn + 0,3 tg (NR-15, Anexo 3; NHO-06).'},
 {grupo:'Calor', desc:'IBUTG com carga solar: tbn 25 °C, tg 40 °C, tbs 32 °C', f:'ibutg', args:[25,40,32,true], esperado:28.7, tol:0.05, por:'IBUTG = 0,7 tbn + 0,1 tbs + 0,2 tg.'},
 {grupo:'Calor', desc:'Umidade relativa pelo psicrômetro: tbs 30 °C, tbu 21,5 °C', f:'ur', args:[30,21.5], esperado:47, tol:1, por:'Equação do psicrômetro aspirado com a pressão de vapor de Tetens.'},
 {grupo:'Calor', desc:'Temperatura efetiva com ar saturado e parado: tbs = tbu = 25 °C', f:'te', args:[25,25,0.1], esperado:25.0, tol:0.5, por:'Por definição, com ar saturado e parado a TE é igual à temperatura do ar; a fórmula aproxima o nomograma (diferença de até cerca de 0,5 °C).'},
 {grupo:'Calor', desc:'Temperatura efetiva: tbs 30 °C, tbu 21,5 °C, ar parado', f:'te', args:[30,21.5,0.1], esperado:26.1, tol:0.5, por:'TE pela fórmula de Missenard modificada (aproximação do nomograma; diferença típica de até 1 °C).'},
 {grupo:'Ruído', desc:'NEN de Lavg 88 dB(A) em jornada de 240 min (q = 5)', f:'nen5', args:[88,240], esperado:83.0, tol:0.05, por:'NEN = Lavg + 16,61 · log(Te/480).'},
 {grupo:'Ruído', desc:'Lavg de dose 200% em 480 min (q = 5)', f:'lavgDose', args:[200,480], esperado:90.0, tol:0.05, por:'Lavg = 85 + 16,61 · log(D/100 · 480/Tm).'}
];
function casosRodar(M){ /* M: {avaliar, AGENTS, ibutgDe, urPsicrometro, temperaturaEfetiva} */
  const ag=id=>M.AGENTS.find(a=>a.id===id);
  const enq=CASOS_ENQ.map(c=>{ const r=M.avaliar({empresa:'T',funcao:'T',ini:c.ini,fim:c.fim,agente:c.ag,tempo:ag(c.ag).tempo,epi:false,d:c.d},ag(c.ag)); const obtido=(r.segs||[]).map(s=>s.perito.st+'/'+s.inss.st).join(' '); return Object.assign({obtido, ok:obtido===c.esperado}, c); });
  const F={ibutg:(...a)=>M.ibutgDe(...a), ur:(...a)=>M.urPsicrometro(...a), te:(...a)=>{ const t=M.temperaturaEfetiva(...a); return t&&t.te; }, nen5:(l,t)=>l+16.61*Math.log10(t/480), lavgDose:(D,tm)=>85+16.61*Math.log10(D/100*480/tm)};
  const form=CASOS_FORM.map(c=>{ const v=F[c.f](...c.args); return Object.assign({obtido:v, ok:typeof v==='number'&&Math.abs(v-c.esperado)<=c.tol}, c); });
  return {enq, form};
}
if (typeof module !== 'undefined') module.exports = {CASOS_ENQ, CASOS_FORM, casosRodar};
