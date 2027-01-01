const fullStudy=!!el('studyName')
const idFromURL=new URLSearchParams(location.search).get('demo')
let current=fullStudy?records.find(x=>x.id===idFromURL)||records[0]:records[0]
const stage=el('stage'),topics=document.querySelector('.topics')
const stageState={}
const topicButtons=[],steps=[...document.querySelectorAll('.actions button')]
let revisedView=new URLSearchParams(location.search).get('version')!=='first',step=0
function showCheckpoint(i){
 step=i
 const d=current
 const parts=[
 ['Discover','Who will use this, and what situation are they in?',d.answer],
 ['Build',d.direction,'The session suggested control and motion specialists. We kept native buttons for keyboard access and gave each state change a reduced-motion alternative.'],
 ['Change','“'+d.keep+'”',d.changed],
 ['Review recorded',d.tested,'The recorded review includes desktop, phone and motion captures. The CLI can flag missing frames and return failed checks for repair.']
 ]
 const [phase,title,desc]=parts[i]
 steps.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 el('recordName').textContent=d.name+' / '+phase
 el('revision').textContent='Checkpoint '+[1,2,5,8][i]
 const quote=document.createElement('p'),why=document.createElement('p')
 quote.textContent=title
 why.textContent=desc
 el('trace').replaceChildren(quote,why)
 const tags=document.createElement('code')
 tags.textContent=['session start','session answer','session change','session review'][i]
 el('trace').append(tags)
 animateChange(el('trace'),[{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}],240)
}
function displayExample(animate=true){
 const d=current
 el('initial').setAttribute('aria-pressed',!revisedView)
 el('revised').setAttribute('aria-pressed',revisedView)
 for(const b of topicButtons)b.setAttribute('aria-pressed',b.dataset.id===d.id)
 el('headline').textContent=revisedView?'Try a follow-up':'The first brief'
 el('briefText').textContent='“'+(revisedView?d.follow:d.brief)+'”'
 el('tip').textContent=revisedView?d.tip:d.initial
 const url='study.html?demo='+d.id+(revisedView?'':'&version=first')
 el('readStudy').href=fullStudy?'#process':url
 el('readStudy').textContent=fullStudy?'See the checkpoints ↓':'Open the '+d.name+' study ↗'
 if(fullStudy)history.replaceState(null,'',url+location.hash)
 mountExample(stage,d.id,revisedView,stageState[d.id]??={})
 if(animate){
  animateChange(stage,[{opacity:.38,clipPath:'inset(0 7% 0 0)'},{opacity:1,clipPath:'inset(0)'}],350)
  animateChange(el('briefText'),[{opacity:.1,transform:'translateY(7px)'},{opacity:1,transform:'none'}],230)
 }
}
if(fullStudy){
 document.title=current.name+' · Considered design library'
 el('studyName').textContent=current.name
 el('objective').textContent=current.aim
 topics.textContent=current.category
 el('task').textContent=current.evidence
 for(const key of ['before','during','after']){
  const item=document.createElement('a')
  item.href='lab/frames/'+current.id+'-'+key+'.jpg'
  const image=new Image(820,560)
  image.src=item.href
  image.alt=current.name+' '+key+' the change'
  item.append(image,key[0].toUpperCase()+key.slice(1)+' ↗')
  document.querySelector('.strip').append(item)
 }
}else for(const item of records.slice(0,2)){
 const b=document.createElement('button')
 b.textContent=item.topic
 b.dataset.id=item.id
 b.onclick=()=>{
  if(item===current)return
  current=item
  displayExample()
  showCheckpoint(step)
 }
 topics.append(b);topicButtons.push(b)
}
el('initial').onclick=()=>{if(revisedView){revisedView=false;displayExample()}}
el('revised').onclick=()=>{if(!revisedView){revisedView=true;displayExample()}}
steps.forEach((b,i)=>b.onclick=()=>showCheckpoint(i))
el('prev').onclick=()=>showCheckpoint((step+3)%4)
el('next').onclick=()=>showCheckpoint((step+1)%4)
displayExample(false)
showCheckpoint(0)
