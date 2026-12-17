(function(){
'use strict';
const root=window,api=root.VicePatchProtocol,dlg=document.getElementById('patchProtocolDialog');
if(!api||!dlg)return;
const rehearsal=false;
const model=api.create({ rehearsal,player:()=>save,hq:()=>level('core'), balance:()=>premiumState().balance,coreDiscount:()=>typeof medicEventCoreDiscount==='function'?medicEventCoreDiscount():0,
 debit:n=>{const p=premiumState();if(p.balance<n)return false;p.balance-=n;return true;},
 credit:n=>{premiumState().balance+=n;}, grant:r=>{(r.source==='chest'&&typeof giveEventSupplies==='function'?giveEventSupplies:give)(r.pack);const stock=premiumState().stock;for(const [k,n] of Object.entries(r.items))stock[k]=(stock[k]||0)+n;},persist:()=>persist() });
const esc=v=>htmlText(String(v??'')), n=v=>new Intl.NumberFormat('en-GB').format(v);
const stamp=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const gear='assets/events/patch-protocol/';
const itemNames={research:'Instant Compile',build:'Construction Accelerator',train:'Rapid Fabrication',damage:'Pulse Overdrive',shield:'Aegis Cell'};
const itemArt={research:'research',build:'build',train:'train',damage:'boost',shield:'shield'};
const itemHint={research:'Research speed-up',build:'Building speed-up',train:'Training speed-up',damage:'Assault power boost',shield:'Extends or primes your shield'};
const classPortrait='assets/vice-classes/medic.webp',prism='assets/interface/premium-images-994755a9f9.webp';
const prismArt=cls=>'<img class="'+cls+'" src="'+prism+'" alt="">';
const originalArt={
 shield:'9f54155c81',boost:'6b33db0760',build:'f2f2b1a8cc',research:'530e52d101',train:'ba07da8290'
};
const asset=k=>originalArt[k]?'assets/interface/premium-images-'+originalArt[k]+'.webp':gear+(k==='shard'?'medic-visor.webp':k+'-illustrated.webp');
function cacheArt(i,open,anim=false){
 const closed=gear+'cache-'+i+'.webp', raised=gear+'cache-open-'+i+'.webp';
 return '<span class="pp-cache-face" data-collected="'+open+'" '+(anim?'data-pop-open':'')+'">'+(anim?'<img class="pp-cache-before" src="'+closed+'" alt="">':'')+'<img class="pp-cache-render" src="'+(open?raised:closed)+'" alt="">'+'</span>';
}
function lootGrid(r,animate=false){
 const rows=[];
 if(r.shards)rows.push(['Medic shards',r.shards,'shard']);
 ['Parts','Data','Cells'].forEach((k,i)=>{if(r.pack?.[i])rows.push([k,r.pack[i],['parts','data','cells'][i]]);});
 for(const [k,count] of Object.entries(r.items||{}))rows.push([itemNames[k]||k,count,itemArt[k]||'mix',itemHint[k]]);
 return '<ul class="pp-loot-grid" '+(animate?'data-animate="yes"':'')+'>'+rows.map(([label,count,art,hint],i)=>'<li style="--pp-order:'+i+'"><img alt="" src="'+asset(art)+'" data-art="'+art+'"><div><b>'+n(count)+'</b><span>'+esc(label)+'</span>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</div></li>').join('')+'</ul>';
}
let revealChest=false,sub='',pick=-1,skip=null,angle=0,busy=false,settler=0,phaseKey='',noticeText='',showLast=false,trigger=null;
const spinPref=rehearsal?'vice-patch-wheel-skip-rehearsal'+(root.VicePatchRehearsal>1?'-'+root.VicePatchRehearsal:''):'vice-patch-wheel-skip';
try{const raw=localStorage.getItem(spinPref);if(raw==='1'||raw==='0')skip=raw==='1';}catch{}
function reduced(){return skip??(document.documentElement.dataset.eventAnimations==='off'||!!root.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
function info(s){
 if(s.status==='active')return 'Spins close '+stamp.format(s.end)+' UTC';
 if(s.status==='claim')return 'Claim chests by '+stamp.format(s.deadline)+' UTC';
 if(s.status==='scheduled')return 'Opens '+stamp.format(s.start)+' UTC';
 return 'Returns '+stamp.format(s.nextStart)+' UTC';
}
const rewardText=r=>[r.shards?n(r.shards)+' Medic shard'+(r.shards===1?'':'s'):'',
 ...['Parts','Data','Cells'].map((k,i)=>r.pack?.[i]?n(r.pack[i])+' '+k:''),
 ...Object.entries(r.items||{}).map(([k,count])=>n(count)+' × '+(itemNames[k]||k))].filter(Boolean).join(' · ');
function card(){
 if(!save.classId)return '';
 const s=model.view();
 if(!s.canPlay)return '<article class="vxp-signature pp-card pp-card-locked" data-vx-inactive="true"><div class="vx-signature-copy pp-lock-copy"><span class="vx-kicker">OPERATOR WHEEL · PACKET MEDIC</span><h2>Patch <strong>Protocol</strong></h2><div class="pp-lock-controls"><button type="button" disabled aria-describedby="pp-lock-level"><span aria-hidden="true">▰</span> Access Denied</button></div></div><div class="pp-lock-band"><span class="pp-lock-text"><strong id="pp-lock-level"><span aria-hidden="true" class="pp-no-entry-glyph"></span>Unlocks at <em>HQ'+s.entryHQ+'</em></strong><small>RETURN WHEN YOUR HQ IS READY</small></span></div></article>';
 const idle=s.status!=='active';
 const count=s.chests.filter(c=>c.ready).length, mail=eventMailFor('patch').length;
 return '<article class="vxp-signature pp-card'+(idle?' vx-inactive-event':'')+'"'+(idle?' data-vx-inactive="true"':'')+'><div class="vx-signature-copy"><span class="vx-kicker">'+(rehearsal?'REHEARSAL · SEPARATE SAVE':'OPERATOR WHEEL · PACKET MEDIC')+'</span><h2>Patch <strong>Protocol</strong></h2><p>Spin for Medic shards, supply drops and speedups. Bank shards across rounds.</p><span class="vx-status">'+info(s)+'</span><div class="pp-card-buttons vx-special-actions"><button type="button" data-pp-open>'+(idle?'View Patch Protocol':'Open Patch Protocol')+(count?' <strong class="pp-badge">'+count+'</strong>':'')+'</button>'+(mail?'<button type="button" data-pp-mail>Rewards in Mail · '+mail+'</button>':'')+'</div></div>'+(idle?(root.ViceSpecialRibbon?.(s.status==='claim'?'Spins ended':'Between editions',info(s))||''):'')+'</article>';
}
const wedgeColors=['#488876','#bd7953','#956fba','#529ec3','#ad51a0','#45806b','#54aa8a','#6596ae','#b66b55','#b99659'];
const sectors=api.WEDGES.map((w,i)=>({...w,i,mid:i*36+18,start:i*36,end:(i+1)*36}));
const disc=sectors.map(o=>wedgeColors[o.i]+' '+o.start+'deg '+o.end+'deg').join(',');
const aimFor=i=>(360-sectors[i].mid)%360;
const slice='M160 160L160 0 A160 160 0 0 1 254.0456 30.5573Z';
const shardEdges=new Set(sectors.filter(w=>w.art==='shard').flatMap(w=>[w.i,(w.i+1)%sectors.length]));
const cut=w=>'<clipPath id="pp-cut-'+w.i+'"><path d="'+slice+'"/></clipPath>';
const rimDetail='<img src="'+gear+'rim-illustrated.webp" class="pp-wheel-rim" alt="" aria-hidden="true">';
function wheel(){
 const backdrops='<svg class="pp-wedge-back" viewBox="0 0 320 320" aria-hidden="true"><defs><linearGradient id="pp-finial-metal" x2="1" y2="1"><stop stop-color="#653924"/><stop offset=".34" stop-color="#f8d288"/><stop offset=".54" stop-color="#fdf0bb"/><stop offset=".73" stop-color="#b47735"/><stop offset="1" stop-color="#704126"/></linearGradient><radialGradient id="pp-sector-shade"><stop stop-color="#111827"/><stop offset=".41" stop-color="#111827"/><stop offset=".75" stop-color="#172635" stop-opacity=".65"/><stop offset="1" stop-color="#1f2634" stop-opacity=".15"/></radialGradient>'+sectors.map(cut).join('')+'</defs>'+
 sectors.map(w=>'<g transform="rotate('+w.start+' 160 160)" clip-path="url(#pp-cut-'+w.i+')"><path d="'+slice+'" fill="url(#pp-sector-shade)"/><g transform="rotate(18 160 160)">'+(w.art==='shard'?'<image class="pp-sector-portrait" href="'+asset('shard')+'" x="113" y="26" width="94" height="98" preserveAspectRatio="xMidYMin slice"/>':'<image class="pp-sector-item" href="'+asset(w.id==='mix'?'mix':w.art)+'" x="122" y="36" width="76" height="76"/>')+'</g>'+'</g>').join('')+
 '<g class="pp-divider">'+sectors.map(w=>'<g transform="rotate('+w.start+' 160 160)"><path d="M160 2v116" class="pp-divider-shadow"/><path d="M160 2v111" class="pp-divider-edge'+(shardEdges.has(w.i)?' pp-shard-edge':'')+'"/>'+(shardEdges.has(w.i)?'<path class="pp-rim-flare" d="M148 36 Q160 42 160 62 Q160 42 172 36 Q160 39 148 36Z"/><path class="pp-rim-track" d="M142 38 Q160 35 178 38"/><path class="pp-rim-finial" d="M146 37l7 2 4-3h6l4 3 7-2-5 7h-4l-5 8-5-8h-4Z"/><path class="pp-finial-etch" d="M151 41h6l3 5 3-5h6m-11-2h4"/><circle class="pp-finial-pin" cx="160" cy="40" r="1.4"/><path class="pp-shard-filigree" d="M156 53l-3 5v9l3 4m8-18 3 5v9l-3 4m-9 12 3 5-3 6m10-11-3 5 3 6m-8 3-2 4 2 5m6-9 2 4-2 5"/><path class="pp-shard-inlay" d="M160 71l2 4-2 4-2-4Z M160 91l2 4-2 4-2-4Z"/>':'')+'</g>').join('')+'</g></svg>';
 return '<div class="pp-wheel-frame" data-glow="'+(!reduced())+'" data-moving="'+busy+'"><img class="pp-pointer" aria-hidden="true" alt="" src="'+asset('pointer')+'">'+rimDetail+'<div class="pp-wheel" style="transform:rotate('+angle+'deg);--pp-divisions:'+disc+'" role="img" aria-label="Illustrated ten-slice wheel. See Prize odds for the rewards and their probabilities.">'+backdrops+'</div><span class="pp-hub"><img class="pp-emblem" src="'+asset('hub')+'" alt=""></span></div>';
}
function milestones(s){
 return '<section class="pp-milestones" aria-label="Spin milestones"><div class="pp-track-title"><b>Milestone chests</b><span>'+n(s.spins)+' spin'+(s.spins===1?'':'s')+'</span></div><div class="pp-track" data-glow="'+(!reduced())+'" style="--pp-progress:'+Math.min(100,s.spins/api.ROUND_CAP*100)+'%"><span class="pp-ember-rail" aria-hidden="true"><i '+(s.spins?'':'hidden')+'></i></span>'+s.chests.map(c=>'<button type="button" data-pp-chest="'+c.i+'" data-state="'+(c.claimed?'claimed':c.ready?'ready':'locked')+'" aria-label="'+esc(c.reward.name+', '+c.reward.at+' spins, '+(c.claimed?'collected':c.ready?'tap to collect':'locked'))+'">'+cacheArt(c.i,c.claimed)+'<b>'+c.reward.at+'</b></button>').join('')+'</div></section>';
}
function popup(s){
 if(!sub)return '';
 let title='',body='';
 if(sub==='exchange'){
  title='Token Exchange';
  if(s.status==='active'){
   const room=s.roundCap-s.tokens-s.spins;
   body='<p>Trade earned Prism Cores for wheel tokens. One token buys one spin. Unused tokens carry over to future wheels.'+(s.discount?' Active Packet Medic gives 25% off the single and bundle prices.':'')+' Recruit at HQ'+s.recruitHQ+' with '+s.needed+' shards and '+s.editionsNeeded+' editions of '+s.editionSpins+' or more spins.</p><div class="pp-wallet"><span>'+prismArt('pp-wallet-prism')+'Prism Cores <b>'+n(s.balance)+'</b></span><span>Wheel tokens <b>'+n(s.tokens)+'</b></span></div><div class="pp-pop-actions">'+[1,10].map(q=>'<button type="button" data-pp-buy="'+q+'" '+(room<q||s.balance<(q===10?s.packPrice:s.tokenPrice)?'disabled':'')+'>'+prismArt('pp-buy-prism')+'<span><b>'+q+' token'+(q===1?'':'s')+'</b><small> · '+((q===10?s.packPrice:s.tokenPrice))+' Cores</small></span></button>').join('')+'</div><p class="pp-bulk-note">The bundle saves '+n(s.tokenPrice*10-s.packPrice)+' Cores compared with buying ten singles.</p>';
  }else if(s.status==='claim'){
   body='<p>Spins are closed. Your '+n(s.tokens)+' unused wheel tokens stay in your wallet for a future wheel. Claim any earned chests by '+stamp.format(s.deadline)+' UTC.</p>';
  }else body='<p>Exchange reopens '+stamp.format(s.status==='scheduled'?s.start:s.nextStart)+' UTC. Your '+n(s.tokens)+' saved tokens stay in your wallet.</p>';
 }
 if(sub==='odds'){
  title='Prize odds';
  body='<p>Every spin is random. Equal-sized slices have different odds.</p><div class="pp-odds-list">'+api.WEDGES.map(w=>'<article><img alt="" src="'+asset(w.art)+'"><div><b>'+esc(w.name)+'</b><i class="pp-odds-meter" style="--pp-odds:'+w.weight*5+'%"></i></div><strong>'+w.weight+'%</strong></article>').join('')+'</div>'+
  '<section class="pp-wildcard"><header><img alt="" src="'+asset('wild')+'"><div><h4>Wildcard results</h4><small>Each has a 20% chance after a Wildcard lands.</small></div></header><ul>'+api.WILD.map(w=>'<li><strong>'+esc(w.name.replace('Wildcard · ',''))+'</strong><span>'+esc(rewardText(w))+'</span></li>').join('')+'</ul></section>'+
  '<p class="pp-shard-cap">After '+s.spinShardCap+' shards from spins in a round, extra rolled shards turn into supplies. Chest shards are separate and carry over.</p>';
 }
 if(sub==='chest'){
  const c=s.chests[pick];if(!c)return '';
  title=c.reward.name;
  body=(revealChest||c.claimed?'<div class="pp-cache-reveal" aria-label="Opened chest">'+cacheArt(c.i,true,revealChest&&!reduced())+'</div>':'')+lootGrid(c.reward,revealChest&&!reduced())+'<p class="pp-chest-status"><strong>'+c.reward.at+' spins</strong> · '+(revealChest?'Collected':c.claimed?'Already collected':n(s.spins)+' completed')+'</p>';
 }
 if(sub==='drops'&&s.last){
  title=s.last.results.length===1?s.last.results[0].text.replace('Aegis Cell','Aegis Cell · shield boost'):s.last.results.length+' spins · rewards collected';
  body=lootGrid(s.last.total,!reduced())+(s.last.results.length>1?'<ol>'+s.last.results.map(x=>'<li>'+esc(x.text.replace('Aegis Cell','Aegis Cell (shield boost)'))+'</li>').join('')+'</ol>':'');
 }
 return '<div class="pp-veil" data-pp-dismiss><section class="pp-pop" role="dialog" aria-modal="true" aria-labelledby="pp-pop-title"><header class="pp-pop-hero"><small>PATCH PROTOCOL / FIELD TERMINAL</small><button data-pp-dismiss aria-label="Close details">×</button><h3 id="pp-pop-title">'+esc(title)+'</h3></header><div class="pp-pop-payload">'+body+(sub==='chest'&&typeof perk==='function'&&perk('medic','eventSupply')>0?'<p class="pp-medic-boost">Active Packet Medic adds '+Math.round(perk('medic','eventSupply')*100)+'% when collected. The cards above list the base supplies.</p>':'')+'</div>'+'</section></div>';
}
const oddsGlyph='<svg class="pp-shortcut-icon" viewBox="0 0 18 18" aria-hidden="true" fill="none"><path d="M2 14.5h14M4 11h1.8v2.2H4zm4-3.5h1.8v5.7H8zm4-3.8h1.8v9.5H12z" fill="currentColor"/><path d="M3 2.8h6" stroke="currentColor" stroke-linecap="round" opacity=".65"/></svg>';
const dropsGlyph='<svg class="pp-shortcut-icon" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="m9 2.2 6.3 3.2v7L9 15.8l-6.3-3.4v-7L9 2.2Zm0 7.1v6.5M2.7 5.4 9 9.3l6.3-3.9M5.8 4l6.4 3.3"/><path d="M13.2 11v1.2"/></svg>';
function paint(focus){
 const s=model.view(), sy=dlg.scrollTop;
 phaseKey=s.key+'|'+s.status;
 const can=(q)=>!busy&&s.status==='active'&&s.tokens>=q&&s.dailyCap-s.today>=q&&s.roundCap-s.spins>=q;
 dlg.innerHTML='<div class="pp-body" '+(sub?'inert':'')+'>'+
 '<header class="pp-hero"><div><small>'+(rehearsal?'REHEARSAL / TEST CURRENCY':'OPERATOR WHEEL / FIELD MEDIC')+'</small><h2 id="patchProtocolTitle">Patch <strong>Protocol</strong></h2><p>'+info(s)+'</p></div><button type="button" data-pp-close aria-label="Close Patch Protocol">×</button></header>'+
 '<div class="pp-content"><section class="pp-class"><button type="button" class="pp-class-link" data-pp-class aria-label="View Packet Medic class. '+Math.min(s.shards,s.needed)+' of '+s.needed+' Medic shards." '+(busy?'disabled':'')+'><div><strong>Packet Medic</strong><small>'+(s.unlocked?'Recruited · Operator Command':s.endgame?'HQ30 · Recruitment available':n(s.shards)+' / '+s.needed+' shards · '+Math.min(s.editions,s.editionsNeeded)+' / '+s.editionsNeeded+' editions')+'</small></div><progress value="'+(s.unlocked?s.needed:Math.min(s.needed,s.shards))+'" max="'+s.needed+'"></progress><span class="pp-class-chevron" aria-hidden="true">›</span></button>'+
 (s.canRecruit?'<button type="button" data-pp-recruit>Recruit</button>':'')+'</section>'+
 '<div class="pp-stage"><button type="button" class="pp-odds-chip pp-wheel-shortcut" data-pp-odds '+(busy?'disabled':'')+'>'+oddsGlyph+'<span>Prize odds</span></button>'+
 '<button type="button" class="pp-drops-chip pp-wheel-shortcut" data-pp-drops '+(busy||!s.last?'disabled':'')+'>'+dropsGlyph+'<span>See drops</span></button>'+wheel()+'</div>'+
 '<section class="pp-spin-controls">'+
 '<div class="pp-spin-buttons">'+[1,10].map(q=>'<button type="button" data-pp-spin="'+q+'" aria-label="Spin '+q+' '+(q===1?'time':'times')+' with '+q+' '+(q===1?'token':'tokens')+'" '+(!can(q)?'disabled':'')+'><span class="pp-token-label"><img class="pp-token-numeral" src="'+gear+'numeral-'+q+'.webp" alt=""></span></button>').join('')+'<button type="button" data-pp-exchange aria-label="Token Exchange · '+n(s.tokens)+' wheel tokens available" title="Token Exchange" '+(busy?'disabled':'')+'>'+prismArt('pp-exchange-prism')+'</button>'+
 '<span class="pp-control-chip pp-spins-left"><span><b>'+n(s.status==='active'?Math.min(s.dailyCap-s.today,s.roundCap-s.spins):0)+'</b> spins left today</span></span>'+
 '<label class="pp-skip-control"><input type="checkbox" role="switch" data-pp-skip '+(reduced()?'checked':'')+'><span class="pp-control-chip pp-skip-face"><span>Skip animation</span><span class="pp-skip-lamp" aria-hidden="true"></span></span></label>'+
 '<span class="pp-control-chip pp-token-balance"><span><b>'+n(s.tokens)+'</b> '+(s.tokens===1?'token':'tokens')+' left</span></span></div>'+
 '<div class="pp-result" role="status">'+(busy?'Wheel in motion…':noticeText?esc(noticeText):showLast&&s.last?esc(rewardText(s.last.total)):'To recruit: HQ'+s.recruitHQ+', '+s.needed+' shards and '+s.editionsNeeded+' editions with '+s.editionSpins+'+ spins.')+'</div></section>'+
 milestones(s)+'<p class="pp-hint">Recruit at HQ'+s.recruitHQ+' with '+s.needed+' shards and '+s.editionsNeeded+' editions of '+s.editionSpins+'+ spins. Shards carry over.</p></div></div>'+popup(s);
 dlg.scrollTop=sy;
 if(focus)dlg.querySelector(focus)?.focus({preventScroll:true});
}
function dismiss(){
 const previous=sub;sub='';revealChest=false;paint(previous==='exchange'?'[data-pp-exchange]':previous==='odds'?'[data-pp-odds]':previous==='chest'?'[data-pp-chest="'+pick+'"]':null);
}
function completeSpin(){
 clearTimeout(settler);settler=0;busy=false;showLast=true;noticeText='';sub='drops';if(dlg.open)paint('[data-pp-dismiss]');
 if(typeof sync==='function')sync();
}
function spin(q){
 if(busy)return;
 const result=model.spin(q);if(!result)return;
 showLast=true;noticeText='';const sector=result.results.at(-1).sector;
 const aim=aimFor(sector);
 if(reduced()){angle=aim;completeSpin();return;}
 busy=true;paint();
 const target=dlg.querySelector('.pp-wheel'),delta=(aim-(angle%360)+360)%360;
 angle+=4*360+delta;
 if(!target){completeSpin();return;}
 const from='rotate('+(angle-(4*360+delta))+'deg)',to='rotate('+angle+'deg)',easing='cubic-bezier(.15,.66,.19,1)';
 if(target.animate)target.animate([{transform:from},{transform:to}],{duration:3000,easing,fill:'forwards'});
 else{
  target.style.transform=from;
  target.getBoundingClientRect(); // Commit starting angle before enabling the transition.
  target.style.transition='transform 3000ms '+easing;target.style.transform=to;
 }
 settler=setTimeout(completeSpin,3010);
}
function open(button){
 if(!save.classId||dlg.open||!model.view().canPlay)return;
 trigger=button;noticeText='';sub='';revealChest=false;model.fundRehearsal();const s=model.view();showLast=!!s.last;
 angle=s.last?aimFor(s.last.results.at(-1).sector):0;
 dlg.showModal();dlg.scrollTop=0;paint('[data-pp-close]');
}
document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-pp-open],button[data-pp-mail]');if(!b)return;if(b.hasAttribute('data-pp-mail'))openEventMail('patch');else open(b);});
dlg.addEventListener('cancel',e=>{if(sub){e.preventDefault();dismiss();}});
dlg.addEventListener('close',()=>{clearTimeout(settler);settler=0;busy=false;sub='';if(trigger?.isConnected)trigger.focus({preventScroll:true});trigger=null;});
dlg.addEventListener('change',e=>{if(!e.target.matches('[data-pp-skip]'))return;skip=e.target.checked;for(const el of dlg.querySelectorAll('.pp-wheel-frame,.pp-track'))el.dataset.glow=String(!reduced());try{localStorage.setItem(spinPref,skip?'1':'0');}catch{}if(busy&&skip)completeSpin();});
dlg.addEventListener('click',e=>{
 if(e.target.matches?.('[data-pp-dismiss]')){dismiss();return;}
 const b=e.target.closest?.('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.ppClose!==undefined){dlg.close();return;}
 if(busy)return;
 if(d.ppExchange!==undefined)sub='exchange';
 else if(d.ppOdds!==undefined)sub='odds';
 else if(d.ppDrops!==undefined)sub='drops';
 else if(d.ppChest!==undefined){pick=Number(d.ppChest);sub='chest';const prize=model.claim(pick);revealChest=Boolean(prize);if(prize){noticeText='Chest collected · '+rewardText(prize);sync();}}
 else if(d.ppBuy!==undefined){const qty=Number(d.ppBuy);if(model.exchange(qty)){noticeText=n(qty)+' wheel token'+(qty===1?' exchanged.':'s exchanged.');dismiss();sync();}return;}
 else if(d.ppSpin!==undefined){spin(Number(d.ppSpin));return;}
 else if(d.ppRecruit!==undefined){if(model.recruit()){noticeText='Packet Medic recruited. Choose an operator slot in Operator Command.';paint('[data-pp-class]');sync();}return;}
 else if(d.ppClass!==undefined){dlg.close();openMainTab('operator');openClassDossier('medic');return;}
 else return;
 paint('[data-pp-dismiss]');
});
setInterval(()=>{if(dlg.open&&!busy){const s=model.view();if(phaseKey!==s.key+'|'+s.status)paint();}},1000);
root.VicePatchEvent={card,open,progress:()=>model.view(),claimReady:t=>save.classId?model.view(t).chests.filter(c=>c.ready).length:0,archive:t=>save.classId?model.archive(t):[],receive:(r)=>model.grant(r)};
})();
