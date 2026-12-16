(function(g){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const colors=['violet','jade','gold','ice','rose'];
function emblem(name){return (String(name??'').replace(/[\[\]<>]/g,'').trim().match(/[\p{L}\p{N}]+/gu)||['?']).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();}
function portrait(row){
 const src=typeof row.src==='string'&&/^assets\/[a-zA-Z0-9_.\/-]+\.(webp|png|jpg|svg)$/.test(row.src)?row.src:null;
 const seed=Array.from(String(row.name??'')).reduce((sum,c)=>sum+c.codePointAt(0),0);
 return '<span aria-hidden="true" class="vp-portrait vp-'+colors[seed%colors.length]+'">'+(src?'<img src="'+esc(src)+'" alt="">':'<b>'+esc(row.mark||emblem(row.name))+'</b>')+'</span>';
}
function identity(row){return '<span class="vp-ident"><b>'+esc(row.name||'Operator')+'</b>'+(row.detail?'<small>'+esc(row.detail)+'</small>':'')+'</span>';}
function score(row){
 const watch=Number.isInteger(row.occupationTeam)&&row.occupationTeam>=0?' data-occupation-team="'+row.occupationTeam+'"':'';
 return '<strong class="vp-score"'+watch+'>'+esc(row.score??'—')+'</strong>';
}
function perk(row){return row.perk?'<small class="vp-perk">'+esc(row.perk)+'</small>':'';}
function line(row,own){
 return '<div class="vp-row'+(own?' vp-myrow':row.mine?' vp-you':'')+'" role="listitem"><span class="vp-rank">'+esc(row.rank?'#'+row.rank:'—')+'</span>'+portrait(row)+identity(row)+score(row)+perk(row)+(row.footnote?'<small class="vp-footnote">'+esc(row.footnote)+'</small>':'')+'</div>';
}
function render(rows,opts={}){
 const ranked=rows.map((r,i)=>({...r,rank:r.rank??i+1})),top=ranked.filter(r=>r.rank>=1&&r.rank<=3);
 const remainder=opts.rows??ranked.filter(r=>r.rank>3),standings=[...top,...remainder.filter(r=>!(r.rank>=1&&r.rank<=3))],mine=opts.mine??ranked.find(r=>r.mine);
 const label=esc(opts.metric||'Score'),eclipse=opts.variant==='eclipse';
 return '<section class="vp-board" aria-label="'+esc(opts.title||'Rankings')+'">'+(top.length?'<ol class="vp-stage'+(eclipse?' vp-stage-eclipse':'')+'" aria-label="Top three">'+top.map(r=>{
  const tier=['','gold','silver','bronze'][r.rank];
  const ordinal=['','First place','Second place','Third place'][r.rank];
  if(eclipse){
   const name=esc(r.name||'Operator');
   return '<li class="vp-stand vp-'+tier+'" data-place="'+r.rank+'"><div class="vp-award"><span class="vp-aura" aria-hidden="true"></span><img class="vp-sculpture" src="assets/blackglass-eclipse/podium-'+tier+'.webp" alt=""><span class="vp-eclipse-sr">'+ordinal+' · </span>'+portrait(r)+'<b class="vp-award-name" data-name-fit="'+(Array.from(String(r.name||'')).length>12?'long':'standard')+'" title="'+name+'">'+name+'</b></div></li>';
  }
  const engraving=['','M12 3V13M9 3h6M9 13h6','M8 3V13M5 3h6M5 13h6M16 3V13M13 3h6M13 13h6','M5 3V13M2 3h6M2 13h6M12 3V13M9 3h6M9 13h6M19 3V13M16 3h6M16 13h6'][r.rank];
  return '<li class="vp-stand vp-'+tier+'" data-place="'+r.rank+'"><div class="vp-award"><span class="vp-aura" aria-hidden="true"></span><img class="vp-sculpture" src="assets/podium/case-'+tier+'.webp" alt=""><span class="vp-rankmedal" role="img" aria-label="'+ordinal+'"><svg viewBox="0 0 24 16" aria-hidden="true"><path d="'+engraving+'"/></svg></span>'+portrait(r)+'<span class="vp-reflection" aria-hidden="true"></span></div><b class="vp-award-name">'+esc(r.name||'Operator')+'</b></li>';
 }).join('')+'</ol>':'<p class="vp-empty">'+esc(opts.empty||'No scores yet.')+'</p>')+
 (standings.length?'<div class="vp-labels" aria-hidden="true"><span>Rank</span><span>'+esc(opts.subject||'Operator')+'</span><span>'+label+'</span></div><div class="vp-list" role="list" aria-label="Full standings">'+standings.map(r=>line(r,false)).join('')+'</div>':'')+
 (opts.navigation||'')+
 (mine?'<div class="vp-pinned" aria-label="'+esc(opts.ownLabel||'Your standing')+'"><span class="vp-self-label">'+esc(opts.ownLabel||'Your standing')+'</span><div role="list">'+line(mine,true)+'</div></div>':'')+'</section>';
}
const api={render,emblem};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else g.VicePodium=api;
})(globalThis);
