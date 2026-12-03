/* ===== Interface ===== */
/* versão do app: mude junto com VERSAO em sw.js a cada publicação (o teste confere) */
const APP_VERSAO = {n:83, data:'2026-12-02', hora:'21:51'}; /* hora de Brasília da publicação */
const versaoTxt = () => 'versão '+APP_VERSAO.n+' de '+APP_VERSAO.data.split('-').reverse().join('/')+(APP_VERSAO.hora?', '+APP_VERSAO.hora:'');
const $ = (s,el=document)=>el.querySelector(s);
const esc = s => String(s??'').replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ST = {E:'Enquadra', N:'Não enquadra', C:'Controverso', I:'Dados insuficientes'}; /* sempre "pelos dados informados" */
const MX = {Q:['Qualitativo','q'], L:['Limite (LT)','l'], X:['Misto','x'], N:['Não arrolado','n'], C:['Via judicial','c'], P:['Categoria','p']};
const agById = id => AGENTS.find(a=>a.id===id);
const brn = v => String(v).replace('.',',');
const fmtDias = d => { const t=amd(d); return t.a+' a '+t.m+' m '+t.d+' d'; };

const EXEMPLO = {nome:'Caso exemplo (fictício) — operador de produção', sexo:'H', rows:[
 {empresa:'Metalúrgica Alfa Ltda.', funcao:'Auxiliar de produção', ini:'1991-02-01', fim:'1996-12-31', agente:'ruido', tempo:25, epi:false, d:{lavg:88, te:480}},
 {empresa:'Metalúrgica Alfa Ltda.', funcao:'Operador de prensa', ini:'1997-01-01', fim:'2003-12-31', agente:'ruido', tempo:25, epi:true, d:{lavg:89, te:480}},
 {empresa:'Metalúrgica Alfa Ltda.', funcao:'Operador de prensa', ini:'2004-01-01', fim:'2011-06-30', agente:'ruido', tempo:25, epi:true, d:{lavg:86.5, te:528, ne3:84}},
 {empresa:'Fundição Beta S.A.', funcao:'Forneiro', ini:'2011-07-01', fim:'2020-03-31', agente:'calor', tempo:25, epi:false, d:{ibutg:28.9, ativ:'moderada', regime:'cont', m:300, fonte:'artificial'}},
 {empresa:'Ambiental Coleta Ltda.', funcao:'Coletor de resíduos', ini:'2020-04-01', fim:'2025-12-31', agente:'biologico', tempo:25, epi:false, d:{alinea:'g'}}
]};

const plural=(n,um,varios)=>Number(n).toLocaleString('pt-BR')+' '+(n===1?um:varios);
let S = {gq:'', agq:'', tq:'', tab:'inicio', caso:JSON.parse(JSON.stringify(EXEMPLO)), ag:'ruido', a15:1, a16:'a2', tf:'todos', lib:'d3048_IV', q:'', ins:{}, per:{}};
try{ const c=JSON.parse(localStorage.getItem('caracterizador:campo')||'null'); if(c&&typeof c==='object'){ if(c.ins&&typeof c.ins==='object') S.ins=c.ins; if(c.per&&typeof c.per==='object') S.per=c.per; } }catch(e){}
/* ===== Casos salvos (vários) — ficam só neste navegador ===== */
const STORE='caracterizador:v2', STORE_PERFIL='caracterizador:perfil';
const decodificar=x=>{ try{ return decodeURIComponent(x); }catch(e){ return x; } };
/* links externos só para sites oficiais em https (governo, justiça, legislativo) */
const safeUrl=u=>{ try{ const x=new URL(u); return x.protocol==='https:'&&/(^|\.)(gov\.br|jus\.br|leg\.br|mte\.gov\.br)$/.test(x.hostname)?x.href:''; }catch(e){ return ''; } };
let DB={ativo:null, casos:Object.create(null)};
/* ids e dados vindos do navegador ou de arquivos importados são validados: um arquivo forjado não pode poluir objetos nem travar a tela */
const idOk=s=>typeof s==='string'&&/^[a-z0-9]{4,40}$/i.test(s);
const txtOk=(v,n=300)=>typeof v==='string'?v.slice(0,n):(typeof v==='number'?String(v):'');
const dataOk=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)?v:'';
function dOk(d){ const o={}; if(!d||typeof d!=='object'||Array.isArray(d)) return o; for(const [k,v] of Object.entries(d)){ if(!/^[a-z][a-z0-9]{0,15}$/i.test(k)) continue; if(k==='nps'&&v&&typeof v==='object'){ const n={}; Object.entries(v).slice(0,50).forEach(([j,r])=>{ if(/^\d+$/.test(j)&&Array.isArray(r)) n[j]=r.slice(0,2).map(x=>txtOk(x,20)); }); o.nps=n; } else if(typeof v==='boolean') o[k]=v; else if(typeof v==='string'||typeof v==='number') o[k]=txtOk(v,60); } return o; }
const novoId=()=>'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const agora=()=>new Date().toISOString();
function limpaCaso(c){ c=(c&&typeof c==='object'&&!Array.isArray(c))?c:{}; c.nome=txtOk(c.nome,200)||'Caso sem nome'; c.sexo=c.sexo==='M'?'M':'H'; c.rows=(Array.isArray(c.rows)?c.rows:[]).filter(r=>r&&typeof r==='object'&&AGENTS.some(a=>a.id===r.agente)).slice(0,200).map(r=>{ const ag=AGENTS.find(a=>a.id===r.agente); return {empresa:txtOk(r.empresa), funcao:txtOk(r.funcao), ini:dataOk(r.ini), fim:dataOk(r.fim), agente:r.agente, tempo:[15,20,25].includes(+r.tempo)?+r.tempo:ag.tempo, epi:r.epi===true, d:dOk(r.d)}; }); if(typeof c.alterado!=='string') delete c.alterado; Object.keys(c).forEach(k=>{ if(/^\d+$/.test(k)) delete c[k]; }); /* chaves numéricas gravadas por engano pela tabela de NPS (versões anteriores) */ return c; }
try{
  const raw=localStorage.getItem(STORE);
  if(raw){ const o=JSON.parse(raw); if(o&&o.casos&&typeof o.casos==='object'){ const cs=Object.create(null); Object.keys(o.casos).forEach(k=>{ if(idOk(k)&&Object.prototype.hasOwnProperty.call(o.casos,k)) cs[k]=o.casos[k]; }); DB={ativo:idOk(o.ativo)?o.ativo:null, casos:cs}; } }
  else { const v1=localStorage.getItem('caracterizador:v1'); /* migração do formato antigo (um caso só) */
    if(v1){ const o=JSON.parse(v1); if(o&&o.caso&&Array.isArray(o.caso.rows)){ const id=novoId(); DB={ativo:id,casos:Object.assign(Object.create(null),{[id]:Object.assign(o.caso,{id,alterado:agora()})})}; } } }
}catch(e){}
Object.keys(DB.casos).forEach(id=>{ DB.casos[id]=limpaCaso(DB.casos[id]); DB.casos[id].id=id; });
function casosOrdenados(){ return Object.values(DB.casos).sort((x,y)=>String(y.alterado||'').localeCompare(String(x.alterado||''))); }
if(!DB.ativo||!DB.casos[DB.ativo]){ const l=casosOrdenados(); if(l.length) DB.ativo=l[0].id; else { const id=novoId(); DB.casos[id]=Object.assign(JSON.parse(JSON.stringify(EXEMPLO)),{id,alterado:agora()}); DB.ativo=id; } }
S.caso=DB.casos[DB.ativo];
function persist(){ try{ localStorage.setItem(STORE, JSON.stringify(DB)); return true; }catch(e){ avisar('Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). Exporte seus casos para não perdê-los.'); return false; } }
function save(){ S.caso.alterado=agora(); DB.casos[DB.ativo]=S.caso; persist(); }

const TABS = [['inicio','Início'],['funcao','Por função'],['aposentadoria','Aposentadoria especial'],['insalubridade','Insalubridade'],['periculosidade','Periculosidade'],['teses','Teses'],['biblioteca','Biblioteca'],['perfil','Perfil e dados']];
const AP_SUB = [['agentes','Consulta por agente','Critério, campo, metodologia, simulação e PPP'],['data','Regra na data','Linha do tempo e o que valia numa data'],['comparar','Comparar agentes','Dois ou três agentes lado a lado'],['caso','Simulação de enquadramento','Períodos de trabalho testados contra as regras'],['resultado','Resultado da simulação','Tempo especial simulado, linha do tempo e divergências']];

function chip(st, short){ return '<span class="chip st-'+st+'">'+(short?st==='E'?'Enquadra':st==='N'?'Não':st==='C'?'Controverso':'Dados insuficientes':ST[st])+'</span>'; }


/* ---------- INÍCIO (apresentação) ---------- */
function renderInicio(){
  const n = {ag:AGENTS.length, a11:A11.length, a13:A13FULL.filter(x=>x.g!=='nota').length, nr16:NR16.length, teses:Object.keys(TESES).length};
  const area=(cls,eb,tit,txt,links)=>'<article class="acard '+cls+'"><p class="eyebrow">'+eb+'</p><h3>'+tit+'</h3><p>'+txt+'</p><div class="alinks">'+links.map(([h,t],k)=>'<a class="'+(k?'sec':'pri')+'" href="#'+h+'">'+t+(k?'':' →')+'</a>').join('')+'</div></article>';
  return '<section class="hero"><div class="hero-in"><img class="hero-logo" alt="Grahl Consultoria e Treinamentos" src="'+BRAND.logo+'"><div class="hero-txt"><p class="eyebrow">Apoio técnico à caracterização · perícia e assistência técnica</p><h2>Consulte os critérios de insalubridade, periculosidade e aposentadoria especial</h2><p>Do dado de campo ao resultado: calculadoras e critérios dos anexos da <b>NR-15</b>, atividades e áreas de risco da <b>NR-16</b> e enquadramento de cada período do <b>PPP</b>, com a regra de cada época e as fontes para conferir. As teses dos tribunais entram como apoio.</p><div class="hero-btns"><a class="btn" href="#insalubridade">Caracterizar insalubridade</a><a class="btn" href="#periculosidade">Caracterizar periculosidade</a><a class="btn" href="#aposentadoria/caso">Enquadrar períodos do PPP</a><button class="btn ghost" data-focusg="1">Pesquisar agente, substância ou atividade</button></div></div></div>'+
   '<dl class="hero-num"><div><dt>'+n.ag+'</dt><dd>agentes com ficha e simulador</dd></div><div><dt>'+n.a11+'</dt><dd>substâncias do Anexo 11, com sinônimos</dd></div><div><dt>'+n.a13+'</dt><dd>atividades do Anexo 13</dd></div><div><dt>'+n.nr16+'</dt><dd>anexos da NR-16 estruturados</dd></div><div><dt>'+n.teses+'</dt><dd>teses, súmulas e OJs</dd></div></dl></section>'+
   '<section class="isec"><div class="ihead"><h2 class="ih">Escolha a área</h2><p class="ilead">Cada área segue a sua própria legislação. A NR-15 só entra no previdenciário quando a norma do período remete a ela.</p></div>'+
   '<div class="acards">'+area('a-ins','Trabalhista · NR-15','Insalubridade','Limites e graus dos anexos da NR-15, calculadoras de ruído, calor e vibração, Quadro 1 do Anexo 11 e as listas integrais dos Anexos 13 e 14.',[['insalubridade','Caracterizar pela NR-15'],['ir/a15:1','Calcular ruído'],['ir/a15:3','Calcular calor']])+
   area('a-per','Trabalhista · NR-16','Periculosidade','Todos os anexos com itens, quadros e áreas de risco, hipóteses de exclusão e frequência da exposição (Súmula 364).',[['periculosidade','Caracterizar pela NR-16']])+
   area('a-prev','Previdenciário · Decreto 3.048/99, Anexo IV','Aposentadoria especial','Ficha de cada agente nocivo: critério por período, textos legais, quesitos e simulação de enquadramento. No ruído, roteiro em cinco passos, do levantamento em campo ao PPP.',[['aposentadoria/caso','Enquadrar períodos do PPP'],['aposentadoria/agentes','Consultar um agente']])+'</div></section>'+favoritosInicio()+recentesInicio()+novidadesHtml()+
   '<section class="forwho"><h2 class="ih">Para quem</h2><div class="fw-grid"><div><b>Atuação</b><ul class="chips"><li>Perícia judicial</li><li>Assistência técnica</li><li>Advocacia previdenciária e trabalhista</li><li>Gestão de SST</li></ul></div><div><b>Profissão</b><ul class="chips"><li>Engenharia de segurança do trabalho</li><li>Medicina do trabalho</li><li>Técnico de segurança do trabalho</li><li>Enfermagem do trabalho</li><li>Advocacia</li></ul></div></div></section>'+
   '<section class="isec"><h2 class="ih">Como usar</h2><ol class="steps"><li><b>Pesquise</b><span>Digite no campo do topo um agente, substância, atividade ou tese, inclusive por sinônimo (toluol, amianto, H2S).</span></li><li><b>Escolha a área</b><span>Aposentadoria especial, insalubridade ou periculosidade: cada uma com a sua legislação e os seus critérios por período.</span></li><li><b>Siga os passos</b><span>Critério, levantamento em campo, metodologia e simulação com os seus dados, com a nota do especialista ao lado do critério do INSS.</span></li><li><b>Imprima</b><span>Imprima a ficha, a consulta ou a simulação com a sua identificação, em papel ou PDF.</span></li></ol></section>'+
   '<div class="grid2"><section class="isec panel"><h2 class="ih">Base normativa</h2><ul class="blist"><li>Lei 8.213/91 e Decreto 3.048/99 (Anexo IV), com Decretos 53.831/64, 83.080/79, 2.172/97, 4.882/03, 8.123/13 e 10.410/20</li><li>IN PRES/INSS 128/2022 e alterações posteriores, até a IN 216/2026</li><li>Manual de Aposentadoria Especial do INSS (2018)</li><li>NR-15 e NR-16 atualizadas, com a Portaria MTE 2.021/2025</li><li>NHO da Fundacentro (01, 06, 09, 10 e demais) e ISO 2631/5349</li><li>LINACH (Portaria Interministerial 9/2014)</li><li>Teses do STF, STJ, TNU e súmulas e OJs do TST</li></ul><p class="fine">Datas de conferência de cada fonte na tabela abaixo. Confira sempre a redação oficial antes de citar.</p></section>'+
   '<section class="isec panel about"><h2 class="ih">Sobre a Grahl</h2><img class="about-logo" alt="" src="'+BRAND.logo+'"><p><b>Grahl Consultoria e Treinamentos</b> é conduzida por <b>Rogério Grahl</b>, Engenheiro Químico e Engenheiro de Segurança do Trabalho, com mais de 30 anos na indústria química e 19 anos em segurança do trabalho. Desde 2015 dedica-se à consultoria técnica, às perícias judiciais e à assistência técnica, e é professor de pós-graduação na disciplina Elaboração de Laudos Técnicos.</p><ul class="blist"><li><b>Perícia judicial:</b> insalubridade (NR-15), periculosidade (NR-16) e acidentes de trabalho; aposentadoria especial e ações regressivas; perícias em processos químicos</li><li><b>Assistência técnica:</b> análise preventiva do posto de trabalho, elaboração de quesitos e impugnação técnica de laudos</li><li><b>Auditoria de conformidade:</b> PGR, LIP e LTCAT confrontados com as condições reais de operação</li><li><b>Consultoria industrial:</b> injeção de poliuretano rígido (processo descontínuo) e responsabilidade técnica no setor químico</li><li><b>Docência e treinamento:</b> perícia judicial, laudos de insalubridade, periculosidade e aposentadoria especial</li></ul><p class="small">Engenharia de Segurança do Trabalho (UEL, 2007) · MBA em Gestão Empresarial (FGV, 2003) · Engenharia Química (FURB, 1995)</p><p class="small">CREA-SC 1039223-9 · CRQ 09302007 · Londrina, PR</p><div class="contacts"><a href="https://grahlconsultoria.com.br/" target="_blank" rel="noopener">grahlconsultoria.com.br</a><span>WhatsApp (43) 99884-6888</span><span>Instagram @rogerio_grahl</span></div></section></div>'+
   fontesHtml()+
   '';
}

/* ---------- PAINEL ---------- */

/* ---------- APOSENTADORIA ESPECIAL: subabas ---------- */
function renderAposentadoria(){
  const sub=S.ap||'agentes', t=totais(S.caso);
  const badge={agentes:AGENTS.length+' agentes', data:S.dt?brData(S.dt):'consulta', comparar:(S.cmpAg||CMP_PADRAO).filter(Boolean).length+' agentes', caso:plural(S.caso.rows.length,'período','períodos'), resultado:fmtDias(t.perito.dias)};
  const nav='<nav class="subnav" aria-label="Aposentadoria especial">'+AP_SUB.map(([k,tit,desc],i)=>'<a href="#aposentadoria/'+k+'" class="'+(k===sub?'on':'')+'" aria-current="'+(k===sub?'page':'false')+'"><span class="sn-n">'+(i+1)+'</span><span class="sn-t"><b>'+tit+'</b><small>'+desc+'</small></span><span class="sn-b">'+esc(badge[k])+'</span></a>').join('')+'</nav>';
  const head='<section class="aphead"><div><p class="eyebrow">Previdenciário · Lei 8.213/91, arts. 57 e 58 · Decreto 3.048/99, Anexo IV</p><h2>Aposentadoria especial</h2></div>'+nav+'</section>';
  const body = sub==='caso'?renderCaso(): sub==='resultado'?renderPainel(): sub==='data'?renderRegraData(): sub==='comparar'?renderComparar(): renderAgentes();
  return head+body;
}
function renderPainel(){
  const t=totais(S.caso), dif=t.perito.dias-t.inss.dias;
  const card=(lab,val,sub,cls='')=>'<div class="stat '+cls+'"><span class="lab">'+lab+'</span><span class="val">'+val+'</span><span class="sub">'+sub+'</span></div>';
  let h='<section class="intro"><div><p class="eyebrow">Simulação carregada</p><h2>'+esc(S.caso.nome||'Caso sem nome')+'</h2><p class="muted">'+plural(S.caso.rows.length,'período','períodos')+' · '+(S.caso.sexo==='M'?'mulher':'homem')+' · edite em <a href="#aposentadoria/caso">Simulação de enquadramento</a></p></div></section>';
  h+='<div class="stats">'+
    card('Tempo especial · nota do especialista', fmtDias(t.perito.dias), t.perito.dias.toLocaleString('pt-BR')+' dias', 'acc')+
    card('Tempo especial · INSS (IN 128/2022)', fmtDias(t.inss.dias), t.inss.dias.toLocaleString('pt-BR')+' dias')+
    card('Diferença entre os critérios', fmtDias(Math.abs(dif)), (dif>=0?'maior pela nota do especialista':'maior pelo critério do INSS')+' · '+plural(t.diverg,'trecho divergente','trechos divergentes'))+
    card('Acréscimo por conversão até 13/11/2019', fmtDias(t.perito.conv), 'especialista · INSS: '+fmtDias(t.inss.conv))+
  '</div>';
  const sit=situacaoTempo(t), pend=[]; S.caso.rows.forEach((row,i)=>{ const ag=agById(row.agente); if(!ag) return; const r=avaliar(row,ag); if(r.erro&&!r.segs.length) pend.push([i,r.erro]); else r.segs.forEach(sg=>{ if(sg.perito.st==='I'||sg.inss.st==='I') pend.push([i,fmtBR(sg.ini)+' a '+fmtBR(sg.fim)+': '+(sg.perito.st==='I'?sg.perito.txt:sg.inss.txt)]); }); });
  if(sit) h+='<section class="panel"><div class="ph"><h3>Tempo exigido</h3></div>'+(sit.misto?'<p class="small">Os períodos têm tempos exigidos diferentes ('+sit.tempos.join(', ')+' anos); para comparar com o tempo exigido, converta-os pela tabela do art. 66 do Decreto 3.048/99, considerando a atividade preponderante (ex.: de 20 para 25 anos, × 1,25; de 25 para 20, × 0,80; de 15 para 25, × 1,67). A conversão é feita pelo profissional.</p>':'<p><b>'+sit.T+' anos</b> · nota do especialista: <b>'+sit.perito+'</b> · INSS: <b>'+sit.inss+'</b>.</p>')+(t.perito.sobrep||t.inss.sobrep?'<p class="small">'+fmtDias(Math.max(t.perito.sobrep,t.inss.sobrep))+' em períodos sobrepostos foram contados uma vez.</p>':'')+'<p class="fine">Compara só o tempo especial simulado; não considera carência, idade mínima, pontos nem regras de transição.</p>'+
    (pend.length?'<h4>Trechos sem dados suficientes ('+pend.length+')</h4><ul class="sm-list">'+pend.slice(0,12).map(([i,tx])=>'<li><a href="#aposentadoria/caso" data-irper="'+i+'">Período '+String(i+1).padStart(2,'0')+'</a> · '+esc(tx)+'</li>').join('')+'</ul>':'')+'</section>';
  h+='<section class="panel"><div class="ph"><h3>Linha do tempo do caso</h3><div class="legend">'+['E','N','C','I'].map(s=>'<span><i class="sw st-'+s+'"></i>'+ST[s]+'</span>').join('')+'</div></div><div class="scrollx">'+timelineSVG()+'</div></section>';
  h+='<div class="grid2"><section class="panel"><div class="ph"><h3>Mapa de enquadramento</h3><p class="muted small">Como cada agente é caracterizado em cada fase da legislação. Toque no agente para abrir a ficha.</p></div><div class="scrollx">'+matriz()+'</div></section>';
  h+='<section class="panel"><div class="ph"><h3>Marcos legais</h3></div><ol class="marcos">'+MARCOS.map(m=>'<li><time>'+fmtBR(m.d)+'</time><div><b>'+esc(m.t)+'</b><span>'+esc(m.s)+'</span></div></li>').join('')+'</ol></section></div>';
  return h;
}
let TL_INFO=[];
function mostrarTl(el){ const box=document.getElementById('tlinfo'); if(!box) return; document.querySelectorAll('rect.seg.sel').forEach(r=>r.classList.remove('sel')); el.classList.add('sel'); box.textContent=TL_INFO[+el.dataset.tlinfo]||''; }
document.addEventListener('click', ev=>{ const r=ev.target.closest&&ev.target.closest('[data-tlinfo]'); if(r) mostrarTl(r); });
document.addEventListener('keydown', ev=>{ if((ev.key==='Enter'||ev.key===' ')&&ev.target.dataset&&ev.target.dataset.tlinfo!==undefined){ ev.preventDefault(); mostrarTl(ev.target); } });
document.addEventListener('focusin', ev=>{ if(ev.target.dataset&&ev.target.dataset.tlinfo!==undefined) mostrarTl(ev.target); });
function timelineSVG(){
  const segs=[]; for(const row of S.caso.rows){ const ag=agById(row.agente); if(!ag) continue; const r=avaliar(row,ag); r.segs.forEach(s=>segs.push({...s, ag:ag.nome, row})); }
  if(!segs.length) return '<p class="muted pad">Nenhum período ainda. Inclua períodos em <a href="#aposentadoria/caso">Simulação de enquadramento</a>.</p>';
  const y0=+segs.reduce((m,s)=>s.ini<m?s.ini:m,'9999').slice(0,4), y1=+segs.reduce((m,s)=>s.fim>m?s.fim:m,'0000').slice(0,4)+1;
  const W=1000, L=92, Rr=16, x=d=>{ const ms=toMs(d), a=Date.UTC(y0,0,1), b=Date.UTC(y1,0,1); return L+(ms-a)/(b-a)*(W-L-Rr); };
  const H=190, lanes=[['perito','Especialista',64],['inss','INSS',112]];
  let g='<svg class="tl" viewBox="0 0 '+W+' '+H+'" role="group" aria-label="Linha do tempo dos períodos analisados">';
  const step=(y1-y0)>24?5:(y1-y0)>12?2:1;
  for(let y=y0;y<=y1;y++){ const xx=x(y+'-01-01'); if((y-y0)%step===0){ g+='<line class="grid" x1="'+xx+'" x2="'+xx+'" y1="44" y2="140"/><text class="tick" x="'+xx+'" y="160" text-anchor="middle">'+y+'</text>'; } }
  const mk=[['1997-03-05','05/03/1997'],['2003-11-18','18/11/2003'],['2019-11-13','EC 103']];
  mk.forEach(([d,l],k)=>{ const xx=x(d); if(xx<L||xx>W-Rr) return; g+='<line class="marco" x1="'+xx+'" x2="'+xx+'" y1="30" y2="140"/><text class="mlab" x="'+xx+'" y="'+(22)+'" text-anchor="middle">'+l+'</text>'; });
  TL_INFO=[];
  lanes.forEach(([k,lab,yy])=>{ g+='<text class="lane" x="0" y="'+(yy+15)+'">'+lab+'</text>';
    segs.forEach(s=>{ const a=x(s.ini), b=x(addDays(s.fim,1)), txt=lab+' · '+s.ag+' · '+fmtBR(s.ini)+' a '+fmtBR(s.fim)+' · '+ST[s[k].st]+' — '+s[k].txt; TL_INFO.push(txt); g+='<rect class="seg st-'+s[k].st+'" x="'+a.toFixed(1)+'" y="'+yy+'" width="'+Math.max(1.5,b-a-1).toFixed(1)+'" height="24" rx="3" tabindex="0" role="button" data-tlinfo="'+(TL_INFO.length-1)+'" aria-label="'+esc(txt)+'"><title>'+esc(txt)+'</title></rect>'; }); });
  g+='</svg>';
  return g+'</div><div id="tlinfo" class="tlinfo" aria-live="polite">Toque ou clique num trecho para ver o fundamento.</div><div>';
}
function mxCell(a,m){ if(m!=='X'||!MXX[a.id]) return '<span class="mxc mx-'+MX[m][1]+'">'+MX[m][0]+'</span>'; const k=Object.keys(MXX).filter(id=>agById(id)).indexOf(a.id)+1; return '<span class="mxc mx-x" title="'+esc(MXX[a.id].nota)+'">'+esc(MXX[a.id].rot)+' <sup>'+k+'</sup></span>'; }
function matriz(){
  const cols=['até 05/03/1997','06/03/1997 a 18/11/2003','19/11/2003 a 13/11/2019','após 13/11/2019'];
  let h='<table class="mx"><thead><tr><th>Agente</th>'+cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>';
  for(const g of GRUPOS){ h+='<tr class="grp"><td colspan="5"><span class="grpl">'+g+'</span></td></tr>';
    AGENTS.filter(a=>a.grupo===g).forEach(a=>{ h+='<tr><td><a href="#aposentadoria/agentes" data-ag="'+a.id+'">'+esc(a.nome)+'</a></td>'+a.mx.map(m=>'<td>'+mxCell(a,m)+'</td>').join('')+'</tr>'; }); }
  const notas=Object.keys(MXX).filter(id=>agById(id)).map((id,k)=>'<li id="mxn-'+id+'"><b>'+(k+1)+'</b> '+esc(MXX[id].nota)+'</li>').join('');
  return h+'</tbody></table><div class="mxleg"><p><b>Como ler:</b> <span class="mxc mx-q">Qualitativo</span> basta a exposição na atividade descrita · <span class="mxc mx-l">Limite (LT)</span> exige medição acima do limite de tolerância · <span class="mxc mx-x">Atividade ou LT</span> o critério depende da norma ou do composto (ver nota numerada) · <span class="mxc mx-c">Via judicial</span> fora do Anexo IV, só com prova técnica em juízo · <span class="mxc mx-n">Não arrolado</span> sem enquadramento · <span class="mxc mx-p">Categoria</span> pela profissão, até 28/04/1995.</p><ol class="mxnotas">'+notas+'</ol></div>';
}

/* ---------- APOSENTADORIA (caso) ---------- */
function agentSelect(v){
  return GRUPOS.map(g=>'<optgroup label="'+g+'">'+AGENTS.filter(a=>a.grupo===g).map(a=>'<option value="'+a.id+'"'+(a.id===v?' selected':'')+'>'+esc(a.nome)+'</option>').join('')+'</optgroup>').join('');
}
function fld(i,f,lab,val,type='number',extra=''){ const id='r'+i+'-'+f.replace('.','-'); return '<label class="f" for="'+id+'"><span>'+lab+'</span><input id="'+id+'" type="'+(type==='number'?'text" inputmode="decimal':type)+'" data-r="'+i+'" data-f="'+f+'" value="'+esc(val??'')+'" '+extra+'></label>'; }
function sel(i,f,lab,val,opts){ const id='r'+i+'-'+f.replace('.','-'); return '<label class="f" for="'+id+'"><span>'+lab+'</span><select id="'+id+'" data-r="'+i+'" data-f="'+f+'">'+opts.map(([k,t])=>'<option value="'+k+'"'+(String(val??'')===String(k)?' selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>'; }
function cb(i,f,lab,val){ const id='r'+i+'-'+f.replace('.','-'); return '<label class="cb" for="'+id+'"><input id="'+id+'" type="checkbox" data-r="'+i+'" data-f="'+f+'"'+(val?' checked':'')+'><span>'+lab+'</span></label>'; }
/* T5: termos técnicos explicados em linguagem simples, embaixo dos campos */
const DICAS={
  te:'<b>Te</b>: duração da jornada em minutos (8 h = 480).',
  lavg:'<b>Lavg (q = 5)</b>: nível médio de ruído do laudo ou PPP, pelo critério da NR-15 (a dose dobra a cada 5 dB).',
  ne3:'<b>NE (q = 3)</b>: nível de exposição pela NHO-01 (a dose dobra a cada 3 dB), exigido pelo INSS a partir de 01/01/2004 (facultativo de 19/11 a 31/12/2003).',
  dose:'<b>Dose</b>: percentual lido no dosímetro; 100% equivale ao limite da jornada.',
  nps:'<b>NPS</b>: nível de pressão sonora lido no medidor, em dB(A), com o tempo de exposição a cada nível.',
  nrr:'<b>NRRsf</b>: atenuação do protetor auditivo, em dB, informada no CA.',
  ibutg:'<b>IBUTG</b>: índice de calor do Anexo 3 da NR-15, em °C. Para períodos até 05/03/1997 o decreto fala em temperatura efetiva (TE).',
  m:'<b>M</b>: taxa metabólica da atividade. No Anexo 3 original (Quadro 2), em kcal/h; no Anexo 3 vigente desde 11/12/2019, em W (1 W ≈ 0,86 kcal/h).',
  aren:'<b>aren</b>: aceleração resultante de exposição normalizada para 8 h, em m/s².',
  vdv:'<b>VDVR</b>: valor da dose de vibração resultante, em m/s¹·⁷⁵ (só para corpo inteiro).',
  conc:'<b>Concentração</b> e <b>LT</b>: na mesma unidade do laudo (ppm ou mg/m³).'
};
DICAS.tef='<b>TE</b> (temperatura efetiva): índice do Decreto 53.831/64 (código 1.1.1) para períodos até 05/03/1997. Combina temperatura do ar, umidade e velocidade do ar; não é o IBUTG nem a temperatura de bulbo seco. Use a calculadora abaixo se tiver as leituras.';
/* calculadora de TE e de IBUTG a partir das leituras (dentro dos campos de calor) */
function calcCalorRes(d){
  const r=temperaturaEfetiva(d.ltbs, d.ltbu, d.lv, d.ltg), ib=ibutgDe(d.ltbn, d.ltg, d.ltbs, !!d.lsolar);
  const rTbn=(num(d.ltbu)===null&&num(d.ltbn)!==null)?temperaturaEfetiva(d.ltbs, d.ltbn, d.lv, d.ltg):null;
  const f=v=>v==null?'—':(Math.round(v*10)/10).toFixed(1).replace('.',',');
  let h='';
  if(r) h+='<p><b>TE '+f(r.te)+' °C</b>'+(r.tec!=null?' · TE corrigida pelo globo (TEC) '+f(r.tec)+' °C':'')+' · UR '+Math.round(r.ur)+'%</p>'+
    (r.ur<=0.5?'<p class="note warn">Umidade calculada próxima de 0%: confira o bulbo úmido (tbu), que parece baixo demais para o bulbo seco informado.</p>':'')+
    (Math.abs(r.te-28)<=0.6?'<p class="note warn">TE perto de 28 °C: a fórmula se afasta até cerca de 0,5 °C do nomograma (mais perto da saturação). Confira o valor na carta de temperatura efetiva antes de concluir.</p>':'')+
    (r.tec!=null&&r.tec-r.te>=1?'<p class="note warn">O globo está bem acima do bulbo seco: há calor radiante relevante, e a TE corrigida (TEC '+f(r.tec)+' °C) representa melhor a exposição do que a TE.</p>':'');
  else if(rTbn) h+='<p><b>TE aproximada '+f(rTbn.te)+' °C</b>'+(rTbn.tec!=null?' · TEC '+f(rTbn.tec)+' °C':'')+'</p><p class="note warn">Calculada com o bulbo úmido natural (tbn) do IBUTG no lugar do bulbo úmido do psicrômetro: o tbn costuma ser mais alto, o que eleva a TE. Use como aproximação e informe isso no laudo.</p>';
  if(ib!=null) h+='<p><b>IBUTG '+f(ib)+' °C</b> '+(d.lsolar?'(com carga solar: 0,7 tbn + 0,1 tbs + 0,2 tg)':'(sem carga solar: 0,7 tbn + 0,3 tg)')+'</p>';
  const te=r?r.te:(rTbn?rTbn.te:null);
  if(te!=null||ib!=null) h+='<div class="btns">'+(te!=null?'<button type="button" class="ghost sm" data-usarcalor="tef" data-v="'+(Math.round(te*10)/10)+'">Usar TE '+f(te)+' °C</button>':'')+(r&&r.tec!=null&&r.tec-r.te>=1?'<button type="button" class="ghost sm" data-usarcalor="tef" data-v="'+(Math.round(r.tec*10)/10)+'">Usar TEC '+f(r.tec)+' °C</button>':'')+(ib!=null?'<button type="button" class="ghost sm" data-usarcalor="ibutg" data-v="'+(Math.round(ib*10)/10)+'">Usar IBUTG '+f(ib)+' °C</button>':'')+'</div>';
  return h||'<p class="small muted">Preencha tbs e tbu (psicrômetro) para a TE; tbn e tg (e tbs, com carga solar) para o IBUTG.</p>';
}
function calcCalorHtml(i,d){ const o=Object.keys(d).some(k=>/^l(tbs|tbu|tbn|tg|v)$/.test(k)&&d[k]!=='');
  return '<details class="calccalor wide2"'+(o?' open':'')+'><summary>Calcular TE ou IBUTG a partir das leituras (tbs, tbu, tbn, tg, velocidade do ar)</summary><div class="fields">'+
   fld(i,'d.ltbs','Bulbo seco tbs (°C)',d.ltbs,'number','step="0.1"')+fld(i,'d.ltbu','Bulbo úmido do psicrômetro tbu (°C)',d.ltbu,'number','step="0.1"')+fld(i,'d.lv','Velocidade do ar (m/s)',d.lv,'number','step="0.1"')+
   fld(i,'d.ltg','Globo tg (°C)',d.ltg,'number','step="0.1"')+fld(i,'d.ltbn','Bulbo úmido natural tbn (°C)',d.ltbn,'number','step="0.1"')+cb(i,'d.lsolar','Ambiente externo com carga solar',d.lsolar)+
   '</div><div class="calcres" id="calcalor-'+i+'" aria-live="polite">'+calcCalorRes(d)+'</div>'+
   '<p class="fine">TE pela aproximação analítica do nomograma de Houghten e Yaglou (escala normal; Missenard modificada), com umidade pelo psicrômetro aspirado. Diferença típica de até 1 °C em relação à leitura no nomograma: perto de 28 °C, confira na carta de temperatura efetiva. Sem velocidade do ar, considera 0,1 m/s (ar parado).</p></details>';
}
const dicas=(...k)=>'<p class="fine dicas">'+k.map(x=>DICAS[x]).filter(Boolean).join(' ')+'</p>';
function campos(row,i){
  const a=agById(row.agente), d=row.d||{};
  switch(a.engine){
    case 'ruido': { const mr=d.mr||'lavg';
      let h=sel(i,'d.mr','Como a medição foi informada',mr,[['lavg','Lavg informado (laudo/PPP)'],['dose','Dose do dosímetro (%)'],['nps','Leituras pontuais (NPS × tempo)']])+fld(i,'d.te','Jornada Te (min)',d.te??480,'number','step="1"');
      if(mr==='lavg') h+=fld(i,'d.lavg','Lavg dB(A) · q = 5',d.lavg,'number','step="0.1"')+fld(i,'d.ne3','NE q = 3 (NHO-01) · opcional',d.ne3,'number','step="0.1"');
      if(mr==='dose') h+=fld(i,'d.dose5','Dose q = 5 (%)',d.dose5,'number','step="0.1"')+fld(i,'d.tm','Tempo de medição (min)',d.tm??d.te??480,'number','step="1"')+fld(i,'d.dose3','Dose q = 3 (%) · opcional',d.dose3,'number','step="0.1"');
      if(mr==='nps'){ const rows=npsRows(d); const n=Math.max(rows.length,1);
        h+='<div class="npsbox wide2"><table class="pt calc"><thead><tr><th>NPS <span class="un">dB(A)</span></th><th>Tempo (min)</th></tr></thead><tbody>'+Array.from({length:n},(_,k)=>'<tr><td><input type="text" inputmode="decimal" step="0.1" id="r'+i+'-nps-'+k+'-0" data-r="'+i+'" data-f="d.nps.'+k+'.0" value="'+esc(rows[k]?rows[k][0]??'':'')+'" aria-label="NPS '+(k+1)+'"></td><td><input type="text" inputmode="decimal" step="1" id="r'+i+'-nps-'+k+'-1" data-r="'+i+'" data-f="d.nps.'+k+'.1" value="'+esc(rows[k]?rows[k][1]??'':'')+'" aria-label="Tempo '+(k+1)+'"></td></tr>').join('')+'</tbody></table><div class="btns"><button class="ghost sm" data-npsr="'+i+'">Adicionar leitura</button><button class="ghost sm" data-npsx="'+i+'">Remover última</button></div><p class="fine">Lavg = 16,61·log[(1/T)·Σ tᵢ·10^(Lᵢ/16,61)]; NE (q = 3) = 10·log[(1/T)·Σ tᵢ·10^(Lᵢ/10)].</p></div>'; }
      if(!row.fim||row.fim>='2003-11-19') h+=sel(i,'d.tec','Técnica informada no PPP (campo 15.5) · a partir de 19/11/2003',d.tec||'',[['','Não conferida'],['nho01','NHO-01 (Fundacentro)'],['nr15','NR-15, Anexo 1'],['dos','Só "dosimetria" ou "dosímetro"'],['out','Outra ou não informada']]);
      h+='<div class="epibox wide2"><label class="cb"><input type="checkbox" id="r'+i+'-d-epiu" data-r="'+i+'" data-f="d.epiu"'+(d.epiu?' checked':'')+'> <span><b>Protetor auditivo informado</b> (considerado a partir de 03/12/1998)</span></label>';
      if(d.epiu){
        h+='<div class="fields">'+fld(i,'d.ca','Número do CA',d.ca,'text')+'<div class="f"><span>Consulta oficial</span><button class="ghost sm" data-caq="'+esc(d.ca||'')+'" type="button">Consultar CA no MTE ↗</button></div>'+fld(i,'d.cav','Validade do CA (opcional)',d.cav,'date')+fld(i,'d.nrr','Atenuação NRRsf (dB)',d.nrr,'number','step="1"')+'</div>'+
           '<p class="fine">Condições do art. 291 da IN 128/2022 (todas exigidas para considerar o EPI eficaz):</p><div class="ckcols">'+
           [['c1','Hierarquia: EPC e medidas administrativas antes do EPI'],['c2','Uso ininterrupto e funcionamento conforme o fabricante'],['c3','CA válido no período de uso'],['c4','Troca periódica comprovada por recibo'],['c5','Higienização']].map(([k,t])=>cb(i,'d.'+k,t,d[k])).join('')+'</div>';
      }
      h+='</div>';
      return h+dicas('te', mr==='lavg'?'lavg':mr==='dose'?'dose':'nps', mr==='lavg'?'ne3':'', d.epiu?'nrr':''); }
    case 'calor': return fld(i,'d.tef','TE (°C) · até 05/03/1997',d.tef,'number','step="0.1"')+fld(i,'d.ibutg','IBUTG (°C) · a partir de 06/03/1997',d.ibutg,'number','step="0.1"')+sel(i,'d.fonte','Fonte de calor',d.fonte||'artificial',[['artificial','Fonte artificial'],['fechado','Ambiente fechado sem fonte artificial'],['ceu','Céu aberto, só carga solar']])+sel(i,'d.ativ','Atividade (Anexo 3 original)',d.ativ||'moderada',[['leve','Leve'],['moderada','Moderada'],['pesada','Pesada']])+sel(i,'d.regime','Regime de trabalho (Anexo 3 original)',d.regime||'cont',Object.entries(Q1_ORIG).map(([k,v])=>[k,'Quadro 1 · '+v.rot]).concat([['q2','Quadro 2 · descanso em outro local (kcal/h)']]))+(d.regime==='q2'?fld(i,'d.mk','M média ponderada (kcal/h) · Quadro 2',d.mk,'number'):'')+fld(i,'d.m','M (W) · a partir de 11/12/2019',d.m,'number','step="1"')+fld(i,'d.av','Ajuste de vestimenta (°C, NHO-06) · a partir de 2004',d.av,'number')+cb(i,'d.caldeira','Alimentação de caldeira a carvão ou lenha (até 1997)',d.caldeira)+calcCalorHtml(i,d)+dicas('tef','ibutg','m');
    case 'vibracao': return sel(i,'d.tipo','Tipo',d.tipo||'vci',[['vci','Corpo inteiro (VCI)'],['vmb','Mãos e braços (VMB)']])+fld(i,'d.aren','aren (m/s²)',d.aren,'number','step="0.01"')+(d.tipo==='vmb'?'':fld(i,'d.vdv','VDVR (m/s¹·⁷⁵)',d.vdv,'number','step="0.1"'))+sel(i,'d.iso','Referência ISO (1997–2014)',d.tipo==='vmb'?'iso5349':(d.iso||'iso97'),ISO_VIB.filter(x=>d.tipo==='vmb'?x.tipo==='vmb':x.tipo!=='vmb').map(x=>[x.id,x.rot]))+cb(i,'d.martelete','Perfuratriz ou martelete pneumático',d.martelete)+fld(i,'d.gpm','Golpes por minuto (máquina a ar comprimido) · até 05/03/1997',d.gpm,'number','step="1"')+dicas('aren', d.tipo==='vmb'?'':'vdv');
    case 'radion': return cb(i,'d.cond','Atividade descrita (2.0.3 / 1.1.3)',d.cond)+sel(i,'d.lt','Acima do LT do Anexo 5?',d.lt||'',[['','Não informado'],['sim','Sim'],['nao','Não']]);
    case 'eletricidade': return cb(i,'d.cond','Exposição permanente acima de 250 V',d.cond);
    case 'ate97': case 'quali': return cb(i,'d.cond',a.id==='frio'?'Câmara frigorífica ou fabricação de gelo (Decreto 83.080/79)':'Condição ou atividade descrita no decreto',d.cond)+(a.id==='frio'?fld(i,'d.tfrio','Temperatura do local (°C) · Decreto 53.831/64: inferior a 12 °C',d.tfrio,'number','step="0.1"')+cb(i,'d.fart','Frio de fonte artificial (indústria do frio, câmaras)',d.fart):'');
    case 'categoria': return cb(i,'d.cond','Atividade ou grupo profissional listado',d.cond)+fld(i,'d.cod','Código (ex.: 2.4.4)',d.cod,'text');
    case 'quimico': { const modos=[['qual','Qualitativo (Anexo 13/13-A)'],['quant','Quantitativo (Anexos 11/12)']]; if(a.linach) modos.push(['linach',a.linachParcial?'Cancerígeno LINACH Grupo 1 (só compostos listados)':'Cancerígeno LINACH Grupo 1']);
      return sel(i,'d.modo','Forma de avaliação',modoQuim(a,d),modos)+cb(i,'d.cond','Exposição nas operações/atividades descritas',d.cond)+(row.epi&&a.linach&&modoQuim(a,d)!=='linach'?'<p class="note warn dicas">Agente com cancerígeno do Grupo 1 da LINACH: de 08/10/2014 a 30/06/2020 o EPI não afasta a especialidade (IN 128/2022, art. 298); a partir de 01/07/2020, só medidas de controle que eliminem a nocividade (Decreto 10.410/2020). Para aplicar essa regra, escolha "Cancerígeno LINACH Grupo 1" em Forma de avaliação.</p>':'')+((modoQuim(a,d)==='quant'||(modoQuim(a,d)==='linach'&&a.modo==='quant'))?fld(i,'d.conc','Concentração (ppm ou mg/m³)',d.conc,'number','step="any"')+fld(i,'d.lt','LT (mesma unidade)',d.lt,'number','step="any"')+dicas('conc'):''); }
    case 'biologico': return cb(i,'d.saude97','Até 1997: contato com doentes, animais ou materiais infectocontagiantes',d.saude97)+sel(i,'d.alinea','A partir de 06/03/1997: alínea do 3.0.1',d.alinea||'',[['','Nenhuma'],['a','a) estabelecimentos de saúde'],['b','b) animais infectados / soros e vacinas'],['c','c) autópsia, anatomia, anátomo-histologia'],['d','d) exumação; resíduos de animais'],['e','e) galerias, fossas e tanques de esgoto'],['f','f) esvaziamento de biodigestores'],['g','g) coleta e industrialização do lixo']])+cb(i,'d.t383','Saúde em hospital: procedimentos com aerossol, urgência/UTI/pronto-socorro/centro cirúrgico ou ala infectocontagiosa (TNU, Tema 383)',d.t383);
  }
  return '';
}
function rowCard(row,i){
  const a=agById(row.agente);
  return '<article class="row" data-i="'+i+'"><header><span class="idx">'+String(i+1).padStart(2,'0')+'</span><div class="rtt"><b>'+esc(row.funcao||'Função')+'</b><span>'+esc(row.empresa||'Empresa')+'</span></div><div class="btns"><button class="ghost sm" data-ag="'+esc(row.agente)+'">Ver ficha do agente</button><button class="ghost sm" data-del="'+i+'" aria-label="Remover período '+(i+1)+'">Remover</button></div></header>'+
   '<div class="fields">'+fld(i,'empresa','Empresa',row.empresa,'text')+fld(i,'funcao','Função',row.funcao,'text')+fld(i,'ini','Início',row.ini,'date')+fld(i,'fim','Fim',row.fim,'date')+
   '<label class="f wide" for="r'+i+'-agente"><span>Agente nocivo</span><select id="r'+i+'-agente" data-r="'+i+'" data-f="agente" data-re="1">'+agentSelect(row.agente)+'</select></label>'+
   sel(i,'tempo','Tempo exigido',row.tempo||a.tempo,[['25','25 anos'],['20','20 anos'],['15','15 anos']])+
   (a.t25ate97?'<p class="fine wide">Asbestos: 20 anos só a partir de 06/03/1997 (Anexo IV, 1.0.2). Até 05/03/1997 valem 25 anos fora do subsolo ('+esc(a.t25ate97)+'); no subsolo, use o agente "Mineração subterrânea" (15 ou 20 anos). A simulação aplica essa troca sozinha.</p>':'')+(a.t20?'<p class="fine wide">20 anos só até 05/03/1997, nas atividades do '+esc(a.t20)+'. A partir de 06/03/1997 vale 25 anos (Dec. 2.172/97 e 3.048/99, Anexo IV); a simulação aplica essa troca sozinha.</p>':'')+
   (a.engine==='ruido'?'':cb(i,'epi','EPI eficaz informado no PPP/LTCAT',row.epi))+
   '</div><div class="fields ag">'+campos(row,i)+'</div><div class="res" id="res-'+i+'" aria-live="polite">'+resTable(row)+'</div></article>';
}
function resTable(row){
  const a=agById(row.agente); const r=avaliar(row,a);
  if(r.erro) return '<p class="warn">'+r.erro+'</p>';
  const rinfo = a.engine==='ruido' ? ruidoDerive(row.d||{}).info : '';
  return (rinfo?'<p class="rinfo">'+esc(rinfo)+'</p>':'')+'<div class="scrollx"><table class="rt"><thead><tr><th>Trecho</th><th>Dias</th><th>Base legal e critério</th><th>Nota do especialista</th><th>INSS</th></tr></thead><tbody>'+
   r.segs.map(s=>'<tr'+(s.perito.st!==s.inss.st?' class="dv"':'')+'><td class="mono">'+fmtBR(s.ini)+'<br>'+fmtBR(s.fim)+'</td><td class="mono">'+s.dias.toLocaleString('pt-BR')+'</td><td>'+esc(s.base)+'</td><td>'+chip(s.perito.st)+'<small>'+esc(s.perito.txt)+'</small></td><td>'+chip(s.inss.st)+'<small>'+esc(s.inss.txt)+'</small></td></tr>').join('')+'</tbody></table></div>';
}
/* tempo exigido: compara o tempo especial simulado com 15, 20 ou 25 anos (só quando todos os períodos têm o mesmo tempo exigido) */
function situacaoTempo(t){
  const tempos=[...new Set(S.caso.rows.flatMap(r=>{ const ag=agById(r.agente); const t=+(r.tempo||(ag&&ag.tempo)||25); return (t===20&&ag&&ag.t20&&r.fim>'1997-03-05')?(r.ini<='1997-03-05'?[20,25]:[25]):(t===20&&ag&&ag.t25ate97&&r.ini<='1997-03-05')?(r.fim>'1997-03-05'?[25,20]:[25]):[t]; }))].sort((a,b)=>a-b);
  if(!S.caso.rows.length) return null;
  if(tempos.length!==1) return {misto:true, tempos};
  const T=tempos[0], req=T*365;
  /* data prevista: último dia de tempo especial reconhecido + dias que faltam, supondo exposição contínua a partir do dia seguinte */
  const ultimo=k=>{ let u=null; S.caso.rows.forEach(r=>{ const ag=agById(r.agente); if(!ag) return; (avaliar(r,ag).segs||[]).forEach(sg=>{ if(sg[k].st==='E'&&(!u||sg.fim>u)) u=sg.fim; }); }); return u; };
  const lin=k=>{ if(t[k].dias>=req) return 'atingido'; const u=ultimo(k), falta=req-t[k].dias; return 'faltam '+fmtDias(falta)+(u?' (completaria em '+fmtBR(addDays(u,falta))+' se a exposição continuasse sem interrupção depois de '+fmtBR(u)+')':''); };
  return {T, perito:lin('perito'), inss:lin('inss')};
}
function totBar(){
  const t=totais(S.caso), sit=situacaoTempo(t);
  const extra=(sit&&!sit.misto?'<p class="totnota"><b>Tempo exigido: '+sit.T+' anos</b> · nota do especialista: '+sit.perito+' · INSS: '+sit.inss+'. Sem considerar carência, idade mínima e regras de transição.</p>':'')+
    (t.perito.sobrep||t.inss.sobrep?'<p class="totnota">'+fmtDias(Math.max(t.perito.sobrep,t.inss.sobrep))+' em períodos sobrepostos foram contados uma vez.</p>':'');
  return extra+'<div class="totbar"><div><span>Nota do especialista</span><b>'+fmtDias(t.perito.dias)+'</b></div><div><span>INSS</span><b>'+fmtDias(t.inss.dias)+'</b></div><div><span>Conversão até 13/11/2019 (nota do especialista)</span><b>+ '+fmtDias(t.perito.conv)+'</b></div><div><span>Trechos divergentes</span><b>'+t.diverg+'</b></div></div>';
}
/* Pontos de atenção do caso (regras fixas, sem IA): o que conferir no PPP/LTCAT conforme os períodos informados */
function pontosAtencao(c, soLista){
  const P=[], add=(i,t)=>P.push('<li>'+(i!==null?'<b>Período '+String(i+1).padStart(2,'0')+':</b> ':'')+t+'</li>');
  c.rows.forEach((r,i)=>{ const a=agById(r.agente); if(!a||!r.ini||!r.fim) return; const d=r.d||{};
    if(+r.tempo!==20&&a.t20&&r.ini<='1997-03-05') add(i,'até 05/03/1997, algumas atividades deste agente exigiam 20 anos ('+esc(a.t20)+'): confira a atividade e, se for o caso, escolha "20 anos" no campo Tempo exigido.');
    if(+r.tempo===20&&a.id==='pressao'&&r.ini<'1968-09-17') add(i,'pressão: antes de 17/09/1968 o Dec. 53.831/64 (1.1.7) exigia 25 anos; os 20 anos nesse trecho decorrem da aplicação simultânea dos anexos (Dec. 611/92, art. 292; IN 128/2022, art. 300, I), entendimento favorável ao segurado. Registre a fundamentação.');
    if(+r.tempo===20&&a.t20&&r.fim>'1997-03-05') add(i,'tempo exigido de 20 anos só até 05/03/1997 ('+esc(a.t20)+'); o trecho a partir de 06/03/1997 conta como 25 anos (Dec. 2.172/97 e 3.048/99).');
    if(a.engine==='ruido'){
      if(r.fim>='2003-11-19'){ const tc=d.tec||'';
        if(tc==='dos'||tc==='out') add(i,'a técnica informada no PPP (campo 15.5) não cita a NHO-01 nem a NR-15: para o trecho a partir de 19/11/2003, a TNU exige menção expressa a uma delas (Temas 174 e 317), e o INSS exige o NEN da NHO-01 a partir de 01/01/2004. Busque o LTCAT ou laudo que indique a metodologia.');
        else if(tc==='nr15') add(i,'técnica da NR-15 no PPP: aceita pela TNU (Temas 174 e 317); o INSS exige o NEN da NHO-01 a partir de 01/01/2004, então confira se o laudo traz o NE em q = 3.');
        else if(tc!=='nho01') add(i,'para o trecho a partir de 19/11/2003, confira se o PPP informa a técnica (campo 15.5): a TNU exige menção expressa à NHO-01 ou à NR-15 (Temas 174 e 317), e o INSS exige o NEN da NHO-01 a partir de 01/01/2004; "dosímetro" sozinho não basta.'); }
      if(r.fim>='2004-01-01'&&(d.mr||'lavg')==='lavg'&&num(d.ne3)===null) add(i,'sem o NE em q = 3 (NHO-01), o critério do INSS fica sem dados a partir de 2004: informe o NE se o PPP ou o LTCAT o trouxer.');
      if(r.ini<'2003-11-19'&&r.fim>'1997-03-05'&&(lv=>lv!==null&&r1(lv)>85&&r1(lv)<=90)(ruidoDerive(d).lavg)) add(i,'Lavg entre 85 e 90 dB(A): de 06/03/1997 a 18/11/2003 o limite é 90 dB(A) (STJ, Tema 694, sem retroação do Decreto 4.882/03).');
    }
    if(a.engine==='calor'&&r.ini<='1997-03-05'&&num(d.tef)===null) add(i,'até 05/03/1997 o critério é a temperatura efetiva (TE): sem a TE, o app usa o IBUTG como referência. Procure a TE no laudo da época ou calcule pelas leituras.');
    if(!a.cIV&&a.engine!=='categoria'&&r.fim>'1997-03-05') add(i,esc(a.nome)+' não está no Anexo IV: depois de 05/03/1997, o enquadramento só pela via judicial, com prova técnica'+(a.id==='eletricidade'?'; os processos estão suspensos até o julgamento do STJ, Tema 1475.':' (STJ, Tema 534, em reexame no Tema 1475).'));
    if(a.engine==='categoria'&&r.fim>'1995-04-28') add(i,'categoria profissional só até 28/04/1995 (Lei 9.032/95); depois, é preciso provar a exposição a agente nocivo.');
    if(r.epi&&r.fim<'1998-12-03') add(i,'EPI eficaz informado em período anterior a 03/12/1998: não afasta o tempo especial (Lei 9.732/98; IN 128, art. 291).');
    if(r.epi&&a.engine!=='ruido'&&a.linach&&modoQuim(a,d)==='linach') add(i,'agente cancerígeno da LINACH: de 08/10/2014 a 30/06/2020 o EPI não descaracteriza; a partir de 01/07/2020, só medidas que eliminem a nocividade (IN 128, art. 298).');
    if(['quali','ate97','radion','eletricidade'].includes(a.engine)&&!d.cond&&!(a.id==='frio'&&num(d.tfrio)!==null)) add(i,'a condição descrita na norma não foi marcada: confira a profissiografia (campo 14) e a descrição do agente no PPP.');
  });
  if(c.rows.some(r=>r.fim&&r.fim>'2019-11-13')) add(null,'A conversão de tempo especial em comum vale só até 13/11/2019 (EC 103/2019, art. 25, §2º).');
  if(soLista) return P.length?'<h2>Pontos de atenção</h2><ul class="mem">'+P.join('')+'</ul>':'';
  const lista=['O PPP cobre todo o período e se baseia em LTCAT ou laudo do período, ou a empresa declara que o ambiente não mudou (IN 128, art. 279).','Há responsável pelos registros ambientais em cada período (campo 16 do PPP em papel).','Para cada período: agente, intensidade ou concentração e técnica utilizada (campos 15.3, 15.4 e 15.5).','EPI eficaz e número do CA (campos 15.7 e 15.8): para ruído, o EPI não afasta o tempo especial (STF, Tema 555).','A profissiografia (campo 14) descreve exposição habitual e permanente, não ocasional nem intermitente.','Data de emissão e assinatura do representante legal (campos 19 e 20).','No PPP eletrônico (eSocial, desde 2023), confira o evento S-2240 e o código da Tabela 24 do agente.'];
  return '<details class="pontos"'+(P.length?' open':'')+'><summary><b>Pontos de atenção</b> '+(P.length?'('+P.length+')':'')+' e conferência do PPP</summary>'+(P.length?'<ul>'+P.join('')+'</ul>':'<p class="small">Nenhum ponto de atenção pelas regras do app para os períodos informados.</p>')+'<p class="small"><b>Conferência do PPP</b> (numeração do modelo em papel):</p><ul class="chk">'+lista.map(x=>'<li>'+x+'</li>').join('')+'</ul><p class="fine">Regras fixas aplicadas aos dados digitados; não examinam o documento. São pontos a conferir, não conclusão.</p></details>';
}
/* Importar vínculos do CNIS (js/cnis.js): texto colado, lido só no navegador */
function cnisHtml(){
  if(!S.cnisAberto) return '';
  const c=S.cnis||{txt:'',lista:null,ag:'ruido'};
  let h='<section class="panel cnisbox" aria-label="Importar vínculos do CNIS"><div class="fhead"><h3>Importar vínculos do CNIS</h3><button class="ghost sm" data-cnisx="1">Fechar</button></div>'+
   '<p class="small">Abra o PDF do CNIS (Extrato Previdenciário, no Meu INSS), selecione todo o texto (Ctrl+A), copie e cole abaixo. A leitura é feita só neste navegador: nada é enviado.</p>'+
   '<label class="f" for="cnis-txt"><span>Texto do CNIS</span><textarea id="cnis-txt" rows="6" data-cnis="1" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Cole aqui o texto do Extrato Previdenciário">'+esc(c.txt)+'</textarea></label>'+
   '<div class="btns"><button data-cnisler="1">Ler vínculos</button></div>';
  if(c.lista){
    if(!c.lista.length) h+='<p class="warn">Nenhum vínculo reconhecido. Confira se o texto colado contém a seção "Relações Previdenciárias", com CNPJ ou CEI e as datas.</p>';
    else h+='<div class="scrollx"><table class="pt"><thead><tr><th>Incluir</th><th>Seq.</th><th>Empregador</th><th>Início</th><th>Fim</th><th>Observação</th></tr></thead><tbody>'+c.lista.map((v,i)=>'<tr><td><input type="checkbox" aria-label="Incluir vínculo '+(i+1)+'" data-cnisinc="'+i+'"'+(v.inc?' checked':'')+'></td><td>'+esc(v.seq)+'</td><td>'+esc(v.empresa)+'<br><small class="mono">'+esc(v.doc)+'</small></td><td class="mono">'+fmtBR(v.ini)+'</td><td class="mono">'+(v.fim?fmtBR(v.fim):'—')+'</td><td class="small">'+[v.estimado?'fim estimado pela última remuneração':'', v.invalida?'data de fim inválida no texto: confira':'', !v.fim&&!v.invalida?'vínculo sem data de fim':'', v.pf?'empregador pessoa física (CPF)':'', v.iean?'IEAN: a empresa informou exposição a agente nocivo':''].filter(Boolean).join('; ')+'</td></tr>').join('')+'</tbody></table></div>'+
      '<div class="fields"><label class="f" for="cnis-ag"><span>Agente para os períodos incluídos (ajuste depois em cada período)</span><select id="cnis-ag" data-cnisag="1">'+agentSelect(c.ag||'ruido')+'</select></label></div>'+
      '<div class="btns"><button data-cnisadd="1">Adicionar '+plural(c.lista.filter(v=>v.inc).length,'período','períodos')+' ao caso</button></div>'+
      '<p class="fine">O CNIS mostra vínculos e remunerações; não prova atividade especial. O indicador IEAN é declaração da empresa e não dispensa o PPP e o LTCAT. Confira as datas com a carteira de trabalho e o PPP.</p>';
  }
  return h+'</section>';
}
function renderCaso(){
  const c=S.caso;
  return '<section class="intro"><div><p class="eyebrow">Aposentadoria especial</p><h2>Simulação de enquadramento por período</h2><p class="muted">Informe os períodos e os dados de exposição para ver como cada regra os trataria. Cada período é dividido nos marcos legais do agente e comparado com dois critérios: a nota do especialista (leitura técnica das normas, com a fundamentação de cada ponto; cabe ao profissional adotá-la ou não) e o critério do INSS (IN 128/2022).</p></div></section>'+
  '<div class="consulta-aviso" role="note"><b>Ferramenta de consulta.</b> A simulação aplica as regras aos dados digitados; não examina documentos, não verifica a habitualidade nem a qualidade da prova e não substitui o laudo, o parecer ou a decisão. O resultado é um ponto de partida para a análise do profissional.</div>'+
  '<details class="comopreencher"'+(S.caso.rows.length<=1?' open':'')+'><summary>Como preencher</summary><ol>'+
   '<li><b>Um período por vínculo e agente.</b> Se o mesmo vínculo teve dois agentes (ex.: ruído e calor), crie dois períodos com as mesmas datas: os dias sobrepostos contam uma vez no total.</li>'+
   '<li><b>Datas de início e fim</b> como no CNIS, no PPP ou na CTPS. O app divide o período nos marcos legais do agente.</li>'+
   '<li><b>Agente nocivo e dados da medição</b> como constam do PPP ou do LTCAT. Use vírgula para decimais (ex.: 85,3). Campos marcados como opcionais podem ficar vazios.</li>'+
   '<li><b>EPI</b>: marque só se o PPP informa EPI eficaz. Para ruído, o EPI não afasta o tempo especial (STF, Tema 555).</li>'+
   '<li>Confira os trechos de cada período e o total em <a href="#aposentadoria/resultado">Resultado da simulação</a>. Valores fora do usual aparecem com aviso em vermelho embaixo do campo.</li></ol></details>'+
  casebar()+'<div class="casehead"><label class="f wide" for="c-nome"><span>Identificação do caso</span><input id="c-nome" type="text" data-c="nome" value="'+esc(c.nome)+'"></label>'+
  '<label class="f" for="c-sexo"><span>Segurado</span><select id="c-sexo" data-c="sexo"><option value="H"'+(c.sexo!=='M'?' selected':'')+'>Homem</option><option value="M"'+(c.sexo==='M'?' selected':'')+'>Mulher</option></select></label>'+
  '<div class="btns"><button data-act="add">Adicionar período</button><button class="ghost" data-act="clr">Limpar períodos</button><button class="ghost" data-act="copy">Copiar quadro-resumo</button><button class="ghost" data-cnisabrir="1">Importar do CNIS</button><button class="printbtn" data-print="caso">Imprimir / PDF</button></div></div>'+cnisHtml()+
  '<div id="totbar" aria-live="polite">'+totBar()+'</div><div id="pontos">'+pontosAtencao(c)+'</div><div class="rows">'+c.rows.map(rowCard).join('')+'</div>'+
  (c.rows.length?'':'<p class="empty">Nenhum período. Use <b>Adicionar período</b> ou crie um caso a partir do <button class="linkbtn" data-act="ex">exemplo</button>.</p>')+
  '<p class="fine">Os dois critérios aplicam a informação de EPI eficaz a partir de 03/12/1998, conforme o STJ (Tema 1090), salvo ruído e cancerígenos LINACH (estes, de 08/10/2014 a 30/06/2020). Contagem em dias corridos; a conversão em anos, meses e dias usa 365/30 dias.</p>';
}
function resumoTexto(){
  const linhas=['Período\tEmpresa\tFunção\tAgente\tBase legal\tNota do especialista\tINSS'];
  S.caso.rows.forEach(row=>{ const a=agById(row.agente); avaliar(row,a).segs.forEach(s=>linhas.push(fmtBR(s.ini)+' a '+fmtBR(s.fim)+'\t'+(row.empresa||'')+'\t'+(row.funcao||'')+'\t'+a.nome+'\t'+s.base+'\t'+ST[s.perito.st]+' — '+s.perito.txt+'\t'+ST[s.inss.st]+' — '+s.inss.txt)); });
  const t=totais(S.caso); linhas.push('','Tempo especial (nota do especialista): '+fmtDias(t.perito.dias)+' ('+t.perito.dias+' dias)','Tempo especial (INSS): '+fmtDias(t.inss.dias)+' ('+t.inss.dias+' dias)');
  return linhas.join('\n');
}

/* ---------- AGENTES ---------- */
const SIM_DEF = {ruido:{mr:'lavg',lavg:88,te:480}, calor:{ibutg:28.5,ativ:'moderada',regime:'cont',m:300,fonte:'artificial'}, vibracao:{tipo:'vci',aren:0.95,iso:'iso97'}, biologico:{alinea:'a',saude97:true}};
function simRow(){ S.sim=S.sim||{}; const a=agById(S.ag); if(!S.sim[a.id]) S.sim[a.id]={agente:a.id, ini:'1990-01-01', fim:'2025-12-31', tempo:a.tempo, epi:false, d:JSON.parse(JSON.stringify(SIM_DEF[a.id]||(a.engine==='quimico'?{modo:a.modo,cond:true}:{cond:true})))}; return S.sim[a.id]; }
function simHtml(a){
  const row=simRow();
  return '<section class="simbox"><div class="fhead"><h3>Simular enquadramento</h3><div class="btns"><button class="ghost sm" data-simrst="1">Restaurar exemplo</button><button class="ghost sm" data-simuse="1">Incluir na simulação</button></div></div><p class="muted small">Informe um período e as condições de exposição: a ferramenta divide o período nos marcos legais deste agente e mostra o resultado pela nota do especialista e pelo INSS.</p>'+
   '<div class="fields">'+fld('s','ini','Início',row.ini,'date')+fld('s','fim','Fim',row.fim,'date')+sel('s','tempo','Tempo exigido',row.tempo||a.tempo,[['25','25 anos'],['20','20 anos'],['15','15 anos']])+(a.engine==='ruido'?'':cb('s','epi','EPI eficaz informado no PPP/LTCAT',row.epi))+'</div><div class="fields ag">'+campos(row,'s')+'</div><div class="res" id="res-s">'+resTable(row)+'</div></section>';
}



/* ---------- LEITURAS INSTANTÂNEAS (NHT-06 / NR-15, Anexo 1) ---------- */
const NHT06_TAB = [[80,960],[81,835],[82,725],[83,630],[84,550],[85,480],[86,415],[87,360],[88,315],[89,275],[90,240],[91,205],[92,180],[93,155],[94,135],[95,120],[96,104],[97,90],[98,79],[99,69],[100,60],[101,52],[102,45],[103,39],[104,34],[105,30],[106,26],[107,22],[108,19],[109,17],[110,15],[111,13],[112,11],[113,9],[114,8],[115,7]];
const LI_MET = {
  nht06:{rot:'NHT-06 (1985), critérios próprios', desc:'média das leituras arredondada algebricamente para o inteiro (item VI.4.f); Ti da tabela da NHT-06, de 80 a 115 dB(A) (item VI.6.b); dose arredondada para décimos (item VI.6.c); sem cálculo de dose se houver nível acima de 115 dB(A) (item VI.6.e)'},
  nht06q:{rot:'NHT-06 + Quadro do Anexo 1 (nota do especialista)', desc:'média das leituras arredondada para o inteiro (NHT-06, item VI.4.f); Ti do Quadro do Anexo 1 da NR-15 com o nível imediatamente superior para os níveis ausentes do Quadro (item 4); de 80 a 84 dB(A), tabela da NHT-06 (limiar de 80 dB(A)); dose em décimos; sem cálculo acima de 115 dB(A)'},
  nht06a:{rot:'NHT-06 com Apêndice 1 (ajuste à NR-15)', desc:'média arredondada para o inteiro; Ti do Quadro do Anexo 1 da NR-15, com o nível imediatamente superior para os níveis ausentes do Quadro; níveis abaixo de 85 dB(A) desprezados; dose em décimos; sem cálculo acima de 115 dB(A)'},
  nr15:{rot:'NR-15, Anexo 1 (item 4), limiar de 80 dB(A)', desc:'média arredondada a 0,1 dB; Ti do Quadro do Anexo 1 com o nível imediatamente superior (item 4); de 80 a 84 dB(A), tabela da NHT-06 (limiar de 80 dB(A), nota do especialista)'},
  form:{rot:'Fórmula q = 5', desc:'média arredondada a 0,1 dB; Ti = 480 / 2^((L − 85)/5), a partir de 80 dB(A)'}
};
const LI_DEF={te:'480', met:'nht06q', s:[{n:'Operação da prensa',l:'92; 93; 92',t:'150'},{n:'Abastecimento',l:'87; 88,5; 88',t:'180'},{n:'Inspeção',l:'84; 83; 84',t:'90'},{n:'Refeitório e pausas',l:'72; 74; 73',t:'60'},{n:'',l:'',t:''},{n:'',l:'',t:''}]};
function liState(){ if(!S.li) S.li=JSON.parse(JSON.stringify(LI_DEF)); if(!LI_MET[S.li.met]) S.li.met='nht06q'; return S.li; }
/* leituras separadas por espaço, ponto e vírgula ou barra; "92,93,92" (vírgula entre leituras inteiras) também vale */
function liTokens(str){ return String(str||'').trim().split(/[;\s\/]+/).filter(Boolean).flatMap(t=>/^\d{2,3}(,\d{2,3}){2,}$/.test(t)?t.split(','):[t]); }
function liParse(str){ return liTokens(str).map(x=>num(x)).filter(x=>x!==null); }
function liInfo(el){ const tk=liTokens(el.value), ok=tk.filter(x=>num(x)!==null), ruim=tk.filter(x=>num(x)===null);
  if(!tk.length){ notaCampo(el,''); avisoCampo(el,''); return; }
  avisoCampo(el, ruim.length?'Ignorado: '+ruim.map(x=>'"'+x+'"').join(', ')+'. Separe as leituras por espaço ou ponto e vírgula (ex.: 92; 93,5; 91).':'');
  notaCampo(el, ok.length+' leitura'+(ok.length>1?'s':'')+' reconhecida'+(ok.length>1?'s':'')+': '+ok.map(x=>String(num(x)).replace('.',',')).join(' · ')); }
const nextUp=(tab,L)=>{ for(const [n,t] of tab){ if(n>=L) return t; } return tab.at(-1)[1]; };
function liMean(ls,met){ const m=ls.reduce((a,b)=>a+b,0)/ls.length; return isNht(met) ? Math.round(m) : r1(m); }
function isNht(k){ return k==='nht06'||k==='nht06a'||k==='nht06q'; }
function liTi(L, met){
  if(met==='form') return L<80 ? Infinity : 480/Math.pow(2,(L-85)/5);
  if(met==='nht06') return L<80 ? Infinity : nextUp(NHT06_TAB,L);
  if(met==='nht06a') return L<85 ? Infinity : nextUp(A1_QUADRO,L);
  if(met==='nht06q'){ if(L<80) return Infinity; return L<85 ? nextUp(NHT06_TAB,L) : nextUp(A1_QUADRO,L); }
  if(L<80) return Infinity;
  if(L<85) return nextUp(NHT06_TAB,L);
  return nextUp(A1_QUADRO,L);
}
function liDose(sit,met){ return sit.reduce((a,x)=>{ const m=liMean(x.ls,met), ti=liTi(m,met); return a+(isFinite(ti)?x.t/ti:0); },0); }
function liCalc(c){
  const te=num(c.te); if(te===null||te<=0) return {err:'Informe a jornada Te em minutos.'};
  const met=c.met, nht=isNht(met);
  const sit=c.s.map((x,i)=>({i, n:x.n||('Situação '+(i+1)), ls:liParse(x.l), t:num(x.t)})).filter(x=>x.ls.length&&x.t!==null&&x.t>0);
  if(!sit.length) return {err:'Informe ao menos uma situação acústica com leituras e tempo.'};
  sit.forEach(x=>{ x.m=liMean(x.ls,met); x.amp=Math.max(...x.ls)-Math.min(...x.ls); x.ti=liTi(x.m,met); x.fr=isFinite(x.ti)?x.t/x.ti:0; });
  const over = sit.some(x=>Math.max(...x.ls)>115||x.m>115);
  const T=sit.reduce((a,x)=>a+x.t,0), base=Math.max(T,te);
  let D=sit.reduce((a,x)=>a+x.fr,0); const Dshow = nht ? Math.round(D*10)/10 : D;
  const semDose = nht && over;
  const ok=D>0 && !semDose;
  const lavg = ok ? 85+16.61*log10(D*480/T) : null;
  const ne = ok ? 85+16.61*log10(D*480/base) : null;
  const nen = ok ? 85+16.61*log10(D) : null;
  const outros = Object.keys(LI_MET).filter(k=>k!==met).map(k=>{ const d=liDose(sit,k), n=isNht(k); return [k, n&&over?null:(n?Math.round(d*10)/10:d)]; });
  return {te, T, base, D, Dshow, nht, semDose, lavg, ne, nen, sit, over, outros};
}
/* peso de cada situação na dose: fração de Ci/Ti sobre a soma (inspirado nas calculadoras do HSE) */
function pesoCel(fr, D){ if(!(D>0)||!isFinite(fr)||fr<=0) return '<td class="peso">0%</td>'; const p=fr/D*100, t=p>=99.95?'100':p<0.1?'< 0,1':p.toFixed(1).replace('.',','); return '<td class="peso"><span class="pbar" aria-hidden="true"><i style="width:'+Math.min(100,p).toFixed(1)+'%"></i></span>'+t+'%</td>'; }
function pesoNota(lista, D, oq, item){ /* lista: [nome, fração] */ if(!(D>0)) return ''; const v=lista.filter(([,f])=>isFinite(f)&&f>0); if(v.length<2) return ''; const [n,f]=v.reduce((a,b)=>b[1]>a[1]?b:a); return '<p class="pesonota"><b>'+esc(n)+'</b> responde por '+(f/D*100).toFixed(0)+'% '+(oq||'da dose')+': é '+(item||'a situação')+' que mais pesa; reduzir o tempo ou o nível '+((item||'a situação').startsWith('o ')?'nele':'nela')+' tem o maior efeito.</p>'; }
function liRes(){
  const c=liState(), r=liCalc(c);
  if(r.err) return '<p class="note">'+esc(r.err)+'</p>';
  const tfmt=t=>!isFinite(t)?'—':t>=60?Math.floor(t/60)+' h'+(Math.round(t%60)?' '+Math.round(t%60)+' min':''):Math.round(t)+' min';
  const lim = c.met==='nht06a'?85:80;
  let h='<div class="scrollx"><table class="pt"><thead><tr><th>Situação acústica</th><th>Leituras <span class="un">dB(A)</span></th><th>Média'+(r.nht?' (inteiro)':'')+'</th><th>Tempo na jornada (Ci)</th><th>Tempo máximo (Ti)</th><th>Ci / Ti</th><th>Peso na dose</th></tr></thead><tbody>'+
   r.sit.map(x=>'<tr><td>'+esc(x.n)+'</td><td class="mono">'+x.ls.map(v=>brn0(v)).join(' · ')+(x.ls.length<3?' <small>(menos de 3)</small>':'')+(x.amp>3?' <small>(variação '+brn0(Math.round(x.amp*10)/10)+' dB)</small>':'')+'</td><td>'+(r.nht?String(x.m):f1(x.m))+'</td><td>'+x.t+' min</td><td>'+(isFinite(x.ti)?tfmt(x.ti):'abaixo de '+lim+' dB(A): não soma')+'</td><td>'+(isFinite(x.ti)?brn0(Math.round(x.fr*1000)/1000):'0')+'</td>'+pesoCel(isFinite(x.ti)?x.fr:0, r.D)+'</tr>').join('')+
   '</tbody></table></div>'+pesoNota(r.sit.map((x,i)=>[x.n||('Situação '+(i+1)), isFinite(x.ti)?x.fr:0]), r.D);
  if(r.over) h+='<div class="verdict v-c"><b>Nível acima de 115 dB(A)</b><p>A NR-15 não permite exposição acima de 115 dB(A) sem proteção adequada (itens 5 e 7). '+(r.nht?'Pela NHT-06 (item VI.6.e), o cálculo da dose não é realizado: registrar \"Situação de Emergência\".':'A NHT-06 manda não calcular a dose nesse caso; o valor abaixo é só ilustrativo.')+'</p></div>';
  const kv=(k,v,s)=>'<div><span>'+k+'</span><b>'+v+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>';
  const dtxt = r.semDose ? 'não calculada' : r.nht ? brn0(r.Dshow)+' ('+brn0(Math.round(r.Dshow*100))+'%)' : brn0(Math.round(r.D*1000)/10)+'%';
  h+='<div class="kv">'+kv('Dose da jornada', dtxt, r.semDose?'nível acima de 115 dB(A)':'Σ Ci/Ti = '+brn0(Math.round(r.D*1000)/1000)+(r.nht?'; arredondada para décimos':''))+
     kv('Lavg do período avaliado ('+r.T+' min)', r.lavg===null?'—':f1(r.lavg)+' dB(A)')+
     kv('NE (jornada de '+r.base+' min)', r.ne===null?'—':f1(r.ne)+' dB(A)')+
     kv('NEN (8 h, q = 5)', r.nen===null?'—':f1(r.nen)+' dB(A)', r.nen===null?'':(r1(r.nen)>85?'acima de 85 dB(A)':'até 85 dB(A)'))+'</div>';
  if(r.T<r.te) h+='<p class="note">As situações somam '+r.T+' min, menos que a jornada de '+r.te+' min: o restante foi tratado como abaixo do limiar. Se não for, inclua a situação que falta.</p>';
  if(r.T>r.te) h+='<p class="note warn">As situações somam '+r.T+' min, mais que a jornada informada ('+r.te+' min): o cálculo usou '+r.T+' min como jornada. Confira os tempos ou a jornada.</p>';
  h+='<p class="small">Dose pelos outros métodos: '+r.outros.map(([k,d])=>LI_MET[k].rot+': <b>'+(d===null?'não calculada':isNht(k)?brn0(d):brn0(Math.round(d*1000)/10)+'%')+'</b>').join(' · ')+'.</p>'+
   '<p class="fine">Método: '+LI_MET[c.met].rot+' — '+LI_MET[c.met].desc+'. Lavg = 85 + 16,61 · log(D · 480 / T); NE = 85 + 16,61 · log(D · 480 / Te); NEN = 85 + 16,61 · log(D), calculados com a dose sem arredondamento. Até 18/11/2003 compare o Lavg da jornada (80 ou 90 dB(A)); a partir de 19/11/2003, o NEN (85 dB(A)).</p>';
  return h;
}
function liHtml(){
  const c=liState(), inp=(k,lab,val,ph)=>'<label class="f"><span>'+lab+'</span><input type="text" '+(k.endsWith('.n')||k.endsWith('.l')?'':'inputmode="decimal" ')+'id="li-'+k.replace(/\./g,'-')+'" data-li="'+k+'" value="'+esc(val||'')+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>';
  return '<section class="simbox" id="libox"><div class="fhead"><h3>Leituras instantâneas: dose, Lavg, NE e NEN</h3><div class="btns"><button class="ghost sm" data-lirst="1">Restaurar exemplo</button></div></div><p class="muted small">Avaliação por medidor de leitura instantânea (NHT-06 R/E; NR-15, Anexo 1): para cada situação acústica, informe as leituras (pelo menos 3, separadas por ponto e vírgula) e o tempo total na jornada.</p>'+
   '<div class="fields">'+inp('te','Jornada Te (min)',c.te)+'<label class="f"><span>Método</span><select data-lisel="met">'+Object.entries(LI_MET).map(([k,m])=>'<option value="'+k+'"'+(c.met===k?' selected':'')+'>'+m.rot+'</option>').join('')+'</select></label></div>'+
   '<div class="lirows">'+c.s.map((x,i)=>'<div class="fields">'+inp('s.'+i+'.n','Situação '+(i+1),x.n,'Ex.: operação da prensa')+inp('s.'+i+'.l','Leituras dB(A)',x.l,'88; 89; 88,5')+inp('s.'+i+'.t','Tempo na jornada (min)',x.t)+'</div>').join('')+'</div>'+
   '<div class="res" id="lires">'+liRes()+'</div></section>';
}
/* ---------- COMPARADOR DE GRANDEZAS (ruído) ---------- */
const CMP_DEF={modo:'nps', te:'600', tm:'', rep:true, l5:'', l3:'', r:[['92','120'],['86','240'],['78','120'],['95','60'],['','']]};
function cmpState(){ if(!S.cmp) S.cmp=JSON.parse(JSON.stringify(CMP_DEF)); return S.cmp; }
function cmpCalc(c){
  const te=num(c.te); if(te===null||te<=0) return {err:'Informe a jornada Te em minutos.'};
  let l5=null,l3=null,tm=null,info='';
  if(c.modo==='nps'){
    const rows=c.r.map(([L,t])=>[num(L),num(t)]).filter(([L,t])=>L!==null&&t!==null&&t>0);
    if(!rows.length) return {err:'Informe ao menos uma leitura (nível e tempo).'};
    tm=rows.reduce((a,[,t])=>a+t,0);
    const e5=rows.reduce((a,[L,t])=>a+(L>=80?t*Math.pow(10,L/16.61):0),0), e3=rows.reduce((a,[L,t])=>a+(L>=80?t*Math.pow(10,L/10):0),0);
    if(e5<=0) return {err:'Todas as leituras estão abaixo do limiar de integração (80 dB(A)): dose nula.'};
    l5=16.61*log10(e5/tm); l3=10*log10(e3/tm);
    const abaixo=rows.filter(([L])=>L<80).reduce((a,[,t])=>a+t,0);
    info=rows.length+' leitura(s) somando '+tm+' min'+(abaixo?'; '+abaixo+' min abaixo de 80 dB(A) contam no tempo, mas não somam energia (limiar de integração)':'')+'.';
  } else { l5=num(c.l5); l3=num(c.l3); tm=num(c.tm)||te; if(l5===null&&l3===null) return {err:'Informe o Lavg (q = 5) e/ou o Leq (q = 3) do período medido.'}; }
  const rep = c.rep || tm>=te;
  const one=(Lm,q)=>{ if(Lm===null) return null; const k=q===5?16.61:10;
    const ne = rep ? Lm : Lm + k*log10(Math.min(tm,te)/te);
    const nen = ne + k*log10(te/480);
    const dose = 100*Math.pow(2,(r1(nen)-85)/q);
    const tmax = 480/Math.pow(2,(ne-85)/q);
    return {Lm, ne, nen, dose, tmax}; };
  return {te, tm, rep, info, q5:one(l5,5), q3:one(l3,3)};
}
function cmpRes(){
  const c=cmpState(), r=cmpCalc(c);
  if(r.err) return '<p class="note">'+esc(r.err)+'</p>';
  const v=(x,k,dec)=>x?(k==='dose'?brn0(Math.round(x[k]*10)/10)+'%':k==='tmax'?(x[k]>=1440?'> 24 h':Math.round(x[k])+' min'):f1(x[k])+' dB(A)'):'—';
  const ok=x=>x?(r1(x.nen)>85?'<b class="okline">acima de 85 dB(A)</b>':'até 85 dB(A)'):'—';
  const d = (r.q5&&r.q3)? r1(r.q3.nen)-r1(r.q5.nen) : null;
  return (r.info?'<p class="muted small">'+esc(r.info)+'</p>':'')+
   '<div class="scrollx"><table class="pt"><thead><tr><th>Grandeza</th><th>q = 5 (NR-15)</th><th>q = 3 (NHO-01)</th></tr></thead><tbody>'+
   '<tr><td>Nível médio do período medido ('+r.tm+' min)</td><td>Lavg '+v(r.q5,'Lm')+'</td><td>Leq '+v(r.q3,'Lm')+'</td></tr>'+
   '<tr><td>NE — nível representativo da jornada ('+r.te+' min)</td><td>'+v(r.q5,'ne')+'</td><td>'+v(r.q3,'ne')+'</td></tr>'+
   '<tr><td>NEN — normalizado para 8 h</td><td>'+v(r.q5,'nen')+'</td><td>'+v(r.q3,'nen')+'</td></tr>'+
   '<tr><td>Dose diária (critério 85 dB(A))</td><td>'+v(r.q5,'dose')+'</td><td>'+v(r.q3,'dose')+'</td></tr>'+
   '<tr><td>Tempo máximo diário no NE</td><td>'+v(r.q5,'tmax')+'</td><td>'+v(r.q3,'tmax')+'</td></tr>'+
   '<tr><td>NEN frente ao limite de 85 dB(A)</td><td>'+ok(r.q5)+'</td><td>'+ok(r.q3)+'</td></tr>'+
   '</tbody></table></div>'+
   (d!==null?(()=>{ const dm=r.q3.ne-r.q5.ne, dn=(r.q3.nen-r.q3.ne)-(r.q5.nen-r.q5.ne); return '<p class="small">Diferença NEN (q = 3) − NEN (q = 5): <b>'+(d>0?'+':'')+brn0(Math.round(d*10)/10)+' dB</b>, sendo '+(dm>=0?'+':'')+brn0(Math.round(dm*10)/10)+' dB da média (a média por energia, q = 3, pesa mais os níveis altos; com ruído estável essa parcela é zero) e '+(dn>=0?'+':'')+brn0(Math.round(dn*10)/10)+' dB da normalização para 8 h (com jornada acima de 480 min a correção 16,61 · log, de q = 5, é maior que a 10 · log, de q = 3; abaixo de 480 min, o contrário).</p>'; })():'')+
   '<p class="fine">Fórmulas: Lavg = 16,61 · log[Σ(t·10^(L/16,61))/T]; Leq = 10 · log[Σ(t·10^(L/10))/T]; NEN = NE + k · log(Te/480), com k = 16,61 (q = 5) ou 10 (q = 3). Limiar de integração de 80 dB(A) nos dois critérios. '+(r.rep?'A medição foi tratada como representativa da jornada (NE = nível médio medido).':'O tempo não medido foi tratado como sem exposição acima do limiar (NE reduzido pela razão Tm/Te).')+' Arredondamento a 0,1 antes da comparação.</p>';
}
function cmpHtml(){
  const c=cmpState(), inp=(k,lab,val,ph)=>'<label class="f"><span>'+lab+'</span><input type="text" inputmode="decimal" id="cmp-'+k.replace(/\./g,'-')+'" data-cmp="'+k+'" value="'+esc(val||'')+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>';
  let h='<section class="simbox" id="cmpbox"><div class="fhead"><h3>Comparar grandezas: q = 5 × q = 3</h3><div class="btns"><button class="ghost sm" data-cmprst="1">Restaurar exemplo</button></div></div><p class="muted small">Os mesmos dados calculados pelos dois critérios: Lavg, NE e NEN com q = 5 (NR-15) e Leq, NE e NEN com q = 3 (NHO-01).</p>'+
   '<div class="fields"><label class="f"><span>Entrada</span><select data-cmpsel="modo"><option value="nps"'+(c.modo==='nps'?' selected':'')+'>Leituras (nível e tempo)</option><option value="medio"'+(c.modo==='medio'?' selected':'')+'>Lavg e Leq já medidos</option></select></label>'+inp('te','Jornada Te (min)',c.te)+
   '<label class="cb"><input type="checkbox" data-cmpcb="rep"'+(c.rep?' checked':'')+'> A medição representa a jornada</label></div>';
  if(c.modo==='nps') h+='<div class="fields">'+c.r.map((x,i)=>inp('r.'+i+'.0','Nível '+(i+1)+' dB(A)',x[0])+inp('r.'+i+'.1','Tempo '+(i+1)+' (min)',x[1])).join('')+'</div>';
  else h+='<div class="fields">'+inp('l5','Lavg q = 5 (dB(A))',c.l5)+inp('l3','Leq q = 3 (dB(A))',c.l3)+inp('tm','Tempo medido Tm (min)',c.tm,'= Te se vazio')+'</div>';
  return h+'<div class="res" id="cmpres">'+cmpRes()+'</div></section>';
}
/* ---------- PROTÓTIPO: RUÍDO EM 5 PASSOS ---------- */
const RS_STEPS=[['criterio','Critério por período','O que vale em cada época?'],['campo','Levantamento em campo','Como medir?'],['metodo','Metodologia e cálculo','Qual norma e qual grandeza?'],['simular','Simular','Aplicar a regra aos meus dados'],['documentar','Documentar','Como registrar no PPP e no laudo?']];
const RS_MANUAL=[
 ['Até 28/04/1995','Acima de 80 dB(A)','NR-15, Anexo 1','Decreto 53.831/64','Laudo técnico','Sem obrigatoriedade de informação','1.1.6','IS SSS-501.19/71, ISS-132, SB-40, DISES BE 5235'],
 ['29/04/1995 a 13/10/1996','Acima de 80 dB(A)','NR-15, Anexo 1','Decreto 53.831/64','LTCAT ou demais demonstrações ambientais','Sem obrigatoriedade de informação','1.1.6','DSS-8030'],
 ['14/10/1996 a 05/03/1997','Acima de 80 dB(A)','NR-15, Anexo 1','Decreto 53.831/64; MP 1.523/96','LTCAT ou demais demonstrações ambientais','Informação sobre EPC','1.1.6','DSS-8030'],
 ['06/03/1997 a 02/12/1998','Acima de 90 dB(A)','NR-15, Anexo 1','Decreto 2.172/97','LTCAT ou demais demonstrações ambientais','Informação sobre EPC','2.0.1','DSS-8030'],
 ['03/12/1998 a 06/05/1999','Acima de 90 dB(A)','NR-15, Anexo 1','Decreto 2.172/97; Leis 9.528/97 e 9.732/98','LTCAT ou demais demonstrações ambientais','Informação sobre EPC e EPI','2.0.1','DSS-8030, DIRBEN-8030'],
 ['07/05/1999 a 18/11/2003','Acima de 90 dB(A)','NR-15, Anexo 1','Decreto 3.048/99','LTCAT (a IN 170/2024 retirou a exigência de histograma a partir de 11/10/2001)','Informação sobre EPC e EPI','2.0.1','DSS-8030, DIRBEN-8030'],
 ['19/11/2003 a 31/12/2003','Acima do LT de 85 dB(A)','NR-15 ou NHO-01','Decreto 3.048/99, red. Decreto 4.882/03','LTCAT ou demais demonstrações ambientais','Informação sobre EPC e EPI','2.0.1','DIRBEN-8030'],
 ['A partir de 01/01/2004','Acima do LT de 85 dB(A), em NEN','NHO-01 (INSS)','Decreto 3.048/99, red. Decreto 4.882/03; IN 99/2003; (+) art. 68, § 12 (Decreto 8.123/13)','LTCAT, se necessário','Informação sobre EPC e EPI','2.0.1','PPP'],
 ['(+) A partir de 01/01/2023','Acima do LT de 85 dB(A), em NEN','NHO-01 (INSS)','IN 128/2022, art. 292; Portaria MTP 313/2021 (red. Portaria MTP 1.010/2021)','LTCAT','Informação sobre EPC e EPI','2.0.1','PPP eletrônico (eSocial, S-2240)']];
const RS_HARM=[
 ['Até 05/03/1997','Decreto 53.831 (80 dB) e Decreto 83.080 (90 dB) vigentes juntos','O INSS aplica 80 dB(A), o mais favorável'],
 ['Até 05/03/1997','Limite previdenciário de 80 dB(A) abaixo do limite trabalhista de 85 dB(A)','Limiar de integração de 85 dB(A) despreza a faixa de 80 a 85 que enquadra'],
 ['Até 02/12/1998','Valores múltiplos de ruído no formulário: acima e abaixo do LT vão à Perícia Médica com histograma ou memória de cálculo (IN 128, art. 292, §2º, red. IN 170/2024)','Sem histograma, o período pode ficar sem enquadramento'],
 ['A partir de 19/11/2003','O decreto toma da NR-15 os limites (q = 5) e da Fundacentro só o método; o INSS exige o NEN da NHO-01 (q = 3). As NHO não fixam limites (Portaria Fundacentro 675/2021)','O mesmo ambiente pode enquadrar por um critério e não pelo outro'],
 ['19/11 a 31/12/2003','A IN cria transição que o decreto não prevê','INSS aceita NR-15 ou NHO-01'],
 ['A partir de 17/10/2013','O § 12 (Decreto 8.123) deixa de citar os limites da legislação trabalhista; a IN mantém o Quadro do Anexo 1','A IN sustenta a referência à NR-15 que o decreto retirou'],
 ['Todos','O INSS só aceita "NEN" escrito no PPP; "dosímetro" ou "dosimetria" não são técnica','Um PPP tecnicamente correto pode ser recusado pela forma como foi redigido']];
const RS_CK={
 'Antes da vistoria':['Função, setor, período e jornada do segurado (Te), com a fonte da jornada: controle de ponto, empresa ou observação','Layout, máquinas e fontes de ruído; turnos e ciclos de trabalho','Grupos homogêneos de exposição; em perícia por similaridade, o critério de escolha do paradigma','Documentos da empresa: LTCAT, PGR/PPRA, PPP e laudos anteriores'],
 'Equipamento':['Dosímetro configurado: critério 85 dB(A), q = 5, limiar 80 dB(A), circuito A, resposta lenta','Calibrador acústico e certificados de calibração do dosímetro e do calibrador válidos','Baterias carregadas; relógio do aparelho acertado'],
 'Medição':['Calibração antes da medição, anotando o valor','Microfone na zona auditiva (150 ± 50 mm do ouvido), do lado mais exposto','Jornada inteira ou período representativo com ciclos completos; na dúvida, a jornada inteira','Horário de início e fim, tempo efetivo e interrupções','Atividades e máquinas em operação; condição operacional habitual','Leituras instantâneas: pelo menos 3 por situação acústica, com o tempo de cada situação (cronômetro)','EPI usado (tipo e CA) e EPC existentes'],
 'Depois da medição':['Calibração final e desvio dentro do aceito pela norma (NHT-06: ± 1 dB; NHT-09: ± 0,5 dB)','Relatório do aparelho com parâmetros, dose, Lavg e histograma','Medição parcial: projetar a dose para a jornada (Te)','Fotos do posto e do posicionamento do microfone']};
function rsStep(){ const k=S.rstep||'criterio'; return RS_STEPS.some(s=>s[0]===k)?k:'criterio'; }
function rsNav(cur){
  return '<nav class="rsnav" aria-label="Passos">'+RS_STEPS.map(([k,t,q],i)=>'<button data-rstep="'+k+'" class="'+(k===cur?'on':'')+'" aria-current="'+(k===cur?'step':'false')+'"><b>'+(i+1)+'</b><span>'+t+'</span><small>'+q+'</small></button>').join('')+'</nav>';
}
function rsPager(cur){ const i=RS_STEPS.findIndex(s=>s[0]===cur), p=RS_STEPS[i-1], n=RS_STEPS[i+1];
  return '<div class="rspager">'+(p?'<button class="ghost" data-rstep="'+p[0]+'">← '+(i)+'. '+p[1]+'</button>':'<span></span>')+(n?'<button data-rstep="'+n[0]+'">'+(i+2)+'. '+n[1]+' →</button>':'')+'</div>'; }
function tbl(head, rows, cls){ return '<div class="scrollx"><table class="pt'+(cls?' '+cls:'')+'"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,k)=>'<td'+(k===0?' class="mono"':'')+'>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'; }
function rsCriterio(a){
  const jur=(a.juris||[]).map(j=>TESES[j.slice(2)]).filter(Boolean);
  return '<p class="lead">O ruído enquadra com 25 anos de exposição, em três limites sucessivos: acima de 80 dB(A) até 05/03/1997, acima de 90 dB(A) até 18/11/2003 e NEN acima de 85 dB(A) desde 19/11/2003.</p>'+
   '<h3>Quadro-resumo por período</h3><p class="fine">Formato do Manual de Aposentadoria Especial do INSS (2018, Quadro 17); acréscimos marcados com (+).</p>'+
   tbl(['Período','Enquadramento','Metodologia','Legislação','Demonstrações ambientais','Equipamento de proteção','Código','Formulários'], RS_MANUAL.map(r=>r.map(esc)), 'manual')+
   '<div class="tri"><section class="col perito"><h4>Nota do especialista</h4><ul>'+['NR-15, Anexo 1, com q = 5, em todos os períodos.','Até 18/11/2003, compara-se o Lavg da jornada.','A partir de 19/11/2003, o NEN com q = 5: NEN = Lavg + 16,61 · log(Te/480).','Dosímetro: critério 85 dB(A), q = 5, limiar 80 dB(A).','Arredondamento a 0,1 dB antes da comparação.','EPI e EPC: o laudo informa a proteção e a sua eficácia (Lei 8.213, art. 58, § 2º; Decreto 3.048, art. 68, § 5º). Efeito sobre o enquadramento: posição em aberto.'].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><p class="fine">Fundamentos: Decreto 4.882/03, art. 68, § 11 (\"limites de tolerância\" da legislação trabalhista); IN 128/2022, art. 292, IV, a; Portaria Fundacentro 675/2021, art. 2º; Manual INSS 2018, Quadro 17; NHT-06 e NHT-09.</p></section>'+
   '<section class="col inss"><h4>INSS · IN 128/2022, art. 292</h4><ul>'+a.inss.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section></div>'+
   '<details><summary>EPI e EPC: o que diz cada norma (por hierarquia)</summary><p class="small">Nenhuma lei ou decreto diz que o EPI \"não descaracteriza\" o ruído: essa regra é do STF (Tema 555), um critério jurídico, incorporado pela IN 128.</p>'+
   tbl(['Nível','Norma','O que diz'],[
    ['Constituição','Art. 201, § 1º, II (EC 103/2019)','Aposentadoria especial para atividades com \"efetiva exposição\" a agentes prejudiciais à saúde'],
    ['Lei','Lei 8.213/91, art. 58, § 2º','O laudo informa a tecnologia de proteção coletiva ou individual que diminua a intensidade a limites de tolerância e recomenda a sua adoção'],
    ['Lei','Lei 8.213/91, art. 57, §§ 6º e 7º','Contribuição adicional de 12, 9 ou 6 pontos conforme a atividade permita a aposentadoria especial; só sobre a remuneração do exposto'],
    ['Decreto','Decreto 3.048/99, art. 68, § 5º','O laudo traz a tecnologia de proteção coletiva ou individual e a sua eficácia'],
    ['Decreto','Decreto 3.048/99, art. 202, §§ 1º e 2º','Adicional de 12, 9 ou 6 pontos se a atividade ensejar aposentadoria especial'],
    ['IN','IN 128/2022, arts. 290 e 291','EPI considerado desde 03/12/1998, se comprovadamente eliminar ou neutralizar; no ruído, a declaração de EPI eficaz não descaracteriza'],
    ['Receita','ADI RFB 2/2019; IN RFB 2.110/2022, arts. 231 e 232','Cobra o adicional com ruído acima do limite, mesmo com EPI eficaz']].map(r=>r.map(esc)))+
   '<ul><li><b>STF, Tema 555 (ARE 664.335, 04/12/2014):</b> sem direito se o EPI neutralizar; no ruído, a declaração no PPP não descaracteriza. Não decidiu sobre a contribuição adicional da empresa.</li><li><b>STJ, Tema 1090 (REsp 2.082.072, 09/04/2025):</b> EPI eficaz no PPP descaracteriza, em princípio; ônus do segurado; dúvida a favor do segurado; ruído excepcionado.</li><li><b>Contribuição de 6%:</b> CARF majoritariamente a favor da Receita; TRF4 (1ª Turma, out./2025) afastou o adicional com prova técnica de EPI eficaz; ADI 7773 (CNI) no STF, suspensa para conciliação (jul./2026).</li><li><b>Trabalhista:</b> a NR-15 (15.4.1, b) admite neutralização pelo EPI.</li></ul></details>'+
   '<details><summary>Onde as normas não se harmonizam ('+RS_HARM.length+' pontos)</summary>'+tbl(['Período','Desarmonia','Efeito prático'], RS_HARM.map(r=>r.map(esc)))+'</details>'+
   '<details><summary>Contexto jurídico (não é critério técnico)</summary><p class="fine">Contexto para entender as discussões em juízo; não é critério técnico.</p><ul>'+jur.map(t=>'<li><b>'+t.trib+', '+t.num+'</b> — '+esc(t.tese)+'</li>').join('')+'</ul></details>';
}
function rsCampo(){
  S.rck=S.rck||{}; let n=0, done=0;
  const h=Object.entries(RS_CK).map(([g,items])=>'<section class="ckgrp"><h4>'+g+'</h4>'+items.map((t,i)=>{ const id=g+'|'+i; n++; if(S.rck[id]) done++; return '<label class="cb ck"><input type="checkbox" data-rck="'+esc(id)+'"'+(S.rck[id]?' checked':'')+'> <span>'+esc(t)+'</span></label>'; }).join('')+'</section>').join('');
  return '<p class="lead">Roteiro para a vistoria, pensado para uso no tablet. O resultado só vale se a medição representar a jornada do segurado.</p><p class="small"><b id="ckcount">'+done+' de '+n+'</b> itens conferidos. <button class="ghost sm" data-rckclr="1">Limpar</button></p><div class="ckwrap">'+h+'</div>'+
   '<details><summary>Jornada representativa: o que dizem as normas</summary>'+tbl(['Norma','Jornada','Medição mais curta que a jornada'],[
    ['NR-15, Anexo 1 (1978)','\"Máxima exposição diária permissível\"; dose soma os períodos \"durante a jornada de trabalho\"','Não trata de amostragem'],
    ['NHT-06 R/E (1985)','Ciclo de exposição e situações acústicas; tempos por informação da empresa confirmada em campo','Pelo menos 3 leituras por situação; dose montada pelos tempos de cada situação'],
    ['NHT-09 R/E (1986)','\"Como regra\", amostragem de toda a jornada','Número inteiro de ciclos; dúvida leva à jornada inteira; dose extrapolada por regra de três'],
    ['NHO-01 (2001)','NE é o \"nível médio representativo da exposição ocupacional diária\"','Ciclos suficientes; rotinas compostas; projetar a dose para a jornada diária efetiva']].map(r=>r.map(esc)))+'</details>';
}
function rsTimeline(){
  const x=y=>((y-1975)/(2027-1975)*100).toFixed(2)+'%', w=(a,b)=>((b-a)/(2027-1975)*100).toFixed(2)+'%';
  const bar=(cls,a,b,txt)=>'<div class="tlb '+cls+'" style="left:'+x(a)+';width:'+w(a,b)+'"><span>'+txt+'</span></div>';
  const ticks=[1980,1985,1990,1995,2000,2005,2010,2015,2020,2025];
  return '<div class="ntl" role="img" aria-label="Linha do tempo das normas de ruído">'+
   '<div class="ntl-row"><span class="ntl-lab">Limite previdenciário</span><div class="ntl-track">'+bar('lim80',1975,1997.17,'acima de 80 dB(A)')+bar('lim90',1997.17,2003.88,'acima de 90')+bar('lim85',2003.88,2027,'NEN acima de 85 dB(A)')+'</div></div>'+
   '<div class="ntl-row"><span class="ntl-lab">Limite de tolerância</span><div class="ntl-track">'+bar('nr15',1978.44,2027,'NR-15, Anexo 1 · 85 dB(A) / 8 h · q = 5')+'</div></div>'+
   '<div class="ntl-row"><span class="ntl-lab">Método · leituras</span><div class="ntl-track">'+bar('met',1985,2001,'NHT-06 · q = 5')+bar('met2',2001,2027,'NHO-01 · q = 3')+'</div></div>'+
   '<div class="ntl-row"><span class="ntl-lab">Método · dosímetro</span><div class="ntl-track">'+bar('met',1986,2001,'NHT-09 · q = 5')+bar('met2',2001,2027,'NHO-01 · NE e NEN')+'</div></div>'+
   '<div class="ntl-row ntl-axis"><span class="ntl-lab"></span><div class="ntl-track">'+ticks.map(t=>'<i style="left:'+x(t)+'">'+t+'</i>').join('')+'</div></div></div>';
}
const NORMAS_CARDS=[
 {n:'NR-15, Anexo 1', p:'Limite de tolerância', lim:true, f:[
  ['Publicação','Portaria MTb 3.214, de 08/06/1978 (DOU 06/07/1978)'],
  ['Revogação','Vigente'],
  ['Instrumento','Medidor de nível de pressão sonora, circuito A, resposta lenta'],
  ['q / limiar','5 · Quadro a partir de 85 dB(A)'],
  ['Dose','D = C1/T1 + C2/T2 + … + Cn/Tn','fx','Item 6; Ti do Quadro, com o nível imediatamente superior quando o nível não consta dele (item 4)'],
  ['Lavg (q = 5)','Lavg = 85 + 16,61 · log(D · 480 / T)','fx','A NR-15 não traz fórmula de nível; a expressão decorre do q = 5 do Quadro. T = tempo avaliado, em minutos']]},
 {n:'NHT-06 R/E', p:'Método · leituras instantâneas', f:[
  ['Publicação','Fundacentro, 1985 (série técnica experimental)'],
  ['Revogação','Cancelada e substituída pela NHO-01 (2001)'],
  ['Instrumento','Medidor de leitura instantânea, 3 leituras por situação acústica'],
  ['q / limiar','5 · 80 dB(A) (Apêndice 1: 85 dB(A))'],
  ['Dose','D = Σ Ci / Ti','fx','Média de cada situação arredondada ao inteiro; Ti do Quadro do Anexo 1 (nota do especialista); dose em décimos'],
  ['Lavg (q = 5)','Lavg = 85 + 16,61 · log(D · 480 / T)','fx','A NHT-06 conclui pela dose e não traz fórmula de nível; a expressão decorre do q = 5. T em minutos']]},
 {n:'NHT-09 R/E', p:'Método · dosímetro', f:[
  ['Publicação','Fundacentro, texto de setembro/1985, publicado em 1986 (Revista Brasileira de Saúde Ocupacional, nº 53)'],
  ['Revogação','Cancelada e substituída pela NHO-01 (2001)'],
  ['Instrumento','Dosímetro com 5 dB por dobro de dose, como a NR-15'],
  ['q / limiar','5 · 80 dB(A) (Apêndice 1)'],
  ['Dose','D = CD / 100','fx','CD = contagem do visor, em %. A dose é o critério da norma (item IV). Amostra menor que a jornada: CD da jornada = CD · Te / TM (Apêndice 2, regra de três)'],
  ['Lavg (q = 5)','"Leq" = 80 + 16,61 · log(0,16 · CD / TM)','fx','Apêndice 3, TM em horas. Dá o mesmo valor que 85 + 16,61 · log(D · 480 / T), com T em minutos; o nome "Leq" vem da definição de energia do item III.8, mas o número é o Lavg']]},
 {n:'NHO-01', p:'Método · dosímetro ou integrador', f:[
  ['Publicação','Fundacentro, 2001'],
  ['Revogação','Vigente (cancelou as NHT-06, 07 e 09)'],
  ['Instrumento','Dosímetro (preferencial) ou medidor integrador'],
  ['q / limiar','3 (critério da própria NHO) · 80 dB(A)'],
  ['Dose','D = Σ Cn / Tn, com Tn = 480 / 2^((L − 85)/3)','fx','Tabela 1 da NHO-01; dose em %'],
  ['NE e NEN','NE = 10 · log(480/TE · D/100) + 85; NEN = NE + 10 · log(TE/480)','fx','q = 3. A NHO-01 só cita o termo Lavg (Nível Médio) na terminologia'],
  ['Lavg (q = 5)','Lavg = 85 + 16,61 · log(D5 · 480 / T)','fx','Nota do especialista: para o Lavg, a dose D5 tem de ser apurada com q = 5 (dosímetro configurado em q = 5 ou Ti do Quadro). A dose da NHO-01 (q = 3) não serve para essa fórmula']]}];
function ncardHtml(c){ return '<article class="ncard'+(c.lim?' nlim':'')+'"><header><b>'+esc(c.n)+'</b><span>'+esc(c.p)+'</span></header><dl>'+c.f.map(([k,v,fx,nt])=>'<dt>'+esc(k)+'</dt><dd>'+(fx?'<code class="fx">'+esc(v)+'</code>':esc(v))+(nt?'<small>'+esc(nt)+'</small>':'')+'</dd>').join('')+'</dl></article>'; }
function rsMetodo(){
  return '<div class="keynote"><b>As normas se complementam.</b> A NR-15 dá o limite; as NHT e a NHO definem o método de medição. A data da medição define o método, e o limite é sempre o do Anexo 1 da NR-15 (nota do especialista; as NHO não fixam limites, Portaria Fundacentro 675/2021).</div>'+
   '<h3>O que existia em cada época</h3>'+rsTimeline()+
   '<h3>As quatro normas, nos mesmos termos</h3><div class="ncards">'+NORMAS_CARDS.map(ncardHtml).join('')+'</div>'+
   '<h3>O que comparar em cada período (q = 5)</h3>'+tbl(['Período','Grandeza','Limite'],[['Até 05/03/1997','Lavg da jornada','Acima de 80 dB(A)'],['06/03/1997 a 18/11/2003','Lavg da jornada','Acima de 90 dB(A)'],['A partir de 19/11/2003','NEN = Lavg + 16,61 · log(Te/480)','Acima de 85 dB(A)']].map(r=>r.map(esc)))+
   '<details><summary>Grandezas: Lavg, Leq, NE, NEN e TWA</summary>'+tbl(['Sigla','O que é','q','Normalizado para 8 h?','Uso'],[
    ['Leq','Média por igual energia no período medido','3','Não','Não serve para q = 5'],
    ['Lavg','Nível médio do período medido, com o q escolhido','5 ou 3','Não','Até 18/11/2003, se representa a jornada'],
    ['NE','Nível médio representativo da exposição diária','O da média','Não','Base do NEN'],
    ['NEN','NE convertido para 8 h','O da média','Sim','A partir de 19/11/2003'],
    ['TWA','Dose expressa como nível de 8 h (OSHA)','Configurável','Sim','= NEN com q = 5 só com critério 85 e jornada inteira']].map(r=>r.map(esc)))+'<p class="formula">NEN (q = 5) = Lavg + 16,61 · log(Te/480) = 85 + 16,61 · log(D)<br>NEN (q = 3) = NE + 10 · log(Te/480)</p></details>'+
   '<details><summary>Pontos de atenção</summary><ul><li>NHT-09 (até 2001): o "Leq" do Apêndice 3 não é o Leq de energia (q = 3) da definição do item III.8. A fórmula usa 16,61, ou seja, q = 5 e limiar de 80 dB(A): o resultado é o mesmo número que hoje se chama Lavg e se compara com o limite do período.</li><li>NHT-06 (até 2001): a ordem é arredondar a média ao inteiro e só depois buscar o Ti no Quadro do Anexo 1, subindo para o nível imediatamente superior apenas quando o inteiro não consta do Quadro. Aplicar o item 4 direto sobre 88,4 dB(A) leva a 89 dB(A) (4 h 30 min); o correto é 88 dB(A) (5 h). Já 97 dB(A), ausente do Quadro, usa o Ti de 98 dB(A) (1 h 15 min).</li><li>A tabela de Ti do corpo da NHT-06 difere levemente do Quadro (88 dB(A): 5 h 15 min × 5 h). O limite é o do Quadro; a NHT dá o método (nota do especialista).</li><li>Leq (q = 3) da empresa não se compara com o critério q = 5: peça o Lavg ou a dose.</li><li>TWA de medição curta conta o tempo não medido como silêncio: projete a dose para Te.</li><li>Dosímetro no padrão OSHA (critério 90 dB(A)) dá dose e TWA em outra base.</li><li>Jornada acima de 480 min aumenta o NEN; abaixo, reduz.</li><li>Horas extras: nenhuma norma técnica trata delas; pela lógica de dose, a hora extra habitual entra em Te (ponto em aberto).</li></ul></details>';
}
function uRefresh(){ const box=$('#ures'); if(!box) return; const r=uCalc(); box.innerHTML=uRes(); uSync(r); const rs=$('#res-s'); if(rs) rs.innerHTML=resTable(simRow()); const fl=$('#rs-d-lavg'); if(fl&&r&&!r.err&&r.lavg!==null) fl.value=String(r1(r.lavg)).replace('.',','); const ft=$('#rs-d-te'); if(ft&&r&&!r.err&&r.te) ft.value=r.te; }
/* ---------- SIMULADOR ÚNICO ---------- */
const U_DEF={per:'todos', quando:'desde2001', tipo:'leituras', te:'480', dose:'', tm:'', lavg:''};
function uState(){ if(!S.u) S.u=JSON.parse(JSON.stringify(U_DEF)); if(!S.u.per) S.u.per='todos'; return S.u; }
const U_PER=[['p1','Até 05/03/1997','Lavg','80'],['p2','06/03/1997 a 18/11/2003','Lavg','90'],['p3','A partir de 19/11/2003','NEN','85']];
function uExtemp(u){ if(u.per==='todos') return ''; const depois=u.quando==='desde2001'; if(u.per==='p1'&&depois) return 'posterior'; if(u.per==='p3'&&!depois) return 'anterior'; return ''; }
function uMetodo(u){ const ant=u.quando==='ate2001';
  if(u.tipo==='leituras') return ant?['nht06q','NHT-06 R/E (1985) para obter o nível: média ao inteiro; depois o Quadro do Anexo 1 da NR-15 para o Ti, com o nível imediatamente superior quando o nível não consta do Quadro; dose em décimos']:['nr15','NR-15, Anexo 1: média a 0,1 dB, Ti do Quadro com o nível imediatamente superior (item 4), limiar de 80 dB(A)'];
  if(u.tipo==='dose') return ant?['nht09','NHT-09 R/E (1986): o critério é a dose; o nível vem do Apêndice 3, "Leq" = 80 + 16,61 · log(0,16 · CD / TM), que com q = 5 equivale ao Lavg; limiar 80 dB(A)']:['dose5','NR-15 com q = 5 (nota do especialista): Lavg = 85 + 16,61 · log(D · 480 / Tm), limiar 80 dB(A)'];
  return ['lavg','Lavg (q = 5) informado no laudo ou no PPP']; }
function uCalc(){
  const u=uState(), te=num(u.te); if(te===null||te<=0) return {err:'Informe a jornada Te em minutos.'};
  const [met]=uMetodo(u);
  if(u.tipo==='leituras'){ const c=JSON.parse(JSON.stringify(liState())); c.met=met; c.te=String(te); const r=liCalc(c); if(r.err) return r; return {lavg:r.lavg, ne:r.ne, nen:r.nen, dose:r.D, doseTxt:r.semDose?'não calculada':(r.nht?brn0(r.Dshow)+' ('+brn0(Math.round(r.Dshow*100))+'%)':brn0(Math.round(r.D*1000)/10)+'%'), te:r.base, tm:r.T, over:r.over, li:r}; }
  if(u.tipo==='dose'){ const D=num(u.dose), tm=num(u.tm)||te; if(D===null||D<=0) return {err:'Informe a dose (%) e o tempo de medição.'};
    const lavg=85+16.61*log10(D/100*480/tm); const ne=lavg; const nen=ne+16.61*log10(te/480); const Dj=D/100*te/tm;
    return {lavg, ne, nen, dose:Dj, doseTxt:brn0(Math.round(Dj*1000)/10)+'%'+(tm!==te?' (projetada para a jornada, amostra representativa)':''), te, tm}; }
  const L=num(u.lavg); if(L===null) return {err:'Informe o Lavg (q = 5).'};
  return {lavg:L, ne:L, nen:L+16.61*log10(te/480), dose:Math.pow(2,(L-85)/5)*te/480, doseTxt:brn0(Math.round(Math.pow(2,(L-85)/5)*te/480*1000)/10)+'%', te, tm:te};
}
function uSync(r){ if(!r||r.err||r.lavg===null) return; const row=simRow(); if(row.manual) return; row.d=row.d||{}; row.d.mr='lavg'; row.d.lavg=String(r1(r.ne!=null?r.ne:r.lavg)); row.d.te=String(r.te); } /* NE da jornada: o motor aplica a jornada Te ao valor recebido */
function uRes(){
  const u=uState(), r=uCalc(); if(r.err) return '<p class="note">'+esc(r.err)+'</p>';
  if(r.lavg===null) return (r.over?'<div class="verdict v-c"><b>Nível acima de 115 dB(A)</b><p>Pela NHT-06 a dose não é calculada: registrar \"Situação de Emergência\" (NR-15, Anexo 1, itens 5 e 7).</p></div>':'<p class="note">Sem dose: leituras abaixo do limiar.</p>');
  const kv=(k,v,sm)=>'<div><span>'+k+'</span><b>'+v+'</b>'+(sm?'<small>'+sm+'</small>':'')+'</div>';
  const ver=(v,lim)=>r1(v)>lim?'<span class="pill pe">Enquadra</span>':'<span class="pill pn">Não enquadra</span>';
  let h=(r.over?'<div class="verdict v-c"><b>Nível acima de 115 dB(A)</b><p>NR-15, Anexo 1, itens 5 e 7: exposição não permitida sem proteção adequada.</p></div>':'')+
   '<div class="kv">'+kv('Lavg do período medido',f1(r.lavg)+' dB(A)',r.tm+' min')+kv('NE da jornada',f1(r.ne)+' dB(A)',r.te+' min')+kv('NEN (8 h, q = 5)',f1(r.nen)+' dB(A)')+kv('Dose da jornada',r.doseTxt)+'</div>'+
   '<h4 class="sub">'+(u.per==='todos'?'Se este resultado representar a exposição em…':'Período analisado e limite da época')+'</h4>'+
   '<div class="scrollx"><table class="pt uper"><thead><tr><th>Período</th><th>Compara</th><th>Resultado</th></tr></thead><tbody>'+
   U_PER.map(([k,t,g,lim])=>{ const v=g==='NEN'?r.nen:r.ne; return '<tr class="'+(u.per==='todos'?'':k===u.per?'sel':'dim')+'"><td class="mono">'+t+'</td><td>'+g+' '+f1(v)+' × '+lim+' dB(A)</td><td>'+ver(v,+lim)+'</td></tr>'; }).join('')+'</tbody></table></div>'+uExtNote(u)+
   '<p class="fine">Nota do especialista (q = 5). O quadro \"Enquadrar um período\", abaixo, já recebeu este Lavg e esta jornada: informe as datas e o EPI.</p>';
  const teU=num(u.te);
  if(r.li&&teU&&r.li.T>teU) h+='<p class="note warn">As situações somam '+r.li.T+' min, mais que a jornada Te de '+teU+' min. Confira os tempos de cada situação ou a jornada.</p>';
  if(r.li&&teU&&r.li.T<teU) h+='<p class="note">As situações somam '+r.li.T+' min, menos que a jornada Te de '+teU+' min: o restante foi tratado como abaixo do limiar.</p>';
  if(r.li) h+=pesoNota(r.li.sit.map((x,i)=>[x.n||('Situação '+(i+1)), isFinite(x.ti)?x.fr:0]), r.li.D)+'<details><summary>Ver o cálculo por situação acústica e o peso de cada uma na dose</summary>'+liResFrom(r.li)+'</details>';
  return h;
}
function liResFrom(r){ return '<div class="scrollx"><table class="pt"><thead><tr><th>Situação</th><th>Média</th><th>Ci</th><th>Ti</th><th>Ci/Ti</th><th>Peso na dose</th></tr></thead><tbody>'+r.sit.map(x=>'<tr><td>'+esc(x.n)+'</td><td>'+(r.nht?String(x.m):f1(x.m))+'</td><td>'+x.t+' min</td><td>'+(isFinite(x.ti)?Math.round(x.ti)+' min':'não soma')+'</td><td>'+(isFinite(x.ti)?brn0(Math.round(x.fr*1000)/1000):'0')+'</td>'+pesoCel(isFinite(x.ti)?x.fr:0, r.D)+'</tr>').join('')+'</tbody></table></div>'; }
function uExtNote(u){ const x=uExtemp(u);
  const base='<b>Laudo extemporâneo.</b> O limite é o do período analisado; a medição segue as normas vigentes na data da avaliação ambiental (IN 128/2022, art. 289). O INSS aceita LTCAT emitido antes ou depois do período desde que a empresa declare que não houve alteração no ambiente ou na organização do trabalho: leiaute, máquinas e equipamentos, proteção coletiva, níveis de ação (art. 279).';
  if(x==='posterior') return '<div class="note ext">'+base+' Nota do especialista: para comparar com o limite de 80 dB(A), o resultado precisa estar em q = 5 (Lavg); se o laudo trouxer só o NEN da NHO-01 (q = 3), peça a dose em q = 5 ou o histograma.</div>';
  if(x==='anterior') return '<div class="note ext">'+base+' Medição anterior a 2001 usada para período a partir de 19/11/2003: o INSS exige o NEN da NHO-01 para avaliações a partir de 01/01/2004 (art. 289, parágrafo único), e o laudo antigo tende a ser questionado.</div>';
  return ''; }
function uHtml(){
  const u=uState(), [,metTxt]=uMetodo(u);
  const seg=(k,opts)=>'<div class="seg" role="group">'+opts.map(([v,t])=>'<button type="button" data-useg="'+k+'" data-v="'+v+'" class="'+(u[k]===v?'on':'')+'" aria-pressed="'+(u[k]===v)+'">'+t+'</button>').join('')+'</div>';
  const inp=(k,lab,ph)=>'<label class="f"><span>'+lab+'</span><input type="text" inputmode="decimal" id="u-'+k+'" data-uf="'+k+'" value="'+esc(u[k]||'')+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>';
  let fields='';
  if(u.tipo==='leituras'){ const c=liState(); const li=(k,lab,val,ph,dec)=>'<label class="f"><span>'+lab+'</span><input type="text" '+(dec?'inputmode="decimal" ':'')+'id="li-'+k.replace(/\./g,'-')+'" data-li="'+k+'" value="'+esc(val||'')+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>';
    fields='<div class="lirows">'+c.s.map((x,i)=>'<div class="fields">'+li('s.'+i+'.n','Situação '+(i+1),x.n,'Ex.: operação da prensa')+li('s.'+i+'.l','Leituras dB(A)',x.l,'88; 89; 88,5')+li('s.'+i+'.t','Tempo na jornada (min)',x.t,'',1)+'</div>').join('')+'</div>'; }
  else if(u.tipo==='dose') fields='<div class="fields">'+inp('dose','Dose do dosímetro (%) · q = 5')+inp('tm','Tempo de medição (min)','= Te se vazio')+'</div>';
  else fields='<div class="fields">'+inp('lavg','Lavg dB(A) · q = 5')+'</div>';
  return '<section class="simbox" id="ubox"><div class="fhead"><h3>1. Calcular a exposição</h3><button class="ghost sm" data-ursr="1">Restaurar exemplo</button></div>'+
   '<div class="qgrid"><div class="q"><span class="ql">Período a ser analisado <small>define o limite</small></span>'+seg('per',[['todos','Todos'],['p1','Até 05/03/1997'],['p2','06/03/1997 a 18/11/2003'],['p3','Desde 19/11/2003']])+'</div><div class="q"><span class="ql">Quando foi feita a medição? <small>define o método (IN 128, art. 289)</small></span>'+seg('quando',[['ate2001','Antes da NHO-01 (até 2001)'],['desde2001','Com a NHO-01 (2001 em diante)']])+'</div><div class="q"><span class="ql">O que você tem em mãos?</span>'+seg('tipo',[['leituras','Leituras instantâneas'],['dose','Dose do dosímetro'],['lavg','Lavg calculado']])+'</div>'+inp('te','Jornada Te (min)')+'</div>'+
   '<p class="mnote"><b>Método aplicado:</b> '+esc(metTxt)+'</p>'+fields+'<div class="res" id="ures" aria-live="polite">'+uRes()+'</div></section>';
}
function rsSimular(a){
  const r=uCalc(); uSync(r);
  return '<p class="lead">Informe o período analisado e quando foi feita a medição: o período define o limite e a data da medição define o método, o que cobre também o laudo extemporâneo. A ferramenta mostra Lavg, NE e NEN. Depois, enquadre o período com datas e EPI.</p>'+uHtml()+
   simHtml(a).replace('<h3>Simular enquadramento</h3>','<h3>2. Enquadrar um período</h3>').replace('<p class="muted small">','<p class="fine rslink">'+(simRow().manual?'Você editou a medição abaixo; ela não acompanha mais o cálculo do quadro 1. <button class="linkbtn" data-relink="1">Voltar a usar o Lavg do quadro 1</button>':'Lavg e jornada abaixo vêm do cálculo do quadro 1. Se você editar, eles deixam de acompanhar o quadro 1.')+'</p><p class="muted small">')+
   '<details class="cmpdet"><summary>Comparar com outros critérios (q = 3, NHT-06 × NR-15, fórmula)</summary>'+cmpHtml()+'</details>';
}
function rsDocumentar(){
  return '<p class="lead">PPP em papel para períodos até 31/12/2022; exclusivamente eletrônico (eSocial, S-2240) a partir de 01/01/2023 (Portaria MTP 313/2021, red. Portaria MTP 1.010/2021; Portaria MTP 334/2022).</p><h3>PPP em papel, seção 15</h3>'+
   tbl(['Período','15.3 Fator de risco','15.4 Intensidade (até 15 caracteres)','15.5 Técnica (até 40 caracteres)'],[
    ['Até 05/03/1997','Ruído contínuo ou intermitente','Lavg em dB(A)','NR-15 Anexo 1 - Lavg q=5'],
    ['06/03/1997 a 18/11/2003','Ruído contínuo ou intermitente','Lavg em dB(A)','NR-15 Anexo 1 - Lavg q=5'],
    ['A partir de 19/11/2003','Ruído contínuo ou intermitente','NEN 87,3 dB(A)','NHO-01 Fundacentro - NEN']].map(r=>r.map(esc)))+
   '<ul><li><b>13.7 Ocorrência GFIP/eSocial:</b> 04 quando houver enquadramento (25 anos).</li><li><b>15.7 EPI eficaz:</b> informar a partir de 03/12/1998, com o CA (15.8); para ruído não afasta o enquadramento.</li><li>Nunca escrever só \"dosímetro\", \"dosimetria\" ou \"decibelímetro\" no 15.5.</li><li>Qualquer mudança nos campos 15.2 a 15.8 abre nova linha de período.</li></ul>'+
   '<p class="note"><b>Em aberto:</b> o INSS exige o NEN da NHO-01 (q = 3) a partir de 2004; a nota do especialista usa q = 5. Opções: NHO-01 no PPP e q = 5 no laudo; NEN q = 5 no PPP; ou os dois valores, identificados.</p>'+
   '<h3>O laudo deve trazer</h3><ul>'+['Norma e versão seguidas, com fator q, critério e limiar do dosímetro','Tempo de medição, jornada (Te) e por que a amostra representa a jornada','Resultado na grandeza do período (Lavg até 18/11/2003; NEN depois), a 0,1 dB','Calibração antes e depois, com o desvio','Maior nível observado e sua frequência','EPI informado e a observação de que não altera a conclusão para ruído','Períodos por similaridade, com o critério de semelhança'].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+esocialHtml(agById('ruido'))+quesitosHtml('ruido','Roteiro de quesitos — aposentadoria especial');
}
/* eSocial, Tabela 24: código do agente no S-2240 (sugestão do benchmarking) */
function esocialChip(a){ const L=typeof ESOCIAL24!=='undefined'&&ESOCIAL24[a.id]; return 'eSocial: '+(L?L.map(x=>x[0]).join(', '):'09.01.001 ou 05.01.001'); }
/* Saúde por agente químico (dados/saude.js): vias, órgãos-alvo, efeitos, doenças com CID-10, IARC e vigilância. Informação de consulta, não diagnóstico. */
function saudeHtml(a){
  if(typeof SAUDE==='undefined') return ''; const s=SAUDE[a.id]; if(!s) return '';
  const lst=v=>Array.isArray(v)?v.filter(Boolean):(v?[v]:[]);
  const cel=L=>L.length>1?'<ul class="sm-list">'+L.map(x=>'<li>'+x+'</li>').join('')+'</ul>':L.join('');
  const linha=(rot,v)=>{ const L=lst(v).map(x=>esc(String(x))); return L.length?'<tr><th>'+rot+'</th><td>'+cel(L)+'</td></tr>':''; };
  const doen=lst(s.doencas).map(d=>Array.isArray(d)?esc(d[0])+(d[1]?' <small>(<span class="mono">'+esc(d[1])+'</span>'+(d[2]?' · '+esc(d[2]):'')+')</small>':''):esc(String(d)));
  const ROT_F=[[/pubchem/,'PubChem'],[/niosh/,'NIOSH'],[/ToxFAQ|atsdr/i,'ATSDR'],[/in\.gov\.br/,'DOU'],[/gov\.br\/trabalho/,'NR-07 (MTE)'],[/iarc/i,'IARC'],[/who\.int/,'OMS']];
  const fontes=lst(s.fontes).map(f=>{ const u=Array.isArray(f)?f[1]:String(f), r=Array.isArray(f)?f[0]:((ROT_F.find(([re])=>re.test(u))||[0,''])[1]||(u.match(/\/\/([^/]+)/)||[0,u])[1]); return /^https:\/\//.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(r)+' ↗</a>':esc(r||u); });
  return '<details class="saude"><summary>Saúde: vias de absorção, órgãos-alvo, efeitos e doenças (CID-10)</summary><div class="scrollx"><table class="pt kvt"><tbody>'+
   linha('Vias de absorção',s.vias)+linha('Órgãos-alvo',s.orgaos)+linha('Efeitos',s.efeitos)+
   (doen.length?'<tr><th>Doenças relacionadas</th><td>'+cel(doen)+'</td></tr>':'')+
   linha('IARC',s.iarc)+linha('LINACH',s.linach)+linha('Vigilância da saúde',s.vigilancia)+
   '</tbody></table></div>'+(lst(s.notas).length?'<p class="small">'+lst(s.notas).map(x=>esc(String(x))).join(' ')+'</p>':'')+
   '<p class="fine">Informação de consulta, resumida de fontes técnicas: não é diagnóstico nem estabelece nexo causal, que dependem de avaliação médica. As doenças listadas são uma seleção da Lista A da LDRT (Portaria GM/MS nº 1.999/2023, com o anexo substituído pela Portaria GM/MS nº 5.674/2024); para a lista completa, consulte o texto oficial.'+(fontes.length?' Fontes: '+fontes.join(' · ')+'.':'')+'</p></details>';
}
function esocialHtml(a){
  const L=ESOCIAL24[a.id], F=ESOCIAL24_FONTE, fonte='<p class="fine">Fonte: <a href="'+esc(F.url)+'" target="_blank" rel="noopener">'+esc(F.rot)+' ↗</a>, conferida em '+brData(F.conf)+'.</p>';
  const corpo=!L?'<p>Agente fora do Anexo IV do Decreto 3.048/99: não tem código próprio na Tabela 24. Use <b>05.01.001</b> só se o agente foi incluído por decisão judicial ou administrativa; sem isso, o código é <b>09.01.001</b> (ausência de agente nocivo do Anexo IV).</p>'
    :'<div class="scrollx"><table class="pt"><thead><tr><th>Código</th><th>Descrição</th></tr></thead><tbody>'+L.map(([c,d])=>'<tr><td class="mono">'+esc(c)+'</td><td>'+esc(d)+'</td></tr>').join('')+'</tbody></table></div><p class="fine">Use o código que corresponde ao agente e à atividade descritos no LTCAT, não só pela semelhança do nome. O código no S-2240 informa a exposição; não comprova, sozinho, o direito à aposentadoria especial.</p>';
  return '<details class="esoc"><summary>eSocial (S-2240): Tabela 24 — descrição e como usar o código</summary>'+corpo+fonte+'</details>';
}
/* roteiro de quesitos (dados/quesitos.js): lista numerada com botão de copiar */
function quesitosLista(k){ if(typeof QUESITOS==='undefined') return []; if(k==='ins') return QUESITOS.ins; if(k==='per') return QUESITOS.per; const a=agById(k); const e=a?a.engine:'outro', m=QUESITOS.ap[e]||QUESITOS.ap[e==='ate97'||e==='quali'||e==='categoria'?'outro':'outro']; return QUESITOS.ap_geral.concat(m); }
function quesitosHtml(k, titulo){ const L=quesitosLista(k); if(!L.length) return '';
  const nG=(k==='ins'||k==='per'||typeof QUESITOS==='undefined')?0:QUESITOS.ap_geral.length, esp=L.slice(nG), ger=L.slice(0,nG);
  const ol=(xs,ini)=>'<ol start="'+ini+'">'+xs.map(q=>'<li>'+esc(q)+'</li>').join('')+'</ol>';
  return '<details class="quesitos"><summary>'+esc(titulo||'Roteiro de quesitos')+'</summary>'+(nG?'<p class="small"><b>Quesitos próprios deste agente</b></p>'+ol(esp,nG+1)+'<details class="qger"><summary>Quesitos gerais da aposentadoria especial (iguais para todos os agentes)</summary>'+ol(ger,1)+'</details>':ol(L,1))+'<div class="btns"><button type="button" class="ghost sm" data-copyq="'+esc(k)+'">Copiar quesitos'+(nG?' (gerais e do agente)':'')+'</button></div><p class="fine">Sugestões para elaborar ou analisar quesitos (perito, assistente técnico e advogado): adapte ao caso. O Caracterizador não responde quesitos e não é modelo de laudo nem de petição.</p></details>'; }
function rsHtml(a){
  const cur=rsStep(), i=RS_STEPS.findIndex(s=>s[0]===cur);
  const body = cur==='criterio'?rsCriterio(a): cur==='campo'?rsCampo(): cur==='metodo'?rsMetodo(): cur==='simular'?rsSimular(a): rsDocumentar();
  return '<article class="ficha rs"><header><div class="fhead"><p class="eyebrow">Físicos · em 5 passos</p><span class="btns">'+favBtn('ag:ruido','Ruído — ficha do agente')+linkBtn('ag:ruido')+'<button class="printbtn" data-print="ficha">Imprimir / PDF</button></span></div><h2>Ruído contínuo ou intermitente</h2><div class="codes"><span>53.831: 1.1.6</span><span>83.080: 1.1.5</span><span>Anexo IV: 2.0.1</span><span>'+esc(esocialChip(a))+'</span><span>25 anos</span></div></header>'+
   rsNav(cur)+'<section class="rsbody"><p class="eyebrow">Passo '+(i+1)+' de 5</p><h3 class="rsq">'+RS_STEPS[i][2]+'</h3>'+body+'</section>'+rsPager(cur)+'</article>';
}

function libRows(tab, codes){ return (LIB[tab]||[]).filter(r=>codes.includes(r[0])); }
function renderAgentes(){
  const a=agById(S.ag);
  const aq=normTxt(S.agq||''); const vis=x=>!aq||normTxt(x.nome+' '+(x.kw||[]).join(' ')+' '+x.c53.join(' ')+' '+(x.cIV||'')).includes(aq);
  let list='<nav class="aglist" aria-label="Agentes"><label class="f" for="agq"><span>Filtrar agentes</span><input id="agq" type="search" data-st="agq" value="'+esc(S.agq||'')+'" placeholder="Ex.: solda, amianto, 1.0.19"></label><label class="f agsel" for="agsel"><span>Agente</span><select id="agsel" data-agsel="1">'+GRUPOS.map(g=>'<optgroup label="'+g+'">'+AGENTS.filter(x=>x.grupo===g&&vis(x)).map(x=>'<option value="'+x.id+'"'+(x.id===a.id?' selected':'')+'>'+esc(x.nome)+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+GRUPOS.map(g=>{ const xs=AGENTS.filter(x=>x.grupo===g&&vis(x)); return xs.length?'<div class="agg"><p>'+g+'</p>'+xs.map(x=>'<button data-ag="'+x.id+'" class="'+(x.id===a.id?'on':'')+'" aria-pressed="'+(x.id===a.id)+'"><span>'+esc(x.nome)+'</span><small>'+esc(x.cIV?x.cIV.split(' / ')[0]:(x.c53[0]||''))+'</small></button>').join('')+'</div>':''; }).join('')+(AGENTS.some(vis)?'':'<p class="agempty">Nenhum agente encontrado.</p>')+'</nav>';
  if(a.id==='ruido') return '<div class="agwrap">'+list+comVerTambem(rsHtml(a),'ag:ruido')+'</div>';
  const codes=[...(a.c53.length?['53.831: '+a.c53.join(', ')]:[]),...(a.c83.length?['83.080: '+a.c83.join(', ')]:[]),(a.cIV?'Anexo IV: '+a.cIV:'Fora do Anexo IV'),'NR-15: '+a.nr15, esocialChip(a)];
  let f='<article class="ficha"><header><div class="fhead"><p class="eyebrow">'+a.grupo+'</p><span class="btns">'+favBtn('ag:'+a.id,a.nome+' — ficha do agente')+linkBtn('ag:'+a.id)+'<button class="printbtn" data-print="ficha">Imprimir / PDF</button></span></div><h2>'+esc(a.nome)+'</h2><div class="codes">'+codes.map(c=>'<span>'+esc(c)+'</span>').join('')+'<span>'+a.tempo+' anos</span></div></header>';
  /* faixas do próprio agente (ex.: calor muda em 11/12/2019), com o tipo de avaliação da era em que cada faixa começa */
  const eraDe=p=>{ const i=faixa(p[0])[0]; return !i||i<='1997-03-05'?0: i<='2003-11-18'?1: i<='2019-11-13'?2:3; };
  /* selo de cada faixa: mxp (por faixa da ficha) quando existe; senão, a época em que a faixa começa */
  const mxDe=(p,j)=>(a.mxp&&a.mxp[j])||a.mx[eraDe(p)], selos=a.periodos.map(mxDe);
  const mxTxt=m=>(m==='X'&&MXX[a.id]?esc(MXX[a.id].rot):MX[m][0]);
  f+='<h3>Enquadramento por período</h3><p class="fine">Avaliação: qualitativo, basta a atividade descrita; limite, exige medição acima do LT.</p><div class="scrollx"><table class="pt"><thead><tr><th>Período</th><th>Avaliação</th><th>Norma</th><th>Critério</th></tr></thead><tbody>'+a.periodos.map((p,j)=>{ const m=selos[j]; return '<tr><td class="mono">'+esc(p[0])+'</td><td><b class="mxc mx-'+MX[m][1]+'">'+mxTxt(m)+'</b></td><td>'+esc(p[1])+'</td><td>'+esc(p[2])+'</td></tr>'; }).join('')+'</tbody></table></div>'+(selos.includes('X')&&MXX[a.id]?'<p class="mxnote"><b>Por que "'+esc(MXX[a.id].rot)+'"?</b> '+esc(MXX[a.id].nota)+'</p>':'');
  f+=simHtml(a);
  if(a.id==='ruido') f+=liHtml()+cmpHtml();
  const jur=(a.juris||[]).map(j=>TESES[j.slice(2)]).filter(Boolean);
  f+='<h3>Três leituras</h3><div class="tri"><section class="col perito"><h4>Nota do especialista</h4><ul>'+a.perito.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section><section class="col inss"><h4>INSS · IN 128/2022</h4><ul>'+a.inss.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section><section class="col juris"><h4>Jurisprudência</h4>'+(jur.length?'<ul>'+jur.map(t=>'<li><b>'+t.trib+', '+t.num+'</b> — '+esc(t.tese)+'</li>').join('')+'</ul>':'<p class="muted">Sem tese específica cadastrada.</p>')+'</section></div>';
  /* textos legais */
  let leg='';
  const blk=(tit,rows,cols)=>rows.length?'<details class="legtx"><summary>'+tit+'</summary>'+rows.map(r=>'<div class="lt"><span class="cd">'+esc(r[0])+'</span><div>'+cols.map(k=>r[k]?'<p>'+esc(r[k])+'</p>':'').join('')+'</div></div>').join('')+'</details>':'';
  if(a.id==='categoria'){ leg+=blk('Decreto 53.831/64 — atividades profissionais (2.x)',LIB.d53831_at,[1,2,4]); leg+=blk('Decreto 83.080/79 — Anexo II',LIB.d83080_II,[1,2]); }
  else { leg+=blk('Decreto 53.831/64',libRows('d53831_ag',a.c53),[1,2,3,4,5]); leg+=blk('Decreto 83.080/79 — Anexo I',libRows('d83080_I',a.c83),[1,2,3]);
    const civ=a.cIV?a.cIV.split(' / '):[]; leg+=blk('Decreto 2.172/97 — Anexo IV',libRows('d2172_IV',civ),[1,2]); leg+=blk('Decreto 3.048/99 — Anexo IV',libRows('d3048_IV',civ),[1,2]); }
  const can=(LIB.ag_cancer||[]).filter(r=>a.cIV&&r[1]===a.cIV); if(can.length) leg+='<details><summary>LINACH Grupo 1 relacionados (com CAS)</summary><div class="scrollx"><table class="pt"><thead><tr><th>LINACH</th><th>CAS</th></tr></thead><tbody>'+can.map(r=>'<tr><td>'+esc(r[2])+'</td><td class="mono pre">'+esc(r[3])+'</td></tr>').join('')+'</tbody></table></div></details>';
  const ex=(a.sheet&&LIB.extras[a.sheet])||[]; const exb=ex.filter(b=>/MANUAL|CONSIDERA/.test(b.h));
  if(exb.length) leg+='<details><summary>Manual de Aposentadoria Especial (INSS, 2018) — trechos</summary><p class="fine">Atenção: o Manual foi redigido sob a IN 77/2015, revogada pela IN 128/2022. Os artigos citados nos trechos são da IN 77; confira a correspondência na IN 128.</p>'+exb.map(b=>'<div class="lt"><div><p class="eyebrow">'+esc(b.h)+'</p><p>'+esc(b.t)+'</p></div></div>').join('')+'</details>';
  if(a.comp) f+='<h3>Decreto × IN × Manual do INSS</h3><div class="scrollx"><table class="pt cmp"><thead><tr>'+a.comp.cols.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+a.comp.rows.map(r=>'<tr>'+r.map((c,k)=>'<td'+(k===0?' class="mono"':'')+'>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  if(a.id==='vibracao') f+='<h3>Referências ISO para 06/03/1997 a 12/08/2014</h3><div class="isogrid">'+ISO_VIB.map(x=>'<div class="iso"><b>'+esc(x.rot)+'</b>'+(x.v!==null?'<span class="isov">'+String(x.v).replace('.',',')+' '+x.un+(x.vdv?' · VDV '+String(x.vdv).replace('.',',')+' m/s¹·⁷⁵':'')+'</span>':'<span class="isov">sem LT</span>')+'<p>'+esc(x.nota)+'</p></div>').join('')+'</div><p class="fine">A IN 128/2022 não diz qual edição ou qual valor da ISO usar. Na simulação de enquadramento, escolha a referência no campo "Referência ISO"; o padrão é o limite superior da zona de cautela da ISO 2631-1:1997.</p>';
  if(a.art&&a.art.length) f+='<details class="lit"><summary>Texto literal da IN PRES/INSS 128/2022 — art. '+a.art.join(', ')+'</summary>'+a.art.map(n=>(IN128[n]||[]).map((p,k)=>'<p'+(k===0?' class="art0"':'')+'>'+esc(p)+'</p>').join('')).join('<hr>')+(a.art.includes('293')?'<p class="fine">Redação dada pela IN PRES/INSS 141/2022.</p>':'')+'<p class="fine">Abrir no texto navegável: '+a.art.map(n=>'<a href="#biblioteca/textos/in128/'+n+'">art. '+n+'</a>').join(', ')+'</p></details>';
  f+=saudeHtml(a)+esocialHtml(a)+quesitosHtml(a.id,'Roteiro de quesitos — aposentadoria especial');
  f+='<h3>Texto das normas</h3><p class="fine">Toque no decreto para abrir o texto. Na impressão, os textos saem abertos.</p>'+(leg||'<p class="muted">Sem texto cadastrado.</p>')+'<p class="fine">Textos transcritos das normas e do Manual do INSS. Confira sempre a redação oficial na fonte indicada.</p></article>';
  return '<div class="agwrap">'+list+comVerTambem(f,'ag:'+a.id)+'</div>';
}

/* ---------- INSALUBRIDADE ---------- */
const GRAU = {máximo:40, médio:20, mínimo:10};
function insExemplo(){ return !S.ins['_t'+S.a15]; }
function insToque(){ S.ins['_t'+S.a15]=true; salvarCampo(); }
function salvarCampo(){ try{ localStorage.setItem('caracterizador:campo', JSON.stringify({ins:S.ins, per:S.per, a15:S.a15, a16:S.a16})); }catch(e){} }
/* ---------- RESUMO TRABALHISTA: junta os resultados da NR-15 e da NR-16 numa folha só (fonte de consulta, não laudo) ---------- */
let TRAB={id:{},itens:[]}; try{ const t=JSON.parse(localStorage.getItem('caracterizador:trab')||'null'); if(t&&typeof t==='object'){ TRAB.id=(t.id&&typeof t.id==='object'&&!Array.isArray(t.id))?t.id:{}; TRAB.itens=Array.isArray(t.itens)?t.itens.filter(x=>x&&typeof x==='object'&&(x.tipo==='ins'||x.tipo==='per')).slice(0,60):[]; } }catch(e){}
function salvarTrab(){ try{ localStorage.setItem('caracterizador:trab', JSON.stringify(TRAB)); }catch(e){} }
const ULT={ins:null, per:null};
const TRAB_ID=[['processo','Processo'],['trab','Trabalhador (reclamante)'],['emp','Empresa (reclamada)'],['func','Função'],['posto','Posto ou setor de trabalho'],['data','Data da consulta ou da inspeção (opcional)','date'],['instr','Instrumentos (modelo, nº de série, calibração)']];
const semTag = t => String(t||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
function trabConclusao(itens){
  const ins=itens.filter(x=>x.tipo==='ins'&&x.st==='E'&&GRAU[x.grau]), per=itens.filter(x=>x.tipo==='per'&&x.st==='E'), L=[];
  if(ins.length){ const g=['máximo','médio','mínimo'].find(g=>ins.some(x=>x.grau===g)), top=ins.filter(x=>x.grau===g); L.push('Insalubridade: pelos dados informados, o maior grau indicado nas consultas é o '+g+' ('+GRAU[g]+'%), em '+top.map(x=>x.ref).join('; ')+(ins.length>1?'. Pela NR-15, item 15.3, havendo mais de um fator de insalubridade, considera-se apenas o de grau mais elevado, vedada a percepção cumulativa.':'.')); }
  else if(itens.some(x=>x.tipo==='ins')) L.push('Insalubridade: nenhum dos anexos consultados indicou enquadramento pelos dados informados.');
  if(per.length) L.push('Periculosidade: pelos itens marcados, a consulta indica enquadramento em '+per.map(x=>x.ref).join('; ')+' (adicional de 30% sobre o salário-base: CLT, art. 193, §1º).');
  else if(itens.some(x=>x.tipo==='per')) L.push('Periculosidade: nenhum dos anexos consultados indicou enquadramento pelos dados informados.');
  if(ins.length&&per.length) L.push('Insalubridade e periculosidade ao mesmo tempo: os adicionais não se acumulam; o empregado opta por um deles (CLT, art. 193, §2º; TST, IRR Tema 17).');
  return L;
}
function trabSt(x){ return x.st==='E'?'<span class="chip st-E">Caracteriza</span> '+(x.grau&&GRAU[x.grau]?'grau '+esc(x.grau)+' ('+GRAU[x.grau]+'%)':x.tipo==='per'?'30%':''):x.st==='N'?'<span class="chip st-N">Não caracteriza</span>':'<span class="chip st-I">Dados insuficientes</span>'; }
const TRAB_AVISO='É uma fonte de consulta: organiza as regras aplicadas aos dados que você informou. Não redige laudo, não responde quesitos (os roteiros de quesitos são só sugestões para elaborá-los) e não substitui a inspeção e a análise do profissional.';
function trabAddBtn(tipo){ const u=ULT[tipo]; if(!u||u.st==='I') return ''; if(tipo==='ins'&&insExemplo()) return '<p class="fine trabadd">Para adicionar ao resumo trabalhista, informe os dados do caso: os valores na tela são de exemplo.</p>'; return '<div class="btns trabadd"><button class="ghost sm" data-tradd="'+tipo+'">Adicionar ao resumo trabalhista</button><button class="linkbtn small" data-trver="1">Ver resumo ('+TRAB.itens.length+')</button></div>'; }
function trabHtml(){
  const n=TRAB.itens.length;
  return '<section class="panel trab" id="trab"><div class="ph"><div class="fhead"><h3>Resumo trabalhista: insalubridade e periculosidade</h3><span class="btns">'+(n?'<button class="printbtn" data-print="trab">Imprimir / PDF</button>':'')+'</span></div><p class="muted small">Junte os resultados consultados nos anexos da NR-15 e da NR-16 (botão "Adicionar ao resumo trabalhista" abaixo de cada resultado) e imprima tudo numa folha de consulta, com a identificação do caso. A folha registra as consultas feitas; não é laudo e não substitui o laudo previsto no art. 195 da CLT. '+TRAB_AVISO+'</p></div>'+
   '<details'+(n?' open':'')+'><summary>Identificação (opcional)</summary><div class="fields">'+TRAB_ID.map(([k,l,tp])=>'<label class="f'+(k==='instr'?' wide':'')+'" for="tr-'+k+'"><span>'+l+'</span><input id="tr-'+k+'" type="'+(tp||'text')+'" data-trf="'+k+'" maxlength="300" value="'+esc(TRAB.id[k]||'')+'"></label>').join('')+'</div></details>'+
   (n?'<div class="scrollx"><table class="pt trabt"><thead><tr><th>#</th><th>Norma e anexo</th><th>Resultado da consulta</th><th>Fundamento e dados</th><th>Observação</th><th><span class="sr">Remover</span></th></tr></thead><tbody>'+TRAB.itens.map((x,i)=>'<tr><td class="mono" data-l="Item">'+(i+1)+'</td><td data-l="Norma e anexo">'+esc(x.ref)+'</td><td data-l="Resultado">'+trabSt(x)+'</td><td data-l="Fundamento e dados"><small>'+esc(x.txt)+'</small></td><td data-l="Observação"><input type="text" data-trobs="'+i+'" maxlength="300" aria-label="Observação do item '+(i+1)+'" placeholder="Ex.: agente, fonte, posto" value="'+esc(x.obs||'')+'"></td><td><button class="ghost sm" data-trdel="'+i+'" aria-label="Remover item '+(i+1)+'">Remover</button></td></tr>').join('')+'</tbody></table></div>'+
     '<div class="note"><b>Resultado das consultas</b><ul>'+trabConclusao(TRAB.itens).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>'+
     '<div class="btns"><button class="ghost sm" data-trclr="1">Limpar resumo</button></div>'
    :'<p class="muted small">Nenhum resultado adicionado ainda.</p>')+'</section>';
}
function reportTrab(){
  const idl=TRAB_ID.filter(([k])=>TRAB.id[k]).map(([k,l,tp])=>'<tr><th>'+esc(l)+'</th><td>'+esc(tp==='date'?fmtBR(TRAB.id[k]):TRAB.id[k])+'</td></tr>').join('');
  return '<h1>Insalubridade e periculosidade — resumo das consultas</h1><p class="meta">Folha de consulta gerada em '+hoje()+'. '+esc(TRAB_AVISO)+'</p>'+
   (idl?'<h2>Identificação</h2><table class="tot">'+idl+'</table>':'')+
   '<h2>Resultados consultados</h2><table class="rep"><thead><tr><th>#</th><th>Norma e anexo</th><th>Resultado da consulta</th><th>Fundamento e dados informados (memória)</th><th>Observação</th></tr></thead><tbody>'+
   TRAB.itens.map((x,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(x.ref)+'</td><td>'+(x.st==='E'?'Caracteriza'+(x.grau&&GRAU[x.grau]?', grau '+esc(x.grau)+' ('+GRAU[x.grau]+'%)':x.tipo==='per'?' (30%)':''):x.st==='N'?'Não caracteriza':'Dados insuficientes')+'</td><td>'+esc(x.txt)+'</td><td>'+esc(x.obs||'—')+'</td></tr>').join('')+'</tbody></table>'+
   '<h2>Resultado das consultas</h2><ul>'+trabConclusao(TRAB.itens).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+
   '<p class="nota">Regras aplicadas: NR-15, itens 15.2 e 15.3 (grau e não acumulação entre agentes insalubres); NR-16 e CLT, art. 193; Súmula 364 do TST (exposição eventual ou por tempo extremamente reduzido). Base de cálculo e valores ficam a cargo do profissional.</p>';
}
function insv(k,def){ const v=S.ins[k]; return v===undefined?def:v; }
/* valores de exemplo das calculadoras: aparecem no campo e entram no cálculo (antes apareciam, mas o cálculo os ignorava) */
const INS_PADRAO={te1:480, tm1:480, pico:132, ib:29.5, m:300, ar:1.2, qz:10};
function iin(k,lab,def,attrs='step="any"'){ return '<label class="f" for="i-'+k+'"><span>'+lab+'</span><input id="i-'+k+'" type="text" inputmode="decimal" data-ins="'+k+'" value="'+esc(insv(k,INS_PADRAO[k]??def))+'" '+attrs+'></label>'; }
function isel(k,lab,def,opts){ const v=insv(k,def); return '<label class="f" for="i-'+k+'"><span>'+lab+'</span><select id="i-'+k+'" data-ins="'+k+'">'+opts.map(([a,b])=>'<option value="'+a+'"'+(String(v)===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>'; }
function icb(k,lab){ return '<label class="cb" for="i-'+k+'"><input id="i-'+k+'" type="checkbox" data-ins="'+k+'"'+(insv(k,false)?' checked':'')+'><span>'+lab+'</span></label>'; }
function resultado(ok,grau,txt){
  { const an=NR15.find(x=>String(x.n)===String(S.a15)); ULT.ins={st:ok===null?'I':ok?'E':'N', grau, txt:semTag(txt), ref:an?'NR-15, Anexo '+an.n+' — '+an.t:'NR-15'}; }
  const pct=GRAU[grau]; const base=num(insv('base',''),true)||0;
  const val= ok&&pct&&base ? ' · R$ '+(base*pct/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' por mês' : '';
  return '<div class="verdict '+(ok===null?'v-i':ok?'v-e':'v-n')+'" aria-live="polite"><b>'+(insExemplo()&&ok!==null?'EXEMPLO · ':'')+(ok===null?'Dados insuficientes':ok?'Caracteriza insalubridade em grau '+grau+(pct?' ('+pct+'%)':'')+' pelos dados informados':'Não caracteriza insalubridade pelos dados informados')+val+'</b><p>'+txt+'</p>'+(insExemplo()&&ok!==null?'<p class="exnota"><b>Valores de exemplo, ainda não digitados por você.</b> Substitua pelos dados medidos antes de usar o resultado.</p>':'')+'</div>';
}
/* protetor auditivo na insalubridade (Anexo 1): nível protegido = nível − NRRsf (ANSI S12.6, método B, subtraído do dB(A)) */
function protAud(Dprot, Lprot){
  const nrr=num(insv('nrr',''));
  if(nrr===null||nrr<0) return '';
  const ok=Dprot!==null&&r1(Dprot*100)<=100;
  return '<div class="verdict '+(ok?'v-n':'v-e')+'"><b>Com o protetor (NRRsf '+String(nrr).replace('.',',')+' dB): '+(Dprot===null?'—':(ok?'neutraliza':'não neutraliza'))+'</b><p>'+(Lprot!==null?'Nível protegido '+f1(Lprot)+' dB(A); ':'')+'dose com protetor '+(Dprot===null?'—':(Dprot*100).toFixed(1).replace('.',',')+'%')+'. Trabalhista: o EPI que elimina a insalubridade exclui o adicional (Súmula 80 do TST), desde que haja CA válido, uso efetivo fiscalizado e troca periódica (Súmula 289; NR-06). Previdenciário: para ruído, a declaração de eficácia do EPI não descaracteriza o tempo especial (STF, Tema 555): este cálculo não vale para a aposentadoria especial. O resultado sem protetor, acima, é o que vai para o resumo trabalhista; a neutralização pelo protetor depende da prova desses requisitos e deve ser registrada nas observações do resumo.</p></div>';
}
/* incerteza expandida (ISO 9612), só informativa: a NR-15, a NHO-01 e a IN 128 comparam o valor medido com o limite */
function incertezaHtml(v, lim){ const U=num(insv('inc','')); if(U===null||!(U>0)||v===null) return ''; const a=r1(v-U), b=r1(v+U), c=a>lim?'acima do limite mesmo descontada a incerteza':b<=lim?'até o limite mesmo somada a incerteza':'o limite está dentro da faixa: resultado sensível à incerteza';
  return '<div class="note"><b>Incerteza U = '+String(U).replace('.',',')+' dB:</b> NEN entre '+f1(a)+' e '+f1(b)+' dB(A), para o limite de '+lim+' dB(A): '+c+'. <small>Informativo: a NR-15, a NHO-01 e a IN 128/2022 comparam o valor medido com o limite, sem descontar nem somar a incerteza; o resultado acima não muda. A incerteza (ISO 9612, cerca de 95% de confiança) ajuda a avaliar a robustez da medição e a qualidade do laudo.</small></div>'; }
function tmaxQuadro(L){ if(L<85) return Infinity; for(const [n,t] of A1_QUADRO){ if(n>=L) return t; } return 7; }
function calcIns(an){
  const n=v=>num(insv(v,INS_PADRAO[v]??''));
  switch(an.calc){
    case 'ruido': {
      const m1=insv('m1','nps');
      const modoSel=isel('m1','Como a medição foi informada','nps',[['nps','Leituras pontuais (NPS × tempo)'],['dose','Dose do dosímetro (%)'],['lavg','Lavg (q = 5) e jornada']]);
      if(m1!=='nps'){
        const te=num(insv('te1',480)); let D=null, lavg=null, extra=''; if(te===null||te<=0) return modoSel+iin('te1','Jornada Te (min)',480,'step="1"')+resultado(null,'médio','Jornada Te inválida: informe a jornada em minutos (maior que zero).');
        if(m1==='dose'){ const dm=num(insv('dm','')), tm=num(insv('tm1',480)); if(dm!==null&&tm){ D=dm/100*te/tm; lavg=85+16.61*log10(dm/100*480/tm); extra='Dose projetada para a jornada = dose medida × Te/Tm.'; } }
        else { const L=num(insv('lv','')); if(L!==null){ lavg=L; D=(te/480)*Math.pow(2,(r1(L)-85)/5); extra='Dose = (Te/480) × 2^((Lavg − 85)/5).'; } }
        const nen = D!==null&&D>0 ? 85+16.61*log10(D) : null;
        const body=modoSel+(m1==='dose'?iin('dm','Dose medida (%)','','step="0.1"')+iin('tm1','Tempo de medição Tm (min)',480,'step="1"'):iin('lv','Lavg dB(A) · q = 5','','step="0.1"'))+iin('te1','Jornada Te (min)',480,'step="1"')+iin('nrr','Atenuação do protetor NRRsf (dB) · opcional','','step="0.1"')+iin('inc','Incerteza expandida U (dB) · opcional, informativa','','step="0.1"')+dicas('te', m1==='dose'?'dose':'lavg');
        return body+'<div class="kv"><div><span>Dose na jornada</span><b>'+(D===null?'—':(D*100).toFixed(1).replace('.',',')+'%')+'</b></div><div><span>Lavg</span><b>'+(lavg===null?'—':f1(lavg))+' dB(A)</b></div><div><span>NEN 8 h (q = 5)</span><b>'+(nen===null?'—':f1(nen))+' dB(A)</b></div></div>'+resultado(D===null?null:r1(D*100)>100,'médio','Dose acima de 100% ultrapassa o limite (item 6 do Anexo 1). Dose arredondada a 0,1% antes da comparação. '+extra)+(nen===null?'':incertezaHtml(nen,85))+(lavg===null?'':protAud((te/480)*Math.pow(2,(r1(lavg-Math.max(0,num(insv('nrr',''))||0))-85)/5), lavg-Math.max(0,num(insv('nrr',''))||0)));
      }
      const rows=insv('nps',[[88,240],[92,120],[80,120]]), modo=insv('rmode','tab');
      let D=0, Te=0, max=0; const fr5=[], nm5=[]; const lin=rows.map((r,k)=>{ const L=num(r[0]), t=num(r[1]); if(L===null||t===null){ fr5.push(undefined); return '<tr><td colspan="5">—</td>'+'</tr>'; } Te+=t; max=Math.max(max,L); const T= r1(L)<85?Infinity:(modo==='tab'?tmaxQuadro(r1(L)):480/Math.pow(2,(L-85)/5)); const c=t/T; D+=c; fr5.push(c); nm5.push(['O nível de '+String(L).replace('.',',')+' dB(A) por '+String(t).replace('.',',')+' min', c]); return '<tr><td><input type="text" inputmode="decimal" step="0.1" aria-label="NPS da linha '+(k+1)+'" data-nps="'+k+'" data-col="0" value="'+r[0]+'"></td><td><input type="text" inputmode="decimal" step="1" aria-label="Tempo da linha '+(k+1)+'" data-nps="'+k+'" data-col="1" value="'+r[1]+'"></td><td class="mono">'+(T===Infinity?'—':Math.round(T))+'</td><td class="mono">'+(c*100).toFixed(1).replace('.',',')+'%</td></tr>'; }).join('');
      const lavg = D>0&&Te>0 ? 85+16.61*log10(D*480/Te) : null, nn = D>0 ? 85+16.61*log10(D) : null, semLinha = Te===0;
      const nrrP=(v=>v===null||v<0?null:v)(num(insv('nrr',''))); let Dp=null; if(nrrP!==null){ Dp=0; rows.forEach(r=>{ const L=num(r[0]), t=num(r[1]); if(L===null||t===null) return; const Lp=L-nrrP, T= r1(Lp)<85?Infinity:(modo==='tab'?tmaxQuadro(r1(Lp)):480/Math.pow(2,(Lp-85)/5)); Dp+=t/T; }); }
      return modoSel+isel('rmode','Tempo máximo permissível','tab',[['tab','Quadro do Anexo 1 (item 4)'],['form','Fórmula q = 5 (dosímetro)']])+'<p class="fine">'+(insv('rmode','tab')==='tab'?'Item 4: para nível intermediário, vale o tempo do nível imediatamente mais elevado do Quadro.':'Tempo máximo = 480 / 2^((NPS − 85)/5) min, como integra o dosímetro.')+'</p>'+
        '<div class="scrollx"><table class="pt calc"><thead><tr><th>NPS <span class="un">dB(A)</span></th><th>Tempo (min)</th><th>Tempo máximo (min)</th><th>Dose parcial</th><th>Peso na dose</th></tr></thead><tbody>'+lin.replace(/<\/tr>/g,()=>{ const f=fr5.shift(); return f===undefined?'</tr>':pesoCel(f,D)+'</tr>'; })+'</tbody></table></div>'+pesoNota(nm5,D)+'<div class="btns"><button class="ghost sm" data-nps-add="1">Adicionar nível</button><button class="ghost sm" data-nps-del="1">Remover último</button></div>'+iin('nrr','Atenuação do protetor NRRsf (dB) · opcional','','step="0.1"')+iin('inc','Incerteza expandida U (dB) · opcional, informativa','','step="0.1"')+
        '<div class="kv"><div><span>Dose</span><b>'+(D*100).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%</b></div><div><span>Lavg ('+String(Te).replace('.',',')+' min)</span><b>'+(lavg===null?'—':f1(lavg))+' dB(A)</b></div><div><span>NEN 8 h (q = 5)</span><b>'+(nn===null?'—':f1(nn))+' dB(A)</b></div></div>'+
        '<p class="fine">Esta calculadora aplica o Quadro do Anexo 1, a partir de 85 dB(A). O simulador da ficha do ruído, com leituras, integra a partir de 80 dB(A) (NHO-01 e NHT-06); por isso os resultados podem diferir.</p>'+(max>115?'<div class="verdict v-c" role="alert"><b>Risco grave e iminente (item 7)</b><p>Item 5 do Anexo 1: não é permitida exposição acima de 115 dB(A) sem proteção adequada; há nível acima de 115 dB(A), o que ultrapassa o limite independentemente da dose.</p></div>':'')+resultado(semLinha?null:(r1(D*100)>100||max>115),'médio',semLinha?'Informe pelo menos um nível e o tempo de exposição.':'Dose '+(D*100).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'+(lavg===null?'':', Lavg '+f1(lavg)+' dB(A) em '+String(Te).replace('.',',')+' min')+'. Item 6 do Anexo 1: soma C/T '+(r1(D*100)>100?'acima da unidade':'igual ou abaixo da unidade')+'. Níveis abaixo de 85 dB(A) não somam dose.'+(insv('rmode','tab')==='tab'?' Com o Quadro, o Lavg é estimado a partir da dose tabelada e pode diferir do Lavg integrado pelo dosímetro.':' A fórmula reproduz a integração do dosímetro; o Anexo 1 manda usar o Quadro (item 4), que pode dar dose maior para níveis intermediários.'))+
        (nn===null?'':incertezaHtml(nn,85))+protAud(Dp, Dp!==null&&Dp>0&&Te>0?85+16.61*log10(Dp*480/Te):null)+'<details><summary>Quadro do Anexo 1</summary><div class="q1grid">'+A1_QUADRO.map(([l,t])=>'<span><b>'+l+'</b> '+(t>=60?Math.floor(t/60)+' h'+(t%60?' '+t%60+' min':''):t+' min')+'</span>').join('')+'</div></details>';
    }
    case 'impacto': { const p=n('pico'), t=insv('pt','lin'), lt=t==='lin'?130:120, rg=t==='lin'?140:130;
      return iin('pico','Nível de pico',132)+isel('pt','Medição','lin',[['lin','dB linear (pico), resposta para impacto'],['c','dB(C), resposta rápida (FAST)']])+resultado(p===null?null:p>lt,'médio','LT '+lt+(t==='lin'?' dB linear':' dB(C)')+' (itens 2 e 3).'+(p!==null&&p>rg?' Acima de '+rg+': risco grave e iminente (item 4).':'')); }
    case 'calor': { const ver=insv('ver3','2019'), t0=n('ib'), avRaw=n('av'), av=ver==='2019'?(avRaw||0):0, t=t0===null?null:r1(t0+av), amb=insv('amb','fonte');
      /* IBUTG a partir das leituras (NHO-06; item 1 do Anexo 3) */
      const tbn=n('ltbn'), tg=n('ltg'), tbs=n('ltbs'), sol=!!insv('lsol',false), ibL=ibutgDe(tbn,tg,tbs,sol);
      const leit='<details class="calccalor"'+((tbn!==null||tg!==null)?' open':'')+'><summary>Calcular o IBUTG a partir das leituras (tbn, tg, tbs)</summary><div class="fields">'+iin('ltbn','Bulbo úmido natural tbn (°C)','')+iin('ltg','Globo tg (°C)','')+iin('ltbs','Bulbo seco tbs (°C) · com carga solar','')+'</div>'+icb('lsol','Ambiente externo com carga solar direta')+
        '<p class="fine">Sem carga solar: IBUTG = 0,7 tbn + 0,3 tg. Com carga solar: IBUTG = 0,7 tbn + 0,1 tbs + 0,2 tg.</p>'+(ibL!==null?'<div class="kv"><div><span>IBUTG calculado</span><b>'+f1(ibL)+' °C</b></div></div><div class="btns"><button type="button" class="ghost sm" data-insset="ib" data-v="'+(Math.round(ibL*10)/10)+'">Usar IBUTG '+f1(ibL)+' °C</button></div>':(sol&&tbn!==null&&tg!==null?'<p class="fine">Informe o tbs para calcular com carga solar.</p>':''))+'</details>';
      const verSel=isel('ver3','Redação do Anexo 3 (pela data da exposição)','2019',[['2019','Portaria SEPRT 1.359/2019 — a partir de 11/12/2019'],['orig','Redação original (Portaria 3.214/78) — até 10/12/2019']]);
      if(ver==='orig'){
        const reg=insv('reg3','cont'), regOpts=[['cont','Trabalho contínuo'],['r4515','45 min trabalho / 15 min descanso (no próprio local)'],['r3030','30 min trabalho / 30 min descanso (no próprio local)'],['r1545','15 min trabalho / 45 min descanso (no próprio local)'],['q2','Descanso em outro local, mais ameno (Quadro 2)']];
        let body=verSel+dicas('ibutg')+leit+iin('ib','IBUTG médio (°C)'+(reg==='q2'?' · média ponderada de 60 min':''),29.5)+isel('reg3','Regime de trabalho','cont',regOpts);
        let lt=null, rot='';
        if(reg==='q2'){ const mk=n('mk'); body+=iin('mk','Taxa metabólica média ponderada M (kcal/h)','','step="1"');
          const q2=[[175,30.5],[200,30.0],[250,28.5],[300,27.5],[350,26.5],[400,26.0],[450,25.5],[500,25.0]], lin=mk===null?null:q2.find(([m])=>m>=mk);
          if(mk===null||mk<=0) return body+resultado(null,'médio','Informe a taxa metabólica média ponderada M (Quadro 3 do anexo original, em kcal/h), maior que zero.');
          if(!lin) return body+resultado(null,'médio','M acima de 500 kcal/h: fora do Quadro 2 do anexo original.');
          lt=lin[1]; rot='Quadro 2, M '+brn(mk)+' kcal/h → linha '+lin[0]; }
        else { const at=insv('at3','moderada'); body+=isel('at3','Tipo de atividade (Quadro 3 do anexo original)','moderada',[['leve','Leve'],['moderada','Moderada'],['pesada','Pesada']]); const q=Q1_ORIG[reg]||Q1_ORIG.cont; lt=q[at]; rot='Quadro 1, '+q.rot.toLowerCase()+', atividade '+at; }
        body+=isel('amb','Ambiente','fonte',[['fonte','Com fonte artificial de calor'],['fechado','Ambiente fechado'],['ceu','Céu aberto, com carga solar']]);
        body+='<div class="kv"><div><span>Limite de tolerância</span><b>'+f1(lt)+' °C</b></div></div>';
        if(t0===null) return body+resultado(null,'médio','Informe o IBUTG.');
        return body+resultado(r1(t0)>lt,'médio','IBUTG '+f1(t0)+(r1(t0)>lt?' > ':' ≤ ')+f1(lt)+' °C ('+rot+'). A redação original não previa ajuste de vestimenta.'+(amb==='ceu'?' Céu aberto: a OJ 173, II, do TST reconhecia o adicional pelo calor acima do limite, inclusive em ambiente externo com carga solar, nas condições do Anexo 3.':''));
      }
      const m=n('m'), q=lookupM(m);
      const opts=[['','Escolher no Quadro 2…']]; Q2_2019.forEach(([g,it])=>it.forEach(([a,w])=>opts.push([String(w)+'|'+g+' — '+a, g+' — '+a+' ('+w+' W)'])));
      const body=verSel+dicas('ibutg','m')+leit+iin('ib','IBUTG médio (°C)',29.5)+iin('av','Ajuste de vestimenta (°C, NHO-06) · opcional','')+isel('q2sel','Atividade (Quadro 2 do Anexo 3)','',opts)+iin('m','Taxa metabólica M (W)',300,'step="1"')+isel('amb','Ambiente','fonte',[['fonte','Com fonte artificial de calor'],['fechado','Ambiente fechado'],['ceu','Céu aberto sem fonte artificial']]);
      if(amb==='ceu') return body+resultado(false,'médio','O Anexo 3 não se aplica a atividades a céu aberto sem fonte artificial (item 1.1.1). Até 10/12/2019 valia a OJ 173, II, do TST: escolha a redação original para esse período.');
      if(t===null||m===null) return body+resultado(null,'médio','Informe IBUTG e M.');
      if(!q) return body+resultado(null,'médio','M fora do Quadro 1 do Anexo 3: a tabela vai de 100 a 606 W. Verifique a taxa metabólica.');
      return body+'<div class="kv"><div><span>Linha do Quadro 1</span><b>'+q.m+' W</b></div><div><span>Limite de exposição</span><b>'+f1(q.lt)+' °C</b></div></div>'+resultado(t>q.lt,'médio','IBUTG '+f1(t)+(av?' (medido '+f1(t0)+' + vestimenta '+f1(av)+')':'')+(t>q.lt?' > ':' ≤ ')+f1(q.lt)+' °C (item 2.3; valor arredondado a 0,1 °C). O anexo não fixa regra para M fora da tabela; a ferramenta usa a linha imediatamente superior, que é a mais conservadora. Com várias atividades, use a M média ponderada dos 60 min mais críticos (item 2.4).'); }
    case 'vibracao': { const ver=insv('ver8','2014'), tp=insv('vt','vci'), ar=n('ar'), vd=n('vd');
      const verSel=isel('ver8','Redação do Anexo 8 (pela data da exposição; vigência pela publicação no DOU, 14/08/2014; no previdenciário a IN 128 adota 13/08/2014)','2014',[['2014','Portaria MTE 1.297/2014 — a partir de 14/08/2014'],['orig','Redação original — até 13/08/2014']]);
      if(ver==='orig'){ const ref=ISO_VIB.find(x=>x.id===insv('iso8','iso97'))||ISO_VIB[0], vmb=tp==='vmb';
        const body=verSel+isel('vt','Tipo','vci',[['vci','Corpo inteiro (VCI)'],['vmb','Mãos e braços (VMB)']])+(vmb?'':isel('iso8','Norma de referência','iso97',ISO_VIB.filter(x=>x.tipo==='vci').map(x=>[x.id,x.rot]))+iin('ar','aren (m/s²)',1.2)+(ref.vdv!==null?iin('vd','VDV (m/s¹·⁷⁵)',''):''));
        if(vmb) return body+resultado(null,'médio','Redação original: a insalubridade era caracterizada por perícia no local, com base na ISO 5349, que não fixa limite de tolerância (traz relação dose-resposta). A conclusão depende da análise do perito.');
        const aA=ar!==null&&ar>ref.v, aV=vd!==null&&ref.vdv!==null&&vd>ref.vdv;
        return body+'<p class="fine">'+esc(ref.nota)+'</p>'+resultado(ar===null&&vd===null?null:(aA||aV),'médio','Redação original: perícia no local com base na ISO 2631; o anexo não fixava valor numérico. Referência: '+esc(ref.rot)+' — aren '+brn(ref.v)+' m/s²'+(ref.vdv!==null?' ou VDV '+brn(ref.vdv)+' m/s¹·⁷⁵':'')+'.'); }
      const vf=insv('vf','um');
      const fonteSel=isel('vf','Como a exposição foi informada','um',[['um','aren já calculado (laudo)'],['varios','Por equipamento: aceleração e tempo de cada um']]);
      if(vf==='varios'){
        const NA= tp==='vci'?0.5:2.5, LT= tp==='vci'?1.1:5; /* nível de ação (NR-09, Anexo 1) e limite (NR-15, Anexo 8) em aren */
        const rows=insv('vib', tp==='vci'?[['Pá carregadeira','0,7','5'],['Caminhão','0,5','2']]:[['Martelete','8','1'],['Esmerilhadeira','4','2']]);
        let S2=0; const lin=rows.map((r,k)=>{ const a=num(r[1]), t=num(r[2]); const c=a!==null&&t!==null&&a>=0&&t>=0&&t<=24?a*a*t:0; S2+=c; return {r,k,a,t,c}; });
        const aren=Math.sqrt(S2/8), pts=S2/8/(NA*NA)*100, ptsLT=Math.round(LT*LT/(NA*NA)*100);
        const tab='<div class="scrollx"><table class="pt calc"><thead><tr><th>Equipamento</th><th>Aceleração <span class="un">(m/s²)</span></th><th>Tempo na jornada (h)</th><th>Pontos</th><th>Peso na exposição</th></tr></thead><tbody>'+lin.map(x=>'<tr><td><input type="text" aria-label="Equipamento '+(x.k+1)+'" data-vib="'+x.k+'" data-col="0" value="'+esc(x.r[0])+'"></td><td><input type="text" inputmode="decimal" aria-label="Aceleração do equipamento '+(x.k+1)+'" data-vib="'+x.k+'" data-col="1" value="'+esc(x.r[1])+'"></td><td><input type="text" inputmode="decimal" aria-label="Tempo do equipamento '+(x.k+1)+'" data-vib="'+x.k+'" data-col="2" value="'+esc(x.r[2])+'"></td><td class="mono">'+Math.round(x.c/8/(NA*NA)*100)+'</td>'+pesoCel(x.c,S2)+'</tr>').join('')+'</tbody></table></div><div class="btns"><button class="ghost sm" data-vib-add="1">Adicionar equipamento</button><button class="ghost sm" data-vib-del="1">Remover último</button></div>';
        const body=verSel+isel('vt','Tipo','vci',[['vci','Corpo inteiro (VCI)'],['vmb','Mãos e braços (VMB)']])+fonteSel+'<p class="fine">Informe a aceleração ponderada de cada equipamento (do laudo ou do fabricante, no eixo dominante ou o valor total) e as horas de uso na jornada.</p>'+tab;
        return body+'<div class="kv"><div><span>aren combinado (8 h)</span><b>'+(S2>0?aren.toFixed(2).replace('.',','):'—')+' m/s²</b></div><div><span>Pontos (100 = nível de ação)</span><b>'+(S2>0?Math.round(pts):'—')+'</b><small>limite = '+ptsLT+' pontos</small></div></div>'+pesoNota(lin.map(x=>[x.r[0]||('Equipamento '+(x.k+1)), x.c]), S2, 'da exposição', 'o equipamento')+
          resultado(S2>0?aren>LT:null,'médio','aren = √(Σ aᵢ² · Tᵢ / 8 h) (NHO-09 e NHO-10). Limite do Anexo 8: '+(tp==='vci'?'aren 1,1 m/s² (o VDVR de 21,0 também é critério e precisa ser avaliado à parte)':'aren 5 m/s²')+'. Pontos: convenção do HSE (Reino Unido) adaptada, com 100 pontos no nível de ação da NR-09, Anexo 1 (aren '+String(NA).replace('.',',')+' m/s²); servem só para comparar equipamentos e tempos: o critério legal é o aren.'); }
      const body=verSel+isel('vt','Tipo','vci',[['vci','Corpo inteiro (VCI)'],['vmb','Mãos e braços (VMB)']])+fonteSel+iin('ar','aren (m/s²)',1.2)+(tp==='vci'?iin('vd','VDVR (m/s¹·⁷⁵)',''):'')+dicas('aren', tp==='vci'?'vdv':'');
      const ok= tp==='vci' ? ((ar!==null&&ar>1.1)||(vd!==null&&vd>21)) : (ar!==null&&ar>5);
      return body+resultado(ar===null&&vd===null?null:ok,'médio',tp==='vci'?'LT: aren 1,1 m/s² ou VDVR 21,0 m/s¹·⁷⁵ (item 2.2). O empregador deve comprovar a avaliação dos dois parâmetros (item 2.2.1).':'LT: aren 5 m/s² (item 2.1).'); }
    case 'quim11': return quim11();
    case 'poeira': { const tp=insv('pt2','resp'), c=n('pc'), qz=n('qz');
      let lt=null, un='mg/m³';
      if(tp==='resp'&&qz!==null) lt=8/(qz+2); if(tp==='total'&&qz!==null) lt=24/(qz+3); if(tp==='mppdc'&&qz!==null){lt=8.5/(qz+10);un='mppdc';} if(tp==='asb'){lt=2.0;un='f/cm³';} if(tp==='mn') lt=5; if(tp==='mnf') lt=1;
      const body=isel('pt2','Agente','resp',[['resp','Sílica livre — poeira respirável'],['total','Sílica livre — poeira total'],['mppdc','Sílica livre — contagem (impinger, mppdc)'],['asb','Asbesto (fibras respiráveis de crisotila)'],['mn','Manganês — poeiras (extração, tratamento, moagem, transporte)'],['mnf','Manganês — fumos (metalurgia, eletrodos de solda, pilhas)']])+((tp==='resp'||tp==='total'||tp==='mppdc')?iin('qz','% de quartzo',10):'')+iin('pc','Concentração ('+un+')','');
      return body+(lt!==null?'<div class="kv"><div><span>Limite de tolerância</span><b>'+(tp==='asb'?'2,0':brn(+lt.toFixed(3)))+' '+un+'</b></div></div>':'')+resultado(c===null||lt===null?null:c>lt,'máximo',(tp==='resp'?'LT = 8 / (%quartzo + 2) mg/m³. LT válidos para jornadas de até 48 h semanais; acima disso devem ser deduzidos (item 6.1).':tp==='total'?'LT = 24 / (%quartzo + 3) mg/m³. LT válidos para jornadas de até 48 h semanais; acima disso devem ser deduzidos (item 6.1).':tp==='mppdc'?'LT = 8,5 / (%quartzo + 10) mppdc. LT válidos para jornadas de até 48 h semanais; acima disso devem ser deduzidos (item 6.1).':tp==='asb'?'LT 2,0 f/cm³ (item 12). Extração e uso do amianto proibidos pelo STF (ADI 3.937, 2017).':'Manganês: até 5 mg/m³ (poeiras) ou 1 mg/m³ (fumos), jornada de até 8 h.')); }
  }
  return '';
}
function normTxt(s){ return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(); }
const a11Cas = s => (typeof A11_CAS!=='undefined'&&A11_CAS[s.n])||'';
function a11Match(s,q){ if(!q) return true; const nq=normTxt(q); return [s.n,...(s.vide||[]),...(s.al||[]),a11Cas(s)].some(x=>normTxt(x).includes(nq)); }
/* LINACH Grupo 1 (dados/biblioteca.js): CAS sem os zeros à esquerda */
let LINACH_CAS=null;
function linachDe(cas){ if(!cas||typeof LIB==='undefined'||!LIB.linach) return null; if(!LINACH_CAS){ LINACH_CAS={}; LIB.linach.forEach(r=>{ const c=String(r[1]||'').replace(/^0+/,''); if(/^\d+-\d\d-\d$/.test(c)) LINACH_CAS[c]=r[0]; }); } return LINACH_CAS[cas]||null; }
/* composto do elemento cujo agente está no Anexo IV ("X e seus compostos tóxicos"; rol de atividades exemplificativo) */
const A11_COMPOSTO=[[/clor|cloreto|clorofórmio|tricloro|tetracloro|percloro/i,['1.0.9','cloro e seus compostos tóxicos','01.09.001']],[/brom/i,['1.0.5','bromo e seus compostos tóxicos','01.05.001']],[/fosf|fósf/i,['1.0.12','fósforo e seus compostos tóxicos','01.12.001']]];
function a11Ficha(s){ const cas=a11Cas(s), iv0=cas&&typeof A11_IV!=='undefined'?A11_IV[cas]:null, comp=iv0?null:(A11_COMPOSTO.find(([re])=>re.test(s.n))||[])[1], iv=iv0||null, li=linachDe(cas);
  const kv=(k,v)=>'<div><span>'+k+'</span><b>'+v+'</b></div>';
  return '<div class="a11ficha"><h4>Ficha rápida: '+esc(s.n)+'</h4><div class="kv">'+kv('CAS',cas?esc(cas):'—')+kv('LT (NR-15, Anexo 11)',(s.ppm!==null?brn(s.ppm)+' ppm':'')+(s.ppm!==null&&s.mg!==null?' · ':'')+(s.mg!==null?brn(s.mg)+' mg/m³':'')||'—')+kv('Grau',s.g||'—')+kv('Valor teto',s.teto?'sim':'não')+kv('Absorção pela pele',s.pele?'sim':'não')+'</div>'+(s.obs?'<p class="small">'+esc(s.obs)+'</p>':'')+
   '<p class="small"><b>LINACH, Grupo 1:</b> '+(li&&/bebidas alco/i.test(li)?'consta apenas como "'+esc(li)+'": refere-se ao consumo de bebidas alcoólicas, não à exposição ocupacional.':li?'sim ('+esc(li)+'): cancerígeno confirmado para humanos; para a aposentadoria especial, avaliação qualitativa (IN 128/2022, art. 298), se também constar do Anexo IV.':'não consta pelo CAS.')+'</p>'+
   '<p class="small"><b>Aposentadoria especial:</b> '+(iv?'citado no Anexo IV do Decreto 3.048/99, código '+esc(iv[0])+' ('+esc(iv[1])+'); eSocial, Tabela 24: '+esc(iv[2])+'.':comp?'composto de agente do Anexo IV: pode se enquadrar no código '+esc(comp[0])+' ('+esc(comp[1])+'; eSocial, Tabela 24: '+esc(comp[2])+'), cujas atividades são exemplificativas, desde que comprovadas a toxicidade e a exposição.':'não citado nominalmente no Anexo IV. Como o rol de agentes do Anexo IV é exaustivo, a exposição só conta para a aposentadoria especial se o agente se enquadrar em algum código (ex.: derivados de petróleo no 1.0.17, nas atividades descritas); para insalubridade, vale o Anexo 11.')+'</p>'+
   '<p class="fine">CAS conferido no PubChem em 01/12/2026. Associação ao Anexo IV feita pelo nome do agente no decreto; confira as atividades descritas em cada código.</p></div>'; }
function quim11(){
  const n=v=>num(insv(v,INS_PADRAO[v]??'')); const q=insv('q11',''); const sel=insv('sub',null); const s= sel===null?null:A11[+sel];
  const un=insv('un', s&&s.ppm===null?'mg':'ppm');
  let lt = s ? (un==='ppm'?s.ppm:s.mg) : n('lt'); const teto = s ? s.teto : insv('teto',false); const g = s ? (s.g||'médio') : insv('gq','médio');
  const amTok=String(insv('am11','')).split(/[;\s]+/).filter(Boolean), amL=amTok.map(v=>num(v,true)).filter(v=>v!==null&&v>=0).slice(0,30);
  const md=amL.length?+(amL.reduce((a,b)=>a+b,0)/amL.length).toFixed(4):n('md'), mx=amL.length?Math.max(...amL):n('mx'), hs=n('hs');
  const list=A11.map((x,k)=>[x,k]).filter(([x])=>a11Match(x,q));
  if(q){ const nq=normTxt(q), rank=x=>{ const n=normTxt(x.n); return n.startsWith(nq)?0: new RegExp('(^|[^a-z0-9])'+nq.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(n)?1: n.includes(nq)?2:3; }; list.sort((a,b)=>rank(a[0])-rank(b[0])); } /* nome principal antes dos sinônimos */
  let h='<label class="f grow" for="i-q11"><span>Pesquisar no Quadro 1 (nome, sinônimo, fórmula ou CAS)</span><input id="i-q11" type="search" data-ins="q11" value="'+esc(q)+'" placeholder="Ex.: tolueno, toluol, MEK, H2S, formol, 108-88-3"></label>';
  h+='<div class="scrollx a11wrap"><table class="pt a11"><thead><tr><th>Agente químico</th><th>Outros nomes</th><th><span class="un">ppm</span></th><th><span class="un">mg/m³</span></th><th>Teto</th><th>Pele</th><th>Grau</th><th><span class="sr">Ação</span></th></tr></thead><tbody>'+
   list.map(([x,k])=>'<tr class="'+(String(sel)===String(k)?'on':'')+'"><td><b>'+hl(x.n,q)+'</b>'+(x.obs?'<small>'+esc(x.obs)+'</small>':'')+'</td><td class="small">'+(a11Cas(x)?'<span class="mono">CAS '+hl(a11Cas(x),q)+'</span>'+((x.vide||[]).length||(x.al||[]).length?'; ':''):'')+[...(x.vide||[]),...(x.al||[])].map(a=>hl(a,q)).join('; ')+'</td><td class="mono">'+(x.ppm===null?'—':brn(x.ppm))+'</td><td class="mono">'+(x.mg===null?'—':brn(x.mg))+'</td><td>'+(x.teto?'<span class="tag t-teto">teto</span>':'')+'</td><td>'+(x.pele?'<span class="tag">pele</span>':'')+'</td><td>'+(x.g?'<em class="g-'+(x.g==='máximo'?'max':x.g==='médio'?'med':'min')+'">'+x.g+'</em>':'—')+'</td><td>'+'<button class="ghost sm" data-a11="'+k+'">'+((x.ppm!==null||x.mg!==null)?'Usar':'Ficha')+'</button>'+'</td></tr>').join('')+
   '</tbody></table></div><p class="fine a11n">'+list.length+' de '+A11.length+' entradas do Quadro 1. "Outros nomes": remissões "vide" do próprio quadro e nomes usuais ou fórmulas acrescentados para pesquisa. LT válidos para jornada de até 48 h semanais (item 10).</p>';
  if(s) h+=a11Ficha(s);
  h+='<div class="subcalc"><h4>'+(s?'Avaliação: '+esc(s.n):'Avaliação (escolha um agente ou informe o LT)')+'</h4>';
  if(s) h+=isel('un','Unidade','ppm',[...(s.ppm!==null?[['ppm','ppm (LT '+brn(s.ppm)+')']]:[]),...(s.mg!==null?[['mg','mg/m³ (LT '+brn(s.mg)+')']]:[])])+(s?'<button class="ghost sm" data-a11clr="1">Limpar escolha</button>':'');
  else h+=iin('lt','LT do Quadro 1','')+isel('gq','Grau','médio',[['mínimo','Mínimo'],['médio','Médio'],['máximo','Máximo']])+icb('teto','Agente com valor teto');
  h+=iin('hs','Jornada semanal (h) · opcional','','step="0.5"')+'<label class="f wide" for="i-am11"><span>Amostras instantâneas · opcional (cole os valores separados por ponto e vírgula ou espaço; a média e a maior amostra são calculadas)</span><input id="i-am11" type="text" inputmode="decimal" data-ins="am11" placeholder="Ex.: 12; 15,5; 9,8; 14; 11; 13; 16; 10,2; 12,7; 14,1" value="'+esc(insv('am11',''))+'"></label>'+
    (amL.length?'<p class="fine">'+plural(amL.length,'amostra','amostras')+': média '+brn(md)+', maior '+brn(mx)+'.'+(amL.length<10?' O item 6 do Anexo 11 pede no mínimo 10 amostragens por ponto, com intervalo mínimo de 20 minutos.':'')+(amTok.length>amL.length?' '+plural(amTok.length-amL.length,'valor não reconhecido ou acima do limite de 30 foi ignorado','valores não reconhecidos ou acima do limite de 30 foram ignorados')+': confira a lista (separe por ponto e vírgula; vírgula só para decimais).':'')+' Com as amostras informadas, os campos de média e maior amostra abaixo são ignorados.</p>':'')+
    iin('md','Média das amostras ('+(s?(un==='ppm'?'ppm':'mg/m³'):'mesma unidade')+')','')+iin('mx','Maior amostra','');
  if(lt===null||lt===undefined||(md===null&&mx===null)) return h+'</div>'+resultado(null,g,'Informe os resultados das amostras (mínimo de 10 amostragens instantâneas por ponto, intervalo de 20 min — item 6).');
  let bs='';
  if(hs!==null && hs>48 && hs<168 && !teto){ const fr=(48/hs)*((168-hs)/120); bs=' Jornada de '+brn(hs)+' h/semana (acima das 48 h do item 10): LT corrigido por Brief & Scala, FR = (48/h)·((168 − h)/120) = '+fr.toFixed(3).replace('.',',')+' → LT '+brn(+(lt*fr).toFixed(3))+'. Pressuposto da ferramenta: base semanal de 48 h e recuperação de 120 h, como no modelo semanal de Brief & Scala; a NR-15 não traz a fórmula. O item 10.1 do Anexo 11 remete, nessas jornadas, ao art. 60 da CLT (prorrogação em atividade insalubre depende de licença prévia).'; lt=+(lt*fr).toFixed(4); }
  const fd= lt<=1?3: lt<=10?2: lt<=100?1.5: lt<=1000?1.25:1.1, vmax=lt*fd; let ok, txt;
  const uS=s?(un==='ppm'?' ppm':' mg/m³'):'';
  if(teto){ ok=(mx??md)>lt; txt='Valor teto (item 9): nenhuma amostra pode superar o LT de '+brn(lt)+uS+'.'; }
  else { ok=md===null?null:md>lt; txt=(md===null?'Informe a média das amostras para aplicar o item 8. ':'')+'Item 8: média '+(md===null?'—':brn(md)+uS)+(ok?' > ':' ≤ ')+'LT '+brn(lt)+uS+'. FD = '+brn(fd)+'; valor máximo = '+brn(+vmax.toFixed(3))+uS+(mx!==null&&mx>vmax?' — amostra acima do valor máximo: risco grave e iminente (item 7).':'.'); }
  if(s) txt=s.n+' ('+(un==='ppm'?'ppm':'mg/m³')+'). '+txt;
  if(amL.length&&amL.length<10) txt+=' Atenção: só '+plural(amL.length,'amostra informada','amostras informadas')+'; o item 6 do Anexo 11 exige no mínimo 10 amostragens por ponto, ao nível respiratório, com intervalo mínimo de 20 min.';
  const grave = !teto && mx!==null && mx>vmax;
  return h+'</div>'+resultado(ok,g,txt+bs)+(grave?'<div class="verdict v-c"><b>Risco grave e iminente (item 7)</b><p>Amostra de '+brn(mx)+' acima do valor máximo '+brn(+vmax.toFixed(3))+' (LT × FD). A situação exige ação imediata, independentemente da média.</p></div>':'');
}
function a13Lista(){
  const q=insv('q13',''), gf=insv('g13','todos'), sel=insv('a13sel','');
  const it=A13FULL.map((x,k)=>[x,k]).filter(([x])=>x.g!=='nota'&&(gf==='todos'||x.g===gf)&&(!q||normTxt(x.t+' '+x.ag).includes(normTxt(q))));
  let h='<div class="libbar"><label class="f grow" for="i-q13"><span>Pesquisar no Anexo 13</span><input id="i-q13" type="search" data-ins="q13" value="'+esc(q)+'" placeholder="Ex.: pintura, galvanoplastia, diesel, isocianato"></label>'+isel('g13','Grau','todos',[['todos','Todos'],['máximo','Máximo'],['médio','Médio'],['mínimo','Mínimo'],['proibido','Proibido']])+'</div>';
  let cur=''; h+='<div class="opts a13">';
  for(const [x,k] of it){ if(x.ag!==cur){ cur=x.ag; h+='<p class="a13ag">'+esc(cur.charAt(0)+cur.slice(1).toLowerCase())+'</p>'; }
    h+='<label class="opt'+(x.exc?' exc':'')+'" for="a13-'+k+'"><input type="radio" name="a13" id="a13-'+k+'" data-ins="a13sel" value="'+k+'"'+(String(sel)===String(k)?' checked':'')+(x.exc?' disabled':'')+'><span><em class="g-'+(x.g==='máximo'?'max':x.g==='médio'?'med':x.g==='mínimo'?'min':'max')+'">'+x.g+'</em> '+hl(x.t,q)+'<span class="sr"> — grau '+x.g+'</span></span></label>'; }
  h+='</div><p class="fine">'+it.length+' atividade(s). Itens riscados foram excluídos ou revogados. A caracterização é qualitativa, por inspeção no local (item 15.1.3); exclui os agentes dos Anexos 11 e 12 (item 1).</p>';
  const s= sel===''?null:A13FULL[+sel];
  if(s) h+='<p><button class="ghost sm" data-insclr="a13sel">Limpar escolha</button></p>';
  const an13=NR15.find(x=>String(x.n)==='13'); h+=qualiCriteriosHtml(an13)+qualiChecklistHtml(an13);
  if(!s) return h+resultado(null,'médio','Escolha a atividade constatada.');
  if(s.g==='proibido') return h+'<div class="verdict v-c"><b>Exposição proibida</b><p>'+esc(s.t)+': nenhuma exposição ou contato é permitido; processo não hermetizado é risco grave e iminente.</p></div>';
  const r=qualiAvalia(an13); return h+resultado(r.ok,s.g,(r.ok?esc(s.ag.charAt(0)+s.ag.slice(1).toLowerCase())+': '+String(s.t).replace(/\.\s*$/,'')+'. ':'')+r.txt);
}
/* Anexos qualitativos da NR-15 (dados/nr15-quali.js): texto da norma, critérios do próprio texto e resultado com o item */
function qualiTexto(an){ const Q=typeof QUALI15!=='undefined'&&QUALI15[String(an.n)]; if(!Q) return '';
  return '<details class="qtexto" open><summary>Texto da norma (NR-15, Anexo '+esc(an.n)+')</summary><dl class="qtx">'+Q.texto.map(([i,t])=>'<dt>'+esc(i)+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl><p class="fine">Transcrição dos textos oficiais (anexo pelo PDF do MTE), conferida em 02/12/2026. <a href="'+esc(NR15_BASE_URL+Q.fonte)+'" target="_blank" rel="noopener">Abrir o PDF oficial ↗</a></p></details>'; }
/* ACGIH: avaliação complementar opcional (desligada por padrão): não é critério legal; quem define a insalubridade é a NR-15 */
const acgihOn = () => !!S.ins._acgih;
const temAcgih = t => /ACGIH/.test(t);
function qualiTemAcgih(Q){ return !!Q&&(((Q.acgih||[]).length>0)||(Q.checklist||[]).some(g=>temAcgih(g.g)||g.itens.some(temAcgih))||(Q.notas||[]).some(temAcgih)); }
function qualiAcgihHtml(an){ const Q=QUALI15[String(an.n)], L=(Q&&Q.acgih)||[]; if(!qualiTemAcgih(Q)) return '';
  const tog='<label class="cb acgtog" for="acg-'+esc(String(an.n))+'"><input id="acg-'+esc(String(an.n))+'" type="checkbox" data-acgtog="1"'+(acgihOn()?' checked':'')+'><span>Incluir avaliação complementar pela ACGIH (opcional: referência técnica, não é critério legal)</span></label>';
  if(!acgihOn()) return '<div class="qacgih off">'+tog+'</div>';
  return '<div class="qacgih">'+tog+(L.length?'<p class="qlt"><b>Referência técnica da ACGIH</b> <span class="small">valores-limite de exposição (TLVs) da ACGIH, edição 2026 · não é critério legal</span></p><p class="small">Quem define a insalubridade é a NR-15. Os critérios da ACGIH ajudam a entender em que condições a exposição realmente leva à doença e a avaliar a proteção, mas não são critério legal, não substituem o texto do anexo e não mudam o resultado acima.</p><ul>'+L.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p class="small">Os itens da ACGIH aparecem no check-list acima. Não são critério legal e não mudam o resultado.</p>')+'</div>'; }
function qualiNotas(an){ const Q=QUALI15[String(an.n)], N=((Q&&Q.notas)||[]).filter(n=>acgihOn()||!temAcgih(n)); return qualiAcgihHtml(an)+(N.length?'<ul class="qnotas">'+N.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':''); }
/* critérios do texto (decidem) e check-list de inspeção (roteiro; não muda o resultado) */
function qualiCriteriosHtml(an){ const Q=QUALI15[String(an.n)], C=(Q&&Q.criterios)||[]; if(!C.length) return '';
  return '<fieldset class="qcrit"><legend>Critérios do anexo (decidem o resultado)</legend>'+C.map(c=>icb('q'+an.n+'_'+c.k, esc(c.rot)+' <small>(item '+esc(c.item)+')</small>')).join('')+'</fieldset>'; }
function qualiChecklistHtml(an){ const Q=QUALI15[String(an.n)], L=(Q&&Q.checklist)||[]; if(!L.length) return '';
  let tot=0, feitos=0; const ver=t=>acgihOn()||!temAcgih(t);
  const grupos=L.map((g,gi)=>{ if(!ver(g.g)) return ''; const it=g.itens.map((t,ii)=>{ if(!ver(t)) return ''; const k='q'+an.n+'_c'+gi+'_'+ii; tot++; if(insv(k,false)) feitos++; return icb(k, esc(t)); }).join(''); return it?'<fieldset class="qchk"><legend>'+esc(g.g)+'</legend>'+it+'</fieldset>':''; }).join('');
  return '<div class="qlista"><p class="qlt"><b>Check-list de caracterização</b> <span class="small">'+feitos+' de '+tot+' itens verificados · roteiro de inspeção baseado no anexo; não muda o resultado e sai na folha de consulta</span></p>'+grupos+'</div>'; }
function qualiAvalia(an){ const r=qualiAvalia0(an); if(r.ok===true) r.txt+=' Antes de concluir, avalie a neutralização (NR-15, item 15.4.1): EPC ou EPI que elimine ou neutralize a exposição afasta o adicional.'; return r; }
function qualiAvalia0(an){
  const Q=QUALI15[String(an.n)], C=(Q&&Q.criterios)||[], v=c=>!!insv('q'+an.n+'_'+c.k,false);
  if(!C.some(v)) return {ok:null, txt:'Marque os critérios do anexo constatados na inspeção.'};
  const req=C.filter(c=>c.tipo==='req'), ou=C.filter(c=>c.tipo==='ou'), exc=C.filter(c=>c.tipo==='exc'&&v(c));
  if(exc.length) return {ok:false, txt:'Não caracteriza: '+exc.map(c=>'“'+c.rot+'” (item '+c.item+')').join('; ')+'.'};
  if(ou.length){ const s=ou.filter(v); return s.length?{ok:true, txt:'Caracteriza: '+s.map(c=>'“'+c.rot+'” (item '+c.item+')').join('; ')+'.'}:{ok:false, txt:'Nenhuma das atividades do anexo foi marcada.'}; }
  const falta=req.filter(c=>!v(c)); if(falta.length) return {ok:false, txt:'Não caracteriza pelos dados informados. Não foi constatado: '+falta.map(c=>'“'+c.rot+'” (item '+c.item+')').join('; ')+'.'};
  const itens=[...new Set(req.flatMap(c=>String(c.item).split(/\s+e\s+|;\s*/)))]; return {ok:true, txt:'Caracteriza: todos os requisitos do anexo foram constatados ('+(itens.length>1?'itens ':'item ')+itens.join(', ')+').'};
}
function quali15Html(an){
  const Q=typeof QUALI15!=='undefined'&&QUALI15[String(an.n)], g=an.g==='máximo'?'máximo':'médio';
  if(!Q) return icb('q'+an.n,'Condição constatada em inspeção (laudo qualitativo)')+resultado(insv('q'+an.n,false),g,'Caracterização qualitativa.');
  let h=qualiTexto(an);
  if(Q.dose){ /* Anexo 5: limites de dose da CNEN NN-3.01 */
    const n=k=>num(insv(k,'')); const m5=n('d5m'), a1=n('d1a'), cr=n('dcr'), pe=n('dpe'), ex=n('dex');
    h+='<p class="small"><b>Doses do histórico de dosimetria (mSv):</b></p>'+iin('d5m','Dose efetiva média anual em 5 anos consecutivos (mSv)','')+iin('d1a','Maior dose efetiva em um único ano (mSv)','')+iin('dcr','Dose equivalente anual no cristalino (mSv) · opcional','')+iin('dpe','Dose equivalente anual na pele (mSv) · opcional','')+iin('dex','Dose equivalente anual nas extremidades (mSv) · opcional','');
    const acima=[]; if(m5!==null&&m5>20) acima.push('média de '+brn(m5)+' mSv/ano > 20 mSv'); if(a1!==null&&a1>50) acima.push(brn(a1)+' mSv em um ano > 50 mSv'); if(cr!==null&&cr>20) acima.push('cristalino '+brn(cr)+' > 20 mSv'); if(pe!==null&&pe>500) acima.push('pele '+brn(pe)+' > 500 mSv'); if(ex!==null&&ex>500) acima.push('extremidades '+brn(ex)+' > 500 mSv');
    const algum=[m5,a1,cr,pe,ex].some(v=>v!==null);
    return h+resultado(algum?acima.length>0:null,g,algum?(acima.length?'Acima do limite da CNEN NN-3.01 ('+acima.join('; ')+'): Anexo 5 e item 15.1.1.':'Doses informadas dentro dos limites da CNEN NN-3.01: não caracteriza pelo Anexo 5.'):'Informe as doses do histórico de dosimetria para comparar com os limites da CNEN NN-3.01.')+qualiNotas(an);
  }
  const r=qualiAvalia(an);
  return h+qualiCriteriosHtml(an)+qualiChecklistHtml(an)+resultado(r.ok,g,r.txt)+qualiNotas(an);
}
function renderInsal(){
  ULT.ins=null;
  const an=NR15.find(x=>String(x.n)===String(S.a15))||NR15[0];
  let h='<section class="intro"><div><p class="eyebrow">NR-15 · Trabalhista</p><h2>Insalubridade</h2><p class="muted">Adicional de 40%, 20% ou 10% conforme o grau (item 15.2). Com mais de um agente, vale só o de grau mais elevado (item 15.3). Base: salário mínimo, salvo norma coletiva (Súmula Vinculante 4).</p></div></section>';
  h+='<label class="f anxsel" for="anx15sel"><span>Anexo da NR-15</span><select id="anx15sel" data-anxsel="a15">'+NR15.map(x=>'<option value="'+x.n+'"'+(x===an?' selected':'')+'>Anexo '+x.n+' — '+esc(x.t)+(x.tipo==='revogado'?' (revogado)':'')+'</option>').join('')+'</select></label>';
  h+='<div class="anx" role="group" aria-label="Anexos da NR-15">'+NR15.map(x=>'<button aria-pressed="'+(x===an)+'" data-a15="'+x.n+'" class="'+(x===an?'on':'')+(x.tipo==='revogado'?' off':'')+'"><b>Anexo '+x.n+(x.tipo==='revogado'?' · revogado':'')+'</b><span>'+esc(x.t)+'</span></button>').join('')+'</div>';
  const wide = an.n===11||an.n===13;
  h+='<div class="grid2 '+(wide?'one':'wide-l')+'"><section class="panel" id="pinsal"><div class="ph"><div class="fhead"><p class="eyebrow">Anexo '+an.n+' · grau '+esc(an.g)+'</p><span class="btns">'+favBtn('a15:'+an.n,'NR-15, Anexo '+an.n+' — '+an.t)+linkBtn('a15:'+an.n)+'<button class="printbtn" data-print="insal">Imprimir / PDF</button></span></div><h3>'+esc(an.t)+'</h3><p>'+esc(an.s)+'</p></div><div class="calcbox" id="calcbox">';
  if(an.tipo==='calc') h+=calcIns(an);
  else if(an.tipo==='quali' && an.n==='13-A'){ h+=qualiTexto(an)+'<div class="note"><b>Este anexo não caracteriza insalubridade.</b> É um anexo de prevenção da exposição ao benzeno: não consta do quadro "Graus de insalubridade" da NR-15 e o VRT-MPT não é limite de tolerância. A caracterização pela exposição ao benzeno se faz pelo Anexo 13 (hidrocarbonetos e outros compostos de carbono). <button class="ghost sm" data-a15="13">Abrir o Anexo 13</button></div>'+qualiNotas(an); }
  else if(an.tipo==='quali') h+=quali15Html(an);
  else if(an.tipo==='lista' && an.lista==='a14'){ const k=insv('a14',''); h+=qualiTexto(an)+'<div class="opts">'+A14.map((x,j)=>'<label class="opt" for="a14-'+j+'"><input type="radio" name="a14" id="a14-'+j+'" data-ins="a14" value="'+j+'"'+(String(k)===String(j)?' checked':'')+'><span><em class="g-'+(x.g==='máximo'?'max':'med')+'">'+x.g+'</em> '+esc(x.t)+'<span class="sr"> — grau '+x.g+'</span></span></label>').join('')+'</div>'+(k!==''?'<p><button class="ghost sm" data-insclr="a14">Limpar escolha</button></p>':'')+qualiCriteriosHtml(an)+qualiChecklistHtml(an);
    const r=qualiAvalia(an); h+=(k===''?resultado(null,'médio','Escolha a atividade da lista.'):resultado(r.ok,A14[k].g,(r.ok?'Atividade listada: '+String(A14[k].t).replace(/\.\s*$/,'')+'. ':'')+r.txt+' Para aposentadoria especial, o Anexo 14 não se aplica (código 3.0.1).'))+qualiNotas(an); }
  else if(an.tipo==='lista' && an.lista==='a13') h+=qualiTexto(an)+a13Lista()+qualiNotas(an);
  else h+='<p class="muted">Anexo revogado. Não gera adicional.</p>';
  h+=trabAddBtn('ins');
  h+='</div></section><aside class="panel">'+quesitosHtml('ins','Roteiro de quesitos — insalubridade')+'<div class="ph"><h3>Valor do adicional</h3></div>'+'<label class="f" for="i-base"><span>Base de cálculo (R$)</span><input id="i-base" type="text" inputmode="decimal" step="0.01" data-ins="base" value="'+esc(insv('base',''))+'" placeholder="Salário mínimo, ou a base que a norma coletiva fixar para o adicional (SV 4)"></label><p class="fine">Informe a base para ver o valor mensal no resultado.</p><div class="ph"><h3>Súmulas e OJs</h3></div><ul class="sm-list">'+['s47','s80','s289','s448','oj173','sv4','irr17','tst180','tst209'].map(k=>'<li><b>'+TESES[k].num+'</b> '+esc(TESES[k].tese)+'</li>').join('')+'</ul><div class="ph"><h3>Itens gerais</h3></div><dl class="dl16 small"><dt>NR-15, 15.4.1.3</dt><dd>O laudo caracterizador da insalubridade deve ficar disponível aos trabalhadores, aos sindicatos das categorias profissionais e à inspeção do trabalho (Portaria MTE 2.021/2025, vigente desde 03/04/2026).</dd><dt>NR-01, 1.5.2</dt><dd>A caracterização de atividades insalubres ou perigosas segue a NR-15 e a NR-16. Os fatores de risco psicossociais (item 1.5.3.1.4, vigente desde 26/05/2026, Portarias MTE 1.419/2024 e 765/2025) entram no PGR, mas não geram adicional nem tempo especial.</dd></dl></aside></div>';
  return h+trabHtml()+verTambemHtml('a15:'+S.a15);
}

/* ---------- PERICULOSIDADE ---------- */
const EXPQ = {
 q2:{rot:'Pólvoras químicas, artifícios pirotécnicos e produtos para misturas explosivas (Quadro 2)', t:[[4500,45],[45000,90],[90000,110],[225000,180]]},
 q3:{rot:'Explosivos iniciadores (Quadro 3)', t:[[20,75],[200,220],[900,300],[2200,370],[4500,460],[6800,500],[9000,530]]},
 q4:{rot:'Explosivos de ruptura e pólvoras mecânicas (Quadro 4)', t:[[23,45],[45,75],[90,110],[135,160],[180,200],[225,220],[270,250],[300,265],[360,280],[400,300],[450,310],[680,345],[900,365],[1300,405],[1800,435],[2200,460],[2700,480],[3100,490],[3600,510],[4000,520],[4500,530],[6800,570],[9000,620],[11300,660],[13600,700],[18100,780],[22600,860],[34000,1000],[45300,1100],[68000,1150],[90700,1250],[113300,1350]]}
};
const pk = (an,sel,k)=>an+':'+sel+':'+k;
function pget(k,d){ const v=S.per[k]; return v===undefined?d:v; }
function pcb(id,k,lab){ return '<label class="cb" for="'+id+'"><input id="'+id+'" type="checkbox" data-per="'+k+'"'+(pget(k,false)?' checked':'')+'><span>'+lab+'</span></label>'; }
function pin(k,lab,attrs='step="any"'){ const id='p-'+k.replace(/[^a-z0-9]/gi,'-'); return '<label class="f" for="'+id+'"><span>'+lab+'</span><input id="'+id+'" type="text" inputmode="decimal" data-per="'+k+'" value="'+esc(pget(k,''))+'" '+attrs+'></label>'; }
function psel(k,lab,opts,d){ const id='p-'+k.replace(/[^a-z0-9]/gi,'-'), v=pget(k,d); return '<label class="f" for="'+id+'"><span>'+lab+'</span><select id="'+id+'" data-per="'+k+'">'+opts.map(([a,b])=>'<option value="'+a+'"'+(String(v)===String(a)?' selected':'')+'>'+esc(b)+'</option>').join('')+'</select></label>'; }
function selected(an,sel){ const sec=an.secoes.find(s=>s.sel===sel); if(!sec) return []; return sec.itens.filter(it=>pget(pk(an.id,sel,it[0]),false)); }
function calcExplosivos(an){
  const tp=pget('a1:exp:tp','q4'), kg=num(pget('a1:exp:kg',''),true), dist=num(pget('a1:exp:d',''),true), bar=pget('a1:exp:bar',false);
  const q=EXPQ[tp]; let r=null, acima=false;
  if(kg!==null){ const row=q.t.find(([lim])=>kg<=lim); if(row) r=row[1]; else { r=q.t[q.t.length-1][1]; acima=true; } if(bar&&tp==='q4') r=r/2; }
  const dentro = r!==null && dist!==null && dist<=r;
  let h='<div class="pcalc">'+psel('a1:exp:tp','Material armazenado',Object.entries(EXPQ).map(([k,v])=>[k,v.rot]),'q4')+pin('a1:exp:kg','Quantidade armazenada (kg)')+(tp==='q4'?pcb('p-a1-bar','a1:exp:bar','Depósito barricado ou entrincheirado (distância reduzida à metade)'):'')+pin('a1:exp:d','Distância do posto de trabalho ao depósito (m)')+'</div>';
  if(r!==null) h+='<div class="kv"><div><span>Raio da área de risco</span><b>'+brn(r)+' m</b></div>'+(dist!==null?'<div><span>Posto de trabalho</span><b>'+(dentro?'dentro da área de risco':'fora da área de risco')+'</b></div>':'')+'</div>'+(acima?'<p class="warn">'+(tp==='q4'?'Quantidade acima da última linha do Quadro 4 (113.300 kg): o quadro não fixa distância para quantidades maiores; adotada a maior distância do quadro (1.350 m).':'Quantidade acima do máximo admitido pelo quadro, que não pode ser ultrapassado.')+'</p>':'');
  return {h, ok:dentro, txt: dentro?'Permanência na área de risco do depósito (item 3, raio de '+brn(r)+' m).':''};
}
function calcTransporte(){
  const tp=pget('a2:tr:tp','liq'), q=num(pget('a2:tr:q',''),true), prop=pget('a2:tr:prop',false), e41=pget('a2:tr:41',false), e42=pget('a2:tr:42',false);
  const lim= tp==='liq'?200:135, un= tp==='liq'?'litros':'kg';
  let h='<div class="pcalc">'+psel('a2:tr:tp','Produto transportado',[['liq','Inflamável líquido'],['gas','Inflamável gasoso liquefeito']],'liq')+pin('a2:tr:q','Quantidade total transportada ('+un+')')+pcb('p-a2-prop','a2:tr:prop','Somente tanques de consumo próprio, originais de fábrica ou suplementares certificados (16.6.1 e 16.6.1.1)')+(tp==='liq'?pcb('p-a2-41','a2:tr:41','Embalagens certificadas dentro dos limites do Quadro I (item 4.1)')+pcb('p-a2-42','a2:tr:42','Recipientes de até 5 L lacrados na fabricação (item 4.2)'):'')+'</div>';
  let ok=false, txt='';
  if(q!==null){ if(prop) txt='Não enquadra no transporte: tanques de consumo próprio não contam (16.6.1 e 16.6.1.1).'; else if(tp==='liq'&&(e41||e42)) txt='Não enquadra no transporte: excluído pelo item '+(e41?'4.1':'4.2')+' do Anexo II.'; else if(q>=lim){ ok=true; txt='Enquadra no transporte: '+brn(q)+' '+un+' (igual ou acima de '+lim+' '+un+'; item 16.6 e alínea '+(tp==='liq'?'j':'l')+' do Anexo II).'+(q===lim?' Exatamente no limite: o item 16.6 exclui o transporte "até" '+lim+' '+un+', mas a alínea '+(tp==='liq'?'j':'l')+' do Anexo II o considera perigoso a partir de '+lim+' '+un+'; a norma é contraditória neste ponto.':''); } else txt='Não enquadra no transporte: '+brn(q)+' '+un+', abaixo de '+lim+' '+un+' (pequena quantidade, item 16.6). Pela alínea '+(tp==='liq'?'j':'l')+' do Anexo II, a partir de '+lim+' '+un+' já é perigoso.'; }
  if(txt) h+='<p class="'+(ok?'okline':'muted small')+'">'+esc(txt)+'</p>';
  return {h, ok, txt};
}
function secHtml(an,sec){
  let h='<section class="sec16"><h4>'+esc(sec.tit)+'</h4>';
  if(sec.txt) h+='<p class="just">'+esc(sec.txt)+'</p>';
  if(sec.lista) h+='<details><summary>Ver '+sec.lista.length+' itens</summary><dl class="dl16">'+sec.lista.map(([k,t])=>'<dt>'+esc(k)+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl></details>';
  if(sec.sel){ const exc=sec.sel==='exc';
    h+='<div class="scrollx"><table class="pt t16'+(exc?' exc':'')+'"><thead><tr><th class="ck"><span class="sr">Marcar</span></th><th>Item</th>'+sec.cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+
      sec.itens.map(it=>{ const k=pk(an.id,sec.sel,it[0]), id='p-'+k.replace(/[^a-z0-9]/gi,'-'), on=pget(k,false); return '<tr class="'+(on?'on':'')+'"><td class="ck"><input type="checkbox" id="'+id+'" data-per="'+k+'"'+(on?' checked':'')+'></td><td class="mono"><label for="'+id+'">'+esc(it[0])+'</label></td><td><label for="'+id+'">'+esc(it[1])+'</label></td><td>'+esc(it[2])+'</td></tr>'; }).join('')+'</tbody></table></div>';
  }
  if(sec.calc==='explosivos'){ const c=calcExplosivos(an); h+=c.h; }
  if(sec.calc==='transporte'){ const c=calcTransporte(); h+=c.h; }
  return h+'</section>';
}
function avaliaPeric(an){
  const atv=selected(an,'atv'), area=selected(an,'area'), exc=selected(an,'exc'), cond=selected(an,'cond'), sep=selected(an,'sep');
  const why=[]; let base=false, falta='';
  if(an.id==='a1'){ const c=calcExplosivos(an); base=atv.length>0||c.ok; atv.forEach(x=>why.push('Quadro 1, alínea '+x[0]+') '+x[1].toLowerCase())); if(c.ok) why.push(c.txt); if(!base) falta='Marque a atividade do Quadro 1 ou calcule a posição em relação ao depósito (item 3).'; }
  else if(an.id==='a2'){ const c=calcTransporte(); base=atv.length>0||area.length>0||c.ok; atv.forEach(x=>why.push('Item 1, alínea '+x[0]+'): '+x[1]+(x[2]!==x[1]?' (têm direito: '+x[2].charAt(0).toLowerCase()+x[2].slice(1).replace(/\.$/,'')+')':''))); area.forEach(x=>why.push('Área de risco 3.'+x[0]+') '+x[1]+': '+x[2].toLowerCase())); if(c.ok) why.push(c.txt); if(!base) falta='Marque a atividade (item 1), a área de risco (item 3) ou informe o transporte.'; }
  else if(an.id==='a3'){ base=cond.length>0&&atv.length>0; cond.forEach(x=>why.push('Item 2, alínea '+x[0]+') '+x[1])); atv.forEach(x=>why.push('Item 3: '+x[1])); if(!base) falta=!cond.length?'Falta atender a uma das condições do item 2 (quem é profissional de segurança).':'Marque a atividade do item 3.'; }
  else if(an.id==='a4'){ const abc=atv.filter(x=>x[0]!=='d'), d=atv.some(x=>x[0]==='d'); base=abc.length>0||(d&&sep.length>0); atv.forEach(x=>why.push('Item 1, alínea '+x[0]+') '+x[2])); sep.forEach(x=>why.push('Quadro I, atividade '+x[0])); if(!base) falta= d?'Para o SEP (alínea d), marque a atividade e a área do Quadro I.':'Marque a hipótese do item 1.'; }
  else { base=atv.length>0; atv.forEach(x=>why.push((an.id==='ar'?'Atividade ':'Item ')+x[0]+': '+x[1])); if(!base) falta='Marque a atividade ou operação do anexo.'; }
  const fr=pget(an.id+':fr',''); const frOk = fr==='perm'||fr==='int';
  if(!base) return {st:'I', b:'Dados insuficientes para a caracterização', p:falta};
  if(!fr&&!exc.length) return {st:'I', b:'Dados insuficientes para a caracterização', p:'Informe a frequência da exposição (permanente, intermitente, eventual ou por tempo extremamente reduzido).'};
  if(exc.length) return {st:'N', b:'Não caracteriza periculosidade pelos itens marcados', p:'Hipótese de exclusão: '+exc.map(x=>x[0]+' — '+x[1]).join('; ')+'.'};
  if(!frOk) return {st:'N', b:'Não caracteriza periculosidade pelos itens marcados', p:'Contato eventual ou habitual por tempo extremamente reduzido (Súmula 364'+(an.id==='a4'?'; Anexo 4, item 3':'')+').'};
  return {st:'E', b:'Caracteriza periculosidade pelos itens marcados (adicional de 30%)', p:why.join(' · ')+(fr==='int'?' Exposição intermitente: adicional integral (Súmula 364'+(an.id==='a4'?'; Anexo 4, item 3':'')+').':'')};
}
function renderPeric(){
  const an=NR16.find(x=>x.id===S.a16)||NR16[0], sal=num(pget('sal',''),true);
  let h='<section class="intro"><div><p class="eyebrow">NR-16 · CLT, art. 193</p><h2>Periculosidade</h2><p class="muted">Adicional de 30% sobre o salário-base, sem gratificações, prêmios ou participação nos lucros (item 16.2). O empregado pode optar pela insalubridade; os adicionais não se acumulam (art. 193, §2º; IRR Tema 17). Marque, em cada anexo, os itens da norma constatados na inspeção.</p></div></section>';
  h+='<label class="f anxsel" for="anx16sel"><span>Anexo da NR-16</span><select id="anx16sel" data-anxsel="a16">'+NR16.map(x=>'<option value="'+x.id+'"'+(x===an?' selected':'')+'>'+esc(x.n)+' — '+esc(x.t)+'</option>').join('')+'</select></label>';
  h+='<div class="anx anx16" role="group" aria-label="Anexos da NR-16">'+NR16.map(x=>'<button aria-pressed="'+(x===an)+'" data-a16="'+x.id+'" class="'+(x===an?'on':'')+'"><b>'+esc(x.n)+'</b><span>'+esc(x.t)+'</span></button>').join('')+'</div>';
  const r=avaliaPeric(an); ULT.per={st:r.st, grau:'', txt:semTag(r.b+'. '+r.p), ref:'NR-16, '+an.n+' — '+an.t};
  h+='<div class="grid2 one"><section class="panel" id="pperic"><div class="ph"><div class="fhead"><p class="eyebrow">'+esc(an.n)+' · '+esc(an.port)+'</p><span class="btns">'+favBtn('a16:'+an.id,'NR-16, '+an.n+' — '+an.t)+linkBtn('a16:'+an.id)+'<button class="printbtn" data-print="peric">Imprimir / PDF</button></span></div><h3>'+esc(an.t)+'</h3></div>'+
   an.secoes.map(sec=>secHtml(an,sec)).join('')+
   '<section class="sec16"><h4>Frequência da exposição (Súmula 364'+(an.id==='a4'?' e item 3 do Anexo 4':'')+')</h4><fieldset class="fr"><legend class="sr">Frequência</legend>'+[['perm','Permanente'],['int','Intermitente'],['ev','Eventual (fortuito)'],['red','Habitual por tempo extremamente reduzido']].map(([k,t])=>'<label class="cb" for="fr-'+k+'"><input type="radio" name="fr-'+an.id+'" id="fr-'+k+'" data-per="'+an.id+':fr" value="'+k+'"'+(pget(an.id+':fr','')===k?' checked':'')+'><span>'+t+'</span></label>').join('')+'</fieldset></section>'+
   '<div class="pcalc">'+pin('sal','Salário-base (R$) — opcional','step="0.01"')+'</div>'+
   '<div class="vbar" aria-hidden="true"><span class="vb-'+r.st+'">'+esc(r.b)+'</span><a href="#pres" data-vres="1" tabindex="-1">Ver resultado ↓</a></div>'+
   '<div class="verdict '+(r.st==='E'?'v-e':r.st==='N'?'v-n':'v-i')+'" id="pres" tabindex="-1" aria-live="polite"><b>'+esc(r.b)+(r.st==='E'&&sal?' · R$ '+(sal*0.3).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' por mês':'')+'</b><p>'+esc(r.p)+'</p></div>'+
   trabAddBtn('per')+'<div class="btns"><button class="ghost sm" data-perclr="'+an.id+'">Limpar marcações deste anexo</button></div></section>'+
   '<aside class="panel">'+quesitosHtml('per','Roteiro de quesitos — periculosidade')+'<div class="ph"><h3>Itens gerais da NR-16</h3></div><dl class="dl16 small">'+NR16_GERAL.map(([k,t])=>'<dt>'+k+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl><div class="ph"><h3>Jurisprudência relacionada</h3></div><ul class="sm-list">'+(an.j.length?an.j.map(k=>'<li><b>'+TESES[k].num+'</b> '+esc(TESES[k].tese)+'</li>').join(''):'<li>Sem súmula específica cadastrada.</li>')+'<li><b>IRR Tema 17</b> '+esc(TESES.irr17.tese)+'</li></ul><p class="fine">Na aposentadoria especial, a periculosidade por si só não gera tempo especial depois de 1997: veja STF, Tema 1209, e a ficha de eletricidade.</p></aside></div>';
  return h+trabHtml()+verTambemHtml('a16:'+S.a16);
}

/* ---------- TESES ---------- */
document.addEventListener('click', ev=>{ const b=ev.target.closest&&ev.target.closest('[data-tlimpa]'); if(!b) return; S.tq=''; S.tf='todos'; S.tsit='todas'; render(); });
const SIT_ROT={firmada:'Tese firmada', embargos:'Embargos pendentes', julgamento:'Em julgamento', revisao:'Em revisão'};
const sitRot = t => t.sit==='firmada' && /Súmula|OJ/.test(t.num) ? 'Vigente' : SIT_ROT[t.sit]||'Tese firmada';
function citacao(k){ const t=TESES[k]; return t.trib+', '+t.num+(t.ref&&t.ref!=='—'?' ('+t.ref+')':'')+(t.ano?', '+t.ano:'')+' — '+t.titulo+'. '+t.tese+' ['+sitRot(t)+'. Resumo do Caracterizador Pericial: confira a íntegra antes de citar.]'; }
function renderTeses(){
  const f=S.tf, fs=S.tsit||'todas', tq=normTxt(S.tq||''); const items=Object.entries(TESES).filter(([k,t])=>(f==='todos'||(f==='prev'&&t.area==='prev')||(f==='trab'&&t.area==='trab')||t.trib===f)&&(fs==='todas'||(fs==='abertas'?t.sit!=='firmada':fs==='embargos'?t.sit==='embargos':t.sit==='firmada'))&&(!tq||normTxt(t.num+' '+t.titulo+' '+t.tese+' '+t.trib+' '+(t.ref||'')).includes(tq)));
  const usos=k=>AGENTS.filter(a=>(a.juris||[]).includes('T:'+k));
  const nAbertas=Object.values(TESES).filter(t=>t.sit!=='firmada').length;
  let h='<section class="intro"><div><p class="eyebrow">Jurisprudência</p><h2>Teses que mudam a análise</h2><p class="muted">Resumos para consulta, sem a redação oficial. Antes de citar, confira a íntegra e verifique se houve revisão ou modulação. A etiqueta mostra a situação em '+brData((FONTES_OK.find(x=>x.id==='stj')||{}).conferido||'')+'.</p></div></section>';
  h+='<div class="libbar"><label class="f grow" for="tq"><span>Pesquisar nas teses</span><input id="tq" type="search" data-st="tq" value="'+esc(S.tq||'')+'" placeholder="Ex.: EPI, ruído, vigilante, Súmula 364, REsp 2.082.072"></label></div>';
  h+='<div class="filt">'+[['todos','Todas'],['prev','Previdenciário'],['trab','Trabalhista'],['STF','STF'],['STJ','STJ'],['TNU','TNU'],['TST','TST']].map(([k,t])=>'<button data-tf="'+k+'" class="'+(f===k?'on':'')+'">'+t+'</button>').join('')+'</div>';
  h+='<div class="filt">'+[['todas','Qualquer situação'],['firmadas','Firmadas e vigentes'],['abertas','Em aberto ('+nAbertas+')'],['embargos','Embargos pendentes ('+Object.values(TESES).filter(t=>t.sit==='embargos').length+')']].map(([k,t])=>'<button data-tsit="'+k+'" class="'+(fs===k?'on':'')+'">'+t+'</button>').join('')+'</div>';
  h+='<div class="resbar"><p class="muted small">'+(items.length?plural(items.length,'resultado','resultados')+'.':'Nenhuma tese encontrada. Tente outro termo ou <button class="linkbtn" data-tlimpa="1">limpe a busca e os filtros</button>.')+'</p>'+(items.length?'<button class="printbtn" data-print="teses">Imprimir '+(items.length===1?'esta tese':'estas '+items.length+' teses')+'</button>':'')+'</div>';
  h+='<div class="teses">'+items.map(([k,t])=>{ const u=usos(k); return '<article class="tese" id="tese-'+k+'"><header><span class="trib t-'+t.trib+'">'+t.trib+'</span><b>'+esc(t.num)+'</b>'+(t.ano?'<span class="ano">'+t.ano+'</span>':'')+'<span class="sit sit-'+t.sit+'">'+esc(sitRot(t))+'</span>'+(t.conf?'<span class="conf" title="Data da última conferência da situação com a fonte">conferida em '+brData(t.conf)+'</span>':'')+'</header><h3 class="tesetit">'+esc(t.titulo)+'</h3><p>'+esc(t.tese)+'</p>'+(t.ref&&t.ref!=='—'?'<p class="ref">'+esc(t.ref)+'</p>':'')+(u.length?'<p class="uso">Fichas: '+u.map(a=>'<a href="#aposentadoria/agentes" data-ag="'+a.id+'">'+esc(a.nome)+'</a>').join(', ')+'</p>':'')+'<div class="btns">'+favBtn('tese:'+k,t.trib+', '+t.num+' — '+t.titulo)+'<button class="ghost sm" data-cite="'+k+'">Copiar citação</button><button class="ghost sm" data-tlink="'+k+'">Copiar link</button><button class="ghost sm" data-print="tese:'+k+'">Imprimir</button></div></article>'; }).join('')+'</div>';
  return h;
}

/* ---------- BIBLIOTECA ---------- */
const LIBT = [
 ['d3048_IV','Anexo IV — Decreto 3.048/99',['Código','Agente nocivo e atividades','Tempo']],
 ['d2172_IV','Anexo IV — Decreto 2.172/97',['Código','Agente nocivo e atividades','Tempo']],
 ['d53831_ag','Decreto 53.831/64 — agentes (1.x)',['Código','Campo de aplicação','Serviços e atividades','Classificação','Tempo','Observações']],
 ['d53831_at','Decreto 53.831/64 — atividades profissionais (2.x)',['Código','Campo de aplicação','Atividades','Classificação','Tempo','Observações']],
 ['d83080_I','Decreto 83.080/79 — Anexo I (agentes)',['Código','Campo de aplicação','Atividade profissional','Tempo']],
 ['d83080_II','Decreto 83.080/79 — Anexo II (grupos profissionais)',['Código','Atividade profissional','Tempo']],
 ['linach','LINACH — Grupo 1 (Portaria Interministerial 9/2014)',['Agente','CAS']],
 ['linach_manual','LINACH — considerações do Manual de Aposentadoria Especial (INSS, 2018)',['Texto']],
 ['glossario','Glossário técnico e jurídico',['Termo','Definição']],
 ['ag_cancer','Cancerígenos do Anexo IV × LINACH',['Agente do Anexo IV','Código','LINACH Grupo 1','CAS']],
 ['aq_quant','Químicos do Anexo IV com limite (NR-15, Anexo 11/12)',['Agente','Valor teto','Absorção pela pele','ppm','mg/m³']],
 ['aq_qual','Químicos do Anexo IV de avaliação qualitativa',['Agente']],
 ['txt_resumo','Resumo da legislação previdenciária',['Texto']],
 ['txt_cpc','CPC — prova pericial (arts. 464 a 480)',['Texto']],
 ['txt_regressivas','Ações regressivas do INSS — fundamentos',['Texto']],
 ['txt_legcompl','Legislação complementar do Decreto 53.831/64',['Texto']]
];
/* destaca no texto puro e só depois escapa: o termo nunca casa dentro de <mark> ou de entidades */
function marcar(s,res){ s=String(s??''); res=res.filter(Boolean); if(!res.length) return esc(s); const iv=[]; res.forEach(re=>{ re.lastIndex=0; let m; while((m=re.exec(s))){ if(!m[0]){ re.lastIndex++; continue; } iv.push([m.index,m.index+m[0].length]); } }); if(!iv.length) return esc(s); iv.sort((a,b)=>a[0]-b[0]); const u=[]; iv.forEach(x=>{ const l=u[u.length-1]; if(l&&x[0]<=l[1]) l[1]=Math.max(l[1],x[1]); else u.push(x.slice()); }); let o='', p=0; u.forEach(([a,b])=>{ o+=esc(s.slice(p,a))+'<mark>'+esc(s.slice(a,b))+'</mark>'; p=b; }); return o+esc(s.slice(p)); }
function hl(s,q){ if(!q) return esc(s); return marcar(s,[new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi')]); }
function cellHtml(v,q){ v=String(v||''); if(/^https?:\/\//.test(v)) return '<a href="'+esc(v)+'" target="_blank" rel="noopener">'+esc(v.replace(/^https?:\/\/(www\.)?/,'').slice(0,60))+'…</a>'; return hl(v,q); }
function renderBib(){
  const vis='<nav class="subtabs" aria-label="Biblioteca"><a href="#biblioteca"'+(S.libv!=='textos'&&S.libv!=='historico'?' class="on" aria-current="page"':'')+'>Quadros e tabelas</a><a href="#biblioteca/textos"'+(S.libv==='textos'?' class="on" aria-current="page"':'')+'>Textos legais navegáveis</a>'+(typeof HISTORICO_NR!=='undefined'?'<a href="#biblioteca/historico"'+(S.libv==='historico'?' class="on" aria-current="page"':'')+'>Histórico das NRs</a>':'')+'</nav>';
  if(S.libv==='historico'&&typeof HISTORICO_NR!=='undefined') return '<section class="intro"><div><p class="eyebrow">Biblioteca</p><h2>Histórico das NRs</h2><p class="muted">Portarias que alteraram a NR-01, a NR-15 e a NR-16 desde 1978, com o que o texto consolidado do MTE anota sobre cada uma. Útil para saber qual redação valia na época de um período.</p></div></section>'+vis+renderHistorico();
  if(S.libv==='textos') return '<section class="intro"><div><p class="eyebrow">Biblioteca</p><h2>Textos legais navegáveis</h2><p class="muted">Lei 8.213/91 (arts. 57 e 58), IN 128/2022 (arts. 286 a 302), NR-01 (item 1.5 e Anexo I) e os itens gerais da NR-15 e da NR-16, com link e citação para cada artigo ou item.</p></div></section>'+vis+renderTextos();
  const q=S.q.trim(), norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(), nq=norm(q);
  const tabs = S.lib==='todas' ? LIBT : LIBT.filter(t=>t[0]===S.lib);
  let h='<section class="intro"><div><p class="eyebrow">Biblioteca</p><h2>Normas e quadros</h2><p class="muted">Quadros dos decretos, Anexo IV, LINACH e legislação complementar, com pesquisa. A IN 77/2015 foi revogada pela IN 128/2022 e não consta aqui.</p></div></section>';
  h+=vis;
  h+='<div class="libbar"><label class="f" for="lib-sel"><span>Quadro</span><select id="lib-sel" data-lib="1"><option value="todas"'+(S.lib==='todas'?' selected':'')+'>Todos os quadros</option>'+LIBT.map(t=>'<option value="'+t[0]+'"'+(S.lib===t[0]?' selected':'')+'>'+esc(t[1])+'</option>').join('')+'</select></label><label class="f grow" for="lib-q"><span>Pesquisar</span><input id="lib-q" type="search" value="'+esc(S.q)+'" placeholder="Ex.: soldagem, 1.0.19, caldeira, benzeno" data-q="1"></label></div>';
  let total=0;
  for(const [k,tit,heads] of tabs){
    let rows=LIB[k]||[]; rows=rows.map(r=>Array.isArray(r)?r:[r]);
    if(nq) rows=rows.filter(r=>norm(r.join(' ')).includes(nq));
    if(!rows.length) continue; total+=rows.length;
    const shown = rows.slice(0, S.lib==='todas'?25:400);
    h+='<section class="panel"><div class="ph"><h3>'+esc(tit)+'</h3><p class="muted small">'+plural(rows.length,'registro','registros')+(shown.length<rows.length?' · mostrando '+shown.length:'')+'</p></div><div class="scrollx"><table class="pt lib"><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+shown.map(r=>'<tr>'+heads.map((_,j)=>'<td class="pre">'+cellHtml(r[j],q)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
  }
  if(!total) h+='<p class="empty">Nada encontrado para "'+esc(q)+'".</p>';
  return h;
}

/* ---------- roteamento e eventos ---------- */
/* ---------- BUSCA GERAL ---------- */
let IDX=null;
function buildIndex(){
  const E=[]; const add=(sec,t,s,go,extra='')=>E.push({sec,t,s,go,n:normTxt(t+' '+s+' '+extra)});
  AGENTS.forEach(a=>add('Aposentadoria especial — agentes',a.nome,[a.c53.length?'53.831: '+a.c53.join(', '):'',a.cIV?'Anexo IV: '+a.cIV:'','NR-15: '+a.nr15].filter(Boolean).join(' · '),'ag:'+a.id,(a.kw||[]).join(' ')+' '+a.periodos.flat().join(' ')+' '+a.perito.join(' ')+' '+a.inss.join(' ')));
  A11.forEach((x,k)=>add('NR-15, Anexo 11 — agentes químicos com LT',x.n,(x.ppm!==null?x.ppm+' ppm · ':'')+(x.mg!==null?x.mg+' mg/m³ · ':'')+(x.g?'grau '+x.g:'')+(x.teto?' · valor teto':'')+([...(x.vide||[]),...(x.al||[])].length?' · também: '+[...(x.vide||[]),...(x.al||[])].join(', '):''),'a11:'+k));
  A13FULL.forEach((x,k)=>{ if(x.g!=='nota') add('NR-15, Anexo 13 — atividades com agentes químicos',x.t,x.ag.charAt(0)+x.ag.slice(1).toLowerCase()+' · grau '+x.g+(x.exc?' · excluído/revogado':''),'a13:'+k); });
  A14.forEach(x=>add('NR-15, Anexo 14 — agentes biológicos',x.t,'grau '+x.g,'a15:14'));
  NR15.forEach(x=>add('NR-15 — anexos',('Anexo '+x.n+' — '+x.t),x.s,'a15:'+x.n));
  NR16.forEach(x=>x.secoes.forEach(sec=>{ (sec.itens||[]).forEach(it=>add('NR-16 — periculosidade',x.n+' ('+x.t+') — '+it[1],sec.tit+(it[2]?' · '+it[2]:''),'a16:'+x.id)); (sec.lista||[]).forEach(it=>add('NR-16 — periculosidade',x.n+' ('+x.t+') — '+sec.tit.split(' — ')[0]+' '+it[0],it[1],'a16:'+x.id)); if(sec.txt) add('NR-16 — periculosidade',x.n+' ('+x.t+') — '+sec.tit,sec.txt,'a16:'+x.id); })); NR16_GERAL.forEach(([k,t])=>add('NR-16 — periculosidade','Item '+k,t,'a16:a2'));
  Object.entries(TESES).forEach(([k,t])=>add('Teses e súmulas',t.trib+', '+t.num+' — '+t.titulo,t.tese,'tese:'+k));
  if(typeof FUNCOES!=='undefined') FUNCOES.forEach((x,i)=>add('Consulta por função',x.f,x.obs,'funcao:'+i,(x.sin||[]).join(' ')));
  docsTexto().forEach(d=>d.itens.forEach(it=>add('Textos legais — '+d.curto,it.rot+' — '+d.tit.split(' — ')[0],it.pars.join(' '),'txt:'+d.id+'/'+it.id)));
  if(typeof HISTORICO_NR!=='undefined') Object.entries(HISTORICO_NR).forEach(([id,d])=>d.hist.concat(d.fora).forEach(h=>add('Histórico das NRs — '+d.nome,h.port+(h.dou?' (DOU '+h.dou+')':''),(h.onde||[]).join('; ')||'Consta do cabeçalho de alterações da '+d.nome+'.','hist:'+id,h.port.replace(/\./g,''))));
  [['Simulação de enquadramento','Informe períodos, agentes e medições e veja como cada regra os trata, com o total de tempo especial.','aposentadoria/caso','simular simulacao calcular tempo especial periodos caso aposentadoria'],
   ['Resultado da simulação','Tempo especial pelos dois critérios, tempo exigido e trechos pendentes.','aposentadoria/resultado','resultado total tempo exigido'],
   ['Regra na data','Qual regra valia numa data, agente por agente, e comparação entre duas datas.','aposentadoria/data','data linha do tempo comparar datas regra vigente'],
   ['Comparar agentes','Dois ou três agentes lado a lado.','aposentadoria/comparar','comparar agentes'],
   ['Calculadora de dose de ruído — NR-15, Anexo 1','Dose, Lavg e NEN a partir de níveis e tempos, ou do dosímetro.','a15:1','calculadora calcular dose ruido nps lavg nen'],
   ['Calculadora de calor (IBUTG) — NR-15, Anexo 3','IBUTG, taxa metabólica e limite de tolerância.','a15:3','calculadora calcular ibutg calor sobrecarga termica'],
   ['Calculadora de vibração — NR-15, Anexo 8','aren e VDVR para corpo inteiro e mãos e braços.','a15:8','calculadora calcular vibracao aren vdvr'],
   ['Calculadora de agentes químicos — NR-15, Anexo 11','Concentração × limite de tolerância, com valor teto e desvio.','a15:11','calculadora calcular quimico limite tolerancia concentracao'],
   ['Área de risco de explosivos — NR-16, Anexo 1','Raio da área de risco pela quantidade armazenada.','a16:a1','calculadora calcular explosivos area de risco raio'],
   ['Inflamáveis — NR-16, Anexo 2','Transporte e armazenamento de inflamáveis, áreas de risco.','a16:a2','calculadora calcular inflamaveis combustivel area de risco']
  ].forEach(([t,sx,g,kw])=>add('Ferramentas de cálculo e simulação',t,sx,g,kw));
  MARCOS.forEach(m=>add('Marcos legais',fmtBR(m.d)+' — '+m.t,m.s,'aposentadoria/resultado'));
  if(typeof NOVIDADES!=='undefined') NOVIDADES.forEach(n=>add('Novidades na base',n.titulo,n.resumo,n.ir||'inicio'));
  LIBT.forEach(([k,tit])=>(LIB[k]||[]).forEach(r=>{ const row=Array.isArray(r)?r:[r]; const txt=row.filter(Boolean).join(' · '); if(/^https?:/.test(txt)) return; add('Biblioteca — '+tit, row[0].length>90?row[0].slice(0,90)+'…':row[0], row.slice(1).join(' · '), 'lib:'+k, txt); }));
  return E;
}
function snippet(s,terms){ const n=normTxt(s); let i=-1; for(const t of terms){ i=n.indexOf(t); if(i>=0) break; } if(i<0||s.length<180) return s; const a=Math.max(0,i-60); return (a?'…':'')+s.slice(a,a+180)+'…'; }
function hlTerms(s,terms){ /* destaque sem acento */ return marcar(s, terms.filter(t=>t.length>=2).map(t=>new RegExp(t.split('').map(c=>({a:'[aáàâã]',e:'[eéê]',i:'[ií]',o:'[oóôõ]',u:'[uúü]',c:'[cç]'}[c]||c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))).join(''),'gi'))); }
const AREAS_BUSCA=[['ferr','Ferramentas'],['prev','Aposentadoria especial'],['funcao','Funções'],['nr15','NR-15'],['nr16','NR-16'],['teses','Teses'],['textos','Textos legais'],['bib','Biblioteca'],['nov','Novidades']];
function areaBusca(sec){ return /^Ferramentas/.test(sec)?'ferr': /^Aposentadoria|^Marcos/.test(sec)?'prev': /^Consulta por função/.test(sec)?'funcao': /^NR-15/.test(sec)?'nr15': /^NR-16/.test(sec)?'nr16': /^Teses/.test(sec)?'teses': /^Textos legais/.test(sec)?'textos': /^Biblioteca/.test(sec)?'bib':'nov'; }
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-gf]'); if(!b) return; S.gf=b.dataset.gf; render(); const f=document.querySelector('.gfilt [data-gf="'+S.gf+'"]'); if(f) f.focus(); });
/* radical simples: hospitais/hospital → hospit; óleos/óleo → oleo; minerais/mineral → miner */
function radicalBusca(t){ const r=t.replace(/(oes|aes|ais|eis|ois|ao|is|es|s|al|el)$/,''); return r.length>=4&&r!==t?r:''; }
/* sinônimos de campo: o termo do dia a dia leva ao anexo certo */
const SIN_BUSCA={graxa:['hidrocarboneto','oleos minerais'], graxas:['hidrocarboneto','oleos minerais'], lubrificante:['oleos minerais','hidrocarboneto'], lubrificantes:['oleos minerais','hidrocarboneto'], hospital:['hospitais','estabelecimentos destinados aos cuidados'], clinica:['hospitais','estabelecimentos destinados aos cuidados'], enfermagem:['hospitais','enfermagem'], motoboy:['motocicleta','motociclista'], barulho:['ruido'], poeira:['poeiras'], fumos:['fumos metalicos','fumos'], radiacao:['radiacoes'], choque:['eletricidade','energia eletrica'], gasolina:['inflamaveis','combustivel'], diesel:['inflamaveis','hidrocarboneto']};
const ORDEM_AREA={ferr:0,funcao:1,nr15:2,nr16:3,prev:4,teses:5,textos:6,bib:7,nov:8};
function renderBusca(){
  const q=(S.gq||'').trim(); const terms=normTxt(q).split(/\s+/).filter(Boolean);
  let h='<section class="intro"><div><p class="eyebrow">Pesquisa geral</p><h2>'+(q.length>=2?'Resultados para "'+esc(q)+'"':'Pesquise em todas as abas')+'</h2><p class="muted">Agentes nocivos, Anexos 11, 13 e 14 da NR-15, NR-16, teses, marcos legais e a biblioteca de decretos. Com mais de uma palavra a busca fica mais precisa.</p></div></section>';
  if(terms.length===0||q.length<2) return h+'<div class="chips">'+['tolueno','solda','martelete','coleta de lixo','caldeira','frentista','galvanoplastia','benzeno','EPI'].map(x=>'<button class="ghost sm" data-gq="'+x+'">'+x+'</button>').join('')+'</div>';
  IDX = IDX || buildIndex();
  /* primeiro as palavras que começam pelo termo (NEN não casa com "permanente"); se nada, busca em qualquer parte */
  /* cada termo aceita a palavra, o radical (singular/plural) e sinônimos de campo */
  const alts=terms.map(t=>[t, radicalBusca(t), ...(SIN_BUSCA[t]||[])].filter((x,i,a)=>x&&a.indexOf(x)===i));
  const inicio=alts.map(l=>l.map(t=>new RegExp('(^|[^a-z0-9])'+t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))));
  let hits=IDX.filter(e=>inicio.every(l=>l.some(re=>re.test(e.n))));
  if(!hits.length) hits=IDX.filter(e=>alts.every(l=>l.some(t=>e.n.includes(t))));
  if(!hits.length) return h+'<p class="empty">Nada encontrado. Tente um sinônimo (ex.: "toluol", "amianto") ou menos palavras.</p>';
  const contagem={}; hits.forEach(e=>{ const a=areaBusca(e.sec); contagem[a]=(contagem[a]||0)+1; });
  const gf=contagem[S.gf]?S.gf:'todas'; const total=hits.length;
  if(gf!=='todas') hits=hits.filter(e=>areaBusca(e.sec)===gf);
  h+='<div class="filt gfilt" role="group" aria-label="Filtrar por área">'+[['todas','Tudo',total]].concat(AREAS_BUSCA.filter(([k])=>contagem[k]).map(([k,t])=>[k,t,contagem[k]])).map(([k,t,n])=>'<button data-gf="'+k+'" class="'+(gf===k?'on':'')+'" aria-pressed="'+(gf===k)+'">'+t+' <span class="n">'+n+'</span></button>').join('')+'</div>';
  if(!/^[\d.\s]+$/.test(q)){ const nq=normTxt(q), tit=e=>{ const t=normTxt(e.t); return t===nq?0:t.startsWith(nq)?1:2; };
    hits=hits.map((e,i)=>[e,i]).sort((x,y)=>(ORDEM_AREA[areaBusca(x[0].sec)]-ORDEM_AREA[areaBusca(y[0].sec)])||(tit(x[0])-tit(y[0]))||x[1]-y[1]).map(x=>x[0]); }
  const groups={}; hits.forEach(e=>(groups[e.sec]=groups[e.sec]||[]).push(e));
  h+='<p class="muted small">'+plural(hits.length,'resultado','resultados')+' em '+plural(Object.keys(groups).length,'seção','seções')+'.</p><div class="sres">';
  const lim=gf==='todas'?12:60;
  for(const [sec,list] of Object.entries(groups)){
    h+='<section class="panel"><div class="ph"><h3>'+esc(sec)+'</h3><p class="muted small">'+plural(list.length,'resultado','resultados')+'</p></div><ul class="hits">'+list.slice(0,lim).map(e=>'<li><button class="hit" data-go="'+esc(e.go)+'"><b>'+hlTerms(e.t,terms)+'</b><span>'+hlTerms(snippet(e.s,terms),terms)+'</span></button></li>').join('')+'</ul>'+(list.length>lim?'<p class="fine">Mais '+plural(list.length-lim,'resultado','resultados')+': '+(gf==='todas'?'filtre pela área acima ou refine a pesquisa':'refine a pesquisa')+(list[0].go.startsWith('lib:')?' ou abra a biblioteca':'')+'.</p>':'')+'</section>';
  }
  return h+'</div>';
}
let SRCH=null, GO_REPLACE=false;
const slugTx=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function setHash(h){ if(GO_REPLACE){ GO_REPLACE=false; if(location.hash==='#'+h){ history.replaceState(null,'','#'+h); route(); } else location.replace('#'+h); } else location.hash=h; }
/* link direto e permanente para qualquer conteúdo: #ir/<destino>, ex.: #ir/ag:calor, #ir/a15:3, #ir/a16:a2, #ir/funcao:soldador */
function linkDireto(key){ const [k,v]=key.split(':'); if(k==='funcao'&&!isNaN(+v)&&FUNCOES[+v]) key='funcao:'+slugTx(FUNCOES[+v].f); return location.href.split('#')[0]+'#ir/'+key; }
/* depois de abrir um link direto, rola até o conteúdo (no celular a ficha fica abaixo da lista) */
function irAoConteudo(){ setTimeout(()=>{ const b=document.querySelector('main [data-golink], main .tese.alvo, main .txart.alvo'); const t=b&&(b.closest('.alvo')||b.closest('article,section')); if(!t||t.classList.contains('alvo')) return; const hd=document.querySelector('header.band'); const topo=hd&&getComputedStyle(hd).position==='sticky'?hd.getBoundingClientRect().bottom:0; window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top+window.scrollY-topo-8)); },80); }
/* confere se o destino de um link direto existe (link antigo ou digitado errado cai no Início) */
function destinoValido(dest){ const i=dest.indexOf(':'); if(i<1) return false; const k=dest.slice(0,i), v=dest.slice(i+1); if(!v) return false;
  if(k==='ag') return AGENTS.some(a=>a.id===v);
  if(k==='a15') return NR15.some(x=>String(x.n)===v);
  if(k==='a16') return NR16.some(x=>x.id===v);
  if(k==='a11') return !!A11[+v]; if(k==='a13') return !!A13FULL[+v];
  if(k==='funcao') return isNaN(+v)?FUNCOES.some(x=>slugTx(x.f)===v):!!FUNCOES[+v];
  if(k==='tese') return !!TESES[v];
  if(k==='txt'||k==='lib') return true;
  if(k==='hist') return typeof HISTORICO_NR!=='undefined'&&!!HISTORICO_NR[v];
  return false; }
/* depois de escolher um anexo, leva a tela até o conteúdo dele (a lista de anexos ocupa a primeira tela inteira em notebooks e celulares) */
function irAoAnexo(id){ const el=document.getElementById(id); if(!el) return; const hd=document.querySelector('header.band'); const topo=hd&&getComputedStyle(hd).position==='sticky'&&!hd.classList.contains('esconde')?hd.getBoundingClientRect().bottom:0; const r=el.getBoundingClientRect(); if(r.top>=topo&&r.top<innerHeight*0.45) return; window.scrollTo({top:Math.max(0,r.top+window.scrollY-topo-8), behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); }
document.addEventListener('change', ev=>{ const t=ev.target; if(!t.dataset||!t.dataset.anxsel) return; if(t.dataset.anxsel==='a15'){ S.a15=isNaN(+t.value)?t.value:+t.value; render(); const el=document.getElementById('anx15sel'); if(el) el.focus({preventScroll:true}); irAoAnexo('pinsal'); } else { S.a16=t.value; render(); const el=document.getElementById('anx16sel'); if(el) el.focus({preventScroll:true}); irAoAnexo('pperic'); } });
function linkBtn(key){ return '<button class="ghost sm" data-golink="'+esc(key)+'" title="Copiar o endereço direto desta consulta">Copiar link</button>'+sugBtn(key); }
// Sugestões dos usuários: abre o WhatsApp da GRAHL com tela, link e versão já preenchidos
const SUG_WA='5543988486888';
function sugBtn(key){ return '<button class="ghost sm sugbtn" data-sug="'+esc(key||'')+'" title="Encontrou um erro ou tem uma sugestão? Envie pelo WhatsApp">Sugerir correção</button>'; }
function sugTexto(b){
  const aba=document.querySelector('.tabs a[aria-current="page"]'), cx=b&&b.closest('article,section.panel'), tit=cx&&cx.querySelector('h2,h3'), h=document.querySelector('main h2');
  const tela=[(aba&&aba.textContent.trim())||'', ((tit||h)&&(tit||h).textContent.trim())||''].filter((x,i,a)=>x&&a.indexOf(x)===i).join(' › ');
  const key=b&&b.dataset.sug, link=key?linkDireto(key):location.href;
  return 'Sugestão para o Caracterizador Pericial\nVersão '+APP_VERSAO.n+' ('+brData(APP_VERSAO.data)+')\n'+(tela?'Tela: '+tela+'\n':'')+'Link: '+link+'\n\nMinha sugestão ou correção:\n';
}
document.addEventListener('click', ev=>{ const b=ev.target.closest&&ev.target.closest('[data-sug]'); if(!b) return; ev.preventDefault(); window.open('https://wa.me/'+SUG_WA+'?text='+encodeURIComponent(sugTexto(b)),'_blank','noopener'); });

document.addEventListener('click', ev=>{ const a=ev.target.closest('[data-vres]'); if(!a) return; ev.preventDefault(); const v=document.getElementById('pres'); if(v){ const hd=document.querySelector('header.band'); const topo=hd&&getComputedStyle(hd).position==='sticky'?Math.max(0,hd.getBoundingClientRect().bottom):0; window.scrollTo(0, v.getBoundingClientRect().top+window.scrollY-topo-8); v.focus({preventScroll:true}); } });
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-irper]'); if(!b) return; const i=b.dataset.irper; setTimeout(()=>{ const el=document.getElementById('r'+i+'-ini'); if(el){ const art=el.closest('article,section')||el; const hd=document.querySelector('header.band'); const topo=hd&&getComputedStyle(hd).position==='sticky'?hd.getBoundingClientRect().bottom:0; window.scrollTo(0, art.getBoundingClientRect().top+window.scrollY-topo-8); el.focus({preventScroll:true}); } },120); });
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-golink]'); if(!b) return; copiar(linkDireto(b.dataset.golink),'Link copiado. Quem abrir vai direto a esta consulta.'); });
function go(dest){
  const [k,v]=dest.split(':'); SRCH={tq:null,q:null,q11:null,q13:null,fromGo:true};
  if(k==='ag'){ S.ag=v; S.ap='agentes'; setHash('aposentadoria/agentes'); }
  else if(k==='a11'){ S.a15=11; S.ins.sub=+v; S.ins.q11=A11[+v].n; SRCH.q11=S.ins.q11; setHash('insalubridade'); }
  else if(k==='a13'){ S.a15=13; S.ins.a13sel=v; S.ins.q13=''; S.ins.g13='todos'; setHash('insalubridade'); }
  else if(k==='a15'){ S.a15=isNaN(+v)?v:+v; setHash('insalubridade'); }
  else if(k==='a16'){ S.a16=v; setHash('periculosidade'); }
  else if(k==='funcao'){ S.fsel=isNaN(+v)?(i=>i<0?S.fsel:i)(FUNCOES.findIndex(x=>slugTx(x.f)===v)):+v; S.fq=''; setHash('funcao'); }
  else if(k==='tese'){ S.tf='todos'; S.tsit='todas'; S.tq=''; setHash('teses/'+v); }
  else if(k==='hist'){ setHash('biblioteca/historico'); setTimeout(()=>destacar('hist-'+v),150); }
  else if(k==='txt'){ setHash('biblioteca/textos/'+v); }
  else if(k==='lib'){ S.lib=v; S.q=S.gq||''; SRCH.q=S.q; setHash('biblioteca'); }
  else setHash(k);
  if(location.hash==='#'+S.tab){ route(); }
}

const TITULOS={inicio:'Início', funcao:'Por função', aposentadoria:'Aposentadoria especial', insalubridade:'Insalubridade (NR-15)', periculosidade:'Periculosidade (NR-16)', teses:'Teses', biblioteca:'Biblioteca', perfil:'Perfil e dados', busca:'Pesquisa'};
/* assinatura do controle com foco, para devolvê-lo depois que a tela é redesenhada (o innerHTML recria os botões) */
function assinaturaFoco(){ const ae=document.activeElement, m=document.getElementById('main'); if(!ae||ae===document.body||!m||!m.contains(ae)) return null; if(ae.id) return '#'+CSS.escape(ae.id); for(const at of ae.getAttributeNames()){ if(/^data-(a15|a16|ag|tf|tsit|lib|cs|act|rdcmp|useg|gf|fsel|tlset|tlinfo|go|v)$/.test(at)) return ae.tagName.toLowerCase()+'['+at+'="'+CSS.escape(ae.getAttribute(at))+'"]'+(ae.dataset.v&&at!=='data-v'?'[data-v="'+CSS.escape(ae.dataset.v)+'"]':''); } return null; }

/* ---------- Zonas de entrada: "Seus dados" (onde o usuário digita) separado do "Resultado" ----------
   Aplicado depois de cada render, sobre as áreas de preenchimento. Em cada contêiner, os filhos do
   primeiro ao último que tem campo formam a zona de entrada; o que vem depois forma o resultado.
   self: o próprio elemento vira a zona (sem divisão). titulo:false: a tela já tem título próprio. */
const ZONAS=[
 {sel:'.simbox', pula:'.fhead', k:'sim'},
 {sel:'article.row', pula:'header', k:'caso'},
 {sel:'#calcbox', k:'ins'},
 {sel:'#pperic', pula:'.ph', k:'per'},
 {sel:'.casehead', self:true, k:'casohead'},
 {sel:'.rdbar', self:true, titulo:false, k:'rd'},
 {sel:'#main .perfilp .fields, #main .perfilp fieldset.fr', self:true, titulo:false, k:'perfil'}
];
/* campos principais: marcados como obrigatórios e tracejados enquanto vazios */
const OBRIG=/^(Início|Fim|Lavg dB\(A\)|Dose medida|Dose \(q = 5\)|IBUTG médio|Taxa metabólica|aren \(m\/s²\)|Concentração|Média das amostras|Nível de pico|Quantidade armazenada|Distância)/;
const temCampo=e=>!!(e.matches&&(e.matches('input,select,textarea')||e.querySelector('input:not([type=hidden]),select,textarea')));
function marcaObrig(raiz){ raiz.querySelectorAll('label.f').forEach(l=>{ const sp=l.querySelector(':scope > span'), inp=l.querySelector('input:not([type=checkbox]):not([type=radio]):not([type=search]),select'); if(!sp||!inp||l.dataset.obrv) return;
  if(!OBRIG.test(sp.textContent.trim())) return; l.dataset.obrv='1'; inp.dataset.obr='1'; inp.setAttribute('aria-required','true'); sp.insertAdjacentHTML('beforeend',' <em class="obr" aria-hidden="true">obrigatório</em>'); inp.classList.toggle('vazio', !String(inp.value||'').trim()); }); }
function zonaTopo(z,c){ const t=z.titulo===false?'':'<p class="zt" id="zt-'+(++ZT_N)+'">Seus dados'+(instrOff()&&instrPara(z,c)?' <button type="button" class="linkbtn ver" data-instr="1">Mostrar instruções</button>':'')+'</p>'; return t+(z.k==='caso'&&c.dataset&&c.dataset.i&&c.dataset.i!=='0'?'':instrHtml(instrPara(z,c))); }
let ZT_N=0;

/* instruções no topo de cada zona (etapa 2); o usuário pode ocultá-las (vale para todas as telas) */
const INSTR_KEY='caracterizador:instrucoes';
try{ const v=localStorage.getItem('cp-instr'); if(v!==null){ localStorage.setItem(INSTR_KEY,v); localStorage.removeItem('cp-instr'); } }catch(e){}
const instrOff=()=>{ try{ return localStorage.getItem(INSTR_KEY)==='0'; }catch(e){ return false; } };
const INSTR_SIM={
 ruido:'Escolha o período, quando a medição foi feita e o que você tem em mãos: leituras do medidor, dose do dosímetro ou Lavg já calculado. A jornada vem do LTCAT ou do PPP.',
 calor:'Informe o período e o índice da época: temperatura efetiva (TE) até 05/03/1997 e IBUTG depois. Sem esses valores prontos, use a calculadora com as leituras do laudo (tbs, tbu, tbn, tg).',
 vibracao:'Informe o período e o tipo (corpo inteiro ou mãos e braços), com aren e VDVR do laudo. Até 05/03/1997 basta a atividade: martelete ou máquina a ar comprimido acima de 120 golpes/min.',
 quimico:'Informe o período e marque a exposição na atividade descrita. Se o agente for avaliado por limite, informe também a concentração e o limite de tolerância do laudo.',
 outro:'Informe o período e marque a condição descrita na norma, se ela constar do PPP, do LTCAT ou de outro documento. A avaliação é qualitativa, mas a exposição deve ser habitual e permanente e corresponder à descrição da norma de cada período.'};
const INSTR_INS={1:'Lance o nível e o tempo de cada situação da jornada (da planilha do laudo) ou o resultado do dosímetro.',2:'Informe o nível de pico medido para o ruído de impacto e o tipo de medição.',3:'Escolha a redação do Anexo 3 pela data da exposição. Informe o IBUTG do laudo (ou calcule pelas leituras de tbn, tg e tbs) e a taxa metabólica da atividade.',
 8:'Escolha a redação do Anexo 8 pela data da exposição e informe os valores do laudo de vibração (aren e VDVR).',11:'Pesquise o agente no Quadro 1 e clique em "Usar"; depois informe a média e a maior amostra do relatório de amostragem.',12:'Escolha o agente e informe a concentração do relatório de amostragem; para sílica, o teor de quartzo da análise.',
 13:'Escolha a atividade da lista, marque os critérios do anexo constatados e use o check-list de caracterização como roteiro de inspeção.',14:'Escolha a atividade da lista, marque os critérios do anexo constatados e use o check-list de caracterização como roteiro de inspeção.'};
function instrPara(z,c){
  if(z.k==='sim'){ if(c.id==='libox') return 'Digite as leituras do medidor de cada situação e o tempo de cada uma na jornada; a ferramenta calcula dose, Lavg, NE e NEN.'; if(c.id==='cmpbox') return 'Informe as grandezas que o laudo traz para comparar os critérios q = 5 (NR-15) e q = 3 (NHO-01).';
    const e=(agById(S.ag)||{}).engine; return INSTR_SIM[e]||INSTR_SIM[e==='ate97'||e==='quali'?'outro':'outro']; }
  if(z.k==='caso') return 'Lance o período como está no PPP: datas da exposição (campo 15.1), o agente (15.3) e a medição (15.4). Um agente por linha; se o PPP traz dois agentes no mesmo período, inclua duas linhas: a sobreposição conta uma vez.';
  if(z.k==='casohead') return 'Dê um nome ao caso e informe o segurado (homem ou mulher muda os fatores de conversão). Depois, adicione os períodos.';
  if(z.k==='ins'){ const n=String(S.a15); return INSTR_INS[n]||(n==='5'?'Informe as doses do histórico de dosimetria individual (média anual em 5 anos, maior dose anual e, se houver, cristalino, pele e extremidades).':'Leia o texto da norma acima, marque os critérios do anexo constatados e use o check-list de caracterização como roteiro de inspeção: o resultado aponta o item que enquadra ou o que falta.'); }
  if(z.k==='per') return 'Marque as atividades constatadas na inspeção, a frequência da exposição e, se quiser o valor do adicional, o salário-base.';
  return '';
}
function instrHtml(txt){ if(!txt) return ''; return instrOff()?'':'<div class="instr"><b class="i" aria-hidden="true">i</b><span>'+esc(txt)+'</span><button type="button" class="linkbtn oc" data-instr="0">Ocultar instruções</button></div>'; }
/* "onde encontrar" o dado, embaixo do nome do campo */
const ONDE=[
 [/^(Início|Fim)\b/,'PPP, campo 15.1 (período), ou carteira de trabalho'],
 [/^Empresa/,'carteira de trabalho ou PPP (Seção I)'],
 [/^Função/,'PPP, campo 13 (lotação e atribuição)'],
 [/^Lavg/,'PPP, campo 15.4, ou relatório do dosímetro (q = 5)'],
 [/^NE q = 3/,'PPP, campo 15.4, quando a técnica (15.5) é a NHO-01'],
 [/^Jornada Te/,'LTCAT ou PPP: duração da jornada'],
 [/^(Dose|Tempo de medição)/,'relatório do dosímetro'],
 [/^Atenuação (do protetor )?NRRsf/,'certificado de aprovação (CA) do protetor'],
 [/^(Número|Validade) do CA/,'PPP, campo 15.8, ou ficha de entrega do EPI'],
 [/^TE \(°C\)/,'laudo da época ou calculadora abaixo'],
 [/^IBUTG/,'PPP, campo 15.4, ou laudo de calor (NHO-06)'],
 [/^(Taxa metabólica|M \(W\)|M média ponderada)/,'laudo de calor (Quadro 2 do Anexo 3 ou NHO-06)'],
 [/^Ajuste de vestimenta/,'laudo de calor (NHO-06)'],
 [/^(Bulbo|Globo|Velocidade do ar)/,'planilha de medição do laudo de calor'],
 [/^aren/,'PPP, campo 15.4, ou laudo de vibração (NHO-09/NHO-10)'],
 [/^VDV/,'laudo de vibração (NHO-09)'],
 [/^Golpes por minuto/,'manual ou placa da máquina'],
 [/^Temperatura do local/,'laudo da época ou especificação da câmara'],
 [/^Concentração/,'PPP, campo 15.4, ou relatório de amostragem'],
 [/^(Média das amostras|Maior amostra)/,'relatório de amostragem do laudo'],
 [/^LT( do Quadro 1| \(mesma)/,'Quadro 1 do Anexo 11 da NR-15 (químicos) ou fórmula do Anexo 12 (sílica, asbesto e manganês)'],
 [/^% de quartzo/,'análise da amostra pelo laboratório'],
 [/^Nível de pico/,'laudo de ruído de impacto'],
 [/^Quantidade armazenada/,'licença ou inventário do depósito'],
 [/^Distância/,'medição no local ou planta baixa'],
 [/^(Salário-base|Base de cálculo)/,'contracheque ou norma coletiva']];
let ONDE_N=0;
function marcaOnde(raiz){ if(instrOff()) return; raiz.querySelectorAll('label.f').forEach(l=>{ const sp=l.querySelector(':scope > span'); if(!sp||l.dataset.ondev) return; const t=sp.textContent.trim(), o0=ONDE.find(([re])=>re.test(t)); if(!o0) return; const o=[o0[0], l.closest('#pinsal')?o0[1].replace(/PPP, campo 15\.4, ou /,'medição do perito ou ').replace(/^PPP, campo 15\.4$/,'medição do perito'):o0[1]]; l.dataset.ondev='1'; const inp=l.querySelector('input,select,textarea'); const id='onde-'+(++ONDE_N); (inp||sp).insertAdjacentHTML('afterend','<small class="onde" id="'+id+'" aria-hidden="true">Onde encontrar: '+esc(o[1])+'</small>'); if(inp){ const db=inp.getAttribute('aria-describedby'); inp.setAttribute('aria-describedby',(db?db+' ':'')+id); } }); }
function zonear(){
  const main=document.getElementById('main'); if(!main) return;
  for(const z of ZONAS) main.querySelectorAll(z.sel).forEach(c=>{
    if(c.dataset.zon) return; c.dataset.zon='1';
    if(z.self){ c.classList.add('zona','zself'); c.setAttribute('role','group'); if(z.titulo!==false){ c.insertAdjacentHTML('afterbegin',zonaTopo(z,c)); const zt=c.querySelector(':scope > .zt'); if(zt) c.setAttribute('aria-labelledby',zt.id); } else c.setAttribute('aria-label','Seus dados'); marcaObrig(c); marcaOnde(c); return; }
    const kids=[...c.children].filter(e=>!(z.pula&&e.matches(z.pula)));
    let i0=kids.findIndex(temCampo); if(i0<0) return;
    let i1=kids.length-1; while(i1>i0&&!temCampo(kids[i1])) i1--;
    while(i1+1<kids.length&&kids[i1+1].matches('.btns')&&kids[i1+1].querySelector('[data-nps-add],[data-li-add],[data-add],[data-vib-add]')) i1++;
    /* texto introdutório logo antes dos campos entra na zona */
    while(i0>0&&kids[i0-1].matches('p.muted,p.small')) i0--;
    const zona=document.createElement('div'); zona.className='zona'; zona.dataset.zk=z.k; zona.innerHTML=zonaTopo(z,c); zona.setAttribute('role','group'); const zt=zona.querySelector('.zt'); if(zt) zona.setAttribute('aria-labelledby',zt.id); else zona.setAttribute('aria-label','Seus dados');
    kids[i0].before(zona); kids.slice(i0,i1+1).forEach(e=>zona.appendChild(e));
    const resto=kids.slice(i1+1);
    if(resto.length){ const r=document.createElement('div'); r.className='zres'; r.setAttribute('role','group'); r.setAttribute('aria-label','Resultado'); r.innerHTML='<p class="zt" aria-hidden="true">Resultado</p>'; zona.after(r); resto.forEach(e=>r.appendChild(e)); }
    marcaObrig(zona); marcaOnde(zona);
  });
}
document.addEventListener('input', ev=>{ const t=ev.target; if(t&&t.dataset&&t.dataset.obr) t.classList.toggle('vazio', !String(t.value||'').trim()); }, true);
function render(){ const sig=assinaturaFoco(); try{ renderInterno(); zonear(); }catch(e){ console.error(e); const m=document.getElementById('main'); if(m) m.innerHTML='<section class="panel"><h2>Não foi possível mostrar esta tela</h2><p>Algum dado salvo neste navegador parece inválido (por exemplo, um caso importado). Abra outro caso ou volte ao Início.</p><p><a href="#inicio">Ir ao Início</a> · <button class="ghost sm" data-cs="novo">Criar um caso novo</button></p></section>'; }
  document.title=(TITULOS[S.tab]?TITULOS[S.tab]+' — ':'')+'Caracterizador Pericial';
  if(sig&&(document.activeElement===document.body||!document.activeElement)){ try{ const el=document.querySelector(sig); if(el) el.focus({preventScroll:true}); }catch(e){} } }
function renderInterno(){
  const focoAntes=document.activeElement&&document.activeElement.id;
  document.querySelectorAll('.tabs a, .bnav a').forEach(a=>a.setAttribute('aria-current', a.getAttribute('href')==='#'+S.tab?'page':'false'));
  const bnm=document.getElementById('bnmais'); if(bnm) bnm.classList.toggle('on', !BNAV_PRI.includes(S.tab));
  const m=$('#main');
  m.innerHTML = ajudaHtml() + (S.tab==='inicio'?renderInicio(): S.tab==='busca'?renderBusca(): S.tab==='aposentadoria'?renderAposentadoria(): S.tab==='insalubridade'?renderInsal(): S.tab==='periculosidade'?renderPeric(): S.tab==='teses'?renderTeses(): S.tab==='perfil'?renderPerfil(): S.tab==='funcao'?renderFuncao(): renderBib());
  if(!m.querySelector('.sugbtn')) m.insertAdjacentHTML('beforeend','<p class="sugfim">Encontrou um erro ou tem uma sugestão sobre esta tela? '+sugBtn('')+'</p>');
  { const sn=m.querySelector('.subnav'), on=sn&&sn.querySelector('a.on'); if(on&&sn.scrollWidth>sn.clientWidth){ const r=on.getBoundingClientRect(), q=sn.getBoundingClientRect(); sn.scrollLeft+=r.left-q.left-(q.width-r.width)/2; } }
  registrarVisto(); marcarSiglas(); prepararCampos(document.getElementById('main'), focoAntes); prepararRegioes(document.getElementById('main')); if(S.tab==='busca'){ const st=document.getElementById('buscastatus'), n=document.querySelectorAll('.sres .hit').length; if(st){ clearTimeout(render._bs); render._bs=setTimeout(()=>{ st.textContent=(S.gq||'').trim().length>=2?(n?n+' resultados para '+S.gq:'Nada encontrado para '+S.gq):''; },500); } }
}
function route(){ let h=location.hash.slice(1); if(h.startsWith('ir/')){ const dest=decodificar(h.slice(3)); if(destinoValido(dest)){ GO_REPLACE=true; go(dest); irAoConteudo(); return true; } h='inicio'; } const LEG={agentes:'aposentadoria/agentes',painel:'aposentadoria/resultado'}; if(LEG[h]){ h=LEG[h]; history.replaceState(null,'','#'+h); } const [h0,h1,h2,h3]=h.split('/');
  if(SRCH){ if(SRCH.fromGo){ SRCH.fromGo=false; } else { if(SRCH.tq!==null&&S.tq===SRCH.tq) S.tq=''; if(SRCH.q!==null&&S.q===SRCH.q){ S.q=''; S.lib='todas'; } if(SRCH.q11!==null&&S.ins.q11===SRCH.q11){ S.ins.q11=''; } SRCH=null; } } S.tab = TABS.some(t=>t[0]===h0)?h0:(h0==='busca'?'busca':'inicio'); if(S.tab==='aposentadoria') S.ap = AP_SUB.some(x=>x[0]===h1)?h1:(S.ap||'agentes'); if(S.tab==='teses'&&h1&&TESES[h1]){ S.tf='todos'; S.tsit='todas'; S.tq=''; } S.alvo=(S.tab==='teses'&&h1&&TESES[h1])?'tese:'+h1:(S.tab==='biblioteca'&&h1==='textos'&&h3)?'txt:'+h2+'/'+decodificar(h3):''; if(S.tab==='biblioteca'){ S.libv=h1==='textos'?'textos':h1==='historico'?'historico':'quadros'; if(h2){ S.txd=h2; S.txq=''; } } render(); if(S.tab==='teses'&&h1&&TESES[h1]){ destacar('tese-'+h1); return true; } if(S.tab==='biblioteca'&&S.libv==='textos'&&h3){ destacar(txId(h2,decodificar(h3))); return true; } return false; }
window.addEventListener('hashchange', ()=>{ if(!route()) window.scrollTo(0,0); });
/* no celular o cabeçalho some ao rolar para baixo e volta ao rolar para cima (ocupava 1/4 da tela) */
/* altura real do cabeçalho fixo e do aviso de termos: o foco nunca fica escondido atrás deles */
(()=>{ const at=()=>{ const h=document.querySelector('header.band'), t=document.getElementById('termos'); document.documentElement.style.setProperty('--hdr',((h&&getComputedStyle(h).position==='sticky'&&!h.classList.contains('esconde'))?h.offsetHeight+8:8)+'px'); document.documentElement.style.setProperty('--rodape',(t?t.offsetHeight+8:0)+'px'); }; window.addEventListener('resize',at); window.addEventListener('scroll',()=>requestAnimationFrame(at),{passive:true}); document.addEventListener('click',()=>setTimeout(at,50)); setTimeout(at,300); })();
(()=>{ let ult=0; window.addEventListener('scroll', ()=>{ const y=window.scrollY, hd=document.querySelector('header.band'); if(!hd) return; if(window.innerWidth>700){ hd.classList.remove('esconde'); ult=y; return; } if(y>ult+6&&y>160&&!hd.contains(document.activeElement)) hd.classList.add('esconde'); else if(y<ult-6||y<80) hd.classList.remove('esconde'); ult=y; }, {passive:true}); })();

function setPath(obj, path, val){ const ps=path.split('.'); let o=obj; for(let k=0;k<ps.length-1;k++){ o[ps[k]]=o[ps[k]]||{}; o=o[ps[k]]; } o[ps[ps.length-1]]=val; }
function refreshCaso(i){ const rw=i==='s'?simRow():S.caso.rows[i], cc=document.getElementById('calcalor-'+i); if(cc&&rw) cc.innerHTML=calcCalorRes(rw.d||{}); if(i==='s'){ const el=$('#res-s'); if(el) el.innerHTML=resTable(simRow()); return; } const el=$('#res-'+i); if(el) el.innerHTML=resTable(S.caso.rows[i]); const tb=$('#totbar'); if(tb) tb.innerHTML=totBar(); const pa=$('#pontos'); if(pa){ const ab=pa.querySelector('details')?.open; pa.innerHTML=pontosAtencao(S.caso); const dd=pa.querySelector('details'); if(dd&&ab!==undefined) dd.open=ab; } const r=S.caso.rows[i], art=document.querySelector('.row[data-i="'+i+'"] .rtt'); if(art) art.innerHTML='<b>'+esc(r.funcao||'Função')+'</b><span>'+esc(r.empresa||'Empresa')+'</span>'; }
let CARET=null;
function refocus(id){ const el=document.getElementById(id); if(!el) return; el.focus(); try{ if(el.type==='text'||el.type==='search'){ const L=el.value.length, p=(CARET===null||CARET>L)?L:CARET; el.setSelectionRange(p,p); } }catch(e){} CARET=null; }

document.addEventListener('input', ev=>{
  const t=ev.target; try{ CARET = (typeof t.selectionStart==='number') ? t.selectionStart : null; }catch(e){ CARET=null; }
  if(t.dataset.rck){ S.rck=S.rck||{}; S.rck[t.dataset.rck]=t.checked; const n=Object.values(RS_CK).flat().length, d=Object.values(S.rck).filter(Boolean).length; const c=$('#ckcount'); if(c) c.textContent=d+' de '+n; return; }
  if(t.dataset.li){ const c=liState(), p=t.dataset.li.split('.'); if(p[0]==='s') c.s[+p[1]][p[2]]=t.value; else c[p[0]]=t.value; const box=$('#lires'); if(box) box.innerHTML=liRes(); uRefresh(); return; }
  if(t.dataset.uf){ uState()[t.dataset.uf]=t.value; uRefresh(); return; }
  if(t.dataset.lisel){ liState()[t.dataset.lisel]=t.value; const box=$('#lires'); if(box) box.innerHTML=liRes(); return; }
  if(t.dataset.cmp){ const c=cmpState(), p=t.dataset.cmp.split('.'); if(p[0]==='r') c.r[+p[1]][+p[2]]=t.value; else c[p[0]]=t.value; const box=$('#cmpres'); if(box) box.innerHTML=cmpRes(); return; }
  if(t.dataset.cmpcb){ cmpState()[t.dataset.cmpcb]=t.checked; const box=$('#cmpres'); if(box) box.innerHTML=cmpRes(); return; }
  if(t.dataset.cmpsel){ cmpState()[t.dataset.cmpsel]=t.value; render(); return; }
  if(t.id==='gq'){ S.gq=t.value; if(S.gq.trim().length>=2){ if(S.tab!=='busca'){ S.antesBusca=location.hash||'#inicio'; S.tab='busca'; history.pushState(null,'','#busca'); } render(); } else if(S.tab==='busca'){ if(!S.gq.trim()&&S.antesBusca){ const v=S.antesBusca; S.antesBusca=''; location.hash=v; } else render(); } return; }
  if(t.dataset.r!==undefined){ const isSim=t.dataset.r==='s', i=isSim?'s':+t.dataset.r, f=t.dataset.f, row=isSim?simRow():S.caso.rows[i];
    if(isSim&&S.ag==='ruido'&&/^d\.(mr|lavg|te|ne3|dose5|dose3|tm)$/.test(f)) row.manual=true;
    if(f==='d.mr'||f==='d.regime'||f==='d.epiu'){ if(f==='d.epiu'){ row.d=row.d||{}; row.d.epiu=t.checked; if(!isSim) save(); const id=t.id; render(); refocus(id); return; } row.d=row.d||{}; setPath(row,f,t.value); if(!isSim) save(); const id=t.id; render(); refocus(id); return; }
    let v = t.type==='checkbox'?t.checked:t.value;
    if(f==='agente'){ row.agente=v; row.d={}; row.tempo=agById(v).tempo; save(); render(); const s=$('#r'+i+'-agente'); if(s) s.focus(); return; }
    if(f==='tempo') v=+v;
    setPath(row,f,v); if(!isSim) save(); refreshCaso(i); return; }
  if(t.dataset.c){ S.caso[t.dataset.c]=t.value; save(); if(t.dataset.c==='sexo'){ const tb=$('#totbar'); if(tb) tb.innerHTML=totBar(); } return; }
  if(t.dataset.acgtog!==undefined){ S.ins._acgih=t.checked; salvarCampo(); const id=t.id; render(); refocus(id); return; }
  if(t.dataset.ins!==undefined){ const k=t.dataset.ins; S.ins[k]= t.type==='checkbox'?t.checked:t.value; insToque();
    if(k==='q2sel' && t.value) S.ins.m=t.value.split('|')[0];
    if(k==='un'){ /* troca de unidade mantém a substância */ }
    if(k==='m'&&t.type==='text') S.ins.q2sel=''; /* M digitado à mão: o select do Quadro 2 volta a "Escolher" */
    const id=t.id; render(); refocus(id); return; }
  if(t.dataset.vib!==undefined){ insToque(); const tp=insv('vt','vci'); const rows=insv('vib', tp==='vci'?[['Pá carregadeira','0,7','5'],['Caminhão','0,5','2']]:[['Martelete','8','1'],['Esmerilhadeira','4','2']]).map(r=>r.slice()); rows[+t.dataset.vib][+t.dataset.col]=t.value; S.ins.vib=rows; const id=t.getAttribute('aria-label'), cp=CARET; render(); const el=document.querySelector('[aria-label="'+id+'"]'); if(el){ el.focus(); try{ const L=el.value.length, p=(cp===null||cp>L)?L:cp; el.setSelectionRange(p,p); }catch(e){} } return; }
  if(t.dataset.nps!==undefined){ insToque(); const rows=insv('nps',[[88,240],[92,120],[80,120]]).map(r=>r.slice()); rows[+t.dataset.nps][+t.dataset.col]=t.value; S.ins.nps=rows; const id=t.getAttribute('aria-label'), cp=CARET; render(); const el=document.querySelector('[aria-label="'+id+'"]'); if(el){ el.focus(); try{ const L=el.value.length, p=(cp===null||cp>L)?L:cp; el.setSelectionRange(p,p); }catch(e){} } return; }
  if(t.dataset.trf!==undefined){ TRAB.id[t.dataset.trf]=String(t.value).slice(0,300); salvarTrab(); return; }
  if(t.dataset.trobs!==undefined){ const x=TRAB.itens[+t.dataset.trobs]; if(x){ x.obs=String(t.value).slice(0,300); salvarTrab(); } return; }
  if(t.dataset.per!==undefined){ S.per[t.dataset.per]= t.type==='checkbox'?t.checked:t.value; salvarCampo(); const id=t.id; render(); refocus(id); return; }
  if(t.dataset.st){ S[t.dataset.st]=t.value; const id=t.id; render(); refocus(id); return; }
  if(t.dataset.q){ S.q=t.value; clearTimeout(window.__libq); window.__libq=setTimeout(()=>{ render(); refocus('lib-q'); },220); return; }
  if(t.dataset.lib){ S.lib=t.value; render(); return; }
  if(t.dataset.agsel){ S.ag=t.value; render(); topoFicha(); return; }
});
document.addEventListener('click', ev=>{
  const tab=ev.target.closest('.tabs a'); if(tab && tab.getAttribute('href')===location.hash){ route(); return; }
  const b=ev.target.closest('button, a[data-ag]'); if(!b) return;
  if(b.dataset.focusg){ const g=$('#gq'); g.focus(); g.scrollIntoView({block:'center'}); return; }
  if(b.dataset.go){ go(b.dataset.go); window.scrollTo(0,0); return; }
  if(b.dataset.gq){ const g=$('#gq'); g.value=b.dataset.gq; S.gq=b.dataset.gq; render(); return; }
  if(b.dataset.ag){ S.ag=b.dataset.ag; if(!(S.tab==='aposentadoria'&&S.ap==='agentes')){ S.ap='agentes'; location.hash='aposentadoria/agentes'; } else { render(); } topoFicha(); return; }
  if(b.dataset.a11!==undefined){ S.ins.sub=+b.dataset.a11; delete S.ins.un; render(); const sc=$('.subcalc'); if(sc){ sc.scrollIntoView({behavior:'smooth',block:'nearest'}); const f=sc.querySelector('input,select,button'); if(f) f.focus({preventScroll:true}); } return; }
  if(b.dataset.a11clr){ delete S.ins.sub; delete S.ins.un; render(); return; }
  if(b.dataset.npsr!==undefined||b.dataset.npsx!==undefined){ const k=b.dataset.npsr??b.dataset.npsx, row=k==='s'?simRow():S.caso.rows[+k]; row.d=row.d||{}; const o=row.d.nps||(row.d.nps={}); const n=Object.keys(o).length; if(b.dataset.npsr!==undefined){ o[Math.max(n,1)]={0:'',1:''}; if(!n) o[0]={0:'',1:''}; } else if(n>1) delete o[n-1]; if(k!=='s') save(); render(); return; }
  if(b.dataset.simuse){ const r=JSON.parse(JSON.stringify(simRow())); r.empresa=''; r.funcao='Simulação — '+agById(r.agente).nome; S.caso.rows.push(r); save(); b.textContent='Incluído no caso'; b.disabled=true; const box=b.closest('.simbox'); if(box&&!box.querySelector('.goto-caso')){ const a=document.createElement('a'); a.className='goto-caso'; a.href='#aposentadoria/caso'; a.textContent='Período incluído. Ver na simulação →'; box.querySelector('.fhead').after(a); } setTimeout(()=>{ if(b.isConnected){ b.textContent='Incluir na simulação'; b.disabled=false; } },2000); return; }
  if(b.dataset.caq!==undefined){ const ca=(b.closest('.epibox')?.querySelector('[data-f="d.ca"]')?.value||'').trim(); if(ca) copiar(ca,'CA '+ca+' copiado: cole na consulta do MTE.'); window.open('https://caepi.mte.gov.br/internet/ConsultaCAInternet.aspx','_blank','noopener'); return; }
  if(b.dataset.rstep){ S.rstep=b.dataset.rstep; render(); const r=$('.rs'); if(r) r.scrollIntoView({block:'start'}); return; }
  if(b.dataset.rckclr){ S.rck={}; render(); return; }
  if(b.dataset.copyq){ const L=quesitosLista(b.dataset.copyq); copiar(L.map((q,i)=>(i+1)+'. '+q).join('\n'),'Quesitos copiados.'); return; }
  if(b.dataset.instr!==undefined){ try{ localStorage.setItem(INSTR_KEY, b.dataset.instr); }catch(e){} render(); { const o=document.querySelector('[data-instr]'); if(o) o.focus(); } avisar(b.dataset.instr==='0'?'Instruções ocultadas. Para ver de novo, use "Mostrar instruções".':'Instruções visíveis.'); return; }
  if(b.dataset.insset){ insToque(); S.ins[b.dataset.insset]=String(b.dataset.v); render(); const el=document.getElementById('i-'+b.dataset.insset); if(el) el.focus(); avisar('IBUTG '+String(b.dataset.v).replace('.',',')+' °C aplicado.'); return; }
  if(b.dataset.insclr){ insToque(); S.ins[b.dataset.insclr]=''; render(); const f=document.querySelector('#pinsal input[type=radio]'); if(f) f.focus(); return; }
  if(b.dataset.usarcalor){ const box=b.closest('[id^="calcalor-"]'), k=box.id.slice(9), row=k==='s'?simRow():S.caso.rows[+k]; row.d=row.d||{}; row.d[b.dataset.usarcalor]=String(b.dataset.v); if(k!=='s') save(); render(); const el=document.getElementById('r'+k+'-d-'+b.dataset.usarcalor); if(el){ el.focus(); } avisar((b.dataset.usarcalor==='tef'?'TE':'IBUTG')+' '+String(b.dataset.v).replace('.',',')+' °C aplicado ao período.'); return; }
  if(b.dataset.relink){ const row=simRow(); row.manual=false; uSync(uCalc()); render(); const f=document.getElementById('rs-d-lavg'); if(f) f.focus(); return; }
  if(b.dataset.useg){ uState()[b.dataset.useg]=b.dataset.v; render(); const f=document.querySelector('[data-useg="'+b.dataset.useg+'"][data-v="'+b.dataset.v+'"]'); if(f) f.focus(); return; }
  if(b.dataset.ursr){ S.u=null; S.li=null; render(); return; }
  if(b.dataset.lirst){ S.li=null; render(); return; }
  if(b.dataset.cmprst){ S.cmp=null; render(); return; }
  if(b.dataset.simrst){ const ant=S.sim&&S.sim[S.ag]?JSON.parse(JSON.stringify(S.sim[S.ag])):null, ag=S.ag; delete S.sim[S.ag]; render(); if(ant) avisar('Exemplo restaurado.', {acao:'Desfazer', fn:()=>{ S.sim[ag]=ant; render(); }}); return; }
  if(b.dataset.del!==undefined){ const i=+b.dataset.del, rem=S.caso.rows.splice(i,1)[0]; save(); render(); DESFAZER={i,row:rem};
    avisar('Período '+String(i+1).padStart(2,'0')+' removido.', {acao:'Desfazer', fn:()=>{ if(!DESFAZER) return; S.caso.rows.splice(Math.min(DESFAZER.i,S.caso.rows.length),0,DESFAZER.row); const k=DESFAZER.i; DESFAZER=null; save(); render(); const el=document.getElementById('r'+k+'-empresa'); if(el) el.focus(); }});
    const tb=document.querySelector('#toast .toastbtn'); if(tb) tb.focus(); else { const prox=document.getElementById('r'+Math.min(i,S.caso.rows.length-1)+'-empresa')||document.querySelector('[data-act="add"]'); if(prox) prox.focus(); } return; }
  if(b.dataset.cnisabrir){ S.cnisAberto=!S.cnisAberto; render(); const t=document.getElementById('cnis-txt'); if(t) t.focus(); return; }
  if(b.dataset.cnisx){ S.cnisAberto=false; if(S.cnis) S.cnis.txt=''; render(); const f=document.querySelector('[data-cnisabrir]'); if(f) f.focus(); return; }
  if(b.dataset.cnisler){ const c=S.cnis=S.cnis||{txt:'',lista:null,ag:'ruido'}; const t=document.getElementById('cnis-txt'); if(t) c.txt=t.value; c.lista=cnisLer(c.txt).slice(0,200).map(v=>Object.assign(v,{inc:true, empresa:String(v.empresa).slice(0,200)})); render(); { const f=document.querySelector('[data-cnisinc="0"]')||document.getElementById('cnis-txt'); if(f) f.focus(); } avisar(c.lista.length?plural(c.lista.length,'vínculo reconhecido','vínculos reconhecidos')+'.':'Nenhum vínculo reconhecido.'); return; }
  if(b.dataset.cnisadd){ const c=S.cnis; if(!c||!c.lista) return; const ag=agById(c.ag||'ruido')||agById('ruido'); const sel=c.lista.filter(v=>v.inc&&v.ini); sel.forEach(v=>S.caso.rows.push({empresa:v.empresa.slice(0,200), funcao:'', ini:v.ini, fim:v.fim||'', agente:ag.id, tempo:ag.tempo, epi:false, d:ag.engine==='ruido'?{te:480}:{}})); save(); S.cnis=null; S.cnisAberto=false; render(); avisar(plural(sel.length,'período adicionado','períodos adicionados')+' a partir do CNIS. Confira agente e dados de exposição em cada um.'); return; }
  if(b.dataset.act==='add'){ const last=S.caso.rows[S.caso.rows.length-1]; S.caso.rows.push({empresa:'',funcao:'',ini:last&&last.fim?addDays(last.fim,1):'', fim:'', agente:'ruido', tempo:25, epi:false, d:{te:480}}); save(); render(); const k=S.caso.rows.length-1, r=document.querySelectorAll('.row'); if(r.length) r[r.length-1].scrollIntoView({behavior:'smooth',block:'start'}); const f=document.getElementById('r'+k+'-empresa'); if(f) f.focus({preventScroll:true}); return; }
  if(b.dataset.act==='ex'){ novoCaso(JSON.parse(JSON.stringify(EXEMPLO))); return; }
  if(b.dataset.act==='clr'){ if(b.dataset.armed){ const bak=S.caso.rows, n=bak.length; S.caso.rows=[]; save(); render(); avisar(plural(n,'período removido','períodos removidos')+'.', {acao:'Desfazer', fn:()=>{ S.caso.rows=bak; save(); render(); }}); } else { b.dataset.armed='1'; b.textContent='Toque de novo para limpar'; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.textContent='Limpar períodos'; } },3000); } return; }
  if(b.dataset.act==='copy'){ const txt=resumoTexto(); const done=()=>{ b.textContent='Quadro copiado'; setTimeout(()=>b.textContent='Copiar quadro-resumo',2000); };
    try{ navigator.clipboard.writeText(txt).then(done, ()=>fallbackCopy(txt,b)); }catch(e){ fallbackCopy(txt,b); } return; }
  if(b.dataset.a15){ S.a15=b.dataset.a15; render(); irAoAnexo('pinsal'); return; }
  if(b.dataset.a16){ S.a16=b.dataset.a16; render(); irAoAnexo('pperic'); return; }
  if(b.dataset.perclr){ Object.keys(S.per).forEach(k=>{ if(k.startsWith(b.dataset.perclr+':')) delete S.per[k]; }); salvarCampo(); render(); return; }
  if(b.dataset.tf){ S.tf=b.dataset.tf; render(); return; }
  if(b.dataset.tsit){ S.tsit=b.dataset.tsit; render(); return; }
  if(b.dataset.cite){ copiar(citacao(b.dataset.cite),'Citação copiada.'); return; }
  if(b.dataset.tlink){ copiar(location.href.split('#')[0]+'#teses/'+b.dataset.tlink,'Link da tese copiado.'); return; }
  if(b.dataset.vibAdd||b.dataset.vibDel){ insToque(); const tp=insv('vt','vci'); const rows=insv('vib', tp==='vci'?[['Pá carregadeira','0,7','5'],['Caminhão','0,5','2']]:[['Martelete','8','1'],['Esmerilhadeira','4','2']]).map(r=>r.slice()); if(b.dataset.vibAdd) rows.push(['','','']); else if(rows.length>1) rows.pop(); S.ins.vib=rows; render(); { const l=document.querySelectorAll('[data-vib][data-col="0"]'); if(l.length) (b.dataset.vibAdd?l[l.length-1]:document.querySelector('[data-vib-del]')).focus(); } return; }
  if(b.dataset.npsAdd){ insToque(); const rows=insv('nps',[[88,240],[92,120],[80,120]]).map(r=>r.slice()); rows.push([85,60]); S.ins.nps=rows; render(); { const l=document.querySelectorAll('[data-nps][data-col="0"]'); if(l.length) l[l.length-1].focus(); } return; }
  if(b.dataset.npsDel){ insToque(); const rows=insv('nps',[[88,240],[92,120],[80,120]]).map(r=>r.slice()); if(rows.length>1) rows.pop(); S.ins.nps=rows; render(); return; }
});
document.addEventListener('keydown', ev=>{ if(ev.key==='/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ ev.preventDefault(); $('#gq').focus(); } });
/* na pesquisa: Enter ou seta para baixo vão ao primeiro resultado; Esc limpa e volta à tela anterior */
document.addEventListener('keydown', ev=>{ if(ev.target.id!=='gq') return; if((ev.key==='Enter'||ev.key==='ArrowDown')&&S.tab==='busca'){ const h=document.querySelector('.sres .hit'); if(h){ ev.preventDefault(); h.focus(); } } else if(ev.key==='Escape'&&ev.target.value){ ev.preventDefault(); ev.target.value=''; ev.target.dispatchEvent(new Event('input',{bubbles:true})); } });
document.addEventListener('keydown', ev=>{ const h=ev.target.closest&&ev.target.closest('.sres .hit'); if(!h||(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp')) return; const l=[...document.querySelectorAll('.sres .hit')], i=l.indexOf(h), n=l[i+(ev.key==='ArrowDown'?1:-1)]; ev.preventDefault(); if(n) n.focus(); else if(ev.key==='ArrowUp') $('#gq').focus(); });
function fallbackCopy(txt,b){ let ta=document.getElementById('copyarea'); if(!ta){ ta=document.createElement('textarea'); ta.id='copyarea'; ta.className='copyarea'; ta.setAttribute('aria-label','Quadro-resumo para copiar'); b.closest('.casehead').after(ta); } ta.value=txt; ta.hidden=false; ta.focus(); ta.select(); b.textContent='Selecione e copie o texto abaixo'; }


/* ---------- IMPRESSÃO EM PAPEL TIMBRADO ---------- */
const hoje = () => new Date().toLocaleDateString('pt-BR');
function freeze(node){
  const c=node.cloneNode(true);
  c.querySelectorAll('details.legtx').forEach(d=>d.setAttribute('open',''));
  c.querySelectorAll('button.gl').forEach(b=>b.replaceWith(document.createTextNode(b.textContent)));
  c.querySelectorAll('.printbtn, .btns, button, .a11wrap, .fine.a11n, .vtb, .txidx, .txdocs').forEach(e=>e.remove());
  c.querySelectorAll('table.t16 tbody tr').forEach(tr=>{ const i=tr.querySelector('input'); if(i && !i.checked) tr.remove(); });
  c.querySelectorAll('table.t16').forEach(tb=>{ if(!tb.querySelector('tbody tr')){ const p=document.createElement('p'); p.className='muted small'; p.textContent='Nenhum item marcado.'; tb.replaceWith(p); } });
  c.querySelectorAll('.sec16 details').forEach(d=>{ const h=d.previousElementSibling; if(h&&/^H[3-6]$/.test(h.tagName)){ const nx=d.nextElementSibling; if(!nx||/^H[3-6]$/.test(nx.tagName)) h.remove(); } d.remove(); });
  c.querySelectorAll('.vbar, details:has(.q1grid), .qacgih.off, label.acgtog').forEach(e=>e.remove());
  c.querySelectorAll('.opts').forEach(o=>{ o.querySelectorAll('.opt').forEach(l=>{ const i=l.querySelector('input'); if(i && !i.checked) l.remove(); }); o.querySelectorAll('.a13ag').forEach(h=>{ const nx=h.nextElementSibling; if(!nx||!nx.classList.contains('opt')) h.remove(); }); });
  c.querySelectorAll('input, select').forEach(el=>{
    const orig = el;
    let v='';
    if(el.tagName==='SELECT'){ const o=orig.options[orig.selectedIndex]; v=o?o.text:''; }
    else if(el.type==='checkbox'||el.type==='radio'){ v= orig.checked?'☑':'☐'; }
    else v=orig.value||'—';
    const sp=document.createElement('span'); sp.className='pv'; sp.textContent=v; el.replaceWith(sp);
  });
  c.querySelectorAll('details').forEach(d=>d.setAttribute('open',''));
  return c.innerHTML;
}
function reportCaso(){
  const c=S.caso, t=totais(c);
  let rows='';
  c.rows.forEach(row=>{ const a=agById(row.agente); const r=avaliar(row,a); r.segs.forEach((s,k)=>{ rows+='<tr><td class="mono">'+fmtBR(s.ini)+' a '+fmtBR(s.fim)+'</td><td>'+(k===0?esc(row.empresa||'—')+'<br><small>'+esc(row.funcao||'')+'</small>':'<small class="rep-cont">'+esc(row.empresa||'—')+' (cont.)</small>')+'</td><td>'+esc(a.nome)+'</td><td>'+esc(s.base)+'</td><td><b>'+ST[s.perito.st]+'</b><br><small>'+esc(s.perito.txt)+'</small></td><td><b>'+ST[s.inss.st]+'</b><br><small>'+esc(s.inss.txt)+'</small></td></tr>'; }); });
  return '<h1>Simulação de enquadramento — aposentadoria especial</h1><p class="meta">Folha de consulta: aplica as regras aos dados informados; não é laudo, parecer nem decisão.</p><p class="meta"><b>Caso:</b> '+esc(c.nome||'—')+' · <b>'+(c.sexo==='M'?'Segurada:</b> mulher':'Segurado:</b> homem')+' · <b>Consulta gerada em:</b> '+hoje()+'</p>'+
   '<table class="rep"><thead><tr><th>Período</th><th>Empresa / função</th><th>Agente</th><th>Base legal</th><th>Nota do especialista</th><th>INSS (IN 128/2022)</th></tr></thead><tbody>'+rows+'</tbody></table>'+
   '<table class="tot"><tr><th>Tempo especial — nota do especialista</th><td>'+fmtDias(t.perito.dias)+' ('+t.perito.dias.toLocaleString('pt-BR')+' dias)</td></tr><tr><th>Tempo especial — INSS</th><td>'+fmtDias(t.inss.dias)+' ('+t.inss.dias.toLocaleString('pt-BR')+' dias)</td></tr><tr><th>Acréscimo por conversão até 13/11/2019 (nota do especialista / INSS)</th><td>'+fmtDias(t.perito.conv)+' / '+fmtDias(t.inss.conv)+'</td></tr><tr><th>Trechos divergentes</th><td>'+t.diverg+'</td></tr></table>'+
   (()=>{ const sit=situacaoTempo(t); return (sit&&!sit.misto?'<p class="meta"><b>Tempo exigido: '+sit.T+' anos</b> · nota do especialista: '+sit.perito+' · INSS: '+sit.inss+' (sem considerar carência, idade mínima e regras de transição).</p>':'')+(t.perito.sobrep||t.inss.sobrep?'<p class="meta">'+fmtDias(Math.max(t.perito.sobrep,t.inss.sobrep))+' em períodos sobrepostos foram contados uma vez.</p>':''); })()+
   '<p class="nota">Nota do especialista: ruído pela NR-15 (q = 5), Lavg até 18/11/2003 e NEN a partir de 19/11/2003; calor pelo código 2.0.4 do Decreto 3.048/99; agentes biológicos pelo rol do código 3.0.1. Contagem em dias corridos; anos, meses e dias aproximados por 365/30. Conversão pelo art. 70 do Decreto 3.048/99, só até 13/11/2019 (EC 103/2019).</p>'+pontosAtencao(c,true)+memoriaCalculo(c);
}
/* memória de cálculo da folha de consulta: dados informados por período e derivações usadas */
const MEM_ROT={tec:'Técnica no PPP (campo 15.5)', mr:'Modo do ruído', lavg:'Lavg (q = 5), dB(A)', ne3:'NE (q = 3), dB(A)', te:'Jornada Te (min)', dose5:'Dose q = 5 (%)', dose3:'Dose q = 3 (%)', tm:'Tempo de medição (min)', epiu:'Protetor auditivo informado', nrr:'NRRsf (dB)', ca:'CA', tef:'TE (°C)', ibutg:'IBUTG (°C)', fonte:'Fonte de calor', regime:'Regime (Anexo 3 original)', ativ:'Atividade (Anexo 3 original)', mk:'M (kcal/h)', m:'M (W)', av:'Ajuste de vestimenta (°C)', caldeira:'Caldeira a carvão ou lenha', ltbs:'tbs (°C)', ltbu:'tbu (°C)', lv:'Velocidade do ar (m/s)', ltg:'tg (°C)', ltbn:'tbn (°C)', lsolar:'Carga solar', tipo:'Tipo de vibração', aren:'aren (m/s²)', vdv:'VDVR (m/s¹·⁷⁵)', iso:'Referência ISO', martelete:'Martelete ou perfuratriz', gpm:'Golpes por minuto', tfrio:'Temperatura do local (°C)', cond:'Condição descrita', conc:'Concentração', lt:'LT', modo:'Modo de avaliação', alinea:'Alínea do 3.0.1', saude97:'Estabelecimento de saúde (até 1997)', t383:'Situação do Tema 383 da TNU', cod:'Código da categoria'};
function memoriaCalculo(c){
  const VAL={tec:{nho01:'NHO-01',nr15:'NR-15, Anexo 1',dos:'só dosimetria/dosímetro',out:'outra ou não informada'}, mr:{lavg:'Lavg informado',dose:'dose do dosímetro',nps:'leituras pontuais'}, fonte:{artificial:'fonte artificial',fechado:'ambiente fechado',ceu:'céu aberto'}, tipo:{vci:'corpo inteiro',vmb:'mãos e braços'}, modo:{quant:'quantitativo',qual:'qualitativo',linach:'LINACH'}};
  const fv=(k,v)=>{ if(v===true) return 'sim'; if(k==='regime') return (Q1_ORIG[v]&&Q1_ORIG[v].rot)||(v==='q2'?'descanso em outro local (Quadro 2)':String(v)); if(VAL[k]&&VAL[k][v]) return VAL[k][v]; return String(v).replace('.',','); };
  const linhas=c.rows.map((row,i)=>{ const a=agById(row.agente), d=row.d||{};
    const dados=Object.keys(d).filter(k=>MEM_ROT[k]&&d[k]!==''&&d[k]!==false&&d[k]!=null&&typeof d[k]!=='object').map(k=>MEM_ROT[k]+': '+fv(k,d[k]));
    let der='';
    if(a.engine==='ruido'){ const rv=ruidoDerive(d); if(rv.info) der=rv.info; }
    if(a.engine==='calor'){ const t=temperaturaEfetiva(d.ltbs,d.ltbu,d.lv,d.ltg), ib=ibutgDe(d.ltbn,d.ltg,d.ltbs,d.lsolar); const p=[]; if(t) p.push('leituras → UR '+Math.round(t.ur)+'%, TE '+f1(t.te)+' °C'+(t.tec!=null?', TEC '+f1(t.tec)+' °C':'')); if(ib!=null) p.push('IBUTG das leituras '+f1(ib)+' °C'); der=p.join('; '); }
    return '<li><b>'+String(i+1).padStart(2,'0')+' · '+esc(a.nome)+'</b> ('+fmtBR(row.ini)+' a '+fmtBR(row.fim)+(row.epi?', EPI eficaz informado':'')+'): '+(dados.length?esc(dados.join('; ')):'sem dados de medição')+(der?'. <i>Derivado:</i> '+esc(der):'')+'.</li>'; }).join('');
  return '<h2>Memória de cálculo</h2><ul class="mem">'+linhas+'</ul><p class="nota">Fórmulas: Lavg = 85 + 16,61 · log(D · 480 / T) (q = 5); NEN = Lavg + 16,61 · log(Te / 480); NE (q = 3) = 85 + 10 · log(D · 480 / T); IBUTG = 0,7 tbn + 0,3 tg (sem carga solar) ou 0,7 tbn + 0,1 tbs + 0,2 tg (com carga solar); TE pela fórmula de Missenard modificada. Valores arredondados a 0,1 antes da comparação com o limite. Casos de teste dos cálculos: casos-teste.html, no endereço do app.</p>';
}
function baseNormativa(){ const ds=(FONTES_OK||[]).map(f=>f.conferido).filter(Boolean).sort(); if(!ds.length) return ''; const a=ds[0], b=ds[ds.length-1]; return a===b?'conferida em '+brData(b):'com fontes conferidas de '+brData(a)+' a '+brData(b); }
/* uma linha da tabela externa por bloco: o cabeçalho e o rodapé do timbrado se repetem sem sobrepor o conteúdo */
function splitRows(html){
  const tmp=document.createElement('div'); tmp.innerHTML=html; const out=[];
  const keep=el=>/^(TABLE|P|H1|H2|H3|H4|UL|OL|DL|IMG|LABEL)$/.test(el.tagName)||el.matches('.verdict,.kv,.f,.cb,.opt,.lt,.iso,.tri,.mxrow,.codes,header:has(> .trib)');
  const walk=node=>{ for(const ch of Array.from(node.childNodes)){ if(ch.nodeType===3){ if(ch.textContent.trim()) out.push(ch.textContent); continue; } if(ch.nodeType!==1) continue; if(ch.matches('.instr,.zt,.onde,.obr,[data-instr]')) continue; if(!keep(ch) && ch.children.length>1) walk(ch); else out.push(ch.outerHTML); } };
  walk(tmp);
  return out.map(x=>'<tr><td class="pbody">'+x+'</td></tr>').join('');
}
function printOut(kind){
  let html='', ori='portrait';
  if(kind==='caso'){ html=reportCaso(); ori='landscape'; }
  else if(kind==='ficha'){ const f=$('.ficha'); html='<p class="meta">Ficha de agente nocivo · consulta gerada em '+hoje()+'</p>'+freeze(f); }
  else if(kind==='insal'){ html='<h1>Insalubridade — NR-15</h1><p class="meta">Consulta gerada em '+hoje()+'</p>'+freeze($('#pinsal')); }
  else if(kind.startsWith('tese:')){ const el=document.getElementById('tese-'+kind.slice(5)); if(!el) return; html='<h1>Jurisprudência — consulta</h1><p class="meta">Resumo para consulta, gerado em '+hoje()+'. Confira a íntegra e a situação atual antes de citar.</p>'+freeze(el)+'<p class="meta"><b>Citação:</b> '+esc(citacao(kind.slice(5)))+'</p>'; }
  else if(kind==='teses'){ const l=[...document.querySelectorAll('.teses .tese')]; if(!l.length) return; html='<h1>Jurisprudência — '+plural(l.length,'tese','teses')+'</h1><p class="meta">Seleção conforme os filtros da tela, gerada em '+hoje()+'. Resumos para consulta; confira a íntegra e a situação atual antes de citar.</p>'+l.map(freeze).join('<hr>'); }
  else if(kind==='txtdoc'){ let d=$('.txdoc'); if(!d) return; d=d.cloneNode(true); d.querySelectorAll('label.f').forEach(e=>e.remove()); html='<h1>Texto legal — consulta</h1><p class="meta">Reprodução para consulta, gerada em '+hoje()+'. Confira a redação na fonte oficial antes de citar.</p>'+freeze(d); }
  else if(kind==='trab'){ if(!TRAB.itens.length) return; html=reportTrab(); }
  else if(kind==='peric'){ html='<h1>Periculosidade — NR-16</h1><p class="meta">Consulta gerada em '+hoje()+'</p>'+freeze($('#pperic')); }
  const root=$('#printroot');
  const TB=timbradoPara(ori);
  root.innerHTML=(TB.img?'<img class="lh" alt="" src="'+TB.img+'">':'')+'<table class="pwrap'+(TB.simples?' simples':'')+'"><thead><tr><td><div class="sp-top">'+(TB.simples?cabecalhoSimples():'')+'</div></td></tr></thead><tbody>'+splitRows(html)+((kind==='caso'||kind==='trab')?'<tr><td class="pbody">'+blocoAssinatura()+'</td></tr>':'')+'<tr><td class="pbody"><p class="disc">Folha de consulta gerada pelo Caracterizador Pericial, '+versaoTxt()+(baseNormativa()?', base normativa '+baseNormativa():'')+' (Grahl Consultoria e Treinamentos). Não é laudo, parecer nem documento técnico e não substitui a análise do caso concreto nem a redação oficial das normas. Qualquer conclusão é do profissional que a adotar em seu próprio documento.</p></td></tr></tbody><tfoot><tr><td><div class="sp-bot"></div></td></tr></tfoot></table>';
  root.dataset.ori=ori;
  $('#pagestyle').textContent='@page{size:A4 '+ori+';margin:0}';
  const emFrame = (()=>{ try{ return window.self!==window.top; }catch(e){ return true; } })();
  if(emFrame){ openPreview(ori); return; }
  document.body.classList.add('printing');
  const done=()=>{ document.body.classList.remove('printing'); window.removeEventListener('afterprint',done); };
  window.addEventListener('afterprint',done);
  setTimeout(()=>{ window.print(); setTimeout(done,1500); },80);
}
function openPreview(ori){
  const ov=$('#preview'); ov.hidden=false; ov.dataset.ori=ori;
  ov.querySelector('.pvbody').innerHTML='<div class="sheet '+ori+'">'+$('#printroot').innerHTML+'</div>';
  ov.querySelector('.pvclose').focus();
}
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-print]'); if(b){ printOut(b.dataset.print); return; }
  if(ev.target.closest('[data-trver]')){ const el=document.getElementById('trab'); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); return; }
  const tb=ev.target.closest('[data-tradd],[data-trdel],[data-trclr]');
  if(tb){
    if(tb.dataset.tradd){ const k=tb.dataset.tradd, u=ULT[k]; if(!u) return; if(k==='ins'&&insExemplo()){ avisar('Os valores na tela são de exemplo: informe os dados do caso antes de adicionar ao resumo.'); return; } if(TRAB.itens.length>=60){ avisar('O resumo já tem 60 itens.'); return; } TRAB.itens.push({tipo:k, st:u.st, grau:u.grau||'', txt:u.txt.slice(0,1500), ref:u.ref, obs:''}); salvarTrab(); render(); avisar('Adicionado ao resumo trabalhista ('+TRAB.itens.length+').'); return; }
    if(tb.dataset.trdel!==undefined){ TRAB.itens.splice(+tb.dataset.trdel,1); salvarTrab(); render(); return; }
    if(tb.dataset.trclr){ if(!confirm('Limpar o resumo trabalhista (itens e identificação)?')) return; TRAB={id:{},itens:[]}; salvarTrab(); render(); return; }
  }
  if(ev.target.id==='pvtry'){ document.body.classList.add('printing'); try{ window.print(); }catch(e){} setTimeout(()=>document.body.classList.remove('printing'),1500); return; }
  if(ev.target.closest('.pvclose')||ev.target.id==='preview'){ $('#preview').hidden=true; }
});
document.addEventListener('keydown', ev=>{ if(ev.key==='Escape'){ const p=$('#preview'); if(p&&!p.hidden) p.hidden=true; } });

/* ---------- casos: abrir, novo, duplicar, excluir, exportar, importar ---------- */
let DESFAZER=null;
/* aviso curto no rodapé; com {acao, fn} mostra um botão (ex.: Desfazer) por 8 s */
/* com ação (Desfazer): fica 12 s, pausa enquanto o mouse ou o foco estão no aviso, e também funciona com Ctrl+Z */
let ACAO_TOAST=null;
function fecharToast(){ const t=document.getElementById('toast'); if(t&&t.contains(document.activeElement)){ const v=document.querySelector('[data-act="add"]')||document.getElementById('main'); if(v) v.focus({preventScroll:true}); } if(t){ t.classList.remove('on'); t.querySelectorAll('button').forEach(b=>b.remove()); } ACAO_TOAST=null; }
function avisar(msg, op){ let t=document.getElementById('toast'); if(!t){ t=document.createElement('div'); t.id='toast'; t.setAttribute('role','status'); document.body.appendChild(t); t.addEventListener('mouseenter',()=>clearTimeout(avisar._t)); t.addEventListener('focusin',()=>clearTimeout(avisar._t)); const rearma=()=>{ clearTimeout(avisar._t); avisar._t=setTimeout(ACAO_TOAST?fecharToast:()=>t.classList.remove('on'), ACAO_TOAST?6000:2500); }; t.addEventListener('mouseleave',rearma); t.addEventListener('focusout',rearma); }
  t.textContent=msg; ACAO_TOAST=null;
  if(op&&op.acao){ ACAO_TOAST=op.fn; const b=document.createElement('button'); b.type='button'; b.className='toastbtn'; b.textContent=op.acao+' (Ctrl+Z)'; b.onclick=()=>{ const f=ACAO_TOAST; fecharToast(); if(f) f(); }; t.appendChild(document.createTextNode(' ')); t.appendChild(b); }
  t.classList.add('on'); clearTimeout(avisar._t); avisar._t=setTimeout(op&&op.acao?fecharToast:()=>t.classList.remove('on'), op&&op.acao?12000:4200); }
document.addEventListener('keydown', ev=>{ if(ACAO_TOAST&&(ev.ctrlKey||ev.metaKey)&&!ev.shiftKey&&ev.key.toLowerCase()==='z'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ ev.preventDefault(); const f=ACAO_TOAST; fecharToast(); f(); } });
const dataBR = iso => { const d=iso?new Date(iso):null; return d&&!isNaN(d)?d.toLocaleDateString('pt-BR'):''; };
function casebar(){
  const l=casosOrdenados();
  return '<section class="casebar panel" aria-label="Meus casos"><label class="f grow" for="c-sel"><span>Meus casos ('+l.length+')</span><select id="c-sel" data-casesel="1">'+
   l.map(c=>'<option value="'+esc(c.id)+'"'+(c.id===DB.ativo?' selected':'')+'>'+esc(c.nome||'Caso sem nome')+' · '+plural(c.rows.length,'período','períodos')+(c.alterado?' · '+dataBR(c.alterado):'')+'</option>').join('')+
   '</select></label><div class="btns"><button class="ghost sm" data-cs="novo">Novo caso</button><button class="ghost sm" data-cs="dup">Duplicar</button><button class="ghost sm" data-cs="exp">Exportar caso</button><button class="ghost sm" data-cs="imp">Importar</button><button class="ghost sm danger" data-cs="del">Excluir caso</button></div>'+
   '<p class="fine">Os casos ficam salvos só neste navegador; nada é enviado a servidor. Exporte para guardar uma cópia ou abrir em outro computador.</p></section>';
}
function abrirCaso(id){ if(!idOk(id)||!DB.casos[id]) return; DB.ativo=id; S.caso=DB.casos[id]; persist(); render(); }
function novoCaso(base){ const id=novoId(); DB.casos[id]=Object.assign(limpaCaso(base||{nome:'Novo caso',sexo:'H',rows:[]}),{id,alterado:agora()}); abrirCaso(id); avisar('Caso criado: '+DB.casos[id].nome); }
function duplicarCaso(){ const c=JSON.parse(JSON.stringify(S.caso)); c.nome=(c.nome||'Caso')+' (cópia)'; novoCaso(c); }
function excluirCaso(){ const nome=S.caso.nome; delete DB.casos[DB.ativo]; const l=casosOrdenados(); if(l.length){ DB.ativo=l[0].id; S.caso=l[0]; persist(); render(); avisar('Caso excluído: '+nome); } else { DB.ativo=null; novoCaso(); } }
function baixar(nome, obj){ const blob=new Blob([JSON.stringify(obj,null,1)],{type:'application/json'}); const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=nome; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); }
const nomeArq = s => String(s||'caso').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||'caso';
const PACOTE = (tipo, extra) => Object.assign({app:'caracterizador-pericial', formato:1, tipo, exportado:agora()}, extra);
function exportarCaso(){ baixar('caso-'+nomeArq(S.caso.nome)+'.json', PACOTE('casos',{casos:[S.caso]})); }
function exportarTudo(){ baixar('caracterizador-backup-'+agora().slice(0,10)+'.json', PACOTE('backup',{casos:casosOrdenados(), perfil:perfilSemImagens(), favoritos:FAV})); }
function importarArquivo(file){
  if(file&&file.size>20*1024*1024){ avisar('Arquivo grande demais (mais de 20 MB) para um backup do Caracterizador.'); return; }
  const rd=new FileReader();
  rd.onload=()=>{ try{
      const o=JSON.parse(rd.result);
      if(!o||typeof o!=='object') throw new Error('formato');
      const lista = Array.isArray(o.casos)?o.casos : (o.caso?[o.caso] : (Array.isArray(o.rows)?[o]:null));
      if(!lista||!lista.length) throw new Error('arquivo sem casos');
      let primeiro=null;
      let repetidos=0; lista.forEach(c=>{ if(!c||typeof c!=='object') return; if(!idOk(c.id)) c.id=''; if(c.id&&DB.casos[c.id]&&(DB.casos[c.id].alterado||'')===(c.alterado||'')){ repetidos++; primeiro=primeiro||c.id; return; } const id=(c.id&&!DB.casos[c.id])?c.id:novoId(); DB.casos[id]=Object.assign(limpaCaso(JSON.parse(JSON.stringify(c))),{id,alterado:c.alterado||agora()}); primeiro=primeiro||id; });
      if(o.tipo==='backup'&&o.favoritos&&typeof o.favoritos==='object'){ FAV=Object.assign({},FAV,favLimpo(o.favoritos)); salvarFav(); }
      if(o.tipo==='backup'&&o.perfil&&typeof o.perfil==='object'&&(!PERFIL.nome||PERFIL.nome===o.perfil.nome||confirm('O backup tem o perfil de '+(String(o.perfil.nome||'outra pessoa').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,80))+'. Substituir o perfil atual ('+PERFIL.nome+')?'))){ const p=perfil(), np={}; ['nome','prof','registro','contato','cidade'].forEach(k=>{ np[k]=txtOk(o.perfil[k],200); }); np.timbrado=['grahl','proprio','simples'].includes(o.perfil.timbrado)?o.perfil.timbrado:(p.timbrado||'simples'); PERFIL=Object.assign({},p,np); salvarPerfil(); } /* aceite dos termos e imagens não vêm do arquivo */
      if(!primeiro) throw new Error('sem casos válidos');
      DB.ativo=primeiro; S.caso=DB.casos[primeiro]; persist(); render();
      const novos=lista.length-repetidos; avisar((novos?novos+(novos>1?' casos importados':' caso importado'):'Nenhum caso novo')+(repetidos?'; '+repetidos+' já estava'+(repetidos>1?'m':'')+' aqui e não foi duplicado':'')+'.');
    }catch(e){ avisar('Arquivo inválido: use um arquivo exportado pelo Caracterizador Pericial (.json).'); } };
  rd.readAsText(file);
}

/* ---------- perfil do profissional (aparece nos relatórios) ---------- */
let PERFIL={};
try{ PERFIL=JSON.parse(localStorage.getItem(STORE_PERFIL)||'{}')||{}; }catch(e){ PERFIL={}; }
const perfil = () => PERFIL;
function salvarPerfil(){ try{ localStorage.setItem(STORE_PERFIL, JSON.stringify(PERFIL)); const sv=document.getElementById('perfil-salvo'); if(sv){ sv.textContent='Salvo neste navegador ✓'; clearTimeout(salvarPerfil._t); salvarPerfil._t=setTimeout(()=>{ sv.textContent=''; },2500); } return true; }catch(e){ avisar('Não foi possível salvar o perfil: a imagem do timbrado é grande demais para o navegador. Use uma imagem menor.'); return false; } }
function perfilSemImagens(){ const p=Object.assign({},PERFIL); delete p.a4v; delete p.a4h; return p; }
const PROFISSOES=['Engenheiro(a) de Segurança do Trabalho','Médico(a) do Trabalho','Advogado(a)','Técnico(a) de Segurança do Trabalho','Higienista ocupacional','Outro'];
function assinaturaTxt(){ const p=PERFIL; return [p.nome, [p.prof,p.registro].filter(Boolean).join(' · ')].filter(Boolean); }
function pf(id,rot,ph,tipo){ return '<label class="f" for="pf-'+id+'"><span>'+rot+'</span><input id="pf-'+id+'" type="'+(tipo||'text')+'" data-pf="'+id+'" value="'+esc(PERFIL[id]||'')+'" placeholder="'+esc(ph||'')+'"></label>'; }
function renderPerfil(){
  const p=PERFIL, tb=p.timbrado||'simples', nCasos=Object.keys(DB.casos).length;
  const img=(k,rot,dica)=>'<div class="tbimg"><span class="small"><b>'+rot+'</b> · '+dica+'</span>'+(p[k]?'<img alt="Prévia do timbrado" src="'+p[k]+'"><button class="ghost sm" data-pfdel="'+k+'">Remover</button>':'<label class="ghost sm filebtn" for="pf-'+k+'">Escolher imagem<input id="pf-'+k+'" type="file" accept="image/png,image/jpeg" data-pfimg="'+k+'"></label>')+'</div>';
  return '<section class="intro"><div><p class="eyebrow">Configuração</p><h2>Perfil e dados</h2><p class="muted">Seus dados aparecem no cabeçalho e na identificação das folhas de consulta impressas. Tudo fica salvo só neste navegador, a cada alteração. <span id="perfil-salvo" class="salvo" role="status"></span></p></div></section>'+
  '<div class="grid2"><section class="panel perfilp"><div class="ph"><h3>Seus dados (para identificar as impressões)</h3></div><div class="fields">'+
   pf('nome','Nome completo','Ex.: Maria da Silva')+
   '<label class="f" for="pf-prof"><span>Profissão</span><select id="pf-prof" data-pf="prof"><option value="">Escolha</option>'+PROFISSOES.map(x=>'<option'+(p.prof===x?' selected':'')+'>'+x+'</option>').join('')+'</select></label>'+
   pf('registro','Registro profissional','Ex.: CREA-PR 123456/D, CRM-SP 12345, OAB/PR 12.345')+
   pf('contato','Contato','E-mail ou telefone')+pf('cidade','Cidade/UF','Ex.: Londrina/PR')+
  '</div><div class="ph"><h3>Timbrado dos relatórios</h3></div><fieldset class="fr"><legend class="sr">Timbrado</legend>'+
   [['simples','Cabeçalho simples com meus dados (padrão)'],['proprio','Meu timbrado (imagem)'],['grahl','Timbrado da Grahl Consultoria']].map(([k,t])=>'<label class="cb" for="tb-'+k+'"><input type="radio" name="tb" id="tb-'+k+'" data-pf="timbrado" value="'+k+'"'+(tb===k?' checked':'')+'><span>'+t+'</span></label>').join('')+'</fieldset>'+
   (tb==='proprio'?'<div class="tbimgs">'+img('a4v','A4 em pé','usado nas fichas e consultas')+img('a4h','A4 deitado','usado no relatório do caso')+'</div><p class="fine">Use a página A4 inteira (cabeçalho em cima, rodapé embaixo e o meio em branco), em PNG ou JPG. A imagem é reduzida para caber no navegador.</p>':'')+
   '<div class="sigprev"><span class="small">Identificação nas impressões</span><b>'+(assinaturaTxt().map(esc).join('<br>')||'— preencha nome, profissão e registro —')+'</b></div>'+
  '<div class="ph"><h3>Favoritos e anotações</h3></div>'+favoritosPerfil()+
  '</section><aside class="panel"><div class="ph"><h3>Meus dados</h3></div><p class="small">'+nCasos+(nCasos>1?' casos salvos':' caso salvo')+' neste navegador.</p>'+
   '<div class="btns col"><button class="ghost" data-cs="backup">Baixar backup completo</button><label class="ghost filebtn" for="pf-restore">Restaurar backup<input id="pf-restore" type="file" accept=".json,application/json" data-pfrestore="1"></label><button class="ghost danger" data-cs="wipe">Apagar todos os meus dados</button></div>'+
   '<p class="fine">O backup inclui todos os casos, o perfil (sem as imagens do timbrado) e os favoritos com anotações. Apagar remove casos, perfil e preferências deste navegador, sem possibilidade de recuperação.</p>'+
   '<div class="ph"><h3>Usar sem internet</h3></div>'+instalarHtml()+'<div class="ph"><h3>Ajuda</h3></div><button class="ghost" data-tour="0">Ver o tutorial de boas-vindas</button>'+'<div class="ph"><h3>Documentos</h3></div><ul class="blist"><li><a href="termos.html" target="_blank" rel="noopener">Termos de uso ↗</a></li><li><a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade ↗</a></li></ul>'+
   (p.aceite?'<p class="fine">Termos aceitos em '+dataBR(p.aceite.data)+' (versão '+esc(p.aceite.versao)+').</p>':'')+
  '</aside></div>';
}
function reduzImagem(file, larguraMax, cb, alturaMax){ alturaMax=alturaMax||(larguraMax>=1700?1240:1754); /* A4 em 150 dpi: retrato 1240×1754, paisagem 1754×1240 */
  if(!/^image\/(png|jpeg)$/.test(file.type)){ avisar('Use uma imagem PNG ou JPG.'); return; }
  const rd=new FileReader();
  rd.onload=()=>{ const im=new Image(); im.onload=()=>{ const k=Math.min(1,larguraMax/im.width,alturaMax/im.height), c=document.createElement('canvas'); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,0,c.width,c.height); cb(c.toDataURL('image/jpeg',0.82)); }; im.onerror=()=>avisar('Não foi possível ler a imagem.'); im.src=rd.result; };
  rd.readAsDataURL(file);
}
/* timbrado e cabeçalho usados na impressão */
function timbradoPara(ori){
  const p=PERFIL;
  if(p.timbrado==='proprio'){ const src= ori==='landscape' ? (p.a4h||'') : (p.a4v||''); return {img:src, simples:!src}; }
  if(p.timbrado==='grahl') return {img: ori==='landscape'?BRAND.a4h:BRAND.a4v, simples:false};
  return {img:'', simples:true};
}
function cabecalhoSimples(){ const l=assinaturaTxt(); const p=PERFIL; const linha=[p.contato,p.cidade].filter(Boolean).join(' · '); return '<div class="phead"><b>'+esc(l[0]||'Caracterizador Pericial')+'</b>'+(l[1]?'<span>'+esc(l[1])+'</span>':'')+(linha?'<span>'+esc(linha)+'</span>':'')+'</div>'; }
function blocoAssinatura(){ const l=assinaturaTxt(); if(!l.length) return ''; return '<div class="assin"><small>Consulta realizada por</small><br>'+l.map(esc).join('<br>')+(PERFIL.cidade?'<br><small>'+esc(PERFIL.cidade)+', '+hoje()+'</small>':'')+'</div>'; }

/* ---------- aceite dos termos (primeiro acesso) ---------- */
const TERMOS_VERSAO='2026-11';
function avisoTermos(){
  if(PERFIL.aceite&&PERFIL.aceite.versao===TERMOS_VERSAO) return;
  const d=document.createElement('div'); d.id='termos'; d.setAttribute('role','region'); d.setAttribute('aria-label','Termos de uso');
  d.innerHTML='<div class="wrap"><p><b>Versão de testes.</b> O Caracterizador Pericial é uma ferramenta de consulta técnica e pode conter erros: confira sempre a fonte. Os resultados não substituem a análise do caso concreto nem o juízo do profissional responsável. Os dados que você digita ficam só neste navegador. Ao continuar, você concorda com os <a href="termos.html" target="_blank" rel="noopener">Termos de uso</a> e a <a href="privacidade.html" target="_blank" rel="noopener">Política de privacidade</a>.</p><button data-cs="aceito">Concordo</button></div>';
  document.body.insertBefore(d, document.body.firstChild); /* primeiro na ordem do teclado */
}

document.addEventListener('change', ev=>{
  const t=ev.target;
  if(t.dataset.casesel){ abrirCaso(t.value); return; }
  if(t.id==='c-file'&&t.files&&t.files[0]){ importarArquivo(t.files[0]); t.value=''; return; }
  if(t.dataset.pfrestore&&t.files&&t.files[0]){ importarArquivo(t.files[0]); t.value=''; return; }
  if(t.dataset.pfimg&&t.files&&t.files[0]){ const k=t.dataset.pfimg; reduzImagem(t.files[0], k==='a4h'?1754:1240, url=>{ const ant=PERFIL[k]; PERFIL[k]=url; if(!salvarPerfil()){ PERFIL[k]=ant; } render(); }); return; }
  if(t.dataset.pf){ PERFIL[t.dataset.pf]=t.value; salvarPerfil(); if(t.dataset.pf==='timbrado'||t.dataset.pf==='prof') render(); return; }
});
document.addEventListener('input', ev=>{ const t=ev.target; if(t.dataset.pf&&t.tagName==='INPUT'&&t.type==='text'){ PERFIL[t.dataset.pf]=t.value; salvarPerfil(); const s=document.querySelector('.sigprev b'); if(s) s.innerHTML=assinaturaTxt().map(esc).join('<br>')||'— preencha nome, profissão e registro —'; } });
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-cs],[data-pfdel]'); if(!b) return;
  if(b.dataset.pfdel){ delete PERFIL[b.dataset.pfdel]; salvarPerfil(); render(); return; }
  const k=b.dataset.cs;
  if(k==='novo') novoCaso();
  else if(k==='dup') duplicarCaso();
  else if(k==='exp') exportarCaso();
  else if(k==='imp'){ let f=document.getElementById('c-file'); if(!f){ f=document.createElement('input'); f.type='file'; f.id='c-file'; f.accept='.json,application/json'; f.hidden=true; document.body.appendChild(f); } f.click(); }
  else if(k==='backup') exportarTudo();
  else if(k==='aceito'){ PERFIL.aceite={versao:TERMOS_VERSAO, data:agora()}; salvarPerfil(); carregarFontes(); const d=document.getElementById('termos'); if(d) d.remove(); talvezTutorial(); }
  else if(k==='del'||k==='wipe'){
    if(!b.dataset.armed){ b.dataset.armed='1'; const orig=b.textContent; b.textContent= k==='del'?'Toque de novo para excluir':'Toque de novo para apagar tudo'; setTimeout(()=>{ if(b.isConnected){ delete b.dataset.armed; b.textContent=orig; } },3500); return; }
    if(k==='del') excluirCaso();
    else { try{ [STORE,STORE_PERFIL,'caracterizador:v1','caracterizador:favoritos','caracterizador:novidades-vistas','caracterizador:recentes','caracterizador:instrucoes'].forEach(x=>localStorage.removeItem(x)); }catch(e){} location.reload(); }
  }
});

/* ---------- utilitários de consulta: copiar e destacar ---------- */
function copiar(txt, ok){
  const fim=()=>avisar(ok||'Copiado.');
  try{ if(navigator.clipboard&&window.isSecureContext){ navigator.clipboard.writeText(txt).then(fim,()=>copiarAntigo(txt,fim)); return; } }catch(e){}
  copiarAntigo(txt,fim);
}
function copiarAntigo(txt,fim){ const t=document.createElement('textarea'); t.value=txt; t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); fim(); }catch(e){ avisar('Não foi possível copiar automaticamente.'); } t.remove(); }
/* ao trocar de agente, a ficha nova começa do topo (no celular a lista fica acima da ficha) */
function topoFicha(){ requestAnimationFrame(()=>{ const f=$('.ficha'); if(!f) return; const bd=$('.band'), alto=bd?bd.offsetHeight:0, y=f.getBoundingClientRect().top-alto-8; if(window.innerWidth<860||y<0) window.scrollTo({top:Math.max(0,scrollY+y)}); }); }
function destacar(id){ const el=document.getElementById(id); if(!el) return; el.classList.add('alvo'); el.scrollIntoView({block:'start'}); setTimeout(()=>el.classList.remove('alvo'),2600); }

/* ---------- Regra na data: o que valia numa data, agente por agente ---------- */
function marcosNaData(d){
  const L=[];
  L.push(d<='1995-04-28' ? ['Categoria profissional','Admitido o enquadramento por categoria (Decretos 53.831/64 e 83.080/79).'] : ['Categoria profissional','Só por exposição efetiva a agente nocivo (Lei 9.032/95, desde 29/04/1995).']);
  L.push(d<'1997-03-06' ? ['Lista de agentes','Quadros dos Decretos 53.831/64 e 83.080/79.'] : ['Lista de agentes','Anexo IV do Decreto 2.172/97 e, desde 07/05/1999, do Decreto 3.048/99.']);
  if(d>='1996-10-14') L.push(['Laudo técnico','Formulário emitido com base em laudo técnico (MP 1.523/96, desde 14/10/1996).']);
  L.push(d>='1998-12-03' ? ['EPI','A informação de EPI eficaz é considerada (Lei 9.732/98; STJ, Tema 1090), exceto para ruído (STF, Tema 555) e, de 08/10/2014 a 30/06/2020, para cancerígenos da LINACH (a partir de 01/07/2020, só medidas que eliminem a nocividade).'] : ['EPI','Informação de EPI não é considerada para períodos até 02/12/1998.']);
  L.push(d<'2004-01-01' ? ['Formulário','Formulários anteriores ao PPP (SB-40, DISES BE 5235, DSS-8030, DIRBEN-8030).'] : d<'2023-01-01' ? ['Formulário','PPP em papel (obrigatório desde 01/01/2004).'] : ['Formulário','PPP eletrônico pelo eSocial (evento S-2240), desde 01/01/2023.']);
  L.push(d<='2019-11-13' ? ['Conversão em tempo comum','Permitida (fatores do art. 70 do Decreto 3.048/99).'] : ['Conversão em tempo comum','Vedada para períodos após 13/11/2019 (EC 103/2019, art. 25, §2º).']);
  if(d>='2013-10-17') L.push(['Cancerígenos',d<'2020-07-01'?'Grupo 1 da LINACH: avaliação qualitativa; EPI não descaracteriza (Decreto 8.123/13).':'Grupo 1 da LINACH: avaliação qualitativa; medidas de controle que eliminem a nocividade podem descaracterizar (Decreto 10.410/20).']);
  return L;
}
function renderRegraData(){
  const d=S.dt||new Date().toISOString().slice(0,10);
  const d2=S.dt2||'';
  const grupos=[...new Set(AGENTS.map(a=>a.grupo))];
  const atalhos=(attr)=>[['1996-12-31','31/12/1996'],['2000-06-30','30/06/2000'],['2003-12-01','01/12/2003'],['2015-06-30','30/06/2015'],['2021-06-30','30/06/2021']].map(([v,t])=>'<button class="ghost sm" '+attr+'="'+v+'">'+t+'</button>').join('');
  let h='<section class="intro"><div><p class="eyebrow">Consulta por data</p><h2>'+(d2?'O que mudou entre '+brData(d)+' e '+brData(d2)+'?':'Qual regra valia em '+brData(d)+'?')+'</h2><p class="muted">Escolha uma data para ver, agente por agente, a norma e o critério do período, além dos marcos gerais que valiam naquele dia. Para ver o que mudou entre dois momentos (por exemplo, dois vínculos do mesmo trabalhador), ative "Comparar com outra data". É uma consulta à legislação: a análise do caso concreto continua com o profissional.</p></div></section>'+
   '<div class="libbar rdbar"><label class="f" for="rd-data"><span>'+(d2?'Primeira data':'Data')+'</span><input id="rd-data" type="date" data-rd="1" value="'+d+'" min="1960-01-01" max="2100-12-31"></label><div class="btns">'+atalhos('data-rdset')+'</div></div>'+
   (d2?'<div class="libbar rdbar"><label class="f" for="rd-data2"><span>Segunda data</span><input id="rd-data2" type="date" data-rd2="1" value="'+d2+'" min="1960-01-01" max="2100-12-31"></label><div class="btns">'+atalhos('data-rdset2')+'<button class="ghost sm" data-rdcmp="0">Voltar a uma data</button></div></div>'
      :'<p><button class="ghost sm" data-rdcmp="1">Comparar com outra data</button></p>');
  h+='<div id="rdres">';
  if(!d2){
    h+=linhaTempoHtml(d)+'<section class="panel"><div class="ph"><h3>Marcos gerais em '+brData(d)+'</h3></div><dl class="dl16 small">'+marcosNaData(d).map(([k,t])=>'<dt>'+esc(k)+'</dt><dd>'+esc(t)+'</dd>').join('')+'</dl></section>';
    grupos.forEach(g=>{
      h+='<section class="panel rdg"><div class="ph"><h3>'+esc(g)+'</h3></div><div class="tscroll"><table class="rt"><thead><tr><th>Agente</th><th>Norma do período</th><th>Critério</th></tr></thead><tbody>'+
       AGENTS.filter(a=>a.grupo===g).map(a=>{ const r=regraNaData(a,d); return '<tr><td><a href="#aposentadoria/agentes" data-ag="'+a.id+'">'+esc(a.nome)+'</a></td>'+(r.length?'<td>'+r.map(p=>esc(p[1])+'<small>'+esc(p[0])+'</small>').join('')+'</td><td>'+r.map(p=>esc(p[2])).join('<br>')+'</td>':'<td colspan="2" class="muted">Sem regra própria registrada para esta data; veja a ficha.</td>')+'</tr>'; }).join('')+
       '</tbody></table></div></section>';
    });
    return h+'<p class="fine">Datas-limite conforme as fichas dos agentes. Situações de transição e divergências entre o critério do INSS e o técnico estão detalhadas em cada ficha.</p></div>';
  }
  /* comparação entre duas datas */
  const m1=marcosNaData(d), m2=marcosNaData(d2), chaves=[...new Set([...m1,...m2].map(x=>x[0]))];
  const mv=(m,k)=>(m.find(x=>x[0]===k)||[,'— (ainda não existia)'])[1];
  const celR=r=>r.length?r.map(p=>'<b>'+esc(p[1])+'</b><small>'+esc(p[0])+'</small><span class="crit">'+esc(p[2])+'</span>').join('<hr>'):'<span class="muted">Sem regra própria registrada; veja a ficha.</span>';
  let nMuda=0;
  const linhas=AGENTS.map(a=>{ const r1=regraNaData(a,d), r2=regraNaData(a,d2); const muda=JSON.stringify(r1)!==JSON.stringify(r2); if(muda) nMuda++; return {a,r1,r2,muda}; });
  const so=S.rdSo!==false;
  h+='<section class="panel"><div class="ph"><h3>Marcos gerais</h3><p class="muted small">O selo "mudou" marca o que é diferente entre as duas datas.</p></div><div class="tscroll"><table class="rt rdcmp"><thead><tr><th>Marco</th><th>'+brData(d)+'</th><th>'+brData(d2)+'</th></tr></thead><tbody>'+
     chaves.map(k=>{ const a1=mv(m1,k), a2=mv(m2,k); return '<tr class="'+(a1!==a2?'muda':'')+'"><td><b>'+esc(k)+'</b>'+(a1!==a2?'<span class="mudou">mudou</span>':'')+'</td><td>'+esc(a1)+'</td><td>'+esc(a2)+'</td></tr>'; }).join('')+'</tbody></table></div></section>';
  h+='<section class="panel"><div class="ph"><h3>Agentes: '+nMuda+' de '+AGENTS.length+' com regra diferente</h3><label class="cb" for="rd-so"><input id="rd-so" type="checkbox" data-rdso="1"'+(so?' checked':'')+'><span>Mostrar só os agentes cuja regra muda</span></label></div><div class="tscroll"><table class="rt rdcmp"><thead><tr><th>Agente</th><th>'+brData(d)+'</th><th>'+brData(d2)+'</th></tr></thead><tbody>'+
     linhas.filter(x=>!so||x.muda).map(x=>'<tr class="'+(x.muda?'muda':'')+'"><td><a href="#aposentadoria/agentes" data-ag="'+x.a.id+'">'+esc(x.a.nome)+'</a>'+(x.muda?'<span class="mudou">mudou</span>':'')+'</td><td>'+celR(x.r1)+'</td><td>'+celR(x.r2)+'</td></tr>').join('')+
     (so&&!nMuda?'<tr><td colspan="3" class="muted">Nenhum agente muda de regra entre essas datas.</td></tr>':'')+'</tbody></table></div></section>';
  return h+'<p class="fine">Comparação das regras registradas nas fichas. "Mudou" indica norma, período ou critério diferente; veja a ficha para os detalhes de transição.</p></div>';
}
/* a data pode ser digitada: atualiza só o corpo da tela (o campo não é recriado, então a digitação não salta de segmento) */
function rdAtualizar(){ const box=document.getElementById('rdres'); if(!box){ render(); return; } const tmp=document.createElement('div'); tmp.innerHTML=renderRegraData(); const novo=tmp.querySelector('#rdres'), h2=tmp.querySelector('.intro h2'); box.replaceWith(novo); const h=document.querySelector('main .intro h2'); if(h&&h2) h.textContent=h2.textContent; marcarSiglas(); }
const dataValida = v => /^\d{4}-\d\d-\d\d$/.test(v||'') && v>='1900-01-01' && v<='2100-12-31';
document.addEventListener('change', ev=>{ const t=ev.target; if(t.dataset.rd&&dataValida(t.value)){ S.dt=t.value; rdAtualizar(); } });
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-rdset]'); if(b){ S.dt=b.dataset.rdset; const el=document.getElementById('rd-data'); if(el) el.value=S.dt; rdAtualizar(); } });
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-rdset2],[data-rdcmp]'); if(!b) return;
  if(b.dataset.rdset2){ S.dt2=b.dataset.rdset2; const el=document.getElementById('rd-data2'); if(el) el.value=S.dt2; rdAtualizar(); return; }
  else if(b.dataset.rdcmp==='1'){ const d=S.dt||new Date().toISOString().slice(0,10); S.dt2=d<'2003-11-19'?new Date().toISOString().slice(0,10):'1996-12-31'; }
  else S.dt2='';
  render(); const el=document.getElementById(S.dt2?'rd-data2':'rd-data'); if(el) el.focus(); });
document.addEventListener('change', ev=>{ const t=ev.target; if(t.dataset.rd2&&dataValida(t.value)){ S.dt2=t.value; rdAtualizar(); } if(t.dataset.rdso){ S.rdSo=t.checked; render(); const el=document.getElementById('rd-so'); if(el) el.focus(); } });

/* ---------- Novidades da base ---------- */
const NOV_OK = typeof NOVIDADES!=='undefined' ? NOVIDADES.slice().sort((x,y)=>y.data.localeCompare(x.data)) : [];
const AREA_ROT={prev:'Previdenciário', trab:'Trabalhista', ambos:'Previdenciário e trabalhista'};
/* novidades desde a última visita: a data da última novidade vista fica no navegador */
const STORE_VISTO='caracterizador:novidades-vistas';
let NOV_VISTO=null; try{ NOV_VISTO=localStorage.getItem(STORE_VISTO); }catch(e){}
if(NOV_VISTO===null&&NOV_OK.length){ NOV_VISTO=NOV_OK[0].data; try{ localStorage.setItem(STORE_VISTO,NOV_VISTO); }catch(e){} } /* primeiro acesso: nada aparece como novo */
const novaDesdeVisita = n => NOV_VISTO!==null && n.data > NOV_VISTO;
const NOV_NOVAS = () => NOV_OK.filter(novaDesdeVisita);
function marcarNovidadesVistas(){ if(!NOV_OK.length) return; NOV_VISTO=NOV_OK[0].data; try{ localStorage.setItem(STORE_VISTO,NOV_VISTO); }catch(e){} faixaNovidades(); if(S.tab==='inicio') render(); }
function faixaNovidades(){
  const el=document.getElementById('novfaixa'); if(!el) return; const n=NOV_NOVAS().length;
  if(!n){ el.hidden=true; el.innerHTML=''; return; }
  el.hidden=false; el.innerHTML='<div class="novfaixa"><span><b>'+n+(n>1?' novidades':' novidade')+' na base</b> desde a sua última visita (última atualização vista: '+brData(NOV_VISTO)+').</span><span class="btns"><button class="ghost sm" data-novver="1">Ver novidades</button><button class="ghost sm" data-novok="1">Marcar como vistas</button></span></div>';
}
document.addEventListener('click', ev=>{
  if(ev.target.closest('[data-novok]')){ marcarNovidadesVistas(); avisar('Novidades marcadas como vistas.'); return; }
  if(ev.target.closest('[data-novver]')){ if(S.tab!=='inicio') location.hash='inicio'; setTimeout(()=>{ const s=document.querySelector('.novs'); if(s){ const d=s.querySelector('details'); if(d) d.open=true; s.scrollIntoView({block:'start'}); } },80); }
});
function novItem(n){ const nova=novaDesdeVisita(n); return '<li class="nov'+(nova?' nova':'')+'">'+(nova?'<span class="chip st-E">Novo</span>':'')+'<span class="small">'+esc(AREA_ROT[n.area]||'')+(n.evento&&n.evento!=='—'?' · fato em '+esc(n.evento):'')+'</span><b>'+esc(n.titulo)+'</b><span>'+esc(n.resumo)+'</span>'+(n.ir?'<button class="linkbtn small" data-go="'+esc(n.ir)+'">Consultar →</button>':'')+'</li>'; }
function novidadesHtml(){
  if(!NOV_OK.length) return '';
  const ult=NOV_OK[0].data, ini=NOV_OK.slice(0,4), resto=NOV_OK.slice(4);
  const nn=NOV_NOVAS().length;
  return '<section class="isec panel novs" id="novidades"><div class="ihead"><h2 class="ih">Novidades na base</h2><p class="ilead">Atualizado em '+brData(ult)+'. Normas e decisões que entraram no app, com o caminho para consultar.'+(nn?' <b>'+(nn===1?'1 nova':nn+' novas')+' desde a sua última visita.</b> <button class="linkbtn" data-novok="1">Marcar como vistas</button>':'')+'</p></div><ul class="novl">'+ini.map(novItem).join('')+'</ul>'+(resto.length?'<details><summary>Ver mais '+plural(resto.length,'novidade','novidades')+'</summary><ul class="novl">'+resto.map(novItem).join('')+'</ul></details>':'')+'</section>';
}

/* ---------- favoritos e anotações pessoais (ficam só no navegador) ---------- */
/* ---------- Consultados recentemente (só neste navegador) ---------- */
const STORE_REC='caracterizador:recentes', REC_MAX=10;
let REC=[]; try{ REC=JSON.parse(localStorage.getItem(STORE_REC)||'[]'); if(!Array.isArray(REC)) REC=[]; }catch(e){ REC=[]; }
function chaveAtual(){
  if(S.tab==='aposentadoria'&&S.ap==='agentes') return 'ag:'+S.ag;
  if(S.tab==='insalubridade') return 'a15:'+S.a15;
  if(S.tab==='periculosidade') return 'a16:'+S.a16;
  if(S.tab==='funcao'&&S.fsel!=null&&FUNCOES[S.fsel]) return 'funcao:'+S.fsel;
  if((S.tab==='teses'||(S.tab==='biblioteca'&&S.libv==='textos'))&&S.alvo) return S.alvo;
  return '';
}
function registrarVisto(){
  const key=chaveAtual(); if(!key) return;
  const b=[...document.querySelectorAll('#main [data-fav]')].find(x=>x.dataset.fav===key); if(!b) return;
  if(REC[0]&&REC[0].key===key) return;
  REC=[{key, titulo:b.dataset.favt}].concat(REC.filter(r=>r.key!==key)).slice(0,REC_MAX);
  try{ localStorage.setItem(STORE_REC, JSON.stringify(REC)); }catch(e){}
}
function recentesInicio(){
  if(!REC.length) return '';
  return '<section class="isec panel recs"><div class="ihead"><h2 class="ih">Consultados recentemente</h2><p class="ilead">As últimas fichas, anexos, teses e textos que você abriu neste navegador. <button class="linkbtn" data-reclimpar="1">Limpar</button></p></div><ul class="recl">'+
   REC.map(r=>'<li><button class="linkbtn" data-go="'+esc(r.key)+'"><span class="chip st-I">'+FAV_TIPO(r.key)+'</span> '+esc(String(r.titulo).replace(/^Função: /,'').replace(/ — ficha do agente$/,'').replace(/^NR-1[56], /,''))+'</button></li>').join('')+'</ul></section>';
}
document.addEventListener('click', ev=>{ if(ev.target.closest('[data-reclimpar]')){ REC=[]; try{ localStorage.removeItem(STORE_REC); }catch(e){} render(); } });

const STORE_FAV='caracterizador:favoritos';
/* favoritos: só chaves de destino conhecidas e textos simples (um arquivo importado não pode trocar o protótipo nem travar o Início) */
function favLimpo(o){ const r={}; if(!o||typeof o!=='object') return r; for(const [k,v] of Object.entries(o)){ if(!/^(ag|tese|a15|a16|funcao|txt|hist):[\w./:-]{1,80}$/.test(k)||!v||typeof v!=='object') continue; r[k]={titulo:txtOk(v.titulo,300)||k, nota:txtOk(v.nota,2000), data:txtOk(v.data,40)}; } return r; }
let FAV={}; try{ FAV=favLimpo(JSON.parse(localStorage.getItem(STORE_FAV)||'{}')); }catch(e){ FAV={}; }
function salvarFav(){ try{ localStorage.setItem(STORE_FAV, JSON.stringify(FAV)); }catch(e){ avisar('Não foi possível salvar os favoritos no navegador.'); } }
function favBtn(key, titulo){ const on=!!FAV[key]; return '<button class="ghost sm fav'+(on?' on':'')+'" data-fav="'+esc(key)+'" data-favt="'+esc(titulo)+'" aria-pressed="'+on+'" title="'+(on?'Remover dos favoritos':'Guardar nos favoritos')+'">'+(on?'★ Favorito':'☆ Favoritar')+'</button>'; }
function favLista(){ return Object.entries(FAV).map(([k,v])=>Object.assign({key:k},v)).sort((x,y)=>String(y.data||'').localeCompare(String(x.data||''))); }
const FAV_TIPO = k => ({ag:'Agente', tese:'Tese', a15:'NR-15', a16:'NR-16', funcao:'Função', txt:'Texto legal'}[k.split(':')[0]]||'Item');
function favoritosInicio(){
  const l=favLista(); if(!l.length) return '';
  return '<section class="isec panel favs"><div class="ihead"><h2 class="ih">Meus favoritos</h2><p class="ilead">Atalhos para o que você mais consulta. As anotações ficam só neste navegador; edite-as em <a href="#perfil">Perfil e dados</a>.</p></div><ul class="favl">'+
   l.slice(0,8).map(f=>'<li><span class="chip st-I">'+FAV_TIPO(f.key)+'</span><button class="linkbtn" data-go="'+esc(f.key)+'">'+esc(f.titulo)+'</button>'+(f.nota?'<span class="small">'+esc(f.nota.length>140?f.nota.slice(0,140)+'…':f.nota)+'</span>':'')+'</li>').join('')+'</ul>'+(l.length>8?'<p class="fine">e mais '+(l.length-8)+' em Perfil e dados.</p>':'')+'</section>';
}
function favoritosPerfil(){
  const l=favLista();
  if(!l.length) return '<p class="small">Nenhum favorito ainda. Use o botão Favoritar (☆) nas fichas de agentes, nas teses e nos anexos da NR-15 e da NR-16.</p>';
  return '<ul class="favl edit">'+l.map(f=>'<li><div class="favh"><span class="chip st-I">'+FAV_TIPO(f.key)+'</span><button class="linkbtn" data-go="'+esc(f.key)+'">'+esc(f.titulo)+'</button><button class="ghost sm" data-favdel="'+esc(f.key)+'">Remover</button></div><label class="f" for="fn-'+esc(f.key.replace(':','-'))+'"><span>Minha anotação</span><textarea id="fn-'+esc(f.key.replace(':','-'))+'" rows="2" data-favnota="'+esc(f.key)+'" placeholder="Ex.: usar no quesito 3; conferir embargos">'+esc(f.nota||'')+'</textarea></label></li>').join('')+'</ul>';
}
function atualizarBotoesFav(key){ document.querySelectorAll('[data-fav]').forEach(b=>{ if(b.dataset.fav===key){ const tmp=document.createElement('div'); tmp.innerHTML=favBtn(key,b.dataset.favt); b.replaceWith(tmp.firstChild); } }); }
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-fav],[data-favdel]'); if(!b) return;
  if(b.dataset.favdel){ delete FAV[b.dataset.favdel]; salvarFav(); render(); avisar('Removido dos favoritos.'); return; }
  const k=b.dataset.fav;
  if(FAV[k]){ delete FAV[k]; avisar('Removido dos favoritos.'); } else { FAV[k]={titulo:b.dataset.favt, nota:'', data:agora()}; avisar('Guardado nos favoritos. Anotações em Perfil e dados.'); }
  salvarFav(); atualizarBotoesFav(k);
});
document.addEventListener('input', ev=>{ const t=ev.target; if(t.dataset.favnota&&FAV[t.dataset.favnota]){ FAV[t.dataset.favnota].nota=t.value; salvarFav(); } });

/* ---------- ajuda: "Como usar esta tela" e tutorial de primeiro acesso ---------- */
const TUTORIAL_VERSAO='2026-11';
function ajudaChave(){ return S.tab==='aposentadoria' ? 'aposentadoria/'+(S.ap||'agentes') : S.tab; }
function ajudaHtml(){
  if(typeof AJUDA_TELA==='undefined') return '';
  const l=AJUDA_TELA[ajudaChave()]; if(!l) return '';
  return '<details class="ajuda"><summary>Como usar esta tela</summary><ul>'+l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><button class="linkbtn small" data-tour="0">Ver o tutorial de boas-vindas</button></details>';
}
document.addEventListener('click', ev=>{ const b=ev.target.closest&&ev.target.closest('[data-tutgo]'); if(!b) return; const h=b.dataset.tutgo; fecharTutorial(); location.hash=h; });
function abrirTutorial(i){
  if(typeof TUTORIAL==='undefined') return;
  let d=document.getElementById('tutorial');
  if(!d){ abrirTutorial._volta=document.activeElement; ['header.band','#main','footer','#alertas','#novfaixa','#termos'].forEach(q=>{ const e=document.querySelector(q); if(e) e.inert=true; }); d=document.createElement('div'); d.id='tutorial'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-label','Tutorial de boas-vindas'); document.body.appendChild(d); }
  const p=TUTORIAL[i], ult=i===TUTORIAL.length-1;
  d.innerHTML='<div class="tut"><p class="eyebrow">Boas-vindas · passo '+(i+1)+' de '+TUTORIAL.length+'</p><h2>'+esc(p.t)+'</h2><p>'+esc(p.d)+'</p>'+(p.ir?'<p><button class="linkbtn" data-tutgo="'+p.ir[0]+'">'+esc(p.ir[1])+' →</button></p>':'')+'<div class="tutdots">'+TUTORIAL.map((_,k)=>'<span class="'+(k===i?'on':'')+'"></span>').join('')+'</div><div class="btns"><button class="ghost" data-tutfim="1">Pular</button>'+(i>0?'<button class="ghost" data-tutir="'+(i-1)+'">Anterior</button>':'')+'<button data-tut'+(ult?'fim':'ir')+'="'+(ult?'1':i+1)+'">'+(ult?'Começar a usar':'Próximo')+'</button></div></div>';
  const bt=d.querySelector('[data-tutir="'+(i+1)+'"],[data-tutfim]:last-child'); if(bt) bt.focus();
}
function fecharTutorial(){ const d=document.getElementById('tutorial'); if(d) d.remove(); ['header.band','#main','footer','#alertas','#novfaixa','#termos'].forEach(q=>{ const e=document.querySelector(q); if(e) e.inert=false; }); const v=abrirTutorial._volta; if(v&&v.isConnected&&v!==document.body) v.focus(); else { const g=document.getElementById('gq'); if(g&&matchMedia('(hover:hover)').matches) g.focus(); } PERFIL.tour=TUTORIAL_VERSAO; salvarPerfil(); }
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-tour],[data-tutir],[data-tutfim]'); if(!b) return;
  if(b.dataset.tour!==undefined) abrirTutorial(0);
  else if(b.dataset.tutir!==undefined) abrirTutorial(+b.dataset.tutir);
  else fecharTutorial();
});
document.addEventListener('keydown', ev=>{ if(ev.key==='Escape'&&document.getElementById('tutorial')) fecharTutorial(); });
function talvezTutorial(){ if(PERFIL.aceite&&PERFIL.tour!==TUTORIAL_VERSAO) abrirTutorial(0); }

/* ---------- Comparar agentes lado a lado ---------- */
const CMP_PADRAO=['ruido','calor',''];
const ERAS=['até 05/03/1997','06/03/1997–18/11/2003','19/11/2003–13/11/2019','após 13/11/2019'];
function renderComparar(){
  const sel=(S.cmpAg||CMP_PADRAO).slice(0,3); while(sel.length<3) sel.push('');
  const ags=sel.map(id=>AGENTS.find(a=>a.id===id)).filter(Boolean);
  const opts=v=>'<option value="">— Nenhum —</option>'+[...new Set(AGENTS.map(a=>a.grupo))].map(g=>'<optgroup label="'+esc(g)+'">'+AGENTS.filter(a=>a.grupo===g).map(a=>'<option value="'+a.id+'"'+(a.id===v?' selected':'')+'>'+esc(a.nome)+'</option>').join('')+'</optgroup>').join('');
  let h='<section class="intro"><div><p class="eyebrow">Consulta comparada</p><h2>Comparar agentes</h2><p class="muted">Escolha até três agentes para ver, lado a lado, códigos, tempo, regra de cada período, critério do INSS, nota do especialista, teses e o anexo correspondente da NR-15. Útil quando a mesma função tem mais de um agente.</p></div></section>'+
   '<div class="libbar cmpsel">'+sel.map((v,i)=>'<label class="f" for="cmp-'+i+'"><span>Agente '+(i+1)+'</span><select id="cmp-'+i+'" data-cmpag="'+i+'">'+opts(v)+'</select></label>').join('')+'</div>';
  if(ags.length<2) return h+'<p class="empty">Escolha pelo menos dois agentes.</p>';
  const lista=l=>'<ul>'+l.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>';
  const linhas=[
   ['Grupo e tempo', a=>esc(a.grupo)+' · <b>'+a.tempo+' anos</b>'+(a.t20?' <small>(20 anos até 05/03/1997 em algumas atividades)</small>':'')],
   ['Códigos', a=>[a.c53.length?'53.831: '+a.c53.join(', '):'', a.c83.length?'83.080: '+a.c83.join(', '):'', a.cIV?'Anexo IV: '+a.cIV:'Fora do Anexo IV'].filter(Boolean).map(esc).join('<br>')],
   ['Tipo de avaliação por época', a=>'<ul class="eras">'+ERAS.map((e,k)=>'<li><small>'+e+'</small> <b class="mxc mx-'+MX[a.mx[k]][1]+'">'+(a.mx[k]==='X'&&MXX[a.id]?esc(MXX[a.id].rot):MX[a.mx[k]][0])+'</b></li>').join('')+'</ul>'],
   ['Regra por período', a=>'<ul>'+a.periodos.map(p=>'<li><small>'+esc(p[0])+'</small> '+esc(p[2])+'</li>').join('')+'</ul>'],
   ['Critério do INSS (IN 128/2022)', a=>lista(a.inss)],
   ['Nota do especialista', a=>lista(a.perito)],
   ['Teses aplicáveis', a=>{ const j=(a.juris||[]).map(x=>x.slice(2)).filter(k=>TESES[k]); return j.length?'<ul>'+j.map(k=>'<li><button class="linkbtn" data-go="tese:'+k+'">'+esc(TESES[k].trib+', '+TESES[k].num)+'</button> — '+esc(TESES[k].titulo)+(TESES[k].sit!=='firmada'?' <span class="sit sit-'+TESES[k].sit+'">'+esc(sitRot(TESES[k]))+'</span>':'')+'</li>').join('')+'</ul>':'<span class="muted">—</span>'; }],
   ['NR-15 (insalubridade)', a=>{ const m=String(a.nr15||'').match(/Anexos? (\d+[A-Z-]*)/); return esc(a.nr15||'—')+(m?' <button class="linkbtn" data-go="a15:'+m[1]+'">abrir</button>':''); }],
   ['Ficha completa', a=>'<button class="ghost sm" data-ag="'+a.id+'">Abrir ficha</button> '+favBtn('ag:'+a.id,a.nome+' — ficha do agente')]
  ];
  h+='<div class="tscroll"><table class="rt cmpag"><thead><tr><th><span class="sr">Item</span></th>'+ags.map(a=>'<th>'+esc(a.nome)+'</th>').join('')+'</tr></thead><tbody>'+
   linhas.map(([rot,f])=>'<tr><th scope="row">'+rot+'</th>'+ags.map(a=>'<td>'+f(a)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  return h+'<p class="fine">Comparação de normas e critérios, para consulta. Cada agente segue sua própria regra; a presença de mais de um agente não soma tempos nem muda o critério de cada um.</p>';
}
document.addEventListener('change', ev=>{ const t=ev.target; if(t.dataset.cmpag!==undefined){ const s=(S.cmpAg||CMP_PADRAO).slice(0,3); while(s.length<3) s.push(''); s[+t.dataset.cmpag]=t.value; S.cmpAg=s; const id=t.id; render(); const el=document.getElementById(id); if(el) el.focus(); } });

/* ---------- Consulta por função ou atividade ---------- */
function renderFuncao(){
  const L=typeof FUNCOES!=='undefined'?FUNCOES:[]; const q=normTxt(S.fq||'');
  const vis=L.map((x,i)=>[x,i]).filter(([x])=>!q||normTxt(x.f+' '+(x.sin||[]).join(' ')+' '+x.obs).includes(q));
  const sel=Number.isInteger(S.fsel)&&L[S.fsel]?S.fsel:null;
  let h='<section class="intro"><div><p class="eyebrow">Consulta por função ou atividade</p><h2>Por função</h2><p class="muted">Escolha uma função para ver os agentes, os anexos da NR-15 e da NR-16 e as teses que costumam ser investigados nela.</p></div></section>'+
   '<div class="consulta-aviso" role="note"><b>Pontos a investigar, não enquadramento.</b> A mesma função pode ter exposições muito diferentes conforme a empresa, o processo e o período. O enquadramento depende da avaliação do posto de trabalho e da prova de cada caso.</div>'+
   '<div class="libbar"><label class="f grow" for="fq"><span>Pesquisar função ou atividade</span><input id="fq" type="search" data-fq="1" value="'+esc(S.fq||'')+'" placeholder="Ex.: soldador, motoboy, enfermagem, frigorífico, gari"></label></div>';
  h+='<div class="fgrid"><nav class="flist panel" aria-label="Funções">'+(vis.length?vis.map(([x,i])=>'<button class="fitem'+(i===sel?' on':'')+'" data-fsel="'+i+'" aria-current="'+(i===sel)+'">'+esc(x.f)+'</button>').join(''):'<p class="muted small">Nenhuma função encontrada. Tente um sinônimo ou use a pesquisa geral do topo.</p>')+'</nav>';
  if(sel===null) h+='<section class="panel"><p class="muted">Escolha uma função na lista.</p><p class="fine">'+L.length+' funções cadastradas. A lista é ampliada a cada atualização.</p></section>';
  else {
    const x=L[sel];
    const chips=(arr,fn,vazio)=>arr.length?'<div class="fchips">'+arr.map(fn).join('')+'</div>':'<p class="muted small">'+(vazio||'Nada específico cadastrado para esta função.')+'</p>';
    const ag=x.ag.map(id=>AGENTS.find(a=>a.id===id)).filter(Boolean);
    const n15=x.nr15.map(n=>NR15.find(z=>String(z.n)===String(n))).filter(Boolean).sort((p,q)=>parseFloat(p.n)-parseFloat(q.n)||String(p.n).localeCompare(String(q.n)));
    const n16=x.nr16.map(id=>NR16.find(z=>z.id===id)).filter(Boolean);
    const ts=x.teses.filter(k=>TESES[k]);
    h+='<section class="panel ffun" id="ffun"><div class="ph"><div class="fhead"><p class="eyebrow">Função</p>'+favBtn('funcao:'+sel,'Função: '+x.f)+linkBtn('funcao:'+sel)+'</div><h3>'+esc(x.f)+'</h3>'+(x.sin&&x.sin.length?'<p class="small muted">Também: '+x.sin.map(esc).join(', ')+'</p>':'')+'</div>'+
     '<p>'+esc(x.obs)+'</p>'+
     '<h4>Aposentadoria especial — agentes a investigar</h4>'+chips(ag,a=>'<button class="ghost sm" data-ag="'+a.id+'">'+esc(a.nome)+'</button>')+
     '<h4>Insalubridade — anexos da NR-15</h4>'+chips(n15,z=>'<button class="ghost sm" data-go="a15:'+z.n+'">Anexo '+z.n+' · '+esc(z.t)+'</button>')+
     '<h4>Periculosidade — anexos da NR-16</h4>'+chips(n16,z=>'<button class="ghost sm" data-go="a16:'+z.id+'">'+esc(z.n)+' · '+esc(z.t)+'</button>','Nenhum anexo da NR-16 costuma se aplicar a esta função.')+
     '<h4>Teses relacionadas</h4>'+(ts.length?'<ul class="sm-list">'+ts.map(k=>'<li><button class="linkbtn" data-go="tese:'+k+'"><b>'+esc(TESES[k].trib+', '+TESES[k].num)+'</b></button> — '+esc(TESES[k].titulo)+(TESES[k].sit!=='firmada'?' <span class="sit sit-'+TESES[k].sit+'">'+esc(sitRot(TESES[k]))+'</span>':'')+'</li>').join('')+'</ul>':'<p class="muted small">Nenhuma tese específica para esta função; veja as teses nas fichas dos agentes acima.</p>')+
     (ag.length>=2?'<p><button class="ghost sm" data-fcmp="'+sel+'">Comparar estes agentes lado a lado</button></p>':'')+
    '</section>';
  }
  return h+'</div>';
}
document.addEventListener('input', ev=>{ const t=ev.target; if(t.dataset.fq){ S.fq=t.value; const pos=t.selectionStart; render(); const el=document.getElementById('fq'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(e){} } } });
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-fsel],[data-fcmp]'); if(!b) return;
  if(b.dataset.fsel!==undefined){ S.fsel=+b.dataset.fsel; render(); if(window.innerWidth<760){ const p=document.getElementById('ffun'); if(p) p.scrollIntoView({block:'start'}); } }
  else { const x=FUNCOES[+b.dataset.fcmp]; S.cmpAg=x.ag.filter(id=>AGENTS.some(a=>a.id===id&&a.id!=='categoria')).slice(0,3); location.hash='aposentadoria/comparar'; }
});

/* ---------- Ver também: ligações entre agente, anexos e funções ---------- */
const ROMANO={I:1,II:2,III:3,IV:4,V:5,VI:6};
function anexosDoAgente(a){
  const txt=String(a.nr15||''), r15=new Set(), r16=new Set();
  txt.replace(/NR-16,\s*Anexo\s+([IVX]+)/g,(m,ro)=>{ if(ROMANO[ro]) r16.add('a'+ROMANO[ro]); return ''; }).replace(/\([^)]*\)/g,'')
     .replace(/Anexos?\s+((?:\d{1,2}(?:-A)?(?:\s*(?:,|e)\s*)?)+)/g,(m,lista)=>{ (lista.match(/\d{1,2}(?:-A)?/g)||[]).forEach(n=>{ if(NR15.some(x=>String(x.n)===n)) r15.add(n); }); return ''; });
  return {r15:[...r15], r16:[...r16]};
}
function verTambemHtml(key){
  const [k,v]=key.split(':'); const grupos=[];
  const fn=lista=>lista.map(i=>['funcao:'+i, FUNCOES[i].f]);
  const idxF=pred=>FUNCOES.map((x,i)=>pred(x)?i:-1).filter(i=>i>=0);
  if(k==='ag'){ const a=AGENTS.find(x=>x.id===v); if(!a) return ''; const an=anexosDoAgente(a);
    grupos.push(['Na NR-15', an.r15.map(n=>{ const x=NR15.find(y=>String(y.n)===n); return ['a15:'+n,'Anexo '+n+' — '+x.t]; })]);
    grupos.push(['Na NR-16', an.r16.map(id=>{ const x=NR16.find(y=>y.id===id); return x?['a16:'+id, x.n+' — '+x.t]:null; }).filter(Boolean)]);
    grupos.push(['Funções em que costuma ser investigado', fn(idxF(x=>(x.ag||[]).includes(v)))]); }
  else if(k==='a15'){ grupos.push(['Agentes da aposentadoria especial que remetem a este anexo', AGENTS.filter(a=>anexosDoAgente(a).r15.includes(String(v))).map(a=>['ag:'+a.id, a.nome])]);
    grupos.push(['Funções em que costuma ser investigado', fn(idxF(x=>(x.nr15||[]).map(String).includes(String(v))))]); }
  else if(k==='a16'){ grupos.push(['Agentes da aposentadoria especial relacionados', AGENTS.filter(a=>anexosDoAgente(a).r16.includes(v)).map(a=>['ag:'+a.id, a.nome])]);
    grupos.push(['Funções em que costuma ser investigado', fn(idxF(x=>(x.nr16||[]).includes(v)))]); }
  const g=grupos.filter(x=>x[1].length); if(!g.length) return '';
  return '<section class="vtb"><h3>Ver também</h3>'+g.map(([tit,l])=>'<div class="vtg"><p class="small muted">'+esc(tit)+'</p><div class="vtl">'+l.map(([go,t])=>'<button class="ghost sm" data-go="'+esc(go)+'">'+esc(t)+'</button>').join('')+'</div></div>').join('')+'<p class="fine">Ligações para orientar a consulta; cada área segue a sua própria norma e a exposição depende do caso.</p></section>';
}
const comVerTambem=(html,key)=>{ const vt=verTambemHtml(key); return vt&&/<\/article>\s*$/.test(html)?html.replace(/<\/article>\s*$/,vt+'</article>'):html+vt; };

/* ---------- Siglas do glossário explicadas no texto ---------- */
/* sigla no texto → termo do GLOSSARIO; só a primeira ocorrência de cada sigla por tela */
const SIGLAS={LTCAT:'LTCAT',PPP:'PPP',PGR:'PGR',LINACH:'LINACH',NHO:'NHO',NEN:'NEN',Lavg:'Lavg',IBUTG:'IBUTG',VCI:'VCI e VMB',VMB:'VCI e VMB',VDVR:'VDVR',EPI:'EPI e EPC',EPC:'EPI e EPC',SEP:'SEP e SEC',IRR:'IRR',PEDILEF:'PEDILEF',GFIP:'Código de ocorrência (GFIP/eSocial)'};
const RE_SIGLA=new RegExp('(^|[^\\wÀ-ÿ])('+Object.keys(SIGLAS).join('|')+')(?![\\wÀ-ÿ])');
function glDef(sigla){ const t=SIGLAS[sigla]; const g=typeof GLOSSARIO!=='undefined'&&GLOSSARIO.find(x=>x[0]===t); return g?{t:g[0],d:g[1]}:null; }
function marcarSiglas(){
  if(typeof GLOSSARIO==='undefined') return;
  const main=document.getElementById('main'); if(!main) return;
  const vistas=new Set(), nodes=[];
  const w=document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {acceptNode:n=>{
    const p=n.parentElement; if(!p||!RE_SIGLA.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
    return p.closest('a,button,input,textarea,select,option,label,h1,h2,h3,h4,summary,svg,th,code,.txart,.lit,.lt,.ajuda,.gl,.pt.lib,.chip,.mono')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT; }});
  while(w.nextNode()) nodes.push(w.currentNode);
  nodes.forEach(n=>{
    let txt=n.nodeValue, frag=null, m, resto=txt;
    const parts=[];
    while((m=RE_SIGLA.exec(resto))){ const sig=m[2], ini=m.index+m[1].length; if(vistas.has(SIGLAS[sig])||!glDef(sig)){ parts.push(resto.slice(0,ini+sig.length)); resto=resto.slice(ini+sig.length); continue; }
      vistas.add(SIGLAS[sig]); parts.push(resto.slice(0,ini)); parts.push({sig}); resto=resto.slice(ini+sig.length); }
    if(!parts.some(x=>typeof x==='object')) return;
    parts.push(resto); frag=document.createDocumentFragment();
    parts.forEach(x=>{ if(typeof x==='string'){ if(x) frag.appendChild(document.createTextNode(x)); } else { const b=document.createElement('button'); b.type='button'; b.className='gl'; b.dataset.gl=x.sig; b.textContent=x.sig; b.title=glDef(x.sig).t+': '+glDef(x.sig).d; b.setAttribute('aria-label',x.sig+' — ver definição'); frag.appendChild(b); } });
    n.parentNode.replaceChild(frag,n);
  });
}
let GL_GATILHO=null;
function fecharGl(volta){ const p=document.getElementById('glpop'); if(p) p.remove(); if(GL_GATILHO){ GL_GATILHO.setAttribute('aria-expanded','false'); if(volta&&GL_GATILHO.isConnected) GL_GATILHO.focus(); GL_GATILHO=null; } }
document.addEventListener('click', ev=>{
  const b=ev.target.closest('.gl'); if(ev.target.closest('#glpop')&&!ev.target.closest('[data-glver]')) return;
  if(ev.target.closest('[data-glver]')){ fecharGl(); S.q=ev.target.closest('[data-glver]').dataset.glver; S.lib='glossario'; S.libv='quadros'; location.hash='biblioteca'; return; }
  fecharGl(); if(!b) return;
  const g=glDef(b.dataset.gl); if(!g) return;
  const pop=document.createElement('div'); pop.id='glpop'; pop.setAttribute('role','dialog'); pop.setAttribute('aria-label','Definição de '+g.t); pop.tabIndex=-1; GL_GATILHO=b; b.setAttribute('aria-expanded','true'); b.setAttribute('aria-controls','glpop');
  pop.innerHTML='<b>'+esc(g.t)+'</b><p>'+esc(g.d)+'</p><button class="linkbtn" data-glver="'+esc(b.dataset.gl)+'">Ver no glossário</button>';
  document.body.appendChild(pop);
  const r=b.getBoundingClientRect(), pw=Math.min(340, window.innerWidth-24);
  pop.style.width=pw+'px'; pop.style.left=Math.max(12, Math.min(window.innerWidth-pw-12, r.left+window.scrollX))+'px'; pop.style.top=(r.bottom+window.scrollY+6)+'px';
  pop.focus({preventScroll:true});
});
document.addEventListener('keydown', ev=>{ if(ev.key==='Escape'&&document.getElementById('glpop')) fecharGl(true); });
document.addEventListener('focusout', ev=>{ const p=document.getElementById('glpop'); if(p&&ev.target.closest&&ev.target.closest('#glpop')&&!(ev.relatedTarget&&p.contains(ev.relatedTarget))) setTimeout(()=>{ const q=document.getElementById('glpop'); if(q&&!q.contains(document.activeElement)) fecharGl(); },0); });
window.addEventListener('hashchange', fecharGl);
/* texto do CNIS colado não sobrevive à troca de tela */
window.addEventListener('hashchange', ()=>{ if(!/aposentadoria\/caso/.test(location.hash)){ S.cnis=null; S.cnisAberto=false; } });

/* ---------- Histórico das NRs (portarias de alteração) ---------- */
function anexoGo(nr,txt){
  return esc(txt).replace(/Anexo (\d{1,2}(?:-A)?|[IVX]+|\(\*\))/g,(m,n)=>{
    let go='';
    if(nr==='nr15'&&NR15.some(x=>String(x.n)===n)) go='a15:'+n;
    if(nr==='nr16'){ const r={I:1,II:2,III:3,IV:4,V:5,VI:6}[n]; if(r&&NR16.some(x=>x.id==='a'+r)) go='a16:a'+r; if(n==='(*)'&&NR16.some(x=>x.id==='ar')) go='a16:ar'; }
    return go?'<button class="linkbtn" data-go="'+go+'">'+m+'</button>':m; });
}
function renderHistorico(){
  const ordem=[['nr15','NR-15 — Atividades e operações insalubres'],['nr16','NR-16 — Atividades e operações perigosas'],['nr01','NR-01 — Disposições gerais e gerenciamento de riscos ocupacionais']];
  let h='<nav class="txdocs" aria-label="Normas">'+ordem.map(([id,t])=>'<a class="txchip" href="#ir/hist:'+id+'">'+t.split(' — ')[0]+'</a>').join('')+'</nav>';
  ordem.forEach(([id,tit])=>{ const d=HISTORICO_NR[id]; if(!d) return;
    h+='<section class="panel" id="hist-'+id+'"><div class="ph"><h3>'+esc(tit)+'</h3><p class="muted small">'+d.hist.length+' portarias no cabeçalho do texto consolidado do MTE, da publicação (1978) à mais recente.</p></div><div class="tscroll"><table class="rt hist"><thead><tr><th>DOU</th><th>Portaria</th><th>O que o texto consolidado anota</th></tr></thead><tbody>'+
      d.hist.map(x=>'<tr><td class="mono">'+esc(x.dou)+(x.obs?' <small>'+esc(x.obs)+'</small>':'')+'</td><td>'+esc(x.port)+'</td><td>'+(x.onde.length?x.onde.map(o=>anexoGo(id,o.charAt(0).toUpperCase()+o.slice(1))).join('<br>'):'<span class="muted">Sem anotação no texto consolidado.</span>')+'</td></tr>').join('')+'</tbody></table></div>'+
      (d.fora.length?'<h4>Citadas no texto, mas fora do cabeçalho</h4><ul class="sm-list">'+d.fora.map(x=>'<li><b>'+esc(x.port)+'</b> — '+x.onde.map(o=>anexoGo(id,o)).join('; ')+'</li>').join('')+'</ul>':'')+
      '</section>'; });
  return h+'<p class="fine">Fonte: cabeçalho "Alterações/Atualizações" e anotações entre parênteses dos textos consolidados do MTE (NR-01 2025-I-3; NR-15 e NR-16 até a Portaria MTE 2.021/2025). "Rep." indica republicação e "Rev." segue o cabeçalho do MTE. A data da Portaria SSST 25/1994 na NR-16 (17/02/83) está assim no cabeçalho oficial. "Sem anotação" significa que o texto consolidado não indica o item alterado: consulte a portaria no DOU.</p>';
}

/* ---------- Campos de entrada: exemplo, faixa plausível e aviso ao digitar ---------- */
/* regra pelo rótulo do campo: [padrão, mínimo, máximo, unidade, exemplo]; a primeira que casar vale */
const REGRAS_CAMPO=[
  [/Ajuste de vestimenta/i,-2,10,'°C','Ex.: 0,5'],
  [/Nível de pico/i,60,160,'dB','Ex.: 120'],
  [/NPS|dB\(A\)|Lavg|\bNEN?\b|\bNE q/i,30,140,'dB(A)','Ex.: 85,3'],
  [/IBUTG|TE \(°C\)/i,0,60,'°C','Ex.: 27,4'],
  [/M \(W\)|Taxa metabólica/i,60,1000,'W','Ex.: 300'],
  [/Jornada semanal/i,1,80,'h','Ex.: 44'],
  [/\(min\)|Tempo da linha/i,1,1440,'min','Ex.: 480 (8 h)'],
  [/aren/i,0,30,'m/s²','Ex.: 0,9'],
  [/VDV/i,0,60,'m/s¹·⁷⁵','Ex.: 17,5'],
  [/R\$/,0,1e7,'R$','Ex.: 1518,00'],
  [/Temperatura do local/i,-60,45,'°C','Ex.: 8'],
  [/Golpes por minuto/i,1,10000,'golpes/min','Ex.: 1500'],
  [/Velocidade do ar/i,0,30,'m/s','Ex.: 0,5'],
  [/Bulbo|Globo/i,-20,120,'°C','Ex.: 31,2'],
  [/Dose/i,0,10000,'%','Ex.: 120'],
  [/NRR/i,0,45,'dB','Ex.: 15'],
  [/kcal\/h/i,80,800,'kcal/h','Ex.: 250'],
  [/% de quartzo/i,0,100,'%','Ex.: 12'],
  [/\(m\)$|Distância/i,0,1e5,'m','Ex.: 15'],
  [/litros|\(kg\)/i,0,1e8,'','Ex.: 250'],
  [/Concentração|LT \(mesma|LT do Quadro|Média das amostras|Maior amostra/i,0,1e6,'','Ex.: 0,5']
];
const rotuloCampo=el=>{ const l=el.labels&&el.labels[0]; const sp=l&&l.querySelector('span'); return ((sp||l)?(sp||l).textContent:'')+' '+(el.getAttribute('aria-label')||''); };
const regraCampo=el=>{ const r=rotuloCampo(el); return REGRAS_CAMPO.find(x=>x[0].test(r)); };
const fmtNum=n=>String(n).replace('.',',');
function avisoCampo(el, txt){
  const id='av-'+el.id; let av=document.getElementById(id);
  if(!txt){ if(av) av.remove(); el.removeAttribute('aria-invalid'); const db=(el.getAttribute('aria-describedby')||'').split(' ').filter(x=>x&&x!==id).join(' '); if(db) el.setAttribute('aria-describedby',db); else el.removeAttribute('aria-describedby'); return; }
  if(!av){ av=document.createElement('small'); av.id=id; av.className='campo-aviso'; av.setAttribute('role','status'); const alvo=el.closest('label.f')||el.parentElement; alvo.appendChild(av); }
  av.textContent=txt; el.setAttribute('aria-invalid','true');
  const db=(el.getAttribute('aria-describedby')||'').split(' ').filter(Boolean); if(!db.includes(id)){ db.push(id); el.setAttribute('aria-describedby',db.join(' ')); }
}
function notaCampo(el, txt){ const id='nt-'+el.id; let n=document.getElementById(id); if(!txt){ if(n) n.remove(); return; } if(!n){ n=document.createElement('small'); n.id=id; n.className='campo-nota'; (el.closest('label.f')||el.parentElement).appendChild(n); } n.textContent=txt; }
function conferirNumero(el){
  if(!el.id) return; const r=regraCampo(el); const v=String(el.value||'').trim();
  if(!v){ avisoCampo(el,''); return; }
  const milhar=!!(r&&/R\$|litros|\(kg\)|Distância|\(m\)$/i.test(rotuloCampo(el))), x=num(v.replace(/^R\$\s*/,''),milhar);
  if(x===null){ avisoCampo(el,'Use só números, com vírgula para decimais'+(r?' ('+r[4].replace('Ex.: ','ex.: ')+')':'')+'.'); return; }
  if(/^\d{1,3}(\.\d{3})+$/.test(v)){ notaCampo(el,'Entendido como '+x.toLocaleString('pt-BR',{maximumFractionDigits:3})+(r&&r[3]?' '+r[3]:'')+(milhar?' (ponto como separador de milhar).':' (ponto como separador decimal).')); }
  else notaCampo(el,'');
  if(r&&(x<r[1]||x>r[2])){ avisoCampo(el,'Valor fora do usual'+(r[3]?' para '+r[3]:'')+' (entre '+fmtNum(r[1])+' e '+fmtNum(r[2]).replace('1000000','1.000.000')+'). Confira a unidade e a digitação.'); return; }
  avisoCampo(el,'');
}
function conferirDatas(el){
  const m=el.id&&el.id.match(/^(.*)-(ini|fim)$/); if(!m) return;
  const ini=document.getElementById(m[1]+'-ini'), fim=document.getElementById(m[1]+'-fim'); if(!ini||!fim) return;
  if(/^0/.test(ini.value)||/^0/.test(fim.value)) return; /* ano ainda sendo digitado (0001, 0019…): espera */
  const hoje=new Date().toISOString().slice(0,10);
  avisoCampo(ini, ini.value&&ini.value<'1960-08-26'?'Antes de 26/08/1960 (Lei 3.807/60) não havia aposentadoria especial; a base não traz regras para esse período.':ini.value&&ini.value>hoje?'Data no futuro: confira o ano.':'');
  avisoCampo(fim, fim.value&&ini.value&&fim.value<ini.value?'O fim ('+brData(fim.value)+') é anterior ao início ('+brData(ini.value)+'). Inverta as datas.':fim.value&&fim.value>hoje?'Data no futuro: a simulação considera o período informado, mas confira o ano.':'');
}
/* navegador em outro idioma mostra a data como mm/dd/aaaa: confirma a leitura em dia/mês/ano */
const LOCAL_BR=(()=>{ try{ return /^pt/i.test(Intl.DateTimeFormat().resolvedOptions().locale||navigator.language||''); }catch(e){ return true; } })();
function notaData(el){ /* o formato do campo de data segue o idioma do navegador (às vezes mês/dia/ano): a data por extenso evita troca de dia e mês */ notaCampo(el, dataValida(el.value)?'Lida como '+new Date(el.value+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'})+'.':''); }
function prepararRegioes(root){ (root||document).querySelectorAll('.scrollx, .tscroll').forEach(el=>{ if(el.scrollWidth>el.clientWidth+2){ if(!el.hasAttribute('tabindex')){ el.tabIndex=0; el.setAttribute('role','region'); const h=el.closest('section,article,.panel')?.querySelector('h2,h3,h4'); el.setAttribute('aria-label',(h?h.textContent.trim()+' — ':'')+'tabela com rolagem horizontal'); } } else if(el.getAttribute('role')==='region'){ el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); } }); }
function prepararCampos(root, emEdicao){
  (root||document).querySelectorAll('input[inputmode="decimal"]').forEach(el=>{
    const r=regraCampo(el); if(r&&!el.placeholder) el.placeholder=r[4];
    /* só troca ponto por vírgula em valor carregado (exemplo, caso salvo), nunca no campo que a pessoa está digitando */
    if(document.activeElement!==el&&el.id!==emEdicao&&/^-?\d+\.\d{1,2}$/.test(el.value)&&!/^\d{1,3}\.\d{3}$/.test(el.value)) el.value=el.value.replace('.',',');
    conferirNumero(el); });
  (root||document).querySelectorAll('input[type="date"]').forEach(el=>{ if(!el.min) el.min='1900-01-01'; if(!el.max) el.max='2100-12-31'; if(/-ini$/.test(el.id)) conferirDatas(el); notaData(el); });
  (root||document).querySelectorAll('[data-li$=".l"]').forEach(liInfo);
}
document.addEventListener('input', ev=>{ const t=ev.target; setTimeout(()=>{ const el=t.id?document.getElementById(t.id):null; if(!el) return; if(el.dataset.li&&/\.l$/.test(el.dataset.li)) liInfo(el); if(el.getAttribute('inputmode')==='decimal') conferirNumero(el); if(el.type==='date') conferirDatas(el); },0); });
document.addEventListener('change', ev=>{ const t=ev.target; setTimeout(()=>{ const el=t.id?document.getElementById(t.id):null; if(el&&el.type==='date'){ conferirDatas(el); notaData(el); } prepararCampos(document.getElementById('main')); },0); });

/* ---------- Textos legais navegáveis ---------- */
function docsTexto(){
  const fonteUrl=id=>((typeof FONTES!=='undefined'&&FONTES.find(x=>x.id===id))||{}).url||'#';
  const D=[];
  D.push({id:'lei8213', tit:'Lei 8.213/1991 — arts. 57 e 58', curto:'Lei 8.213/91', fonte:fonteUrl('lei8213'),
    nota:'Redação vigente, com as alterações das Leis 9.032/95, 9.528/97 e 9.732/98. Para benefícios com requisitos cumpridos após 13/11/2019, veja também a EC 103/2019.',
    itens:[18,19].map(i=>{ const pars=String(LIB.txt_resumo[i]||'').split('\n').filter(Boolean); const n=(pars[0].match(/^Art\. (\d+)/)||[])[1]; return {id:n, rot:'Art. '+n, pars, cit:'Lei 8.213/1991, art. '+n}; })});
  D.push({id:'in128', tit:'IN PRES/INSS 128/2022 — arts. 286 a 302', curto:'IN 128/2022', fonte:fonteUrl('in128'),
    nota:'Texto conferido com o DOU em 21/11/2026. Art. 293 na redação da IN 141/2022; arts. 287, 290, 291 e 292 na redação da IN 170/2024.',
    itens:Object.keys(IN128).sort((x,y)=>x-y).map(n=>({id:n, rot:'Art. '+n, pars:IN128[n], cit:'IN PRES/INSS 128/2022, art. '+n+(n==='293'?' (redação da IN 141/2022)':['287','290','291','292'].includes(n)?' (redação da IN 170/2024)':'')}))});
  const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const NR01_URL=fonteUrl('nr01');
  if(typeof NR01_GRO!=='undefined') D.push({id:'nr01', tit:'NR-01 — item 1.5: gerenciamento de riscos ocupacionais (GRO/PGR)', curto:'NR-01 (GRO)', fonte:NR01_URL,
    nota:'Redação da Portaria MTE 1.419/2024, em vigor desde 26/05/2026 (Portaria MTE 765/2025). O PGR serve à prevenção; a caracterização de insalubridade e periculosidade segue a NR-15 e a NR-16 (item 1.5.2).',
    itens:NR01_GRO.map(([k,t])=>({id:k, rot:'Item '+k, pars:t.split('\n'), cit:'NR-01, item '+k+' (redação da Portaria MTE 1.419/2024)'}))});
  if(typeof NR01_TERMOS!=='undefined') D.push({id:'nr01def', tit:'NR-01 — Anexo I: termos e definições', curto:'NR-01 (definições)', fonte:NR01_URL,
    nota:'Redação vigente. Algumas anotações do texto do MTE ainda indicam "vigência em 26 de maio de 2025", data original da Portaria 1.419/2024, depois adiada pela Portaria 765/2025.',
    itens:NR01_TERMOS.map(([k,t])=>({id:slug(k), rot:k, pars:t.split('\n'), cit:'NR-01, Anexo I — '+k}))});
  if(typeof NR15_CORPO!=='undefined') D.push({id:'nr15', tit:'NR-15 — itens gerais (15.1 a 15.7)', curto:'NR-15', fonte:fonteUrl('nr15'),
    nota:'Texto consolidado do MTE. Os anexos estão na aba Insalubridade.',
    itens:NR15_CORPO.map(([k,t])=>({id:k, rot:'Item '+k, pars:[t], cit:'NR-15, item '+k}))});
  D.push({id:'nr16', tit:'NR-16 — itens gerais', curto:'NR-16', fonte:fonteUrl('nr16'),
    nota:'Texto consolidado do MTE. Os anexos estão na aba Periculosidade.',
    itens:NR16_GERAL.map(([k,t])=>({id:k, rot:'Item '+k, pars:[t], cit:'NR-16, item '+k}))});
  return D;
}
let DOCS_TX=null;
const txId=(d,i)=>'tx-'+d+'-'+String(i).replace(/[^\w]/g,'_');
const txLink=(d,i)=>location.href.split('#')[0]+'#biblioteca/textos/'+d+'/'+i;
function txItem(d,i){ DOCS_TX=DOCS_TX||docsTexto(); const doc=DOCS_TX.find(x=>x.id===d); return doc&&doc.itens.find(x=>x.id===i); }
function renderTextos(){
  DOCS_TX=DOCS_TX||docsTexto();
  const doc=DOCS_TX.find(x=>x.id===S.txd)||DOCS_TX[0];
  const q=(S.txq||'').trim(), nq=normTxt(q);
  const itens=nq?doc.itens.filter(it=>normTxt(it.rot+' '+it.pars.join(' ')).includes(nq)):doc.itens;
  let h='<nav class="txdocs" aria-label="Documentos">'+DOCS_TX.map(x=>'<a class="txchip'+(x.id===doc.id?' on':'')+'" href="#biblioteca/textos/'+x.id+'"'+(x.id===doc.id?' aria-current="page"':'')+'>'+esc(x.curto)+'</a>').join('')+'</nav>';
  h+='<section class="panel txdoc"><div class="ph"><div class="fhead"><h3>'+esc(doc.tit)+'</h3><button class="printbtn" data-print="txtdoc">'+(q?'Imprimir os itens encontrados':'Imprimir este texto')+'</button></div><p class="muted small">'+esc(doc.nota)+' <a href="'+esc(doc.fonte)+'" target="_blank" rel="noopener">Fonte oficial</a></p></div>';
  h+='<label class="f" for="tx-q"><span>Procurar neste texto</span><input id="tx-q" type="search" value="'+esc(q)+'" placeholder="Ex.: permanente, EPI, laudo" data-txq="1"></label>';
  h+='<nav class="txidx" aria-label="Índice">'+doc.itens.map(it=>'<a href="#biblioteca/textos/'+doc.id+'/'+esc(it.id)+'">'+esc(it.rot.replace(/^(Art\.|Item) ?/,''))+'</a>').join('')+'</nav>';
  h+=itens.length?itens.map(it=>'<article class="txart" id="'+txId(doc.id,it.id)+'"><header><b>'+esc(it.rot)+'</b><div class="btns">'+favBtn('txt:'+doc.id+'/'+it.id,it.cit)+'<button class="ghost sm" data-txcite="'+doc.id+'|'+esc(it.id)+'">Copiar citação</button><button class="ghost sm" data-txlink="'+doc.id+'|'+esc(it.id)+'">Copiar link</button></div></header>'+it.pars.map(p=>'<p>'+hl(p,q)+'</p>').join('')+'</article>').join(''):'<p class="empty">Nada encontrado para "'+esc(q)+'" neste texto.</p>';
  h+='<p class="fine">Reprodução para consulta. Antes de citar em peça ou parecer, confira a redação na fonte oficial.</p></section>';
  return h;
}
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-txcite],[data-txlink]'); if(!b) return;
  const [d,i]=(b.dataset.txcite||b.dataset.txlink).split('|'); const it=txItem(d,i); if(!it) return;
  if(b.dataset.txcite) copiar(it.cit+':\n"'+it.pars.join('\n')+'"','Citação copiada.'); else copiar(txLink(d,i),'Link copiado.');
});
document.addEventListener('input', ev=>{ const t=ev.target; if(t.dataset&&t.dataset.txq){ S.txq=t.value; const pos=t.selectionStart; render(); const el=document.getElementById('tx-q'); if(el){ el.focus(); try{ el.setSelectionRange(pos,pos); }catch(e){} } } });

/* ---------- Linha do tempo visual da legislação ---------- */
const TL_INI=1960, TL_FIM=2028, TL_W=1000;
const tlX = iso => { const d=new Date(iso+'T00:00:00'); const ano=d.getFullYear()+(d.getMonth()*30.4+d.getDate())/365; return Math.max(0,Math.min(TL_W,(ano-TL_INI)/(TL_FIM-TL_INI)*TL_W)); };
const TL_ERAS=[['1960-01-01','1997-03-05','Decretos 53.831/64 e 83.080/79','e1'],['1997-03-06','2019-11-13','Anexo IV (Decretos 2.172/97 e 3.048/99)','e2'],['2019-11-14','2028-12-31','Após a EC 103/2019','e3']];
function linhaTempoHtml(d){
  const hoje=new Date().toISOString().slice(0,10);
  const anos=[]; for(let y=1965;y<=2025;y+=5) anos.push(y);
  const marcos=MARCOS.filter(m=>m.d>='1960-01-01');
  let svg='<svg class="tlv" viewBox="-10 0 '+(TL_W+20)+' 118" role="group" aria-label="Linha do tempo da legislação de '+TL_INI+' a hoje">';
  TL_ERAS.forEach(([i,f,rot,c])=>{ const x1=tlX(i), x2=tlX(f>hoje?hoje:f); svg+='<rect class="tl-'+c+'" x="'+x1.toFixed(1)+'" y="10" width="'+(x2-x1).toFixed(1)+'" height="22" rx="3"><title>'+esc(rot)+'</title></rect><text class="tl-era" x="'+(x1+6).toFixed(1)+'" y="25">'+esc(rot)+'</text>'; });
  svg+='<line class="tl-eixo" x1="0" x2="'+TL_W+'" y1="58" y2="58"/>';
  anos.forEach(y=>{ const x=tlX(y+'-01-01'); svg+='<line class="tl-tick" x1="'+x+'" x2="'+x+'" y1="54" y2="62"/><text class="tl-ano" x="'+x+'" y="76">'+y+'</text>'; });
  marcos.forEach((m,k)=>{ const x=tlX(m.d); svg+='<g class="tl-m" tabindex="0" role="button" data-tlset="'+m.d+'" aria-label="'+esc(fmtBR(m.d)+' — '+m.t)+'"><circle cx="'+x.toFixed(1)+'" cy="58" r="6"/><title>'+esc(fmtBR(m.d)+' — '+m.t+': '+m.s)+'</title></g>'; });
  const xd=tlX(d); svg+='<line class="tl-sel" x1="'+xd+'" x2="'+xd+'" y1="4" y2="96"/><text class="tl-seltxt" x="'+Math.min(TL_W-70,Math.max(0,xd-35))+'" y="110">'+brData(d)+'</text>';
  svg+='</svg>';
  const ag=AGENTS.find(a=>a.id===(S.tlag||'ruido'))||AGENTS[0];
  const segs=(ag.periodos||[]).map(p=>{ const [i,f]=faixa(p[0]); return {i:i||'1960-01-01', f:f||hoje, p}; });
  let lane='<svg class="tlv tlag" viewBox="-10 0 '+(TL_W+20)+' '+(22+segs.length*26)+'" role="group" aria-label="Regras de '+esc(ag.nome)+' ao longo do tempo">';
  segs.forEach((s,k)=>{ const x1=tlX(s.i), x2=tlX(s.f), y=6+k*26; lane+='<g class="tl-seg'+(d>=s.i&&d<=s.f?' on':'')+'" tabindex="0" role="button" data-tlset="'+s.i+'"><rect x="'+x1.toFixed(1)+'" y="'+y+'" width="'+Math.max(4,x2-x1).toFixed(1)+'" height="20" rx="3"/><text x="'+(x1+5).toFixed(1)+'" y="'+(y+14)+'">'+esc(String(s.p[0]).slice(0,Math.max(4,Math.floor((x2-x1)/6))))+'</text><title>'+esc(s.p[0]+' — '+s.p[1]+' — '+s.p[2])+'</title></g>'; });
  const xd2=tlX(d); lane+='<line class="tl-sel" x1="'+xd2+'" x2="'+xd2+'" y1="0" y2="'+(10+segs.length*26)+'"/></svg>';
  lane+='</div><ul class="tl-leg">'+segs.map(s2=>'<li class="'+(d>=s2.i&&d<=s2.f?'on':'')+'"><b>'+esc(s2.p[0])+'</b> · '+esc(s2.p[1])+' — '+esc(s2.p[2])+'</li>').join('')+'</ul><div>';
  setTimeout(()=>document.querySelectorAll('.tlpanel .tscroll').forEach(el=>{ const sv=el.querySelector('svg'); if(!sv||sv.clientWidth<=el.clientWidth) return; el.scrollLeft=Math.max(0, sv.clientWidth*((tlX(d)+10)/(TL_W+20)) - el.clientWidth/2); }),0);
  return '<section class="panel tlpanel"><div class="ph"><h3>Linha do tempo da legislação</h3><p class="muted small">Clique num marco para ver a regra daquela data. Passe o mouse ou o dedo para ler o marco.</p></div><div class="tscroll">'+svg+'</div>'+
   '<div class="tlagsel"><label class="f" for="tl-ag"><span>Linha do tempo de um agente</span><select id="tl-ag" data-tlag="1">'+AGENTS.map(a=>'<option value="'+a.id+'"'+(a.id===ag.id?' selected':'')+'>'+esc(a.nome)+'</option>').join('')+'</select></label></div><div class="tscroll">'+lane+'</div></section>';
}
document.addEventListener('click', ev=>{ const g=ev.target.closest('[data-tlset]'); if(g){ S.dt=g.dataset.tlset; render(); } });
document.addEventListener('keydown', ev=>{ if((ev.key==='Enter'||ev.key===' ')&&ev.target.dataset&&ev.target.dataset.tlset){ ev.preventDefault(); S.dt=ev.target.dataset.tlset; render(); } });
document.addEventListener('change', ev=>{ const t=ev.target; if(t.dataset.tlag){ S.tlag=t.value; render(); const el=document.getElementById('tl-ag'); if(el) el.focus(); } });

/* ---------- fontes oficiais e alertas do monitor ---------- */
const brData = d => d ? d.split('-').reverse().join('/') : '—';
const FONTES_OK = typeof FONTES!=='undefined' ? FONTES : [];
const ALERTAS_PEND = (typeof ALERTAS!=='undefined' ? ALERTAS : []).filter(a=>a.status==='pendente');
const fonteNome = id => (FONTES_OK.find(f=>f.id===id)||{}).nome || id;
/* situação da última verificação automática de cada fonte (gravada pelo robô em dados/alertas.js) */
function verifAuto(id){ const m=typeof MONITOR!=='undefined'&&MONITOR.fontes&&MONITOR.fontes[id]; if(!m) return 'diária';
  if(!m.falhas) return '<span class="vauto ok">✓ '+brData(m.ok)+'</span>';
  return '<span class="vauto falha">sem acesso'+(m.ok?' desde '+brData(m.ok):'')+'</span><small>o site do governo recusou o acesso automático; nova tentativa a cada 12 h e conferência na revisão semanal</small>'; }
function fontesHtml(){
  if(!FONTES_OK.length) return '';
  const pend = id => ALERTAS_PEND.filter(a=>a.fonte===id&&a.tipo!=='fonte-inacessivel').length;
  return '<section class="isec panel fontes"><h2 class="ih">Fontes oficiais e conferência</h2><div class="tscroll"><table class="rt"><thead><tr><th>Fonte</th><th>Versão considerada no app</th><th>Revisada por especialista</th><th>Verificação automática</th></tr></thead><tbody>'+
   FONTES_OK.map(f=>'<tr><td>'+(f.url?'<a href="'+esc(f.url)+'" target="_blank" rel="noopener">'+esc(f.nome)+' ↗</a>':esc(f.nome))+'</td><td>'+esc(f.versao)+'</td><td>'+brData(f.conferido)+'</td><td>'+(pend(f.id)?'<span class="chip st-C">'+pend(f.id)+' em revisão</span>':f.monitor?verifAuto(f.id):'revisão semanal')+'</td></tr>').join('')+
   '</tbody></table></div><p class="fine"><b>Verificação automática</b>: duas vezes por dia um monitoramento automático abre as páginas oficiais e avisa quando surge documento novo ou o texto muda'+(typeof MONITOR!=='undefined'&&MONITOR.ultima?' (última execução: '+brData(MONITOR.ultima)+')':'')+'. <b>Revisada por especialista</b>: data em que a versão considerada no app foi conferida com a fonte; só muda quando há alteração que afeta o app. Nenhuma alteração entra no app sem essa revisão.</p></section>';
}
function renderAlertas(){
  const el=document.getElementById('alertas'); if(!el) return;
  if(!ALERTAS_PEND.length){ el.hidden=true; return; }
  el.hidden=false;
  const item=a=>{ const f=FONTES.find(x=>x.id===a.fonte), u=safeUrl(a.url)||safeUrl(f&&f.url||''), t=String(a.titulo||'').replace(/[\u0000-\u001f‪-‮⁦-⁩]/g,' ').slice(0,160); return '<li><span class="small">'+esc(brData(a.data))+' · '+esc(fonteNome(a.fonte))+'</span><br>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(t)+' ↗</a>':esc(t))+(a.nota?'<br><span class="small">'+esc(a.nota)+'</span>':'')+'</li>'; };
  /* fonte fora do ar não é alteração de norma: aviso informativo, sem dizer que os dados estão desatualizados */
  const alt=ALERTAS_PEND.filter(a=>a.tipo!=='fonte-inacessivel'), sem=ALERTAS_PEND.filter(a=>a.tipo==='fonte-inacessivel');
  let h='';
  if(alt.length) h+='<details class="alerta"><summary><b>'+alt.length+(alt.length>1?' alterações':' alteração')+' em fontes oficiais aguardando revisão.</b> Os dados afetados podem estar desatualizados.</summary><ul>'+alt.map(item).join('')+'</ul></details>';
  if(sem.length) h+='<details class="alerta info"><summary><b>Verificação automática interrompida em '+(sem.length>1?sem.length+' fontes':'1 fonte')+'.</b> Nenhuma alteração foi encontrada; o site do governo está recusando o acesso do monitoramento automático.</summary><ul>'+sem.map(item).join('')+'</ul><p class="small">Os dados do app não mudam por isso. Enquanto o acesso automático não volta, essa fonte é conferida na revisão semanal da legislação. O aviso some sozinho quando o site voltar a responder.</p></details>';
  el.innerHTML=h;
}
(function(){ const v=document.getElementById('verhead'); if(v){ v.textContent='Versão de testes '+APP_VERSAO.n+' · '+APP_VERSAO.data.split('-').reverse().join('/')+(APP_VERSAO.hora?' às '+APP_VERSAO.hora:''); v.title='Versão do app em uso neste dispositivo'; } })();
(function(){
  const c=document.getElementById('conferencia'); if(!c||!FONTES_OK.length) return;
  const ds=FONTES_OK.map(f=>f.conferido).filter(Boolean).sort();
  c.textContent= ds[0]===ds[ds.length-1] ? 'Base normativa e jurisprudência conferidas em '+brData(ds[0])+' (detalhes em Início).' : 'Base normativa e jurisprudência conferidas entre '+brData(ds[0])+' e '+brData(ds[ds.length-1])+', conforme a fonte (veja Início).';
})();
renderAlertas();
avisoTermos();
faixaNovidades();
talvezTutorial();

/* ---------- uso sem internet (PWA) ---------- */
let INSTALAR=null;
const PODE_OFFLINE = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
if(PODE_OFFLINE){
  window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').then(r=>{ (r.active?Promise.resolve():new Promise(ok=>{ const w=r.installing||r.waiting; if(!w) return ok(); w.addEventListener('statechange',()=>{ if(w.state==='activated') ok(); }); })).then(()=>{ OFFLINE_PRONTO=true; statusRede(); }); }).catch(()=>{}); });
}
/* Atualização automática: o service worker novo assume sozinho (skipWaiting + claim) e a aba recarrega para usar o código novo.
   Recarrega na hora se a aba estiver em segundo plano ou se ninguém estiver digitando; se houver um campo em uso,
   mostra a faixa e recarrega assim que a aba sair de foco ou depois de 1 minuto sem digitação. Os dados já ficam salvos a cada alteração. */
const ATU_KEY='caracterizador:atualizado';
function emUso(){ const a=document.activeElement; return !!(a&&a.matches&&a.matches('input,textarea,select,[contenteditable]')&&Date.now()-ULTIMA_DIGITACAO<60000); }
let ULTIMA_DIGITACAO=0; document.addEventListener('input', ()=>{ ULTIMA_DIGITACAO=Date.now(); }, true);
function recarregarAtualizado(){ try{ sessionStorage.setItem(ATU_KEY, String(APP_VERSAO.n)); }catch(e){} location.reload(); }
function avisoNovaVersao(){
  if(document.hidden||!emUso()){ recarregarAtualizado(); return; }
  if(document.getElementById('novaversao')) return;
  const d=document.createElement('div'); d.id='novaversao'; d.className='novaversao'; d.setAttribute('role','status');
  d.innerHTML='<div class="wrap"><p><b>Nova versão do Caracterizador Pericial disponível.</b> A página será atualizada assim que você parar de digitar; os casos e o perfil salvos são mantidos.</p><div class="btns"><button data-recarregar="1">Atualizar agora</button></div></div>';
  document.body.appendChild(d);
  const tenta=setInterval(()=>{ if(document.hidden||!emUso()){ clearInterval(tenta); recarregarAtualizado(); } }, 5000);
}
if(PODE_OFFLINE){
  const tinhaControlador=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', ()=>{ if(tinhaControlador) avisoNovaVersao(); });
  const checarVersao=()=>{ navigator.serviceWorker.getRegistration().then(r=>{ if(r) return r.update(); }).catch(()=>{}); };
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') checarVersao(); });
  window.addEventListener('focus', checarVersao);
  setInterval(checarVersao, 15*60*1000);
}
/* depois da recarga automática, avisa que a versão mudou */
(function(){ try{ const v=sessionStorage.getItem(ATU_KEY); if(v){ sessionStorage.removeItem(ATU_KEY); setTimeout(()=>avisar('App atualizado: versão '+APP_VERSAO.n+' de '+APP_VERSAO.data.split('-').reverse().join('/')+(APP_VERSAO.hora?' às '+APP_VERSAO.hora:'')+'.'),600); } }catch(e){} })();
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-recarregar]'); if(b) recarregarAtualizado(); });
let OFFLINE_PRONTO=false;
function statusRede(){ const el=document.getElementById('offline'); if(!el) return; if(!navigator.onLine){ el.hidden=false; el.textContent='Sem conexão: usando a cópia salva no dispositivo.'; } else if(OFFLINE_PRONTO){ el.hidden=false; el.textContent='Disponível sem internet.'; } else el.hidden=true; }
window.addEventListener('online', ()=>{ statusRede(); avisar('Conexão restabelecida.'); });
window.addEventListener('offline', ()=>{ statusRede(); avisar('Sem conexão: o app continua funcionando com a cópia salva.'); });
window.addEventListener('beforeinstallprompt', ev=>{ ev.preventDefault(); INSTALAR=ev; if(S.tab==='perfil') render(); });
window.addEventListener('appinstalled', ()=>{ INSTALAR=null; avisar('Caracterizador Pericial instalado.'); if(S.tab==='perfil') render(); });
function instalarHtml(){
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), standalone=window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches;
  if(standalone) return '<p class="small">O app já está instalado neste dispositivo e abre sem internet.</p>';
  return '<p class="small">Instale o Caracterizador Pericial no celular ou no computador para abrir com um toque e consultar mesmo sem internet (em perícias, audiências e locais sem sinal).</p>'+
   (INSTALAR?'<button data-cs="instalar">Instalar no dispositivo</button>':ios?'<p class="fine">No iPhone ou iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".</p>':'<p class="fine">Se o botão não aparecer, use o menu do navegador: "Instalar app" ou "Adicionar à tela inicial".'+(PODE_OFFLINE?'':' A instalação só funciona na versão publicada do site.')+'</p>');
}
document.addEventListener('click', ev=>{ const b=ev.target.closest('[data-cs="instalar"]'); if(b&&INSTALAR){ INSTALAR.prompt(); INSTALAR.userChoice.finally(()=>{ INSTALAR=null; render(); }); } });

document.getElementById('logo').src=BRAND.logo;
document.getElementById('tabs').innerHTML = TABS.map(([k,t])=>'<a href="#'+k+'">'+t+'</a>').join('');
/* barra de navegação inferior no celular (até 700 px): 4 seções principais e "Mais" */
const BNAV_ICO={inicio:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',aposentadoria:'M8 2h8v4H8zM5 5h3M16 5h3v16H5V5M9 12h6M9 16h4',insalubridade:'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7 15h10',periculosidade:'M12 3l10 18H2zM12 10v5M12 18v.5',mais:'M4 6h16M4 12h16M4 18h16'};
const BNAV_PRI=['inicio','aposentadoria','insalubridade','periculosidade'], BNAV_CURTO={inicio:'Início',aposentadoria:'Aposent.',insalubridade:'Insalub.',periculosidade:'Pericul.'};
const bnIco=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+BNAV_ICO[k]+'"/></svg>';
(function(){ const n=document.createElement('nav'); n.className='bnav'; n.id='bnav'; n.setAttribute('aria-label','Seções (celular)');
  n.innerHTML=BNAV_PRI.map(k=>'<a href="#'+k+'" data-bn="'+k+'" aria-label="'+TABS.find(t=>t[0]===k)[1]+'" title="'+TABS.find(t=>t[0]===k)[1]+'">'+bnIco(k)+'<span aria-hidden="true">'+BNAV_CURTO[k]+'</span></a>').join('')+
   '<button type="button" id="bnmais" aria-expanded="false" aria-controls="bnmenu">'+bnIco('mais')+'<span>Mais</span></button>'+
   '<div id="bnmenu" class="bnmenu" hidden>'+TABS.filter(([k])=>!BNAV_PRI.includes(k)).map(([k,t])=>'<a href="#'+k+'" data-bn="'+k+'">'+t+'</a>').join('')+'</div>';
  document.body.appendChild(n);
  const bt=n.querySelector('#bnmais'), mn=n.querySelector('#bnmenu'), fechar=()=>{ mn.hidden=true; bt.setAttribute('aria-expanded','false'); };
  bt.addEventListener('click',ev=>{ ev.stopPropagation(); const ab=mn.hidden; mn.hidden=!ab; bt.setAttribute('aria-expanded',String(ab)); if(ab){ const f=mn.querySelector('a'); f&&f.focus(); } });
  mn.addEventListener('click',fechar);
  document.addEventListener('click',ev=>{ if(!mn.hidden&&!ev.target.closest('#bnav')) fechar(); });
  document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'&&!mn.hidden){ fechar(); bt.focus(); } });
})();
route();window.__appOk=true; /* js/compat.js mostra aviso se o app não chegou até aqui */
/* campos do painel do CNIS: o texto fica só na memória desta tela (não é gravado no navegador) */
document.addEventListener('input', ev=>{ const t=ev.target; if(!t||!t.dataset) return;
  if(t.dataset.cnis){ S.cnis=S.cnis||{txt:'',lista:null,ag:'ruido'}; S.cnis.txt=t.value; return; }
  if(t.dataset.cnisag&&S.cnis){ S.cnis.ag=t.value; return; }
  if(t.dataset.cnisinc!==undefined&&S.cnis&&S.cnis.lista){ S.cnis.lista[+t.dataset.cnisinc].inc=t.checked; const bt=document.querySelector('[data-cnisadd]'); if(bt) bt.textContent='Adicionar '+plural(S.cnis.lista.filter(v=>v.inc).length,'período','períodos')+' ao caso'; } });

/* Google Fonts só depois do aceite dos termos (LGPD: o Google recebe o IP); antes, as fontes do sistema */
function carregarFontes(){ if(document.getElementById('gfonts')) return; const l=document.createElement('link'); l.id='gfonts'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@87.5,600;87.5,700;87.5,800&family=JetBrains+Mono:wght@400;600&family=Source+Sans+3:ital,wght@0,400;0,600;0,700;1,400&display=swap'; document.head.appendChild(l); }
if(PERFIL&&PERFIL.aceite) carregarFontes();
