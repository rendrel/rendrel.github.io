const motionOff=matchMedia('(prefers-reduced-motion: reduce)')
function animateChange(node,frames,duration=360){
 if(!node||motionOff.matches)return
 node.getAnimations().forEach(a=>a.cancel())
 const animation=node.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.22,1)'})
 const stop=()=>{if(motionOff.matches)animation.finish()}
 motionOff.addEventListener('change',stop)
 animation.oncancel=animation.onfinish=()=>motionOff.removeEventListener('change',stop)
}
function mountExample(root,id,revised,state={}){
 root.className='sample '+id+(revised?' revised':'')
 const $=s=>root.querySelector(s)
 const all=s=>[...root.querySelectorAll(s)]
 const controls=(selector,choose)=>all(selector).forEach((el,i)=>el.onclick=()=>choose(i))
 const pressed=(selector,i)=>all(selector).forEach((el,n)=>el.setAttribute('aria-pressed',i===n))
 if(id==='rail'){
  const trains=[['08:12','08:58','04','Express'],['08:27','09:22','02','Local'],['08:46','09:31','06','Express']]
  state.trip??=0
  root.innerHTML=`
   <div class="rLine"><b><svg viewBox="0 0 47 30" width="41" aria-hidden="true"><path fill="currentColor" d="M0 26 18 3h9L9 26zm13 0L31 3h9L22 26zm14 0L40 9l6 17z"/></svg> Coast Rail</b>${revised?'<button class="access" aria-pressed="false">Step-free only</button>':'<span>Southbound</span>'}</div>
   <div class="trip" aria-live="polite"><div><div class="rLabel">Departure</div><strong class="time"></strong></div><div class="platform"><div class="rLabel">Platform</div><strong></strong></div></div>
   <div class="line"><span></span><i></i><i></i><i></i><em></em></div>
   <div class="places"><div>Central</div><div>Salt Bay <b></b></div></div>
   ${revised?'<div role="status" class="access-note"></div>':''}
   <div class="services" role="group" aria-label="Choose a departure">${trains.map(([t,,,kind])=>'<button><b>'+t+'</b><span>'+kind+'</span></button>').join('')}</div>`
  function select(i,animate=true){
   state.trip=i
   const [t,arr,p]=trains[i]
   $('.time').textContent=t
   $('.platform strong').textContent=p
   $('.places b').textContent=arr
   pressed('.services button',i)
   if(revised)$('.access-note').textContent=(i===0?'Stairs to platform 04':'Step-free boarding · Platform '+p)+(state.filter?' · 2 trains':'')
   if(animate){
    for(const node of all('.trip strong'))animateChange(node,[{clipPath:'inset(0 0 90%)',transform:'translateY(-12%)'},{clipPath:'inset(0)',transform:'none'}],340)
    animateChange($('.line em'),[{width:'0%'},{width:'100%'}],620)
   }
  }
  controls('.services button',i=>select(i))
  function filter(on,play=true){
   state.filter=on
   $('.access').setAttribute('aria-pressed',on)
   all('.services button')[0].hidden=on
   select(on&&state.trip===0?1:state.trip,play)
   if(play)animateChange($('.services'),[{transform:'translateY(6px)',opacity:.5},{transform:'none',opacity:1}])
  }
  if(revised){
   $('.access').onclick=()=>filter(!state.filter)
   filter(!!state.filter,false)
  }else select(state.trip,false)
 }
 if(id==='lamp'){
  const finishes=[['Poppy','#ed4520','#9d1804','#ffd3ac',185],['Juniper','#33634f','#102d28','#bed9b8',195],['Cobalt','#344fca','#111973','#98cdf7',195]]
  state.finish??=0
  root.innerHTML=`<div class="room">
   <svg viewBox="0 0 360 410" aria-hidden="true">
    <defs>
     <radialGradient id="enamel" cx=".33" cy=".24" r=".77"><stop stop-color="var(--shine)"/><stop offset=".18" stop-color="var(--hue)"/><stop offset=".61" stop-color="var(--hue)"/><stop offset=".94" stop-color="var(--dark)"/><stop offset="1" stop-color="var(--hue)"/></radialGradient>
     <linearGradient id="stem"><stop stop-color="var(--dark)"/><stop offset=".24" stop-color="var(--hue)"/><stop offset=".35" stop-color="var(--shine)"/><stop offset=".55" stop-color="var(--hue)"/><stop offset=".93" stop-color="var(--dark)"/></linearGradient>
     <linearGradient id="underside" x2="0" y2="1"><stop stop-color="#554133"/><stop offset="1" stop-color="#d4b794"/></linearGradient>
     <filter id="blur"><feGaussianBlur stdDeviation="8"/></filter>
     <filter id="soft"><feGaussianBlur stdDeviation="2.8"/></filter>
    </defs>
    <ellipse cx="193" cy="365" rx="135" ry="10" fill="#332517" opacity=".36" filter="url(#blur)"/>
    <path d="M213 351 C290 351 250 392 364 377" stroke="#38332e" stroke-width="4" fill="none"/>
    <ellipse cx="180" cy="363" rx="79" ry="11" fill="#271506" filter="url(#soft)"/>
    <path fill="url(#stem)" d="M100 350Q180 326 260 350v10c0 15-160 15-160 0z"/>
    <ellipse cx="180" cy="350" rx="80" ry="12" fill="url(#enamel)"/>
    <path fill="url(#stem)" d="M164 178H196V330Q196 339 214 348C214 355 146 355 146 348Q164 339 164 330Z"/>
    <ellipse cx="180" cy="183" rx="149" ry="14" fill="url(#underside)"/>
    ${revised?'<ellipse class="beam" cx="180" cy="194" rx="116" ry="17" fill="#fff8b2" filter="url(#blur)"/>':''}
    <ellipse cx="180" cy="185" rx="34" ry="16" fill="#f8f2de"/>
    <path d="M31 184a149 149 0 0 1 298 0Q180 166 31 184" fill="url(#enamel)"/>
    <path d="M62 120Q80 61 157 47Q89 78 62 120" fill="#fff" opacity=".49" filter="url(#soft)"/>
    <path d="M31 184Q180 166 329 184" fill="none" stroke="var(--dark)" stroke-width="4"/>
    <path d="M32 182Q180 165 328 182" fill="none" stroke="var(--shine)" opacity=".6"/>
   </svg></div>
   <div class="catalog"><span class="maker">Aster Works</span><strong>Oriel</strong><span class="desc">Table lamp</span>
   <div class="choice" aria-live="polite"><span></span><b></b></div><div class="swatches" role="group" aria-label="Finish">${finishes.map(([name,color])=>'<button aria-label="'+name+'" style="--paint:'+color+'"></button>').join('')}</div>
   ${revised?'<button class="switch" aria-pressed="false"><span></span> Light <b>off</b></button>':''}</div>`
  function finish(i,animate=true){
   state.finish=i
   const [name,hue,dark,shine,price]=finishes[i]
   for(const [key,v] of Object.entries({hue,dark,shine}))root.style.setProperty('--'+key,v)
   $('.choice span').textContent=name
   $('.choice b').textContent='$'+price
   pressed('.swatches button',i)
   if(animate)animateChange($('.choice'),[{transform:'translateY(5px)',opacity:.2},{transform:'none',opacity:1}])
  }
  controls('.swatches button',i=>finish(i))
  finish(state.finish,false)
  if(revised){
   function light(on){
    state.on=on
    root.classList.toggle('lit',on)
    $('.switch').setAttribute('aria-pressed',on)
    $('.switch b').textContent=on?'on':'off'
   }
   $('.switch').onclick=()=>light(!state.on)
   light(!!state.on)
  }
 }
 if(id==='build'){
  state.job??=2
  const jobs=[['Types','11s','No type errors.'],['Unit tests','24s','Passed all 38 tests.'],['Navigation','9s','menu.test.js  ·  line 42\nExpected focus on “Menu”\nReceived focus on “Body”']]
  root.innerHTML=`<div class="branch"><strong>↳ &nbsp;fix/mobile-menu</strong><span>Build #184</span></div><div class="checks">${jobs.map(([name,time],i)=>'<button><b>'+(i===2?'×':'✓')+'</b><span>'+name+'</span><small>'+time+'</small></button>').join('')}</div><div class="log" aria-live="polite"><strong></strong><pre></pre></div>
   ${revised?'<div class="replay"><span aria-live="polite"></span><button class="retry">Retry navigation</button></div>':''}`
  function inspect(i,animate=true){
   state.job=i
   pressed('.checks button',i)

   const passed=revised&&state.done
   const latest=passed&&i===2&&!state.history
   const failed=i===2&&!latest
   $('.log').classList.toggle('success',!failed)
   $('.log strong').textContent=jobs[i][0]+(latest?' passed':failed?(passed?' failed · Attempt 1':' failed'):' passed')
   $('.log pre').textContent=latest?'Attempt 2 · Focus returned to “Menu”.':jobs[i][2]
   if(revised){
    const last=$('.checks button:last-child')
    last.querySelector('b').textContent=passed?'✓':'×'
    last.classList.toggle('passed',!!passed)
    last.querySelector('small').textContent=passed?'7s':'9s'
    $('.replay span').textContent=passed?'3 passed':'1 failed'
    $('.retry').textContent=passed?(state.history?'Latest run':'Original error'):'Retry navigation'
   }
   if(animate)animateChange($('.log pre'),[{opacity:.25,transform:'translateX(-8px)'},{opacity:1,transform:'none'}])
  }
  controls('.checks button',i=>inspect(i))
  if(revised)$('.retry').onclick=()=>{
   state.history=state.done?!state.history:false
   state.done=true
   inspect(2)
   animateChange($('.checks button:last-child'),[{background:'#9ce5b0'},{background:'#f5f4ff'}],620)
  }
  inspect(state.job,false)
 }
 return state
}
