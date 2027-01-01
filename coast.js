const el=id=>document.getElementById(id), reduce=matchMedia('(prefers-reduced-motion: reduce)')

// The page keeps native scroll. Every pose is an absolute position on the
// same timeline, so trackpad reversals, anchor jumps and resize need no queue.
function bindMotion(){
 const $=selector=>document.querySelector(selector)
 const all=selector=>[...document.querySelectorAll(selector)]
 const [back,front,draft,grid,portrait,shore,boat]=['.reverse','.edition','.draft','.paperGrid','.portrait','.reframe','.vessel'].map($)
 const construction=all('.draft circle,.draft path')
 const chapters=all('.story article'), story=$('.sequence'), bench=$('.bench')
 const hosts=$('.hosts'), agents=all('.hosts li'), lead=$('.lead')
 const water=$('.tide'), waves=all('.tide>g'), folio=$('.folio'), rack=$('.prints'), prints=all('.print')
 const wash=$('.wash'), home=$('.return'), setup=$('.setup'), start=$('.start'), install=$('#install .wrap')
 // The same curved edge cuts the paper and draws every engraved stroke.
 const contours=waves.map(g=>{
  const [fill,line]=[g.firstElementChild,g.querySelector('path[id]')]
  const d=line.getAttribute('d')
  const numbers=d.match(/-?[0-9.]+/g).map(Number)
  return {fill,line,d,numbers}
 })
 const colour=$('.raster img+img'), coastalPhoto=$('.low img')
 const out=$('.returnBoat'), beam=$('.beam'), flock=$('.homeBirds')
 const originals=new Map()
 const clamp=t=>Math.min(1,Math.max(0,t)),range=(t,a,b)=>clamp((t-a)/(b-a))
 const smooth=t=>t*t*(3-2*t),ease=(t,a,b)=>smooth(range(t,a,b))
 const mix=(a,b,t)=>a+(b-a)*t
 function css(node,prop,value){
  if(!originals.has(node))originals.set(node,node.getAttribute('style'))
  if(node.style[prop]!==value)node.style[prop]=value
 }
 function pose(node,x,y,angle,scale=1){
  css(node,'transform','translate3d('+x.toFixed(3)+'%,'+y.toFixed(3)+'%,0) rotate('+angle.toFixed(3)+'deg) scale('+scale.toFixed(4)+')')
 }
 const alpha=(node,t)=>css(node,'opacity',clamp(t).toFixed(3))
 function title(node,t){
  css(node,'clipPath','inset(0 -10% '+(-12+110*(1-t)).toFixed(2)+'% -10%)')
  pose(node,0,(1-t)*34,0)
 }
 function compose(t,entry){
  // Postcard leaves first. One continuous sail grows to drafting scale,
  // then settles into the phone crop before the shoreline is revised.
  const lift=ease(t,.12,.74), land=ease(t,1.20,1.74)
  const plate=ease(t,.27,.81)*(1-ease(t,1.28,1.73))
  const turn=1-entry
  alpha(back,1-ease(t,.17,.56))
  pose(back,11*turn+lift*17,turn*26-lift*24,10-19*turn+lift*14,1-.18*turn)
  alpha(front,1-ease(t,.24,.65))
  pose(front,-11*turn,turn*32,-7+turn*17+lift*7,1-.16*turn+.46*lift)
  alpha(draft,plate*.79)
  alpha(grid,.17+plate*.83)
  construction.forEach((path,i)=>css(path,'strokeDashoffset',(1-ease(t,.22+i*.054,.72+i*.076)).toFixed(3)))
  alpha(portrait,ease(t,1.38,1.77))
  pose(portrait,0,(1-land)*8,6*(1-land),1.31-.31*land)
  const frame=ease(t,1.73,2.06)
  css(shore,'--inset',((1-frame)*53).toFixed(2)+'%')
  const x=mix(1.55-10*turn,0,lift)-land*1.1
  const y=mix(23+21*turn,0,lift)+land*20
  pose(boat,x,y,(-7+17*turn)*(1-lift),mix(.22-.03*turn,.95,lift)-.69*land)
 }
 function spread(progress,phone){
  const open=ease(progress,.02,.51)
  const distance=progress-.51
  const focus=rack.contains(document.activeElement)
  prints.forEach((print,i)=>{
   const side=i-1, a=focus?1:open
   const tilt=bend*(focus?0:1)
   css(print,'rotate','1 '+(side*.7)+' 0 '+(tilt*(phone?-9:-14)).toFixed(2)+'deg')
   if(!phone){
    pose(print,side*(-103*(1-a)+distance*9),(1-a)*(13+5*side)+(i===1?-13:19)*distance+(i===1?-3:4),
         side*(13-8*a)+distance*(i===1?6:3),.84+.16*a)
   }else{
    const sign=i===0?-1:1
    pose(print,i===2?0:-sign*48*(1-a),i===2?-94*(1-a):7*(1-a),i===2?-3:sign*(13-7*a),.88+.12*a)
   }
  })
  css(colour,'clipPath','inset(0 0 0 '+(100*(1-ease(progress,.27,.68))).toFixed(2)+'%)')
  pose(coastalPhoto,0,-3.6*progress,0)
 }
 // Scroll impulses affect the flexible materials only. The displacement
 // decays with elapsed time, independently of frame rate or device.
 let raf=0,lastY=scrollY,lastTime=0,speed=0,bend=0
 function curve(i,energy){
  const {fill,line,d,numbers}=contours[i]
  let n=0
  const shape=energy===0?d:d.replace(/-?[0-9.]+/g,()=>{
   const j=n++,v=numbers[j]
   if(j%2===0)return v
   const x=numbers[j-1]/1600
   return (v+energy*Math.sin(x*7+i*1.4)*(i===3?42:67)).toFixed(1)
  })
  if(line.getAttribute('d')!==shape){
   line.setAttribute('d',shape)
   fill.setAttribute('d',shape+'V420H0Z')
  }
 }
 function glide(now,delta,active){
  const dt=Math.min(75,Math.max(6,now-lastTime))
  lastTime=now
  if(!active||Math.abs(delta)>innerHeight*.78){speed=0;bend=0;return}
  speed=Math.max(-1,Math.min(1,speed*Math.exp(-dt/100)+delta/160))
  bend+=(speed-bend)*(1-Math.exp(-dt/62))
  if(Math.abs(bend)<.004&&Math.abs(speed)<.004){speed=0;bend=0}
  else next()
 }
 const rect=node=>node.getBoundingClientRect()
 function draw(){
  raf=0
  if(reduce.matches)return
  const h=innerHeight,w=innerWidth
  const [names,top,strip,canvas,tide,intro,pile,box,end]=[hosts,lead,story,bench,water,folio,rack,install,home].map(rect)
  const parts=chapters.map(rect)
  const stacked=canvas.width>strip.width*.83
  const focusLine=stacked?canvas.height+(h-canvas.height)*.47:h*.5
  const centers=parts.map(r=>r.top+r.height*.5)
  const progress=focusLine<centers[1]?(focusLine-centers[0])/(centers[1]-centers[0]):1+(focusLine-centers[1])/(centers[2]-centers[1])
  const visible=r=>r.bottom>=-h*.15&&r.top<h*1.25
  const enter=r=>(h-r.top)/h
  glide(performance.now(),scrollY-lastY,visible(tide)||visible(pile))
  lastY=scrollY
  if(visible(names))agents.forEach((li,i)=>{
   const u=ease(enter(names),i*.012,.13+i*.019)
   pose(li,0,48*(1-u),0);alpha(li,.28+.72*u)
  })
  if(visible(top)){
   const u=enter(top)
   title(lead.firstElementChild,ease(u,.01,.32))
   alpha(lead.lastElementChild,.24+.76*ease(u,.12,.4))
  }
  if(visible(strip)){
   compose(progress,ease(enter(strip),.01,.72))
   parts.forEach((r,i)=>{
    const distance=(r.top+r.height*.5-focusLine)/(stacked?h-canvas.height:h)
    const copy=chapters[i].firstElementChild
    const focused=copy.contains(document.activeElement)
    let t=focused?1:ease(distance,.68,.21)
    alpha(copy,focused?1:.51+.49*t*(1-ease(-distance,.26,.72)))
    pose(copy,0,8*(1-t),0)
   })
  }
  if(visible(tide))waves.forEach((wave,i)=>{
   const t=ease(enter(tide),.015*i,.63+i*.049)
   curve(i,bend)
   pose(wave,(i%2?1:-1)*(1-t)*12,28*(1-t),0,1+.29*(1-t))
  })
  if(visible(intro))title(folio.firstElementChild,ease(enter(intro),.04,.4))
  if(visible(pile))spread(range(h-pile.top,0,h+pile.height),w<=520)
  if(box.top<h*1.48 && box.bottom>0){
   const sky=ease(enter(box),-.29,.64)
   css(wash,'transform','scaleY('+(1.5-.56*sky).toFixed(3)+')')
   const t=enter(box)
   const heading=start.querySelector('h2')
   title(heading.firstElementChild,ease(t,0,.28))
   title(heading.lastElementChild,ease(t,.06,.36))
   const up=setup.contains(document.activeElement)?1:ease(t,-.04,.36)
   pose(setup,0,8*(1-up),0,.96+.04*up)
  }
  if(visible(end)){
   const arrival=range(h-end.top,0,end.height)
   pose(out,-145+192*arrival,8*(1-arrival),-3*(1-arrival))
   pose(flock,9*(1-arrival),8*(1-arrival),0)
   css(beam,'transform','rotate('+(23-26*arrival).toFixed(2)+'deg)')
  }
 }
 function next(){if(!raf&&!reduce.matches)raf=requestAnimationFrame(draw)}
 function sync(){
  story.querySelectorAll('.still').forEach(n=>n.remove())
  story.classList.toggle('staticChapters',reduce.matches)
  lastY=scrollY
  speed=bend=0
  if(!reduce.matches){draw();return}
  contours.forEach((_,i)=>curve(i,0))
  for(const [node,style] of originals){
   if(style===null)node.removeAttribute('style')
   else node.setAttribute('style',style)
  }
  originals.clear()
  // With motion off, keep the result of every step next to its explanation.
  chapters.forEach((chapter,i)=>{
   const still=bench.cloneNode(true)
   still.className='still'
   still.querySelectorAll('.artboard>*').forEach(part=>{
    if(!part.matches(['.reverse,.edition,.vessel','.draft,.vessel,.paperGrid','.portrait,.vessel'][i]))part.remove()
   })
   chapter.prepend(still)
  })
 }
 for(const type of ['scroll','resize','pageshow','focusin','focusout'])addEventListener(type,next,{passive:true})
 new ResizeObserver(next).observe(document.body)
 reduce.addEventListener('change',sync)
 document.fonts.ready.then(next)
 sync()
}
bindMotion()
