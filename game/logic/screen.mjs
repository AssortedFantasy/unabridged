import {hands,response,flags,verbs} from './divers.mjs'
import {groups} from './water.mjs'
// Each rehearsal uses model weights and a private shutter. Thus the same
// experiment is reproducible for a seated hand and a candidate from the roll.
export function proof(id,tape){
  const b={last:'W',load:false},s={open:false}
  let out=''
  for(let i=0;i<tape.length;i++){
    const k=response(id,tape[i],b,i+1,s)
    if(k==='G')b.load=!b.load
    if(k==='O')s.open=!s.open
    if('RBYP'.includes(k))b.last=k
    out+=k
  }
  return out
}
const codes=(ids,tape)=>ids.map(id=>proof(id,tape))
export const complete=(ids,tape)=>new Set(codes(ids,tape)).size===ids.length
export const interested=(p,i)=>groups[i].ids.map(id=>hands[id][0]).join(' · ')
export function drawLots(c,p,i){
  p.page='lineup';p.i=i;p.order=[];p.test=''
  const deck=groups[i].ids.slice()
  while(deck.length)p.order.push(deck.splice(c.rand(deck.length),1)[0])
  c.log(groups[i].text)
}
export function lineup(p){
  const g=groups[p.i],names=g.ids
  return [g.name+' · trial '+(p.test||'empty')+' · par '+g.best,
    'Give one signal to every suit. Find a sequence that tells all the wearers apart. A hook takes or drops a weight. A bell toggles that person’s own gate. W means they wait.',
    'R right · B left · Y up · P down · G hook · O bell',
    names.map(i=>hands[i][0]+' · '+hands[i][1]+'  '+proof(i,p.test)).join('\n'),
    p.order.map((id,i)=>{
      const value=proof(id,p.test)
      return (i+1)+' · '+(value||'–')+' · '+names.filter(j=>proof(j,p.test)===value).map(j=>hands[j][0]).join(' or ')
    }).join('\n'),
    complete(names,p.test)?'All accounted for. Open the screen.':'Choose another flag or clear the test.'
  ].join('\n\n')
}
export function lineupButtons(c,p,act){
  const g=groups[p.i]
  const show=v=>{
    p.test=v
    c.log(v?'The curtain kicks up a little at the bottom. '+v+'.':'The weights come off. The lamps go dark.')
  }
  if(complete(g.ids,p.test)){
    act('admit','Open the screen',()=>{
      const old=p.read[p.i]||99
      p.read[p.i]=Math.min(old,p.test.length)
      p.page='hall'
      if(old===99){
        c.xp('lore',1);c.log('Tay fits a glass for each face. The volunteers can board the diving bell.\n\n'+p.order.map(i=>hands[i][3]).join('\n\n'))
      }else c.log('Your shortest test for these hands takes '+p.read[p.i]+' flags.')
      if(p.read.length===5&&!c.done('logic:seventeen')){c.mark('seventeen','Found all seventeen copies of Dorr');c.give('lgReed',2)}
      if(groups.every((g,i)=>p.read[i]<=g.best)&&!c.done('logic:auditor')){c.mark('auditor','Distinguished seventeen hands in the fewest signs');c.give('logicGlass')}
    },'Recruit these hands for the diving bell. Keep your shortest test.','',0,'Names')
  }else if(p.test.length<12)for(const k of flags)act('cue'+k,k+' · '+verbs[k],()=>show(p.test+k),'Send the same signal through all the screens.','',0,'Signal')
  if(p.test){
    act('uncue','Withdraw one flag',()=>show(p.test.slice(0,-1)))
    act('reset','Clear the whole test',()=>show(''))
  }
  const strip=c.state.flags.clockworks?.ribbon
  if(strip)act('colour','Send the apiary strip · '+strip.slice(0,12),()=>show(strip.slice(0,12)),'Try the first twelve marks in a fresh test.')
}

