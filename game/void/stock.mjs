// A small material picker shared with the March diaspora. Stays entirely
// in the host module's state. Never auto-spend equipment or another
// adventure's named keepsake. Evaluates current stock again at every step.
export function materials(c,tags,base=[]){
  return [...new Set([...base,...tags.split(' ').flatMap(t=>c.tagged(t))])]
    .filter(id=>c.state.bag[id]&&!c.items[id].slot)
}
export function choices(c,add,{id,label,options,min=1,group,hint,hours=1,disabled='',cost={},effect}){
  const f=c.f
  const stock=options.filter(k=>c.count(k)>=min+(cost[k]||0))
  const pages=Math.ceil(stock.length/4)
  const p=(f['page'+id]||0)%Math.max(1,pages)
  if(!stock.length)add(id+'Need',label,{hours,group,hint,disabled:disabled||'Bring materials'},()=>c.log('Nothing suitable.'))
  for(const k of stock.slice(p*4,p*4+4)) {
    const name=c.item(k).name
    add(id+k,label+' · '+name,{hours,group,hint,disabled,cost:{...cost,[k]:min+(cost[k]||0)}},()=>effect(k,name))
  }
  if(pages>1)add(id+'More','More materials for '+label.toLowerCase()+' ('+(p+1)+'/'+pages+')',{hours:0,group},()=>{
    f['page'+id]=(p+1)%pages;c.log('You lay out the next set of materials.')
  })
}
