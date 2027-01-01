const $=id=>document.getElementById(id)
const all=selector=>[...document.querySelectorAll(selector)]
const canvas=document.querySelector('canvas'),preview=canvas.getContext('2d')
const printCanvas=document.createElement('canvas'),ctx=printCanvas.getContext('2d')
printCanvas.width=printCanvas.height=1600
function display(){
 const dim=Math.max(1,Math.round(canvas.getBoundingClientRect().width*devicePixelRatio))
 if(canvas.width!==dim)canvas.width=canvas.height=dim
 preview.imageSmoothingQuality='high'
 preview.drawImage(printCanvas,0,0,dim,dim)
}
new ResizeObserver(display).observe(canvas)
canvas.tabIndex=0
canvas.setAttribute('aria-label','Print preview. Drag or use arrow keys to adjust the crop.')
const sample=document.createElement('canvas'),sc=sample.getContext('2d',{willReadFrequently:true})
const samples=all('#samples button'),types=all('#types button')
let image,source,screenType=0,x=0,y=0,original=false,frame,load=0
const inks=[['Ultramarine','#1522bf','#f6efda'],['Vermilion','#d22d12','#fff3d9'],['Carbon','#1c1a1a','#ecebeb'],['Pine','#004231','#e3f3cd'],['Plum','#49133f','#ffb2ce']]
const press=(button,yes)=>button.setAttribute('aria-pressed',String(yes))
const constrain=(n,b)=>Math.max(-b,Math.min(b,n))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function render(){
 if(!image)return
 const spacing=Number($('space').value),size=1600
 const n=Math.round(size/spacing),step=size/n
 const zoom=Number($('crop').value)/100
 const scale=zoom/Math.min(image.width,image.height)
 const w=image.width*scale,h=image.height*scale
 x=constrain(x,(w-1)/2);y=constrain(y,(h-1)/2)
 const draw=(target,s)=>{
  target.fillStyle='white';target.fillRect(0,0,s,s)
  target.drawImage(image,(.5-w/2+x)*s,(.5-h/2+y)*s,w*s,h*s)
 }
 for(const id of ['space','crop','contrast'])$(id+'Val').textContent=$(id).value+(id==='space'?' px':'%')
 press($('original'),original)
 $('original').textContent=original?'Show print':'Show original'
 if(original){draw(ctx,size);display();return}
 sample.width=sample.height=n
 sc.imageSmoothingQuality='high';draw(sc,n)
 const pixels=sc.getImageData(0,0,n,n).data
 const contrast=Number($('contrast').value)/100
 const threshold=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
 ctx.fillStyle=$('paper').value;ctx.fillRect(0,0,size,size)
 ctx.fillStyle=$('ink').value
 for(let row=0;row<n;row++){
  ctx.beginPath()
  for(let col=0;col<n;col++){
   const i=(row*n+col)*4
   const l=(pixels[i]*.2126+pixels[i+1]*.7152+pixels[i+2]*.0722)/255
   const ink=Math.min(1,Math.max(0,(.5-l)*contrast+.5))
   const left=col*step,top=row*step
   if(screenType===0){
    const radius=step*Math.sqrt(ink/Math.PI)*(1+.22*ink**5)
    ctx.moveTo(left+step/2+radius,top+step/2)
    ctx.arc(left+step/2,top+step/2,radius,0,Math.PI*2)
   }else if(screenType===1)ctx.rect(left,top+step*(1-ink)/2,step+.4,ink*step)
   else if(ink*16>threshold[(row%4)*4+col%4]+.5)ctx.rect(left,top,step+.3,step+.3)
  }
  ctx.fill()
 }
 display()
}
// Peel away a snapshot of the previous ink. The export canvas always has the new print.
let transfer
function pull(duration=650){
 transfer?.remove()
 if(reduced.matches||!image)return
 const sheet=document.createElement('canvas')
 sheet.className='transfer'
 sheet.setAttribute('aria-hidden','true')
 sheet.width=canvas.width;sheet.height=canvas.height
 sheet.getContext('2d').drawImage(canvas,0,0)
 transfer=sheet
 canvas.after(sheet)
 const reveal=sheet.animate([{clipPath:'inset(0)'},{clipPath:'inset(100% 0 0 0)'}],{duration,easing:'cubic-bezier(.52,.01,.23,1)',fill:'forwards'})
 reveal.onfinish=reveal.oncancel=()=>sheet.remove()
}
function update(){
 original=false;cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
}
function choose(i){
 screenType=i;types.forEach((b,j)=>press(b,i===j));update()
}
function reset(){
 x=0;y=source==='apollo'?.075:0
 $('crop').value=source==='apollo'?155:100
 $('contrast').value=source==='alps'?180:140
 $('space').value=11
 $('ink').value=inks[0][1];$('paper').value=inks[0][2]
 choose(0)
}
async function openImage(url,name,key){
 const token=++load
 const next=new Image();next.src=url
 try{
  await next.decode()
  if(token!==load)return
  if(next.width*next.height>40000000)throw Error()
  image=next;source=key;$('name').textContent=name
  $('notice').textContent=''
  samples.forEach(b=>press(b,b.dataset.file===key))
  reset()
  if(!reduced.matches){
   original=true;render();pull(1240);original=false;render()
  }
 }catch{if(token===load)$('notice').textContent='Could not open this image. Try a smaller JPEG, PNG or WebP.'}
 finally{if(url.startsWith('blob:'))URL.revokeObjectURL(url)}
}
function imported(file){
 if(!file)return
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15000000){
  $('notice').textContent='Choose a JPEG, PNG or WebP up to 15 MB.';return
 }
 openImage(URL.createObjectURL(file),file.name,'local')
}
$('open').onclick=()=>$('file').click()
$('file').onchange=()=>{imported($('file').files[0]);$('file').value=''}
window.ondragover=e=>e.preventDefault()
window.ondrop=e=>{e.preventDefault();imported(e.dataTransfer.files[0])}
samples.forEach(b=>b.onclick=()=>openImage(b.querySelector('img').src,b.getAttribute('aria-label'),b.dataset.file))
types.forEach((b,i)=>b.onclick=()=>{pull();choose(i)})
inks.forEach(([name,a,b])=>{
 const button=document.createElement('button')
 button.style.background='linear-gradient(125deg,'+a+' 50%,'+b+' 50%)'
 button.setAttribute('aria-label',name);button.title=name
 button.onclick=()=>{pull();$('ink').value=a;$('paper').value=b;update()}
 $('palette').append(button)
})
$('swap').onclick=()=>{pull();const prev=$('paper').value;$('paper').value=$('ink').value;$('ink').value=prev;update()}
all('input:not([type=file])').forEach(i=>i.oninput=()=>{transfer?.remove();update()})
$('reset').onclick=reset
$('original').onclick=()=>{pull();original=!original;render()}
$('export').onclick=e=>{
 if(!image){e.preventDefault();return}
 const was=original;original=false;render()
 try{
  e.currentTarget.download='raster-'+source+'.png'
  e.currentTarget.href=printCanvas.toDataURL('image/png')
 }catch{
  e.preventDefault();$('notice').textContent='Export failed. Try a smaller image.'
 }finally{if(was){original=true;render()}}
}
let drag
canvas.onpointerdown=e=>{
 transfer?.remove()
 if(!e.isPrimary||e.button!==0)return
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,left:e.clientX,top:e.clientY,x,y}
}
canvas.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 x=drag.x+(e.clientX-drag.left)/canvas.clientWidth
 y=drag.y+(e.clientY-drag.top)/canvas.clientHeight
 cancelAnimationFrame(frame);frame=requestAnimationFrame(render)
}
canvas.onlostpointercapture=()=>{drag=null}
canvas.onkeydown=e=>{
 const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(!delta)return
 e.preventDefault();x+=delta[0]*.025;y+=delta[1]*.025;render()
}
const guide=document.querySelector('dialog')
$('help').onclick=()=>guide.showModal()
$('close').onclick=()=>guide.close()
document.querySelector('.brand svg').innerHTML=Array.from({length:16},(_,i)=>'<circle fill="#dcfb7a" cx="'+(4+i%4*7)+'" cy="'+(4+Math.floor(i/4)*7)+'" r="'+(3.4-i%4*.55-Math.floor(i/4)*.35)+'"/>').join('')
samples[0].click()
