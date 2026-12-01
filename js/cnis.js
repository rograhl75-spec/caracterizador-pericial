/* ===== Leitura do CNIS (Extrato Previdenciário) a partir do texto colado =====
   Tudo roda no navegador: nada é enviado. O usuário abre o PDF do CNIS, seleciona todo o texto, copia e cola.
   Reconhece, por vínculo: sequência, CNPJ ou CEI do empregador, nome, data de início, data de fim (ou a última
   remuneração, quando o vínculo não tem data de fim) e o indicador IEAN (exposição a agente nocivo informada pela empresa).
   O CNIS não prova atividade especial: os vínculos servem só para pré-preencher os períodos. */
var CNIS_DOC = /(\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}|\d{2}\.\d{3}\.\d{5}\/\d{2}|\d{3}\.\d{3}\.\d{3}-\d{2})/;
/* linhas que encerram o bloco de um vínculo (tabelas de remunerações, rodapés, contribuinte individual) */
var CNIS_FIM = /^(Remunera|Compet[eê]ncia|Data de emiss|Contribui|Recolhimento|Legenda|Indicadores:|Valores consolidados|Pagamentos|Per[ií]odos? de|Origem do v[ií]nculo|P[aá]gina\b|Seq\.)/i;
var CNIS_IDENT = /\b(CPF|NIT|Nome|Data de nascimento|Nome da m[ãa]e)\s*:/i;
function cnisIso(d){ const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d||''); if(!m) return ''; const dt=new Date(Date.UTC(+m[3],+m[2]-1,+m[1])); if(dt.getUTCFullYear()!==+m[3]||dt.getUTCMonth()!==+m[2]-1||dt.getUTCDate()!==+m[1]) return ''; return m[3]+'-'+m[2]+'-'+m[1]; }
function cnisFimMes(mmaaaa){ const m=/^(\d{2})\/(\d{4})$/.exec(mmaaaa||''); if(!m||+m[1]<1||+m[1]>12) return ''; const ult=new Date(Date.UTC(+m[2], +m[1], 0)).getUTCDate(); return m[2]+'-'+m[1]+'-'+String(ult).padStart(2,'0'); }
function cnisLer(txt){
  const linhas=String(txt||'').replace(/\r/g,'').split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(Boolean);
  /* cada vínculo começa numa linha com CNPJ, CEI ou CPF do empregador e termina na próxima dessas linhas ou numa linha de fim de bloco */
  const blocos=[]; let cur=null;
  for(const l of linhas){
    if(CNIS_DOC.test(l) && !CNIS_IDENT.test(l)){ if(cur) blocos.push(cur); cur=l; continue; }
    if(CNIS_FIM.test(l) || CNIS_IDENT.test(l)){ if(cur) blocos.push(cur); cur=null; continue; }
    if(cur && cur.length<600) cur+=' '+l;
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
    if(!ini) continue;
    let fim=datas[1]?cnisIso(datas[1]):'', estimado=false, invalida=!!(datas[1]&&!fim);
    if(!datas[1]){ const resto=depois.slice(iData+10).replace(/\b\d{2}\/\d{2}\/\d{4}\b/g,' '); const ms=resto.match(/\b(\d{2}\/\d{4})\b/g); if(ms){ fim=cnisFimMes(ms[ms.length-1]); estimado=!!fim; } }
    if(fim && fim<ini){ fim=''; invalida=true; }
    const seq=(/^(\d{1,3})\s/.exec(b)||[])[1]||'';
    out.push({seq, doc, pf:/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(doc), empresa:nome||'(empregador sem nome no extrato)', ini, fim, estimado, invalida, iean:/\bIEAN\b/.test(b)});
  }
  return out;
}
if (typeof module !== 'undefined') module.exports = {cnisLer, cnisIso, cnisFimMes};
