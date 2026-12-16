/* Helix Age: Chapter Two uses the existing campaign save and queues. */
(()=>{
 'use strict';
 const MIN=21,MAX=30;
 const names=['Shardkeeper Mantis','Hexglass Anomaly','Oblique Proxy','Redshift Seraph','Thorned Mirror','Recursive Leviathan','Fractal Hunger','The Blind Compiler','Kaleidoscope Warden','Helix Overmind'];
 const themes=['Shard Landing','Quartz Gate','Oblique Relay','Redshift Breach','Mirror Vault','Recursive Hollow','Fractal Ruins','Blind Stack','Prism Citadel','Helix Core'];
 const fields=['Glass Nursery','Bastion Foundry','Relay Spire'];
 const desired=['Glass','Bastion','Relay Spire'];
 const active=save=>Boolean(save?.prestige&&Number(save.levels?.core)>=20&&save.worldBossState?.defeated?.['city-boss-20']);
 const stock=save=>Math.max(0,Math.floor(Number(save.helix?.crystals)||0));
 const state=save=>(save.helix??={version:1,crystals:0});
 const grant=(save,amount)=>{
  const n=Math.floor(Number(amount));
  if(!active(save)||!Number.isFinite(n)||n<=0)return 0;
  state(save).crystals=stock(save)+n;
  return n;
 };
 const welcome=save=>{if(!active(save)||save.helix?.welcome)return 0;state(save).welcome=true;return grant(save,5);};
 const spend=(save,amount)=>{
  if(!active(save)||!Number.isInteger(amount)||amount<=0||stock(save)<amount)return false;
  state(save).crystals=stock(save)-amount;
  return true;
 };
 const stage=rank=>Math.max(0,Math.min(9,rank-MIN));
 const fieldIds=rank=>['helix-probe-'+rank,'helix-shunt-'+rank];
 const route=(save,rank)=>fieldIds(rank).map(id=>Boolean(save.cleared?.[id]));
 const crystalCost=(id,rank)=>rank>=MIN?(id==='core'?4+Math.floor(stage(rank)/3):1):0;
 const glassCost=(id,rank)=>rank>=MIN?(id==='core'?3+Math.floor(stage(rank)/4):1):0;
 const normalCost=(id,current,base)=>{
  const station=['synapse','aegis','loom','dynamo'].includes(id),next=station?current+({synapse:11,aegis:11,loom:11,dynamo:15}[id]):current+1;
  const a=stage(next),f=id==='core'?1.6:station?.85:1;
  const targets=[187000,121000,8150].map((x,i)=>Math.round(x*(1+a*.075)*f*(.78+.22*base[i]/Math.max(1,base[0]))));
  return next>=MIN?targets:null;
 };
 const seconds=(id,current)=>{
  const station=['synapse','aegis','loom','dynamo'].includes(id),next=station?current+({synapse:11,aegis:11,loom:11,dynamo:15}[id]):current+1;
  if(next<MIN)return 0;
  return (id==='core'?1150:station?760:580)+stage(next)*(id==='core'?80:39);
 };
 const ageResearch=[
  ['helix-spectrum','Spectrum Decoder',21,'Boosts damage against Helix field targets and bosses.','helixAttack',.08],
  ['helix-veil','Ghost Veil',23,'Reduces expected Helix combat losses; works alongside your other protection.','helixWard',.07],
  ['helix-extraction','Vein Extractor',25,'Increases regular resources from native Helix mines.','helixMining',.12],
  ['helix-splitter','Fractal Splitter',28,'Boosts damage against Helix field targets and bosses.','helixAttack',.10]
 ];
 const insurance=(save,node)=>node.helixBoss?(route(save,node.core).filter(Boolean).length===2?.86:.96):1;
 const closed=(save,node)=>node.helixAge&&!active(save)?'Finish the Obsidian Sovereign at HQ 20':
  node.helixBoss&&!route(save,node.core).some(Boolean)?'Clear either Helix relay in this district first':'';
 const trainingScalar=(virus,lab)=>lab>=MIN?1+Math.min(.32,(lab-20)*(.032+(virus==='ghost'?.002:0))):1;
 const layout=(columns,rows)=>Array.from({length:10},(_,i)=>{
  const y=i<5?1:rows-2,x=Math.round(1+(i%5)*(columns-3)/4);
  return {x,y,index:y*columns+x};
 });
 const makeNodes=(columns,rows,w,h)=>layout(columns,rows).flatMap(({x,y,index:sector},i)=>{
  const core=i+MIN,match=i%3,reward=[135000+14000*i,95000+9500*i,7300+725*i,1700+i*350],root={sector,core,level:core,soloField:true,helixAge:true};
  const point=(x0,y0)=>({x:x*w+x0,y:y*h+y0});
  return [
   {...root,...point(w*.30,h*.30),id:fieldIds(core)[0],name:themes[i]+' · Signal Probe',kind:match,helixRoute:0,defense:9900+i*1040,reward,text:'Break the signal probe or the shield shunt to expose the district boss. Clear both to cut its defense further. Scan to identify this relay’s virus counters.'},
   {...root,...point(w*.65,h*.27),id:fieldIds(core)[1],name:themes[i]+' · Shield Shunt',kind:(match+1)%3,helixRoute:1,defense:10600+i*1100,reward,text:'Sever the shield shunt or the signal probe to expose the boss. Clear both to cut its defense further. This relay uses a different virus counter.'},
   {...root,...point(w*.52,h*.55),id:'city-boss-'+core,name:names[i],kind:(match+2)%3,helixBoss:true,cityBoss:true,boss:true,model:(i+3)%8,defense:13700+i*1700+Math.max(0,i-1)**2*520,reward:reward.map(n=>Math.round(n*2.5)),text:'Helix Age world boss. Clear either relay first. Train stronger lab hardware or research Helix protocols if your scanned squad damage falls short.'},
   {...root,...point(w*.77,h*.73),id:'helix-vein-'+core,name:themes[i]+' · Crystal Vein',kind:(match+1)%3,defense:4500+i*625,stock:[28000+i*2850,19000+i*1870,1500+i*150],text:'Mine a protected Helix seam for regular supplies and a once-per-day Helix Crystal reward per vein.'}
  ];
 });
 const collectField=(save,node)=>node.helixRoute!==undefined&&!save.cleared?.[node.id]?grant(save,node.helixRoute?5:4):0;
 const collectBoss=(save,node,already)=>node.helixBoss&&!already?grant(save,10):node.core===20?welcome(save):0;
 const collectMine=(save,node,date)=>{
  if(!active(save)||!node?.id?.startsWith('helix-vein-')||!/^\d{4}-\d{2}-\d{2}$/.test(date))return 0;
  // Bound the saved map to ten vein IDs and use the actual march return date.
  if(!/^helix-vein-(2[1-9]|30)$/.test(node.id))return 0;
  const record=state(save).veins??={};
  if((record[node.id]||'')>=date)return 0;
  record[node.id]=date;
  return grant(save,2);
 };
 const theme=rank=>[themes[stage(rank)],'#95ffe4','M12 2l8 5v10l-8 5-8-5V7zm0 0v20M4 7l8 5 8-5'];
 window.ViceHelix=Object.freeze({MIN,MAX,names,themes,fields,desired,active,stock,grant,welcome,spend,stage,route,crystalCost,glassCost,normalCost,seconds,ageResearch,insurance,closed,trainingScalar,makeNodes,collectField,collectBoss,collectMine,theme});
})();
