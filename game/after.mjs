// The Ninth Bowl. Enter afterGate via after:cross at still.
// after:line, after:raised, after:commons, after:warden, after:house, after:crew, after:runner.
// afterSeed, afterMinute, afterLung survive customs. The household clock advances
// only on marked shifts. Travel, reading, and crossing banks leave it alone.

import {stockroom,contraband,year,workshop,block,blockActions,rowText,finalOrder,introductionsAtHome} from './after/row.mjs'
import {tailoring} from './marrow/kit.mjs'
import {openCase,sol,solLead,solText} from './after/sol.mjs'
import {moreTests} from './after/tests.mjs'
import {invite,itinerary,sunset,accompany,applicant} from './after/visitors.mjs'
import {docks,portInit,register,basin,basinText,ferry} from './after/whale.mjs'
import {chartTests} from './after/charts.mjs'

const places = {
  ...docks,
  afterRow:{name:'Tarry Row',links:['afterHouse','afterHall'],desc:'The street rises so steeply that the woman in the top house looks down the chimney of the bottom house to see if her sister is up yet. Against the candle shop wall two people are sheltering from the rain under an open ledger.'},
  afterGate:{name:'Eastern Register',links:[],desc:'A staircase leads up out of the river. Dry things are handed to you as you climb it. A towel, a biscuit, the news that you are dead. Above the landing stretches a red brick city called Aul.'},
  afterHall:{name:'Office of Small Mercies',links:['afterGate'],desc:'The queue coils around a model of the world on a scale of an inch to the inch. The section in this building is a model of the queue. A clerk beckons from inside it.'},
  afterHouse:{name:'Eight Ladles Lane',links:['afterGate','afterHall'],desc:'A house of green brick in the lee of the old walls. Even the smallest bedsit has a pear tree and a cupboard full of bowls. The landlord, a terrier, has fallen asleep on the rent book.'},
  afterMarket:{name:'Cough Market',links:['afterHouse','afterGate'],desc:'Cough once for something not on display. Cough twice and the people behind you will be served first. The market constable sells cough drops.'},
  afterCourt:{name:'Court of Open Wills',links:['afterHall','afterMarket'],desc:'A row of patient men is being shaved in order of seniority. In Aul the length of your beard is conclusive evidence of the time you have waited for judgment.'},
  afterClay:{name:'The Nine Kilns of Ul',links:['afterCourt'],desc:'The potters of Ul brought their whole city when it died, including the wind. It blows so hot that when you shut your eyes you can see the little rivers of blood in your lids.'},
  afterReed:{name:'The Raft Republic',links:['afterCourt','afterClay'],desc:'The capital of Usk afloat on bundles of sedge. Every morning by popular vote the city turns another degree. The citizens sleep with a waterproof map under each pillow.'},
  afterBridge:{name:'The Bridge of Kitchens',links:['afterCourt','afterReed'],desc:'The stone piers of Brackenford’s first bridge crowd the dark. Dangling under each arch, a kitchen. Anyone crossing in the rain can stop for soup by opening a trapdoor.'}
}
const goods=[
  ['afterSeed',2,1,'An extinct fruit. Grow it in Hartwood.'],
  ['afterMinute',3,2,'Recover eight coin at Cloth Market.'],
  ['afterLung',5,3,'Revive after a defeat at full health, or help Malt breathe.'],...contraband
]
const quarter=['Sowing','Swelling','Gathering','Scalding']
const shifts=f=>quarter[f.turn%4]+' · Year '+(1+Math.floor(f.turn/4))
const workers=['Copyist','Clerk','Advocate','Assessor']
const rank=f=>Number(f.right>=2)+Number(f.right>=5)+Number(f.right>=10)
const seats=f=>1+Number(f.deed)+Number(f.loft)
const hires=[
  ['Merel','The laundress holds up a wet sheet. On it the outline of a woman going down a flight of stairs. “Some people walk out of the world so quick their dirt can’t keep up.”',
    'She wants to see a dress that still belongs to somebody alive.','cloth','The dress is two yards of cloth and a bit of chalk to mark the seams. Merel thinks about it all night. By morning the chalk woman has climbed down another step.','Conceal one point of cargo.'],
  ['Uncle Kite','His beard and moustache go out behind him like two pairs of reins. He is the last man in Aul to remember the taste of real fish. People pay to hear him describe it.',
    'He wants a fish from this side of the grave.','fish','Kite is quiet for a long time. “No. That isn’t how I told it.” Then he calls in his regulars and starts all over again.','Gain two stew every New Year.'],
  ['Ossa','Her enormous collar is made of dried reeds covered in very small writing. “Deputy archivist of Usk. Would you like to see my references?” She turns round.',
    'She has a copy of the first census to finish.','ink','Ossa starts with her own name, leaves a space for corrections, and writes yours. The collar is soon too stiff to take off.','Earn an extra bowl on every correct ruling.']
]
const crops=[
  ['Blue peas',2,4,'stew','Blue peas wriggle out of their jackets and into your pot.'],
  ['Cup gourds',3,6,'bowls','Cut each gourd across the waist. The potters buy the bottoms and the barbers take the tops.'],
  ['Glass pears',5,2,'fruit','The fruit is so clear you can already see the little trees inside. Each pear can hide goods at customs.']
]
const init=()=>({
  ...block(),...openCase(),...portInit(),trips:0,turn:0,bowls:5,stew:2,fruit:0,bed:-1,ripe:0,second:-1,secondRipe:0,
  family:[],friends:[],meals:0,deed:false,loft:false,hearth:false,
  petition:null,right:0,errors:0,public:0,rule:'',bribes:0,outings:{},walker:null,missed:{},previous:{},
  cargo:[],heat:0,cover:0,runs:0,
  case:false,sites:[],tree:[-1,-1,-1],page:0,puts:0,seal:false,
  verdict:'',body:false,voice:false,lung:false,raised:false,days:0,
  kiln:[],raft:[0,0,0],bridge:[],gift:'',purse:0
})
const helper=(f,i)=>f.family.includes(i)&&f.friends.includes(i)
const names=(xs,separator=', ')=>xs.map(i=>hires[i][0]).join(separator)
function shift(c) {
  const f=c.f
  f.turn++
  if(f.turn%4===0) {
    year(c)
    const due=f.deed?0:1
    const cost=Math.min(f.bowls,due)
    f.bowls-=cost
    if(helper(f,1)) f.stew+=2
    if(f.rule==='soup') f.stew++
    if(c.done('after:commons')) {
      f.days++
      f.bowls+=2
      c.log('Two bowls and one day pass from the visiting fund. Meet a visitor on the west bank at Stillwater.')
    }
    if(f.heat) f.heat--
    c.log('New Year in Aul. '+(due?(cost?'The terrier takes one bowl for rent.':'The terrier sniffs the empty cupboard and waives your rent.'):'Your own green door, bought and paid for.')+(helper(f,1)?' Kite fills two pots.':'')+(f.rule==='soup'?' The city delivers stew.':''))
  }
  if(f.bed>=0 && f.ripe===f.turn || f.second>=0 && f.secondRipe===f.turn) c.log('Ready for harvest at Eight Ladles Lane.')
}
// Private currency stays on the east bank. Visible cost, charged before
// resolution so a year-end rent deduction can never invalidate an order.
function desk(c,add,group) {
  return (key,label,opts,effect)=>{
    const {price=0,season=false,hint='',...other}=opts
    const f=c.f
    add(key,label,{
      group,hours:season?2:0,...other,
      hint:[price?price+' bowls':'',season?'One season':'',hint].filter(Boolean).join(' · '),
      disabled:other.disabled || (f.bowls<price?'Need '+(price-f.bowls)+' more bowls':'')
    },()=>{
      f.bowls-=price
      effect()
      if(season) shift(c)
    })
  }
}

// The last ruling follows the applicant. A recalled visitor jumps the queue
// without rerolling the file already on the desk. Scalding applies to both.
const cases=[
  ['Mum Bream','Seventeen surviving children and none of them can agree on her Christian name. “We have narrowed it down to the second half of the alphabet.”'],
  ['Little Toft','“I was a dwarf in the palace of the giant of Ul.” Toft has to stoop to get his nose in the door.'],
  ['Sisley of the Rubble','A stonemason buried with her tools. Every night at three she goes home to put up a bit more wall around her widower.'],
  ['Duke Milk','A fox elected duke by the birds of Houndfell. He has since come to an accommodation with the hens.'],
  ['Renn Unhorsed','A cavalry officer in two carpet slippers. He would like to go back briefly to explain the slippers.'],
  ['The brothers Moth','There were three of them in the avalanche. Two got out. The one at your desk is wearing all three scarves.'],
  ['Edra the Clock','“I was a bell ringer in life. I can still tell the time by the ache in my shoulder. Here, give me your hand.”'],
  ['Jory','A young sailor with a blue anchor tattoo. You can tell how badly the boat is rolling by the way the anchor swings.'],
  ['Queen Wood','She took a small stand of birches as her subjects when the capital fell. She has been here before on behalf of a stump.'],
  ['Cousin Mouse','She was small enough to be buried by accident in her husband’s pocket. “I wish,” she says, “to make a complaint.”'],
  ['Tackle','He was sold a set of false teeth in Ul which, on examination, proved to be his own.'],
  ['The Abbess of Silt','She spent forty years learning to be quiet. She lays a little river stone on the desk and lets it do the talking.']
]
const rulings=['City lodging','Send to kin','Grant a visit']
const history=[
  'The lodging clerk has signed as a witness. The writ is in order.',
  'The family sent the toll in advance, wrapped in the last ruling.',
  'Someone they met on the west bank has signed as an extra sponsor.',
  'A copy of the last payment lies face up on the desk. The chief is standing behind you.'
]
function deal(c) {
  const f=c.f
  if(f.deferred){
    f.petition=f.deferred
    delete f.deferred
    return
  }
  const p=f.petition={who:c.rand(cases.length),kin:c.rand(4),writ:!!c.rand(2),fee:c.rand(3)}
  switch(f.previous[p.who]){
    case 0:p.writ=true;break
    case 1:p.fee=Math.max(1,p.fee);break
    case 2:p.kin++;break
  }
}
function decide(f) {
  const p=f.petition
  if(f.turn%4!==3 && p.writ && (p.fee || f.rule==='pass')) return 2
  return p.kin>=2 ? 1 : 0
}
function law(f) {
  const p=f.petition
  if(!p) return 'Take a number to begin a paid shift. Two sound rulings earn a promotion.'
  const [name,line]=cases[p.who]
  const past=p.recalled?'The old writ is still good. The toll was for one crossing only.':history[f.previous[p.who]]
  return name+' — '+(applicant(f,name)||line)+(past?'\n'+past:'')+'\n\nLiving sponsors '+p.kin+' · '+(p.writ?'Signed writ':'No writ')+' · Toll paid '+p.fee+'.\n\n'+
    (f.turn%4===3 ? 'Scalding. No visits this season.' : 'First grant a visit with a signed writ'+(f.rule==='pass'?'.':' and at least one toll.'))+
    ' Otherwise send to kin with two or more sponsors, house the rest.'
}
function hall(c,add) {
  const f=c.f,p=f.petition
  const file=desk(c,add,'The queue')
  if(!f.deferred&&!p?.recalled)for(const name of Object.keys(f.missed)){
    const who=cases.findIndex(row=>row[0]===name)
    if(who<0||p?.who===who)continue
    file('recall'+who,'Reopen the file · '+name,{price:1,hint:'Keep the current file for later. Bring back the signed writ. The toll and season still apply.'},()=>{
      if(p)f.deferred=p
      f.petition={who,writ:true,fee:0,kin:1,recalled:true}
      c.log('You slide a bowl under the short leg of the filing cabinet. A drawer opens by itself. There it is, the little green bird, its tail still wet from the crossing.')
    })
  }
  if(!p) file('deal','Take a number',{},()=>{
    deal(c)
    c.log('You prick the next chit off a brass spike. The applicant takes a seat.')
  })
  else {
    const wage=3+rank(f)+Number(helper(f,2))
    rulings.forEach((label,i)=>file('stamp'+i,label,{season:true,hint:'Correct ruling pays '+wage+' bowls. Mistakes pay one.'},()=>{
      const actual=decide(f)
      // Even an overturned decision leaves a record of the chief’s ruling.
      f.previous[p.who]=actual
      if(actual===i) {
        const before=rank(f)
        f.right++
        f.public++
        f.bowls+=wage
        c.log(['The city sends a boy with a blanket and a tiny brass door key.','A family party with handcarts cheers in the hall.','The writ turns into a little green bird and flies ahead to warn the living.'][i]+' Earned '+wage+' bowls.')
        c.xp('lore',2)
        if(actual===2)invite(c,cases[p.who][0])
        if(rank(f)>before) c.log('The chief finds you a longer desk. Your new title is '+workers[rank(f)]+'.')
      } else {
        f.errors++
        f.bowls++
        c.log('The appeal is immediate. “'+rulings[actual]+',” says the chief, pointing to '+(actual===2?'the writ.':actual===1?'the sponsors.':'the shortage of sponsors.')+' You keep one bowl for attendance.')
      }
      deal(c)
    }))
    if(!p.writ || (!p.fee&&f.rule!=='pass')) file('underwrite','Stand surety for the visit',{price:1,hint:'Sign and pay toll. Gain one vote. Winter rules still apply.'},()=>{
      p.writ=true;p.fee=1;f.public++
      c.log('The applicant touches the wet ink with one fingertip, then the tip of their tongue.')
    })
    file('bribe','Take a backhander',{season:true,hint:'Earn 6 bowls. Lose two votes, raise suspicion by two. The chief will watch this applicant’s next hearing.',disabled:p.recalled?'Reopened files are audited.':f.previous[p.who]===3?'The chief is watching this hearing.':''},()=>{
      f.previous[p.who]=3
      f.public=Math.max(0,f.public-2)
      f.bowls+=6; f.bribes++; f.heat=Math.min(6,f.heat+2)
      c.log('A little parcel passes beneath the desk. When you stand up you see your own hand in the model, still taking it.')
      c.xp('guile',2)
      deal(c)
    })
  }
  const politics=desk(c,add,'Council election')
  if(!f.rule) for(const [key,label,hint,line] of [
    ['pass','Abolish the toll','Applicants need only a writ for visits.','You chase the toll collectors all the way down to the water. They make very good swimmers.'],
    ['soup','Open the public kitchens','One free stew every New Year.','A row of iron spoons bangs on the railings around city hall. It takes you a minute to recognise the tune.'],
    ['custom','Dismiss the inspectors','Two less suspicion at customs.','Two out of three inspectors go back to their old trade, which is manufacturing false bottoms for trunks.']
  ]) politics(key,label,{season:true,hint,disabled:f.right<3 || f.public<6?'Need 3 correct rulings and 6 votes':''},()=>{
    f.rule=key
    c.log('They count the soup spoons twice. You’re warden. '+line)
    c.mark('warden','Won a council seat in Aul')
    c.xp('heart',3)
  })
}
function bedText(f,key,due) {
  if(f[key]<0) return 'empty'
  return crops[f[key]][0]+' · '+(f[due]<=f.turn?'ripe':(f[due]-f.turn)+' seasons left')
}
function garden(c,add,key,due,label) {
  const f=c.f
  const tend=desk(c,add,label)
  if(f[key]<0) crops.forEach(([name,delay,n,thing],i)=>tend(key+i,'Sow '+name.toLowerCase()+(key==='second'?' upstairs':''),{season:true,hint:n+' '+thing+' in '+delay+' seasons.'},()=>{
    f[key]=i
    f[due]=f.turn+delay
    c.log('You lay the seed under the soil on its back. A hand span between each, like the toes of a giant.')
    c.xp('wild')
  }))
  else {
    const [name,,n,thing,line]=crops[f[key]]
    if(f.turn>=f[due]) tend(key+'pick','Harvest '+name.toLowerCase()+(key==='second'?' upstairs':''),{hint:'Gain '+n+' '+thing+'.'},()=>{
      f[thing]+=n
      f[key]=-1
      c.log(line)
      c.xp('wild')
    })
    else tend(key+'water','Water '+name.toLowerCase()+(key==='second'?' upstairs':''),{season:true,hint:'Hasten growth one extra season.'},()=>{
      f[due]--
      c.log('The pear tree leans over to see what you are doing.')
    })
  }
}
function house(c,add) {
  const f=c.f
  const fix=desk(c,add,'Eight Ladles Lane')
  if(!f.deed) fix('deed','Buy out the terrier',{season:true,price:8,hint:'No rent. Space for a second guest.'},()=>{
    f.deed=true
    c.mark('house','Bought a house among the dead')
    c.log('You press a paw into the sealing wax and blow it cool. For the first time since the dog died somebody calls him a good boy.')
  })
  else if(!f.loft) fix('loft','Add an attic and roof garden',{price:7,season:true,hint:'Space for three guests and a second crop.'},()=>{
    f.loft=true
    c.log('You bring over a carpenter from Ul. He makes a good stout new roof with a trapdoor full of stars.')
    c.xp('craft',2)
  })
  if(!f.hearth) fix('hearth','Build a public oven',{season:true,price:5,hint:'Each shared supper earns three bowls.'},()=>{
    f.hearth=true
    c.log('Every window on the lane goes up. The row of faces might be an inspection committee but for all the noses twitching.')
  })
  fix('scrub','Wash up for the street',{season:true,hint:'Two bowls, one stew. Always available.'},()=>{
    f.bowls+=2; f.stew++
    c.log(c.pick(['You go through three scouring pads and a little of your thumb.','An old soldier shows you where the gravy goes to hide.','At the bottom of a soup bowl somebody has painted a drowning man. You let him dry on the sill.']))
  })
  if(f.family.length) fix('feast','Lay the table for everyone',{season:true,hint:'Spend one stew per guest. Earn a vote per guest'+(f.hearth?' and three bowls.':'.'),disabled:f.stew<f.family.length?'Grow peas or wash up for stew':''},()=>{
    f.stew-=f.family.length
    f.public+=f.family.length
    if(f.hearth) f.bowls+=3
    const stories=[
      'Merel shows you how to fold a sheet all alone. You take two corners in your mouth, two in your hands and think like a gull.',
      'Kite speaks with affection of a pike that bit him on three occasions and never once when he was wearing his good trousers.',
      'Ossa puts the children of the lane in alphabetical order. When she turns round they have sorted themselves by height.'
    ]
    c.log(stories[f.family[f.meals%f.family.length]])
    if(f.family.length===3) {
      c.mark('crew','Set four places at Eight Ladles Lane')
      if(!f.gift) {
        f.gift='cloth'
        c.log('The three put a present on your pillow. A little tablecloth with a heavy hem, just the thing for hiding a breath at customs. Permanent concealment +1.')
      }
    }
    f.meals++
    c.xp('heart')
  })
  introductionsAtHome(c,add,desk)
  const visit=desk(c,add,'Household')
  hires.forEach(([name,story,need,item,thanks,perk],i)=>{
    if(!f.family.includes(i)) visit('invite'+i,'Invite '+name+' to live here',{season:true,hint:need+' '+perk,disabled:f.family.length>=seats(f)?'Make room or add a bedroom':''},()=>{
      f.family.push(i)
      c.log(story+' '+(f.friends.includes(i)?'An old friend knows where everything goes.':need))
    })
    else {
      if(!f.friends.includes(i)) visit('friend'+i,'Bring '+c.item(item).name+' to '+name,{cost:{[item]:1},season:true,hint:perk},()=>{
        f.friends.push(i)
        f.public+=2
        c.log(thanks+' '+perk)
        c.xp('heart',2)
      })
      if(f.family.length===seats(f) && !f.loft) visit('bye'+i,'Find '+name+' a flat',{hint:'Free a bed. You can invite them back later.'},()=>{
        f.family=f.family.filter(j=>j!==i)
        c.log(name+' borrows two bowls and promises to return them both.')
      })
    }
  })
  garden(c,add,'bed','ripe','Back garden')
  if(f.loft) garden(c,add,'second','secondRipe','Roof garden')
}
const limit=c=>6+Math.min(4,c.trait('haul'))+Number(c.f.outings.Jory==='aboard')
const bulk=f=>f.cargo.reduce((n,i)=>n+goods[i][2],0)
const hide=c=>c.f.cover+Number(helper(c.f,0))+Number(!!c.f.gift)+Number(c.f.outings['The Abbess of Silt']==='silence')+(c.f.rule==='custom'?2:0)+Math.min(4,c.trait('stealth')+Math.floor(c.rank('guile')/4))+(c.done('after:pouch')?2:0)
const risk=c=>c.f.cargo.length?Math.max(0,Math.min(6,bulk(c.f)+c.f.heat-hide(c))):0
const load=(c,f)=>f.cargo.map(i=>c.item(goods[i][0]).name).join(', ') || 'empty'
function market(c,add) {
  const f=c.f
  const buy=desk(c,add,'Under the counter')
  goods.forEach(([item,price,size,hint],i)=>buy('buy'+i,'Pack '+c.item(item).name,{price,hint:'Bulk '+size+'. '+hint,disabled:bulk(f)+size>limit(c)?'Satchel holds '+limit(c)+' bulk':''},()=>{
    f.cargo.push(i)
    c.log(['A little black seed slides up the palm of your hand.','Sixty tiny clicks. They start up again every time you look away.','The bellows sleep with their handles tucked under them.','The candle is still warm.','The gold comes wrapped in the page of a cheap prayer book.','A length of lace as soft as the hem of an old shirt.'][i])
  }))
  if(f.cargo.length) buy('refund','Unpack the last item',{hint:'Full refund.'},()=>{
    f.bowls+=goods[f.cargo.pop()][1]
    c.log('The parcel goes straight back under the counter.')
  })
  if(f.heat) buy('lieLow','Work for the constable',{season:true,hint:'Lose three suspicion.'},()=>{
    f.heat=Math.max(0,f.heat-3)
    c.log('You hand out lozenges until closing time. The constable has stopped asking where you live.')
  })
  if(c.state.bag.deepShell) buy('diver','Sell a fossil to a sea ghost',{cost:{deepShell:1},hint:'Earn 8 bowls.'},()=>{
    f.bowls+=8
    c.log('The ghost sits down on the cobbles and puts the shell to her ear. “I can hear my house.”')
  })
  buy('barter','Change coin into bowls',{cost:{coin:2},hint:'Gain three bowls.'},()=>{
    f.bowls+=3
    c.log('The changer bites down on a coin and adds it to the scales on her tail.')
  })
}
function customs(c,add) {
  const f=c.f
  const go=desk(c,add,'Eastern Register')
  if(f.cargo.length) {
    if(f.fruit) go('fruit','Hollow out a glass pear',{hint:'Spend one fruit to hide three bulk this trip.'},()=>{
      f.fruit--; f.cover+=3
      c.log('The skin of the pear takes the outline of whatever you put into it. The inspector will see only fruit.')
    })
    go('wrap','Wrap in mourning green',{cost:{cloth:1},hint:'Hide two bulk this trip.'},()=>{
      f.cover+=2
      c.log('You tie the parcel with an extravagant bow.')
    })
    if(f.right>=2 && f.cover<6) go('seal','Stamp a diplomatic bag',{price:3,hint:'Hide three bulk this trip. Requires clerk rank.'},()=>{
      f.cover+=3
      c.log('The wax takes the shape of a sleeping lion. You are instructed not to wake it.')
    })
  }
  go('leave','Walk back into life',{hours:1,hint:f.cargo.length?'Confiscation chance '+risk(c)+'/6. Only the satchel is at risk.':'Free passage.'},()=>{
    if(f.cargo.length) {
      if(c.rand(6)<risk(c)) {
        c.log('The inspector unscrews an eye, rolls it down your sleeve and gives a low whistle. Confiscated: '+load(c,f)+'. Suspicion falls to zero.')
        f.heat=0
      } else {
        c.log('You breathe again on the west bank. Delivered: '+load(c,f)+'. Suspicion rises by one.')
        for(const i of f.cargo) c.give(goods[i][0])
        f.heat=Math.min(6,f.heat+1)
        f.runs++
        c.xp('guile',2)
        c.mark('runner','Brought goods through the customs of death')
      }
    }
    f.cover=0
    f.cargo=[]
    c.log('There is an instant of such extraordinary noise and colour that you think you must have walked into the middle of a wedding. It is a bee working over a thistle.')
    c.move('still')
  })
}
function living(c,add) {
  const f=c.f
  if(c.at==='still') {
    add('cross',f.trips?'Report for another term of death':'Register a part-time death',{hint:'Start a second life in Aul. Return freely through the Eastern Register.'},()=>{
      c.log(f.trips?'The clerk finds your nail on the wall of coats. You hang up your pulse.':'“Duration?” says the clerk. You hesitate. “Put occasional,” says the woman in front of you. “My husband’s been doing it for years.”\n\nShe hands you five bowls, the local currency, and a key to Eight Ladles Lane. Only work marked as a season advances the year here. The terrier takes one bowl each New Year.')
      f.trips++
      c.move('afterGate')
    })
    if(f.verdict==='return' && !f.raised) restore(c,add)
  }
  if(c.at==='woods' && c.has('afterSeed')) add('grow','Plant an extinct tree',{cost:{afterSeed:1},hint:'Gain 5 wood and 3 herbs.'},()=>{
    c.give('wood',5);c.give('herb',3)
    c.log('A rustle behind you. A great tree dies standing, comes down in sections and leaves a little pile of medicinal leaves. Before you in the earth, a tender green shoot.')
    c.xp('wild',2)
  })
  if(c.at==='market' && c.has('afterMinute')) add('work','Open a minute of dead time',{hours:0,cost:{afterMinute:1},hint:'Earn 8 coin.'},()=>{
    c.give('coin',8)
    c.log('When Nan finishes her sneeze you have swept both sides of the market, cleaned the windows of the cloth hall and collected your pay.')
  })
}
// Three legal generations. The right to a returning life is carried by
// obligations, not names. Each district preserves a different edge of the tree.
const records=[
  {
    city:'Ul',title:'Kiln register',names:['Dill','Tep','Cera'],
    text:'Ul, before the river. Mother Namar made nine bowls for Death and was promised a complete new life for the last of her house. Her family mark is a stoat. In Ul the child belongs to the maker who fired their first bowl. Read the mark UNDER the foot. The rim names the household that fed them.',
    rows:['Dill · stoat rim, heron foot. Descendants carried the Red Sail.','Tep · pike rim, stoat foot. Descendants carried the Crooked Mast.','Cera · heron rim, pike foot. Descendants carried the Red Sail.'],
    correct:1
  },
  {
    city:'Usk',title:'Passenger return',names:['Toll','Rill','Pale Jon'],
    text:'Usk, the year the river took the kilns. When two families lashed boats together they exchanged their firstborn as surety. For inheritance the child goes with the ship where they learned to swim, never the ship of birth.',
    rows:['Toll · born under the Crooked Mast, swam off the Red Sail. House sign, a comb.','Rill · born under the Red Sail, swam off the Red Sail. House sign, a sparrow.','Pale Jon · born under the Red Sail, swam off the Crooked Mast. House sign, a comb.'],
    correct:2
  },
  {
    city:'Brackenford',title:'Kitchen compact',names:['Lantern','Parry','Egg'],
    text:'The first bridge. Each kitchen under an arch adopted one child of the raft people. Kitchen heirs answer to two signs, the natal house above the door and the colour of their apprenticeship cord. Malt, last of the kitchen children, was found wearing green.',
    rows:['Lantern · comb over the door, green cord. Malt fed here, a cook’s daughter.','Parry · sparrow over the door, green cord. Malt born here, a raftman’s daughter.','Egg · comb over the door, yellow cord. Malt lodged here, a paying guest.'],
    correct:0
  }
]
const route=f=>['Namar',...f.tree.map((x,i)=>records[i].names[x]||'?'),'Malt'].join(' → ')
const ready=f=>f.sites.length===3
function research(c,i,line) {
  const f=c.f
  f.sites.push(i)
  f.page=i
  f.public++
  c.xp('lore',2)
  c.log(line+' The '+records[i].title.toLowerCase()+' is now open at the Court of Open Wills.')
}
const stamps=['stoat','pike','heron']
const pots=['red clay','salt glaze','white wash']
const boats=['Flea','Sow','Ox']
const platters=['onion','mustard','mint','cream']
const spell=(items,sequence)=>sequence.map(i=>items[i]).join(' → ')||'nothing yet'
function riddle(f,i) {
  if(!f.case) return 'A notice invites claimants and their advocates to apply at the Court of Open Wills.'
  if(f.sites.includes(i)) return records[i].text+'\n\n'+records[i].rows.join('\n')
  if(i===0) return 'The census pots crumble at a touch. Tep will show you how to make a clean impression. “Red clay must go on immediately after the white wash. Never put salt glaze next to red clay.”\n\nYour layers · '+spell(pots,f.kiln)+'.'
  if(i===1) return 'The registry is moored below three locks. Bring all three boats level at the middle mark (1). Each wheel raises its boat and the next in line, wrapping from 2 to 0. Ox wraps round to Flea.\n\n'+boats.map((x,j)=>x+' '+f.raft[j]).join(' · ')
  return 'The archive is written on the back of the daily menu. You must prove you work here. Serve the four courses once each. “Mint after the onion. Cream at the very end. Between the mustard and the mint, exactly one course.”\n\nServed · '+spell(platters,f.bridge)+'.'
}
function district(c,add,i) {
  const f=c.f
  if(!f.case) return
  const work=desk(c,add,records[i].title)
  if(f.sites.includes(i)) {
    const trades=[
      ['Cast a stack of rent bowls','wood','The thin white bowls come out of the kiln singing like wine glasses.'],
      ['Make a sail for the republic','cloth','A senator thrusts an oar in your hand. “Congratulations on your citizenship. Pull.”'],
      ['Cater a wake','bread','Nobody comes for the food. But they do come, and they do eat.']
    ]
    const [label,item,line]=trades[i]
    work('trade'+i,label,{season:true,cost:{[item]:1},hint:'Earn four bowls and two stew.'},()=>{
      f.bowls+=4; f.stew+=2
      c.xp(['craft','wild','heart'][i])
      c.log(line)
    })
    return
  }
  if(i===1) boats.forEach((name,j)=>work('lock'+j,'Turn the '+name+' wheel',{hint:'Raise '+name+' and '+boats[(j+1)%3]+'.'},()=>{
    for(const k of [j,(j+1)%3]) f.raft[k]=(f.raft[k]+1)%3
    if(f.raft.every(n=>n===1)) research(c,1,'All three decks strike level. You walk from one to the next without wetting a foot. In the third hold a child in a cork jacket shows you where they keep the swim tests.')
    else c.log('Water spills over the gate in a sheet. The frontier of the republic moves another few inches.')
  }))
  else {
    const seq=i===0?f.kiln:f.bridge, list=i===0?pots:platters
    list.forEach((name,j)=>{
      if(!seq.includes(j)) work('pick'+j,(i===0?'Add ':'Serve ')+name,{},()=>{
        seq.push(j)
        if(seq.length<list.length) c.log(i===0?'Tep takes a turn at the wheel.':'The soup boy carries your dish upstairs under a silver lid.')
        else if(i===0 && seq.join('')==='120') research(c,0,'A perfect print. Tep runs a thumb over the little stoat and asks you, very quietly, how long it has been since anyone in the world used that mark.')
        else if(i===2 && seq.join('')==='1023') research(c,2,'The mistress of kitchens gives you her apron, her ladle and the rest of her shift. On the menu a grease spot shines through the line that calls Malt an orphan.')
        else {
          c.log(i===0?'The glaze spits. You are handed a fresh lump of clay.':'The serving hatch snaps shut on your sleeve. “Start again.”')
          seq.length=0
        }
      })
    })
  }
  work('clear','Start over',{},()=>{
    f.raft=i===1?[0,0,0]:f.raft
    if(i===0) f.kiln=[]
    if(i===2) f.bridge=[]
    c.log('A fresh start. You have all the time in the world.')
  })
  work('hire','Hire a local reader',{price:5,season:true,hint:'Receive a copy of the record.'},()=>{
    research(c,i,'A local pensioner threads a needle and sews the full record into your cuff in tiny yellow stitches.')
  })
}
function lawsuit(f) {
  if(!f.case) return 'A woman in an apron has been waiting at the foot of the queue for four hundred years. Her beard is tucked into a wheelbarrow.'
  if(f.verdict==='commons' && !f.raised) return 'By vote of the kitchen families, every new arrival receives one day back among the living. Malt draws up the rota.'
  if(f.raised) return 'A new space in the queue. People are reluctant to stand in it.'
  if(f.verdict==='return') return 'Malt has leave to live. Prepare her body at Stillwater with wood and cloth, a familiar taste, and a spare breath from Cough Market.'
  if(f.seal) return 'The city admits it has been drawing interest on Malt’s unclaimed life to fund a day of visiting rights for every new arrival. The fund can keep paying out, or Malt can take her life in full.'
  const r=records[f.page]
  return 'Prove the line of succession · '+route(f)+'\n\nRecords recovered '+f.sites.length+'/3. Visit the Nine Kilns, Raft Republic and Bridge of Kitchens.'+
    (f.sites.length?'\n\n'+r.title+' — '+r.text+'\n\n'+r.rows.join('\n'):'')
}
function court(c,add) {
  const f=c.f
  const file=desk(c,add,'The ninth bowl')
  if(!f.case) {
    file('case','Take Malt’s case',{},()=>{
      f.case=true
      c.log('Her name is Malt. She was crossing the bridge with a pan of hot milk when it went. “My grandmother said Death owed our family a second life. When I got here somebody had already signed for it.”\n\nThe receipt is for nine bowls, paid in Ul before the Orr had a name. An official has stamped LINE EXTINCT across the back. Reconstruct three links, one in each city.')
    })
    return
  }
  if(!f.seal) {
    for(const i of f.sites) if(i!==f.page) file('page'+i,'Read '+records[i].title.toLowerCase(),{},()=>{
      f.page=i
      c.log('The law changes at every crossing. You turn to '+records[i].city+'.')
    })
    if(f.sites.length) {
      const i=f.page
      records[i].names.forEach((name,j)=>{
        if(f.tree[i]!==j) file('name'+j,'Enter '+name+' in the line',{},()=>{
          f.tree[i]=j
          c.log('In pencil · '+route(f)+'.')
        })
      })
    }
    if(ready(f)) file('prove','File the succession',{season:true,disabled:f.tree.includes(-1)?'Choose one heir on each page':''},()=>{
      const bad=records.findIndex((r,i)=>r.correct!==f.tree[i])
      if(bad<0) {
        f.seal=true
        c.log('The judge takes off her wig. Under it a small, very old woman is doing sums. “Four hundred years at one day a head,” says the woman. “Oh dear.”\n\nThey invented the extinction. The city has been lending Malt’s life out in little pieces to people who died with things left to say. The old woman signs her confession on your sleeve.')
        c.mark('line','Proved Malt’s descent from the potters of Ul')
        c.xp('lore',3)
      } else {
        f.page=bad
        f.puts++
        c.log('Objection at '+records[bad].city+'. '+['Find Namar’s mark beneath a bowl.','Follow the sail from the previous generation to a swimming lesson.','Match both the previous house sign and the apprentice cord.'][bad]+' You may amend the entry.')
      }
    })
    return
  }
  if(!f.verdict) {
    file('return','Claim the life for Malt',{hint:'End the visiting fund. Rebuild her on the west bank.'},()=>{
      f.verdict='return'
      c.log('“Selfish, I suppose,” says Malt. “But I do want it.” The old woman lines through four centuries of small print. You agree to meet on the west bank. Bring a spare breath through customs.')
    })
    file('commons','Ask Malt to endow the fund',{hint:'Malt stays in Aul. Gain a visiting pass and two bowls every New Year.'},()=>{
      f.verdict='commons'
      c.mark('commons','Put the visiting fund in the hands of the dead')
      c.log('Malt goes from window to window asking how many people have applied. She comes back with ink on her nose. “I’ll do it if they queue outside my kitchen. People might as well get something hot.”')
      c.xp('heart',3)
    })
    file('trust','Replace the principal with a public trust',{price:18,hint:'Keep the fund and restore Malt. Requires the wardenship.',disabled:!f.rule?'Win the council election at Small Mercies':''},()=>{
      f.verdict='return'
      c.mark('commons','Put the visiting fund in the hands of the dead')
      c.log('You put the matter to a vote with your hand on the purse. Outside, eighteen bowls are smashed one by one to make the chips for the new visiting fund. Malt listens to the last crack like the report of a starting pistol.')
    })
  }
}
function restore(c,add) {
  const f=c.f
  const make=desk(c,add,'A body for Malt')
  if(!f.body) {
    const frame=()=>{
      f.body=true
      c.log('You erect a little tent of linen on the mud. In the translucent light a woman takes shape on her knees. The first thing she acquires is a crooked finger, broken under a pan in her ninth year.')
    }
    make('frame','Make a scaffold for her bones',{cost:{wood:1,cloth:1},hours:2},frame)
    if(c.done('deep:divorce')) make('bones','Use the spare bones of Tern',{hours:1},frame)
  }
  if(!f.voice) make('taste','Give her the taste of bread',{cost:{bread:1}},()=>{
    f.voice=true
    c.log('Her first word will come out in the dialect of the baker. You hope he is a kind man.')
  })
  if(!f.lung) make('breath','Set the bellows under her ribs',{cost:{afterLung:1},hint:'Smuggle a spare breath from Cough Market.'},()=>{
    f.lung=true
    c.log('Two little valves click shut. The handles become a pair of collarbones.')
  })
  if(f.lung && f.body && f.voice) make('wake','Call Malt across the water',{hours:1},()=>{
    f.raised=true
    c.log('You call her name and for a moment you can see clear through her to a boat on the river. Then the boat goes dark. Malt doubles over on the mud, coughs out a little blue star and takes a long, hungry breath.\n\n“Still raining?” she asks. It was raining four hundred years ago. She borrows your towel and sets off to look for the bridge at Orr Ferry.')
    c.mark('raised','Called Malt back to life')
    c.xp('heart',3)
  })
}
function future(c,add) {
  const f=c.f
  if((c.done('after:commons')||c.done('after:window')) && c.at==='still' && f.days) add('visitor','Meet a day visitor',{hint:'Spend one visiting pass. Receive a small gift.'},()=>{
    f.days--
    const [line,item]=c.pick([
      ['A man has come to inform his widow where he left the scissors. You get the old scabbard.','cloth'],
      ['A soldier is walking home from a war the name of which is lost. He shares his rations.','bread'],
      ['An infant curls one small fist in your hair. In the other is the only intact example of an ancient coin.','coin'],
      ['An old woman gives you a jar of widow’s tears. Rather good for seasoning.','salt'],
      ['A tailor shows you a picture of his grandson. It is a very fast sketch in remarkably clear ink.','ink']
    ])
    c.log(line)
    c.give(item,2)
  })
  if(!f.raised) return
  if(!f.purse && c.at==='quay') {
    add('cafe','Help Malt start a ferry kitchen',{cost:{fish:1},hint:'Feed the boatmen. Gain a place to eat at the ferry.'},()=>{
      f.purse=1
      c.log('“I thought I’d miss the old place more,” she says. “Funny how it comes down to the smell of onions.” By dusk she has a queue all the way up the bank.')
      c.give('coin',5)
    })
    add('historian','Take Malt to the keep as a witness',{cost:{ink:1},hint:'Bring her testimony to the court historians.'},()=>{
      f.purse=2
      c.log('Halfway up the road she begins to dictate. At first it’s only names. By the time you arrive at Saint Orra’s Keep it has become a history of the bridge told entirely through the price of milk.')
      c.xp('lore',3)
    })
  }
  if(f.purse===1 && c.at==='quay') add('chowder','Make chowder with Malt',{cost:{fish:1},hint:'Restore 12 health and share the leftovers.'},()=>{
    c.heal(12)
    c.give('bread',2)
    c.log('She saves the cheeks of the fish for you. They have a sweetness you can’t quite put a name to.')
  })
  if(f.purse===2 && c.at==='ruin') add('history','Illustrate the kitchen histories',{cost:{ink:1},hours:3,hint:'Earn 7 coin.'},()=>{
    c.give('coin',7)
    c.xp('lore')
    c.log(c.pick(['Malt turns your drawing upside down. “There. Now you’re looking at it from the right side of the water.”','“It wasn’t a pretty bridge,” she says. “Put a bit more bird muck on it.”','For this chapter Malt wants an exact likeness of a particular ladle. It takes six tries.']))
  })
}
function inside(c) {
  const f=c.f
  const top=shifts(f)+' · '+f.bowls+' bowls · '+f.stew+' stew · '+f.fruit+' fruit · '+workers[rank(f)]+' · '+f.public+' votes'
  const job=c.at==='afterHall'?law(f)+'\n\n'+f.right+' sound rulings, '+f.errors+' overturned. '+(f.rule?'Your ordinance is in force.':'Six votes and three sound rulings to win office.'):''
  const family=c.at==='afterHouse'?'Beds '+f.family.length+'/'+seats(f)+' · '+(names(f.family)||'no guests')+'\n\nGarden · '+bedText(f,'bed','ripe')+(f.loft?' / Roof · '+bedText(f,'second','secondRipe'):'')+
    f.family.map(i=>'\n\n'+hires[i][0]+' · '+(helper(f,i)?hires[i][5]:hires[i][2])).join(''):''
  const trade=['afterGate','afterMarket'].includes(c.at)?'Satchel '+bulk(f)+'/'+limit(c)+' · '+load(c,f)+' · Suspicion '+f.heat+' · Concealment '+hide(c)+' · Confiscation '+risk(c)+'/6.':''
  const i=['afterClay','afterReed','afterBridge'].indexOf(c.at)
  const court=c.at==='afterCourt'?lawsuit(f):i<0?'':riddle(f,i)
  const orientation=c.at==='afterGate'?'Earn bowls at Small Mercies or at home. Reach the Court of Open Wills through the office or market.':''
  return [top,basinText(c),solText(c),job,family,trade,court,c.at==='afterRow'?rowText(c):'',orientation].filter(Boolean).join('\n\n')
}

const start=['go:green','go:market']
const river=['go:pass','go:mine','go:under','go:still','after:cross']
const seat=[start,river,'go:afterHall']
const casework=['go:afterCourt','after:case','go:afterClay','after:pick1','after:pick2','after:pick0','go:afterReed',
  'after:lock0','after:lock1','after:lock2','after:lock2','after:lock1','after:lock0','go:afterBridge',
  'after:pick1','after:pick0','after:pick2','after:pick3','go:afterCourt',
  'after:name0','after:page1','after:name2','after:page0','after:name1','after:prove']
const rule=c=>{
  const p=c.f.petition
  if(p.writ && p.fee>0 && c.f.turn%4<3) return 'after:stamp2'
  return p.kin<2?'after:stamp0':'after:stamp1'
}
const election=['after:deal',Array(6).fill(rule)]
const visit=[seat,'after:deal']
const west=['after:stamp2','go:afterGate','after:leave']
const tests=[
  ...chartTests,
  ...moreTests,
  {name:'A sailor goes home',steps:[start,'buy:rope',river,'go:afterHall','after:deal',west,'after:escort0','go:court','go:free','go:quay','go:coast','after:launch'],check:c=>c.f.outings.Jory==='aboard'&&limit(c)===7},
  {name:'No more than one day',steps:[visit,west,'after:escort0','rest','rest','rest'],check:c=>!c.f.walker&&!c.f.outings.Jory},
  {name:'Recover Jory’s lost day without losing Sisley’s case',steps:[visit,west,'after:escort0','rest','rest','rest','after:cross','go:afterHall',
    'after:recall7','after:underwrite',west,'after:escort0','go:court','go:free','go:quay','after:moor'],
    check:c=>c.f.outings.Jory==='mended'&&!c.f.missed.Jory&&!c.f.deferred&&c.f.petition.who===2&&c.f.petition.kin===2&&c.f.petition.fee===1&&!c.f.petition.writ},
  {name:'Edra comes back with a writ from her lodging',seed:6,steps:[visit,'after:stamp0','after:stamp2'],check:c=>c.f.right===2&&c.f.previous[6]===2},
  {name:'The chief audits a second bribe',seed:15,steps:[visit,'after:bribe'],check:c=>{
    let audited=false
    hall(c,(id,label,opts)=>{if(id==='bribe')audited=!!opts.disabled})
    return audited&&c.f.previous[c.f.petition.who]===3
  }},
  {name:'A silent witness',seed:43,steps:[visit,'after:underwrite',west,'after:escort1','after:quiet'],check:c=>hide(c)===1&&c.f.public===2},
  {name:'A name at breakfast',seed:45,steps:[visit,west,'after:escort2','go:under','go:mine','go:pass','go:market','go:green','go:inn','after:breakfast'],check:c=>c.f.stew===8},
  {name:'amended succession',steps:[seat,casework.slice(0,-1),'after:name0','after:prove','after:name1','after:prove'],check:c=>c.f.puts===1 && c.done('after:line')},
  {name:'one more breath below the railway',steps:[start,'buy:cloth','buy:cloth',river,'go:afterMarket','after:buy2','go:afterGate','after:wrap','after:wrap','after:leave','go:under','go:mine','deep:descend',Array.from({length:11},()=>['deep:down','deep:up']),'deep:down'],check:c=>c.at==='inn' && c.hp===c.maxHp && !c.has('afterLung') && c.done('after:runner')},
  {name:'the city kitchen',steps:[seat,election,'after:pass','go:afterHouse','after:hearth','after:invite2','after:feast','after:bed1','after:bedwater','after:bedpick'],check:c=>c.f.rule==='pass' && c.f.meals===1 && c.f.bed===-1},
  {name:'return to the bridge',steps:[start,'buy:wood','buy:cloth','buy:cloth','buy:cloth',river,'go:afterHall',casework,'after:return',
    'go:afterMarket','after:buy2','go:afterGate','after:wrap','after:wrap','after:leave','after:frame','after:breath','after:taste','after:wake',
    'go:court','go:free','go:quay','fish','after:cafe'],check:c=>c.done('after:raised') && c.f.purse===1},
  {name:'the visiting fund',steps:[seat,casework,'after:commons','go:afterHall',election,'after:soup','go:afterGate','after:leave','after:visitor'],check:c=>c.done('after:commons') && c.done('after:warden') && c.f.stew>2},
  {name:'replace the principal',steps:[seat,election,'after:custom',casework,'after:trust'],check:c=>c.done('after:commons') && c.f.verdict==='return'},
  {name:'a green door',steps:[seat,election,'go:afterHouse','after:deed','after:loft','after:invite0','after:invite1','after:invite2','after:bed0','after:second2','after:bedpick','after:feast','after:secondwater','after:secondwater','after:secondpick'],check:c=>c.done('after:crew') && c.f.fruit===2},
  {name:'red channel',steps:[seat,'after:deal','after:bribe','go:afterGate','go:afterMarket','after:buy2','after:buy2','go:afterGate','after:leave'],check:c=>c.at==='still' && !c.has('afterLung') && !c.f.heat},
  {name:'the laundress',steps:[start,'buy:cloth',river,'go:afterHouse','after:invite0','after:friend0','go:afterMarket','after:buy0','go:afterGate','after:leave','go:under','go:fen','go:woods','after:grow'],check:c=>c.has('wood',5) && c.done('after:runner')}
]
export default {
  id:'after',title:'The ninth bowl',places,items:{...stockroom,...register},init,tests,bonuses:tailoring,needs:['deep'],
  guide:{at:'still',text:'Cross to Aul to work the register of the dead, keep a household and contest a disputed will.'},
  tick:sunset,
  scene(c) {
    if(Object.hasOwn(places,c.at)) return inside(c)
    if(c.at==='still' && c.f.verdict==='return' && !c.f.raised) return 'On the mud by the crossing, a shadow lying on its back. Malt still needs '+(['body','voice','lung'].filter(k=>!c.f[k]).join(', ')||'a call from the shore')+'.'
  },
  actions(c,add) {
    accompany(c,add)
    sol(c,add,desk)
    if(Object.hasOwn(places,c.at)) workshop(c,add,desk)
    if(Object.hasOwn(docks,c.at))return basin(c,add,desk,limit(c)-bulk(c.f))
    if(Object.hasOwn(places,c.at))ferry(c,add,desk)
    if(c.at==='afterRow') return blockActions(c,add,desk)
    if(c.at==='afterHall') finalOrder(c,add)
    const i=['afterClay','afterReed','afterBridge'].indexOf(c.at)
    if(i>=0) district(c,add,i)
    else if(c.at==='afterGate') customs(c,add)
    else if(c.at==='afterHouse') house(c,add)
    else if(c.at==='afterHall') hall(c,add)
    else if(c.at==='afterMarket') market(c,add)
    else if(c.at==='afterCourt') court(c,add)
    else {
      living(c,add)
      future(c,add)
    }
  },
  defeat(c) {
    if(c.has('afterLung')) {
      c.take('afterLung')
      c.heal(c.maxHp)
      c.log('The little bellows under your coat beat against your ribs until your heart remembers its job. You recover at full health.')
    }
  },
  journal(c) {
    const f=c.f
    if(!f.trips) return
    return [itinerary(c),solLead(c),'Aul, east of Stillwater · '+shifts(f)+'. '+(!f.case?'Ask about Malt at the Court of Open Wills.':!f.seal?'Prove Malt’s family line. Records '+f.sites.length+'/3.':!f.verdict?'Claim judgment at the Court of Open Wills.':f.verdict==='commons'?'Meet day visitors at Stillwater.':!f.raised?'Restore Malt at Stillwater with wood, cloth, bread and a smuggled breath.':!f.purse?'Find Malt at Orr Ferry.':f.purse===1?'Malt cooks at Orr Ferry.':'Malt writes at Saint Orra’s Keep.')+(f.days?' Visiting passes '+f.days+'.':'')].filter(Boolean).join(' ')
  }
}
