/* Render the shared product catalogue and the approved, data-only document registry. */
(() => {
 const search=document.getElementById('coa-search'),grid=document.getElementById('coa-grid'),count=document.getElementById('coa-count');
 const clear=document.getElementById('coa-clear'),empty=document.getElementById('coa-empty'),availability=document.getElementById('coa-available-only');
 const filters=[...document.querySelectorAll('.coa-filter')];
 const categories={grain:'Grains',protein:'Protein',additives:'Additives'};
 const reportDialog=document.getElementById('coa-report-dialog');
 const reportTitle=document.getElementById('coa-report-title'),reportContent=document.getElementById('coa-report-content');
 let category='all',previousFocus=null,previousOverflow='';
 const initial=new URLSearchParams(location.search).get('material');
 if(initial)search.value=initial;
 const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const link=(text,url,cls)=>{const a=el('a',cls,text);a.href=url;return a;};
 const displayName=p=>p.name==='TOXIN BLINDER'?'TOXIN BINDER':p.name;
 const getDocuments=p=>Array.isArray(coaDocuments[p.name])?coaDocuments[p.name]:[];
 function requestLink(product){
    const a=link('Request batch COA ↗','https://wa.me/2348050232371?text='+encodeURIComponent('Hello JT Essentials Limited, I would like to request the Certificate of Analysis for '+displayName(product)+'. Please share the available batch-specific analysis document.'));
    a.target='_blank';a.rel='noopener';return a;
 }
 function createReport(doc){
    const report=el('section','coa-report-item');
    report.append(el('h3',null,doc.title||'Laboratory analysis report'));
    if(doc.thirdParty)report.append(el('div','coa-report-label third-party','Third-party reference'));
    const details=el('dl','coa-report-details');
    [['Issuer / source',doc.issuer],['Report date',doc.date],['Lab / sample reference',doc.reference],['Batch number',doc.batch],['Pages',doc.pages]].forEach(([label,value])=>{
       if(value!==undefined&&value!==null&&value!=='')details.append(el('dt',null,label),el('dd',null,String(value)));
    });
    report.append(details);
    if(doc.note)report.append(el('p','coa-report-note'+(doc.warning||doc.thirdParty?' caution':''),doc.note));
    const buttons=el('div','coa-report-actions');
    const view=link('View original PDF ↗',doc.file,'coa-primary');view.target='_blank';view.rel='noopener';
    const download=link('Download PDF',doc.file,'coa-download');download.setAttribute('download','');
    buttons.append(view,download);report.append(buttons);return report;
 }
 function openReports(product,trigger){
    const docs=getDocuments(product);if(!docs.length)return;
    reportTitle.textContent=displayName(product);
    reportContent.replaceChildren(...docs.map(createReport));
    previousFocus=trigger;previousOverflow=document.body.style.overflow;
    if(typeof reportDialog.showModal==='function'){reportDialog.showModal();}else{reportDialog.setAttribute('open','');reportDialog.classList.add('coa-dialog-fallback');}
    document.body.style.overflow='hidden';
    document.getElementById('coa-close-report').focus();
 }
 function releaseReport(){document.body.style.overflow=previousOverflow;if(previousFocus)previousFocus.focus();}
 function closeReport(){if(typeof reportDialog.close==='function'){reportDialog.close();}else{reportDialog.removeAttribute('open');reportDialog.classList.remove('coa-dialog-fallback');releaseReport();}}
 document.getElementById('coa-close-report').addEventListener('click',closeReport);
 document.getElementById('coa-close-report-bottom').addEventListener('click',closeReport);
 reportDialog.addEventListener('click',e=>{if(e.target===reportDialog)closeReport();});
 reportDialog.addEventListener('close',releaseReport);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&reportDialog.classList.contains('coa-dialog-fallback'))closeReport();});
 function createCard(product){
    const card=el('article','coa-card');
    const image=el('button','jt-image-trigger');image.type='button';image.dataset.image='images/'+product.img;image.dataset.title=displayName(product);image.setAttribute('aria-label','View full-size image of '+displayName(product));
    const img=el('img');img.src='images/optimized/'+product.img+'.webp';img.alt=displayName(product);img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.src='images/'+product.img;},{once:true});
    const expand=el('span','jt-image-hint','⤢');expand.setAttribute('aria-hidden','true');image.append(img,expand);
    const body=el('div','coa-card-body');body.append(el('span','coa-category',categories[product.cat]),el('h3',null,displayName(product)));
    const docs=getDocuments(product),thirdParty=docs.length>0&&docs.every(doc=>doc.thirdParty);
    const state=el('div','coa-state'+(docs.length&&!thirdParty?' available':''),thirdParty?'Reference report available':docs.length?docs.length+' '+(docs.length===1?'report':'PDF versions')+' available':'Request COA');body.append(state);
    if(docs.some(doc=>doc.warning))body.append(el('span','coa-card-note','Review report qualifications'));
    if(thirdParty)body.append(el('span','coa-card-note','Not issued to JT Essentials'));
    const actions=el('div','coa-card-action');
    if(docs.length){
      const view=el('button','coa-doc-link',docs.length>1?'View analysis reports':'View analysis report');
      view.type='button';view.addEventListener('click',()=>openReports(product,view));actions.append(view);
      if(docs.length===1){const download=link('Download PDF',docs[0].file,'coa-card-download');download.setAttribute('download','');actions.append(download);}
    }
    actions.append(requestLink(product));body.append(actions);card.append(image,body);return card;
 }
 // Reports first, retaining original source order within each availability group.
 const sorted=[...products].sort((a,b)=>Number(getDocuments(b).length>0)-Number(getDocuments(a).length>0));
 const cards=sorted.map(p=>({product:p,node:createCard(p)}));
 grid.append(...cards.map(c=>c.node));
 const withReports=products.filter(p=>getDocuments(p).length).length,docCount=products.reduce((n,p)=>n+getDocuments(p).length,0);
 document.getElementById('coa-register-note').textContent=withReports+' materials with '+docCount+' available PDF documents. Other materials can be requested directly.';
 function render(){
    const query=search.value.trim().toLowerCase();
    let visible=0;
    cards.forEach(({product,node})=>{const matches=(category==='all'||product.cat===category)&&(!availability.checked||getDocuments(product).length>0)&&[product.name,displayName(product),categories[product.cat]].join(' ').toLowerCase().includes(query);node.hidden=!matches;if(matches)visible++;});
    count.textContent=visible+' of '+products.length+' materials';
    empty.hidden=visible!==0;
    clear.hidden=!query&&category==='all'&&!availability.checked;
    filters.forEach(btn=>{const current=btn.dataset.category===category;btn.classList.toggle('active',current);btn.setAttribute('aria-pressed',String(current));});
 }
 function reset(){search.value='';category='all';availability.checked=false;render();search.focus();}
 filters.forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.category;render();}));
 availability.addEventListener('change',render);search.addEventListener('input',render);clear.addEventListener('click',reset);document.getElementById('coa-reset').addEventListener('click',reset);
 document.getElementById('year').textContent=new Date().getFullYear();
 render();
})();
