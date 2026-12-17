(()=>{
'use strict';
let dialog, model, draft=0;
const titleId='viceAvatarTitle';
const names={22:'Blackglass Harbinger',23:'Eclipse Oracle'};
const valid=(value,s)=>Number.isInteger(value)&&value>=1&&(value<=21||Boolean(names[value]&&s?.blackglass?.avatars?.includes(value)))?value:0;
const current=s=>valid(s?.viceAvatar,s);
const portrait=id=>names[id]?'assets/blackglass-eclipse/'+(id===22?'harbinger':'oracle')+'.webp':id?'assets/vice-hud/avatars/'+String(id).padStart(2,'0')+'.webp':'assets/vice-hud/profile.webp';
const harbingerMarkup=()=>'<picture class="va-harbinger-frame" aria-hidden="true"><source media="(prefers-reduced-motion: no-preference)" srcset="assets/blackglass-eclipse/harbinger-signal-loop.png"><img class="va-avatar-thumb va-harbinger-portrait" src="'+portrait(22)+'" alt="" width="46" height="46"></picture>';
function sync(s){
 const control=document.getElementById('hudProfile');
 if(!control)return;
 const id=current(s);
 const motion=control.querySelector('.va-harbinger-frame');
 if(id===22&&!motion){
  control.insertAdjacentHTML('beforeend',harbingerMarkup());
 }else if(id!==22&&motion){
  motion.remove();
 }
 if(control.dataset.viceAvatar===(id?String(id):undefined))return;
 if(id){
  control.dataset.viceAvatar=String(id);
  control.style.setProperty('--va-avatar-image','url("'+new URL(portrait(id),document.baseURI).href+'")');
 }else{
  delete control.dataset.viceAvatar;
  control.style.removeProperty('--va-avatar-image');
 }
}
function choice(id){
 const label=names[id]||(id===21?'Operator banner portrait':id?'Avatar '+String(id).padStart(2,'0'):'Default portrait');
 const thumb='<img class="va-avatar-thumb" src="'+portrait(id)+'" alt="" width="46" height="46">';
 return '<button type="button" data-vice-avatar-choice="'+id+'" class="va-avatar-choice" aria-label="'+label+'" aria-pressed="'+(draft===id)+'">'+(id===22?harbingerMarkup():thumb)+'</button>';
}
function open(s,target){
 model=s;draft=current(s);
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='viceAvatarDialog';dialog.setAttribute('aria-labelledby',titleId);
  dialog.addEventListener('close',()=>document.querySelector('[data-vice-avatar-open]')?.focus());
  dialog.addEventListener('click',event=>{
   if(event.target===dialog){dialog.close();return;}
   const choiceButton=event.target.closest('[data-vice-avatar-choice]');
   if(choiceButton){
    const id=+choiceButton.dataset.viceAvatarChoice;
    draft=valid(id,model);
    for(const button of dialog.querySelectorAll('[data-vice-avatar-choice]'))button.setAttribute('aria-pressed',String(button===choiceButton));
   }else if(event.target.closest('[data-vice-avatar-cancel]'))dialog.close();
   else if(event.target.closest('[data-vice-avatar-save]')){
    if(draft)model.viceAvatar=draft;else delete model.viceAvatar;
    if(typeof persist==='function')persist();
    sync(model);dialog.close();
    if(typeof render==='function')render();
    document.querySelector('[data-vice-avatar-open]')?.focus();
   }
  });
  document.body.append(dialog);
 }
 const standard=[0,21,...Array.from({length:16},(_,i)=>i+1)];
 if(draft>=17&&draft<=20)standard.push(draft); // Keep a previously equipped portrait selectable.
 const event=[...new Set(s?.blackglass?.avatars||[])].filter(id=>names[id]);
 const groups='<div class="va-avatar-body"><section aria-labelledby="viceStandardAvatars"><h3 id="viceStandardAvatars">Standard avatars</h3><div class="va-avatar-grid">'+standard.map(choice).join('')+'</div></section>'+
 '<section class="va-avatar-event" aria-labelledby="viceEventAvatars"><h3 id="viceEventAvatars"><span aria-hidden="true">✦</span> Event avatars</h3>'+(event.length?'<div class="va-avatar-grid">'+event.map(choice).join('')+'</div>':'<p>Avatars you earn from events will appear here.</p>')+'</section></div>';
 dialog.innerHTML='<header class="va-avatar-head"><div><small>OPERATOR IDENTITY</small><h2 id="'+titleId+'">Choose an avatar</h2></div><button type="button" data-vice-avatar-cancel aria-label="Close avatar picker">×</button></header>'+groups+'<footer class="va-avatar-actions"><button type="button" data-vice-avatar-cancel>Cancel</button><button type="button" data-vice-avatar-save>Save avatar</button></footer>';
 dialog.showModal();dialog.querySelector('[aria-pressed="true"]')?.focus();
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest?.('[data-vice-avatar-open]');
 if(!trigger||typeof save==='undefined')return;
 event.preventDefault();event.stopPropagation();open(save,trigger);
},true);
function init(){if(typeof save!=='undefined')sync(save);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.ViceAvatarPicker={sync,open};
})();
