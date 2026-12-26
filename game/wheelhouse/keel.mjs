import {settle,shuffle,title} from './bank.mjs'

export function keel(c,h){
  h.deck=h.mode==='lesson'?[6,4,1,5,3,2,6]:shuffle(c,[1,2,3,4,5,6,1,2,3,4,5,6])
  h.sides=[0,0]
  h.cargo=h.deck.shift()
  h.turn=true
  h.peek=h.mode!=='match'&&(c.f.trained[0]||c.rank('craft')>=4||!!c.state.bag.wheelRatchet)
}
const reward=([a,b])=>Math.min(a,b)===12?5:Math.min(a,b)>=11?2:Math.min(a,b)>=9?1:0
const legal=h=>h.sides.some(n=>n+h.cargo<=12||h.turn&&n+7-h.cargo<=12)
const results=h=>'Port '+h.sides[0]+' · Starboard '+h.sides[1]
const names=['port','starboard']
export function keelView(h){
  const lesson=h.mode==='lesson',m=reward(h.sides)
  const bag=lesson?h.deck:h.deck.slice().sort()
  const safe=h.cargo?0:h.deck.filter(cargo=>legal({...h,cargo})).length
  const drawn=h.cargo?'On the hook · '+h.cargo+(h.turn?' or turn it to '+(7-h.cargo):'')+'.':'Bank '+m+'× or draw. '+safe+' of '+h.deck.length+' fit.'
  return [title(h)+' · '+results(h)+'\n'+drawn+' '+(lesson?'Next in order':h.peek&&h.cargo?'Next '+h.deck[0]+' · bag':'Bag')+' · '+(bag.join(' ')||'empty')+'.',
    lesson?'Brick’s scow · make exactly 12 on each side with all seven loads. Turn one weight to its opposite face (7 minus the weight).':
    'Limit 12 each side. Once per hand you may turn a weight to its opposite face (7 minus the weight). If a draw won’t fit you lose. '+(h.turn?'Turn available.':'Turn spent.')+'\nReturn on the lighter side · 9–10 pays 1×, 11 pays 2×, 12 pays 5×.'].join('\n\n')
}
function finish(c,bank){
  const h=c.f.hand
  settle(c,bank?reward(h.sides):0,(bank?'Brick checks the plumb line. ':'The scow goes over. '+(h.cargo?'No room for '+h.cargo+'. ':''))+results(h)+'.')
}
function draw(c){
  const h=c.f.hand
  h.cargo=h.deck.shift()
  if(!legal(h))return finish(c,false)
  c.log('The little crane swings a '+h.cargo+' over the deck.')
}
export function keelPlay(c,add){
  const h=c.f.hand,lesson=h.mode==='lesson'
  if(!h.cargo){
    add('draw','Draw another weight',{hours:0,hint:'Risk the whole load. You must place what you draw.'},()=>draw(c))
    add('bank','Bank '+reward(h.sides)+'×',{hours:0,hint:'Return includes your stake.'},()=>finish(c,true))
    return
  }
  for(const rev of h.turn?[false,true]:[false])for(const i of [0,1]){
    const n=rev?7-h.cargo:h.cargo
    const sides=h.sides.slice()
    sides[i]+=n
    if(sides[i]>12)continue
    add((rev?'turn':'load')+i,(rev?'Turn and load ':'Load ')+n+' to '+names[i],{hours:0,hint:results({sides})+(rev?' · uses your turn':'')},()=>{
      h.sides=sides
      h.cargo=0
      c.log('A '+n+' lands to '+names[i]+'. '+results(h)+'.')
      if(!h.deck.length||reward(sides)===5)return finish(c,!lesson||!h.deck.length&&reward(sides)===5)
      if(lesson||!reward(sides))draw(c)
    })
  }
}
