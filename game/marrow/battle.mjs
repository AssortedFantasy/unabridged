// The duel runs in an imprint, never in the hero’s current health pool.
// A history holds at most eleven small boards and is dropped on exit.
// See ward.mjs for physics, commands.mjs for legal moves, wards.mjs for maps.
import {stats} from './common.mjs'
import {wards,group,firstCast,friends} from './wards.mjs'
import {offers,order,loadout} from './commands.mjs'
import {directions,makeBoard,command,won,shortfall,sightline,boardText,target,reaches,dist} from './ward.mjs'

export const challenge=c=>c.at==='marrowWard'
export const wardInit=()=>({wardRun:null,wardPanel:'',wardBody:-2,wardFriend:'haze',wardRecord:{},appointments:[],wardReserve:null,wardDay:0,wardTwin:'',wardVoice:false})
export const wardItems={
  marrowGlove:{name:'Sedge’s left glove',desc:'Woven from the right gloves of forty families. There is always a hand inside to hold yours.',slot:'offhand',traits:{craft:1,heart:1},tags:'cloth glove tool'},
  marrowShuttle:{name:'Needle shuttle',desc:'The carpenter’s seat aboard a flying loom. Winds a little thread with each mile.',slot:'mount',traits:{speed:2,sail:2},tags:'vehicle tool wood'},
  marrowDoor:{name:'Egg with a door',desc:'The breakfast room of a woman the size of a grain of wheat. Smells of toast.',slot:'charm',traits:{luck:2,warmth:2},tags:'egg shell magic'}
}
export const wardCount=f=>Object.keys(f.wardRecord).length
const borrow=f=>f.wardBody===-2?firstCast:f.wardBody===-1?f.parts:f.imprints[f.wardBody]||firstCast
export const coat=f=>f.wardBody===-2?'Loan body':f.wardBody===-1?'Current shape':'Imprint '+(f.wardBody+1)
export const bodyFrom=(c,parts)=>({
  ...stats({parts}),helper:c.f.wardFriend,bite:c.done('parasite:lawn'),
  dock:Number(c.f.landed.includes(2)),sew:parts.includes('spool')||parts.includes('seed')||c.f.history.includes(0)
})
export const kitAt=c=>bodyFrom(c,borrow(c.f))
function description(b,s){
  const turn=b.over?'Finished':'Round '+b.turn+'/'+s.turns+' · '+b.left+' command'+(b.left===1?'':'s')
  const flow=!b.over&&b.turn<s.turns&&(s.wind?'Wind '+directions[s.wind[b.turn-1]]+' after fire':s.jump?'Gate shifts to '+s.jump[b.turn-1]+' after fire':'')
  return [
    s.name+' · '+turn+' · ward '+b.life+' · you '+b.guard+(b.ward?' + '+b.ward+' shield':'')+' · gate '+b.gate,
    boardText(b),!b.over&&sightline(b),
    [flow,b.saved.length&&'Free '+b.saved.join(', '),b.lost.length&&'Broken '+b.lost.join(', ')].filter(Boolean).join(' · '),
    !b.over?order(s):won(b,s)?'The ward stands. Accept these results or go back.':shortfall(b,s)+'. Undo a command or leave to try another cast.'
  ].filter(Boolean).join('\n\n')
}
export function warText(c){
  const r=c.f.wardRun
  if(!r)return 'The looms are still.'
  const s=wards[r.key],b=r.history.at(-1),o=b.foes.find(a=>a.id===r.focus)
  if(!o)return description(b,s)
  return description(b,s)+'\n\n'+o.name+' at '+o.p+' · '+dist(b.you,o.p)+' from you · '+(o.spin?'turns '+(o.spin>0?'clockwise':'anticlockwise')+' after each volley':'holds direction')+'. '+loadout(r.kit)+'.'
}
export function muster(c,key){
  const f=c.f,kit=kitAt(c),s=wards[key]
  f.wardRun={key,kit,focus:-1,history:[makeBoard(s,kit)]}
  f.wardPanel=''
  c.move('marrowWard')
  c.log(s.text+'\n\n'+order(s)+'. '+(key==='pin'?'Two commands before they shoot. Pick a shooter to push, trade places, turn or cut. Push one into the gate to save her.':''))
}
export function dismiss(c){
  c.f.wardRun=null
  c.move('marrowHall')
}
function preview(next,log,s){
  if(next.over)return (won(next,s)?'Ward stands':shortfall(next,s))+(log.length?' · '+log.join(', '):'')
  return (log.length?log.join(', ')+'. ':'')+'Aim · '+(next.foes.map(o=>o.name+' → '+target(next,o).name).join(' / ')||'no guns')
}
export function war(c,add,complete){
  const r=c.f.wardRun
  if(!r)return add('wardOut','Leave the ward',{hours:0},()=>dismiss(c))
  const s=wards[r.key],b=r.history.at(-1),kit=r.kit,focus=r.focus
  const act=(id,label,hint,fn,group='Ward',extra={})=>add('ward'+id,label,{hours:0,group,hint,...extra},fn)
  if(b.over&&won(b,s))act('accept',c.f.wardRecord[r.key]?'End the drill':'Keep this outcome','The first settlement is permanent. Later drills leave its people alone.',()=>{
    complete(c,r.key,b);dismiss(c)
  },group,{hours:1})
  if(!b.over){
    const options=offers(b,kit)
    if(focus<0)for(const o of b.foes){
      const ok=options.some(a=>a.i===o.id)
      const limit=Math.max(reaches(kit,'sight'),reaches(kit,'song'))
      act('u'+o.id,o.name+' at '+o.p+' · '+o.hp+' stitches',
        (o.spin?'Turns '+(o.spin>0?'clockwise':'anticlockwise')+' after firing. ':'Fixed aim. ')+
        (ok?'Pick a command.':'Come within '+limit+' steps.'),
        ()=>{r.focus=o.id;c.log(o.name+' is aiming at '+target(b,o).name+'.')},'Shooters',{disabled:ok?'':'Out of reach'})
    }
    for(const a of options){
      if(focus<0?a.i!=null:a.i!==focus)continue
      const {b:next,log}=command(b,s,kit,a)
      const hint=(a.note?a.note+' ':'')+preview(next,log,s)
      act(a.id,a.label,hint,()=>{
        r.history.push(next);r.focus=-1
        c.log(a.label+'. '+(log.length?log.join(' · ')+'. ':'')+(next.over?(won(next,s)?'The looms stop.':'A rent opens in the cast.'):''))
      },a.kind==='walk'?'Walk':focus<0?'Hold the ward':'Commands')
    }
    if(focus>=0)act('back','Choose another target','',()=>{r.focus=-1;c.log('You shift your weight.')},'Commands')
  }
  if(r.history.length>1)act('undo','Undo the last command','Also reverses any shots and movement it triggered.',()=>{
    r.history.pop();r.focus=-1;c.log('An old seam opens. The cast unpicks its last motion.')
  })
  act('hint','Ask Sedge for advice','A hint for this ward.',()=>c.log(s.hint))
  act('rules','Read the ward map',loadout(kit),()=>{
    c.log('Rows ABCD, EFGH, IJKL. Each command costs one of two stitches. After the last command all shooters fire simultaneously to the edge or first obstruction. Homes share one life total. Guns can hit each other. Then survivors turn, and any wind or gate shift follows. Losing your cast or the ward ends the attempt safely.\n\nPick a shooter to push it one square, trade places, turn it or cut the binding. Push or trade one into the gate to free it instantly. Zero stitches breaks it instead. Movement and targeting count straight steps unless you can walk diagonally. Steps never go through a landing occupant.\n\n'+loadout(kit)+'. '+friends[kit.helper].join(' · ')+(kit.bite?' Sunday grants one extra command each battle.':''))
  })
  act('out','Leave the ward','Discard this attempt. No loss to you or the ward.',()=>{
    c.log('You come out of the cast as easily as you’d take off a hat.');dismiss(c)
  })
}

