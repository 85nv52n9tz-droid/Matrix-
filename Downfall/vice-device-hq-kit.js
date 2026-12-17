/* Local device test entitlement. The activation phrase is never shipped. */
(()=>{
'use strict';
const key='vice-device-hq10-test-access-v1';
const expected='ee31bd7e2da86569aa2ac1a53df16f856b76dd2b80b04db60ee134f0e8cd8418';
const ids=['core','salvage','server','cells','lab','bunks','yard'];
let enabled=false;
async function verified(value){
 const code=String(value??'').trim().toUpperCase();
 if(!/^VICE-[A-F0-9]{32}$/.test(code)||!globalThis.crypto?.subtle)return false;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')===expected;
}
async function restore(){
 try{enabled=await verified(localStorage.getItem(key));}catch{enabled=false;}
 return enabled;
}
async function activate(value){
 try{
  if(!await verified(value))return false;
  localStorage.setItem(key,String(value).trim().toUpperCase());
  enabled=true;
  return true;
 }catch{return false;}
}
function blocked(save,busy){
 if(!enabled)return 'Test access required';
 if(!save?.classId)return 'Start your campaign first';
 if(save.prestige||Number(save.levels?.core)>10)return 'Already past HQ10';
 if(ids.every(id=>Number(save.levels?.[id])>=10))return 'Campus already at HQ10';
 return busy?'Wait for construction':'';
}
function apply(save,busy){
 if(blocked(save,busy))return false;
 for(const id of ids)save.levels[id]=Math.max(10,Number(save.levels[id])||0);
 return true;
}
globalThis.ViceDeviceHqKit=Object.freeze({ready:restore(),active:()=>enabled,activate,blocked,apply});
})();
