// A single short, pinned instruction shared by the landing page and docs.
function consideredAgentPrompt(agent,repo,revision){
 return `Install Considered for ${agent} in this project.\n${repo}/tree/${revision.slice(0,12)}\nUse the README. Preview first; ask before applying. Preserve files; core only.`
}
