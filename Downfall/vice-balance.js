/* Vice balance foundation v1. Pure functions; no save or UI side effects. */
(function(root){
'use strict';
const hqMinutes=Object.freeze([3,5,10,20,45,90,180,360,720,1080,1440,1800,2160,2880,3600,4320,5760,7200,8640,11520]);
const finite=(n,f=0)=>Number.isFinite(Number(n))?Number(n):f;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const level=n=>clamp(Math.floor(finite(n,1)),1,20);
function duration(hq,kind='hq',speed=0,multiplier=1){
 const factors={hq:1,facility:.4,research:.28};
 if(!Object.prototype.hasOwnProperty.call(factors,kind))throw new Error('Unknown timer kind');
 return Math.max(1000,Math.round(hqMinutes[level(hq)-1]*60000*factors[kind]*clamp(finite(multiplier,1),.01,100)/(1+clamp(finite(speed),0,500)/100)));
}
function stats(base,sources=[]){
 const out={};
 for(const [key,value] of Object.entries(base)){
 const bonus=sources.reduce((sum,source)=>sum+finite(source?.[key]),0);
 out[key]=Math.max(0,finite(value)*(1+clamp(bonus,-90,1000)/100));
 }
 return out;
}
function winChance(own,enemy){
 const ratio=Math.max(1,finite(own))/Math.max(1,finite(enemy));
 return clamp(1/(1+Math.exp(-4*Math.log(ratio))),.02,.98);
}
function reward(base,hq,targetTier,challenge=1){
 const tier=level(targetTier), player=level(hq);
 return Math.max(0,Math.round(Math.max(0,finite(base))*Math.pow(1.18,tier-1)*clamp(finite(challenge,1),.25,3)*Math.max(.1,Math.pow(.8,Math.max(0,player-tier-2)))));
}
root.ViceBalance=Object.freeze({version:1,hqMinutes,level,duration,stats,winChance,reward});
})(typeof globalThis!=='undefined'?globalThis:this);
