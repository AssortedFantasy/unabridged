import { items,finds,titles,stories,cases,stolen } from './catalogue.mjs'
import { ui,paginate,menu,move,home,roomName,code,kept,listed,reason } from './common.mjs'

const edges=['AB','BC','DE','EF','GH','HI','AD','BE','CF','DG','EH','FI']
export const links=(f,i,all=false)=>edges.filter(k=>k.includes(code(i))&&(all||!f.closed.includes(k)))
  .map(k=>k.replace(code(i),'').charCodeAt(0)-65)
export const hall=i=>code(i)+' · '+roomName(i)
const edge=(i,j)=>[code(i),code(j)].sort().join('')
export const seats={
  shelf:['High cabinet','Fits three objects instead of two.',{wood:1}],
  bench:['Rest bench','Visitors recover two steps.',{wood:1}],
  table:['Handling table','One extra point for touching an original. Casts alone do not count.',{cloth:1}],
  hood:['Listening hood','Ask a second personal question here, even without heart training.',{cloth:1}],
  glass:['Reading light','A correctly attributed object gives two extra points once per room.',{oil:1}],
  desk:['Comparison desk','Two matching objects in this room count as a link even if they came from the same cache.',{ink:1}],
  bridge:['Model bridge','Step across a missing doorway or a single intervening room on the same row or column.',{iron:1}],
  cushion:['Children’s corner','Each represented family, play or food subject adds one point.',{bread:1}]
}
export const fit=r=>r.fit?seats[r.fit][0]:'Bare'
export const capacity=r=>r.fit==='shelf'?3:2
export const displayName=(c,o)=>(o.copy?'Copy · ':'')+c.item(o.id).name
export function subject(c,id) {
  if(finds[id])return finds[id].theme
  const tags=c.item(id).tags
  const sets={food:'food fish bread tea honey grain fruit',kin:'kin gift',work:'tool ore material',art:'luxury art dye jewel gem',war:'weapon blade armor sword',wild:'animal herb plant feather',route:'map mount sail',body:'clothing cloth medicine',faith:'holy relic',play:'toy game'}
  return Object.keys(sets).find(k=>sets[k].split(' ').some(v=>tags.includes(v)))||'work'
}
export function label(c,o) {
  const info=finds[o.id]
  return displayName(c,o)+' · '+titles[subject(c,o.id)]+(info?' · '+info.mat+' · '+stories[info.track].name:' · guest object')
}
export function map(c) {
  const f=c.f
  return [0,3,6].map(i=>[i,i+1,i+2].map(j=>{
    const r=f.rooms[j]
    return hall(j)+' '+r.objects.length+'/'+capacity(r)+(r.fit?' '+fit(r):'')
  }).join('    ')).join('\n')+'\nClosed doors · '+(f.closed.join(', ')||'none')
}
export function inventory(c,kind) {
  const f=c.f,placed=listed(f)
  if(kind==='copy')return Object.keys(f.files).filter(k=>f.files[k].copies).flatMap(k=>cases[k].ids).filter(id=>!placed.some(o=>o.copy&&o.id===id))
  const held=Object.keys(c.state.bag)
  if(kind==='loan')return held.filter(k=>!finds[k]&&k!=='coin'&&c.items[k]&&!placed.some(o=>!o.copy&&o.id===k))
  return held.filter(k=>finds[k]&&!placed.some(o=>!o.copy&&o.id===k))
}
export const roomView=(c,i)=>hall(i)+' · '+fit(c.f.rooms[i])+'\n'+(c.f.rooms[i].objects.map(o=>label(c,o)).join('\n')||'Empty room.')
export function floorScene(c) {
  const f=c.f,i=f.pos,r=f.rooms[i]
  const top=roomView(c,i)
  if(f.menu==='pick')return top+'\n'+kindNames[f.kind]+'. '+(f.kind==='copy'?'You can display a facsimile beside the original.':'The museum holds the actual object until you retrieve it. Equipment is taken off. Keep anything you need on the road.')
  if(f.menu==='fit')return top+'\nOne fitting per room. Replacing it uses new supplies. A pocket colony or craft 5 can refit from scrap.'
  return map(c)+'\n\n'+top+'\nDoorways · '+(links(f,i).map(hall).join(', ')||'none')+'. Visitors start at G. Staff have keys to every room.'
}
const kindNames={original:'Originals',copy:'Facsimiles',loan:'Other belongings'}
export function floorActions(c,add) {
  const a=ui(add,'Gallery'),f=c.f,i=f.pos,r=f.rooms[i]
  a('foyer','Back to the entrance','Invite a delegation or study the case books.',()=>move(c,home,'An argument about the price of admission is just starting up at the gate.'),0,'Travel')
  if(f.menu)a('cancel','Back to '+roomName(i),'Stop arranging the room.',()=>{menu(f);c.log('You step back to look.')})
  if(f.menu==='pick') {
    const available=inventory(c,f.kind)
    if(available.length>8&&f.kind!=='loan') {
      const filter=f.filter
      const fs=[...new Set(available.map(k=>finds[k].track))]
      if(filter)a('unfilter','Show all trails','Clear the filter.',()=>{f.filter='';f.page=0;c.log('You spread the cards out again.')})
      else for(const k of fs)a('filter'+k,stories[k].name,'Only objects from this trail.',()=>{f.filter=k;f.page=0;c.log(stories[k].name+'.')},0,'Filter')
    }
    const ids=f.filter?available.filter(k=>finds[k]?.track===f.filter):available
    paginate(c,a,ids,id=>{
      const copy=f.kind==='copy'
      a('place-'+id,c.item(id).name+' · '+titles[subject(c,id)],reason(c,id),()=>{
        if(!copy)c.take(id)
        r.objects.push({id,copy});menu(f)
        c.log('The case closes over '+(copy?'a facsimile of ':'')+c.item(id).name+'.')
      },0,'Collection',!copy&&finds[id]&&stolen(f,id)?'Settle the claim first':'')
    })
    return
  }
  if(f.menu==='fit'){
    const free=kept(c,'trQueen')||c.rank('craft')>=5
    for(const [k,[name,tip,cost]] of Object.entries(seats))if(r.fit!==k)a('fit'+k,name,tip,()=>{
      r.fit=k;menu(f);c.log(name+'. '+tip)
    },1,'Furniture',r.objects.length>2?'Remove an object before replacing a cabinet':'',free?{}:cost)
    return
  }
  if(f.menu==='move'){
    for(let j=0;j<9;j++)if(j!==i)a('room'+code(j),hall(j),roomView(c,j),()=>{
      f.pos=j;menu(f);c.log(roomView(c,j))
    },0,'Staff passages')
    return
  }
  if(f.menu==='door') {
    for(const j of links(f,i,true)) {
      const key=edge(i,j),closed=f.closed.includes(key)
      a('door'+code(j),(closed?'Open ':'Close ')+key+' · '+roomName(j),'Staff can still pass with keys.',()=>{
        if(closed)f.closed.splice(f.closed.indexOf(key),1)
        else f.closed.push(key)
        c.log('Door '+key+(closed?' stands open.':' clicks shut.'))
      })
    }
    return
  }
  a('change','Change rooms','All nine rooms are available to staff.',()=>{menu(f,'move');c.log('A narrow service corridor runs round the outside of the house.')})
  a('fit','Furnish this room','Cabinets, rest benches, lighting and other fittings.',()=>{menu(f,'fit');c.log('The carpenters have kept all the offcuts.')})
  a('doors','Manage public doors','Open or close an entrance.',()=>{menu(f,'door');c.log('You try a ring of little keys in the locks.')})
  if(r.objects.length<capacity(r))for(const kind of Object.keys(kindNames)) {
    const n=inventory(c,kind).length
    a('add'+kind,kindNames[kind]+' · '+n,kind==='copy'?'Copies are available after recording a cache.':'Move an object from your pack to the case.',()=>{
      menu(f,'pick');f.kind=kind;f.filter='';c.log('You open a drawer of labels. '+kindNames[kind]+'.')
    },0,'Exhibit',n?'':kind==='copy'?'Make facsimiles at a recorded site':'Nothing available')
  }
  r.objects.forEach((o,j)=>a('remove'+j,'Recall '+displayName(c,o),reason(c,o.id),()=>{
    if(!o.copy)c.give(o.id)
    r.objects.splice(j,1);c.log(o.copy?'The copy goes back to the drawers.':'You sign the receipt for '+c.item(o.id).name+' and put it back in your pack.')
  },0,'Exhibit'))
}
