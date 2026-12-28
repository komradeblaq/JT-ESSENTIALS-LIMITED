/* Shared, keyboard-accessible navigation and product photo viewer. */
(() => {
 const header = document.querySelector('body > header');
 const nav = document.querySelector('body > nav.jt-main-nav');
 const toggle = document.querySelector('.jt-nav-toggle');
 if(header && nav && toggle){
   const mobile = window.matchMedia('(max-width:760px)');
   const root = document.documentElement;
   root.classList.add('jt-nav-root');
   const scrim = document.createElement('div');
   scrim.className='jt-nav-scrim'; scrim.hidden=true; scrim.setAttribute('aria-hidden','true');
   document.body.append(scrim);
   document.body.classList.add('jt-persistent-nav');
   nav.classList.add('jt-nav-ready');
   toggle.hidden=false;
   toggle.setAttribute('aria-label','Open navigation menu');

   // Keep the drawer and desktop bar immediately below the live header height.
   function measureNavigation(){
      const headerHeight=Math.ceil(header.getBoundingClientRect().height);
      const navHeight=mobile.matches?0:Math.ceil(nav.getBoundingClientRect().height);
      root.style.setProperty('--jt-header-size',headerHeight+'px');
      root.style.setProperty('--jt-nav-size',navHeight+'px');
   }
   function setMenu(open,returnFocus=false){
      open=Boolean(open && mobile.matches);
      nav.classList.toggle('jt-nav-open',open);
      document.body.classList.toggle('jt-menu-expanded',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
      toggle.innerHTML=open?'✕ <span>Close</span>':'☰ <span>Menu</span>';
      scrim.hidden=!open;
      if(open){nav.scrollTop=0;measureNavigation();}
      if(returnFocus)toggle.focus({preventScroll:true});
   }
   toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('jt-nav-open')));
   scrim.addEventListener('click',()=>setMenu(false,true));
   nav.addEventListener('click',e=>{
      if(e.target.closest('a')){setMenu(false);measureNavigation();}
   });
   // Escape, clicking the dimmed page, or selecting a link dismisses the menu
   // without forcing a visitor to scroll back up to the header.
   document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&nav.classList.contains('jt-nav-open')){
         e.preventDefault();setMenu(false,true);
      }
   });
   function onResize(){
      if(!mobile.matches&&nav.classList.contains('jt-nav-open'))setMenu(false);
      measureNavigation();
   }
   window.addEventListener('resize',onResize,{passive:true});
   window.addEventListener('orientationchange',onResize,{passive:true});
   if(typeof ResizeObserver==='function'){
      const observer=new ResizeObserver(measureNavigation);
      observer.observe(header);observer.observe(nav);
   }
   if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measureNavigation);
   measureNavigation();

   const segment=location.pathname.endsWith('/')?'':(location.pathname.split('/').pop()||'');
   const page=segment ? (segment.endsWith('.html')?segment:segment+'.html') : 'index.html';
   nav.querySelectorAll('a').forEach(a=>{
     const href=a.getAttribute('href');
     if(href===page){a.setAttribute('aria-current','page');}
   });
 }
 let viewer;
 let zoom=1, source='', lastTrigger=null, baseWidth=0, baseHeight=0, lockBefore='';
 function createViewer(){
   const d=document.createElement('dialog');
   d.className='jt-lightbox'; d.setAttribute('aria-labelledby','jt-lightbox-title');
   d.innerHTML='<div class="jt-lightbox-bar"><strong id="jt-lightbox-title">Product photograph</strong><button type="button" data-close aria-label="Close image viewer">Close ✕</button></div><div class="jt-lightbox-stage"><p class="jt-lightbox-status" role="status">Loading full-size photograph…</p><img alt="" hidden></div><div class="jt-lightbox-tools"><button type="button" data-minus aria-label="Zoom out">−</button><output aria-live="polite">100%</output><button type="button" data-plus aria-label="Zoom in">+</button><button type="button" data-reset>Fit image</button><a data-original target="_blank" rel="noopener">Open original ↗</a></div>';
   document.body.append(d);
   const img=d.querySelector('img');
   const stage=d.querySelector('.jt-lightbox-stage');
   function applyZoom(){
      if(!baseWidth||!baseHeight)return;
      img.style.width=(baseWidth*zoom)+'px';img.style.height=(baseHeight*zoom)+'px';
      img.style.maxWidth='none';img.style.maxHeight='none';
      d.querySelector('output').value=Math.round(zoom*100)+'%';
      d.querySelector('[data-minus]').disabled=zoom<=1;
      d.querySelector('[data-plus]').disabled=zoom>=3;
      if(zoom===1){stage.scrollTop=0;stage.scrollLeft=0;}
   }
   function fit(){if(!img.naturalWidth||!stage.clientWidth)return;const scale=Math.min((stage.clientWidth-24)/img.naturalWidth,(stage.clientHeight-24)/img.naturalHeight,1);baseWidth=Math.floor(img.naturalWidth*scale);baseHeight=Math.floor(img.naturalHeight*scale);applyZoom();}
   img.addEventListener('load',()=>{d.querySelector('.jt-lightbox-status').hidden=true;img.hidden=false;fit();});
   img.addEventListener('error',()=>{img.hidden=true;const status=d.querySelector('.jt-lightbox-status');status.hidden=false;status.textContent='The photograph could not be loaded. Try opening the original.';});
   d.querySelector('[data-close]').addEventListener('click',()=>d.close());
   d.querySelector('[data-plus]').addEventListener('click',()=>{zoom=Math.min(3,zoom+.5);applyZoom();});
   d.querySelector('[data-minus]').addEventListener('click',()=>{zoom=Math.max(1,zoom-.5);applyZoom();});
   d.querySelector('[data-reset]').addEventListener('click',()=>{zoom=1;fit();});
   d.addEventListener('click',e=>{if(e.target===d)d.close();});
   d.addEventListener('close',()=>{document.body.style.overflow=lockBefore;if(lastTrigger)lastTrigger.focus();});
   window.addEventListener('resize',()=>{if(d.open){zoom=1;fit();}});
   return d;
 }
 document.addEventListener('click',e=>{
   const button=e.target.closest('.jt-image-trigger');
   if(!button)return;
   const src=button.dataset.image, title=button.dataset.title;
   if(!src)return;
   lastTrigger=button;source=src;zoom=1;baseWidth=0;baseHeight=0;
   viewer=viewer||createViewer();
   viewer.querySelector('#jt-lightbox-title').textContent=title||'Product photograph';
   const img=viewer.querySelector('img');img.alt=title||'Product photograph';
   img.hidden=true;img.removeAttribute('style');
   const status=viewer.querySelector('.jt-lightbox-status');status.hidden=false;status.textContent='Loading full-size photograph…';
   viewer.querySelector('[data-original]').href=source;
   viewer.querySelector('output').value='100%';
   viewer.querySelector('[data-minus]').disabled=true;
   viewer.querySelector('[data-plus]').disabled=false;
   lockBefore=document.body.style.overflow;document.body.style.overflow='hidden';
   viewer.showModal();
   img.src=source;
   if(img.complete&&img.naturalWidth)img.dispatchEvent(new Event('load'));
   viewer.querySelector('[data-close]').focus();
 });
})();
