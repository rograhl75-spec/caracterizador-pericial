/* Página casos-teste.html: roda CASOS_ENQ e CASOS_FORM com o motor do app e mostra o resultado */
(function(){
  const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const n=v=>typeof v==='number'?(Math.round(v*10)/10).toFixed(1).replace('.',','):'—';
  let r;
  try{ r=casosRodar({avaliar, AGENTS, ibutgDe, urPsicrometro, temperaturaEfetiva}); }
  catch(e){ document.getElementById('resumo').textContent='Não foi possível rodar os casos: '+e.message; document.getElementById('resumo').className='resumo ruim'; return; }
  const ok=x=>'<span class="'+(x.ok?'ok':'falha')+'">'+(x.ok?'✓ ':'✗ ')+'</span>';
  document.querySelector('#t-enq tbody').innerHTML=r.enq.map(c=>'<tr><td>'+esc(c.grupo)+'</td><td>'+esc(c.desc)+'</td><td class="mono">'+esc(c.esperado)+'</td><td class="mono">'+ok(c)+esc(c.obtido)+'</td><td class="small">'+esc(c.por)+'</td></tr>').join('');
  document.querySelector('#t-form tbody').innerHTML=r.form.map(c=>'<tr><td>'+esc(c.grupo)+'</td><td>'+esc(c.desc)+'</td><td class="mono">'+n(c.esperado)+' (± '+String(c.tol).replace('.',',')+')</td><td class="mono">'+ok(c)+n(c.obtido)+'</td><td class="small">'+esc(c.por)+'</td></tr>').join('');
  const tot=r.enq.length+r.form.length, bons=r.enq.filter(x=>x.ok).length+r.form.filter(x=>x.ok).length, el=document.getElementById('resumo');
  el.textContent= bons===tot ? tot+' de '+tot+' casos com o resultado esperado.' : (tot-bons)+' de '+tot+' casos com resultado diferente do esperado: avise o responsável pelo app.';
  if(bons!==tot) el.className='resumo ruim';
})();
