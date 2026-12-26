// Bank rights follow pump strokes, regardless of who carries the key.
// A house can sit above the water while its *garden* is considered drowned.
// Claims are individual and final. The player gets the use of what is taken.
const plots=[
  ['Well','Pask’s east yard','Pask','A row of split eels. A child’s red boot planted toe up with a little green onion growing out of it. The first morning she was away the rats cleaned out the smoke shed.',1,2],
  ['Wick','Spindle end','Tern','Nineteen people paid a penny each to put up a drying pole. It is the only straight timber in the street. The wind has put a burr on the end that catches your sleeve.',2,3],
  ['Mouth','The public stair','Bite','Before you can take three steps a man with bad eyes is after you for a landing penny. He has fixed a canvas pocket over the end of an oar so a man in a boat can pay without getting out.',1,2]
]
const letters=[
  ['stove','The stove is mine. The bricks I’ll leave you. If you put another family in here you will have to tell them why the door opens outwards.'],
  ['wages','Keep this straight. I cannot pay the women while you have the pole. If they come to you saying otherwise please send them up to the house.'],
  ['charge','No penny is payable on a death. This is on account of the coffin going up the steps on the shoulders of six men. If you want it off them do it yourself.']
]
const pastVoice={
  field:'The mark on the mud is the same one a man put on your own gate after the last crop failed. You know how to move it just far enough overnight. One bad stroke against your chosen lot will go unrecorded.',
  cell:'A ruled sheet, a double return in red. The people who had you put out of work have altered nothing in the form since then. You can transfer one bad entry between addresses.',
  mill:'The water on the clerk’s gauge is always higher than the water on the garden. The measuring tube is too narrow. A vent in the cap lets you clear one bad entry.',
  chart:'On the Survey map the alley is a finger wider. At Well the missing strip comes out under the east wall. You can recover the old datum and clear a bad entry at any address.',
  siege:'A stripe on the coat by the clerk’s chair tells you which company is here. The men put on their belts when you point at a door. You can take a property after one bad stroke.',
  court:'You remember who stood with Tern on the chapel steps, and the colour she wore. It was her sister who signed for this place. Tern will pay you to keep that quiet.'
}
const name=i=>plots[i][1]
const short=i=>plots[i][0]
const state=(f,i)=>{
  const [,,, ,lo,hi]=plots[i]
  return f.depth[i]<lo?'dry':f.depth[i]>hi?'flood':f.brine[i]>=2?'burn':'good'
}
// A shield hides arrears from the bailiff. It cannot protect a garden.
export const allGardens=f=>plots.every((_,i)=>state(f,i)==='good')
export const canProtect=f=>f.banks?.lots.every(p=>!p.owner||p.owner==='house')
const summary=(f,i)=>{
  const p=f.banks.lots[i]
  const [where,title,who,desc,lo,hi]=plots[i]
  return title+' · '+where+' '+f.depth[i]+' (wants '+lo+'–'+hi+', at most one salt) · '+
    (p.owner==='us'?'taken · receipts '+p.pay:p.owner==='lease'?'lease sold · no receipts':p.owner==='sale'?'sold to the cutters':p.owner==='house'?'family tenure':state(f,i)+' · arrears '+p.bad+'/2'+(p.watch?' · shielded':''))
}
function side(c) {
  if(c.done('silk:wire')||c.done('cloth:corner')||c.done('silk:boss'))return 'landlord'
  if(c.job==='edge'||c.job==='ward'||c.wears('silkBelt'))return 'siege'
  if(c.job==='folio'||c.job==='barter')return 'cell'
  if(c.job==='ford')return 'field'
  return c.past||'visitor'
}
const extort=c=>['siege','landlord'].includes(c.f.banks.kind)
function first(c) {
  const f=c.f
  f.banks={kind:side(c),lots:plots.map(()=>({bad:0,owner:'',pay:0,watch:false})),i:-1,note:'',changed:false,
    demand:false,pass:false,debts:0,opened:0}
  const why=f.banks.kind==='landlord'?'Bite knows your business at Lorn. He has remembered where he put the office keys. You can take a property at one entry.':
    pastVoice[f.banks.kind]||'The first line has nothing but a date and the word “dry”. The woman who put it there could not afford the second line.'
  c.log('At the first table the bailiff takes down your name. At the second he takes your hand and makes you put it flat on the book. “An entry for every stroke that harms the garden. Two entries and the use of the ground passes. No appeal on the water.”\n\n'+why)
}
function doorstep(f,i) {
  const p=f.banks.lots[i]
  if(!p.owner)return plots[i][3]
  if(p.owner==='house')return f.tribute==='steps'?
    'There’s a flight of three little stairs cut into the doorpost. The men from the bank walk past without knocking.':
    'The family’s copy of the charge book hangs open on the door. Daylight comes through a neat rectangle in the page.'
  const after={
    us:[
      'The new tenants have put a tile back into the gap where Pask took out the stove. The door still opens outwards. They ask if you know why.',
      'The pole is where Tern left it. Instead of washing, somebody has hung a piece of board with your rates painted on it.',
      'Bite’s long oar lies across the stair. From this side of it you can see the stitch he used to close up the hole in the penny bag.'
    ],
    sale:[
      'Two rows of pale nail holes mark the outline of the smoke shed. A rat goes from one end to the other and stops where the wall was.',
      'The finest stake in the new breakwater stands a head taller than the others. Halfway up you can see the burr that used to catch on sleeves.',
      'A woman with a pot of hot fat is looking for the way down. They took the steps away one by one, starting at the bottom.'
    ],
    lease:Array(3).fill('All three doors bear the same stripe of blue paint. The rent goes straight to the buyer.')
  }[p.owner][i]
  const moved=f.slip?.gifts[['onion','wage','ferry'][i]]
  return after+(moved?' The postman takes '+plots[i][2]+'’s letters straight to the Fourth Slip now.':'')
}
export function dryScene(c) {
  const f=c.f,b=f.banks
  if(!b)return f.tribute?'The old book is closed. For years people here paid for the mistakes of the pumpers. The wheel turns too regularly now for business.':'The court here used to meet in the open. Now the table stands in an old eel shed and you can hear even the smallest breath.'
  const note=b.demand?'Bite takes the landing pennies to the buyer now.':f.tribute==='steps'?'Every family holds its ground. The public stair is open.':f.tribute?'Charter sealed. Accrued claims stand.':'Any damaging stroke adds one entry. Good water earns receipts on property you hold. Sealing the charter ends new entries.'+(canProtect(f)?' Keep all three gardens healthy through a full charter to free the street.':'')
  const detail=b.i<0?note:doorstep(f,b.i)
  return plots.map((_,i)=>summary(f,i)).join('\n\n')+'\n\n'+detail
}
export function notice(f) {
  const b=f.banks
  if(!b)return ''
  const out=b.lots.map((p,i)=>!p.owner?short(i)+' '+p.bad+(p.watch?'*':''):p.owner==='us'?short(i)+' pays '+p.pay:'').filter(Boolean)
  return out.length?'\n\nBank book — '+out.join(' · ')+'. * one shield.':''
}
export function charges(f) {
  return f.banks?.lots.flatMap((p,i)=>p.owner||p.bad===2||state(f,i)==='good'?[]:
    [short(i)+(p.watch?' uses shield':' charge '+(p.bad+1)+'/2')])??[]
}
export function settleWater(c,log) {
  const f=c.f,b=f.banks
  if(!b)return
  b.lots.forEach((p,i)=>{
    const bad=state(f,i)!=='good'
    if(p.owner==='us'&&!bad) p.pay=Math.min(8,p.pay+1)
    if(!bad||p.owner||p.bad===2)return
    if(p.watch) {
      p.watch=false
      log.push('The old gauge at '+name(i)+' misses the stroke.')
    } else {
      p.bad++
      log.push(name(i)+' goes down for '+state(f,i)+'. '+(p.bad===2?'The door can be taken.':'First charge.'))
    }
  })
}
export function dividend(c,n) {
  const b=c.f.banks
  if(!b)return
  for(const p of b.lots)if(p.owner==='us')p.pay=Math.min(8,p.pay+n)
}
function takeDoor(c,mode) {
  const f=c.f,b=f.banks,i=b.i,p=b.lots[i]
  p.owner=mode;b.i=-1;b.opened++
  if(mode==='house') {
    c.mark('lien','Took the reed rent off an old address')
    b.debts++
    c.give('fenRent')
    c.log(plots[i][2]+' brings out a pair of shears. You cut the family out of the book. Under the table a strip of stamped reed changes hands. It is a claim on the next neighbour to fall behind. The family have paid with an address that isn’t theirs.')
  } else {
    c.mark('bank','Took a neighbour’s ground by the pump')
    const line=mode==='us'?'They leave a short note under a saucer. “'+letters[i][1]+'”':'The last person off the ground is a woman with a pot of hot fat. She carries it on both hands. Someone on the bank holds the rail down to let her through.'
    if(mode==='sale')c.give('coin',17)
    else {p.pay=2;c.give('fenLatch')}
    c.log('At '+name(i)+' the bailiff knocks three times with his fist and three times with a block of wood. '+line+(mode==='sale'?' Seventeen coins on the nail. The cutters break the place up for stakes.':' The receipts are yours.'))
  }
  if(b.lots.every(p=>p.owner==='us')) {
    c.mark('street','Held every door in the low street')
    c.log('Bite comes to you for a place collecting your landing penny. He doesn’t need the pole. He has his own. At the Lashings you can take an advance on all three rents.')
  }
}
function door(c,add) {
  const f=c.f,b=f.banks,i=b.i,p=b.lots[i]
  const doIt=(k,title,hint,fn,disabled='',cost={},hours=1)=>add(k,title,{group:name(i),hint,disabled,cost,hours},fn)
  doIt('street','Return to the other doors','',()=>{b.i=-1;c.log('The nail in the jamb catches the back of your sleeve.')},'',{},0)
  if(p.owner==='us') {
    if(p.pay) {
      doIt('takepay','Draw the rents','Take '+p.pay+' coins. Good pump strokes or charter parcels replenish up to eight.',()=>{
        c.give('coin',p.pay)
        c.log('Bite drops '+p.pay+' wet coins on the table. You can hear two more sliding into each other as he walks away.')
        p.pay=0
      })
      if(p.pay>=2)doIt('goods','Collect in kind',['Three fish.','Four reed tow.','Two salt and an oil.'][i]+' Costs two receipts.',()=>{
        p.pay-=2
        if(i===0)c.give('fish',3)
        if(i===1)c.give('fenTow',4)
        if(i===2){c.give('salt',2);c.give('oil')}
        c.log('The new tenants have taken apart a little of the place in order to meet the rent. The parcel comes down to the steps in the hands of a boy very like the one who used to live here.')
      })
    }
    return
  }
  if(p.owner)return
  if(!b.changed) {
    if(b.kind==='field')doIt('shield','Shift the boundary stick','One use. Ignore the next harmful stroke here.',()=>{
      p.watch=b.changed=true
      c.log('You pull the stick while the birds are lifting. In the churned water nobody sees the ring of mud where it stood.')
    })
    if(['mill','chart'].includes(b.kind)&&p.bad)doIt('datum','Challenge the indicated level','Strike out one charge here. One use.',()=>{
      p.bad--;b.changed=true
      c.log('You lay a finger on the place where the old level crosses the bole. The clerk makes a very small correction. One entry gone.')
    })
    if(b.kind==='cell'&&p.bad) b.lots.forEach((x,j)=>{
      if(i!==j&&!x.owner&&x.bad<2)doIt('carry'+j,'Charge it to '+short(j),'Transfer one entry. One use.',()=>{
        p.bad--;x.bad++;b.changed=true
        c.log('You carry a figure on to the next line. You have always liked the way a fresh digit sits on the page. The first person to notice will be '+plots[j][2]+'.')
      })
    })
    if(b.kind==='court'&&i===1)doIt('sister','Name the real tenant','Tern gives you two entries against her sister. Ten coins.',()=>{
      p.bad=2;b.changed=true;c.give('coin',10)
      c.log('“As you stood with us at the wedding. As you touched the cloth.” She keeps saying it all the time she is counting out the coins. “You won’t tell him.”')
    })
  }
  if(c.has('fenRent')&&p.bad<2)doIt('reedrent','Call in a strip of reed','Put one entry here, regardless of water.',()=>{
    p.bad++
    c.log('You break the strip where a pair of teeth has left a deep bite. One more charge for '+name(i)+'.')
  },'',{fenRent:1})
  const wait=p.bad<(extort(c)?1:2)?'Needs '+(extort(c)?'one harmful stroke.':'two harmful strokes.'):''
  doIt('claim','Take the door in your own name','Keep the rents. The family loses its ground permanently.',()=>takeDoor(c,'us'),wait)
  doIt('cutters','Sell the address for stakes','Seventeen coins. This door cannot be recovered.',()=>takeDoor(c,'sale'),wait)
  if(p.bad)doIt('remove','Cut them out of the book','End the charges here for good. Take a call on another household.',()=>takeDoor(c,'house'),'',{coin:3})
  if(!b.pass&&c.job==='salt')doIt('hidegoods','Carry in the night load','Six coins. A false entry in this account. One load only.',()=>{
    p.bad=Math.min(2,p.bad+1);b.pass=true;c.give('coin',6)
    c.log('The front room is under water. You move a chest of salt through it and leave a mark on the door to explain the wet paving. Six coins.')
  })
}
export function banks(c,add) {
  const f=c.f,b=f.banks
  if(f.tribute==='steps'&&(c.at==='fenLane'||c.at==='quay')){
    const out=c.at==='fenLane'
    add('skiff','Take the Low Street skiff to '+(out?'Orr Ferry':'Low Street'),{hours:2,hint:'Free passage under the water charter.'},()=>{
      c.move(out?'quay':'fenLane')
      c.log(out?'Bite counts the passengers twice. An old habit. He sticks the oar into the bank and the stair goes sliding away.':'At the landing a boy catches the painter with one bare foot. A fine green onion is growing in his other boot.')
    })
  }
  if(c.at==='fenRafts'&&b&&c.done('fen:street')&&!b.demand)add('demand','Sell a year of landing pennies',{group:'Low street',hint:'Forty coins against all future private rents. No more receipts on any door.'},()=>{
    b.demand=true
    b.lots.forEach(p=>{p.owner='lease';p.pay=0})
    c.give('coin',40)
    c.mark('rack','Sold the low street in advance')
    c.log('The buyer counts forty, then asks for a light. She holds the three bits of paper together in the flame until the ends stick. You have just given her a single lease. There is a clause for renewal written inside the fold.')
  })
  if(c.at!=='fenLane')return
  if(!b) {
    if(!f.tribute)add('rates','Put a hand to the bank book',{hint:'Opt in to water charges. Pump strokes can put three houses up for seizure. No house taken automatically. Seal a charter to freeze the list.'},()=>first(c))
    return
  }
  if(b.i>=0){door(c,add);return}
  b.lots.forEach((p,i)=>add('door'+i,name(i),{group:'Low street',hours:0,hint:summary(f,i)},()=>{
    b.i=i
    c.log(doorstep(f,i))
  }))
}
