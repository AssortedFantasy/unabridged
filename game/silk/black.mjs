// The second list is a private count of who can be let go. It is entirely
// optional. The three functions are drawn ONCE, on taking the tally. Index by
// person throughout, never by a player-entered name. Explicit agency only.
// silk:boss and silk:closed establish permanent control of access to work.
// silk:cover keeps all three people in work. The informer's name is fixed
// by the same original payroll used for the levy and the ninth ward suit.
// silk:relays transfers the private box permanently to the elected board.
// Its relief crews cool the shaft between passes. The original deed remains.
// silk:wire = sold a name, silk:print = struck first against the informer,
// silk:burnt = exposed as an agent, silk:agent = collecting a rent on shifts.
const names=['Din','Trude','Cal']
const namesLong=['Din Cress, floor boy','Trude Vale, spindle mender','Cal Perch, carter']
const posts=['reels','vats','punches']
const jobs=['paid ear','strike captain','rent collector']
const clue=[
  ['The floor boy makes a circuit of the shed at the end of the watch. He walks past the notice of tomorrow’s prices without looking at it. Knows already.',
    'Din lets three people go out by the side door during the foreman’s round. They are all back before the forenoon whistle. All three have changed boots.',
    'Din has the count of the beds in every room over the fish market. He’s fifteen years older than anyone seems to think.'],
  ['Trude won’t touch the money on the table. She picks it up with the edge of her sleeve. The last to pay her was a man with varnish on his fingers.',
    'A woman takes the spectacles off Trude’s face and puts them in her own apron. “It’s Thursday,” she says. Trude nods and rolls up her sleeves.',
    'They come up the stairs separately and go down the same way. In the morning Trude has four more keys on her string.'],
  ['The man who calls on Cal has a face you’ve seen through the little round window at the counting house.',
    'At every boarding house the same song. At the third verse a man comes out alone, looks both ways and beckons Cal inside.',
    'When the carter passes down the street the lodging keepers turn the slate to the wall. Even the deaf woman hears him coming.']
]
const introduction=[
  'Din mops your side of the floor, working his way in towards your boots. “Here’s what you get for helping. You get to do it again, only they take someone off. Don’t help.”',
  'Trude knocks her tools against each other in pairs to hear if they have cracked. There’s a large gap between her front teeth. She makes a little clicking noise with her tongue when she finds you looking at it.',
  'Cal steers with one hand. With the other he clutches a thick pad of cloth to his seat. A boil underneath, he tells you. He tells everyone. It saves him having to give people a ride.'
]
function classOf(c) {
  if(c.done('cloth:lease')||c.done('reef:levy')||c.job==='barter'||c.wears('clothSuit')||c.count('coin')>=45)return 'master'
  if(c.past==='mill'||['clock','waste','join'].includes(c.job))return 'trade'
  if(c.past==='siege'||['ward','edge','wolf'].includes(c.job))return 'guard'
  if(c.past==='cell'||['salt','palm','folio'].includes(c.job))return 'file'
  if(c.past==='field'||c.count('coin')<3)return 'poor'
  if(c.past==='court'||['house','oath','hand'].includes(c.job))return 'guest'
  if(c.past==='chart'||c.job)return 'reader'
  return 'stranger'
}
export function envelope(c) {
  const f=c.f
  // What went into the FIRST envelope cannot be reclaimed by changing jobs.
  const work=classOf(c)
  if(f.cardKind)return ''
  f.cardKind=work
  switch(work) {
    case 'trade':
      f.bins.yarn+=3
      return 'The setter sees you stop the wheel before bending down to it. “They made you do your own repairs too, then.” He marks you for the skilled bench. Three yarn on your sheet and the right to work three passes before the union knows you.'
    case 'master':
      c.give('silkKey')
      return 'They leave a gap at the end of the wage queue. It takes a little while to realise you are expected to hand out the envelopes. There is a key to the counting room in yours. As long as you wear it, the hands will ask for a surety before they sign.'
    case 'guard':
      c.give('silkBelt')
      return '“Take it.” A stiff leather belt, bent to the shape of another man. You remember the press of the buckle into your belly every time you sat down to eat. The gate captain pays an extra coin on every shift you work wearing it. The strike loses ground if you call it in uniform.'
    case 'file':
      f.porter=true
      return 'They’ve given you a pay slip folded in thirds and stuck at one end. A clerk can read the dismissal code before the seal is broken. You sit down on a cold step beside the man whose name it carries. The coal porter agrees to stand in the ninth ward suit.'
    case 'poor':
      c.give('bread',2);f.advance=2
      return 'You get the bread out of the envelope before you know it is an advance. They will take one coin back on each of your next two paid shifts. Io sees you fold the bread away. The rent book is open to you at the hall.'
    case 'guest':
      f.food=Math.min(12,f.food+3)
      return 'A woman from a wedding you can barely place knows your name. You hold her baby for the length of the queue while she goes down the street to the market. She puts three meal tickets in your hand on the way back.'
    case 'reader':
      f.quick=true
      return 'They have used the back of a plan for the envelope. Long afternoons spent bent over an open book have given you the knack of making out words in a fold. The old plan shows a way to reset the governor without buying an iron.'
    default:
      return 'A narrow envelope for a casual hand. One square of paper inside for each hour they admit to.'
  }
}
export function due(c,pay) {
  const f=c.f
  if(!pay)return 0
  return Math.max(0,pay+Number(c.wears('silkBelt'))-Number(!!f.advance))
}
export function warrant(c) {
  const f=c.f
  return c.wears('silkKey')&&!f.bond
}
export const unionHold=c=>warrant(c)?'The hands want a surety. Post it or put away the counting key.':''
export function firstStrike(c) {
  const f=c.f,b=f.black
  let n=0
  if(c.wears('silkBelt'))n-=2
  if(b) {
    if(b.people.some((x,i)=>x.dismissed&&b.secret[i]===1))n-=2
    if(b.people.some((x,i)=>x.dismissed&&b.secret[i]===0))n+=2
    if(b.people.some((x,i)=>!x.dismissed&&x.lever&&b.secret[i]===1))n+=3
    if(b.end==='burnt'||b.purge)n-=2
  }
  if(c.done('cloth:picket'))n+=2
  return n
}
const line=b=>b.people.filter(x=>x.dismissed).length
function newList(c,sign) {
  const pool=[0,1,2],role=classOf(c)
  const secret=names.map(()=>pool.splice(c.rand(pool.length),1)[0])
  return {sign,secret,role,people:names.map(()=>({marks:0,proof:false,dismissed:false,lever:false,met:false})),
    favor:role==='master'||c.wears('silkKey')?3:1,
    smoke:role==='guard'||role==='master'?1:0,
    desk:-1,mode:'',end:'',round:0,skip:0,hush:0,saved:0,cap:0,debt:0,tax:'none'}
}
function lens(c) {
  const b=c.f.black
  if(!b)return -1
  const i=b.desk
  if(i<0)return -1
  if(c.job==='palm'||c.job==='oracle'||c.job==='folio')return 1
  if(i===0&&(c.past==='field'||c.job==='house'||c.job==='waste'))return 1
  if(i===1&&(c.past==='mill'||c.job==='join'||c.job==='clock'))return 1
  if(i===2&&(c.past==='siege'||c.job==='salt'||c.job==='ford'))return 1
  return c.rank('lore')+c.trait('sight')>=6?1:2
}
const ear=b=>b.people[b.secret.indexOf(0)]
export const insider=(b,role)=>names[b.secret.indexOf(role)]
export function gateBlock(b){
  const captain=b.people[b.secret.indexOf(1)]
  if(captain.dismissed)return 'The strike captain has been dismissed. Nobody can hand over the gate.'
  return !captain.lever||!ear(b).dismissed?'Get the captain on your line and remove the paid ear.':''
}
const risk=b=>b.smoke>=6
function alarm(c) {
  const b=c.f.black
  if(!risk(b)||b.end)return
  b.smoke=6
  b.end='burnt'
  b.desk=-1
  c.mark('burnt','Named on the wall of the Ninth Daughter')
  c.log('A house painter has to stand on the shoulders of another man to get the last letter in. “PRIVATE EAR — '+b.sign+'.” A few people who knew you before add '+c.name+' below. There is no room for your version of it. You lose the private payments, the option on the business and two pressure at the start of a strike. The mill keeps you on as a casual hand.'+(b.people[b.secret.indexOf(1)].lever?' The captain strikes a line through your cut. “I said I’d bring them out for you. I still will.”':''))
}
export function assess(c) {
  const b=c.f.black
  if(!b||b.end)return ''
  const pressure=firstStrike(c)
  return 'The second list · trust '+b.favor+' · suspicion '+b.smoke+'/6 · '+line(b)+' dismissed · strike adjustment '+(pressure>0?'+':'')+pressure+'.'
}
function report(b) {
  return names.map((n,i)=>{
    const x=b.people[i]
    return n+' — '+(x.dismissed?'gone':x.lever?'paying you':x.marks+(x.marks===1?' slip':' slips'))+(x.proof?' · '+jobs[b.secret[i]]:'')
  }).join(' / ')
}
export function passage(c) {
  const f=c.f,b=f.black
  if(!b)return 'On the landing a girl listens with her ear against a pipe. “Hire sheet comes down here. Other one goes up.” She calls the second sheet the list of people they can afford to lose.'
  if(b.end) {
    if(b.end==='relays')return 'Rill’s relief roll hangs beside the door. There are two names against every station. The key to the box passes between them at the whistle.'
    if(b.end==='burnt')return 'Last week’s rain has carried part of your name down the wall in a black streak. The gate captain can still read it.'
    if(b.end==='cover')return 'Three cups and a letter addressed to an empty house. '+insider(b,0)+' knows how the votes were paid for.'+(!f.end?' At the Buttonhole the three can divert one court levy per strike.':'')
    return b.sign+' holds the '+(b.end==='boss'?'mill option':'hiring ticket')+'. Rent — '+b.tax+'. Receipts waiting '+b.saved+'. Walkouts '+b.debt+'/5. '+(b.debt===5?'No further receipts until you break the refusal.':'')
  }
  return 'Payable to '+b.sign+'. '+assess(c)+'\n\n'+report(b)+'\n\n'+(b.desk<0?
    'Run the reels for Din, indigo vat for Trude, card punch for Cal. A shift makes one slip per active trade. '+(ear(b).dismissed||ear(b).lever?'The regular complaints have stopped.':'The paid ear reports every third shift with an active trade.')+' At six the names come out.':
    introduction[b.desk]+' '+(b.people[b.desk].proof?'The sheet says '+jobs[b.secret[b.desk]]+'.':'It takes '+lens(c)+' slips to check this account.'))
}
// The preview and cash box both count working trades once per shift. A
// skipped machine does not create a slip or advance the informer's count.
function account(b,p) {
  if(!b||['burnt','cover','relays'].includes(b.end))return
  const work=[p.made.yarn,p.made.blue,p.made.card]
  const hits=work.filter(Boolean).length
  if(!hits)return
  if(b.end) {
    if(b.debt>=5)return {refused:true}
    if(b.tax==='none')return
    const full=b.tax==='full'
    return {rent:(full?3:1)*hits,debt:full?b.debt+1:Math.max(0,b.debt-1)}
  }
  const reportDue=(b.round+1)%3===0&&!ear(b).dismissed&&!ear(b).lever
  const cuts=work.map((yes,i)=>yes&&b.people[i].lever&&!b.people[i].dismissed?(b.secret[i]===2?5:2):0)
  const smoke=b.smoke+Number(reportDue)+cuts.filter((n,i)=>n&&b.secret[i]!==1).length
  return {work,reportDue,cuts,smoke:Math.min(6,smoke)}
}
export function payrollHint(f,p) {
  const a=account(f.black,p)
  if(!a)return ''
  if(a.refused)return ' No deductions until the refusal is settled on the Back Stair.'
  if(a.rent)return ' Rent +'+a.rent+' · '+(a.debt===5?'fifth walkout, further deductions stop.':'walkouts '+a.debt+'/5.')
  const pay=a.cuts.reduce((sum,n)=>sum+n,0)
  return (pay?' Private pay +'+pay+'.':'')+(a.smoke===6?' This shift exposes you.':a.smoke>f.black.smoke?' Suspicion rises to '+a.smoke+'/6.':'')
}
export function track(c,p) {
  const b=c.f.black,a=account(b,p)
  if(!a||a.refused)return
  if(a.rent) {
    b.saved+=a.rent;b.debt=a.debt
    c.log('You put '+a.rent+' coins in the upstairs box. '+(b.debt===5?'All three trades have refused further deductions. See to it on the stair.':'Walkouts '+b.debt+'/5.'))
    return
  }
  b.round++
  const tips=[]
  a.work.forEach((yes,i)=>{
    const x=b.people[i]
    if(!yes||x.dismissed)return
    x.marks++
    const n=a.cuts[i]
    if(n) {
      c.give('coin',n)
      tips.push(names[i]+' pays you '+n+'.')
    }
  })
  if(a.reportDue)tips.push('A complaint goes upstairs.')
  b.smoke=a.smoke
  c.log([report(b)+'.',...tips,'Suspicion '+b.smoke+'/6.'].join(' '))
  alarm(c)
}
const trust=(c)=>c.rank('guile')+c.trait('stealth')>=5||c.job==='barter'||c.job==='oath'
function dismiss(c,i,privateSale) {
  const f=c.f,b=f.black,x=b.people[i],role=b.secret[i]
  x.dismissed=x.proof=true
  x.lever=false
  b.desk=-1
  const fee=privateSale?6:role===1?18:role===2?10:2
  c.give('coin',fee)
  b.favor+=privateSale?0:role===1?4:role===2?2:-1
  b.smoke=Math.max(0,b.smoke+(privateSale?-2:role===0?3:1))
  c.mark(privateSale?'print':'wire',privateSale?'Used the mill crowd to put someone out':'Sold a name off the mill roll')
  const ends=[
    'The foreman swears at the loss of his best pair of ears. The regular complaints stop. The next stoppage starts two points stronger.',
    'Without their captain the hands will be slow coming out. Two fewer pressure at the next stoppage.',
    'The rent man at the fish market shuts his office for a day and opens again without a sign.'
  ]
  c.log((privateSale?'Someone turns a dinner tin upside down on the bench. That is enough. By dinner the family have a bedstead and a box of crockery on the pavement. ':
    'You get '+names[i]+' to make a cross by the number of the last shift. The cross goes on the exit slip. ')+
    names[i]+' was the '+jobs[role]+'. '+ends[role]+' You take '+fee+' coins.')
  alarm(c)
}
function dossier(c,add) {
  const f=c.f,b=f.black,i=b.desk,x=b.people[i],n=names[i]
  const act=(id,name,hint,cb,blocked='',hours=1,cost={})=>add(id,name,{group:'On '+n,hint,disabled:blocked,hours,cost},cb)
  act('closefile','Shut the file','Keep your slips.',()=>{
    b.desk=-1;c.log('You return the sheet to its place between the laths.')
  },'',0)
  if(x.dismissed)return
  const nslip=lens(c),intel=b.secret[i],seen=x.proof
  if(!seen) {
    act('trace','Check against the pay sheet',nslip+' slips. Identify the actual role.',()=>{
      x.proof=true;x.marks-=nslip;c.xp('lore',2)
      c.log(clue[i][intel]+' A line of small writing on the counterfoil gives the payment in full. '+n+' — '+jobs[intel]+'.')
    },x.marks<nslip?'Work the '+posts[i]+' or purchase a slip.':'')
    act('payslip','Pay the little girl','Buy a slip for two coins. She adds a point of suspicion unless you can keep her quiet.',()=>{
      x.marks++;b.smoke+=Number(!trust(c))
      c.log('The girl hands you a folded slip. She has started eating a small round cake. You don’t remember buying it for her.')
      alarm(c)
    },'',1,{coin:2})
  }
  if(!x.lever)act('lever','Ask for a cut of the pay','Two slips. Each matching shift earns two coins, five off the rent collector. Suspicion +1 per shift except from the captain. A captain on your line adds three strike pressure.',()=>{
    x.marks-=2;x.lever=x.proof=true;c.xp('guile',2)
    c.log(n+' asks if you can make it a regular sum. You ask how long the money has been coming in. That settles the matter. You now collect on the '+jobs[intel]+'.')
  },x.marks<2?'Need two slips left over.':'')
  else act('release','Give up the deduction','End these payments. Lose one suspicion.',()=>{
    x.lever=false;b.smoke=Math.max(0,b.smoke-1)
    c.log('You let '+n+' keep the next envelope. The last lot is spent.')
  })
  const obstacle=x.marks<1&&!seen?'Get a slip or confirm the role first.':''
  act('wire','Sell this name to Venn','Dismiss permanently. Captain pays 18 and gains four trust, collector pays ten and gains two. Either adds one suspicion. An ear pays two, costs one trust and adds three suspicion.',()=>dismiss(c,i,false),obstacle)
  act('print','Put this name on the wall','Dismiss permanently, right or wrong. Take six from the collection tin, lose two suspicion. No trust.',()=>dismiss(c,i,true),
    obstacle||(f.signed.some(Boolean)||c.done('cloth:home')||b.role==='poor'?'':'Need a delegate, lodging connections or a poor start.'))
}
function take(c,end) {
  const f=c.f,b=f.black
  b.end=end;b.tax='share'
  c.give('silkKey')
  c.mark(end,end==='boss'?'Acquired the option on the Ninth Daughter':'Took the hiring gate from the guilds')
  if(end==='boss') {
    c.log('Venn writes your name in the margin of the lease. There is an empty space under it the length of a thumb. He puts the heel of his hand over that while the sand dries. As of this morning you have the right to set the deductions on every shift.')
  } else {
    c.log('They give you a stool at the gate and the little box into which a stranger has to drop a coin to get work. “No brothers-in-law,” says the carter at the front of the queue. “If my brother-in-law comes here you send him straight back to me.”')
  }
}
function owners(c,add) {
  const b=c.f.black
  if(!['boss','closed'].includes(b.end))return
  for(const [id,label,hint] of [['none','Suspend deductions','No revenue.'],['share','Take the ordinary fee','One per active trade. Ease walkouts by one per productive shift until a refusal.'],['full','Take the full rent','Three per active trade. Each productive shift adds a walkout. Five force a refusal.']])if(b.tax!==id)add('rate'+id,label,{group:'Rent',hint,hours:0},()=>{
    b.tax=id
    c.log(id==='full'?'One man tears his pay docket across and mends it again with a pin. He wants his children to know what the work was worth before you came.':'The cashier writes the new amount on the board. Nobody bothers to turn around.')
  })
  if(b.saved)add('box','Empty the upstairs box',{group:'Rent',hint:'Take '+b.saved+' coins.'},()=>{
    c.give('coin',b.saved)
    c.log('You take '+b.saved+' coins. The box is lined with scraps of carpet so the queue below can’t hear you.')
    b.saved=0
  })
  if(b.debt>=5) {
    if(c.done('silk:board'))add('relays','Hand the box to the elected board',{group:'Refusal',hours:2,
      disabled:!c.f.lesson?'Teach Rill to read the bins at the Buttonhole first.':'',
      hint:'Permanent. Surrender future rents and the '+b.saved+' coins in the box. End the refusal. Relief crews start every pass cold.'},()=>{
      const gate=b.end==='closed'
      b.end='relays';b.tax='none';b.saved=b.debt=0
      c.mark('relays','Put the mill rents into relief shifts')
      c.log((gate?'You take the stool away from the hiring gate. The first person through is a stranger, with a letter of introduction half eaten away by the rain.':'You put the option on the table. Venn puts down his hand to cover the blank in the lease. Rill has already found it by touch.')+
        '\n\nA second name goes against every station. At the whistle Rill fits a little slotted key to the box and the relief hands come in. Six of them open the drains together. For the first time in forty years there is a minute between passes when you can see the far wall. Someone has drawn a very good likeness of a dog on it.')
    })
    add('relief','Pay off the committee',{group:'Refusal',hint:'End the refusal. Two walkouts remain.',cost:{coin:8}},()=>{
      b.debt=2
      c.log('The committee sends a man with a yellow eye round to tell the others it was a false alarm. The money goes to the committee. You do not ask after the rest.')
    })
    add('purge','Call in the replacements',{group:'Refusal',hint:'Start over with strangers. All future strikes start two pressure lower. Lose one union meal.'},()=>{
      b.debt=0;b.purge=true;c.f.food=Math.max(0,c.f.food-1)
      c.log('The first shift waits outside until the lamps go out behind the shutters. The new shift goes in by boat at dawn. They are paid by weight now.')
      c.mark('purge','Put a shift out on the street')
    })
  }
}
export function privateList(c,add) {
  const f=c.f,b=f.black
  if(c.at==='silkHall'&&warrant(c)&&!f.end&&!f.strike)add('bond','Put up a master’s surety',{cost:{coin:6},hint:'Six coins, once. You may recruit in the counting key.'},()=>{
    f.bond=true
    c.log('Io pockets the six pieces without bothering to write them down. “Put that in your report.”')
  })
  if(c.at!=='silkStair')return
  if(!b) {
    add('tally','Carry the second list',{input:{label:'Name on the pay sheet',initial:c.name.slice(0,36),limit:36},hint:'Private work for Venn. One of three workers informs. Suspicion builds on shifts. Once signed, the connection survives a change of trade.'},answer=>{
      f.black=newList(c,answer||c.name)
      c.log('“We’ve got one ear in there, one collector and one bloody dangerous person. I’m paying for names. Help me get rid of the right one and I can buy you into the gate.” He passes you a pen. It has been chewed to a flat spatula.\n\n'+f.black.sign+' goes at the top. '+(f.black.favor===3?'You are received as a principal. Start with three trust.':'You start with one trust. At six suspicion the street finds out.'))
    })
    return
  }
  if(b.end){owners(c,add);return}
  if(b.desk>=0){dossier(c,add);return}
  namesLong.forEach((name,i)=>add('person'+i,'Open '+name+'’s file',{group:'Second list',hours:0,hint:posts[i]+' · '+b.people[i].marks+' slips.'},()=>{
    b.desk=i
    const x=b.people[i]
    c.log(!x.met?introduction[i]:x.dismissed?'The hook is bare.':clue[i][b.secret[i]])
    x.met=true
  }))
  if(b.smoke>0)add('hush','Pay off a complaint',{group:'Second list',cost:{coin:3},hint:'Remove two suspicion.'},()=>{
    b.smoke=Math.max(0,b.smoke-2);c.log('A small round cake waits on the stair. The girl has not been out for an hour.')
  })
  add('boss','Buy the mill option',{group:'Who takes the rent',cost:{coin:c.job==='barter'?6:12},hint:'Permanent. Set the rent on each working trade. You can still organise a strike.',disabled:b.favor<5||!line(b)?'Need five trust and at least one dismissal.':''},()=>take(c,'boss'))
  add('closed','Take the hiring gate',{group:'Who takes the rent',hint:'Permanent. Charge the hands for access to work.',disabled:gateBlock(b)},()=>take(c,'closed'))
  if(!line(b))add('cover','Show the three hands one another’s files',{group:'Who takes the rent',hours:2,
    hint:'Keep all three employed. End the private payroll and give up both rents. Gain a court witness and help with the kitchen levy.',
    disabled:!b.people.every(x=>x.proof)?'Identify all three roles on the pay sheets.':b.people.some(x=>x.lever)?'Give up your cuts of their pay first.':''},()=>{
    b.end='cover'
    c.mark('cover','Turned the second list against Venn')
    c.log('“I know,” says '+insider(b,1)+', without opening the file. “Who do you think got us the room to meet in?”\n\n'+insider(b,2)+' lays out the keys to every empty house in the parish. '+insider(b,0)+' can get an address onto a writ before the ink is dry. By the time the three of them have finished their tea, the soup kitchen occupies a large and airy warehouse that fell into the river in June.')
  })
}
