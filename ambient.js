/* Suspend ambient loops offscreen and in background tabs, without touching scroll-driven poses. */
(()=>{
 const scenes=[...document.querySelectorAll('.scene,.harbour')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new Map(scenes.map(n=>[n,false]));
 const refresh=()=>scenes.forEach(n=>n.classList.toggle('is-alive',visible.get(n)&&!document.hidden&&!reduced.matches));
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>visible.set(e.target,e.isIntersecting));refresh()},{threshold:.12});
 scenes.forEach(n=>observer.observe(n));document.addEventListener('visibilitychange',refresh);reduced.addEventListener('change',refresh);
})();
