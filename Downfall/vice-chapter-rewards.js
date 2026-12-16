(function(root){
'use strict';
function bonus(hq,track,step){
 const h=Number(hq)||0;
 if(h<11)return {};
 const amounts=track==='monthly'&&step===4?[3,2]:track==='vault'?[2,1]:track==='circuit-mining'&&step>=1&&step<=3?[1,1]:[];
 const [nullglass,helixCrystal]=amounts;
 return {...(nullglass?{nullglass}:{}),...(h>=21&&helixCrystal?{helixCrystal}:{})};
}
function labels(r){return [...(r?.nullglass?[[r.nullglass,'Nullglass']]:[]),...(r?.helixCrystal?[[r.helixCrystal,'Helix Crystal'+(r.helixCrystal===1?'':'s')]]:[])];}
function describe(r){const a=labels(r);return a.length?' · '+a.map(([n,s])=>n+' '+s).join(' · '):'';}
function grant(r){
 if(!r||typeof level!=='function')return;
 if(level('core')>=11&&Number.isSafeInteger(r.nullglass)&&r.nullglass>0)refineryState().balance+=r.nullglass;
 if(level('core')>=21&&Number.isSafeInteger(r.helixCrystal)&&r.helixCrystal>0)helix.grant(save,r.helixCrystal);
}
const api=Object.freeze({bonus,labels,describe,grant});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ViceChapterRewards=api;
})(globalThis);
