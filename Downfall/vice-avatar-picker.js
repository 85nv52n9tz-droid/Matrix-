(()=>{
'use strict';
let dialog, model, draft=0;
const titleId='viceAvatarTitle';
const valid=value=>Number.isInteger(value)&&value>=1&&value<=21?value:0;
const current=s=>valid(s?.viceAvatar);
const portrait=id=>id?'assets/vice-hud/avatars/'+String(id).padStart(2,'0')+'.webp':'assets/vice-hud/profile.webp';
function sync(s){
 const control=document.getElementById('hudProfile');
 if(!control)return;
 const id=current(s);
 if(id){
  control.dataset.viceAvatar=String(id);
  control.style.setProperty('--va-avatar-image','url("'+new URL(portrait(id),document.baseURI).href+'")');
 }else{
  delete control.dataset.viceAvatar;
  control.style.removeProperty('--va-avatar-image');
 }
}
function choice(id){
 const label=id===21?'Operator banner portrait':id?'Avatar '+String(id).padStart(2,'0'):'Default portrait';
 return '<button type="button" data-vice-avatar-choice="'+id+'" class="va-avatar-choice" aria-label="'+label+'" aria-pressed="'+(draft===id)+'"><img class="va-avatar-thumb" src="'+portrait(id)+'" alt="" width="46" height="46"></button>';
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
    draft=valid(id);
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
 dialog.innerHTML='<header class="va-avatar-head"><div><small>OPERATOR IDENTITY</small><h2 id="'+titleId+'">Choose an avatar</h2></div><button type="button" data-vice-avatar-cancel aria-label="Close avatar picker">×</button></header><div class="va-avatar-grid">'+[0,21,...Array.from({length:20},(_,i)=>i+1)].map(choice).join('')+'</div><footer class="va-avatar-actions"><button type="button" data-vice-avatar-cancel>Cancel</button><button type="button" data-vice-avatar-save>Save avatar</button></footer>';
 dialog.showModal();dialog.querySelector('[aria-pressed="true"]')?.focus();
}
document.addEventListener('click',event=>{
 const trigger=event.target.closest?.('[data-vice-avatar-open]');
 if(!trigger||typeof save==='undefined')return;
 event.preventDefault();event.stopPropagation();open(save,trigger);
},true);
function init(){if(typeof save!=='undefined')sync(save);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.ViceAvatarPicker={sync};
})();
