const studies=[
  {
    "id": "nola",
    "name": "Nola",
    "category": "Ice cream",
    "prompt": "Build a playful site for Nola, a small ice cream counter. Show three flavours and let me put together a cone with up to two scoops and see my total.",
    "change": "Keep my cone in view while I change flavours. Let me take a scoop off without starting again.",
    "notes": [
      "The cone moves in front of the lettering. The menu stays one tap away.",
      "The price list is quick to reach. The small photo gives the shop little personality.",
      "The full-height photograph gives Nola a face, but fixing a mix still means starting over.",
      "The cone stays visible and you can remove one scoop. On small screens it takes space from the list."
    ]
  },
  {
    "id": "overlap",
    "name": "Overlap",
    "category": "Festival",
    "prompt": "Make a one-day poster festival site called Overlap. Give it a graphic identity and let me find talks and workshops and save my picks.",
    "change": "Give me a view of just my picks, in time order. Make it obvious how to get back to the whole programme.",
    "notes": [
      "Two printing inks turn the programme into its own poster.",
      "The schedule is easy to scan. The small graphic makes the festival feel secondary.",
      "The poster fills the opening. Saved talks still get lost in the full programme.",
      "My picks collects saved sessions in time order. Reloading clears the picks."
    ]
  },
  {
    "id": "bay",
    "name": "Bay",
    "category": "Architecture",
    "prompt": "Design Bay, a photographic journal about concrete buildings. Let me browse two buildings, read short field notes and find the photo credits.",
    "change": "Let me compare both buildings at once and go straight from either photograph to its notes.",
    "notes": [
      "The building fills the page. The caption moves into its shadow.",
      "The text has reliable contrast, but the small image hides the depth of the balconies.",
      "Large photographs show the structure. Switching views makes direct comparison difficult.",
      "Compare puts both buildings side by side. The phone crop shows less of each facade."
    ]
  }
]
const wipe=el('wipe'), proof=el('proof'), subjects=[...el('subjects').children]
let active=0, pending=0, follow=false
function slide(n){
 proof.querySelector(".turn")?.remove()
 wipe.value=n
 proof.style.setProperty('--cut',n+'%')
 wipe.setAttribute('aria-valuetext',n+'% '+el('basic').textContent+', '+(100-n)+'% '+el('art').textContent)
 el('basic').setAttribute('aria-pressed',n===100)
 el('art').setAttribute('aria-pressed',n===0)
}
function moveTo(n){
 cancelAnimationFrame(pending)
 if(reduce.matches){slide(n);return}
 const start=performance.now(),value=Number(wipe.value)
 function step(now){
  const t=Math.min(1,Math.max(0,(now-start)/(Math.abs(n-value)===100?920:420)))
  slide(Math.round(value+(n-value)*(t*t*(3-2*t))))
  if(t<1)pending=requestAnimationFrame(step)
 }
 pending=requestAnimationFrame(step)
}
wipe.oninput=()=>{cancelAnimationFrame(pending);slide(+wipe.value)}
el('art').onclick=()=>moveTo(0)
el('basic').onclick=()=>moveTo(100)
function chooseStudy(i){
 active=i
 document.querySelector('.bayReplay').hidden=studies[i].id!=='bay'
 const link=new URL(location.href)
 link.searchParams.set('study',studies[i].id)
 history.replaceState(null,'',link)
 const {id,name,notes,prompt,change}=studies[i]
 subjects.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 const url='studies/'+id+'.html'
 el('openSite').href=url
 el('openSite').textContent='Try '+name+' ↗'
 el('brief').textContent=prompt
 el('request').textContent=change
 el('summary').textContent=follow?'“'+change+'”':notes[0]
 el('basic').textContent=follow?'First pass':'Basic'
 el('art').textContent=follow?'Revised':'Considered'
 el('changeView').textContent=follow?'← Back to the design':'See the follow-up →'
 el('changeView').setAttribute('aria-pressed',follow)
 el('variants').replaceChildren()
 for(const [k,view] of ['plain','first','final'].entries()){
  const a=document.createElement('a'),p=document.createElement('p')
  a.href=url+'?view='+view
  a.textContent=['Basic layout','First direction','After revision'][k]+' ↗'
  p.textContent=notes[k+1]
  el('variants').append(a,p)
 }
 for(const [j,picture] of [...proof.querySelectorAll('picture')].entries()){
  const path='proofs/'+id+(follow?(j?'-first-task-':'-final-task-'):(j?'-plain-':'-final-'))
  picture.firstElementChild.srcset=path+'390.jpg'
  picture.lastElementChild.src=path+'1440.jpg'
  picture.lastElementChild.alt=name+' · '+el(j?'basic':'art').textContent
 }
 cancelAnimationFrame(pending)
 slide(0)
}
subjects.forEach((btn,i)=>btn.onclick=()=>{
 if(i===active)return
 const previous=active
 const old=proof.querySelector('img').currentSrc
 const whole=wipe.value==='0'
 chooseStudy(i)
 proof.querySelector('.turn')?.remove()
 if(reduce.matches)return
 if(!whole){slide(100);moveTo(0);return}
 const page=new Image()
 page.className='turn'
 page.alt=''
 page.src=old
 proof.insertBefore(page,el('seam'))
 const end=i>previous?'inset(0 100% 0 0)':'inset(0 0 0 100%)'
 const turn=page.animate([{clipPath:'inset(0)'},{clipPath:end}],{duration:690,easing:'cubic-bezier(.65,0,.18,1)',fill:'forwards'})
 turn.onfinish=turn.oncancel=()=>page.remove()
})
el('changeView').onclick=()=>{
 follow=!follow
 chooseStudy(active)
 el('compare').scrollIntoView({block:'start',behavior:'instant'})
 slide(reduce.matches?0:100)
 moveTo(0)
}
const selected=studies.findIndex(s=>s.id===new URLSearchParams(location.search).get('study'))
chooseStudy(Math.max(0,selected))
if(!reduce.matches&&scrollY===0&&!location.hash){
 slide(reduce.matches?0:100)
 const stop=()=>clearTimeout(start)
 const start=setTimeout(()=>moveTo(0),660)
 for(const e of ['pointerdown','keydown'])el('compare').addEventListener(e,stop,{once:true})
 reduce.addEventListener('change',()=>{stop();cancelAnimationFrame(pending);slide(0)})
}
