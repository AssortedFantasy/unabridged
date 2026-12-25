// M I O G C Q, each numbered 1–12 open stock, 13–16 woodcuts,
// 17–18 portraits, 19–20 excavations, 21 illuminated masterwork.
// Names and ids are save data. Do not renumber old cards.
export const suits={M:'Marsh',I:'Iron',O:'Oar',G:'Ghost',C:'Coin',Q:'Quill'}
import {imprint,printed} from './stamps.mjs'
export const cards={}
export const card=id=>printed(id)?imprint(id,cards):cards[id]
function register(s){
  let i=0
  return (name,p,text,play,wake)=>{
    const id=s+(++i)
    cards[id]={id,suit:s,no:i,name,p,text,play,wake}
  }
}
const count=(xs,s)=>xs.filter(x=>x.id[0]===s).length
const variety=xs=>new Set(xs.map(x=>x.id[0])).size
const hidden=x=>x&&x.mute
const original=x=>card(x.id).p
const m=register('M')
m('Rushlight',3,'Grows 2 each bell.',({drift})=>drift(2))
m('Pond Witch',4,'Ward this. +2 if waiting.',({u,ward,lane,now,gain})=>{ward(u);if(lane!==now)gain(2)})
m('Sedge Cat',2,'+4 if alone on your side here.',({allies,gain})=>{if(!allies.length)gain(4)})
m('Shepherd',4,'Other allies here get +2.',({allies,add})=>add(allies,2))
m('Silver Fry',4,'Wake · Leave a silent 2 here.',null,({spawn,u,lane})=>spawn(u.id,lane,2))
m('Fen Runner',2,'+2 per occupied ferry on your side, including this.',({friends,lane,gain})=>gain(2*new Set([lane,...friends.map(x=>x.lane)]).size))
m('Alder Bride',4,'Ward all allies everywhere, including this.',({u,ward,friends})=>[u,...friends].forEach(ward))
m('Pikelet',2,'Every other ally gains growth 1.',({friends,grow})=>friends.forEach(x=>grow(x,1)))
m('Long Roots',3,'Other allies with growth or decay get +3 everywhere.',({friends,add})=>add(friends.filter(x=>x.rate),3))
m('Bean King',1,'Double strongest other ally here.',({best,boost})=>boost(best,best?.p))
m('Honey Flood',3,'Wake · All waiting allies gain 2.',null,({friends,add})=>add(friends,2))
m('Bog Ox',7,'Decays 3 each bell.',({drift})=>drift(-3))
m('Lamb Tree',1,'Put a silent 2 on each other ferry.',({spawn,u,lane})=>{spawn(u.id,(lane+1)%3,2);spawn(u.id,(lane+2)%3,2)})
m('Sun Trap',2,'Consume all allied wards for +4 each.',({friends,gain})=>{for(const x of friends)if(x.ward){x.ward=false;gain(4)}})
m('Drover of Rain',2,'Set all allies below 3 everywhere to 4, including this.',({friends,u,set})=>[u,...friends].forEach(x=>{if(x.p<3)set(x,4)}))
m('Orchard Road',3,'Wake · Growth 2 and ward on your weakest on the next ferry.',null,({next,get,grow,weak,ward})=>{const x=weak(get(next));grow(x,2);ward(x)})
m('Fern Aunt',4,'Grow 1 per Marsh card left in your hand.',({b,side,drift})=>drift(b.hand[side].filter(id=>id[0]==='M').length))
m('The Bee Child',1,'+1 per Marsh in your archive. Wake · Two silent 1s on the next ferry.',
  ({ours,gain})=>gain(ours.filter(id=>id[0]==='M').length),
  ({spawn,u,next})=>{spawn(u.id,next,1);spawn(u.id,next,1)})
m('River Pear',0,'Grow 3. Wake · Plant a silent copy here at half power, rounded up.',({drift})=>drift(3),({spawn,u,lane})=>spawn(u.id,lane,Math.ceil(u.p/2)))
m('Drowned Orchard',3,'Other allies here copy the highest growth on your side if positive.',({allies,friends})=>{
  const n=Math.max(0,...friends.map(x=>x.rate))
  if(n)for(const x of allies)x.rate=n
})
m('First Thaw',2,'Apply all other allied rates twice now. Then reverse all allied decay.',({friends,boost})=>{
  for(const x of friends){boost(x,2*x.rate);x.rate=Math.abs(x.rate)}
})

const i=register('I')
i('Toll Pike',3,'Strongest enemy here loses 3.',({top,boost})=>boost(top,-3))
i('Chain Shirt',5,'Ward this.',({ward,u})=>ward(u))
i('Crowbar',3,'Strongest enemy anywhere loses 2.',({out,boost})=>boost(out,-2))
i('Slag Cart',8,'Give the rival 2 brass.',({coin,foe})=>coin(2,foe))
i('Glass Arrow',1,'Set strongest enemy here to 1.',({top,set})=>set(top,1))
i('Bear Trap',3,'Strongest enemy on next ferry decays 2.',({strong,next,get,foe,grow})=>grow(strong(get(next,foe)),-2))
i('Quench',4,'Silence all enemies here.',({foes,hush})=>foes.forEach(hush))
i('Knife Rain',2,'All enemies here lose 2.',({foes,add})=>add(foes,-2))
i('Lime Kiln',2,'+3 per enemy here.',({foes,gain})=>gain(3*foes.length))
i('The Auger',4,'Wake · Strongest waiting enemy loses 2.',null,({boost,out})=>boost(out,-2))
i('Boot Nail',3,'All enemies with growth anywhere lose 3.',({enemies,add})=>add(enemies.filter(x=>x.rate>0),-3))
i('Tongs',1,'Steal 3 power from strongest enemy here (up to its power).',({top,boost,gain})=>{
  const n=Math.min(3,top?.p||0)
  if(boost(top,-n))gain(n)
})
i('Anvil Saint',1,'Set all other passengers here to 2. +2 per passenger changed, even from 2.',({foes,allies,set,gain})=>{
  for(const x of [...foes,...allies])if(set(x,2))gain(2)
})
i('Siege Ram',3,'Hit strongest enemy here twice for 2, breaking wards first.',({top,boost})=>{boost(top,-2);boost(top,-2)})
i('Cauldron',5,'All other passengers everywhere lose 1.',({friends,enemies,add})=>add([...friends,...enemies],-1))
i('Rust Wight',2,'All enemies everywhere decay 2.',({enemies,grow})=>enemies.forEach(x=>grow(x,-2)))
i('Oxshoe Tom',4,'All Iron here on either side gain 2, including this.',({foes,allies,u,add})=>add([...foes,...allies,u].filter(x=>x.id[0]==='I'),2))
i('The Little Nail',1,'Set all enemies everywhere above printed power back to printed power. +2 per success.',({enemies,set,gain})=>{
  for(const x of enemies)if(x.p>original(x)&&set(x,original(x)))gain(2)
})
i('Broken Crown',0,'Silence strongest enemy here, then take its power. Set it to zero.',({top,hush,gain,set})=>{
  if(top){const p=top.p;hush(top);if(set(top,0))gain(p)}
})
i('Old Portcullis',3,'All enemies on the sailing ferry with power 3 or less go to the next ferry.',({get,now,foe,next,move})=>get(now,foe).forEach(x=>{if(x.p<=3)move(x,next)}))
i('Sword in the Orr',3,'All enemies matching any archived Iron name of either side drop to 0. Wake · Take 1 brass.',
  ({enemies,ours,theirs,set})=>{const hits=[...ours,...theirs].filter(id=>id[0]==='I');for(const x of enemies)if(hits.includes(x.id))set(x,0)},
  ({coin})=>coin(1))

const o=register('O')
o('Pilot',3,'Pull your strongest from next ferry here.',({get,next,strong,move,lane})=>move(strong(get(next)),lane))
o('Loose Raft',6,'If waiting, grow 1 and move one step Oak → Ash → Elm → Oak.',({drift,to,lane,now})=>{if(lane!==now){drift(1);to((lane+1)%3)}})
o('Rope Cutter',2,'Push strongest enemy here to the next ferry.',({top,next,move})=>move(top,next))
o('Sea Dog',4,'Wake · Strongest waiting ally moves to next ferry.',null,({friends,strong,move,next})=>move(strong(friends),next))
o('Stowaway',3,'+3 on Ash.',({gain,lane})=>{if(lane===1)gain(3)})
o('Pilot Light',3,'Copy a silent 2 of this onto the sailing ferry if waiting.',({spawn,u,now,lane})=>{if(lane!==now)spawn(u.id,now,2)})
o('White Flag',3,'Your strongest on the sailing ferry gains 2 and moves here.',({now,get,strong,move,lane,boost})=>{
  const x=strong(get(now));boost(x,2);move(x,lane)
})
o('Stray Mast',3,'Move weakest enemy anywhere here. It loses 2.',({weak,enemies,move,lane,boost})=>{
  const x=weak(enemies);move(x,lane);boost(x,-2)
})
o('Packet Boat',3,'Send other allies here to the sailing ferry with +2 each.',({allies,move,now,add})=>{
  add(allies,2);allies.forEach(x=>move(x,now))
})
o('Windlass',3,'Move all other passengers here one step Oak → Ash → Elm → Oak.',({foes,allies,lane,move})=>[...foes,...allies].forEach(x=>move(x,(lane+1)%3)))
o('Two Cabins',2,'+2 per other occupied ferry, either side.',({gain,b,lane})=>gain(2*new Set(b.units.map(x=>x.lane).filter(l=>l!==lane)).size))
o('Sea Wall',5,'Wake · Ward all allies on the next ferry.',null,({ward,get,next})=>get(next).forEach(ward))
o('Ferry Chain',0,'Pull every ally everywhere here with +1 each.',({friends,move,lane,add})=>{add(friends,1);friends.forEach(x=>move(x,lane))})
o('Undertow',3,'Swap strongest enemy here with strongest enemy on next ferry.',({top,get,next,foe,strong,move,lane})=>{
  const x=strong(get(next,foe));move(top,next);move(x,lane)
})
o('Keel Finch',3,'+3 for each other Oar anywhere on your side. Then move to the sailing ferry.',({gain,friends,to,now})=>{gain(3*count(friends,'O'));to(now)})
o('Tide Book',5,'Wake · Swap the next two stops if both remain.',null,({b})=>{
  const i=b.t+1
  if(i<8)[b.route[i],b.route[i+1]]=[b.route[i+1],b.route[i]]
})
o('Mooring Wife',3,'Send all other allies here to next ferry. +3 per passenger sent (even if already there).',({allies,gain,move,next})=>{
  gain(3*allies.length);allies.forEach(x=>move(x,next))
})
o('Saint of Swifts',1,'Pull the strongest enemy from the sailing ferry here. Gain 2 if it moved.',({get,now,foe,strong,move,lane,gain})=>{
  if(move(strong(get(now,foe)),lane))gain(2)
})
o('Dry Dock',2,'Swap every other passenger here with those on the ferry two bells ahead.',({foes,allies,get,later,foe,move,lane})=>{
  const xs=[...get(later),...get(later,foe)]
  for(const x of [...foes,...allies])move(x,later)
  for(const x of xs)move(x,lane)
})
o('Lost Oar',4,'Wake · If beaten, leave a live copy on the ferry two bells ahead at 2 power.',null,({won,spawn,u,later,side})=>{
  if(won<0)spawn(u.id,later,2,side,false)
})
o('The Other Bank',1,'Exchange the next stop with the current one. Move to the new sailing ferry and gain 3.',({to,next,gain,b})=>{
  if(b.t<8){const i=b.t;[b.route[i],b.route[i+1]]=[b.route[i+1],b.route[i]];to(next);gain(3)}
})

const g=register('G')
g('Grey Guest',3,'Wake · On loss return silently at 5 on next ferry.',null,({spawn,u,next,won})=>{if(won<0)spawn(u.id,next,5)})
g('Letter Home',1,'+1 per card in your archive.',({gain,ours})=>gain(ours.length))
g('Black Dog',7,'Your rival gets a silent 2 here.',({spawn,u,lane,foe})=>spawn(u.id,lane,2,foe))
g('Reed Flute',3,'Wake · Recover your first archived card as a silent 3 here.',null,({ours,spawn,lane})=>spawn(ours[0],lane,3))
g('Snow Widow',3,'+4 if you lost the previous crossing.',({b,foe,gain})=>{if(b.results.at(-1)?.winner===foe)gain(4)})
g('Cold Supper',3,'+2 per other silent ally anywhere.',({gain,friends})=>gain(2*friends.filter(hidden).length))
g('Boat of Bone',2,'+1 per different suit in your archive.',({gain,ours})=>gain(new Set(ours.map(id=>id[0])).size))
g('Bone Needle',3,'Return your last archived card here as a silent 2.',({spawn,ours,lane})=>spawn(ours.at(-1),lane,2))
g('Porch Lamp',5,'Wake · On a tie leave a silent 6 on the next ferry.',null,({spawn,u,won,next})=>{if(!won)spawn(u.id,next,6)})
g('False Priest',2,'Convert weakest enemy here if silent or power 2 or less.',({weak,foes,flip})=>{
  const x=weak(foes)
  if(x&&(hidden(x)||x.p<=2))flip(x)
})
g('Empty Coat',2,'+2 per Ghost in both archives combined.',({ours,theirs,gain})=>gain(2*[...ours,...theirs].filter(id=>id[0]==='G').length))
g('High Choir',4,'Wake · All your waiting silent allies get +3.',null,({friends,add})=>add(friends.filter(hidden),3))
g('Open Grave',0,'Summon your last archived card here at printed power, live but without its boarding effect.',({ours,spawn,lane,side})=>spawn(ours.at(-1),lane,undefined,side,false))
g('The Uninvited',1,'Copy your rival’s last archived card here silently at printed power.',({theirs,lane,spawn})=>spawn(theirs.at(-1),lane))
g('Salt Wife',4,'Wake · All waiting passengers are silenced.',null,({friends,enemies,hush})=>[...friends,...enemies].forEach(hush))
g('Midnight Hunt',2,'Wake · Summon the last 3 from your archive as silent 1s on the next ferry.',null,({spawn,ours,next})=>ours.slice(-3).forEach(id=>spawn(id,next,1)))
g('The Undertaker',4,'+3 if your archive is smaller.',({gain,ours,theirs})=>{if(ours.length<theirs.length)gain(3)})
g('The Mourner',2,'+2 per crossing lost so far.',({b,foe,gain})=>gain(2*b.wins[foe]))
g('Burning Letters',1,'Remove your last 3 archived cards. +2 each.',({ours,gain})=>gain(2*ours.splice(-3).length))
g('Five Coffins',2,'Wake · On victory copy every waiting enemy as a silent 2 on your side.',null,({won,enemies,spawn})=>{
  if(won>0)for(const x of enemies)spawn(x.id,x.lane,2)
})
g('Returning Army',0,'Summon a silent 1 here for every card in your archive until the river holds 30.',({spawn,ours,lane})=>ours.forEach(id=>spawn(id,lane,1)))

const c=register('C')
c('Postboy',3,'Take 2 brass.',({coin})=>coin(2))
c('Ferryman',3,'+1 per brass you hold after fares.',({gain,cash})=>gain(cash))
c('Rain Tax',3,'Drain 2 rival brass.',({coin,foe})=>coin(-2,foe))
c('Barrel Man',4,'Wake · On victory take 2 brass.',null,({coin,won})=>{if(won>0)coin(2)})
c('Cutpurse',3,'Steal up to 2 brass.',({coin,debt,cash,foe})=>{const n=Math.min(9-cash,2,debt);coin(n);coin(-n,foe)})
c('Tin King',6,'Lose all your brass.',({coin})=>coin(-9))
c('Relief Boat',3,'+3 if behind on points.',({ahead,gain})=>{if(ahead<0)gain(3)})
c('Licensed Fool',3,'Add 2 points to this crossing’s prize.',({b})=>{b.pot+=2})
c('Brass Bull',1,'Spend up to 3 more brass. Gain 3 power per brass spent.',({cash,gain,coin})=>{const n=Math.min(3,cash);coin(-n);gain(3*n)})
c('Hired Guard',4,'Ward this. +2 if rival has more brass.',({ward,u,cash,debt,gain})=>{ward(u);if(cash<debt)gain(2)})
c('Purse Rat',2,'+2 per Coin left in your hand.',({b,side,gain})=>gain(2*b.hand[side].filter(id=>id[0]==='C').length))
c('Twice Paid',2,'Wake · Take 3 brass on a loss, otherwise 1.',null,({won,coin})=>coin(won<0?3:1))
c('Grain Merchant',1,'Take 1 brass per ally anywhere, including this. +3 if that fills the purse.',({cash,coin,friends,gain})=>{
  coin(friends.length+1)
  if(cash+friends.length>=8)gain(3)
})
c('Loan Shark',7,'Wake · On a loss your rival scores 2 more.',null,({won,b,foe})=>{if(won<0)b.score[foe]+=2})
c('Pilgrim Toll',1,'Wake · On a loss score 1 point yourself.',null,({won,b,side})=>{if(won<0)b.score[side]++})
c('The Miser',2,'+1 per rival brass. Then exchange purses.',({b,gain,debt})=>{gain(debt);b.brass.reverse()})
c('The Mint Girl',3,'Spend 1 brass to grant every other ally everywhere +2 if you can.',({cash,coin,friends,add})=>{if(cash){coin(-1);add(friends,2)}})
c('Lorn Accountant',3,'+1 per point carried over or added to this prize. Wake · Carry 1 extra point forward.',({gain,b})=>gain(b.pot),({b})=>b.pot++)
c('Iron Penny',0,'Steal the weakest enemy here if you can pay its power in brass.',({weak,foes,flip,cash,coin})=>{
  const x=weak(foes);if(x&&x.p<=cash&&flip(x))coin(-x.p)
})
c('Orra’s Tax',3,'Every enemy everywhere loses 1 power. Take 1 brass per hit.',({enemies,boost,coin})=>{
  for(const x of enemies)if(boost(x,-1))coin(1)
})
c('The Ninth Purse',3,'Wake · For every 3 brass, spend 3 and score 1 point.',null,({cash,b,coin,side})=>{
  const n=Math.floor(cash/3);b.score[side]+=n;coin(-3*n)
})

const q=register('Q')
q('Blot',3,'Silence strongest enemy anywhere. It loses 1.',({out,hush,boost})=>{hush(out);boost(out,-1)})
q('Scholar',2,'+1 per different suit in your remaining hand.',({gain,b,side})=>gain(new Set(b.hand[side].map(id=>id[0])).size))
q('Portrait',1,'Gain printed power of strongest enemy here.',({top,gain})=>{if(top)gain(original(top))})
q('Company Roll',2,'+2 per other suit among allies here.',({allies,gain})=>gain(2*variety(allies.filter(x=>x.id[0]!=='Q'))))
q('Fish Ink',3,'All other allies everywhere below printed power recover it.',({friends,set})=>friends.forEach(x=>{if(x.p<original(x))set(x,original(x))}))
q('Twin Seal',1,'Make a silent twin here at this card’s current power.',({u,lane,spawn})=>spawn(u.id,lane,u.p))
q('Ermine',3,'+3 if you boarded second this bell.',({b,side,gain})=>{if(b.first!==side)gain(3)})
q('Clerk',3,'Wake · Your next draw grants 2 brass if it is a Quill.',null,({coin,b,side})=>{if(b.draw[side][0]?.[0]==='Q')coin(2)})
q('Tutor',4,'All your other Quills everywhere gain 3.',({friends,add})=>add(friends.filter(x=>x.id[0]==='Q'),3))
q('Codex',1,'+1 per different suit in play, either side.',({gain,b})=>gain(variety(b.units)))
q('Smudge',4,'Silence all other allies here and give them +2.',({allies,hush,add})=>{allies.forEach(hush);add(allies,2)})
q('Riddle',5,'Exchange top cards of both decks if both have one.',({b})=>{
  const [x,y]=b.draw
  if(x.length&&y.length)[x[0],y[0]]=[y[0],x[0]]
})
q('Parchment Moon',1,'Repeat your last archived boarding effect as this card.',({echo,ours})=>echo(ours.at(-1)))
q('Seal Cutter',2,'Repeat strongest enemy’s boarding effect here as this card, unless silent.',({top,echo})=>echo(top))
q('Quill Knife',1,'Exchange strongest other ally and strongest enemy power here.',({top,best,set})=>{
  if(top&&best){const p=top.p;if(set(top,best.p))set(best,p)}
})
q('Footnote',3,'Repeat Wake of your last archived card now as a victory.',({ours,echo})=>echo(ours.at(-1),'wake',1))
q('The Boy Printer',3,'Your weakest other ally gets a silent twin at its current power here.',({friends,weak,spawn,lane})=>{
  const x=weak(friends);if(x)spawn(x.id,lane,x.p)
})
q('Sky Writer',1,'Cash all other allied rates everywhere for 3 power per point, either sign.',({friends,boost})=>{
  for(const x of friends){boost(x,3*Math.abs(x.rate));x.rate=0}
})
q('Copper Plate',2,'Repeat boarding of your strongest other ally anywhere as this card unless silent.',({strong,friends,echo})=>echo(strong(friends)))
q('Obituary',1,'Repeat Wake of last rival archive now as a victory. +2 if absent.',({theirs,echo,gain})=>{
  const id=theirs.at(-1);if(card(id)?.wake)echo(id,'wake',1);else gain(2)
})
q('River Bible',0,'Repeat boarding of the last three in your archive, oldest first.',({ours,echo})=>ours.slice(-3).forEach(id=>echo(id)))
