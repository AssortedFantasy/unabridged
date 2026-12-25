import {weather} from '../weather/climate.mjs'
import {home,bench,list} from './people.mjs'
import {link,back} from './album.mjs'
import {active,flip,note} from './edition.mjs'
import {card,suits} from './stock.mjs'
import {printed} from './stamps.mjs'
import {modes,name,desc,face} from './battle.mjs'

export const room='cardsRoom'
const circles={
  inn:['The Back Kitchen','Beck','M','home','M17','core:home',
    'Beck is teaching the night cooks to read. He cuts the words off labels and glues them to the cards. Bread is easy. Pickled walnuts can stop a whole game.',
    'The rescued cutters bring scrap boards. No apprentice here has to borrow a deck again.',
    'You find a new card in the flour bin. It says “difficult”. Behind it, carefully sounded out, every name on the shift.'],
  coast:['The Gunwale','Big Etty','O','rain','O17','sail:accord',
    'The gallery sit on the gunwale with their boots in the sea. When a boot gets wet, the owner has to swap hands with the next player. Etty gives you a box to sit on.',
    'The road for calves keeps the boats out of the breeding ground. Etty can afford a table on shore.',
    'Six wives bring a net so fresh it is still shedding scales. Sewn into the leading edge are the six names they have given the first calf.'],
  court:['The Night Office','Recorder Blue','Q','low','Q17','cards:public',
    'There is a very long queue even at this hour. If you let someone else stand in line for you, you can play a whole match between stamps.',
    'Your return of living passengers has added a whole shift of copyists to the payroll.',
    'Blue has saved a chair for you under the broken clock. On the back, a scrap of paper. “No more than three hours’ compulsory waiting in any one lifetime.”'],
  under:['The Rag Men','Three Knots','G','wreck','G18','angle:source',
    'The Rag Men have been recovering the same chest of linen for three generations. Nobody wants to dry the shirts in case the names come off.',
    'The Orr has a reliable source. Three Knots knows which mornings he can bring the divers.',
    'Under the first shirt they find a coat, a little stove and an overdue library book. The divers take a collection to pay the fine.'],
  steppe:['The Travelling End','Nan Zinc','I','guild','I17','arena:signed',
    'The Sootwings carry the table in four sections. When a goal goes in the players on the end lift their quarter. Never keep a drink on that corner.',
    'Nan wears the club badge. The reserves are taking turns on the press between games.',
    'The whole end holds up its cards. From the other side of the ground the backs make a single picture of the team.'],
  brass:['The Cold Shift','Punch Vic','I','fire','I18','arena:witness',
    'Some of the boys have heard nothing for years except the stamping machine. Vic rests their elbows on the table and taps each bell with his knuckle.',
    'The double whistle hearing paid for an independent timekeeper. Lunch is sixty minutes again.',
    'In the last ten minutes of the shift six hundred workers make a single long table of the line. The foreman’s hand is the worst anyone has ever seen.'],
  ink:['The Errata Club','Mrs Treble','Q','frost','Q18','press:issue',
    'The first rule requires a disagreement with the printer before every game. Mrs Treble’s latest objection is that all the water has been printed on the same side.',
    'The Little Gull sends sheets of corrections. Mrs Treble now runs a second table.',
    'An editorial appears in the space where the obituary ought to have been. Mrs Treble is alive and would like everyone to turn the page.'],
  sky:['The Two Chairs','Pell in Wool','O','moon','O18','kite:round',
    'One chair in sun. One chair in shadow. You take turns being cold. Every spectator must bring a blanket and someone to share it with.',
    'The five landing stamps buy a mail runner through the worst of the wind.',
    'Pell invites you to cut the ribbon on the third chair. The carpenter has made it wide enough for two.'],
  free:['The Copper Pot','Auburn','C','loan','C18','stage:company',
    'The copper pot goes round after every match. There are three pockets under the rim for those who need to take a little something out.',
    'The Borrowed Ladder fills the pot on performance nights. Everyone can play until dawn.',
    'Auburn takes the first actor’s fee out of the pot and pays for a row of proper seats. They are reserved permanently for people who work standing up.'],
  vine:['The Long Dinner','Lemon Pie','M','lee','M18','feast:first',
    'When dinner runs to a third hour the guests start taking cards out of their stockings. There is a washing line under the table for drying them after a spill.',
    'Serving the White Apron turns the handbill into a supper ticket. The game spreads to the kitchen.',
    'The last course arrives: a bowl of hot water to soak the labels off the cards. Every guest gets to write a name for next week’s dinner.'],
  still:['The Empty Seat','Sour Bill','G','wreck','G17','cards:double',
    'Every player leaves a chair empty for a dead relative. Sometimes a bad play is quietly corrected before anyone sees it.',
    'The double register makes room for two sets of cousins. Somebody brings a bench.',
    'Bill’s mother moves her chair close to his. Her ghost slips into the vacated seat. They argue until dawn about Bill’s education.'],
  sun:['The Shade Market','Dora Two Hats','C','loan','C17','road:canal',
    'There are pitches in the sun for a penny. In the shade the rate is two. Dora occupies the first and sells the shadow of her hat at a profit.',
    'The canal brought in a line of poplars and doubled Dora’s opening hours.',
    'Dora has taken down the tariff board. After a moment you make out the new lettering. “No charge while the shadows last.”']
}
const locations=Object.keys(circles)
const topic={
  plain:['Bare table','Normal rules.'],
  coin:['Tinker','Begin with 2 brass. Craft 3 or focus 2.',c=>c.rank('craft')>=3||c.trait('focus')>=2],
  veil:['Usher','Your first boarding gains a ward. Heart 2 or speech 1.',c=>c.rank('heart')>=2||c.trait('speech')>0],
  archive:['Archivist','Seed your archive with the first card of your list. Lore 3 or spirit 2.',c=>c.rank('lore')>=3||c.trait('spirit')>=2],
  sailor:['Waterman','Your first two Oars gain 2 power each. Sail 1 or wild 4.',c=>c.trait('sail')>=1||c.rank('wild')>=4],
  glove:['Cardsharp','First boarding on a waiting boat gains +2. Guile 3 or stealth 2.',c=>c.rank('guile')>=3||c.trait('stealth')>=2],
  band:['Band leader','All original cards gain 1 power on Ash. Wear a Sootwings badge, rival scarf or speaking likeness.',c=>['arenaBadge','arenaScarf','stageMask'].some(id=>c.state.bag[id]&&c.wears(id))]
}
const current=c=>topic[c.f.trade][2]&&!topic[c.f.trade][2](c)?'plain':c.f.trade
export function initializeTable(b,info,ours){
  b.press=info
  if(info.tool==='coin')b.brass[0]=2
  if(info.tool==='archive')b.archive[0].push(ours[0])
  b.brass[1]=info.rival
  b.uses=[0,0]
}
function setup(c,k){
  const t=weather(c,k||'green'),d=circles[k]
  const room=k&&c.f.groups[k]
  const tool=current(c),suit=d?.[2]||''
  const rival=room&&!c.done(d[5])?Math.min(3,Math.floor(room.readers/20)):0
  return {at:k||'',wind:t.wind,wet:t.wet,bright:t.kind==='clear'||t.heat,rival,tool,suit,
    info:t.kind+' · wind '+t.wind+' · '+topic[tool][0]+(d?' · their first two '+suits[suit]+' plays +1':'')}
}
const regionBonus=(c,k)=>Number(c.done(circles[k][5]))+Number(!!c.state.flags.arena?.rivals?.[k==='steppe'?'tea':k==='coast'?'salt':k==='ink'?'post':k==='under'?'eels':k==='brass'?'brass':k==='court'?'law':'']?.bond)
function blank(){return {readers:0,wins:0,shown:0,copies:0,edition:-1,payment:0,ready:0,patron:false,played:[],winDeck:-1}}
const local=f=>f.groups[f.port]
function trial(c,k,launch,mirror=false){
  const group=c.f.groups[k],spec=circles[k]
  const taught=group?.edition>=0
  const deck=mirror?active(c.f):taught?c.f.volumes[group.edition].cards:list(bench[spec?.[4]||'house'].deck)
  const mode=spec?.[3]||'home'
  launch(c,'show',{
    ours:active(c.f),deck,level:spec?2:1,title:mirror?'Your printer’s devil':spec?.[1]||'Printer Ada',mode,
    press:setup(c,k),greet:spec?spec[6]:'The printer folds a spoiled sheet over the green felt. “Nobody will count it against you if you change your mind tomorrow.”'
  })
}
function boost(c,g,n){
  g.readers+=n;c.f.fans+=n
  if(c.f.fans>=60)c.mark('readers','Sixty readers for the small press')
}
function sponsor(c,k){
  const f=c.f,g=f.groups[k],site=circles[k]
  if(g.readers<20||!g.wins||g.edition<0||g.patron)return
  g.patron=true
  c.log(site[8]+' The circle gives you a brass clip and two proofs.')
  c.give('cardsClip');f.proofs+=2
  const n=Object.values(f.groups).filter(x=>x.patron).length
  if(n===3)c.mark('devotees','Patron of three ferry circles')
  if(n===12){c.mark('federation','Twelve clubs ratified the open rules');c.give('cardsApron')}
}
export function reception(c,g,win,draw,quit){
  if(quit)return
  const f=c.f,k=g.b.press.at
  if(!k){if(win)f.demoWins++;return}
  const group=f.groups[k],spec=circles[k],ours=g.b.played[0],theirs=g.b.played[1]
  const original=ours.filter(printed).length,adoption=theirs.filter(printed).length
  const gain=(win?4:draw?3:2)+Math.min(4,original+adoption)+Number(c.rank('heart')>=4)
  group.wins+=Number(win);group.shown++
  group.played=theirs.filter(printed)
  boost(c,group,gain)
  c.log(spec[0]+' · '+gain+' new readers. '+(adoption?'Opponents used '+group.played.map(name).join(' and ')+'.':'Your own prints played · '+original+'.'))
  if(win&&group.edition>=0){
    if(group.winDeck!==group.edition){
      group.winDeck=group.edition
      c.give('coin',3)
      c.log('A purse of three pennies for beating your own edition.')
    }
    if(adoption)c.mark('mirror','Defeated readers playing your own print')
  }
  sponsor(c,k)
}
function demand(c,k,v){
  const specs=circles[k],b=local(c.f),cards=v.cards,s=specs[2]
  const likes=cards.filter(id=>id[0]===s).length
  const first=c.f.volumes.indexOf(v)!==b.edition,weatherBonus=cards.some(id=>printed(id)&&[
    weather(c,k).wet?'rain':'',weather(c,k).wind>=3?'tide':'',weather(c,k).heat||weather(c,k).kind==='clear'?'sun':''
  ].includes(id.split('~')[4]))
  return 3+Math.min(4,likes)+Number(first)*2+Number(weatherBonus)*2+regionBonus(c,k)*2+
    Number(c.rank('lore')>=3&&new Set(cards.map(id=>id[0])).size>=4)+Number(c.rank('heart')>=3)
}
function debt(c,k){
  const b=c.f.groups[k]
  return b.payment&&c.hour>=b.ready?b.payment:0
}
function pay(c,ks){
  let n=0
  for(const k of ks)if(debt(c,k)){n+=debt(c,k);c.f.groups[k].payment=0}
  c.f.profit+=n;c.give('coin',n)
  c.log('The first envelope has no return address, just the little grease mark left by a thumb. The receipts come to '+n+' coin.')
  if(c.f.profit>=40)c.mark('publisher','Earned forty coin in royalties')
}
export function localDoor(c,add){
  const f=c.f,k=c.at,d=circles[k]
  if(!d||!f.pressMode)return
  add('circle','Visit '+d[0],{group:'Nine Crossings',hint:suits[d[2]]+' devotees · '+modes[d[3]][0]+'. Open games and deck distribution.',hours:0},()=>{
    f.port=k;f.groups[k]??=blank()
    f.previous=f.screen;f.screen='circle';c.move(room);c.log(d[6])
  })
}
export function clubScene(c){
  const f=c.f,k=f.port,g=local(f),d=circles[k]
  if(f.screen==='studio')return
  if(f.screen==='trade')return 'Choose an advantage for open matches. It applies only while qualified at the deal. Current · '+topic[current(c)][0]+'.'
  if(f.screen==='routes')return 'Circles · '+f.fans+' readers · royalties collected '+f.profit+' coin\n\n'+locations.map(key=>{
    const v=f.groups[key]
    return c.place(key).name+' · '+suits[circles[key][2]]+' · '+(v?v.readers+' readers'+(v.patron?' ★':'')+(v.payment?(debt(c,key)?' · collect '+v.payment:' · '+(v.ready-c.hour)+'h'):''):'no visit')
  }).join('\n')+'\n\nEarn a star by supplying an edition, winning and reaching 20 readers in the same circle.'
  if(c.at!==room||!d)return
  if(f.screen==='supply')return d[0]+' · choose one lot to put into circulation. Players here adopt all twelve cards until you replace the list. Their taste runs to '+suits[d[2]]+'.'
  if(f.screen==='price')return note(f,f.folio)+'\n\n'+f.volumes[f.folio].cards.map(name).join(' · ')+'\n\nTerms set the time until you may deliver again. Collect royalties here or at the Thimble before restocking.'
  const table=setup(c,k)
  return d[0]+' · '+d[1]+' · '+g.readers+' readers · '+g.wins+' wins'+(g.patron?' · patron':'')+'\n'+
    modes[d[3]].join(' · ')+' '+table.info+' · rival brass '+table.rival+'\n\n'+
    (g.edition>=0?'Playing '+(f.volumes[g.edition].title||'edition '+(g.edition+1))+' · '+f.volumes[g.edition].cards.map(name).join(' · '):'House deck · '+list(bench[d[4]].deck).map(name).join(' · '))+
    (c.done(d[5])?'\n\n'+d[7]:'')+(regionBonus(c,k)>Number(c.done(d[5]))?' The local Chimneyball end handles publicity.':'')
}
export function clubActions(c,add,launch){
  const f=c.f,k=f.port,g=local(f)
  const open=(id,label,hint='',screen=id,fn)=>link(c,add,id,label,hint,screen,()=>{f.index=0;fn?.()},'Small press')
  const studio=()=>open('studio','Return to small press')
  switch(f.screen){
    case 'studio':
      open('block','Design a passenger','Combine a subject, suit, boarding cut, Wake and material.')
      open('open','Edit open deck',active(f).filter(printed).length+' designs in play. File a list here before distribution.')
      open('printings','Print runs','Reprint a filed edition with materials or proofs.')
      open('trade','Choose a table advantage',topic[current(c)][0])
      open('routes','Circles and royalties','Find open tables, track readers, collect payments.')
      for(const [key,title] of [['trial','Test against Ada'],['mirror','Play your own list']]){
        add(key,title,{group:'Test table',hint:setup(c,'').info},()=>trial(c,'',launch,key==='mirror'))
      }
      if(f.pressMode)open('hide','Hide field invitations','Existing clubs and stock remain.','studio',()=>{f.pressMode=false})
      else open('show','Show field invitations','Add one open table at each of twelve public locations.','studio',()=>{f.pressMode=true})
      back(c,add);return true
    case 'routes':{
      const ks=Object.keys(f.groups).filter(k=>debt(c,k))
      if(ks.length)add('collect','Collect '+ks.reduce((s,k)=>s+debt(c,k),0)+' coin by post',{hours:0},()=>pay(c,ks))
      studio();return true
    }
    case 'trade':
      for(const [key,[label,hint,ok]] of Object.entries(topic)){
        add('tool'+key,label,{hint,hours:0,disabled:ok&&!ok(c)?'Requirements not met':''},()=>{
          f.trade=key;f.screen='studio';c.log(label+' selected for open play.')
        })
      }
      studio();return true
    case 'circle':
      add('visit','Play '+circles[k][1],{hint:'Open deck · '+active(f).filter(printed).length+' original cards. Demonstrate them to win readers.'},()=>trial(c,k,launch))
      add('supply','Deliver an edition',{hours:0,disabled:g.ready>c.hour?'Next delivery in '+(g.ready-c.hour)+'h.':g.payment?'Collect royalties first.':!f.volumes.some(v=>v.copies)?'File or reprint a deck at the Thimble.':''},()=>{
        f.index=0;f.screen='supply';c.log('The club clear a place by the box office.')
      })
      if(debt(c,k))add('rent','Collect '+g.payment+' coin',{hours:0},()=>pay(c,[k]))
      break
    case 'supply':
      flip(c,add,f.volumes,(v,i)=>add('bundle'+i,note(f,i),{hours:0,hint:'Demand '+demand(c,k,v)+' · '+v.cards.filter(printed).map(name).join(', '),disabled:v.copies?'':'Out of print'},()=>{
        f.folio=i;f.screen='price';c.log('Edition '+(i+1)+' on the counter.')
      }))
      open('circle','Return to circle')
      break
    case 'price':{
      const v=f.volumes[f.folio],n=demand(c,k,v)
      for(const [id,title,readers,rate,h] of [['free','Give the teaching sets away',n*2,0,6],['cheap','Set a workers’ price',n,Math.ceil(n/2),12],['rare','Sell signed sets',Math.ceil(n/3),n,24]]){
        add(id,title,{hint:readers+' readers · '+rate+' coin · next delivery in '+h+'h.'},()=>{
          g.ready=c.hour+h;g.payment=rate;g.copies++;g.edition=f.folio;v.copies--;f.screen='circle'
          boost(c,g,readers)
          c.log(circles[k][1]+' cracks the seal. The first of twelve packs goes into a coat pocket. '+readers+' new readers.')
          sponsor(c,k)
        })
      }
      open('circle','Keep this lot');break
    }
    default:return false
  }
  add('leave','Leave the circle',{hours:0},()=>{f.screen=f.previous||'hall';c.move(k);c.log('You step outside with your cards tucked away.')})
  return true
}
