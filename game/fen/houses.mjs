// A roof is a circular word. The first letter is the first wake at sea.
// Slots contain independent strings so replacing a donor never edits a child.
export const names=['Valla','Pask','Tern','Bite']
export const nursery=[
  ['Post reed','OGBLKG','A half of yesterday’s postbag is still attached to the root.'],
  ['Red onion','GGBKOB','Pask grows beds in pairs. A solitary one always seems a little damp.'],
  ['Watch wick','LKOLOK','The bit that looks like a wick is a length of sleeping caterpillar.'],
  ['Skater','OKOGKB','Even cut, the stalk tries to paddle.'],
  ['Eel grass','WKLBGO','From the eel run or the music school. A window opens in the dark.'],
  ['House leek','OWLWBO','Two hairs of yellow wallpaper cling to it.']
]
export const slipInit=()=>({
  lots:[{name:'First post',code:nursery[0][1]},null,null,null],draft:null,
  chosen:[0],loads:[],trip:null,mode:'desk',done:{},gifts:{},best:0,cycles:0,active:0,landings:{}
})
export const short=s=>s.split('').join(' ')
export const full={B:'bed',K:'keel',G:'garden',O:'oar',L:'lamp',W:'window'}
export const nOf=(code,x)=>code.split(x).length-1
export const pair=(code,j)=>code[j]===code[(j+3)%6]
export const stats=code=>Object.keys(full).filter(x=>code.includes(x)).map(x=>nOf(code,x)+' '+full[x]).join(' · ')
const bond=code=>[0,1,2].filter(j=>pair(code,j)).map(j=>full[code[j]])
const seeds=(c,i)=>i<4||i===4&&(c.f.runs||c.f.slip.done.music)||i===5&&(c.done('aqueduct:casement')||c.f.slip.done.rain)
export const rotate=(code,i)=>code.slice(i)+code.slice(0,i)
export function cross(d){
  const code=d.base.split('')
  for(let k=0;k<d.span;k++)code[(d.pos+k)%6]=d.pollen[(d.offset+k)%6]
  return code.join('')
}
const braces=code=>bond(code).length?'Strong opposite pairs: '+bond(code).join(', ')+'.':'No matching opposites.'
function sample(c){
  const s=c.f.slip
  const rows=nursery.map(([name,code],i)=>seeds(c,i)?{name,code}:null).concat(s.lots)
  return rows.map((x,i)=>x?{...x,id:i}:null).filter(Boolean)
}
const graftInfo='The splice replaces consecutive ribs, wrapping past the sixth. Turn the parent to move the first rib of a voyage. Two identical ribs opposite one another (1 and 4, 2 and 5, 3 and 6) each work twice as hard.'
export const glossary='O oar +2 drive · G garden +2 food · L lamp +2 light · K keel repairs 1 hull · B bed gives 1 food and a passenger berth · W window gives 1 light and 1 drive. Each rib wakes once per six beats. A berth lasts the whole trip.'
export function growScene(c){
  const s=c.f.slip,d=s.draft
  if(!d)return s.lots.map((l,i)=>names[i]+' · '+(l?l.name+' · '+short(l.code):'empty slip')).join('.\n')+'.\n\nSelect a slip. Use a pure strain or take a cutting from any house, even your own. Splice in a second plant for a hybrid. You can regrow as often as you like.\n\n'+glossary
  const code=cross(d)
  return [
    names[d.i]+' · '+(s.lots[d.i]?'replacing '+s.lots[d.i].name:'empty slip')+'.',
    'Parent: '+short(d.base)+'. Graft: '+short(rotate(d.pollen,d.offset))+' · '+d.span+' rib'+(d.span===1?'':'s')+' at '+(d.pos+1)+'.',
    'Result: '+short(code)+' · '+stats(code)+'. '+braces(code),
    d.menu==='bud'?'Set the next bud at position '+(d.pos+1)+'. Choose Keep current stock when finished.':d.menu?'All roots are cut free of charge. The music and rain letters bring back two more strains.':graftInfo,
    glossary
  ].join('\n\n')
}
export function growActions(c,add){
  const s=c.f.slip,d=s.draft
  const act=(id,label,hint,run,g='Seed beds')=>add('reed'+id,label,{group:g,hours:0,hint},run)
  if(!d){
    act('desk','Return to the post desk','Keep the grown houses.',()=>{s.mode='desk';c.log('The houses rub together on their moorings.')})
    for(let i=0;i<4;i++)act('lot'+i,names[i]+' · '+(s.lots[i]?.name||'new house'),'Start with '+short(s.lots[i]?.code||nursery[i][1])+'.',()=>{
      s.draft={i,base:s.lots[i]?.code||nursery[i][1],pollen:nursery[(i+1)%4][1],pos:0,offset:0,span:0,menu:''}
      c.log('The reed goes into a crock of cold water. It makes a noise like someone getting into a bath.')
    })
    return
  }
  if(d.menu){
    act('cancel','Keep current stock','Return to the splice.',()=>{d.menu='';c.log('The dibber goes back in the jar.')})
    if(d.menu==='bud'){
      for(const [x,n] of Object.entries(full))if(x!=='W'||seeds(c,4)||seeds(c,5))act('bud'+x,'Set '+n+' at '+(d.pos+1),'Advance one rib after grafting.',()=>{
        const a=cross(d).split('');a[d.pos]=x;d.base=a.join('');d.span=0;d.pos=(d.pos+1)%6
        c.log('Set '+n+' · '+short(d.base)+'. Next rib '+(d.pos+1)+'.')
      },'Bud by bud')
      return
    }
    for(const x of sample(c))act('strain'+x.id,x.name+' · '+short(x.code),x.id<6?nursery[x.id][2]:braces(x.code),()=>{
      if(d.menu==='base'){d.base=x.code;d.span=0}
      else {d.pollen=x.code;d.offset=0;if(!d.span)d.span=1}
      d.menu='';c.log('A slip of '+x.name+'. The cut closes at once.')
    },x.id<6?'Wild strains':'Your cuttings')
    return
  }
  const result=cross(d)
  add('reedplant','Grow the house',{hours:2,group:'Seed beds',input:{label:'Name on the lintel',limit:24,initial:s.lots[d.i]?.name||['Bag of letters','Pip','Cotton','Ferry'][d.i]},hint:'Use '+short(result)+'. Replaces the current house. Any fleet at sea keeps its original boats.'},value=>{
    const name=value||names[d.i]+'’s house'
    s.lots[d.i]={name,code:result};s.draft=null
    if(s.chosen.length<2&&!s.chosen.includes(d.i))s.chosen.push(d.i)
    c.log('First a ring of six posts. Then the walls come up in a hurry, like a child pulling a blanket over its head. '+names[d.i]+' puts a hand on the lintel. “'+name+'.”')
  })
  act('discard','Discard the splice','Return to the slips.',()=>{s.draft=null;c.log('You leave the shoots to root in the mud.')})
  for(const [m,n,h] of [['base','Choose a parent','Reset to the six ribs of any strain or house.'],['pollen','Take a graft','Select the donor and start a splice.']])act(m,n,h,()=>{d.menu=m;c.log(n+'.')})
  if(s.best)act('buds','Graft one bud at a time','Work clockwise from rib '+(d.pos+1)+'. Each bud sets immediately on your draft.',()=>{
    d.menu='bud';c.log('The post office keeps a little tray of spare buds for making repairs.')
  })
  if(d.span)act('pin','Set the splice as parent','Keep this result and graft again before planting.',()=>{
    d.base=result;d.span=0;c.log('The graft holds. A new cutting can go straight onto it.')
  })
  const edit=(id,label,diff)=>act(id,label,'Result: '+short(cross({...d,...diff}))+'.',()=>{
    Object.assign(d,diff);c.log('Growing: '+short(cross(d))+'.')
  },'Splice')
  edit('turn','Turn the parent one rib',{base:rotate(d.base,1)})
  edit('mirror','Reverse the parent',{base:d.base.split('').reverse().join('')})
  edit('long','Graft length · '+d.span+' → '+(d.span+1)%7,{span:(d.span+1)%7})
  edit('pos','Start at rib '+((d.pos+1)%6+1),{pos:(d.pos+1)%6})
  edit('donor','Turn the graft one rib',{offset:(d.offset+1)%6})
  if(c.f.runs||c.f.tribute||c.has('fenGauge')){
    const x=d.base.split('')
    for(let i=0;i<3;i++)x[i+(c.f.brine[i]?3:0)]=d.pollen[(i+d.offset)%6]
    act('tide','Graft to the pump pattern','Well, Wick, Mouth set donor ribs at 1, 2, 3. Salt in a pan shifts its graft to the opposite rib. Result: '+short(x.join(''))+'.',()=>{
      d.base=x.join('');d.span=0;c.log('Three cuts in the shape of today’s water. '+short(d.base)+'.')
    },'Splice')
  }
}
