/* World Map event clock: display the same UTC day boundary events use. */
(function(root){
'use strict';
const shortDate=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
const fullDate=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'});
const pad=n=>String(n).padStart(2,'0');
function clockParts(at){
 const d=new Date(at);
 const digital=pad(d.getUTCHours())+':'+pad(d.getUTCMinutes());
 return {digital,date:shortDate.format(d),label:digital+' UTC · '+fullDate.format(d),iso:d.toISOString()};
}
function install(doc,now=()=>Date.now(),schedule=root.setInterval?.bind(root)){
 const clock=doc.getElementById('viceMapClock');
 if(!clock)return;
 const time=clock.querySelector('.vice-map-clock-time'),date=clock.querySelector('.vice-map-clock-date');
 let lastMinute;
 function refresh(){
  const at=now(),minute=Math.floor(at/60000);
  if(minute===lastMinute)return;
  lastMinute=minute;
  const read=clockParts(minute*60000);
  time.textContent=read.digital;date.textContent=read.date;
  clock.dateTime=read.iso;
  clock.title=read.label;
  clock.setAttribute('aria-label',read.label);
 }
 refresh();doc.addEventListener('visibilitychange',refresh);
 schedule?.(refresh,1000);
}
if(typeof module==='object'&&module.exports)module.exports={clockParts,install};
else install(root.document);
})(globalThis);
