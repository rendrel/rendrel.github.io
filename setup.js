const repo='https://github.com/rendrel/considered',pin='43868848baae0c71be1fce6e927409741983c155'
const agents={
 codex:['Codex','.agents'],claude:['Claude Code','.claude'],antigravity:['Antigravity','.agent'],gemini:['Gemini CLI','.gemini'],cursor:['Cursor','.cursor']
}
let cliMode=false
let generation=0
function mode(cli){
 generation++
 const target=el('host').value
 const [name,dir]=agents[target]
 const dest=dir+'/skills/considered'
 const cmd='node "$kit/cli.mjs" install --target '+target+' --dir "$PWD"'
 const verify='test "$(git -C "$kit" rev-parse HEAD)" = '+pin
 const promptText=consideredAgentPrompt(name,repo,pin)
 const inspect=['kit="$(mktemp -d)"','git -C "$kit" init -q','git -C "$kit" fetch --depth=1 '+repo+'.git '+pin,'git -C "$kit" checkout --detach FETCH_HEAD',verify,cmd].join(' &&\n')
 cliMode=cli
 el('destination').textContent=dest
 el('reload').textContent='Restart '+name+' if needed or point it directly to '+dest+'/SKILL.md.'
 el('agent').setAttribute('aria-pressed',String(!cli))
 el('cli').setAttribute('aria-pressed',String(cli))
 el('command').textContent=cli?inspect:promptText
 el('second').hidden=!cli
 el('apply').textContent='test -n "$kit" && '+verify+' &&\n'+cmd+' --apply'
 el('copy').textContent=cli?'Copy preview':'Copy prompt'
 el('hint').textContent=cli?'Preview from your project folder on macOS or Linux.':'Paste into '+name+' with your project open. Review the plan before approving.'
 el('status').textContent=el('done').textContent=''
}
el('host').onchange=()=>mode(cliMode)
el('agent').onclick=()=>mode(false)
el('cli').onclick=()=>mode(true)
mode(false)
function copy(from,to){return async()=>{
 const block=el(from),value=block.textContent,revision=++generation
 for(const id of ['done','status'])el(id).textContent=''
 try{
  await navigator.clipboard.writeText(value)
  if(revision===generation)el(to).textContent='Copied'
 }catch{
  if(revision!==generation)return
  block.focus({preventScroll:true})
  const selection=getSelection()
  const range=document.createRange()
  range.selectNodeContents(block)
  selection.removeAllRanges()
  selection.addRange(range)
  el(to).textContent='Text selected. Use your device’s Copy command.'
 }
}}
el('copy').onclick=copy('command','status')
el('core').onclick=copy('apply','done')
