import {copy,ends,gate,goods,keyFor,step,trial,raw,bid} from './works.mjs'
import {status} from './helm.mjs'

// Unlike cutting pins on the live drum, paper rolls cost no time or slips.
// Each edit re-evaluates from the current boat. No simulated state is saved.
export function projectorScene(f){
  const q=trial(f,f.paper)
  const rolls=f.paper.map(k=>({turn:'wind',pump:'pump',rotate:'roll',cut:'cut',forward:'crane',load:'load',dump:'scrap',sell:'sell'}[k]||'ABCD'[k[1]]+(k[0]==='m'?' mill':' pass')))
  return 'Paper copy of cylinder '+(f.which+1)+' · '+f.paper.length+'/24 orders. No cargo, money or time changes here. Pin the copy to replace the recording. Returning to the tiller leaves the cylinder unchanged.\n'+(rolls.join(' → ')||'Blank roll.')+'\n\n'+(q.disabled||'Projected · '+status(q.next)+' · '+q.hours+'h · net '+q.net+' slips.')
}
export function projector(c,add){
  const f=c.f,q=trial(f,f.paper)
  if(q.next&&f.paper.length<24){
    const b=q.next,g=b.deck[0]
    function option(k,title){
      const v=copy(b),a=step(v,k)
      if(!a.disabled)add('pin'+k,title||keyFor(b,k),{hours:0,group:'Next order',hint:a.hours+'h · '+status(v)},()=>{
        f.paper.push(k);c.log('On paper · '+a.text)
      })
    }
    for(const i of ends(b)){
      const a=gate(b,i)
      if(a.work)option('m'+i,'ABCD'[i]+' · '+a.work)
      option('p'+i)
    }
    option('cut')
    option('pump')
    option('load','Load '+goods[raw[b.port]])
    if(g&&bid(b,g))option('sell')
    option('turn')
    if(g)option('dump')
    option('rotate')
    option('forward')
  }
  if(f.paper.length){
    add('eraser','Remove last order',{hours:0,group:'Roll'},()=>{f.paper.pop();c.log('Bea’s little knife cuts through the paper.')})
    add('clearPaper','Clear the paper roll',{hours:0,group:'Roll'},()=>{f.paper=[];c.log('A new length of white paper.')})
    add('ink','Pin this copy to cylinder '+(f.which+1),{hours:0,group:'Roll',disabled:q.disabled||(!q.hours?'Include a timed order.':''),hint:'Replaces only this cylinder. Play it from the organ.'},()=>{
      f.scores[f.which]=[...f.paper];f.paper=[];f.page='organ'
      c.log('The little horses gallop across the grille and stop with all four feet off the ground.')
    })
  }
  const other=f.scores[1-f.which]
  if(other.length)add('duplicate','Trace cylinder '+(2-f.which),{hours:0,group:'Roll',hint:'Replace only the paper roll with a copy of the other cylinder.'},()=>{
    f.paper=[...other];c.log('The tracing picks up every mark.')
  })
  add('cancelPaper','Return to the organ',{hours:0,group:'Roll',hint:'Discard the paper copy.'},()=>{f.paper=[];f.page='organ'})
}
