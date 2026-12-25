// Article source for the server, offline bundle and portable Markdown index.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const base=new URL('./wiki/',import.meta.url)
const top=new URL('./WIKI.md',import.meta.url)
export function articles(){
  const pages={}
  for(const file of readdirSync(base).sort()){
    if(!/^[\w-]+\.md$/.test(file)||file==='WRITING.md') continue
    pages[file.slice(0,-3)]=readFileSync(new URL(file,base),'utf8').replaceAll('\r','').trim()
  }
  return pages
}
const title=s=>s.split('\n',1)[0].replace(/^# /,'')
const shared=['Start','Rules','Travel']
function generate(pages) {
  const line=id=>'- ['+title(pages[id])+'](wiki/'+id+'.md)'
  const order=Object.keys(pages).filter(k=>!shared.includes(k)).sort((a,b)=>title(pages[a]).localeCompare(title(pages[b]),'en'))
  return ['# Unabridged player wiki','',
    'Open **Guide** in the game to look up a place and walk there. The in-game wiki lets you search these articles offline and keeps solutions folded until you open them. In these files, stop at **Spoilers** to discover the rest for yourself.','',
    ...shared.filter(k=>pages[k]).map(line),'- [Playing by command line](CLI.md)','','## Adventures','',...order.map(line),'',
    '[Writing and updating articles](wiki/WRITING.md) · [Project guide](README.md)',''].join('\n')
}
if(import.meta.main){
  const pages=articles(),index=generate(pages)
  if(!process.argv.includes('--check'))writeFileSync(top,index)
  else {
    const issues=[]
    const ids=readdirSync(new URL('./game/',import.meta.url)).filter(f=>/^[\w-]+\.mjs$/.test(f)).map(f=>f.slice(0,-4))
    for(const id of [...shared,...ids]) if(!pages[id])issues.push('Missing '+id+'.md')
    for(const [id,article] of Object.entries(pages)){
      if(!/^# .+\n/.test(article))issues.push(id+' needs a title')
      for(const [,target] of article.matchAll(/\]\((?:\.\/)?([\w-]+)\.md(?:#[^)]*)?\)/g))
        if(!pages[target])issues.push(id+' links missing '+target)
    }
    if(readFileSync(top,'utf8').replaceAll('\r','')!==index)issues.push('Refresh index with node wiki.mjs')
    if(issues.length){
      console.error(issues.length+' wiki issues · '+issues.slice(0,5).join(', '))
      process.exitCode=1
    }
  }
}
