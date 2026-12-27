// Privacy-minimized aggregate analytics: no identifiers, typed values, session replay,
// card URLs, full referrers, IPs, or precise click coordinates leave the browser.
(() => {
  const allowed = {ig:'instagram',instagram:'instagram',youtube:'youtube',pinterest:'pinterest',pin:'pinterest',reddit:'reddit',linkedin:'linkedin',facebook:'facebook',fb:'facebook',google:'google',whatsapp:'whatsapp',x:'x',twitter:'x',internal_test:'internal_test'};
  const homeSections = ['hero','how-it-works','features','occasions','demo','pricing','create','faq'];
  const occasionSections = [['.occasion-hero','occasion_intro'],['.occasion-tips','occasion_tips'],['.occasion-example','occasion_example'],['.occasion-related','occasion_related']];
  const heatSections = new Set(['hero','how-it-works','features','occasions','demo','pricing','faq','occasion_intro','occasion_tips','occasion_example','occasion_related','sample']);
  let page, device, source, lastActive = performance.now(), previous = lastActive, lastFlush = lastActive, maxScroll = 0, sentScroll = 0, exposure = new Set(), times = new Map(), used = 0, sessionStarted = false;
  const privacy = () => navigator.globalPrivacyControl === true || ['1','yes'].includes(navigator.doNotTrack) || navigator.msDoNotTrack === '1' || (()=>{try{return localStorage.getItem('sf_analytics_off')==='1'}catch{return false}})();
  const currentPage = () => {
    const path = location.pathname.replace(/\/+$/,'') || '/';
    let lang = path === '/ta' || path.startsWith('/ta/') ? 'ta' : 'en';
    let plain = path.replace(/^\/(en|ta)(?=\/|$)/,'') || '/';
    if (plain === '/') return 'home_'+lang;
    if (plain === '/demo/rose') return 'sample_'+lang;
    const m = plain.match(/^\/occasions\/(birthday|anniversary|apology|valentine|christmas)$/);
    return m ? 'occasion_'+m[1]+'_'+lang : undefined;
  };
  const getSource = () => {
    try {
      const raw = new URLSearchParams(location.search).get('utm_source');
      if (raw != null) {
        const bucket = Object.hasOwn(allowed,raw.toLowerCase().trim()) ? allowed[raw.toLowerCase().trim()] : 'other';
        try { sessionStorage.setItem('sf_analytics_source',bucket); } catch {}
        return bucket;
      }
      const stored = sessionStorage.getItem('sf_analytics_source');
      if (stored && Object.values(allowed).includes(stored)) return stored;
      const ref = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : '';
      for(const key of ['instagram','youtube','pinterest','reddit','linkedin','facebook','google','whatsapp']) {
        if (ref === key+'.com' || ref.endsWith('.'+key+'.com') || (key==='pinterest' && /(^|\.)pinterest\.[a-z]{2,3}$/.test(ref))) return key;
      }
    } catch {}
    return 'unattributed';
  };
  function emit(event, section='none', target='none', cell='none', value=1, context=page) {
    if(!context || privacy() || used>=300) return;
    used++;
    const body=JSON.stringify({event,source,page:context,section,target,device,cell,value});
    fetch('/__sf/analytics',{method:'POST',headers:{'Content-Type':'application/json'},body,credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,redirect:'error'}).catch(()=>{});
  }
  function flush() {
    for(const [section, seconds] of times) if(seconds>=1) {
      emit('active_time',section,'none','none',Math.min(60,Math.round(seconds)));
    }
    times.clear(); lastFlush=performance.now();
  }
  function initPage(next) {
    if(page) flush();
    page=next; exposure=new Set(); maxScroll=0; sentScroll=0; times.clear();
    previous=performance.now(); lastActive=previous;
    if(!page || privacy() || document.visibilityState!=='visible') {page=undefined;return;}
    device=matchMedia('(max-width: 767px)').matches?'mobile':'desktop';
    source=getSource();
    if(!sessionStarted) {
      sessionStarted=true;
      try {
        const last=Number(sessionStorage.getItem('sf_analytics_session_time')||0);
        if(!last || Date.now()-last>30*60*1000) emit('session_start');
        sessionStorage.setItem('sf_analytics_session_time',String(Date.now()));
      } catch {emit('session_start')}
    }
    emit('page_view');
  }
  function sections() {
    if(!page) return [];
    if(page.startsWith('home_')) return homeSections.map(s=>[document.getElementById(s),s]).filter(a=>a[0]);
    if(page.startsWith('occasion_')) return occasionSections.map(([selector,s])=>[document.querySelector(selector),s]).filter(a=>a[0]);
    return [[document.querySelector('#root'),'sample']].filter(a=>a[0]);
  }
  function tick() {
    const now=performance.now(), next=currentPage();
    if (privacy()) { page=undefined; times.clear(); previous=now; return; }
    if(next!==page) initPage(next);
    if(!page || document.visibilityState!=='visible') {previous=now;return;}
    const elapsed=Math.min(2,(now-previous)/1000); previous=now;
    const h=innerHeight,w=innerWidth;
    let best=null, bestSize=0;
    for(const [el,s] of sections()) {
      const r=el.getBoundingClientRect(), vh=Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,0)), vw=Math.max(0,Math.min(r.right,w)-Math.max(r.left,0)), area=vh*vw;
      if(vh>=Math.min(100,r.height*.35) && area>0 && !exposure.has(s)){exposure.add(s); emit('section_seen',s);}
      if(area>bestSize){bestSize=area;best=s;}
    }
    // Foreground and not idle. No keystrokes or pointer positions are retained.
    if(best && now-lastActive<30000 && elapsed>0) times.set(best,(times.get(best)||0)+elapsed);
    const scrollable=document.documentElement.scrollHeight-h;
    if(scrollable>100) {
      maxScroll=Math.max(maxScroll, Math.min(100,Math.floor(scrollY/scrollable*100)));
      for(const b of [25,50,75,100]) if(maxScroll>=b-1 && sentScroll<b) {sentScroll=b;emit('scroll_depth','none','none','none',b);}
    }
    if(now-lastFlush>=15000) {if(now-lastActive<30000)try{sessionStorage.setItem('sf_analytics_session_time',String(Date.now()))}catch{} flush();}
  }
  for(const type of ['pointerdown','scroll','keydown','touchstart']) addEventListener(type,()=>{lastActive=performance.now()},{passive:true});
  addEventListener('click',e=>{
    if(currentPage()!==page) initPage(currentPage());
    if(!page || privacy() || !(e.target instanceof Element)) return;
    const el=e.target.closest('[data-sf-click]');
    if(el && !el.closest('#history') && !el.matches('input,textarea,select,[contenteditable]')) {
      const section=sections().find(([s])=>s.contains(el))?.[1]||'nav';
      emit('click',section,el.getAttribute('data-sf-click'));
    }
    // Coarse section-relative 5 x 5 boxes only, on public marketing content.
    if(e.detail===0 || e.target.closest('input,textarea,select,[contenteditable],#history,#create')) return;
    const hit=sections().find(([s,name])=>heatSections.has(name)&&s.contains(e.target));
    if(hit){
      const [el,s]=hit,r=el.getBoundingClientRect();
      if(r.width>0 && r.height>0) {
        const x=Math.max(0,Math.min(4,Math.floor((e.clientX-r.left)/r.width*5))),y=Math.max(0,Math.min(4,Math.floor((e.clientY-r.top)/r.height*5)));
        emit('heat_click',s,'none',x+'-'+y);
      }
    }
  },{capture:true,passive:true});
  addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden') flush();else {previous=performance.now();lastActive=previous;if(!page) initPage(currentPage());}});
  addEventListener('pagehide',flush);
  addEventListener('pageshow',()=>{previous=performance.now();lastActive=previous;});
  addEventListener('popstate',()=>{if(currentPage()!==page)initPage(currentPage());});
  // Footer control toggles only a local opt-out preference; it contains no ID.
  addEventListener('click',e=>{
    if(!(e.target instanceof Element)||!e.target.closest('[data-sf-privacy-toggle]'))return;
    try {const off=localStorage.getItem('sf_analytics_off')==='1';localStorage.setItem('sf_analytics_off',off?'0':'1');location.reload();}catch{}
  });
  const updatePrivacyButton=()=>document.querySelectorAll('[data-sf-privacy-toggle]').forEach(el=>{
    let off=false;try{off=localStorage.getItem('sf_analytics_off')==='1'}catch{}
    el.textContent=(document.documentElement.lang==='ta')?(off?'பகுப்பாய்வை அனுமதி':'பகுப்பாய்வை நிறுத்து'):(off?'Allow analytics':'Opt out of analytics');
  });
  const start=()=>{if(privacy())page=undefined;else initPage(currentPage());updatePrivacyButton();setInterval(()=>{tick();updatePrivacyButton()},1000)};
  if(document.readyState==='loading') addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
