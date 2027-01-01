/* Considered's original 85-sheet C sculpture, not a generic logo fade.
   The finished shape is precisely the approved static mark. The initial
   sculpture opens in the centre, then becomes the permanent wordmark. */
(()=>{
  const mark=document.querySelector('.hero .consideredMark');
  const word=document.querySelector('.hero .productWord');
  if(!mark||!word)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sheets=[...mark.querySelectorAll('.fold path')];
  if(sheets.length!==85||reduced.matches)return;
  const originals=sheets.map(sheet=>sheet.getAttribute('d'));
  const geometry=sheets.map((_,i)=>{
    const t=i/(sheets.length-1),alpha=(40+t*280)*Math.PI/180;
    return {t,ca:Math.cos(alpha),sa:Math.sin(alpha)};
  });
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
  let raf=0,last=-100,finished=false;
  function shape(progress){
    sheets.forEach((sheet,i)=>{
      const {t,ca,sa}=geometry[i],twist=t*Math.PI*(1.24+progress*.95)+progress*1.8;
      const ct=Math.cos(twist),st=Math.sin(twist);
      const point=(a,b)=>{
        const radial=a*106*ct+b*76*st,z=b*76*ct-a*106*st,r=radial+179;
        return (r*ca+z*.46).toFixed(2)+' '+(r*sa-z*.46).toFixed(2);
      };
      sheet.setAttribute('d','M'+[point(-1,-1),point(1,-1),point(1,1),point(-1,1)].join('L')+'Z');
    });
  }
  function finish(){
    if(finished)return;finished=true;cancelAnimationFrame(raf);
    sheets.forEach((sheet,i)=>sheet.setAttribute('d',originals[i]));
    mark.style.removeProperty('transform');word.style.removeProperty('clip-path');word.style.removeProperty('opacity');
    reduced.removeEventListener('change',finish);document.removeEventListener('visibilitychange',visibility);
    mark.dataset.foldState='settled';
  }
  function visibility(){if(document.hidden)finish()}
  const rect=mark.getBoundingClientRect(),row=mark.parentElement.getBoundingClientRect();
  const travel=row.x+row.width/2-(rect.x+rect.width/2);
  const startScale=innerWidth<=640?1.42:1.62;
  const duration=1780;
  function pose(ms){
    const formation=smooth((ms-110)/1280),arrive=smooth((ms-560)/1000),reveal=smooth((ms-880)/720);
    shape(1-formation);
    mark.style.transform=`translateX(${((1-arrive)*travel).toFixed(2)}px) scale(${(1+(startScale-1)*(1-arrive)).toFixed(3)})`;
    word.style.clipPath=`inset(0 ${((1-reveal)*100).toFixed(2)}% 0 0)`;
    word.style.opacity=reveal.toFixed(3);
  }
  mark.dataset.foldState='opening';pose(0);
  const start=performance.now();
  function run(now){
    const elapsed=now-start;
    if(elapsed>=duration){finish();return;}
    // 30 geometric updates/s for just this brief entrance; no idle rendering.
    if(elapsed-last>=30){pose(elapsed);last=elapsed;}
    raf=requestAnimationFrame(run);
  }
  reduced.addEventListener('change',finish);document.addEventListener('visibilitychange',visibility);
  if(document.hidden)finish();else raf=requestAnimationFrame(run);
})();
