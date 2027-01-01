// Only write scroll progress once per frame. Track positions of stable containers.
const scrollParts=[...document.querySelectorAll('.lock,#compare,.spread,.case')].map(node=>({node}))
let scrollFrame
function track(){
 scrollFrame=0
 if(reduce.matches)return
 for(const part of scrollParts){
  const r=part.node.getBoundingClientRect()
  part.progress=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)))
 }
 for(const {node,progress} of scrollParts)node.style.setProperty('--s',progress.toFixed(4))
 const f=Math.min(1,scrollY/Math.max(260,innerWidth*.32))
 if(word&&(f>0||position!==0)){
  cancelAnimationFrame(frame)
  render(f)
 }
}
function movePage(){if(!scrollFrame&&!reduce.matches)scrollFrame=requestAnimationFrame(track)}
addEventListener('scroll',movePage,{passive:true})
addEventListener('resize',movePage)
if(scrollY>0)movePage()
const word=document.querySelector('.lock .wordmark,.lock h1')
if(word){word.setAttribute('aria-label',word.textContent)
word.replaceChildren(...Array.from(word.textContent,(letter,i)=>{
 const glyph=document.createElement('span')
 glyph.textContent=letter
 glyph.setAttribute('aria-hidden','true')
 glyph.style.animationDelay=(100+i*44)+'ms'
 return glyph
}))
}
const stages=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.classList.add('seen')
  stages.unobserve(target)
 }
},{threshold:.16})
for(const stage of document.querySelectorAll('.spread,.workLead,#install,#process'))stages.observe(stage)
