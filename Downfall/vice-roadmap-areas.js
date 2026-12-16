/* Read-only presentation wrappers for Classes, Sectors, and Data Units. */
(()=>{
 'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const banner=(theme,eyebrow,title,summary,illustration)=>'<section class="vra-banner vra-banner-'+theme+'">'+
  '<div class="vra-illustration" aria-hidden="true">'+illustration+'</div>'+
  '<div class="vra-banner-copy"><span>'+esc(eyebrow)+'</span><h2>'+esc(title)+'</h2><p>'+esc(summary)+'</p></div></section>';
 const classOriginal=renderClassCommand;
 renderClassCommand=()=>{
  const active=activeClass(),rank=classRank(active.id);
  const heading=banner('class','OPERATOR LICENSING','Class Command',active.name+' · Equipped rank '+rank,
   '<img src="assets/operators/'+esc(active.id)+'.webp" alt="">');
  return classOriginal().replace('<div class="class-command">','<div class="class-command vra-class">'+heading);
 };
 const sectorOriginal=renderSectorFront;
 renderSectorFront=()=>{
  const html=sectorOriginal();
  const art=sectorAsset('virus-'+activeSectorMap);
  return html.replace('<div class="sector-chapter">','<div class="sector-chapter vra-sector-banner">'+
   '<span class="vra-sector-art" aria-hidden="true"><img src="'+esc(art)+'" alt=""></span>')
   .replace(/(<div class="sector-chapter vra-sector-banner">.*?<div>)(<h2>)/, '$1<span class="vra-kicker">SECTOR CAMPAIGN</span>$2');
 };
 const unitOriginal=renderHeroRoster;
 renderHeroRoster=()=>{
  const html=unitOriginal();
  const heading=banner('unit','FIELD SUPPORT','Data Units','Attach one packet to a squad before it deploys.',
   '<img src="assets/data-units/mira.webp" alt=""><img src="assets/data-units/jin.webp" alt="">');
  return html.replace('<section class="hero-roster packet-roster">','<section class="hero-roster packet-roster vra-data">'+heading)
   .replace('<section class="data-unit-guide" aria-labelledby="data-unit-guide-title">','<details class="data-unit-guide vra-help"><summary>Deployment guide</summary><div aria-labelledby="data-unit-guide-title">')
   .replace('</p></section><section class="packet-group">','</p></div></details><section class="packet-group">')
   .replace('<section class="packet-group"><h3>Attack packets</h3>','<section class="packet-group vra-attack"><header class="vra-packet-head"><span>01 · INFILTRATION</span><h3>Attack packets</h3><p>Combat, protection and victory loot</p></header>')
   .replace('<section class="packet-group"><h3>Mining packets</h3>','<section class="packet-group vra-mining"><header class="vra-packet-head"><span>02 · EXTRACTION</span><h3>Mining packets</h3><p>Mining yield and extraction speed</p></header>');
 };
 const unitDetail=renderHeroes;
 renderHeroes=()=>{
  const html=unitDetail(),hero=heroById(inspectedHero);
  if(!hero||inspectedHeroGear)return html;
  const type=hero.type==='mining'?'mining':'attack';
  return html.replace('<section class="hero-roster">','<section class="hero-roster vra-unit-detail vra-'+type+'">')
   .replace(/(<div class="hero-dossier-banner">.*?<div>)(<small>)/,
    '$1<span class="vra-kicker">'+(type==='mining'?'MINING PACKET':'ATTACK PACKET')+'</span>$2');
 };
})();
