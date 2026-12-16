/* Private preview: Solo Circuit device ladder and Nano containment presentation. */
(()=>{
 'use strict';
 const expansion=[
  ['phase-decoder','Phase Decoder','Phase',36,'power',.20,'#70efff',5,5,'signal','A broken pilot wave reveals the phase offset needed to read the relay.'],
  ['iron-lattice','Iron Lattice','Lattice',42,'guard',.28,'#ffd08a',7,6,'security','The shield controller links reinforced cells in alternating pairs.'],
  ['ore-resonator','Ore Resonator','Resonance',52,'mining',.27,'#a8eda2',9,7,'foundry','Resonance probes identify loaded channels without disturbing the sample.'],
  ['prism-splicer','Prism Splicer','Prism',62,'power',.23,'#ff98f0',12,8,'signal','An optical bypass syndicates timing keys across the crystal guide.'],
  ['null-aegis','Null Aegis','Null',68,'guard',.32,'#b1afff',15,9,'security','A paired null coil isolates the cache when one bus goes offline.'],
  ['gravity-tap','Gravity Tap','Gravity',85,'mining',.31,'#ffae75',18,10,'foundry','The extractor reads pressure in the return channel before opening the reserve.'],
  ['blackglass-core','Blackglass Core','Blackglass',105,'power',.27,'#e7dcff',23,12,'signal','The final relay signatures form a key no single network can reconstruct.']
 ].map(([id,name,kind,cost,stat,bonus,ink,wave,hq,track,clue],i)=>({
  id,name,kind,fragment:kind+' fragments',cost,stat,bonus,ink,wave,hq,track,clue,artIndex:i,
  label:'+'+Math.round(bonus*100)+'% '+({power:'attack',guard:'defense',mining:'mining speed'}[stat])
 }));
 championshipHardware.push(...expansion);
 const tracks={
  signal:{name:'Signal intelligence',tag:'Waveguide',cover:'signal-8'},
  security:{name:'Defense systems',tag:'Shield matrix',cover:'security-8'},
  foundry:{name:'Industrial networks',tag:'Extraction lattice',cover:'foundry-8'}
 };
 const newNetworks=[
  ['Ghostline Relay','signal',1.08,.68],['Parity Bastion','security',1.18,.90],
  ['Deepwell Fabricator','foundry',1.26,.83],['Prism Switchyard','signal',1.32,1.03],
  ['Null Array','security',1.44,1.14],['Gravity Manifold','foundry',1.54,1.16],
  ['Blackglass Crown','signal',1.68,1.26]
 ];
 const oldMatch=championshipMatch;
 championshipMatch=function(state){
  const legacy=oldMatch(state),hq=level('core');
  const allowed=expansion.map((item,i)=>({item,i})).filter(({item})=>state.wave>=item.wave&&hq>=item.hq);
  if(!allowed.length||state.battles%4===0)return legacy;
  // Rotate back through unlocked networks to keep every fragment obtainable.
  const at=allowed[(state.battles-1-Math.floor(state.battles/4))%allowed.length];
  const [name,track,guard,attack]=newNetworks[at.i],item=at.item;
  const difficulty=52+state.wave*17+Math.floor(state.wave**1.28*4);
  return {name,track,featured:item.id,cover:tracks[track].cover,firewall:Math.ceil(difficulty*guard),
   counter:Math.ceil(difficulty*attack),fragments:[...legacy.fragments,championshipHardware.indexOf(item)],
   fallback:legacy.fragments};
 };
 const fragmentPool=(match,state,win)=>{
  if(!match.featured)return match.fragments;
  if(!win)return match.fallback;
  // A winning advanced encounter pays its named native fragment type.
  return [championshipHardware.findIndex(item=>item.id===match.featured)];
 };
 const oldAction=championshipAction;
 const eligible=(item,state)=>!item.wave||(state.wave>=item.wave&&level('core')>=item.hq);
 championshipAction=function(d){
  if(d.champBuild){
   const item=expansion.find(x=>x.id===d.champBuild);
   if(item&&!eligible(item,championshipState()))return true;
  }
  return oldAction(d);
 };
 window.ViceRoadmapChampionship={fragmentPool};

 const motifs=[
  '<path d="M10 30h9l5-11 8 24 7-15h14"/><circle cx="32" cy="31" r="9"/>',
  '<path d="M32 15 48 23v12q-3 12-16 17-13-5-16-17V23z"/><path d="m26 33 4 4 10-11"/>',
  '<path d="m15 42 10-22 8 11 8-14 10 25z"/><path d="M21 46h23"/>',
  '<path d="m32 14 17 17-17 17-17-17z"/><path d="m32 20 11 11-11 11-11-11z"/>',
  '<path d="m32 17 16 9v12l-16 9-16-9V26z"/><path d="M32 25v14m-6-7h12"/>',
  '<circle cx="32" cy="32" r="12"/><ellipse cx="32" cy="32" rx="24" ry="8" transform="rotate(-35 32 32)"/>',
  '<path d="M14 35 30 14 50 24 47 44 24 51z"/><path d="m23 35 12-12 8 13-14 8z"/>'
 ];
 function mark(item,fragment=false){
  const k=item.artIndex??['overclock','shield','extractor'].indexOf(item.id),idx=Math.max(0,k);
  const shapes=['M6 17 17 7h29l11 11v28l-11 11H17L6 46z','M32 4 56 18v27L32 60 8 45V18z','M9 13h46v14l-8 6 8 7v13H9Z','M32 4 59 32 32 60 5 32z','M7 18 19 7h33l5 10v34l-8 6H14L7 49z','M32 5a27 27 0 1 1 0 54 27 27 0 0 1 0-54','M5 16 25 5h23l11 17-5 26-18 11-29-9z'];
  return '<svg class="vrc-mark'+(fragment?' vrc-fragment':'')+'" viewBox="0 0 64 64" aria-hidden="true" focusable="false" style="--device-ink:'+item.ink+'">'+
   '<path class="vrc-mark-outer" d="'+shapes[idx]+'"/><path class="vrc-traces" d="M10 20h7l4 5m27-5h7m-4 24h-7l-4-5M11 46h9m11-36v6m2 32v7"/><g class="vrc-glyph">'+motifs[idx]+'</g></svg>';
 }
 const oldRender=renderChampionship;
 function header(kicker,title,copy,art,side=''){
  return '<header class="vrc-banner" style="--vrc-cover:url(\''+art+'\')"><div><small>'+kicker+'</small><h2>'+title+'</h2><p>'+copy+'</p></div>'+side+'</header>';
 }
 function devices(state){
  return '<div class="vrc-device-grid">'+championshipHardware.map((item,i)=>{
   const count=state.fragments[item.id]||0,built=Boolean(state.built[item.id]),ready=eligible(item,state),owner=bots.find(b=>state.equipped[b.id]===item.id);
   const category=item.kind?tracks[item.track].tag:['Signal hardware','Defense hardware','Mining hardware'][i];
   const art=item.wave?mark(item):championshipArt(item.id);
   return '<article class="vrc-device" style="--device-ink:'+item.ink+'"><header>'+art+'<div><small>'+category+'</small><h3>'+item.name+'</h3><b>'+item.label+'</b></div></header>'+
    (built?'<p><b>'+(!owner?'Assembled':htmlText(owner.name)+' equipped')+'</b> · '+item.clue+'</p>'+
     '<div class="vrc-device-actions">'+bots.map(b=>'<button data-champ-device="'+item.id+'" data-champ-virus="'+b.id+'" '+(!virusUnlocked(b)?'disabled':'')+'>'+(!virusUnlocked(b)?b.name+' · HQ '+b.hq:owner===b?'Remove from '+b.name:'Equip to '+b.name)+'</button>').join('')+'</div>':
     '<div class="vrc-frag-row">'+mark(item,true)+'<span>'+item.fragment+'</span><b>'+count+' / '+item.cost+'</b></div>'+
     '<progress aria-label="'+item.fragment+'" max="'+item.cost+'" value="'+Math.min(count,item.cost)+'"></progress><p>'+(ready?(item.wave?'Win compatible circuit networks to recover this fragment.':'Recovered from early circuit networks.'):'Circuit wave '+item.wave+' · Personal HQ '+item.hq+' required')+'</p>'+
     '<button data-champ-build="'+item.id+'" '+(!ready||count<item.cost?'disabled':'')+'>Assemble device</button>')+'</article>';
  }).join('')+'</div>';
 }
 renderChampionship=function(){
  const s=championshipState(),match=championshipMatch(s),p=championshipProfile();
  const tabs='<div class="segmented vrc-tabs" aria-label="Championship areas">'+option('champ-pane','archives','Archives',championshipPane)+option('champ-pane','circuit','Circuit',championshipPane)+option('champ-pane','fragments','Fragments & devices',championshipPane)+'</div>';
  const intro=championshipPane==='archives'?'Decrypt archive circuits for permanent chapter rewards.':championshipPane==='fragments'?'Earn distinct fragment types, then assemble and fit hardware to your squads.':'Start a loss-free trial run. Read the enemy network and earn its fragments.';
  const cover='assets/championship/archives/'+(match.cover||'signal-8')+'.webp';
  const hero=header('THE BLACKGLASS CIRCUIT','Solo Championships',intro,cover,'<strong class="vrc-hero-stat">Wave '+s.wave+'<small>'+Object.values(s.built).filter(Boolean).length+' / '+championshipHardware.length+' devices</small></strong>');
  if(championshipPane==='archives')return '<div class="champ-hub vrc-champ">'+hero+tabs+renderChampionshipArchives()+'</div>';
  if(championshipPane==='fragments')return '<div class="champ-hub vrc-champ">'+hero+tabs+devices(s)+'</div>';
  const next=expansion.find(item=>!eligible(item,s));
  const loot=match.featured?championshipHardware.find(item=>item.id===match.featured):null;
  const legacy=oldRender();
  const vm=legacy.match(/<section class="champ-match champ-trials">[\s\S]*?<\/section>/)?.[0]||'';
  return '<div class="champ-hub vrc-champ">'+hero+tabs+
   '<section class="vrc-battle"><header><img src="'+cover+'" alt=""><div><small>NETWORK '+s.wave+'</small><h3>'+match.name+'</h3><p>Firewall '+match.firewall+' · Countermeasures '+match.counter+'</p></div></header>'+
   '<div class="vrc-matchstats"><b>'+num(s.score)+'<small>Score</small></b><b>'+s.wins+'<small>Wins</small></b><b>'+s.battles+'<small>Battles</small></b></div>'+
   (loot?'<p class="vrc-frag-row">'+mark(loot,true)+'<b>'+loot.fragment+'</b><small>Recovered on victory</small></p>':'<p>Starter circuit fragments · attack, defense and extraction</p>')+
   '<p>'+(s.active?(p.squad.length?'Next attack in <time data-clock="'+s.next+'">'+queueClock({end:s.next})+'</time>':'Waiting for ready viruses'):'Automatic battle every 45 seconds. No campaign squad losses.')+'</p>'+
   '<button class="primary" data-champ-toggle '+(!s.active&&!p.squad.length?'disabled':'')+'>'+(s.active?'Pause circuit':'Join championships')+'</button></section>'+
   '<section class="vrc-battle"><h3>Auto-selected squad</h3><div class="champ-units">'+p.squad.map(({virus,count})=>'<span>'+botArt(bots.indexOf(virus))+virus.name+' ×'+count+'</span>').join('')+'</div><p>'+Math.floor(p.attack*attackBoostFactor())+' attack · '+p.guard+' defense</p>'+activeBoosts('damage')+'</section>'+
   (next?'<aside class="vrc-next">'+mark(next,true)+'<div><small>UPCOMING FRAGMENT PATH</small><b>'+next.name+'</b><p>Wave '+next.wave+' · Personal HQ '+next.hq+'</p></div></aside>':'')+vm+
   '<section class="vrc-battle"><h3>Battle log</h3>'+(s.log.map(row=>'<p><b>'+htmlText(row.name)+'</b> · '+(row.win?'Victory':'Trace recovered')+' · +'+row.amount+' '+(championshipHardware.find(x=>x.id===row.item)?.fragment||'fragments')+'</p>').join('')||'<p>No battles recorded.</p>')+'</section></div>';
 };

 // Nano remains a six-day, six-sector rotation with its existing actions and save.
 infectionMap=function(e){
  const z=e.zone,p=e.progress,remaining=infectionAttempts-p.attempts;
  return '<section class="vrc-nano-board"><div class="vrc-heading"><div><small>QUARANTINE FRONT</small><h2>Containment sectors</h2></div><b>'+e.index+' / '+infectionZones.length+' days elapsed</b></div>'+
   '<button class="vrc-current-zone" type="button" data-infection-zone="'+e.index+'" style="--zone:'+z.color+';--vrc-cover:url(\''+infectionArt[e.index]+'\')"><small>ACTIVE SECTOR · '+z.skill+'</small><strong>'+z.name+'</strong><span>'+p.wins+' / '+z.stages.length+' stages · '+remaining+' '+(remaining===1?'attempt':'attempts')+' left</span><b>Enter sector ›</b></button>'+
   '<div class="vrc-nano-sectors" aria-label="All sectors">'+infectionZones.map((zone,i)=>{
    const current=i===e.index,previous=i<e.index,record=e.run.days[i];
    return '<button data-infection-zone="'+i+'" type="button" data-vrc-sector="'+(current?'current':previous?'closed':'sealed')+'" style="--zone:'+zone.color+'"><img src="'+infectionArt[i]+'" alt="" loading="lazy"><div><small>Day '+(i+1)+' · '+zone.skill+'</small><b>'+zone.name+'</b><span>'+(current?'Open now':previous?(record?.wins||0)+' / '+zone.stages.length+' cleared':'Preview · upcoming')+'</span></div></button>';
   }).join('')+'</div></section>';
 };
 const oldNano=renderInfection;
 renderInfection=function(){
  const e=infectionState(),when='Day '+(e.index+1)+' / '+infectionZones.length+' · Rotates in '+infectionTimer(e.rollover);
  const art=infectionArt[e.index],hero=header('PORT MERIDIAN QUARANTINE','Nano Infection',when,art,'<strong class="vrc-hero-stat">'+num(e.run.points)+'<small>Containment</small></strong>');
  return oldNano().replace('class="nano-interface"','class="nano-interface vrc-nano"').replace(/<header class="infection-header">[\s\S]*?<\/header>/,hero);
 };
})();
