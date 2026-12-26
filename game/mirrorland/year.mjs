import {cells,light,route,hues,symbols,down} from './optics.mjs'
import {lands,fertile,needs} from './lands.mjs'
import {faces} from './money.mjs'
export const labels=ix=>ix.map(i=>cells[i]).join(', ')
export const total=a=>a.reduce((s,n)=>s+n,0)
export function forecast(f,r=light(f.board)){
  const fit=cells.map((_,i)=>fertile(f,r,i))
  const pop=f.pop.slice(), drift=[], emigrate=[], towns=[], grown=[]
  let ark=f.ark
  // All births and departures precede all moves. In a tie, A1 gets the
  // first choice, then B1, C1, A2 etc. Darkness never drives people out.
  for(let i=0;i<9;i++){
    if(fit[i])grown.push(i)
    if(!pop[i])continue
    if(fit[i]){
      if(pop[i]<3)pop[i]++
      else emigrate.push(i)
    }else if(r.tones[i]){
      pop[i]--
      emigrate.push(i)
    }
  }
  for(const i of emigrate){
    const j=down(r.flow,i,j=>fit[j]&&pop[j]<3)
    if(j>=0){
      pop[j]++
      drift.push(cells[i]+' → '+cells[j])
    }else if(ark<9){
      ark++
      drift.push(cells[i]+' → ark')
    }else if(!fit[i])pop[i]++ // No berth. Leave the family where it is.
  }
  for(const i of grown)if(pop[i]===3)towns.push(i)
  return {fit,pop,drift,towns,grown,ark,r}
}
export function title(f,i){return f.names[i]||lands[f.tiles[i]]?.name||'sea'}
export function field(f,r,i){
  return cells[i]+' '+title(f,i)+' '+symbols[f.board[i]]+' '+hues[r.tones[i]]+' '+f.pop[i]
}
export function map(f,sky){
  const {r,pop,fit}=sky
  const entries=cells.map((_,i)=>field(f,r,i)+(pop[i]===f.pop[i]?'':'→'+pop[i])+(fit[i]?' ✓':''))
  const row=n=>entries.slice(n,n+3).join('   |   ')
  return row(0)+'\n'+row(3)+'\n'+row(6)+'\n'+route(r)
}
export function crop(c,id){
  const v=lands[id]
  return needs[v.need]+' · '+c.item(v.crop).name+' · '+v.aspect
}
export const townCount=n=>n+(n===1?' town':' towns')
export function preview(sky){
  const ashore=total(sky.pop)
  return sky.grown.length+' fertile · '+townCount(sky.towns.length)+' · '+ashore+(ashore===1?' family':' families')+' on land · '+sky.ark+' on ark.'
}
export function year(c,sky){
  const f=c.f,{r,pop,towns,grown,ark,drift}=sky
  f.year++
  f.whirlYear=!!r.whirl.length
  f.pop=pop
  f.ark=ark
  f.council=towns.map(i=>f.tiles[i])
  f.seats=towns
  f.basket=[...new Set(f.council.map(id=>lands[id].crop))]
  f.shores=towns.filter(i=>r.tones[i]&2).map(i=>f.tiles[i])
  const fresh=grown.map(i=>f.tiles[i]).filter(id=>!f.bloom.includes(id))
  f.bloom.push(...fresh)
  c.log('Year '+f.year+' of '+f.country+'. '+preview(sky)+(drift.length?'\nMigration   '+drift.join(' · '):'')+
    (towns.length?'\nTown gifts   '+[...new Set(f.council.map(id=>lands[id].aspect))].join(', ')+'. Take out one crop before the next year.':''))
  for(const id of fresh)c.log(lands[id].name+' in flower. '+lands[id].story)
  if(fresh.length)c.xp('wild',Math.min(3,fresh.length))
  if(!f.welcome&&total(pop)>=5){
    f.welcome=true
    c.mark('birth','Lived through a year in a hand mirror')
    c.log('The boat comes back. Sitting at the oars is a broad-shouldered child who didn’t exist when you put down the glass. “Mama’s at the council. You ought to come.” Below you a line of gold thread has come loose from the backing. You can split a beam now.')
  }
  if(!f.busy&&towns.length>=3){
    f.busy=true
    c.mark('league','Three towns under a thumb')
    c.log('Each town sends a man in a beaver hat. They all stand in the same footprint, sign a treaty of navigation and set about building little silver runners for your shoes. You can now fit two forks.')
  }
  if(r.whirl.length&&c.mark('eddy','Tied a knot in the sun')){
    c.give('mirrorlandRing')
    c.log('A year spins round and comes back to its beginning. You pinch it between finger and thumb. A wedding ring, still warm.')
  }
  if(towns.length===9&&c.mark('world','Kept every pane in flower')){
    c.give('mirrorlandCoat')
    c.log('Nine towns stay awake all year working on a coat the size of their known world. They pass it out in folds the size of postage stamps. One of the buttons bites you experimentally.')
  }
}
export function powers(c){
  if(!c.wears('mirrorlandLens'))return
  const out={}
  for(const id of c.f.council)out[lands[id].aspect]=1
  faces(c,out)
  return out
}
