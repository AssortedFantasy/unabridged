import {settle,shuffle,title,teach} from './bank.mjs'

const types=[
  ['Evie','small raises scare her','Evie peels a grape with her thumbnail.','Evie says, “That’s the last of the grapes, then.”'],
  ['the Harrier','bluffs often and calls light','A string on the Harrier’s fiddle breaks all by itself.','The Harrier pays with coins from the neck of the fiddle.'],
  ['Little Sol','bets sparingly, hates to fold','Sol adjusts his pillow on top of the chair.','Sol calls over a waiter to check the sum.'],
  ['Mrs Feast','raises weak cards as often as strong','Mrs Feast keeps one hand on her dog.','Mrs Feast pats the dog. “See what thinking gets you?”']
]
const beats=(a,b)=>Math.abs(a-b)===8?a===1:a>b
const bounded=n=>Math.min(100,Math.max(0,n))
function strength(h,n){
  return h.live.filter(i=>beats(n,i)).length
}
function price(h,n){
  const s=strength(h,n)
  return [[5,10,30,80,100],[45,60,70,85,95],[0,5,10,50,95],[90,35,10,35,90]][h.rival][s]
}
function call(h,n,size){
  const s=strength(h,n)
  if(s===4)return 100
  if(!s)return 0
  return bounded(26*s+[-25,10,25,-5][h.rival]+(h.open?10:0)-(size===3?25:0)+h.reputation*10)
}
export function minister(c,h){
  const deck=shuffle(c,[1,2,3,4,5,6,7,8,9])
  h.mine=deck[0]
  h.foe=deck[1]
  h.out=deck.slice(5).sort()
  h.live=deck.slice(0,5)
  h.rival=c.rand(4)
  h.open=c.rand(100)<price(h,h.foe)
  h.nerves=c.rand(100)
  h.reputation=h.mode==='match'?0:c.f.bluffs
  h.signal=h.mode!=='match'&&(c.f.trained[2]||c.rank('heart')>=4||c.trait('sight')>=2)
  h.sharp=h.mode!=='match'&&(c.rank('guile')>=3||c.f.trained[2])
  h.clue=c.rand(2)
}
const seats=h=>h.live.filter(i=>i!==h.mine).sort()
const tell=(h,i)=>h.clue?i%2===0:i<=4
const possible=h=>seats(h).filter(i=>(!h.signal||tell(h,i)===tell(h,h.foe))&&(h.open?price(h,i)>0:price(h,i)<100))
export function minView(h){
  const [name,tip,intro]=types[h.rival]
  const clue=h.signal?' Inge hangs '+(h.clue? h.foe%2?'one stocking (odd)':'two stockings (even)':h.foe<=4?'a short coat (1–4)':'a long coat (5–9)')+'.':''
  const terms=h.open?'bets one':'checks'
  const reps=h.reputation?' Your last exposed '+(h.reputation>0?'bluffs make calls more likely':'strong raises make calls less likely')+' ('+(10*h.reputation)+' points).':''
  return title(h)+' · your card '+h.mine+' · pot '+(2+Number(h.open))+' units\nDead '+h.out.join(' ')+' · possible opponent '+possible(h).join(' ')+'.'+clue+'\n\n'+intro+' Opponent '+name+' '+terms+' ('+tip+').'+reps+'\n\nNine cards, one of each. High wins except 1 beats 9. Each anted one. A raise names your total stake. If they fold you take the pot.'+(h.sharp?'\nChance they would '+(h.open?'bet':'check')+' with each card · '+possible(h).map(i=>i+' ('+(h.open?price(h,i):100-price(h,i))+'%)').join(', '):'')
}
function show(c,size,raise){
  const h=c.f.hand
  h.units=size
  const fold=raise&&h.nerves>=call(h,h.foe,size),win=beats(h.mine,h.foe)
  let result=types[h.rival][3]+' '
  if(fold)result+='A fold. '+(win?'You had it anyway.':'You stole it.')
  else{
    result+=(raise?'Called. ':'')+(win?'You win.':'You lose.')
    if(raise&&h.mode==='cash')c.f.bluffs=Math.max(-2,Math.min(2,c.f.bluffs+(win?-1:1)))
  }
  settle(c,fold?size+1+Number(h.open):win?2*size:0,result+' Your '+h.mine+' against '+h.foe+'.')
}
export function minPlay(c,add){
  const h=c.f.hand
  const act=(id,txt,size,raise)=>{
    const chances=possible(h).map(i=>i+' ('+call(h,i,size)+'%)').join(', ')
    add(id,txt,{hours:0,cost:{coin:(size-1)*h.buy},hint:'Showdown pot '+(2*size)+' units.'+(raise&&h.sharp?' Call chance · '+chances:'')},()=>show(c,size,raise))
  }
  if(h.open){
    add('fold','Fold',{hours:0,hint:'Lose your ante.'},()=>settle(c,0,'You fold. Inge flips their '+h.foe+' onto the linen.'))
    act('call','Call one',2,false)
  }else{
    act('check','Check and show',1,false)
    act('raise','Raise to two',2,true)
  }
  act('push','Raise to three',3,true)
}

// The three laundry reports are true. No two hands can contain the same card.
export const laundry='Inge’s first job was washing for the revenue men. Their line ran above the minister’s card table. A short coat means 1–4, a long one 5–9. One stocking means odd, a pair means even.\n\nThree suspects hold 3, 4 and 8 between them. The fellow in the inspector’s hat says he saw an 8 at the door. Inge points up.\nDoor · a short coat. Bar · a pair of stockings. Window · one stocking.\n\nWho’s holding the 8?'
export function wash(c,add){
  for(const [i,t] of ['Door','Bar','Window'].entries())add('cloth'+i,'Accuse the player at the '+t.toLowerCase(),{hours:0},()=>{
    teach(c,2,i===1,i===1?'Window has the odd 3. Door’s short coat leaves only 4. You take an 8 off the barmaid.':'The barmaid rolls up the line before you can ask her to testify.')
  })
}



