const mode=new URLSearchParams(location.search).get('view')
const plain=mode==='plain', revised=!plain&&mode!=='first'
document.documentElement.className=plain?'plain':revised?'final':'first'
const get=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
