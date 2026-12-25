import {here,code,title,tier,ages} from './atlas.mjs'
import {plan,direction,depth,locks,type,damage,hazards,harm} from './stone.mjs'
import {free,power} from './ways.mjs'
import {page,section,preview} from './base.mjs'
function routeTo(c,field,b){
  const f=c.f,n=here(c)
  const dig=power(c),risk=[]
  return plan(n,b,(i,j)=>{
    const k=type(f,i,j)
    const blocked=!free(c,i,j,k)
    if(risk[j]===undefined)risk[j]=preview(c,j,field[j]).total
    return 1+(blocked?Math.ceil(depth(f,i,j)/dig)+3:0)+(f.compass?risk[j]*2:0)
  })
}
export function suggestion(c,field,long=false) {
  const f=c.f,n=here(c),b=f.target
  if(b<0)return ''
  if(b===n)return 'Pin · '+title(n)+' reached.'
  const route=routeTo(c,field,b)
  const m=route[1],k=type(f,n,m)
  const note='Pin · '+title(b)+' · '+direction(n,m)+' to '+code(m)+(free(c,n,m,k)?'':' through '+locks[k].toLowerCase())
  if(!long)return note
  return note+'\n'+route.map(code).join(' → ')+'. '+(f.compass?'Avoiding current hazards':'Ignoring hazards')+'. Advice assumes present fields. Breaking a wall can change them.'
}
export function mapActions(c,add,field) {
  const a=section(add,'Survey'),f=c.f
  const choose=(k,label,line,fn)=>a(k,label,line,()=>{fn();c.log(line||label)},{hours:0})
  if(f.panel==='map') {
    choose('safe',f.compass?'Allow risky routes':'Prefer safer routes','Recalculate after each change.',()=>{f.compass=!f.compass})
    if(f.scored.length<80){
      const searched=new Set(f.scored)
      const next=routeTo(c,field,n=>!searched.has(n)).at(-1)
      a('nearest','Pin next unsearched room · '+code(next),next===here(c)?'Search this room first.':'Weigh distance, digging and your current safety preference.',()=>{
        f.target=next
        page(c,'','I find a clean space among the chalk marks. '+title(next)+'.')
      },{hours:0})
    }
    if(f.target>=0)choose('unpin','Clear the pin','',()=>{f.target=-1})
    ages.forEach(([name],i)=>choose('zone'+i,'Pin · '+(i+1)+' '+name,'Choose a row and column.',()=>{f.zone=i;f.panel='row'}))
  } else if(f.panel==='row') {
    for(let i=0;i<4;i++)choose('row'+i,'Row '+(i+1),[0,1,2,3].map(j=>title(f.zone*16+i*4+j)).join(' / '),()=>{f.row=i;f.panel='column'})
  } else for(let j=0;j<4;j++) {
    const dest=f.zone*16+f.row*4+j
    choose('pin'+j,title(dest),'Guide my next steps. No travel.',()=>{f.target=dest;page(c,'','A pin in the old survey. '+title(dest)+'.')})
  }
}
