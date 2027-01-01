const chapters=[
 ['Brief','first','First direction · Rowley Way','“What should the user be able to do from start to finish?”','Bay began as a request for a photographic journal. The session asked about the reader’s next step. Our answer was to open the right field notes and find the photographer’s credit.'],
 ['Direction','rowley','Source photograph · Kristina Latypova','Let the photograph set the type.','Your agent studies how reference sites crop photos, place captions and move between stories. In Bay, pale type sits in the shadow of the balconies. The session routes layout, motion and critique work to available specialists or built-in guidance.'],
 ['Revision','pair','Revised view · Two linked photographs','“Let me compare both buildings at once.”','The session kept our preference for full-size photos and serif captions. When we asked for a comparison, the agent added a paired view with links to the notes and kept the original opening.'],
 ['Review','pair','After · Both links visible','Did both links work?','Yes. We opened the M+ notes by clicking and Rowley Way by keyboard. With reduced motion the pair appeared immediately. Inspect the three motion frames. Failed checks send the session back for repair.']
]
const captures=[['final','Before · Compare is available'],['opening','During · Rowley Way appears first'],['pair','After · Both links visible']]
const buttons=document.querySelector('.choices'),frames=el('frames')
let chapterIndex=-1,requestID=0
function showStill(file,label,back=false){
 const ticket=++requestID
 const src=file==='rowley'?'studies/assets/rowley.jpg':'session/'+file+'.jpg'
 const previous=el('still'),next=new Image()
 next.src=src
 next.alt=label
 const swap=()=>{
  if(ticket!==requestID)return
  el('label').textContent=label
  if(previous.getAttribute('src')===src)return
  previous.getAnimations().forEach(a=>a.cancel())
  previous.removeAttribute('id')
  next.id='still'
  previous.after(next)
  const cleanup=()=>previous.remove()
  if(reduce.matches||!next.animate){cleanup();return}
  const a=next.animate([{clipPath:back?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:410,easing:'cubic-bezier(.2,.75,.25,1)'})
  a.onfinish=a.oncancel=cleanup
 }
 next.decode().then(swap,swap)
}
function reviewFrame(i){
 Array.from(frames.children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
 showStill(...captures[i],i===0)
}
Array.from(frames.children).forEach((button,i)=>button.onclick=()=>reviewFrame(i))
function chapter(i){
 if(i===chapterIndex)return
 const [title,file,label,heading,description]=chapters[i]
 Array.from(buttons.children).forEach((button,j)=>button.setAttribute('aria-pressed',i===j))
 const lesson=el('lesson')
 const checkpoint=document.createElement('p'),headline=document.createElement('blockquote'),body=document.createElement('p')
 checkpoint.className='checkpoint'
 checkpoint.textContent=['Checkpoint 1 · Discover','Checkpoint 2 · Build','Checkpoint 5 · Build','Checkpoint 7 · Review recorded'][i]
 headline.textContent=heading
 body.textContent=description
 lesson.replaceChildren(checkpoint,headline,body)
 frames.hidden=i!==3
 if(i===3)reviewFrame(2)
 else if(chapterIndex!==-1)showStill(file,label,i<chapterIndex)
 else el('label').textContent=label
 if(!reduce.matches&&chapterIndex!==-1){
  lesson.getAnimations().forEach(a=>a.cancel())
  lesson.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'})
 }
 chapterIndex=i
}
chapters.forEach(([title],i)=>{
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=()=>chapter(i)
 buttons.append(b)
})
chapter(0)
reduce.addEventListener('change',()=>{if(reduce.matches)document.getAnimations().forEach(a=>a.cancel())})