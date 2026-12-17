/* Player identity and local-device preferences. No remote account or cloud sync. */
(()=>{
'use strict';
const dialog=document.getElementById('gameSettingsDialog');
if(!dialog)return;
const tabs=[['profile','Profile'],['account','Account'],['options','Options'],['notifications','Alerts'],['gameplay','Gameplay']];
const glyphs={
 name:'<path d="M4 19l1-5L16.5 2.5l5 5L10 19l-6 1zm9-13 5 5M4 23h16"/>',
 avatar:'<path d="M4 7V4h4m8 0h4v3M4 17v3h4m8 0h4v-3M7 17a5 5 0 0 1 10 0"/><circle cx="12" cy="10" r="3"/>',
 power:'<path d="M13 2 5 13h6l-1 9 9-12h-6l1-8z"/>',
 medals:'<path d="m6 3 4 6m8-6-4 6m-6 9-1 5 5-2 5 2-1-5"/><circle cx="12" cy="13" r="5"/><path d="m12 11 .7 1.3 1.4.3-1 1 .2 1.4-1.3-.7-1.3.7.2-1.4-1-1 1.4-.3z"/>',
 events:'<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 3v5m-5 2h10"/>',
 supply:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3zm-8 4.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.4"/>',
 loss:'<path d="m12 3 8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6l8-3zm1 2-3 6 4 1-3 7"/>',
 calendar:'<rect x="4" y="6" width="16" height="15" rx="1"/><path d="M4 10h16M8 3v5m8-5v5m-8 7 3 3 5-5"/>',
 battle:'<path d="m3 3 5 1 12 12-4 4L4 8zm18 0-5 1-4 4m-4 4-4 4 4 4 4-4m2 2 6 4m-10-4-6 4"/>',
 class:'<path d="M5 4h14v16H5zM8 9l2 2-2 2m5 0h3m-8 4h8"/>',
 clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>'
};
const hubIcon=id=>'<svg class="vph-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">'+glyphs[id]+'</svg>';
const wardrobeArt=id=>'<img class="vph-wardrobe-art" src="assets/player-hub/tile-'+id+'.webp?v=30" alt="" width="560" height="350" decoding="async">';
let tab='profile',collection='',statsSection='',paintSlot=0,confirmMode='',audio,musicBus,musicTimer,phrase=0,lastInput=Date.now(),lastTick=Date.now(),pending=0,childFocus='';
const validDate=t=>Number.isFinite(t)&&t>0&&t<=Date.now();
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const prefs=()=>save.playerHub??={};
const musicLevel=()=>{const volume=prefs().music;return typeof volume==='number'&&Number.isFinite(volume)?clamp(volume,0,100):100;};
const count=v=>Math.max(0,Math.floor(Number(v)||0));
function career(){
 const p=prefs();
 if(p.career?.schema===1)return p.career;
 const mail=(save.mail||[]).filter(m=>m.report?.type==='assault');
 const events={};
 for(const m of save.mail||[]){
  const a=m.eventAttachment;
  if(a?.kind==='calendar'&&/^weekly-circuit:/.test(a.rewardKey||'')&&/ · Rank #1$/.test(m.title||''))events[a.rewardKey]=1;
  if(a?.kind==='vault'&&Number.isFinite(a.week)&&/^Final rank #1\./.test(m.body||''))events['vault:'+a.week]=1;
 }
 for(const [week,place] of Object.entries(save.viceAchievements?.ghost||{}))if(place===1)events['vault:'+week]=1;
 return p.career={schema:1,wins:Math.max(count(save.npcWins),mail.filter(m=>m.report.outcome==='Victory').length),losses:mail.filter(m=>m.report.outcome==='Repelled').length,
  virusLosses:mail.reduce((n,m)=>n+count(m.report.losses),0),events,classMs:{},loginDays:0,lastLoginDay:''};
}
function recordBattle(win,lost){
 const c=career();if(win===true)c.wins++;else if(win===false)c.losses++;else return;
 c.virusLosses=count(c.virusLosses)+count(lost);
}
function recordLogin(){
 if(document.hidden||!save.classId)return;
 const c=career(),today=new Date().toISOString().slice(0,10);
 if(!c.lastLoginDay||today>c.lastLoginDay){c.loginDays=count(c.loginDays)+1;c.lastLoginDay=today;}
}
function recordEventWin(key){
 if(!/^(weekly-circuit:|vault:|siege:|eclipse:)[A-Za-z0-9:-]+$/.test(key))return false;
 const c=career();if(Object.hasOwn(c.events,key))return false;c.events[key]=1;return true;
}
function syncEclipseWins(){
 const model=window.ViceEclipse;
 if(!model?.enabled||model.sim)return;
 for(const [id,entry] of Object.entries(save.blackglass?.rounds||{})){
  const n=Number(id);
  if(!Number.isInteger(n)||!entry.rank)continue;
  const end=model.round(0).start+(n-model.round(0).id)*14*86400000+7*86400000;
  if(end<=Date.now()&&model.podiumReward(save,end)?.place===1)recordEventWin('eclipse:'+id);
 }
}
function initIdentity(){
 const p=prefs(),now=Date.now();
 if(!p.id){const bytes=crypto.getRandomValues(new Uint8Array(6));p.id='VICE-'+Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();}
 if(!validDate(p.since)){p.since=now;p.ageKnown=!existing||existing.newLocalProfile===true;}
 if(!Number.isSafeInteger(p.playMs)||p.playMs<0)p.playMs=0;
 return p;
}
const duration=ms=>{
 const m=Math.floor(ms/60000);
 return m<1?'Under 1 min':m<60?m+' min':m<1440?Math.floor(m/60)+' h '+m%60+' min':Math.floor(m/1440)+' d '+Math.floor(m%1440/60)+' h';
};
function clock(){
 const now=Date.now(),elapsed=now-lastTick;
 lastTick=now;
 if(save.classId&&!document.hidden&&elapsed>0&&elapsed<20000&&now-lastInput<120000)pending+=elapsed;
 if(pending){const c=career();c.classMs[save.classId]=count(c.classMs[save.classId])+pending;prefs().playMs=count(prefs().playMs)+pending;pending=0;}
 if(!document.hidden&&now-lastInput<120000)recordLogin();
 const t=dialog.querySelector('[data-vph-playtime]');
 if(t)t.textContent=duration(prefs().playMs||0);
}
const portrait=()=>{
 const id=Number(save.viceAvatar);
 if(id===22||id===23)return 'assets/blackglass-eclipse/'+(id===22?'harbinger':'oracle')+'.webp';
 return id>=1&&id<=21?'assets/vice-hud/avatars/'+String(id).padStart(2,'0')+'.webp':'assets/vice-hud/profile.webp';
};
const button=(name,text,more='')=>'<button type="button" data-vph-action="'+name+'" '+more+'>'+text+'</button>';
const row=(label,help,control)=>'<div class="vph-row"><div><strong>'+label+'</strong><p class="vph-muted">'+help+'</p></div>'+control+'</div>';
const toggle=(name,label,help,on)=>row(label,help,button(name,on?'On':'Off','role="switch" aria-label="'+label+'" aria-checked="'+Boolean(on)+'"'));
const date=t=>new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(t);
const group=(title,copy,body)=>'<section class="vph-section" aria-labelledby="vphSectionTitle"><div class="vph-intro" data-pane="'+tab+'"><h3 id="vphSectionTitle">'+title+'</h3><p>'+copy+'</p></div>'+body+'</section>';
const eventOn=()=>window.ViceEventMotion?.active()??meridianMotionActive();
function volume(name,label,help){
 const v=name==='music'?musicLevel():Number(prefs()[name])||0;
 return row(label,help,'<div class="vph-control"><label class="vph-range"><span class="vph-visually-hidden">'+label+'</span><input type="range" min="0" max="100" step="5" value="'+v+'" data-vph-volume="'+name+'"><output>'+v+'%</output></label></div>');
}
function ownedSkins(kind){
 const items=kind==='hq'?(typeof hqSkins!=='undefined'?hqSkins:[]):(typeof vipTrails!=='undefined'?vipTrails:[]);
 if(typeof vipTier!=='function')return [];
 return items.filter(item=>vipTier()>=item.min&&
  (item.id==='standard'||item.id==='classic'||(save.cosmetics||[]).includes(item.id)));
}
function collectionView(){
 const isHQ=collection==='hq',items=ownedSkins(collection);
 const slots=!isHQ&&typeof marchSkinLoadout==='function'?marchSkinLoadout():[];
 const current=isHQ&&typeof hqActive==='function'?hqActive().id:slots[paintSlot];
 const slotTabs=isHQ?'':'<div class="vph-slot-tabs" role="group" aria-label="March skin slots">'+slots.map((id,i)=>{
  const skin=items.find(x=>x.id===id);
  return '<button type="button" data-vph-slot="'+i+'" aria-pressed="'+(i===paintSlot)+'"><img class="vph-slot-art" src="assets/player-hub/slot-'+(i+1)+'.webp" alt="" width="34" height="34"><b>Slot '+(i+1)+'</b><small>'+esc(skin?.name||'Empty')+'</small></button>';
 }).join('')+'</div>';
 return '<section class="vph-section" aria-labelledby="vphCollectionTitle"><div class="vph-career-heading"><h3 id="vphCollectionTitle">'+(isHQ?'HQ skins':'March skins')+'</h3></div>'+
 '<p class="vph-muted">Equip an unlocked skin. No purchases here.'+(!isHQ?' New marches use your equipped slots.':'')+'</p>'+slotTabs+
 '<div class="vph-collection">'+items.map(item=>{
  const active=item.id===current;
  const visual=isHQ?hqSkinPoster(item,'hq'):marchSkinPreview(item);
  return '<article class="vph-skin-card'+(active?' vph-equipped':'')+'"><div class="vph-skin-art">'+visual+'</div><div><strong>'+esc(item.name)+'</strong><small>'+ (active?'Equipped':item.eventOnly?'Event reward':item.id==='classic'||item.id==='standard'?'Standard':'Unlocked')+'</small></div>'+
  '<button type="button" data-vph-equip="'+esc(item.id)+'" '+(active?'disabled':'')+'>'+(active?'Equipped':'Equip')+'</button></article>';
 }).join('')+'</div></section>';
}
function profile(p){
 syncEclipseWins();
 const c=career(),ranked=Object.entries(c.classMs).sort((a,b)=>b[1]-a[1]);
 const gathered=save.viceAchievements?.gather;
 const achievements=window.ViceAchievements?.snapshot(save)||{};
 const medals=Object.values(achievements).filter(([v,t,tier])=>tier===undefined?v>=t:tier>0).length;
 const favourite=ranked.length&&typeof classes!=='undefined'?classes.find(x=>x.id===ranked[0][0])?.name:'';
 const fmt=v=>count(v).toLocaleString('en-GB');
 const statBody=(kind,label,value,extra='')=>'<span class="vph-stat-emblem">'+hubIcon(kind)+'</span><span class="vph-stat-copy"><small>'+label+'</small><strong '+extra+'>'+value+'</strong></span>';
 const stat=(kind,label,value,extra='')=>'<div class="vph-stat" data-vph-stat="'+kind+'">'+statBody(kind,label,value,extra)+'</div>';
 return '<section class="vph-section" data-pane="profile" aria-label="Career record">'+
 '<div class="vph-profile-line vph-alias-banner"><img class="vph-avatar" src="'+portrait()+'" alt=""><div class="vph-profile-name"><small>PLAYER ALIAS</small><strong>'+esc(save.name)+'</strong>'+
 '<div class="vph-quick-actions">'+button('name',hubIcon('name'),'class="vph-quick" aria-label="Edit name" title="Edit name"')+button('avatar',hubIcon('avatar'),'class="vph-quick" aria-label="Change picture" title="Change picture"')+'</div></div></div>'+
 '<div class="vph-profile-collection" aria-label="Owned cosmetics">'+button('collection-hq',wardrobeArt('hq')+'<span>HQ skins</span>')+button('collection-marches',wardrobeArt('march')+'<span>March skins</span>')+'</div>'+
 '<div class="vph-career-heading"><h3>Career record</h3><span class="vph-badge">LOCAL RECORD</span></div><div class="vph-grid vph-career">'+
 button('stats-power',statBody('power','Total power',fmt(typeof playerScore==='function'?playerScore():0))+'<span class="vph-stat-link">View breakdown ›</span>','class="vph-stat vph-power" data-vph-stat="power"')+stat('medals','Medals earned',fmt(medals))+(Object.keys(c.events).length?stat('events','Event wins',fmt(Object.keys(c.events).length)):'')+(Number.isFinite(gathered)?stat('supply','Resources gathered',fmt(gathered)):'')+
 (c.wins+c.losses>0&&Number.isFinite(c.virusLosses)?stat('loss','Viruses lost',fmt(c.virusLosses)):'')+(c.loginDays?stat('calendar','Login days',fmt(c.loginDays)):'')+
 '</div><details class="vph-career-details"><summary>More career details</summary><div class="vph-grid vph-career">'+(c.wins+c.losses?stat('battle','Battles won',fmt(c.wins))+stat('loss','Battles lost',fmt(c.losses)):'')+(favourite?stat('class','Most used class',esc(favourite)):'')+stat('clock','Active play time',duration(p.playMs),'data-vph-playtime')+stat('calendar',p.ageKnown?'Profile created':'Tracked since',date(p.since))+'</div></details>'+
 '<p class="vph-muted vph-career-note">Gathering counts Parts, Data and Cells brought back to HQ. Virus losses are from recorded World Map assaults. Logins count once per UTC day from when tracking started.</p></section>';
}
function breakdown(){
 const n=x=>count(x).toLocaleString('en-GB');
 const item=(title,value)=>'<div><dt>'+esc(title)+'</dt><dd>'+esc(value)+'</dd></div>';
 const c=career(),recorded=c.wins+c.losses;
 let rows='',note='';
 if(statsSection==='power'){
  const parts=typeof playerPowerBreakdown==='function'?playerPowerBreakdown():[];
  rows=parts.map(([label,value])=>item(label,n(value))).join('');
  if(parts.length)rows+=item('Total power',n(parts.reduce((sum,row)=>sum+row[1],0)));
  note='This is the score used for VICE’s Power rankings, not a squad’s attack damage.';
 }else if(statsSection==='battle'){
  if(recorded){rows=item('Victories',n(c.wins))+item('Defeats',n(c.losses))+item('Win rate',(c.wins/recorded*100).toFixed(1)+'%')+(Number.isFinite(c.virusLosses)?item('Viruses lost',n(c.virusLosses)):'');}
  note=recorded?'Settled World Map assaults that VICE has a record for.':'No settled World Map assaults recorded yet.';
 }else{
  if(typeof marchCapacityLabel==='function')rows+=item('March capacity',marchCapacityLabel());
  if(typeof constructionDuration==='function'&&typeof facilities!=='undefined'){
   const core=facilities.find(f=>f.id==='core');
   if(core&&level('core')<maxHq)rows+=item('Next Kernel Tower build',clockText(constructionDuration(core)));
  }
  if(typeof researchProjects==='function')rows+=item('Research projects running',n(researchProjects().length));
  if(typeof researchNodes!=='undefined'&&typeof researchGate==='function'&&typeof researchDuration==='function'){
   const ready=researchNodes.find(node=>!researchGate(node));
   if(ready)rows+=item(ready.name+' research',clockText(researchDuration(ready)));
  }
  note='Current capacity and queue estimates include bonuses active now. They don’t change work already in progress.';
 }
 return '<section class="vph-section" aria-labelledby="vphStatsTitle"><div class="vph-intro" data-pane="stats"><h3 id="vphStatsTitle">Stats breakdown</h3><p>Your ranking score, battle record and current operations.</p></div>'+
 '<div class="vph-slot-tabs vph-stats-tabs" role="group" aria-label="Stats views">'+[['power','Power'],['battle','Battles'],['operations','Operations']].map(([id,label])=>button('stats-'+id,label,'aria-pressed="'+(statsSection===id)+'"')).join('')+'</div>'+
 (rows?'<dl class="vph-breakdown">'+rows+'</dl>':'')+'<p class="vph-muted">'+esc(note)+'</p></section>';
}
function account(p){
 return group('Account & device','VICE currently saves to this browser. This isn’t a linked account.',
 row('Local Player ID','Unique to this save. Not shared across devices.','<div class="vph-id"><code>'+esc(p.id)+'</code>'+button('copy','Copy ID')+'</div>')+
 row('World','Port Meridian · Local session','<span class="vph-badge">LOCAL</span>')+
 row('Account linking','No provider or cloud sync connected.','<button disabled>Not available</button>')+
 row('Discord','A community invite hasn’t been set.','<button disabled>No invite</button>')+
 (globalThis.ViceDeviceHqKit?.active()?row('Device test access','Available on this installation.','<span class="vph-badge">ACTIVE</span>'):
 '<details class="vph-activation"><summary>Redeem device code</summary><form data-vph-device-code><label>Activation code <input name="code" type="password" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="37" required></label><button type="submit">Activate</button></form></details>')+
 '<div class="vph-danger"><h4>Local save controls</h4>'+
 row('Reset campaign','Start at HQ1 again. Keeps this Player ID, name, avatar and preferences.',button('reset','Reset campaign'))+
 row('Delete local profile','Remove this profile and its progress from this save slot.',button('delete','Delete profile'))+'</div>');
}
function options(){
 return group('Sound & graphics','Tune the game to your device.',
 toggle('music-toggle','Ambient music','Starts when you first tap the game. Switch off any time.',musicLevel()>0)+
 volume('music','Music volume','Set your preferred soundtrack volume.')+
 volume('effects','Sound effects','Button and Siege pulse cues.')+
 row('World-map graphics','Balanced uses a sharper world map. Battery saver lowers map resolution to reduce graphics load. Neither changes game speed.', '<label class="vph-control"><span class="vph-visually-hidden">World-map graphics</span><select data-vph-graphics><option value="balanced">Balanced</option><option value="battery"'+(prefs().graphics==='battery'?' selected':'')+'>Battery saver</option></select></label>'));
}
const alertsOn=id=>prefs().alerts?.[id]!==false;
function notifications(){
 return group('In-game alerts','Choose which badges appear in navigation. Rewards are still available inside each screen.',
 toggle('eventAlerts','Event reward badges','Show available event rewards on the Events button.',alertsOn('events'))+
 toggle('mailAlerts','Mail badges','Show unread in-game Mail in the Ops menu.',alertsOn('mail'))+
 toggle('opsAlerts','Daily mission badges','Show ready daily claims in the Ops menu.',alertsOn('ops')));
}
function gameplay(){
 return group('Gameplay','Change motion separately for travel and special events.',
 toggle('map','Map and HQ animations','Decorative motion in the world map and your HQ. Turning this off may save battery.',meridianMotionActive())+
 toggle('event','Event animations','Decorative motion in special events. Weekly Siege attacks resolve immediately with this off.',eventOn()));
}
function confirmation(){
 const reset=confirmMode==='reset',word=reset?'RESET':'DELETE';
 return group(reset?'Reset this campaign?':'Delete this local profile?',
 reset?'This erases only the active campaign in this browser. Your Player ID, name and preferences stay. The separate Vault ledger is unchanged.':'This erases the local Player ID, profile and progress in this browser. Other saves, devices and the separate Vault ledger aren’t affected.',
 '<form data-vph-confirm class="vph-danger"><label>Type <b>'+word+'</b> <input data-vph-confirm-text autocomplete="off" spellcheck="false" autocapitalize="characters" required></label><div class="vph-actions">'+button('cancel','Cancel')+'<button type="submit" disabled>'+(reset?'Reset campaign':'Delete profile')+'</button></div></form>');
}
function show(focus='',resetScroll=false){
 const p=initIdentity();
 const renderer={profile:()=>collection?collectionView():statsSection?breakdown():profile(p),account:()=>account(p),options,notifications,gameplay};
 const y=resetScroll?0:dialog.querySelector('.vph-pane')?.scrollTop||0;
 dialog.innerHTML='<div class="vph-shell"><header class="vph-header"><div class="vph-hero-copy"><small>VICE CITY / PLAYER ACCESS</small><h2 id="gameSettingsTitle">Player Hub</h2><p>Your profile, device and game preferences</p></div><form method="dialog"><button class="vph-close" autofocus aria-label="Close Player Hub"><svg aria-hidden="true" viewBox="0 0 36 36"><defs><linearGradient id="vphCloseMetal" x1="0" y1="0" x2="0.84" y2="1"><stop stop-color="#fff4da"/><stop offset=".32" stop-color="#ffe2aa"/><stop offset=".78" class="vph-close-metal-mid"/><stop offset="1" class="vph-close-metal-deep"/></linearGradient></defs><path d="M9.5 5.5 18 14l8.5-8.5 4 4L22 18l8.5 8.5-4 4L18 22l-8.5 8.5-4-4L14 18 5.5 9.5z" fill="url(#vphCloseMetal)"/><path d="m7.6 9.3 1.9-1.9 8.5 8.5 8.5-8.5M7.6 26.5l8-8.5" class="vph-close-edge" fill="none"/></svg></button></form></header>'+
 '<div class="vph-nav" role="navigation" aria-label="Player Hub sections">'+tabs.map(([id,label])=>'<button type="button" data-vph-tab="'+id+'" aria-pressed="'+(tab===id)+'" style="--vph-tab-art:url(assets/player-hub/tile-'+id+'.webp?v=30)"><span>'+label+'</span></button>').join('')+'</div>'+
 '<div class="vph-pane">'+(confirmMode?confirmation():renderer[tab]())+'</div>'+
 '<footer class="vph-actions"><a class="vice-build-log-link" href="changes.html" target="_blank" rel="noopener">Update Log · v0.69 ↗</a><span class="vph-status" role="status"></span></footer></div>';
 const pane=dialog.querySelector('.vph-pane');if(pane)pane.scrollTop=y;
 if(focus)dialog.querySelector(focus)?.focus({preventScroll:true});
}
function open(){
 if(!dialog.open){tab='profile';collection='';statsSection='';confirmMode='';show('',true);dialog.showModal();persist();}
}
function announce(value){const s=dialog.querySelector('.vph-status');if(s)s.textContent=value;}
function audioReady(){
 const C=window.AudioContext||window.webkitAudioContext;
 if(!C)return null;
 try{if(!audio){audio=new C();musicBus=audio.createGain();musicBus.gain.value=0;musicBus.connect(audio.destination);}}catch{return null;}
 if(audio.state==='suspended')audio.resume().catch(()=>{});
 return audio;
}
function tone(dest,freq,at,length,peak,type='sine',endFreq=0){
 const os=audio.createOscillator(),g=audio.createGain();os.type=type;
 os.frequency.setValueAtTime(freq,at);if(endFreq)os.frequency.exponentialRampToValueAtTime(endFreq,at+length);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(peak,at+Math.min(.3,length*.29));g.gain.exponentialRampToValueAtTime(.0001,at+length);
 os.connect(g);g.connect(dest);os.start(at);os.stop(at+length+.01);
}
function ambient(){
 if(!audio||document.hidden||!musicLevel())return;
 const parts=[[55,82.41,110,164.81],[49,73.42,98,146.83],[65.41,98,130.81,196],[46.25,69.3,92.5,138.6]];
 const at=audio.currentTime+.02,notes=parts[phrase++%parts.length];
 notes.forEach((f,i)=>tone(musicBus,f,at+i*.18,4.6+i*.15,.12/(i*.8+1)));
 tone(musicBus,notes[2]*3,at+1.8,1.2,.026);
}
function syncAudio(gesture=false){
 const volume=musicLevel();
 if(gesture&&(volume||prefs().effects))audioReady();
 if(!audio)return;
 musicBus.gain.setTargetAtTime(document.hidden?0:volume/720,audio.currentTime,.08);
 if(volume&&!document.hidden&&!musicTimer){ambient();musicTimer=setInterval(ambient,5000);}
 if((!volume||document.hidden)&&musicTimer){clearInterval(musicTimer);musicTimer=0;}
}
function sfx(kind='tap',gesture=false){
 const volume=clamp(Number(prefs().effects)||0,0,100);
 if(!volume||document.hidden||(gesture?!audioReady():!audio))return;
 tone(audio.destination,kind==='pulse'?136:420,audio.currentTime+.01,kind==='pulse'?.36:.12,volume/1450,'sine',kind==='pulse'?48:710);
}
function wipe(mode){
 const preserve=mode==='reset'?{playerHub:structuredClone(prefs()),name:save.name,viceAvatar:save.viceAvatar,meridianMotion:save.meridianMotion}:null;
 try{
  if(preserve)localStorage.setItem(gameKey,JSON.stringify({...preserve,classId:null,items:{},stamp:Date.now()}));
  else localStorage.setItem(gameKey,JSON.stringify({classId:null,name:'Rookie',items:{},stamp:Date.now(),newLocalProfile:true}));
 }catch{announce('Couldn’t change the local save. No progress has been reset.');return;}
 prestigeReloading=true;
 location.reload();
}
dialog.addEventListener('click',async e=>{
 const t=e.target.closest('[data-vph-tab]'),b=e.target.closest('[data-vph-action]');
 const slot=e.target.closest('[data-vph-slot]'),equip=e.target.closest('[data-vph-equip]');
 if(slot&&collection==='marches'){paintSlot=clamp(Number(slot.dataset.vphSlot)||0,0,2);show('[data-vph-slot="'+paintSlot+'"]');return;}
 if(equip&&collection){
  const id=equip.dataset.vphEquip,item=ownedSkins(collection).find(x=>x.id===id);
  if(!item)return;
  if(collection==='hq')save.hqSkin=id;else equipMarchSkin(id,paintSlot);
  persist();render();show('[data-vph-equip="'+id+'"]');announce(item.name+' equipped.');return;
 }
 if(t){tab=t.dataset.vphTab;collection='';statsSection='';confirmMode='';show('[data-vph-tab="'+tab+'"]',true);sfx('tap',true);return;}
 if(!b)return;
 const key=b.dataset.vphAction,p=prefs();
 if(['stats-power','stats-battle','stats-operations'].includes(key)){
  statsSection=key.slice(6);collection='';
  show('[data-vph-action="'+key+'"]',true);return;
 }
 if(key==='collection-hq'||key==='collection-marches'){
  collection=key.slice(11);paintSlot=0;statsSection='';show('[data-vph-tab="profile"]',true);return;
 }
 if(key==='name'||key==='avatar'){
  childFocus=key;
  if(key==='name'){$('alias').setCustomValidity('');$('alias').value=save.name;$('profile').showModal();}
  else window.ViceAvatarPicker?.open?.(save,b);
  return;
 }
 if(key==='copy'){
  try{await navigator.clipboard.writeText(p.id);announce('Player ID copied.');}catch{announce('Copy isn’t available here. You can select the Player ID.');}
  return;
 }
 if(key==='reset'||key==='delete'){
  confirmMode=key;
  show('[data-vph-action="cancel"]',true);
  return;
 }
 if(key==='cancel'){
  const prior=confirmMode;
  confirmMode='';
  show('[data-vph-action="'+prior+'"]',true);
  return;
 }
 if(key==='music-toggle'){
  const current=musicLevel();
  if(current>0){p.lastMusicVolume=current;p.music=0;}
  else p.music=clamp(Number(p.lastMusicVolume)||100,5,100);
  syncAudio(true);
 }
 if(key==='map'){save.meridianMotion=!meridianMotionActive();refreshMeridianMotion();}
 if(key==='event')window.ViceEventMotion?.set?.(!eventOn());
 const alertNames={eventAlerts:'events',mailAlerts:'mail',opsAlerts:'ops'};
 if(alertNames[key]){(p.alerts??={})[alertNames[key]]=!alertsOn(alertNames[key]);refreshNavBadges();}
 persist();show('[data-vph-action="'+key+'"]');sfx('tap',true);
});
dialog.addEventListener('input',e=>{
 const el=e.target;
 if(el.matches('[data-vph-confirm-text]'))el.form.querySelector('[type=submit]').disabled=el.value!==(confirmMode==='reset'?'RESET':'DELETE');
 if(el.dataset.vphVolume&&['music','effects'].includes(el.dataset.vphVolume)){
  prefs()[el.dataset.vphVolume]=clamp(Number(el.value)||0,0,100);
  el.parentElement.querySelector('output').textContent=el.value+'%';
  if(el.dataset.vphVolume==='music'){
   if(prefs().music>0)prefs().lastMusicVolume=prefs().music;
   const sw=dialog.querySelector('[data-vph-action="music-toggle"]');
   if(sw){sw.textContent=musicLevel()?'On':'Off';sw.setAttribute('aria-checked',String(musicLevel()>0));}
  }
  syncAudio(true);persist();
 }
});
dialog.addEventListener('change',e=>{
 if(e.target.dataset.vphVolume==='effects')sfx('tap',true);
 if(e.target.matches('[data-vph-graphics]')){prefs().graphics=e.target.value==='battery'?'battery':'balanced';resize();persist();}
});
dialog.addEventListener('submit',async e=>{
 if(!e.target.matches('[data-vph-device-code]'))return;
 e.preventDefault();
 const f=e.target,submit=f.querySelector('[type=submit]');
 submit.disabled=true;
 const ok=await globalThis.ViceDeviceHqKit?.activate(f.elements.namedItem('code').value);
 if(!ok){submit.disabled=false;announce('That code could not be activated.');return;}
 show();announce('HQ10 Test Boost is ready in Inventory.');
});
dialog.addEventListener('submit',e=>{
 if(!e.target.matches('[data-vph-confirm]'))return;
 e.preventDefault();
 if(confirmMode&&e.target.querySelector('input').value===(confirmMode==='reset'?'RESET':'DELETE'))wipe(confirmMode);
});
document.addEventListener('close',e=>{
 if(dialog.open&&['profile','viceAvatarDialog'].includes(e.target.id)&&childFocus){const f=childFocus;childFocus='';show('[data-vph-action="'+f+'"]');}
},true);
document.getElementById('hudSettings').addEventListener('click',open);
for(const e of ['pointerdown','pointerup','keydown'])document.addEventListener(e,()=>{lastInput=Date.now();syncAudio(true);},{passive:true});
document.addEventListener('click',e=>{if(!e.target.closest('#gameSettingsDialog')&&e.target.closest('button')&&!e.target.closest('[data-siege-attack]'))sfx();});
document.addEventListener('visibilitychange',()=>{lastTick=Date.now();if(!document.hidden){lastInput=lastTick;recordLogin();}syncAudio();});
window.addEventListener('pagehide',()=>{clock();if(!prestigeReloading)persist();});
setInterval(clock,10000);
window.VicePlayerHub={open,sfx,alertsOn,recordBattle,recordEventWin};
initIdentity();career();recordLogin();
})();
