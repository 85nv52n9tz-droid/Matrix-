(function(root){
'use strict';
const backSymbol=/^[‹❮←⟵«]$/u;
const closeSymbol=/^[×✕✖⨉]$/u;
function identify({text='',label='',title='',dismiss=false}={}){
 const visible=text.trim(),name=(label||title||'').trim();
 if(/^close(?:\s|$)/i.test(name)||closeSymbol.test(visible)||dismiss&&/^(?:x|close)$/i.test(visible))return {kind:'close',iconOnly:!visible||closeSymbol.test(visible)||/^x$/i.test(visible)};
 if(/^back(?:\s|$)/i.test(name)||backSymbol.test(visible)||/^(?:[‹❮←⟵«]\s*)?back(?:\s|$)/i.test(visible))
  return {kind:'back',iconOnly:!visible||backSymbol.test(visible)};
 return null;
}
if(typeof module!=='undefined'&&module.exports){module.exports={identify};return;}
const doc=root.document;if(!doc||!root.MutationObserver)return;
function decorate(button){
 const art=button.querySelector(':scope > .vr-nav-glyph');
 if(art)return;
 const info=identify({text:button.textContent,label:button.getAttribute('aria-label'),title:button.title,dismiss:button.value==='close'||button.matches('[data-research-close],[data-fs-close],[data-cc-close],[data-sector-dismiss],.close')});
 if(!info)return;
 const {kind,iconOnly}=info;
 button.dataset.vrNavControl=kind;
 button.dataset.vrNavIconOnly=String(iconOnly);
 if(iconOnly&&!button.getAttribute('aria-label'))button.setAttribute('aria-label',kind==='close'?'Close':'Back');
 if(!iconOnly&&kind==='back'){
  const lead=button.firstChild;
  if(lead?.nodeType===3)lead.nodeValue=lead.nodeValue.replace(/^\s*[‹❮←⟵«]\s*/u,'');
 }
 const icon=doc.createElement('img');icon.className='vr-nav-glyph';icon.src='assets/nav-command/glyph-'+kind+'.svg';icon.alt='';
 icon.setAttribute('aria-hidden','true');icon.draggable=false;button.prepend(icon);
}
function visit(node){
 if(node.nodeType!==1||node.matches('.vr-nav-glyph'))return;
 if(node.matches('button'))decorate(node);
 else for(const button of node.querySelectorAll('button'))decorate(button);
}
function start(){
 visit(doc.body);
 new root.MutationObserver(records=>{
  const pressed=new Set();
  for(const record of records){
   if(record.target.matches?.('button'))pressed.add(record.target);
   for(const node of record.addedNodes)visit(node);
  }
  for(const button of pressed)decorate(button);
 }).observe(doc.body,{subtree:true,childList:true});
}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(typeof window!=='undefined'?window:globalThis);
