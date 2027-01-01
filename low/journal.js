const stories=[
 ['The edge of the map','06:12','Dawn',[
 'Before the path ends, the sound changes. For the last mile the water has been a steady shushing behind the stone wall. Now each wave breaks into a dozen smaller sounds, as if someone has tipped a drawer of cutlery down the cliff.',
 'I take the map out of my pocket. There is a little white tooth where the headland ought to be. I try to line it up with the black stack just offshore. The stack seems much too large to go unmentioned.',
 'On the way here, the woman who opens the shop told me that the stack had once been an arch. She drew the arch on a paper bag with a pencil she kept tucked behind her ear. She had seen it fall when she was nine, from the window of the school bus.',
 'There was a second thing she drew, just above the arch. A small rectangle with two wheels. In the shelter of the wall I unfold the bag again. Each window of the bus has a face in it.']],
 ['The borrowed boat','13:40','Low tide',[
 'A red boat rests on the flat of the beach. A man in green waders walks around it twice, counting under his breath. The paint on the bow has worn through to blue, then yellow, then a soft grey that might be the wood itself.',
 'He asks if I have seen a dog. I have seen a lot of things since breakfast, including a rook pushing a mussel along a railing, but I have not seen a dog. We stand in the boat’s short shadow and wait.',
 'The boat is his sister’s. Every spring he borrows it for one day to row out to the island where they grew up. He brings a thermos and the key to a house that lost its door in a winter storm. The dog usually beats him to the beach.',
 'When the tide begins to turn, a wet black head lifts out of the channel. The man shakes his head, takes the rope from the bow and lays it in a neat circle on the sand. He sits down in the middle of it.']],
 ['A light left on','21:08','Dusk',[
 'By the time I reach the last gate the lighthouse has come on. I notice it first in a rain puddle. A bright coin appears at the toe of my boot and disappears before I can step around it.',
 'The cottage beside the tower has two lit windows. Through one I can make out the long leaves of a houseplant. Through the other, nothing at all. I imagine a kitchen table under the sill and a bowl of oranges rolling gently towards the wall.',
 'For a while I time the flashes against my footsteps. Ten paces in the dark, one in the light. The path climbs and my stride shortens. By the gate it takes only seven.',
 'At the bend I look back for the last time. The lamp has gone behind the hill. There is still a square of yellow in the grass, low down, from the kitchen window.']]
]
const $=id=>document.getElementById(id)
const setting=matchMedia('(prefers-reduced-motion: reduce)')
let current=0,marks=new Set()
try{marks=new Set(JSON.parse(localStorage.getItem('low-stories')||'[]').filter(n=>Number.isInteger(n)&&stories[n]))}catch{}
function label(){
 $('saved').textContent='Reading list ('+marks.size+')'
 $('mark').textContent=marks.has(current)?'Remove from list −':'Save essay ＋'
}
function openStory(n,read=false,animate=true){
 const ahead=n>current
 current=(n+3)%3
 const [title,time,part,copy]=stories[current]
 document.title=title+' — Low Water'
 const image=document.querySelector('.plate')
 document.querySelector('.previousPlate')?.remove()
 if(animate&&!setting.matches){
  const old=image.cloneNode(false)
  old.classList.add('previousPlate')
  image.after(old)
  const ease='cubic-bezier(.65,0,.2,1)'
  const turn=old.animate([{clipPath:'inset(0)'},{clipPath:ahead?'inset(0 100% 0 0)':'inset(0 0 0 100%)'}],{duration:1150,easing:ease,fill:'forwards'})
  turn.onfinish=turn.oncancel=()=>old.remove()
  image.getAnimations().forEach(a=>a.cancel())
  image.animate([{scale:1.13},{scale:1}],{duration:1550,easing:'cubic-bezier(.18,.68,.19,1)'})
  for(const [i,id] of ['chapter','title','heading','body'].entries()){
   const part=$(id)
   part.getAnimations().forEach(a=>a.cancel())
   part.animate([{opacity:0,translate:'0 26px',clipPath:'inset(0 0 100% 0)'},{opacity:1,translate:'0 0',clipPath:'inset(-8%)'}],{duration:700,delay:i*75,easing:'cubic-bezier(.2,.72,.16,1)',fill:'backwards'})
  }
 }
 image.style.setProperty('--y',[0,50,100][current]+'%')
 $('chapter').textContent='Essay 0'+(current+1)+' / 03   ·   '+part
 $('title').textContent=$('heading').textContent=title
 $('time').textContent=time+'   /   '+part
 $('body').replaceChildren(...copy.map(t=>{const p=document.createElement('p');p.textContent=t;return p}))
 $('more').textContent='Next — '+stories[(current+1)%3][0]+' →'
 label()
 const url=new URL(location.href)
 url.searchParams.set('essay',String(current+1))
 if(read)url.hash='story'
 history.replaceState(null,'',url)
 if(read){$('story').tabIndex=-1;$('story').focus({preventScroll:true});$('story').scrollIntoView({behavior:'instant'})}
}
const modal=document.querySelector('dialog')
function link(i,photo=false){
 const b=document.createElement('button')
 b.innerHTML=(photo?'<span class="photo" style="--y:'+i*50+'%"></span>':'')+stories[i][0]+(photo?'<small>'+stories[i][1]+' ↗</small>':'')
 b.onclick=()=>{if(modal.open)modal.close();openStory(i,true)}
 return b
}
stories.forEach((_,i)=>$('index').append(link(i,true)))
$('saved').onclick=()=>{
 $('list').replaceChildren(...Array.from(marks,i=>link(i)))
 if(!marks.size)$('list').textContent='Your list is empty. Choose “Save essay” beside a story to keep it here.'
 modal.showModal()
}
$('close').onclick=()=>modal.close()
$('mark').onclick=()=>{
 if(marks.has(current))marks.delete(current);else marks.add(current)
 label()
 try{localStorage.setItem('low-stories',JSON.stringify([...marks]))}catch{modal.querySelector('small').textContent='Available in this tab only.'}
}
$('next').onclick=()=>openStory(current+1)
$('prev').onclick=()=>openStory(current-1)
$('more').onclick=()=>openStory(current+1,true)
$('title').setAttribute('aria-live','polite')
const initial=Number(new URL(location.href).searchParams.get('essay'))
openStory([1,2,3].includes(initial)?initial-1:0,false,false)
if(document.documentElement.classList.contains('embedded')){
 const read=document.querySelector('#cover .caption a')
 read.target='_top'
 const updateLink=()=>{read.href='./?essay='+(current+1)+'#story'}
 updateLink()
 for(const id of ['prev','next'])$(id).addEventListener('click',updateLink)
}
const coast=document.querySelector('.plate')
const mast=document.querySelector('#cover h1')
function ebb(){
 const depth=setting.matches?0:Math.min(1,scrollY/innerHeight)
 coast.style.translate='0 '+depth*23+'%'
 mast.style.translate='0 '+depth*110+'px'
}
addEventListener('scroll',ebb,{passive:true})
setting.addEventListener('change',ebb)
