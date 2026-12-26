import {partners} from './program.mjs'
import {streets,sheet,skate,current,canSwap,signs,status} from './night.mjs'

const primer='Pick your lane, then your partner’s. Both move together. Cross from one side of each other to the other without meeting for a pass. For a mirror, end apart on lanes adding to 8. This shields you both from fire. Otherwise pay one ice per runner landing in fire.\n\nCollect a load by landing on it with an empty hand. Yours takes priority. Each can carry one. A door takes all loads on its lane. After meeting or passing you may exchange loads before the next stroke. A tow lets a loaded skater move two lanes once, automatically.\n\nUndo freely. The night will hold.'
const ready=(f,k)=>k==='window'||(k==='door'?f.nights.bell&&f.nights.vat:f.nights.window)
const lanes=[1,2,3,4,5,6,7]
export function pitText(c){
  const f=c.f,s=f.sheet
  if(!s)return (f.nights.door?
    'The door is standing. Someone has planted a geranium in a bucket just inside. A moving shadow on the wall is practising a rowing stroke.':
    'Brackenford burns. The last night of the year, held in the ice for seven years. Each pair of cuts in the millpond opens two paths through the houses. At the end of the street the rescued cross into the next minute. Undo a stroke and try again as often as you like.')+
    '\n'+partners[f.key].name+' is ready. Change partners at the club.'+
    (f.nights.window?' The saved paths can be taught to partners upstairs.':'')
  const i=s.turns.length,m=streets[s.id]
  return [m.name+' · Beat '+i+'/'+m.rows.length+' with '+partners[s.key].name,
    status(s),
    s.first?'You → '+s.first+'. Choose a lane for '+partners[s.key].name+'.':'Choose your lane, then your partner’s. Move up to two, one with a load.',
    canSwap(s)?s.swap?'Passing loads this stroke.':'You can exchange loads now.':'',
    m.rows.slice(i-1).map((row,j)=>(j?'Next '+(i+j):'Now')+' · '+signs(row)).join('\n'),
    m.rows.some(row=>row.hot)?'Mirror on opposite sides of 4 to quench fire. Otherwise pay 1 ice per runner in fire.':'',
    s.id==='bell'?'After a meeting or pass, exchange loads to send the free runner farther.':'',
    s.help?'\n'+primer:''
  ].filter(Boolean).join('\n')
}
function finish(c,s){
  const f=c.f,m=streets[s.id]
  f.sheet=null
  f.cuts[s.id]=s.turns.slice(1).map(v=>v.y).join('')
  if(f.nights[s.id]){c.log('You trace the street in fresh ice. The club has the new line.');return}
  f.nights[s.id]=true
  c.mark(s.id,m.mark);c.xp('heart',2)
  c.log(m.end)
  if(s.id==='window'){c.give('doublesCoat');c.log('You keep the double coat. The brewery yard and the bell stairs are clear enough to enter.')}
  if(s.id==='vat'){c.give('bread',3);c.log('Three loaves cool on the sill. The brewery sends more every day.')}
  if(s.id==='bell'){c.give('doublesPole');c.log('The old woman sends you home with the forked pole.')}
  if(s.id==='door'){
    c.give('doublesOar')
    c.log('She signs a toy oar in charcoal. “Fia Two-Fathers, fencing yard off Brackenford Green. If you should meet her, say I haven’t been idle.”')
  }
}
function commit(c,x,y,z){
  const s=c.f.sheet,v=s.turns.at(-1),row=current(s)
  const log=[]
  if(s.swap)log.push('Hand to hand. The load changes sides.')
  if(row.pass)log.push('The blades cross with a scissor sound.')
  if(row.take)log.push('You have '+row.take[1]+'.')
  if(row.out)log.push('Through the door at '+row.out+'.')
  if(z.tow<v.tow)log.push('A tug on the rope carries the extra lane.')
  if(z.ice<v.ice)log.push('Ice lost · '+(v.ice-z.ice)+'.')
  else if(row.hot&&x+y===8&&x!==y)log.push('You swing wide. The embers die.')
  s.first=0;s.swap=false;s.turns.push(z)
  c.log('Cuts at '+x+' and '+y+'. '+log.join(' '))
  if(s.turns.length>streets[s.id].rows.length)finish(c,s)
}
function streetActions(c,add,s){
  const v=s.turns.at(-1),group='Burning street'
  if(s.first){
    const x=s.first
    for(const y of lanes){
      if(Math.abs(v.y-y)>2)continue
      const z=skate(s,x,y)
      add('p'+y,partners[s.key].name+' to '+y,{group,hours:0,disabled:typeof z==='string'?z:'',
        hint:typeof z==='string'?'':status({...s,swap:false,turns:[z]})},()=>commit(c,x,y,z))
    }
    add('unpick','Change your lane',{group,hours:0},()=>{s.first=0;c.log('You lift the point of the knife.')})
  }else{
    for(const x of lanes){
      if(Math.abs(v.x-x)>2)continue
      const choices=lanes.filter(y=>typeof skate(s,x,y)!=='string')
      const why=skate(s,x,v.y)
      const blocked=why==='Only one lane with a load'?why:'No partner lane works. Undo or exchange if stuck.'
      add('mine'+x,'Your blade to '+x,{group,hours:0,disabled:choices.length?'':blocked,
        hint:'Partner can reach '+choices.join(', ')+'.'},()=>{
        s.first=x;c.log('Your line runs to '+x+'. Set the other blade.')
      })
    }
    if(canSwap(s))add('swap',s.swap?'Keep the original loads':'Exchange loads',{group,hours:0,hint:'Hand over before stepping. Reversible.'},()=>{
      s.swap=!s.swap;c.log(s.swap?'You pass the burden across the rope.':'You take it back.')
    })
    const last=c.f.last,i=s.turns.length-1
    if(last&&i<last.line.length){
      const x=+last.tape[i],y=+last.line[i],z=skate(s,x,y)
      if(typeof z!=='string')add('copy','Copy your last skate · '+x+' and '+y,{group,hours:0,hint:'Commit both strokes from beat '+(i+1)+' of your last performance.'},()=>commit(c,x,y,z))
    }
  }
  if(s.turns.length>1)add('back','Undo one beat',{hours:0,group:'Sawing pit'},()=>{
    s.turns.pop();s.first=0;s.swap=false;c.log('The snow blows back into the cuts. You have that moment again.')
  })
  add('streetRules',s.help?'Put the directions down':'Read the rescue rules',{group:'Sawing pit',hours:0},()=>{
    s.help=!s.help;c.log(s.help?'In the bellringer’s tiny school hand.':'Back to the window.')
  })
  add('cancelStreet','Leave this street',{group:'Sawing pit',hours:0,hint:'Discard this attempt. Everyone you’ve already brought to safety stays safe.'},()=>{
    c.f.sheet=null;c.log('The ice closes on this street. No time has passed below.')
  })
}
export function pitActions(c,add){
  const f=c.f
  if(f.sheet)streetActions(c,add,f.sheet)
  else{
    for(const [id,m] of Object.entries(streets))if(ready(f,id)){
      const s=sheet(c,id)
      add('street'+id,(f.nights[id]?'Retrace ':'Enter ')+m.name,{group:'Under the ice',hint:m.rows.length+' beats. '+status(s)+'.'},()=>{
        f.sheet=s;c.log(m.start)
      })
    }
    if(f.nights.vat&&f.baked!==c.day)add('loaf','Take the brewery loaf',{hint:'A loaf and two health, once a day.'},()=>{
      f.baked=c.day;c.give('bread');c.heal(2);c.log('Steam comes up through the window. The crust of the loaf has a hoofprint in it.')
    })
  }
  add('up','Return to the boot bench',{hours:0,hint:f.sheet?'Pause the street with your present partner.':''},()=>{
    c.move('doublesClub');c.log('You come out under a bench. It has been years since the club swept this bit.')
  })
}
export function pitLead(f){
  if(f.sheet)return streets[f.sheet.id].name+' paused in the sawing pit.'
  if(f.won.school&&!f.nights.door)return 'In the sawing pit, enter '+Object.entries(streets).find(([id])=>!f.nights[id]&&ready(f,id))[1].name+'.'
  return ''
}
