import pages from './articles.mjs'

const node=(tag,text='')=>{
  const e=document.createElement(tag)
  if(text)e.textContent=text
  return e
}
function control(label,click) {
  const e=node('button',label)
  e.onclick=click
  return e
}
const title=id=>pages[id].split('\n',1)[0].slice(2)
export const hasPage=id=>Object.hasOwn(pages,id)
const list=Object.keys(pages).sort((a,b)=>title(a).localeCompare(title(b),'en'))
// Interpret only the small Markdown subset used by the wiki. All data is text.
function inline(el,line,open){
  const re=/\[([^\]]+)\]\((?:\.\/)?([\w-]+)\.md(?:#[^)]*)?\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g
  let start=0
  for(const m of line.matchAll(re)){
    el.append(line.slice(start,m.index))
    const [,text,id,bold,code,em]=m
    if(id)el.append(hasPage(id)?control(text,()=>open(id)):text)
    else el.append(node(bold?'strong':code?'code':'em',bold||code||em))
    start=m.index+m[0].length
  }
  el.append(line.slice(start))
  return el
}
function render(id,open){
  const article=node('div')
  article.className='article'
  let target=article, block, type=''
  function group(tag){
    if(type!==tag){
      type=tag
      block=node(type)
      target.append(block)
    }
    return block
  }
  for(const raw of pages[id].split('\n').slice(1)){
    const s=raw.trim()
    if(!s){ type=''; continue }
    if(s==='## Spoilers'){
      target=node('details'); target.append(node('summary','Spoilers · Show solutions and outcomes'))
      article.append(target); type=''; continue
    }
    if(s.startsWith('|')){
      if(/^\|[ |:-]+$/.test(s))continue
      const table=group('table'), tr=node('tr')
      for(const cell of s.replace(/^\||\|$/g,'').split('|'))
        tr.append(inline(node(table.childNodes.length?'td':'th'),cell.trim(),open))
      table.append(tr)
      continue
    }
    if(/^([-*]|\d+\.) /.test(s)){
      group(/^\d/.test(s)?'ol':'ul').append(inline(node('li'),s.slice(s.indexOf(' ')+1),open))
      continue
    }
    type=''
    const tag=s.startsWith('## ')?'h3':s.startsWith('### ')?'h4':'p'
    target.append(inline(node(tag),s.replace(/^#+ /,''),open))
  }
  return article
}
export function wiki(dialog,start,back) {
  const stack=[]
  let query=''
  function show(id){
    const controls=node('nav')
    controls.append(control('Back',()=>stack.length?show(stack.pop()):back()))
    if(id){
      controls.append(control('All articles',()=>open('')))
      dialog(title(id),controls,render(id,open))
    }else{
      const search=node('input'),results=node('div')
      search.type='search';search.value=query;search.placeholder='Search the wiki'
      search.setAttribute('aria-label',search.placeholder)
      function draw(){
        query=search.value
        const words=query.toLowerCase().trim().split(/\s+/)
        const byName=[],byBody=[]
        for(const k of list){
          const label=title(k).toLowerCase()
          if(words.every(w=>label.includes(w)))byName.push(k)
          else if(words.every(w=>pages[k].toLowerCase().includes(w)))byBody.push(k)
        }
        const ids=query?[...byName,...byBody]:new Set(['Start','Rules','Travel',...list].filter(hasPage))
        results.replaceChildren(...Array.from(ids,k=>control(title(k),()=>open(k))))
        if(!results.childNodes.length)results.textContent='No matching articles.'
      }
      results.className='index'
      search.oninput=draw; draw()
      dialog('Player wiki',controls,search,results)
      search.focus()
    }
    document.getElementById('dialog').scrollTop=0
    function open(next){ stack.push(id); show(next) }
  }
  show(start)
}
