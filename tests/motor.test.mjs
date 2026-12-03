/* Testes da lógica de enquadramento (js/motor.js).
   Cada teste cita a regra que protege: se uma mudança alterar o resultado, o teste falha. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './carregar.mjs';

const X = carregar();
const st = segs => segs.map(s => s.perito.st + '/' + s.inss.st).join(' ');

test('ruído até 05/03/1997: limite de 80 dB(A) (Dec. 53.831/64)', () => {
  assert.equal(st(X.periodo('ruido', '1990-01-01', '1996-12-31', { lavg: 82, te: 480 })), 'E/E');
  assert.equal(st(X.periodo('ruido', '1990-01-01', '1996-12-31', { lavg: 80, te: 480 })), 'N/N');
});

test('ruído de 06/03/1997 a 18/11/2003: limite de 90 dB(A) (STJ, Tema 694)', () => {
  assert.equal(st(X.periodo('ruido', '1998-01-01', '2002-12-31', { lavg: 91, te: 480 })), 'E/E');
  assert.equal(st(X.periodo('ruido', '1998-01-01', '2002-12-31', { lavg: 88, te: 480 })), 'N/N');
});

test('ruído: a IN 170/2024 não exige mais histograma a partir de 11/10/2001', () => {
  const s = X.periodo('ruido', '2002-01-01', '2002-12-31', { lavg: 95, te: 480 });
  assert.equal(s.length, 1, 'o período de 2002 não deve ser cortado em 11/10/2001');
  assert.doesNotMatch(s[0].inss.txt, /histograma/);
});

test('ruído de 19/11 a 31/12/2003: INSS pelo valor medido, NEN facultativo (art. 292, III)', () => {
  const s = X.periodo('ruido', '2003-11-19', '2003-12-31', { lavg: 88, te: 480 });
  assert.equal(st(s), 'E/E');
  assert.match(s[0].inss.txt, /art\. 292, III/);
});

test('ruído a partir de 2004: INSS exige NEN da NHO-01 (q = 3)', () => {
  assert.equal(X.periodo('ruido', '2010-01-01', '2010-12-31', { lavg: 88, te: 480 })[0].inss.st, 'I');
  assert.equal(st(X.periodo('ruido', '2010-01-01', '2010-12-31', { lavg: 88, te: 480, ne3: 86 })), 'E/E');
  assert.equal(st(X.periodo('ruido', '2010-01-01', '2010-12-31', { lavg: 84, te: 480, ne3: 84 })), 'N/N');
});

test('ruído: EPI eficaz não descaracteriza (STF, Tema 555)', () => {
  assert.equal(st(X.periodo('ruido', '2010-01-01', '2010-12-31', { lavg: 90, te: 480, ne3: 90 }, { epi: true })), 'E/E');
});

test('biológicos: EPI eficaz afasta em princípio (STJ, Tema 1090)', () => {
  const s = X.periodo('biologico', '2015-01-01', '2015-12-31', { alinea: 'a' }, { epi: true });
  assert.equal(st(s), 'N/N');
});

test('biológicos: Tema 383 da TNU — EPI não afasta para saúde em UTI, aerossóis ou ala infectocontagiosa', () => {
  const s = X.periodo('biologico', '2015-01-01', '2015-12-31', { alinea: 'a', t383: true }, { epi: true });
  assert.equal(s[0].perito.st, 'E');
  assert.equal(s[0].inss.st, 'C');
});

test('biológicos: fora do rol do código 3.0.1 não enquadra', () => {
  assert.equal(st(X.periodo('biologico', '2015-01-01', '2015-12-31', {})), 'N/N');
});

test('EPI só é considerado a partir de 03/12/1998 (Lei 9.732/98)', () => {
  const s = X.periodo('biologico', '1998-01-01', '1999-12-31', { alinea: 'a' }, { epi: true });
  assert.equal(s[0].fim, '1998-12-02');
  assert.equal(s[0].perito.st, 'E');
  assert.equal(s[s.length - 1].perito.st, 'N');
});

test('conversão de tempo especial só até 13/11/2019 (EC 103/2019)', () => {
  assert.equal(X.diasConv({ ini: '2019-11-01', fim: '2019-11-30', dias: 30 }), 13);
  assert.equal(X.diasConv({ ini: '2020-01-01', fim: '2020-12-31', dias: 366 }), 0);
  assert.deepEqual(JSON.parse(JSON.stringify(X.FATORES[25])), { M: 1.2, H: 1.4 });
});

test('caso-exemplo: totais conhecidos (regressão)', () => {
  const t = X.totais(X.EXEMPLO);
  assert.deepEqual({ perito: t.perito.dias, inss: t.inss.dias, divergentes: t.diverg },
    { perito: 10304, inss: 7566, divergentes: 1 }); /* = 28 a 2 m 24 d e 20 a 8 m 26 d, como na tela */
});

test('base de dados: toda tese citada nas fichas e na NR-16 existe', () => {
  const faltando = [];
  X.AGENTS.forEach(a => (a.juris || []).forEach(j => { if (!X.TESES[j.slice(2)]) faltando.push(a.id + ' → ' + j); }));
  X.NR16.forEach(an => (an.j || []).forEach(k => { if (!X.TESES[k]) faltando.push(an.id + ' → ' + k); }));
  assert.deepEqual(faltando, []);
});

test('base de dados: Anexo 11 com graus válidos e Quadro 1 do Anexo 3 decrescente', () => {
  const graus = new Set(['mínimo', 'médio', 'máximo', '-', '', undefined, null]);
  assert.deepEqual(JSON.parse(JSON.stringify(X.A11.filter(x => !graus.has(x.g)).map(x => x.n))), []);
  for (let i = 1; i < X.Q1_2019.length; i++) {
    assert.ok(X.Q1_2019[i][0] > X.Q1_2019[i - 1][0] && X.Q1_2019[i][1] < X.Q1_2019[i - 1][1], 'linha ' + i);
  }
});

test('base de dados: toda fonte tem versão e data de conferência', () => {
  X.FONTES.forEach(f => { assert.ok(f.versao, f.id); assert.match(f.conferido, /^\d{4}-\d{2}-\d{2}$/, f.id); });
});

test('regra na data: faixas de vigência lidas corretamente', () => {
  assert.deepEqual([...X.faixa('até 05/03/1997')], [null, '1997-03-05']);
  assert.deepEqual([...X.faixa('a partir de 19/11/2003')], ['2003-11-19', null]);
  assert.deepEqual([...X.faixa('06/03/1997 a 18/11/2003')], ['1997-03-06', '2003-11-18']);
});

test('regra na data: uma regra por data (duas para cancerígenos LINACH a partir de 17/10/2013)', () => {
  const datas = ['1990-06-30', '1995-04-28', '1995-04-29', '1997-03-05', '1997-03-06', '2003-11-19', '2013-06-30', '2014-08-13', '2016-06-30', '2019-12-11', '2021-06-30', '2026-11-23'];
  const problemas = [];
  X.AGENTS.forEach(a => datas.forEach(d => { const n = X.regraNaData(a, d).length, esperado = a.linach && d >= '2013-10-17' ? 2 : 1; if (n !== esperado) problemas.push(a.id + ' em ' + d + ': ' + n); }));
  assert.deepEqual(problemas, []);
});

test('regra na data: ruído usa 80, 90 e 85 dB(A) nos três períodos', () => {
  const r = d => X.regraNaData(X.agente('ruido'), d)[0][2];
  assert.match(r('1996-01-01'), /80/); assert.match(r('2000-01-01'), /90/); assert.match(r('2010-01-01'), /85/);
});

test('consulta por função: todo agente, anexo e tese citados existem', () => {
  const erros = [];
  X.FUNCOES.forEach(f => {
    f.ag.forEach(id => { if (!X.agente(id)) erros.push(f.f + ' → agente ' + id); });
    f.nr15.forEach(n => { if (!X.NR15.some(z => String(z.n) === String(n))) erros.push(f.f + ' → NR-15 ' + n); });
    f.nr16.forEach(id => { if (!X.NR16.some(z => z.id === id)) erros.push(f.f + ' → NR-16 ' + id); });
    f.teses.forEach(k => { if (!X.TESES[k]) erros.push(f.f + ' → tese ' + k); });
    if (!f.obs) erros.push(f.f + ' sem observação');
  });
  assert.deepEqual(erros, []);
});

test('textos legais: NR-15 corpo, IN 128 e Lei 8.213 completos para navegação', () => {
  const cods = X.NR15_CORPO.map(r => r[0]);
  assert.ok(cods.includes('15.1') && cods.includes('15.2') && cods.includes('15.7'), 'itens 15.1, 15.2 e 15.7');
  assert.equal(new Set(cods).size, cods.length, 'códigos da NR-15 sem repetição');
  X.NR15_CORPO.forEach(([k, t]) => { assert.match(k, /^15\.\d/); assert.ok(t.length > 20, k); });
  for (let n = 286; n <= 302; n++) assert.ok(X.IN128[String(n)] && X.IN128[String(n)][0].startsWith('Art. ' + n), 'IN 128 art. ' + n);
  assert.match(X.LIB.txt_resumo[18], /^Art\. 57\./);
  assert.match(X.LIB.txt_resumo[19], /^Art\. 58\./);
});

test('textos legais: NR-01 item 1.5 e Anexo I sem códigos repetidos', () => {
  const cods = X.NR01_GRO.map(r => r[0]);
  assert.equal(new Set(cods).size, cods.length);
  ['1.5.1', '1.5.2', '1.5.3.1.4', '1.5.7.3.2', '1.5.8.4'].forEach(k => assert.ok(cods.includes(k), k));
  assert.match(X.NR01_GRO.find(r => r[0] === '1.5.2')[1], /NR-15.*NR-16/);
  const termos = X.NR01_TERMOS.map(r => r[0]);
  assert.equal(new Set(termos).size, termos.length);
  ['Agente físico', 'Programa de Gerenciamento de Riscos (PGR)', 'Risco ocupacional'].forEach(t => assert.ok(termos.includes(t), t));
});

test('histórico das NRs: cabeçalhos completos e em ordem de publicação', () => {
  const H = X.HISTORICO_NR;
  assert.equal(H.nr15.hist.length, 24); assert.equal(H.nr16.hist.length, 14); assert.equal(H.nr01.hist.length, 14);
  for (const id of ['nr01', 'nr15', 'nr16']) {
    assert.match(H[id].hist[0].port, /3\.214, de 08 de junho de 1978/);
    assert.match(H[id].hist.at(-1).port, id === 'nr01' ? /765/ : /2\.021/);
    H[id].hist.forEach(h => assert.match(h.dou, /^\d\d\/\d\d\/\d\d$/));
  }
  const p1359 = H.nr15.hist.find(h => /1\.359/.test(h.port));
  assert.deepEqual(JSON.parse(JSON.stringify(p1359.onde)), ['alterado — Anexo 3']);
});

test('num: formato brasileiro e internacional', () => {
  const casos = [['85,3', 85.3], ['85.3', 85.3], ['0.500', 0.5], ['0.050', 0.05], ['1.125', 1.125], ['1.500', 1.5], ['1.518,00', 1518], ['R$ 1.518,00', 1518], ['3.500,50', 3500.5], ['0,05', 0.05], ['480', 480], ['', null], ['abc', null], ['8a', null], ['Infinity', null], [12, 12]];
  for (const [v, e] of casos) assert.equal(X.num(v), e, String(v));
  /* milhar com ponto só quando pedido (R$, kg, litros, metros) */
  const milhar = [['1.500', 1500], ['1.518,00', 1518], ['1,500.00', 1500], ['0.500', 0.5], ['12.000', 12000]];
  for (const [v, e] of milhar) assert.equal(X.num(v, true), e, String(v) + ' (milhar)');
});

test('avaliar: datas trocadas, valor fora da faixa e período anterior a 1960', () => {
  const base = { empresa: 'T', funcao: 'T', agente: 'ruido', tempo: 25, epi: false };
  const trocado = X.avaliar(Object.assign({}, base, { ini: '1996-01-01', fim: '1990-01-01', d: { lavg: 90 } }), X.agente('ruido'));
  assert.match(trocado.erro, /anterior ao início/);
  const absurdo = X.avaliar(Object.assign({}, base, { ini: '1990-01-01', fim: '1995-12-31', d: { lavg: '870', te: 480 } }), X.agente('ruido'));
  assert.match(absurdo.erro, /fora do usual/);
  assert.ok(absurdo.segs.every(s => s.perito.st === 'I' && s.inss.st === 'I'));
  const antigo = X.periodo('ruido', '1950-01-01', '1965-12-31', { lavg: 88, te: 480 });
  assert.equal(antigo[0].fim, '1960-08-25'); assert.equal(antigo[0].perito.st, 'I');
  assert.equal(antigo[1].ini, '1960-08-26'); assert.match(antigo[1].perito.txt, /48\.959-A/);
  assert.equal(antigo.at(-1).ini, '1964-03-25'); assert.doesNotMatch(antigo.at(-1).perito.txt, /48\.959-A/);
});

test('totais: períodos sobrepostos contam uma vez', () => {
  const row = (agente, ini, fim, d) => ({ empresa: 'T', funcao: 'T', agente, ini, fim, tempo: 25, epi: false, d });
  const um = X.totais({ sexo: 'H', rows: [row('ruido', '1990-01-01', '1995-12-31', { lavg: 90, te: 480 })] });
  const dois = X.totais({ sexo: 'H', rows: [row('ruido', '1990-01-01', '1995-12-31', { lavg: 90, te: 480 }), row('ruido', '1990-01-01', '1995-12-31', { lavg: 95, te: 480 })] });
  assert.equal(dois.perito.dias, um.perito.dias);
  assert.equal(dois.perito.conv, um.perito.conv);
  assert.equal(dois.perito.sobrep, um.perito.dias);
  const parcial = X.totais({ sexo: 'H', rows: [row('ruido', '1990-01-01', '1995-12-31', { lavg: 90, te: 480 }), row('ruido', '1994-01-01', '1996-12-31', { lavg: 90, te: 480 })] });
  assert.equal(parcial.perito.dias, X.totais({ sexo: 'H', rows: [row('ruido', '1990-01-01', '1996-12-31', { lavg: 90, te: 480 })] }).perito.dias);
});

test('calor: IBUTG a partir das leituras e temperatura efetiva', () => {
  assert.equal(Math.round(X.ibutgDe(25, 40) * 10) / 10, 29.5);            /* 0,7·25 + 0,3·40 */
  assert.equal(Math.round(X.ibutgDe(25, 40, 32, true) * 10) / 10, 28.7);  /* 0,7·25 + 0,1·32 + 0,2·40 */
  assert.equal(Math.round(X.urPsicrometro(30, 21.5)), 47);
  const sat = X.temperaturaEfetiva(30, 30, 0.1);                           /* ar saturado e parado: TE ≈ tbs */
  assert.ok(Math.abs(sat.te - 30) < 0.5, String(sat.te));
  const t = X.temperaturaEfetiva(30, 21.5, 0.1);                           /* carta: ≈ 26 °C */
  assert.ok(t.te > 25.5 && t.te < 27, String(t.te));
  const vento = X.temperaturaEfetiva(30, 21.5, 2);
  assert.ok(vento.te < t.te, 'vento reduz a TE');
  const g = X.temperaturaEfetiva(32, 26, 0.2, 40);
  assert.ok(g.tec > g.te, 'globo mais quente aumenta a TEC');
  assert.equal(X.temperaturaEfetiva(30, 31, 0.1), null);                   /* tbu > tbs: leitura inválida */
});

test('até 05/03/1997: TE no calor, frio < 12 °C e vibração > 120 golpes/min', () => {
  const calorTE = X.periodo('calor', '1990-01-01', '1996-12-31', { tef: 28.4, ibutg: 27, fonte: 'artificial' });
  assert.equal(calorTE[0].perito.st, 'E'); assert.match(calorTE[0].perito.txt, /^TE 28,4/);
  const calorIb = X.periodo('calor', '1990-01-01', '1996-12-31', { ibutg: 29, fonte: 'artificial' });
  assert.equal(calorIb[0].perito.st, 'E'); assert.match(calorIb[0].perito.txt, /IBUTG foi usado como referência/);
  assert.equal(X.periodo('frio', '1990-01-01', '1996-12-31', { tfrio: 8, fart: true })[0].perito.st, 'E'); assert.equal(X.periodo('frio', '1990-01-01', '1996-12-31', { tfrio: 8 })[0].perito.st, 'N');
  assert.equal(X.periodo('frio', '1990-01-01', '1996-12-31', { tfrio: 15 })[0].perito.st, 'N');
  assert.equal(X.periodo('vibracao', '1990-01-01', '1996-12-31', { gpm: 1500 })[0].perito.st, 'E');
  assert.equal(X.periodo('vibracao', '1990-01-01', '1996-12-31', { gpm: 100 })[0].perito.st, 'N');
});

test('versão do app igual à do service worker', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const a = app.match(/APP_VERSAO = \{n:(\d+), data:'(\d{4}-\d{2}-\d{2})'(?:, hora:'\d{2}:\d{2}')?\}/), s = sw.match(/VERSAO = 'v(\d+)'/);
  assert.ok(a && s, 'APP_VERSAO ou VERSAO não encontrados');
  assert.equal(a[1], s[1], 'mude APP_VERSAO (js/app.js) junto com VERSAO (sw.js)');
});

test('eSocial, Tabela 24: todo agente do Anexo IV tem código, e os de fora não', async () => {
  const fs = await import('node:fs'); const vm = await import('node:vm');
  const ctx = {}; vm.createContext(ctx);
  for (const f of ['dados/normas-base.js','dados/in128-artigos.js','dados/atualizacoes.js']) vm.runInContext(fs.readFileSync(new URL('../'+f, import.meta.url),'utf8').replace(/^const /gm,'var '), ctx);
  const A = vm.runInContext('AGENTS', ctx), T = vm.runInContext('ESOCIAL24', ctx);
  for (const a of A) {
    if (a.cIV && a.engine !== 'categoria') assert.ok(T[a.id], 'sem código eSocial: '+a.id);
    if (!a.cIV) assert.ok(!T[a.id], 'agente fora do Anexo IV com código: '+a.id);
    for (const [c] of (T[a.id]||[])) assert.match(c, /^0[1-4]\.\d\d\.\d{3}/);
  }
});

test('casos de teste públicos (casos-teste.html): todos com o resultado esperado', async () => {
  const { createRequire } = await import('node:module'); const req = createRequire(import.meta.url);
  const { casosRodar } = req('../js/casos.js');
  const r = casosRodar({ avaliar: X.avaliar, AGENTS: X.AGENTS, ibutgDe: X.ibutgDe, urPsicrometro: X.urPsicrometro, temperaturaEfetiva: X.temperaturaEfetiva });
  for (const c of r.enq) assert.equal(c.obtido, c.esperado, c.desc);
  for (const c of r.form) assert.ok(c.ok, c.desc + ': ' + c.obtido);
});

test('roteiros de quesitos: gerais, por agente, insalubridade e periculosidade', async () => {
  const { createRequire } = await import('node:module'); const { QUESITOS } = createRequire(import.meta.url)('../dados/quesitos.js');
  assert.ok(QUESITOS.ap_geral.length >= 5 && QUESITOS.ins.length >= 5 && QUESITOS.per.length >= 5);
  for (const e of ['ruido','calor','vibracao','quimico','biologico','eletricidade','radion','outro']) assert.ok(QUESITOS.ap[e] && QUESITOS.ap[e].length, e);
  for (const q of [...QUESITOS.ap_geral, ...QUESITOS.ins, ...QUESITOS.per, ...Object.values(QUESITOS.ap).flat()]) assert.match(q, /\?|\)$/, q);
});

test('Anexo 11, ficha rápida: CAS de todas as entradas, com dígito verificador, e códigos do Anexo IV válidos', async () => {
  const { createRequire } = await import('node:module'); const { A11_CAS, A11_IV } = createRequire(import.meta.url)('../dados/a11-ficha.js');
  const ok = c => { const d = c.replace(/-/g,''); let s = 0; for (let i = 0; i < d.length - 1; i++) s += Number(d[d.length - 2 - i]) * (i + 1); return s % 10 === Number(d[d.length - 1]); };
  assert.equal(Object.keys(A11_CAS).length, X.A11.length);
  for (const x of X.A11) { const c = A11_CAS[x.n]; assert.ok(c && /^\d{2,7}-\d\d-\d$/.test(c) && ok(c), x.n + ': ' + c); }
  for (const [c, v] of Object.entries(A11_IV)) { assert.ok(Object.values(A11_CAS).includes(c), c); assert.match(v[2], /^0[1-4]\.\d\d\.\d{3}$/); }
});

test('CNIS: leitura dos vínculos a partir do texto colado do extrato', async () => {
  const { createRequire } = await import('node:module'); const { cnisLer } = createRequire(import.meta.url)('../js/cnis.js');
  const txt = `INSS Instituto Nacional do Seguro Social
Extrato Previdenciário
Identificação do Filiado
NIT: 123.45678.90-1 CPF: 000.000.000-00 Nome: FULANO DE TAL
Relações Previdenciárias
Seq. NIT Código Emp. Origem do Vínculo Data Início Data Fim Tipo Filiado no Vínculo Últ. Remun. Indicadores
1 123.45678.90-1 12.345.678/0001-90 METALURGICA ALFA
LTDA 01/02/1991 31/12/1996 Empregado ou Agente Público 12/1996 IEAN
2 123.45678.90-1 98.765.432/0001-10 FUNDICAO BETA S/A 02/01/1997 Empregado ou Agente Público 06/2004
3 123.45678.90-1 12.345.00012/34 OBRA CONSTRUTORA GAMA 10/07/2004 15/03/2006 Empregado ou Agente Público 03/2006
Página 1 de 3`;
  const v = cnisLer(txt);
  assert.equal(v.length, 3);
  assert.deepEqual([v[0].empresa, v[0].ini, v[0].fim, v[0].iean], ['METALURGICA ALFA LTDA', '1991-02-01', '1996-12-31', true]);
  assert.deepEqual([v[1].empresa, v[1].ini, v[1].fim, v[1].estimado], ['FUNDICAO BETA S/A', '1997-01-02', '2004-06-30', true]);
  assert.deepEqual([v[2].doc, v[2].ini, v[2].fim], ['12.345.00012/34', '2004-07-10', '2006-03-15']);
  assert.equal(cnisLer('texto qualquer sem vínculos').length, 0);
});

test('vibração por equipamento: aren combinado = √(Σ a²·T / 8 h)', () => {
  const aren = (L) => Math.sqrt(L.reduce((s, [a, t]) => s + a * a * t, 0) / 8);
  assert.equal(Math.round(aren([[8, 1], [4, 2]]) * 100) / 100, 3.46);
  assert.equal(Math.round(aren([[5, 8]]) * 100) / 100, 5);
});

test('auditoria 5: golpes/min só até 1997; calor INSS pela medição mais favorável até 1997', () => {
  const v = X.periodo('vibracao', '1990-01-01', '2016-12-31', { gpm: 150 });
  assert.equal(v[0].perito.st, 'E'); assert.ok(v.slice(1).every(s => s.perito.st !== 'E'), v.map(s => s.perito.st).join());
  const c = X.periodo('calor', '1990-01-01', '1996-12-31', { tef: 27.5, ibutg: 29, fonte: 'artificial' });
  assert.equal(c[0].perito.st, 'N'); assert.equal(c[0].inss.st, 'E');
});

test('CNIS (auditoria 5): fim não vem de outro bloco; empregador com CPF; data inválida; última remuneração', async () => {
  const { createRequire } = await import('node:module'); const { cnisLer } = createRequire(import.meta.url)('../js/cnis.js');
  const v = cnisLer(`Seq. NIT Código Emp. Origem do Vínculo Data Início Data Fim
1 123.45678.90-1 12.345.678/0001-90 ALFA LTDA 01/02/1991 Empregado 03/1991
Remunerações
Competência Remuneração Competência Remuneração
02/1991 1.000,00 03/1991 1.100,00
2 123.45678.90-1 123.456.789-09 JOSE DA SILVA 01/04/1991 31/02/1992 Empregado doméstico
Data de emissão 01/12/2026`);
  assert.equal(v.length, 2);
  assert.equal(v[0].fim, '1991-03-31'); assert.ok(v[0].estimado);
  assert.ok(v[1].pf); assert.equal(v[1].fim, ''); assert.ok(v[1].invalida);
});

test('service worker: ARQUIVOS cobre todos os scripts, estilos e ícones das páginas', async () => {
  const fs = await import('node:fs');
  const ler = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const sw = ler('sw.js'), lista = new Set([...sw.matchAll(/'([^']+\.(?:js|css|html|png|jpg|webmanifest))'/g)].map(m => m[1]));
  const usados = new Set();
  for (const pg of ['index.html', 'casos-teste.html', 'termos.html', 'privacidade.html']) {
    const h = ler(pg); usados.add(pg);
    for (const m of h.matchAll(/(?:src|href)="([^"#?:]+\.(?:js|css|png|jpg|webmanifest))"/g)) usados.add(m[1]);
  }
  for (const m of ler('manifest.webmanifest').matchAll(/"src"\s*:\s*"([^"]+)"/g)) usados.add(m[1]);
  const faltam = [...usados].filter(u => !lista.has(u) && u !== 'sw.js');
  assert.deepEqual(faltam, []);
});

test('NR-15, anexos qualitativos: texto da norma e critérios de cada anexo', async () => {
  const { createRequire } = await import('node:module'); const { QUALI15 } = createRequire(import.meta.url)('../dados/nr15-quali.js');
  for (const n of ['5', '6', '7', '9', '10', '13-A']) { const q = QUALI15[n]; assert.ok(q && q.texto.length && q.fonte, n); for (const [i, t] of q.texto) assert.ok(i && t.length > 20, n + ' ' + i); }
  for (const n of ['6', '7', '9', '10']) assert.ok(QUALI15[n].criterios.length >= 2, n);
  assert.match(QUALI15['6'].texto.map(x => x[1]).join(' '), /insalubres de grau máximo/);
  assert.match(QUALI15['7'].texto.map(x => x[1]).join(' '), /luz negra/);
});

test('NR-15: check-lists de caracterização; sem art. 253 da CLT; 13-A só informativo', async () => {
  const { createRequire } = await import('node:module'); const { QUALI15 } = createRequire(import.meta.url)('../dados/nr15-quali.js');
  for (const n of ['6', '7', '9', '10', '13', '14']) { const q = QUALI15[n]; assert.ok(q.checklist && q.checklist.length && q.criterios.length, n); assert.ok(q.texto.some(([i]) => i === 'Quadro de graus'), n + ' quadro'); }
  assert.ok(!JSON.stringify(QUALI15).includes('253'), 'art. 253 da CLT não deve aparecer');
  assert.ok(QUALI15['13-A'].info && !QUALI15['13-A'].criterios);
  assert.match(JSON.stringify(QUALI15['9'].checklist), /ACGIH/);
});

test('NR-15: referência da ACGIH em todos os anexos qualitativos, como informação técnica', async () => {
  const { createRequire } = await import('node:module'); const { QUALI15 } = createRequire(import.meta.url)('../dados/nr15-quali.js');
  for (const n of ['5', '6', '7', '9', '10', '13', '13-A', '14']) assert.ok(QUALI15[n].acgih && QUALI15[n].acgih.length >= 2, n);
  const app = (await import('node:fs')).readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /Quem define a insalubridade é a NR-15/);
  assert.match(app, /não são critério legal/);
});

test('Sílica e asbesto: qualitativos como cancerígenos LINACH a partir de 2013/2014 (selo e padrão do simulador)', async () => {
  const M = await carregar();
  for (const id of ['silica', 'asbestos']) {
    const a = M.AGENTS.find(x => x.id === id);
    assert.equal(a.mx.join(''), 'QLXQ', id); assert.equal(a.mxp.join(''), 'QLQQQ', id);
    const r = M.avaliar({ empresa: 'T', funcao: 'T', ini: '2015-01-01', fim: '2015-12-31', agente: id, tempo: 25, epi: false, d: { cond: true } }, a);
    assert.equal(r.segs.map(s => s.perito.st + '/' + s.inss.st).join(' '), 'E/E', id);
  }
});

test('Selos por faixa da ficha (mxp): vibração, categoria, sílica e asbesto', async () => {
  const M = await carregar(); const ag = id => M.AGENTS.find(x => x.id === id);
  for (const a of M.AGENTS) if (a.mxp) assert.equal(a.mxp.length, a.periodos.length, a.id);
  assert.equal(ag('vibracao').mxp.join(''), 'QXXL');
  assert.equal(ag('categoria').mxp.join(''), 'PN');
  assert.equal(ag('calor').mx[0], 'X');
});

test('botão de sugestão: fichas e rodapé abrem o WhatsApp da GRAHL', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const idx = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(app, /Copiar link<\/button>'\+sugBtn\(key\); \}/);
  assert.match(app, /SUG_WA='5543988486888'/);
  assert.match(app, /https:\/\/wa\.me\/'\+SUG_WA/);
  assert.match(idx, /data-sug="" class="sugrod"/);
});

test('insalubridade: exemplo sinalizado, vocabulário trabalhista e dados salvos', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /function insExemplo\(\)\{ return !S\.ins\['_t'\+S\.a15\]; \}/);
  assert.match(app, /'EXEMPLO · '/);
  assert.match(app, /Caracteriza insalubridade em grau /);
  assert.match(app, /Caracteriza periculosidade pelos itens marcados/);
  assert.match(app, /localStorage\.setItem\('caracterizador:campo'/);
  assert.doesNotMatch(app, /Enquadra no grau /);
});

test('LINACH: padrão só para agentes do Grupo 1; parciais começam pela avaliação comum', () => {
  assert.equal(X.agente('fosforo').linach, false);
  assert.equal(X.modoQuim(X.agente('benzeno'), {}), 'linach');
  assert.equal(X.modoQuim(X.agente('cloro'), {}), 'quant');
  assert.equal(X.modoQuim(X.agente('cromo'), {}), 'qual');
  assert.equal(X.modoQuim(X.agente('niquel'), {}), 'qual');
  assert.equal(X.agente('niquel').linach, true);
  assert.equal(X.modoQuim(X.agente('cloro'), {modo:'linach'}), 'linach');
});

test('20 anos só até 05/03/1997 nas atividades dos decretos antigos', () => {
  const X = carregar();
  const ch = X.agente('chumbo');
  assert.ok(ch.t20 && /1\.2\.4/.test(ch.t20));
  assert.equal(X.tempoSeg({tempo:20}, ch, {ini:'1990-01-01'}), 20);
  assert.equal(X.tempoSeg({tempo:20}, ch, {ini:'1997-03-06'}), 25);
  assert.equal(X.tempoSeg({tempo:20}, X.agente('asbestos'), {ini:'2000-01-01'}), 20);
  const row = {empresa:'T', funcao:'T', ini:'1990-01-01', fim:'2000-12-31', agente:'chumbo', tempo:20, epi:false, d:{modo:'qual', cond:true}};
  const t = X.totais({sexo:'H', rows:[row]});
  const segs = X.avaliar(row, ch).segs.filter(s => s.perito.st === 'E');
  const esp = segs.reduce((n, s) => n + X.diasConv(s) * ((s.ini > '1997-03-05' ? 1.40 : 1.75) - 1), 0);
  assert.equal(t.perito.conv, Math.round(esp));
});

test('LINACH: trecho de 17/10/2013 a 07/10/2014 sinalizado como interpretação', () => {
  const X = carregar();
  const segs = X.periodo('benzeno', '2013-01-01', '2015-12-31', {modo:'linach', cond:true});
  const gap = segs.find(s => s.ini === '2013-10-17');
  assert.ok(gap && /só foi publicada em 08\/10\/2014/.test(gap.perito.txt));
  assert.ok(!/só foi publicada/.test(segs.find(s => s.ini === '2014-10-08').perito.txt));
  assert.equal(X.regraNaData(X.agente('benzeno'), '2014-01-01').filter(p => /07\/10\/2014/.test(p[0])).length, 1);
});

test('resumo trabalhista: regra 15.3, art. 193 §2º e aviso de fonte de consulta', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const ini = app.indexOf('function trabConclusao'), fim = app.indexOf('function trabSt');
  const GRAU = {máximo:40, médio:20, mínimo:10};
  const f = new Function('GRAU', app.slice(ini, fim) + '; return trabConclusao;')(GRAU);
  const L = f([
    {tipo:'ins', st:'E', grau:'médio', ref:'NR-15, Anexo 1'},
    {tipo:'ins', st:'E', grau:'máximo', ref:'NR-15, Anexo 13'},
    {tipo:'per', st:'E', ref:'NR-16, Anexo 2'}]);
  assert.match(L[0], /maior grau indicado nas consultas é o máximo \(40%\), em NR-15, Anexo 13\..*item 15\.3/);
  assert.match(L[2], /art\. 193, §2º/);
  assert.match(app, /Não redige laudo, não responde quesitos/);
  assert.match(app, /O Caracterizador não responde quesitos/);
});

test('saúde: todos os agentes químicos têm dados, sem ACGIH', async () => {
  const fs = await import('node:fs');
  const X = carregar();
  const src = fs.readFileSync(new URL('../dados/saude.js', import.meta.url), 'utf8');
  const { SAUDE } = (await import('node:vm')).runInNewContext(src + ';({SAUDE})');
  for (const a of X.AGENTS.filter(a => a.engine === 'quimico')) {
    const s = SAUDE[a.id]; assert.ok(s, a.id);
    assert.ok(s.vias && s.vigilancia.length && s.fontes.length, a.id);
    assert.ok(!s.doencas && !s.efeitos && !s.orgaos, a.id + ': sem doenças, efeitos nem órgãos');
  }
  assert.doesNotMatch(src, /ACGIH|a confirmar/i);
  const idx = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(idx, /dados\/saude\.js/);
});

test('ACGIH opcional nos anexos qualitativos (desligada por padrão)', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /const acgihOn = \(\) => !!S\.ins\._acgih;/);
  assert.match(app, /Incluir avaliação complementar pela ACGIH \(opcional: referência técnica, não é critério legal\)/);
  assert.match(app, /if\(!acgihOn\(\)\) return '<div class="qacgih off">'/);
});

test('praticidade: amostras do Anexo 11, técnica do PPP e desfazer limpeza', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /data-ins="am11"/);
  assert.match(app, /O item 6 do Anexo 11 pede no mínimo 10 amostragens/);
  assert.match(app, /sel\(i,'d\.tec','Técnica informada no PPP \(campo 15\.5\)/);
  assert.match(app, /acao:'Desfazer', fn:\(\)=>\{ S\.caso\.rows=bak;/);
});

test('saúde: benzeno com reticulócitos e postos no Anexo IV da NR-20', async () => {
  const fs = await import('node:fs');
  const s = fs.readFileSync(new URL('../dados/saude.js', import.meta.url), 'utf8');
  assert.match(s, /plaquetas e reticulócitos, no máximo a cada 6 meses/);
  assert.match(s, /Anexo IV da NR-20/);
  assert.match(s, /Portaria GM\/MS 5\.674\/2024/);
});

test('celular: barra de navegação inferior com "Mais"', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../css/estilo.css', import.meta.url), 'utf8');
  assert.match(app, /BNAV_PRI=\['inicio','aposentadoria','insalubridade','periculosidade'\]/);
  assert.match(app, /id="bnmais" aria-expanded="false"/);
  assert.match(css, /@media \(max-width:700px\)\{\s*\.bnav\{display:grid/);
});

test('saúde: xilenos em g/g (Portaria 567/2022)', async () => {
  const fs = await import('node:fs');
  const s = fs.readFileSync(new URL('../dados/saude.js', import.meta.url), 'utf8');
  assert.match(s, /ácido metilhipúrico na urina 1,5 g\/g creat\., FJ\)/);
  assert.doesNotMatch(s, /como publicado/);
});

test('primeiro uso: termos acima da barra do celular, versão de testes e sugerir correção em todas as telas', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../css/estilo.css', import.meta.url), 'utf8');
  assert.match(css, /body:has\(#termos\) \.bnav\{display:none\}/);
  assert.match(app, /<b>Versão de testes\.<\/b>/);
  assert.match(app, /if\(!m\.querySelector\('\.sugbtn'\)\)/);
  assert.match(app, /soma C\/T '\+\(r1\(D\*100\)>100\?'acima da unidade':'igual ou abaixo da unidade'\)/);
});

test('asbestos: 25 anos até 05/03/1997 e 20 anos depois (Anexo IV, 1.0.2)', () => {
  const X = carregar();
  const as = X.agente('asbestos');
  assert.ok(as.t25ate97);
  assert.equal(X.tempoSeg({tempo:20}, as, {ini:'1990-01-01'}), 25);
  assert.equal(X.tempoSeg({}, as, {ini:'1997-03-06'}), 20);
});

test('Anexo 11: separador de milhar e alerta de poucas amostras no resultado', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /amL=amTok\.map\(v=>num\(v,true\)\)/);
  assert.match(app, /txt\+=' Atenção: só '/);
});

test('termos e privacidade sem a caixa de minuta', async () => {
  const fs = await import('node:fs');
  for (const f of ['termos.html', 'privacidade.html']) {
    assert.doesNotMatch(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), /<p class="minuta">/);
  }
});

test('acabamentos: filtro de embargos, unidade no Anexo 11, tutorial com atalhos, resumo em cartões', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../css/estilo.css', import.meta.url), 'utf8');
  assert.match(app, /\['embargos','Embargos pendentes \('/);
  assert.match(app, /'LT '\+brn\(lt\)\+uS\+'\./);
  assert.match(app, /data-tutgo=/);
  assert.match(css, /\.trab table\.trabt td\[data-l\]::before/);
  assert.doesNotMatch(fs.readFileSync(new URL('../dados/normas-base.js', import.meta.url), 'utf8'), /Anexo 13 \(caracterização\) e 13-A \(prevenção\)/);
});

test('pendentes: pressão desde 1968 e 83.080 em vigor em 01/03/1979', async () => {
  const fs = await import('node:fs');
  const s = fs.readFileSync(new URL('../dados/saude.js', import.meta.url), 'utf8');
  const nb = fs.readFileSync(new URL('../dados/normas-base.js', import.meta.url), 'utf8');
  const at = fs.readFileSync(new URL('../dados/atualizacoes.js', import.meta.url), 'utf8');
  assert.doesNotMatch(s, /'[A-Z]\d{2}(\.\d)?'/);
  assert.match(at, /Dec\. 63\.230\/68, Quadro I, cód\. 1\.1\.6 \(desde 17\/09\/1968\)/);
  assert.match(nb, /\{d:'1979-03-01', t:'Decreto 83\.080\/79/);
});

test('saúde enxuta: sem doenças nem CID; remete à LDRT oficial e ao nexo médico', async () => {
  const fs = await import('node:fs');
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
  assert.match(app, /o Caracterizador não lista doenças nem códigos CID\. Diagnóstico e nexo causal são atribuição médica/);
  assert.doesNotMatch(app, /Doenças relacionadas<\/th>/);
});
