/* Shared visual wrappers for the private-preview objective screens. */
(()=>{
'use strict';
const design={
 daily:['Daily operations','Daily Missions','Finish tasks before 00:00 UTC.','assets/events/daily.webp'],
 hq:['Headquarters progression','HQ Path','Upgrade the Kernel Tower to unlock the next districts.','assets/interface/campaign-art-0c4eccb1eb.webp'],
 contracts:['Meridian field work','Contracts','Choose a contract by HQ level and collect the rewards as you go.','assets/events/trade-banner.webp'],
 milestones:['Long-term progress','Milestones','Review HQ chapters and equipment achievements.','assets/events/vault-banner.webp'],
 inbox:['Operator communications','Breakwater Dispatch','Review reports and collect reward attachments.','assets/alliance/relay.webp'],
 message:['Breakwater Dispatch','Message','Secure transmission','assets/alliance/relay.webp']
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function banner(kind,metadata='',title=''){
 const [eyebrow,defaultTitle,description,art]=design[kind];
 return '<header class="vr-objective-hero" data-vr-banner="'+kind+'" style="--vr-art:url('+art+')"><div><span class="vr-eyebrow">'+eyebrow+'</span><h2>'+esc(title||defaultTitle)+'</h2><p>'+description+'</p>'+(metadata?'<span class="vr-objective-state">'+esc(metadata)+'</span>':'')+'</div></header>';
}
function page(kind,markup,metadata='',title=''){
 if(!Object.hasOwn(design,kind))return markup;
 return '<section class="vr-objectives" data-vr-page="'+kind+'">'+banner(kind,metadata,title)+markup+'</section>';
}
window.ViceRoadmapObjectives={page};
})();
