import {cases,order,species,available} from './cases.mjs'
import {bitten,start,play,summary} from './ring.mjs'

export const home='curseRookery'
export const table='curseTable'
export const fittings={
  bill:['Spoonbill','Hold three teeth before you must bury one.'],
  wing:['Swift','Start each hunt with two more feathers.']
}
export function prepare(c,add){
  const f=c.f
  if(!f.results.dog)return
  const g='Fit the wooden rook'
  if(!f.rig){
    add('bill','Make a hollow bill',{group:g,cost:{wood:1},hint:fittings.bill[1]},()=>{
      f.rig='bill';c.xp('craft',2);c.log('You shave the inside of the beak so thin you can see the light through it.')
    })
    add('wing','Stretch a second pair of wings',{group:g,cost:{cloth:1},hint:fittings.wing[1]},()=>{
      f.rig='wing';c.xp('craft',2);c.log('You sew a tiny sail between each of the primaries.')
    })
  }else {
    const other=f.rig==='bill'?'wing':'bill'
    add('refit','Refit as a '+fittings[other][0],{group:g,hint:fittings[other][1]},()=>{
      f.rig=other;c.log('Mother Dight keeps the spare parts in a box of old buttons.')
    })
  }
  if(!f.wax&&c.has('curseWax'))add('dogwax','Coat two teeth in dog wax',{group:g,cost:{curseWax:1},hint:'In your next hunt the first two wards take two strikes each.'},()=>{f.wax=true;c.log('The wax softens as you whistle. Two wards are ready.')})
  if(!f.wax&&c.state.bag.fenWax)add('wax','Dip two teeth in rush wax',{group:g,cost:{fenWax:1},hint:'In your next hunt the first two wards will stand two strikes each.'},()=>{
    f.wax=true;c.log('Green wax makes a little thumbstall for each tooth. It can take two bites to break one.')
  })
}
function prepared(f){
  return (f.rig?' '+fittings[f.rig][0]+' fitted.':'')+(f.wax?' Rush wax primed.':'')
}
export function tableScene(c){
  const f=c.f,k=f.petition,s=cases[k]
  if(f.hunt){
    const b=f.hunt
    const goal=f.results[k]?'Rehearsal. Spare everyone for a clean hunt.':bitten(b)?s.loose:s.tight+' A bite on '+b.people[0].name+' will change this.'
    return summary(b)+'\n\n'+goal+'\n\n'+(k==='dog'&&b.beat?'Settle on the next strike or plant a tooth there. The Dog loses one tooth either way.':s.rule)
  }
  if(f.proof)return f.proof.report+'\n\n'+(f.proof.cut?s.loose:s.tight)+' Accept to make this true, or melt the wax and hunt again.'
  if(k)return s.opening+'\n\n'+s.ask+'\n\n'+s.rule+prepared(f)
  return 'Six houses in a ring from A round to F, one little wooden rook. Fly it onto a curse as it strikes to catch a tooth. Bury teeth for wards. Spare the people two bites apiece.\n\nFirst choose what you want to happen. A single bite on the first person in each story cuts a knot. Some welcome it. Whatever happens, you see the result before you commit.'+prepared(f)
}
function finish(c,b){
  const f=c.f,k=b.key,s=cases[k]
  const hurt=b.people.filter(p=>p.hp<p.max).map(p=>p.name)
  const report='Won in '+b.beat+' beats · '+b.clashes+' fights · '+b.burials+' teeth buried. '+(hurt.length?'Bitten by the curse — '+hurt.join(', ')+'.':'No bites.')
  if(!b.spilled&&!f.clean[k]){
    f.clean[k]=true
    c.give('curseIvory');c.xp('guile',2)
    c.log('A clean hunt. One of the teeth stays hard when the rest melt away. Keep it for the carving bench.')
    if(Object.keys(f.clean).length===order.length)c.mark('clean','Six curses quieted without a bite')
  }
  if(f.results[k]){
    c.log(report+' In the wax you see how it might have gone.\n\n'+(bitten(b)?s.bite:s.safe))
    f.petition=''
  }else{
    f.proof={cut:bitten(b),report}
    c.log(report+' The last tooth falls out. Mother Dight holds the candle over the seal, waiting for your word.')
  }
}
export function accept(c){
  const f=c.f,k=f.petition,s=cases[k]
  const cut=f.proof.cut
  f.results[k]=cut?'loose':'tight'
  f.petition='';f.proof=null
  c.mark(k,s.name+' · '+s.people[0].name+(cut?' untied':' still bound'))
  c.log(cut?s.bite:s.safe)
  c.xp(cut?'heart':'lore',3)
  c.give('coin',4)
  c.log('Four coin from the parish box. Your red book can now call on the '+species[k].name+'.')
  if(k==='dog'){
    c.give('curseBook')
    c.log('“Oh, that one’ll follow you anywhere.” Mother Dight hands you a soft red book. “Might as well teach it a trick.” Take it to the rookery to put a curse on yourself. Wear it on your back when you want the words to work.')
  }
  if(Object.keys(f.results).length===3)c.log('Someone has left three fresh petitions on the doorstep. One has a pellet of lead in it.')
}
export function petitions(c,add){
  const f=c.f,k=f.petition,s=cases[k]
  if(f.hunt){
    play(c,add,finish)
    return
  }
  if(f.proof){
    add('seal','Accept this fate',{hint:'Permanent. Learn the '+species[k].name+' and collect 4 coin.'},()=>accept(c))
    add('melt','Melt the wax and try again',{hours:0},()=>{
      f.proof=null;c.log('The people are warm between your hands again. Any hard ivory is yours to keep.')
    })
    return
  }
  if(s){
    add('hunt','Fly against the '+species[k].name,{hint:s.turns+' beats. '+s.foes.map(x=>species[x.kind].name+' '+x.hp).join(' · ')+'.'+(f.results[k]?' Wax only. No change to their fate.':'')},()=>{
      f.hunt=start(c,k,s)
      f.wax=false
      c.log('A tap at each house. The candles come up blue. '+s.rule)
    })
    add('leaveCase','Return to the petitions',{hours:0},()=>{
      f.petition='';c.log('Mother Dight folds the paper carefully along the creases.')
    })
  }else{
    for(const id of order)if(available(f,id)){
      const test=!!f.results[id],d=cases[id]
      add('read'+id,d.name,{group:test?'Rehearse a fate':'Unsigned petitions',hours:0,hint:test?d[f.results[id]]+(f.clean[id]?' Clean hunt won.':' Spare everyone for ivory.') :d.people[0].name+' · '+d.turns+' beats · '+d.foes.map(x=>species[x.kind].name).join(', ')},()=>{
        f.petition=id;c.log(d.opening)
      })
    }
    prepare(c,add)
  }
}

