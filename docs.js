const byId=id=>document.getElementById(id),pin='43868848baae0c71be1fce6e927409741983c155',repo='https://github.com/rendrel/considered';
const targets={codex:['Codex','.agents'],claude:['Claude Code','.claude'],antigravity:['Antigravity','.agent'],gemini:['Gemini CLI','.gemini'],cursor:['Cursor','.cursor']};
let terminalMode=false;
function updateInstall(){const target=byId('docTarget').value,[name,root]=targets[target],dest=root+'/skills/considered';byId('docDestination').textContent=dest;
const cmd='node "$kit/cli.mjs" install --target '+target+' --dir "$PWD"',verify='test "$(git -C "$kit" rev-parse HEAD)" = '+pin;
byId('docCommand').textContent=terminalMode?['kit="$(mktemp -d)"','git -C "$kit" init -q','git -C "$kit" fetch --depth=1 '+repo+'.git '+pin,'git -C "$kit" checkout --detach FETCH_HEAD',verify,cmd].join(' &&\n'):consideredAgentPrompt(name,repo,pin);
byId('docApply').textContent='test -n "$kit" && '+verify+' &&\n'+cmd+' --apply';byId('docApplyBox').hidden=!terminalMode;byId('docMethodLabel').textContent=terminalMode?'Terminal / Preview':'Agent prompt';byId('docAgent').setAttribute('aria-pressed',String(!terminalMode));byId('docCLI').setAttribute('aria-pressed',String(terminalMode));
byId('docSessionStart').textContent='CLI="$PWD/'+dest+'/scripts/cli.mjs"\nprintf \'%s\\n\' \'{"type":"start","brief":{"brief":"Design a ceramics class website."}}\' | node "$CLI" session start\nnode "$CLI" session status';byId('docRemoval').textContent='node "$kit/cli.mjs" uninstall --target '+target+' --dir "$PWD"\nnode "$kit/cli.mjs" uninstall --target '+target+' --dir "$PWD" --apply';
}
byId('docTarget').onchange=updateInstall;byId('docCLI').onclick=()=>{terminalMode=true;updateInstall()};byId('docAgent').onclick=()=>{terminalMode=false;updateInstall()};updateInstall();
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const n=byId(b.dataset.copy);try{await navigator.clipboard.writeText(n.textContent);b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1400)}catch{n.focus();const r=document.createRange();r.selectNodeContents(n);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Selected text';}});
const docLinks=[...document.querySelectorAll('#docNav a')];byId('docSearch').oninput=()=>{const q=byId('docSearch').value.trim().toLowerCase();let count=0;docLinks.forEach(a=>{const match=!q||a.textContent.toLowerCase().includes(q)||document.querySelector(a.hash).textContent.toLowerCase().includes(q);a.hidden=!match;if(match)count++});byId('noResults').hidden=!!count;};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();byId('docSearch').focus()}});
// A fixed reading line also works after search jumps across many sections.
const navLinks=[...document.querySelectorAll('#docNav a,.docToc>a')]
const sections=[...document.querySelectorAll('.docArticle section')]
let currentId,frame
function updateReadingPosition(){
 frame=0
 const line=Math.max(125,innerHeight*.24)
 const selection=innerHeight+scrollY>=document.documentElement.scrollHeight-2
  ?sections.at(-1):sections.filter(section=>section.getBoundingClientRect().top<=line).pop()||sections[0]
 if(selection.id===currentId)return
 currentId=selection.id
 navLinks.forEach(a=>{
  if(a.hash==='#'+currentId)a.setAttribute('aria-current','location')
  else a.removeAttribute('aria-current')
 })
}
function readNextFrame(){if(!frame)frame=requestAnimationFrame(updateReadingPosition)}
addEventListener('scroll',readNextFrame,{passive:true})
addEventListener('resize',readNextFrame)
new ResizeObserver(readNextFrame).observe(document.body)
updateReadingPosition()
const navToggle=byId('docNavToggle'),navMenu=byId('docNav');
function setNavOpen(open){navToggle.setAttribute('aria-expanded',String(open));navToggle.querySelector('span').textContent=open?'−':'+';navMenu.dataset.open=String(open);}
navToggle.onclick=()=>setNavOpen(navToggle.getAttribute('aria-expanded')!=='true');
byId('docSearch').addEventListener('input',()=>{if(byId('docSearch').value.trim())setNavOpen(true)});
docLinks.forEach(a=>a.addEventListener('click',()=>setNavOpen(false)));
setNavOpen(false);
