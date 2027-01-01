const $=id=>document.getElementById(id)
const recipes=[['Lime','Sharp, green and zippy.','#e2ee4b'],['Tangerine','Juicy with a salty finish.','#ff9925'],['Cherry','Dark fruit, soft vanilla.','#fb294b']]
let quantities=[0,0,0],saved=false
if(!document.documentElement.classList.contains('embedded'))try{const data=JSON.parse(localStorage.getItem('pip-six'));if(Array.isArray(data)&&data.length===3&&data.every(n=>Number.isInteger(n)&&n>=0)&&data.reduce((a,b)=>a+b,0)===6){quantities=data;saved=true}}catch{}
const counter=recipes.map(([name,desc,color],i)=>{
 const row=document.createElement('div')
 row.className='flavour row';row.style.setProperty('--color',color)
 row.innerHTML='<div><strong>'+name+'</strong><p>'+desc+'</p></div><div class="row"><button aria-label="Remove '+name+'">−</button><output></output><button aria-label="Add '+name+'">+</button></div>'
 $('flavours').append(row)
 row.querySelectorAll('button').forEach((button,j)=>button.onclick=()=>{saved=false;quantities[i]+=j?1:-1;draw()})
 return row
})
let last=[]
function draw(){
 const sum=quantities.reduce((a,b)=>a+b,0)
 $('badge').textContent=sum
 $('count').textContent=sum<6?(6-sum)+' to go':saved?'Mix saved on this device':'Box full · $18'
 $('review').disabled=sum!==6
 $('clear').disabled=!sum
 $('cans').replaceChildren()
 counter.forEach((row,i)=>{
  row.querySelector('output').textContent=quantities[i]
  const buttons=row.querySelectorAll('button')
  buttons[0].disabled=!quantities[i];buttons[1].disabled=sum===6
 })
 const cans=quantities.flatMap((n,i)=>Array(n).fill(i))
 for(let i=0;i<6;i++){
  const can=document.createElement('div');can.className='can'
  if(i<sum){can.classList.add('full');can.style.setProperty('--color',recipes[cans[i]][2]);can.textContent='pip'}
  if(cans[i]===last[i])can.style.animation='none'
  else can.style.animationDelay=(Math.max(0,i-last.length)*72)+'ms'
  $('cans').append(can)
 }
 last=cans
}
function change(values){saved=false;quantities=values;draw()}
$('clear').onclick=()=>{if(!document.documentElement.classList.contains('embedded'))try{localStorage.removeItem('pip-six')}catch{}change([0,0,0])}
$('even').onclick=()=>change([2,2,2])
const modal=document.querySelector('dialog')
$('review').onclick=()=>{
 $('title').textContent='Your box'
 $('lines').innerHTML=recipes.map(([name],i)=>quantities[i]?'<p>'+quantities[i]+' × '+name+'</p>':'').join('')
 modal.showModal()
}
$('close').onclick=$('edit').onclick=()=>modal.close()
$('save').onclick=()=>{try{localStorage.setItem('pip-six',JSON.stringify(quantities));saved=true;modal.close();draw()}catch{$('title').textContent='Storage unavailable'}}
draw()
const splash=document.querySelector('.top img')
const noMotion=matchMedia('(prefers-reduced-motion:reduce)')
splash.parentElement.onpointermove=e=>{
 if(e.pointerType==='mouse'&&!noMotion.matches)splash.style.rotate=(e.clientX/innerWidth-.5)*14+'deg'
}
splash.parentElement.onpointerleave=()=>splash.style.rotate=''
const pour=new IntersectionObserver(events=>{
 for(const {isIntersecting,target} of events)if(isIntersecting){
  pour.unobserve(target)
  if(!noMotion.matches)target.animate([{translate:'-34px 0',opacity:0},{translate:'0 0',opacity:1}],{duration:500,delay:75*counter.indexOf(target),fill:'backwards',easing:'ease-out'})
 }
})
counter.forEach(row=>pour.observe(row))
