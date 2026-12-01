/* ===== Leitura do CNIS (Extrato Previdenciário) a partir do texto colado =====
   Tudo roda no navegador: nada é enviado. O usuário abre o PDF do CNIS, seleciona todo o texto, copia e cola.
   Reconhece, por vínculo: sequência, CNPJ ou CEI do empregador, nome, data de início, data de fim (ou a última
   remuneração, quando o vínculo não tem data de fim) e o indicador IEAN (exposição a agente nocivo informada pela empresa).
   O CNIS não prova atividade especial: os vínculos servem só para pré-preencher os períodos. */
var CNIS_DOC = /(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{2}\.\d{3}\.\d{5}\/\d{2})/;
function cnisIso(d){ const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d||''); return m?m[3]+'-'+m[2]+'-'+m[1]:''; }
function cnisFimMes(mmaaaa){ const m=/^(\d{2})\/(\d{4})$/.exec(mmaaaa||''); if(!m) return ''; const ult=new Date(Date.UTC(+m[2], +m[1], 0)).getUTCDate(); return m[2]+'-'+m[1]+'-'+String(ult).padStart(2,'0'); }
function cnisLer(txt){
  const linhas=String(txt||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
  /* junta cada vínculo: começa numa linha com CNPJ/CEI e vai até a próxima linha com CNPJ/CEI */
  const blocos=[]; let cur=null;
  for(const l of linhas){
    if(CNIS_DOC.test(l)){ if(cur) blocos.push(cur); cur=l; }
    else if(cur && !/^(Seq\.|NIT\b|Código|Relações Previdenciárias|Página|INSS|Extrato|Identificação|Nome:|Data de nascimento|CPF:|Nome da mãe)/i.test(l)) { if(cur.length<600) cur+=' '+l; }
  }
  if(cur) blocos.push(cur);
  const out=[];
  for(const b of blocos){
    const doc=CNIS_DOC.exec(b)[1];
    const depois=b.slice(b.indexOf(doc)+doc.length).trim();
    const datas=depois.match(/\b\d{2}\/\d{2}\/\d{4}\b/g)||[];
    if(!datas.length) continue;
    const iData=depois.indexOf(datas[0]);
    const nome=depois.slice(0,iData).replace(/\s+/g,' ').trim();
    const ini=cnisIso(datas[0]);
    let fim=datas[1]?cnisIso(datas[1]):'', estimado=false;
    if(!fim){ const um=depois.slice(iData+10).match(/\b(\d{2}\/\d{4})\b/); if(um){ fim=cnisFimMes(um[1]); estimado=true; } }
    const seq=(/^(\d{1,3})\s/.exec(b)||[])[1]||'';
    if(!ini) continue;
    out.push({seq, doc, empresa:nome||'(empregador sem nome no extrato)', ini, fim, estimado, iean:/\bIEAN\b/.test(b)});
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = {cnisLer, cnisIso, cnisFimMes};
