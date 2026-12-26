'use strict';
(() => {
  const $=selector=>document.querySelector(selector), $$=selector=>Array.from(document.querySelectorAll(selector));
  const body=document.body, pages=$$('.page'), links=$$('nav a'), tabs=$$('.selector button');
  const projectData=[
    {title:'VulnClaw',type:'Upstream contributor',topic:'AI agents',desc:'VulnClaw coordinates AI agents for security research. I fixed a recovery bug so the agent can resume interrupted tasks.',url:'Netw0rkNoob/VulnClaw',unit:'Task recovery',hue:'0deg'},
    {title:'Phantom',type:'Team project',topic:'Browser extension',desc:'A browser extension for reviewing web applications. It gathers page resources and API references in one place so reviewers can follow how the pieces fit together.',url:'Team-intN18-SoybeanSeclab/Phantom',unit:'Browser tools',hue:'36deg'},
    {title:'prtseek',type:'Team project',topic:'CTF workspace',desc:'A shared workspace where capture-the-flag teams can coordinate AI agents, track experiments, and review the evidence behind a solution.',url:'Team-intN18-SoybeanSeclab/prtseek',unit:'Workspace',hue:'-36deg'}
  ];
  const nav=$('nav'), stage=$('.stage'), model=$('#device');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let playing=!reduced.matches, page=-1, chosen=0, expanded=false, assembly=null, swipe=null;
  let lastTurn=0, sweep=null;
  const pad=n=>String(n).padStart(2,'0');
  function tool(button,text,icon) {
    button.title=text;button.setAttribute('aria-label',text);
    button.querySelector('use').setAttribute('href','#'+icon)
  }
  function setMotion(value) {
    playing=value;
    body.classList.toggle('frozen',!value);
    tool($('#motion'),value?'Pause motion':'Play motion',value?'pause':'play');
    if(!value)document.getAnimations().forEach(a=>{if(a.playState==='running')a.cancel()});
    assembly?.motion(value);field.start();
  }
  let echo=null;
  function pulse(){
    if(!playing)return;
    echo?.cancel();
    echo=$('.echo').animate([{maskPosition:'100% 0'},{maskPosition:'0% 0'}],
       {duration:1750,easing:'cubic-bezier(.16,.45,.47,.96)'})
  }
  function explode(value) {
    expanded=value;
    $('#explode').setAttribute('aria-pressed',String(value&&page===1));
    $('#explode span').textContent=value?'Assemble':'Explode';
    assembly?.explode(value);
    $('#routes').setAttribute('aria-pressed',String(!value));
    const poster=page===0?(value?'plainPoster':'reliefPoster'):(value?'explodedPoster':'poster');
    $$('.model img').forEach(img=>img.hidden=page===2||img.id!==poster)
  }
  function setScan(value) {
    $('#scan').setAttribute('aria-pressed',String(value&&page===1));
    $('#contours').setAttribute('aria-pressed',String(value));
    assembly?.xray(value)
  }
  function setIndicator() {
    const active=links[page<0?0:page];
    nav.style.setProperty('--w',active.offsetWidth+'px');
    nav.style.setProperty('--x',active.offsetLeft+'px')
  }
  function setModel() {
    assembly?.change(page,chosen);setScan(false);
    explode(false);
    stage.setAttribute('aria-label',page===0?'Terrain map':'Project assembly');
    model.setAttribute('aria-label',page===0?
      'Terrain map. Drag or use arrow keys to rotate. Press Enter to toggle routes.':
      'Modular cube. Drag or use arrow keys to rotate. Press Enter to toggle the exploded view.');
    $('#unit').textContent='Fig. '+pad(page===1?chosen+2:1);
    $('#unitName').textContent=page===1?projectData[chosen].unit:'Terrain map';
    stage.style.setProperty('--hue',projectData[chosen].hue)
  }
  function project(index,animate=true){
    chosen=index;
    const data=projectData[index];
    $('#projectTitle').textContent=data.title;
    $('#projectDesc').textContent=data.desc;
    $('#tags').replaceChildren(...[data.type,data.topic].map(label=>{
      const item=document.createElement('span');item.textContent=label;return item;
    }));
    $('#repo').href='https://github.com/'+data.url;
    $('#projectPR').hidden=index!==0;
    $('#projectNum').textContent=pad(index+1)+' – '+pad(projectData.length);
    tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(index===i)));
    if(animate&&playing){
      pulse();
      $('#projectText').animate([{opacity:.2,transform:'translateX(18px)',clipPath:'inset(0 60% 0 0)'},{opacity:1,transform:'none',clipPath:'inset(-8px)'}],{duration:500,easing:'cubic-bezier(.2,.85,.21,1)'});
    }
    setModel()
  }
  function openSection(index,write=true) {
    if(index===page||!pages[index])return;
    const active=document.activeElement;
    if(playing&&page!==-1){
      sweep?.cancel();
      sweep=$('.sweep').animate([{transform:'translateX(-100%)'},{transform:'translateX(100%)'}],{duration:635,easing:'cubic-bezier(.45,0,.22,1)'})
    }
    pulse();page=index;body.dataset.view=String(page);
    pages.forEach((p,i)=>{
      p.inert=i!==page;
      if(i!==page)links[i].removeAttribute('aria-current');
      else links[i].setAttribute('aria-current','page')
    });
    stage.inert=page===2;
    if(active.closest('[inert]'))links[index].focus({preventScroll:true});
    $('#current').textContent=pad(page+1);
    $('.advance span').textContent=page===2?'Back to top':page===1?'Contributions':'Scroll to explore';
    $('.advance').setAttribute('aria-label','Go to '+pages[(page+1)%3].id);
    if(write&&location.hash!=='#'+pages[index].id){
      try{history.pushState(null,'','#'+pages[index].id)}catch{location.hash=pages[index].id}
    }
    window.scrollTo(0,0);
    setIndicator();setModel();lastTurn=performance.now()
  }
  const route=()=>openSection(Math.max(0,pages.findIndex(el=>el.id===location.hash.slice(1))),false);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  window.addEventListener('hashchange',route);
  window.addEventListener('popstate',route);
  window.addEventListener('load',()=>{window.scrollTo(0,0);setIndicator();pulse()});
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    e.preventDefault();openSection(pages.findIndex(el=>el.id===a.hash.slice(1)))
  }));
  tabs.forEach((t,i)=>t.addEventListener('click',()=>{if(i!==chosen)project(i)}));
  $('.advance').addEventListener('click',()=>openSection((page+1)%3));
  $('#motion').addEventListener('click',()=>setMotion(!playing));
  reduced.addEventListener('change',()=>setMotion(!reduced.matches));
  $('#routes').addEventListener('click',()=>{pulse();explode(!expanded)});
  $('#contours').addEventListener('click',()=>{pulse();setScan($('#contours').getAttribute('aria-pressed')!=='true')});
  $('#explode').addEventListener('click',()=>{pulse();explode(!expanded)});
  $('#scan').addEventListener('click',()=>{pulse();setScan($('#scan').getAttribute('aria-pressed')!=='true')});
  $('#reset').addEventListener('click',()=>{assembly?.reset();explode(false);setScan(false)});
  const full=$('#fullscreen');
  if(!document.fullscreenEnabled)full.hidden=true;
  full.addEventListener('click',async()=>{
    try {if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{full.hidden=true}
  });
  document.addEventListener('fullscreenchange',()=>{
    const enabled=!!document.fullscreenElement;
    tool(full,enabled?'Exit full screen':'Full screen',enabled?'reduce':'expand')
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='Escape'&&!document.fullscreenElement){assembly?.reset();explode(false);setScan(false);return}
    if(e.target===model){
      const dirs={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,-.18],ArrowDown:[0,.18]};
      if(dirs[e.key]){e.preventDefault();assembly?.turn(...dirs[e.key]);return}
      if(['Enter',' '].includes(e.key)){e.preventDefault();explode(!expanded);return}
    }
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();const dir=e.key==='ArrowLeft'?-1:1;
      if(page===1&&!e.target.closest('nav')){
        project((chosen+dir+tabs.length)%tabs.length);if(tabs.includes(e.target))tabs[chosen].focus()
      }else openSection((page+dir+3)%3);
    }else if(e.key==='Home'||e.key==='End'){
      e.preventDefault();openSection(e.key==='Home'?0:2)
    }else if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
      const d=e.key.endsWith('Up')?-1:1;
      if(atEdge(d)){e.preventDefault();openSection(page+d)}
    }
  });
  function atEdge(d){return d<0?scrollY<2:scrollY+innerHeight>=document.documentElement.scrollHeight-2}
  let prevWheel=0,travel=0;
  window.addEventListener('wheel',e=>{
    if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;
    const now=performance.now(),dir=Math.sign(e.deltaY);
    if(now-prevWheel>185||dir!==Math.sign(travel))travel=0;
    const gap=now-prevWheel;prevWheel=now;
    if(!atEdge(dir)||now-lastTurn<630)return;
    if(gap<130&&Math.abs(e.deltaY)<5)return;
    travel+=e.deltaY*(e.deltaMode===1?25:1);
    if(Math.abs(travel)>48){openSection(page+dir);travel=0}
  },{passive:true});
  window.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||e.target===model){swipe=null;return}
    const {clientX:x,clientY:y}=e.touches[0];
    swipe={x,y,top:atEdge(-1),bottom:atEdge(1)}
  },{passive:true});
  window.addEventListener('touchend',e=>{
    if(!swipe)return;
    const dx=swipe.x-e.changedTouches[0].clientX,dy=swipe.y-e.changedTouches[0].clientY;
    if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.6){
      if(page===1&&e.target.closest('.selector'))project((chosen+Math.sign(dx)+tabs.length)%tabs.length);
      else openSection(page+Math.sign(dx))
    }else if(Math.abs(dy)>78&&Math.abs(dy)>Math.abs(dx)*1.5&&(dy>0?swipe.bottom:swipe.top))openSection(page+Math.sign(dy));
    swipe=null;
  },{passive:true});
  window.addEventListener('touchcancel',()=>{swipe=null});
  const field=(()=>{
    const canvas=$('#field'),ctx=canvas.getContext('2d'),terrain=$('.land');
    let w,h,rx=0,ry=0,ax=0,ay=0,t=0,raf=0,prev=0;
    const points=Array.from({length:112},()=>({x:Math.random(),y:Math.random(),z:Math.random(),p:Math.random()*6.28}));
    function size(){
      w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h;start()
    }
    function draw(now){
      raf=0;
      const dt=Math.min(50,now-prev);prev=now;
      if(playing){t+=dt/1000;ax+=(rx-ax)*.042;ay+=(ry-ay)*.042}
      terrain.style.transform='translate3d('+(-ax*14)+'px,'+(-ay*11)+'px,0) scale(1.06)';
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle='#a7ffeb';
      for(const p of points){
        const y=((p.y+1-(t*p.z*.014)%1)%1)*h+ay*21*p.z;
        const x=p.x*w+Math.sin(t*.29+p.p)*13+ax*21*p.z;
        const s=p.z>0.91?2:1;
        ctx.globalAlpha=(.28+.23*Math.cos(t*p.z+p.p))*Math.min(1,p.x*1.8);
        ctx.fillRect(x,y,s,s)
      }
      if(playing&&!document.hidden)start();
    }
    function start(){if(!raf)raf=requestAnimationFrame(draw)}
    window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){rx=e.clientX/w-.5;ry=e.clientY/h-.5}});
    window.addEventListener('resize',()=>{setIndicator();size()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)start()});
    size();return {start}
  })();
  setMotion(playing);project(0,false);route();
  document.fonts.ready.then(setIndicator);
  function fallback(){
    assembly=null;
    setScan(false);stage.classList.remove('live');stage.classList.add('static');
    explode(expanded)
  }
  function initialize(){
    try{assembly=createAssembly(model,!playing)}catch(error){console.warn('3D rendering unavailable.',error)}
    if(assembly){
      stage.classList.remove('static');stage.classList.add('live');setModel();
    }else fallback()
  }
  model.addEventListener('webglcontextlost',fallback);
  initialize()
})();
