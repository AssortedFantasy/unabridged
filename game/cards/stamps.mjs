// Save a printed card as a recipe, never as code. Names and component ids
// are stable across clubs, borrowed decks, saved matches and archived plays.
// A suit is always first so all 126 base cards can interact with the prints.
export const plates={
  smith:['Nail maker','On Ash gain 1.',p=>{if(p.lane===1)p.gain(1)}],
  cook:['Galley cook','On Oak gain 1.',p=>{if(!p.lane)p.gain(1)}],
  tailor:['Sail mender','On Elm gain 1.',p=>{if(p.lane===2)p.gain(1)}],
  mother:['Rue','Ward your weakest other ally here.',p=>p.ward(p.weak(p.allies)),'core:home','Bring the woodcutters home.'],
  maud:['Maud Potts','At least two suits in your hand give +2.',p=>{if(new Set(p.b.hand[p.side].map(k=>k[0])).size>=2)p.gain(2)},'arena:signed','Join the Sootwings.'],
  echo:['Echo','Take 1 brass for every silent ally here.',p=>p.coin(p.allies.filter(x=>x.mute).length),'arena:echo','Register the reflection at the Wheel.'],
  wren:['The top scorer','+2 if leading on score.',p=>{if(p.ahead>0)p.gain(2)},'arena:ladle','Win the Golden Ladle.'],
  hester:['Hester Wood','Gain 1 if your hand has a Ghost or Ghosts are archived on either side.',p=>{if([...p.ours,...p.theirs,...p.b.hand[p.side]].some(k=>k[0]==='G'))p.gain(1)},'cards:drafter','Win the Widow’s Draft.'],
  tolie:['Tolly','If this ferry sails twice in a row gain 4.',p=>{if(p.lane===p.now&&p.now===p.next)p.gain(4)},'angle:loop','Free Tolly from the loop.'],
  oto:['Oto','All your Iron passengers here gain 1.',p=>p.add([p.u,...p.allies].filter(x=>x.id[0]==='I'),1),'road:bride','Stand up for Oto at Longhair.'],
  nettle:['Lady Nettle','Strongest enemy here decays 1.',p=>p.grow(p.top,-1),'lists:champion','Win the Six Boards Cup.'],
  pilot:['Calf pilot','Move your weakest waiting ally to the sailing ferry.',p=>p.move(p.weak(p.friends),p.now),'sail:accord','Open the way for the calves.'],
  author:['Penny author','If last archive shares this suit, repeat its boarding as this card.',p=>{const id=p.ours.at(-1);if(id?.[0]===p.u.id[0])p.echo(id)},'stage:press','Print a cheap stage edition.'],
  cookery:['Host of eight','Your other allies with power 1 or less gain 1 everywhere.',p=>p.add(p.friends.filter(x=>x.p<=1),1),'feast:crown','Collect all eight kitchen signatures.'],
  caravan:['Travelling judge','If both archives are equal in size, take 2 brass.',p=>{if(p.ours.length===p.theirs.length)p.coin(2)},'nomad:peace','Unite the three hosts.'],
  press:['Gull reporter','Look to the last stop. Gain 2 if you won it.',p=>{if(p.b.results.at(-1)?.winner===p.side)p.gain(2)},'press:issue','Publish the Little Gull.'],
  pint:['Pint Felt','Ward the weakest other ally on the next ferry.',p=>p.ward(p.weak(p.get(p.next))),'cards:backpint','Bring the sock mender through the green felt.'],
  tob:['Tob Nine','If power here already totals 8 across both sides, take 2 brass.',p=>{if([...p.foes,...p.allies,p.u].reduce((v,x)=>v+x.p,0)>=8)p.coin(2)},'cards:backlock','Bring the lock captain through.'],
  mur:['Yellow Mur','Give all other allies here below 3 power growth 2.',p=>p.allies.filter(x=>x.p<3).forEach(x=>p.grow(x,2)),'cards:backfinch','Beat the tax on birds.'],
  netta:['Netta Cork','Gain 2 if a foe here shares your suit.',p=>{if(p.foes.some(x=>x.id[0]===p.u.id[0]))p.gain(2)},'cards:backcast','Bring the wrong bride through.'],
  oath:['Little Oath','If the best ally and enemy here differ by at most 2, silence that enemy.',p=>{if(p.best&&p.top&&Math.abs(p.best.p-p.top.p)<=2)p.hush(p.top)},'cards:backdebt','Balance the book under the felt.'],
  bell:['Left Bell','If playing first, move the strongest enemy here to the next ferry.',p=>{if(p.b.first===p.side)p.move(p.top,p.next)},'cards:backhelm','Bring the contrary helmsman through.'],
  bolster:['Pearly Bunt','Three or more allies here including this give all of them +1.',p=>{if(p.allies.length>=2)p.add([p.u,...p.allies],1)},'draughts:player','Play Bolster in Crow Court at Twelve Towers.'],
  lent:['Mina Lent','If playing second, swap this ferry’s strongest other ally and strongest enemy with the next ferry’s.',p=>{
    if(p.b.first===p.side||p.lane===p.next)return
    const a=p.strong(p.get(p.next)),b=p.strong(p.get(p.next,p.foe))
    p.move(p.best,p.next);p.move(p.top,p.next);p.move(a,p.lane);p.move(b,p.lane)
  },'draughts:champion','Win the gold mattress in Crow Court.']
}
// A condition buys a discount. It only governs the boarding cut, never the
// portrait or Wake. Conditions use the pre-portrait boarding snapshot.
export const vows={
  free:['Open','Always boards.',0,()=>true],
  rain:['Wet','Board only in rain or snow.',3,p=>p.b.press?.wet],
  sun:['Sunlit','Board only in clear weather or heat.',2,p=>p.b.press?.bright],
  dusk:['Last','Board on bells 7–9.',3,p=>p.b.t>=6],
  loss:['Low','Board when trailing on score.',2,p=>p.ahead<0],
  bare:['Bare','Board with no brass after fare.',2,p=>!p.cash],
  guest:['Guest','Board on a waiting ferry.',1,p=>p.lane!==p.now],
  lone:['Alone','Board as your only ally here.',1,p=>!p.allies.length],
  train:['Crowded','Board beside at least two other allies here.',3,p=>p.allies.length>=2],
  page:['Reply','Board second.',1,p=>p.b.first!==p.side],
  tide:['Windy','Board in wind 3 or above.',3,p=>p.b.press?.wind>=3],
  oath:['Kin','Board beside your own suit.',2,p=>p.allies.some(x=>x.id[0]===p.u.id[0])]
}
export const paper={
  plain:['Rag','No extra effect.',0],
  canvas:['Sailcloth','Begin with a ward if waiting.',1,p=>{if(p.lane!==p.now)p.ward(p.u)}],
  foil:['Gilt','Take 1 brass.',1,p=>p.coin(1)],
  reed:['Rush','Grow 1.',1,p=>p.drift(1)],
  lead:['Slab','Gain 2 printed power. Decay 3.',-2,p=>p.drift(-3)]
}
// Keep user text out of identifiers used as keys. A caption is represented
// in the recipe value by a sequence of code points, including literal "~".
export const stampId=(s,n)=>[s.suit,s.face,s.front,s.back,s.condition,s.stock,n].join('~')+
  (s.caption?'~'+Array.from(s.caption,ch=>ch.codePointAt(0).toString(36)).join('.'):'')
export const printed=k=>k?.[1]==='~'
export function costOf(x,face){
  if(!x)return 0
  // Game-changing effects require a particularly light face. A strong
  // passenger with a printed drawback may instead carry it for free.
  if(['O21','Q21','I19','G21','C21','G20','G16','C15'].includes(x.id))return 5
  if(face==='wake')return Math.max(1,Math.min(4,5-x.p))
  return Math.max(0,Math.min(6,6-x.p))
}
export function imprint(id,base){
  const [suit,face,front,back,condition,stock,n,encoded]=id.split('~')
  const caption=encoded?String.fromCodePoint(...encoded.split('.').map(x=>parseInt(x,36))):''
  const [title,detail,portrait]=plates[face],a=base[front],z=base[back]
  const [label,law,rebate,ok]=vows[condition],sheet=paper[stock]
  const p=6-Math.max(0,costOf(a,'play')-rebate)-costOf(z,'wake')-sheet[2]
  return {id,suit,no:0,name:(caption||label+' '+title)+' №'+n,p,
    text:[detail,sheet[3]?sheet[1]:'',condition!=='free'?law:'',a?a.text.split('Wake ·')[0].trim():'',z?'Wake · '+z.text.split('Wake · ').at(-1):''].filter(Boolean).join(' '),
    play(p){
      portrait(p)
      sheet[3]?.(p)
      if(a&&ok(p))p.echo(front)
    },
    wake:z?.wake}
}
export function skillPlay(b,side,u){
  const p=b.press
  if(!p)return
  if(side===1){
    if(u.id[0]===p.suit&&b.uses[1]<2){u.p++;b.uses[1]++}
  }else if(p.tool==='veil'&&!b.uses[0]){u.ward=true;b.uses[0]++}
  else if(p.tool==='sailor'&&u.id[0]==='O'&&b.uses[0]<2){u.p+=2;b.uses[0]++}
  else if(p.tool==='glove'&&u.lane!==b.route[b.t]&&!b.uses[0]){u.p+=2;b.uses[0]++}
  else if(p.tool==='band'&&printed(u.id)&&u.lane===1)u.p++
}
