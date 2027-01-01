const pairs=[
 ['nola','Nola','Food & drink','Build a two-scoop cone and undo just the last choice.'],
 ['overlap','Overlap','Culture','Save festival events and switch to a personal programme.'],
 ['bay','Bay','Architecture','Compare two buildings and open their field notes.']
]
function tile(id,name,category,summary,compact){
 const a=document.createElement('a')
 a.href=(compact?'study.html?demo=':'compare.html?study=')+id
 a.innerHTML='<div class="print"><img width="820" height="560" src="'+(compact?'lab/frames/'+id+'-'+(id==='build'?'before':'after')+'.jpg':'proofs/'+id+'-final-1440.jpg')+'" alt=""></div><div class="captionRow"><strong>'+name+' ↗</strong><span>'+category+'</span></div><p>'+summary+'</p>'
 el(compact?'shorts':'pairs').append(a)
}
for(const demo of records)tile(demo.id,demo.name,demo.category,demo.aim,true)
for(const args of pairs)tile(...args,false)
const groups=[...document.querySelectorAll('[data-kind]')]
const filters=[...document.querySelectorAll('[data-category]')]
function showGroup(type){
 const all=type==='all'
 for(const button of filters)button.setAttribute('aria-pressed',button.dataset.category===type)
 let count=0
 for(const group of groups){
  group.hidden=!all&&group.dataset.kind!==type
  if(group.hidden)continue
  count+=group.querySelectorAll('a').length
  if(!reduce.matches)group.querySelectorAll('.shelf a').forEach((node,i)=>{
   node.getAnimations().forEach(a=>a.cancel())
   node.animate([{opacity:.18,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:320,delay:i*55,fill:'backwards',easing:'ease-out'})
  })
 }
 el('total').textContent=count+' studies'
}
filters.forEach(button=>button.onclick=()=>{
 const type=button.dataset.category
 history.replaceState(null,'',type==='all'?'gallery.html':'?category='+type)
 showGroup(type)
})
const kind=new URLSearchParams(location.search).get('category')
showGroup(groups.some(g=>g.dataset.kind===kind)?kind:'all')
