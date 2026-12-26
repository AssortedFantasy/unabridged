// Lorn: silkGate, silkFloor, silkHall, silkOffice, silkLoft. Items silkFlag
// (change the wind), silkLace (emergency dressing), silkDeed (court award).
// Milestones silk:union, silk:strike, silk:treaty, silk:board, silk:buyout,
// silk:brief, silk:paid, silk:free, silk:blank, silk:master. See tests for paths.
import {assess,passage,privateList,track,payrollHint,due,firstStrike,unionHold,envelope,insider,gateBlock} from './silk/black.mjs'
const stations={
  R:['Reel',{}, {yarn:3,husk:1},1],
  D:['Double',{yarn:2},{beam:1},0],
  P:['Plain loom',{yarn:1,beam:1},{bolt:1},0],
  K:['Indigo vat',{yarn:1},{blue:1},3],
  B:['Brocade loom',{blue:1,beam:1},{flag:1},1],
  C:['Card punch',{blue:1},{card:1},0],
  F:['Flue',{husk:1},{oil:1},-4],
  S:['Splice',{card:1,bolt:1},{lace:1},1],
}
const names={yarn:'yarn',husk:'husk',beam:'beam',blue:'blue',bolt:'bolt',flag:'flag',card:'card',oil:'oil',lace:'lace'}
const delegates=['Io','Tull','Nera']
const deals=[
  ['Pay floor','A finished shift pays 5 coins instead of 2.'],
  ['Closed vats','Vats run one degree cooler.'],
  ['Pattern rights','Take lace and flags without paying the factor.'],
  ['Elected board','All three specialists can run the line together.']
]
const help=[
  'Reels give four yarn instead of three.',
  'Flues can cool by six. Vats add one less heat.',
  'Punches cut two cards instead of one.'
]
const jobs=[
  ['infirmary','Saint’s sheets',{bolt:4},'The infirmary takes four bolts. Gain four meals and a bed in the gatehouse.'],
  ['regatta','Widows’ regatta',{flag:3,oil:2},'Three flags and two oil buy a river blockade for the next strike.'],
  ['gazette','Pictures for the blind',{card:4,lace:1},'Four cards and one lace give you a printing press at the hall.'],
  ['veil','The mayor’s wake',{lace:3,flag:2,bolt:1},'Three lace, two flags, one bolt. A gondola licence for the river.']
]
const measures=a=>Object.entries(a).filter(([,v])=>v).map(([k,v])=>v+' '+names[k]).join(', ')||'empty'
const missing=(bins,cost)=>Object.keys(cost).filter(k=>bins[k]<cost[k]).map(k=>(cost[k]-bins[k])+' '+names[k]).join(', ')
const spend=(bins,cost)=>{ for(const k in cost) bins[k]-=cost[k] }
const active=(f,i)=>f.lead===i || (f.end && f.deal[3])
const coalition=f=>f.signed.filter(Boolean).length
const wage=f=>f.end && f.deal[0]?5:2
const heatLimit=f=>(f.jacket?8:6)+Number(!!f.valve)
function recipe(f,key) {
  const [name,input,base,t]=stations[key]
  const output={...base}
  let heat=t
  if(key==='R'&&active(f,0)) output.yarn++
  if(key==='F'&&active(f,1)) heat-=2
  if(key==='C'&&active(f,2)) output.card++
  if(key==='K') heat-=Number(!!active(f,1))+Number(!!(f.end&&f.deal[1]))
  return {name,input,output,heat}
}
function plan(f,times=1) {
  const bins={...f.bins},made={},miss=[]
  let peak=0,heat=0,count=0,hit=''
  for(let n=1;n<=times;n++) {
    if(f.black?.end==='relays')heat=0
    for(const [index,key] of [...f.line].entries()) {
      const {input,output,heat:change}=recipe(f,key)
      const short=missing(bins,input)
      if(short) {
        miss.push(n+'.'+(index+1)+' needs '+short)
        continue
      }
      heat=Math.max(0,heat+change)
      peak=Math.max(peak,heat)
      if(heat>heatLimit(f)&&!hit) hit='Pass '+n+', bay '+(index+1)+' would exceed '+heatLimit(f)+' heat.'
      spend(bins,input)
      for(const k in output) {
        bins[k]+=output[k]
        made[k]=(made[k]||0)+output[k]
      }
      count++
    }
  }
  return {bins,made,miss,peak,heat,count,hit}
}
function report(p) {
  return 'Peak '+p.peak+' · ends at '+p.heat+' · bins after shift — '+measures(p.bins)+'.'+
    (p.miss.length?' Skips (pass.bay) '+p.miss.slice(0,3).join(' / ')+(p.miss.length>3?' …':'.'):'')
}
const finished=p=>['bolt','flag','card','lace'].some(k=>p.made[k])
function shift(c,p,times) {
  const f=c.f
  f.bins=p.bins
  f.shifts++
  const pay=due(c,finished(p)?wage(f):0)
  if(f.advance&&finished(p))f.advance--
  c.give('coin',pay)
  c.xp('craft',times)
  const bits=[pay?'You take home '+pay+' coins.':'Preparation only. No finished work on the docket.']
  if(!f.clean && !p.miss.length && !p.heat && p.made.blue) {
    f.clean=true
    bits.push('Tull can put his palm to the copper at the last whistle. He leaves a wet handprint on your tally. Show it at the hall.')
  }
  if(!f.master && times===3 && !p.heat && !p.miss.length && p.made.flag>=3 && p.made.bolt>=3) {
    f.master=true
    c.mark('master','Ran the blue and white shift without waste')
    c.give('gem',2)
    bits.push('The night school crowds round the machine. One little girl finds the flow so beautiful that she throws up. Their master awards you the two glass eyes of the city leopard. Both are cut sapphire.')
  }
  if(f.shifts===1) bits.push(envelope(c)+' The reelers have sewn an invitation to the union hall into your pay envelope. At the counting house they take orders for entire lots.')
  if(p.made.card && !f.brief) bits.push('Every card has the same extra hole. Take a card and a flag to the loft.')
  c.log(bits.join(' ')+' '+report(p))
  track(c,p)
}
function floorScene(f) {
  const p=plan(f)
  return (f.line?[...f.line].map((k,i)=>(i+1)+' '+stations[k][0]).join(' → '):'Eight empty bays')+
    ' ('+f.line.length+'/8). '+(f.end&&f.deal[3]?'Joint crew':delegates[f.lead]||'House crew')+'. Heat limit '+heatLimit(f)+'.'+(f.black?.end==='relays'?' Relief crews cool the line between passes.':'')+'\n\nOn hand — '+measures(f.bins)+
    '.\n\nOne pass — '+report(p)+(p.hit?' '+p.hit:'')+(f.strike?'\n\nThe hands are out. The pulleys turn loose on their shafts.':'')
}
function floor(c,add) {
  const f=c.f
  if(f.edit) {
    for(const k in stations) {
      const {input,output,name,heat}=recipe(f,k)
      add('fit'+k,'Fit '+name.toLowerCase(),{hours:0,group:'Next bay',
        disabled:f.line.length===8?'Eight bays full.':undefined,
        hint:(Object.keys(input).length?measures(input):'Free cocoons')+' → '+measures(output)+(heat?' · '+(heat>0?'+':'')+heat+' heat':'')
      },()=>{
        f.line+=k
        c.log('Bay '+f.line.length+' takes the '+name.toLowerCase()+'. The belt slips neatly into the notch.')
      })
    }
    add('done','Close the tool chest',{hours:0,group:'Layout'},()=>{
      f.edit=false
      c.log('The carpenter tests each foot with the toe of his boot. “She’ll stand.”')
    })
    if(f.line) {
      add('undo','Lift the last machine',{hours:0,group:'Layout'},()=>{
        c.log('The '+stations[f.line.slice(-1)][0].toLowerCase()+' swings away on its hook.')
        f.line=f.line.slice(0,-1)
      })
      add('clear','Clear all eight bays',{hours:0,group:'Layout'},()=>{
        f.line=''
        c.log('The frames slide into the gallery. The bins stay full.')
      })
      add('turn','Move first machine to last',{hours:0,group:'Layout'},()=>{
        f.line=f.line.slice(1)+f.line[0]
        c.log('The wheelwrights run a belt the length of the room.')
      })
      add('save','Trace this layout',{hours:0,group:'Layout',hint:'Replace your saved drawing.'},()=>{
        f.drawing=f.line
        c.log('You chalk the positions on a blackboard nobody can reach without a ladder.')
      })
    }
    for(const [id,name,line] of [['restore','Use your drawing',f.drawing],['house','Use the plain silk line','RDPRDPF'],['sky','Use Tull’s blue line','RDKBF'],['deck','Use the punch line','RKCF']]) if(line&&line!==f.line)
      add(id,name,{hours:0,group:'Patterns',hint:[...line].map(k=>stations[k][0]).join(' → ')},()=>{
        f.line=line
        c.log('The gang hangs '+line.length+' machines from the common shaft. You can still change the pattern.')
      })
    return
  }
  add('plan','Rearrange the line',{hours:0,group:'Shaft'},()=>{
    f.edit=true
    c.log('Set out up to eight machines in working order. The reels draw free cocoons. The vat dyes yarn blue. Use a flue after a hot machine to recover oil from the husks. Stock stays in the bins between shifts.')
  })
  if(!f.strike) for(const times of [1,2,3]) {
    const p=plan(f,times)
    add('run'+times,'Work '+times+(times===1?' pass':' passes'),{group:'Shaft',hours:times+1,
      disabled:!p.count?'Nothing can run with this stock.':times===3&&!coalition(f)&&f.cardKind!=='trade'?'Bring a delegate into the union first or earn a skilled bench card.':p.hit,
      hint:(finished(p)?due(c,wage(f))+' coins. ':'Preparation only. ')+report(p)+payrollHint(f,p)
    },()=>shift(c,p,times))
  }
  add('book','Read the shift book',{hours:0,group:'Shaft'},()=>{
    const heat=f.black?.end==='relays'?'The relief crew cools the shaft to zero before each pass.':'Heat starts at zero each shift, carries through all passes and can’t go below zero.'
    c.log('The belt turns once per pass, left to right. Each machine works once and puts its goods into the common bins at once. If short it sits idle. '+heat+' The governor refuses unsafe runs.\n\nPay per shift requires a bolt, flag, card or lace. Aim for a blue shift ending cold without skips to win Tull. The night school offers a prize for three passes like that producing at least three flags and three plain bolts together. Stockpiling is legal.')
  })
  if(!f.jacket) {
    for(const [id,cost] of [['copper',{iron:1,oil:1}],['wax',{fenWax:1}]]) if(id==='copper'||c.has('fenWax')) add(id,'Seal the water jacket with '+(id==='wax'?'rush wax':'iron'),{group:'Shaft',cost,hint:'Raise the heat limit from '+heatLimit(f)+' to '+(heatLimit(f)+2)+'.'},()=>{
      f.jacket=true
      c.xp('craft',2)
      c.log('You find the leak by the pale colony of mushrooms in the hold. The last mushroom vanishes with a fat little pop. The bell now allows '+heatLimit(f)+' degrees.')
    })
  }
  if(!(f.end && f.deal[3])) for(const [i,name] of delegates.entries()) if(f.signed[i]||f.lead===i) {
    const on=f.lead===i
    add('lead'+i,on?'Give '+name+' a break':'Put '+name+' in charge',{group:'Crew',hours:0,hint:on?'Return to house settings.':help[i]},()=>{
      f.lead=on?-1:i
      c.log(on?name+' heads for the coffee urn.':name+' takes the board and changes the settings. '+help[i])
    })
  }
}

const clauses=f=>f.deal.flatMap((on,i)=>on?[deals[i][0]]:[]).join(', ')||'None'
const price=f=>3* f.deal.filter(Boolean).length+(f.deal[3]?1:0)
const votes=f=>f.signed.reduce((n,on,i)=>n+Number(on&&f.deal[i]),0)
const mandate=f=>votes(f)<2?'Include the demands of two signed delegates.':f.deal[3]&&coalition(f)<3?'A board requires all three unions.':''
const moves=[
  ['A cart of new hands from the harbour','Io can get them to turn round.'],
  ['A physician certifying the steam harmless','Tull can contest the certificate.'],
  ['A leaflet claiming the strike is over','Nera can print the correction.'],
  ['A court levy on the kitchens','Two meals fall due instead of one.']
]
function status(f) {
  const group=delegates.map((d,i)=>d+(f.signed[i]?(f.deal[i]?' votes yes':' votes no'):' absent')).join(' · ')
  if(f.end) return 'Agreement — '+clauses(f)+'. '+group+'.'
  const line='Your bill — '+clauses(f)+'. Needs '+price(f)+' pressure and two yes votes. '+group+'. Meals '+f.food+'.'
  if(!f.strike) return 'Gather two delegates, add their clauses and walk out. '+line
  const next=moves[f.round%4]
  return line+'\n\nRound '+(f.round+1)+' · pressure '+f.power+' · '+next[0]+'. '+next[1]+' Only a picket action advances the dispute.'
}
const costRound=f=>f.round%4===3?2:1
function advance(c,points,story,met=false) {
  const f=c.f, move=f.round%4
  f.food-=costRound(f)
  if(move!==3 && !met) {
    points--
    story+=' '+[
      'A few of the new hands get through. A pulley starts to squeal.',
      'Clean linen and a cut-glass stethoscope carry the day. The doctor never takes the stairs up to the vats.',
      'In the almshouse a woman burns her strike apron before she hears the news.'
    ][move]+' Lose one pressure.'
  }
  f.power+=points
  f.round++
  c.xp('heart',2)
  c.log(story+' Pressure now '+f.power+'. Meals left '+f.food+'.')
}
function sign(c,i,key,line) {
  const f=c.f
  f.started=true
  f.signed[i]=true
  f.deal[i]=true
  if(key) f[key]=true
  c.xp('heart',2)
  if(coalition(f)>=2)c.mark('union','United the trades of the Ninth Daughter')
  c.log(line+' '+delegates[i]+' signs for “'+deals[i][0]+'”. You can put this delegate in charge of the shaft. '+help[i])
}
function end(c,id) {
  const f=c.f
  f.end=id
  f.strike=false
  c.xp('heart',3)
  c.mark('treaty','Settled the dispute at the Ninth Daughter')
  if(f.deal[3]) c.mark('board','Won an elected mill board')
  if(f.black?.end==='boss'&&id==='accept') {
    c.give('silkFlag')
    c.log('Venn insists you hand out the first wage packets yourself. A man in the queue wipes his palm on the seat of his trousers before he touches yours. He is the one who took you in when you had nowhere to sleep.\n\nThe hands get '+clauses(f)+'. As option holder you may still collect your rents on the back stair. The rent comes out last.'+(f.deal[3]?' The new directors give you the end chair. One has already arranged to sublet it.':''))
  } else if(f.black?.end==='closed'&&id==='accept') {
    c.give('silkFlag')
    c.log('“Nobody new. Nobody comes in here unless they know somebody who’s already in.” They make the crowd repeat it all the way to the coat hooks. An old man at the far end who cannot speak the language repeats the sounds. The roll shuts. Terms for those inside — '+clauses(f)+'.')
  } else if(id==='buyout') {
    c.give('coin',16)
    c.mark('buyout','Took the factor’s private terms')
    c.log('Venn counts sixteen silver pieces into your hand under the table. “I should have done this on the first day.”\n\nThe first cheer goes up when they read out the new rate. Five coins a finished shift. A woman at the back calls for quiet so they can hear the rest.\n\nTwo constables carry the soup urn away.')
  } else {
    c.give('silkFlag')
    c.log((f.deal[3]?'They take the seven brass chairs out of the counting house and put them on the street. The meeting runs until dawn. By then a flower seller has rented out five of the chairs. The board’s first act is to put her in charge of the books.':'Venn wipes his pen on his cuff. The room is so quiet you can hear a mouth open to shout before the whole house goes up.')+
      ' The terms go up over the gate — '+clauses(f)+'. They give you the flag from the front of the march.'+
      (coalition(f)>votes(f)?' At the back of the hall one delegation quietly collects its coats.':''))
  }
}
function provisions(c,add) {
  const f=c.f
  if(f.food>=12) return
  for(const [id,n,what] of [['bread',2,'bread'],['fish',3,'fish'],['coin',2,'potatoes']]) {
    if(id!=='coin'&&!c.has(id)) continue
    add('feed'+id,'Fill the pot with '+what,{group:'Strike kitchen',cost:{[id]:id==='coin'?3:1},hint:'Add '+n+' meals, up to 12.'},()=>{
      f.food=Math.min(12,f.food+n)
      c.log('At the back of the queue two sisters pass a baby from one to the other as they advance. Both need a free hand to eat. '+f.food+' meals set by.')
    })
  }
  if(f.bins.bolt>=2) add('canteen','Trade two bolts for stew',{group:'Strike kitchen',hint:'Three meals, up to 12.'},()=>{
    f.bins.bolt-=2
    f.food=Math.min(12,f.food+3)
    c.log('The widow who keeps the cookshop wants to know whether white silk will take a black dye. You promise to find out.')
  })
  if(f.strike) add('soup','Work the street kitchen',{hours:4,group:'Strike kitchen',hint:'Add one meal. No picket round passes.'},()=>{
    f.food++
    c.xp('heart')
    c.log('You go round the stalls at closing time and come back with a mountain of peelings. The stockpot keeps its secrets.')
  })
}
function hall(c,add) {
  const f=c.f
  if(f.end) {
    if(!f.minutes) add('minutes','Read the first pay report',{},()=>{
      f.minutes=true
      c.log([
        f.deal[0]?'Io buys a whole roast chicken. At the boarding house she eats the skin first, as she always said she would.':'Io still gets a little red ticket for the days the drive belt breaks. They have papered half the privy with the tickets.',
        f.deal[1]?'Tull starts sleeping in a bed again. For a long while he could only sleep sitting up.':'Tull sends his little brother back to the seminary. “I want you to be able to sing at forty.”',
        f.deal[2]?'Nera takes her mother’s initials off the backs of the cards and puts them on the front.':'Nera ties a black thread round her thumb every morning before she gives the day’s drawings away.'
      ].join('\n\n'))
    })
    if(f.end==='buyout'&&!f.repaid) add('repay','Buy the soup urn back',{cost:{coin:16},hint:'Spend Venn’s payment to get the kitchen its urn back. Receive four loaves. The mill terms are final.'},()=>{
      f.repaid=true
      c.give('bread',4)
      c.xp('heart',2)
      c.log('The children put a hat on the urn and parade it twice around the square. Nobody invites you.\n\nThere are four warm loaves on your step when you get back. The cook has wrapped them in the ballot papers. Every little square is empty.')
    })
    return
  }
  if(!f.strike) {
    if(!f.signed[0]) {
      add('io','Give Io two bolts for shrouds',{group:'Delegates',disabled:f.bins.bolt<2?'Make two plain bolts on the shaft.':undefined},()=>{
        f.bins.bolt-=2
        sign(c,0,'shrouds','Io tears the silk lengthwise. “The burial club lets the family choose the colour, then it’s three pennies extra for white. Imagine.” She cuts one shorter piece and pays a woman to carry it round the corner.')
      })
      if(f.shifts>=2 || c.rank('heart')>=3||f.cardKind==='poor') add('rent','Testify about waiting wages',{group:'Delegates',hours:2},()=>{
        sign(c,0,'rents','You read out the hours the reelers spent waiting for an engineer to arrive. “They lock us in,” says Io. “Pay starts when the shaft goes round.” A landlady in the gallery gets up and tears a page from her rent book.')
      })
    }
    if(!f.signed[1]) {
      add('tull','Show Tull a cold shutdown',{group:'Delegates',disabled:!f.clean?'Use a vat, skip no bays, finish at zero heat. Try a second flue with a spare husk.':undefined},()=>{
        sign(c,1,'steam','Brother Tull worked his way through the lower orders of the priesthood by dyeing altar cloth. He needs two breaths now to say Amen. He holds the tally up like the Host. “They knew we could do this.”')
      })
      if(c.has('fenWax') || c.done('fen:lamps')) add('filter','Fit a fen filter to Tull’s mask',{group:'Delegates',cost:c.done('fen:lamps')?{}:{fenWax:1}},()=>{
        sign(c,1,'filter','Rush wax melts at the heat of a bad vat. It drips down a tube and stops a red wheel. It stops before Tull gets both feet through the door. Three men follow him back out.')
      })
    }
    if(!f.signed[2]) {
      add('nera','Return two cards to Nera',{group:'Delegates',disabled:f.bins.card<2?'Use Reel → Indigo vat → Card punch twice.':undefined},()=>{
        f.bins.card-=2
        sign(c,2,'cards','The two flowers look identical until Nera runs a sewing needle through them. “One made by Mam. One by me. They paid him for both.” She points to a shield painted on the opposite wall. A unicorn rampant, long since dead.')
      })
      if(f.brief) add('evidence','Show Nera the ninth signature',{group:'Delegates'},()=>{
        sign(c,2,'seen','“Then she did keep it,” Nera says. Her mother’s handwriting is an impatient scrawl, a whole petition written somewhere between the first turn of the wheel and the second.')
      })
    }
    add('call','Call a stoppage',{group:'Mandate',disabled:mandate(f)||(!f.food?'Stock the kitchen first.':''),hint:'Halt all production. Picket rounds consume meals. You can stand down and try again.'},()=>{
      f.strike=true
      f.started=true
      f.power=Number(!!f.brief && f.case!=='paid')+Number(coalition(f)===3)+Number(f.case==='free')*2+firstStrike(c)
      f.round=0
      f.used=[]
      c.mark('strike','Stopped all eight bays at Lorn')
      c.log('A little hammer comes down on the main clutch. From end to end of the street the canaries start singing. No one knew there were so many. Starting pressure '+f.power+'. Meet Venn at the counting house to settle.')
    })
  } else picket(c,add)
  if(coalition(f)) for(const [i,[title,hint]] of deals.entries()) {
    add('demand'+i,(f.deal[i]?'Drop ':'Demand ')+title.toLowerCase(),{group:'Bill of terms',hours:0,hint:(i===3?'4':'3')+' pressure. '+hint},()=>{
      f.deal[i]=!f.deal[i]
      c.log((f.deal[i]?'A new line in blue.':'A long stroke in red.')+' The bill now reads “'+clauses(f)+'”. '+votes(f)+' yes votes.')
    })
  }
  provisions(c,add)
}
function picket(c,add) {
  const f=c.f
  const move=f.round%4
  const meal=costRound(f)
  const limit=f.food<meal?'Need '+meal+' meals.':''
  const hint=pts=>meal+' meal(s). +'+(pts-(move===3?0:1))+' pressure after the owner responds.'
  const round=(id,title,pts,story,disabled='',after=()=>{})=>add(id,title,{group:'Picket round',hours:3,hint:hint(pts),disabled:limit||disabled},()=>{
    after()
    advance(c,pts,story)
  })
  round('march','Walk the line',2,'The boots make a good sound on the paving stones. After a while a pair of dancing clogs strikes up a counterpoint.')
  if(move===3&&f.black?.end==='cover'&&!f.used.includes('writ')){
    add('writ','Send the bailiff to the old warehouse',{group:'Picket round',hours:3,hint:'Divert the levy. No meals spent. Gain two pressure. Once per stoppage.'},()=>{
      f.used.push('writ')
      f.round++
      f.power+=2
      c.xp('guile',2)
      c.log(insider(f.black,0)+' meets the bailiff at the corner. By the time anyone thinks to fetch a boat, every last mouth has been fed. Pressure now '+f.power+'. Meals left '+f.food+'.')
    })
  }
  round('parade','March under a woven flag',4,'The flag takes the wind with it. All down the river the grain barges swing at anchor, pointing upstream.',!f.bins.flag?'Need a flag in stock.':'',()=>f.bins.flag--)
  if(f.regatta && !f.used.includes('boats')) round('boats','Blockade the loading steps',5,'The widows tie their boats gunwale to gunwale across the loading steps and spend the afternoon discussing the merits of marriage.','',()=>f.used.push('boats'))
  if(f.gazette && f.bins.card) round('print','Print the accounts on a card',4,'Nera runs off a thousand copies in raised type. Now everyone knows why the pension box rattles when shaken.','',()=>f.bins.card--)
  if(move!==3 && f.signed[move] && !f.used.includes(move)) add('counter'+move,'Send '+delegates[move]+' to answer',{hours:3,group:'Picket round',hint:'One meal. +3 pressure. Once per stoppage.',disabled:limit},()=>{
    f.used.push(move)
    advance(c,3,[
      'Io recognises one of the new hands. They take their boots off together to compare scars. When the carts leave every bench is full.',
      'Tull hands the doctor a cold mirror from the washroom and asks him to hold it up to the breath of a dyer. As the drops roll down they leave the silver bare.',
      'Nera finds the spelling mistake in the word “victory”. She has the night school correct it in red on every door in Lorn.'
    ][move],true)
  })
  add('retreat','Return to work',{group:'Picket round',hint:'Give up all pressure. Keep members, supplies and demands.'},()=>{
    f.strike=false
    f.power=0
    c.log('The first through the gate turn round and hold it open for the others. Nobody crosses alone. Inside, the white dust lies like snow on everything you left behind.')
  })
}
function bargain(c,add) {
  const f=c.f
  if(!f.strike) return
  add('accept','Put the agreement to a vote',{group:'Bargaining',disabled:mandate(f)||(f.power<price(f)?'Need '+(price(f)-f.power)+' more pressure.':''),hint:'Final terms — '+clauses(f)+'. End the strike.'},()=>end(c,'accept'))
  if(!f.buy && f.round>0) add('buy','Hear Venn out in private',{group:'Bargaining'},()=>{
    f.buy=true
    c.log('“It is an error to suppose I have no sympathy with the hands,” Venn tells you. “I spend half my life at the mercy of a committee.” He offers to cover your expenses. Sixteen coins if you settle for the pay floor alone. No vote.')
  })
  if(f.buy) add('buyout','Take sixteen coins to end the strike',{group:'Bargaining',hint:'Final. Skip the vote. Finished shifts pay five coins. Give up closed vats, pattern rights and the elected board.'},()=>{
    f.deal=[true,false,false,false]
    end(c,'buyout')
  })
  if(!f.used.includes('coffer')) add('coffer','Underwrite the vats with two oil',{group:'Bargaining',disabled:!f.deal[1]?'Demand closed vats.':f.bins.oil<2?'Need two oil from the flues.':'',hint:'Once per strike. Gain two pressure.'},()=>{
    f.used.push('coffer')
    f.bins.oil-=2
    f.power+=2
    c.log('Venn measures your oil by holding it up to a portrait of his father. The old gentleman’s nose marks the halfway point. “I can put that under maintenance.” Two more pressure.')
  })
}

// The court only hears two speakers. Evidence can be collected in either
// adventure. Once recorded, testimony survives the departure of a witness.
const facts=['copy','theft','profit']
const witnesses={
  ear:['Venn’s paid ear',[1,2],'“Here’s what I got for each name off the roll. Now look at what he got.” Both columns start with the same name. At the foot of one is the price of a pair of shoes. At the foot of the other is a house.'],
  io:['Io',[1],'“I stood at the gate to count them in. Nine mourners. I sewed nine pockets shut at the families’ request. Tell me where the dead kept their voting pennies.”'],
  tull:['Tull',[0,2],'Tull sets down eight squares of silk. Each in turn says “Aye” as the hot iron crosses it. The ninth says, in an altogether different voice, “Post one penny to the account of Mr Venn.”'],
  nera:['Nera',[0,1],'Nera fastens her mother’s old cuff to the reader. The loom has been taking an impression of every hand on the breast beam. “She signed her name once, to collect a week’s pay. There are eight copies of it in the poll.”'],
  porter:['The tally porter',[2],'The porter reads the coal bills in a small flat voice. On every page a little less coal, a little more money for Mr Venn. “Carried it in the same buckets, sir.”'],
  hobb:['Speaker Hobb',[1,2],'Hobb calls her roll from memory. The thieves have registered a whole ward of drowned families. Their dividends pay for the ink that strikes their descendants off the rolls.'],
  cook:['The copper cook',[0,1],'The cook does the voices of all nine petitioners. Then it does them again in the voices on the punched silk. There are no cooks on the bench. The difference is plain even so.'],
  pearl:['A talking pearl',[0,2],'The pearl has been listening inside the payroll drum. Over and over it repeats a single sentence. “As many as you can make. One penny each.”']
}
const testimony=f=>facts.map((word,i)=>f.bench.some(k=>witnesses[k][1].includes(i))?word:'missing '+word).join(' · ')
function trial(c,add) {
  const f=c.f
  if(!f.brief || f.case) return
  const available=[
    ...delegates.map((d,i)=>f.signed[i]&&d.toLowerCase()),
    f.porter&&'porter', f.hobb&&'hobb', c.done('fen:choir')&&'cook', c.has('fenPearl')&&'pearl', f.black?.end==='cover'&&'ear'
  ].filter(Boolean)
  for(const who of available) if(!f.bench.includes(who)) {
    const [name,proof,text]=witnesses[who]
    add('seat'+who,'Call '+(who==='ear'?insider(f.black,0)+', ':'')+name,{group:'Two witness seats',disabled:f.bench.length===2?'Clear the seats to change witnesses.':'',hint:'Proves '+proof.map(i=>facts[i]).join(' and ')+'.'},()=>{
      f.bench.push(who)
      c.log(text+' The clerk reads back the record. '+testimony(f)+'.')
    })
  }
  if(f.bench.length) add('reset','Dismiss the witnesses',{hours:0,group:'Two witness seats'},()=>{
    f.bench=[]
    c.log('The clerk pulls a fresh sheet over the frame.')
  })
  add('judgment','Ask the court to void the toll',{group:'Ninth Ward petition',hours:2,
    disabled:testimony(f).includes('missing')?'Prove copying, theft and profit with two witnesses.':'',
    hint:'Public judgment. End the fraud and receive a deed. +3 pressure if on strike.'},()=>{
    f.case='free'
    c.give('silkDeed')
    c.mark('free','Freed the ninth ward of Candle Fen')
    if(f.strike) f.power+=3
    c.xp('lore',3)
    c.log('The verdict is written on something very like a piece of toast. A little dog in a silk coat eats it. “Entered into law,” says the clerk. The ninth ward of Candle Fen belongs to its inhabitants, living or dead. The poll must be taken again.'+
      (f.bench.includes('hobb')?' Hobb announces the first election will begin as soon as they can get her niece to hold the baby.':' Your name is entered on a deed of passage. Show it to the Parliament at the Lashings.'))
  })
}
function forgery(c,add) {
  const f=c.f
  if(c.at==='silkLoft') {
    if(!f.brief) add('read','Match the card to the flag',{disabled:missing(f.bins,{card:1,flag:1})?'Need one card and one flag in the bins. Run the punch and blue patterns.':'',hint:'Use both to examine the ninth hole.'},()=>{
      f.bins.card--;f.bins.flag--
      f.brief=f.started=true
      c.mark('brief','Found the votes in the hem')
      c.xp('guile',2)
      c.log('You pass a card across the hem. A hundred little mouths open and shut in the cloth. “Aye,” they say. “Aye aye aye.”\n\nBetween the lines in Nera’s mother’s hand, “To whom it may concern, I never voted to sell the ninth ward of Candle Fen. I have never so much as seen the place.” Under it, eight hundred signatures. All hers.\n\nAn old proclamation permits absent voters to send a trained object in their place. Each vote for a sale earns the factor a penny in perpetuity. At the Last Court you can challenge the poll. At the counting house you can follow the money.')
    })
    if(f.brief&&!f.case) add('blank','Teach the flags to abstain',{hours:3,disabled:f.bins.lace<1?'Splice a card and a plain bolt into one lace.':'',hint:'Final. Spend a lace to undo the poll quietly. Make a reusable wind pattern.'},()=>{
      f.bins.lace--
      f.case='blank'
      c.mark('blank','Wove the right to abstain')
      c.give('silkFlag',2)
      c.xp('craft',3)
      c.log('You sew a little circle of lace round the place where the tongue would be. At the next reading every flag whistles. The audience join in. By the time the clerk calls for order nobody remembers what the question was.\n\nAt night a figure in a black coat comes to take away the plates. You never find out who paid him. A pattern for whistling silk stays in the loft.')
    })
    if(f.case==='blank' && f.bins.card) add('whistle','Whistle a wind into a card',{hours:2,hint:'Turn one card into a wind flag.'},()=>{
      f.bins.card--;c.give('silkFlag')
      c.log('The first note is hard to make with dry lips. The next comes from the cloth itself.')
    })
  }
  if(f.brief&&!f.case) {
    if(c.at==='silkOffice') {
      if(!f.porter) add('porter','Follow the coal buckets',{hours:2},()=>{
        f.porter=true
        c.give('coin',1)
        c.xp('guile')
        c.log('A coal porter takes an empty bucket upstairs and comes down leaning sideways. He opens his fist. Eight hundred pennies, each stamped with the mark of the Fen. He gives you one to put his name down for the hearing.')
      })
      add('paid','Sell the petition to Venn',{hint:'Final. Take 25 coins. The toll stays and the court case ends.'},()=>{
        f.case='paid'
        c.give('coin',25)
        c.mark('paid','Sold the ninth ward petition')
        c.log('“Of course we made too many. That’s what a factory is for.” Venn eats the petition in little wet strips while you count out your money. On the stairs you hear a child teaching a handkerchief to sing.')
      })
    }
    if(c.at==='fenRafts'&&!f.hobb) add('hobb','Ask Hobb for the ninth ward roll',{hours:2},()=>{
      f.hobb=true
      c.xp('heart',2)
      c.log((c.done('fen:compact')?'Hobb knows you by your step on the planks. ':'Hobb makes you take off your boots and sit very still. ')+
        '“They petitioned for a new ward on the lake bed. Property owners only. I wondered who on earth would go down there to vote.” She pours a little tea through a crack in the raft. “Well, they’ve a right to know.” She will come to court.')
    })
    if(c.at==='court') trial(c,add)
  }
  if(f.case==='free'&&c.at==='fenRafts'&&!f.roll) add('roll','Present the deed to the Lashings',{hours:2},()=>{
    f.roll=true
    c.give('fenPearl')
    c.give('fenWax',2)
    c.log('The returning officer lowers the box on a long line. It comes up full of little shells, each bearing a distinct mark. By a narrow majority the new ward votes to keep the name of the old one. Your fee comes up in the second bucket.')
  })
}
function stockroom(c,add) {
  const f=c.f
  for(const [id,title,cost,hint] of jobs) if(!f[id]) {
    const short=missing(f.bins,cost)
    add(id,title,{group:'Mill orders',hint,disabled:short?'Still need '+short+'.':''},()=>{
      spend(f.bins,cost)
      f[id]=true
      c.xp('guile',2)
      c.give('coin',4)
      if(id==='infirmary') f.food=Math.min(12,f.food+4)
      c.log({
        infirmary:'The infirmarian holds a sheet up to the light to make sure the angels can see through. Your name goes on a little brass bed in the gatehouse.',
        regatta:'Half the widows are still married. This is thoroughly explained to you three times. You understand a little less with each telling. They agree to come out with the hands.',
        gazette:'The press is small enough to fit on a kitchen table. For the first edition Nera sets a picture of a rabbit, ears up. A man in the front row touches the ears and bursts out laughing.',
        veil:'The mayor intends to have his wake before he dies. “Otherwise I shall never know who to cut out of the will.” He signs your river licence on the back of a hymn sheet.'
      }[id]+' Four coins in hand.')
    })
  }
  for(const [k,id,title] of [
    ['flag','silkFlag','Sign out a wind flag'],['lace','silkLace','Sign out surgeon’s lace'],
    ['bolt','cloth','Cut a bolt for cloth'],['oil','oil','Bottle flue oil']
  ]) if(f.bins[k]) {
    const fee=(k==='lace'||k==='flag')&&!(f.end&&f.deal[2])
    add('take'+k,title,{group:'Warehouse',hours:1,cost:fee?{coin:2}:{},hint:'Spend one '+names[k]+' from the bins.'},()=>{
      f.bins[k]--;c.give(id)
      c.log({
        flag:'You have to sit on the package while the porter gets the string. The wind inside would very much like to go to sea.',
        lace:'The lace remembers the shape of a whole thing before it was cut. The surgeon’s instructions mention keeping it well away from bread.',
        bolt:'The worn end of a bolt makes a good length of cloth. The packers throw in a handful of pins.',
        oil:'A little cold oil off the flue. Smells of almond skins.'
      }[k])
    })
  }
}
function away(c,add) {
  const f=c.f
  if(c.has('silkLace')&&c.hp<c.maxHp) add('heal','Close a wound with surgeon’s lace',{hours:0,cost:{silkLace:1},hint:'Heal 12 health.'},()=>{
    c.heal(12)
    c.log('The threads seek the two edges of the wound. For a moment you see the blade moving backwards out of your flesh.')
  })
  const stops={free:'Lorn',quay:'Orr Ferry',coast:'Shingle Bay',fenMouth:'Oyster Steps'}
  if(stops[c.at]&&(c.has('silkFlag')||f.veil)) {
    for(const [k,title] of Object.entries(stops)) if(k!==c.at) {
      const local=f.veil && ![k,c.at].includes('fenMouth')
      if(local||c.has('silkFlag')) add('wind'+k,(local?'Take the launch to ':'Loose a flag to reach ')+title,{group:'Mill boats',cost:local?{}:{silkFlag:1},hours:local?1:0},()=>{
        c.move(k)
        c.log(local?'The boatman waves away your money and opens his book at the place his finger has been keeping.':'The wind escapes with a sound like a dog sneezing. You get both arms round the mast in time. A minute later the prow is slicing neatly into the mud of another bank.')
      })
    }
  }
}
const leads=f=>{
  if(f.case==='free'&&!f.roll) return 'Show the deed to Hobb at the Lashings.'
  if(f.brief&&!f.case) return 'Prove copy, theft and profit with two witnesses at the Last Court. Try the delegates, the coal porter or Hobb at the Lashings. Or settle at the loft or counting house.'
  return ''
}
const initial=()=>({
  bins:Object.fromEntries(Object.keys(names).map(k=>[k,0])),
  line:'RDPRDPF',shifts:0,lead:-1,drawing:'',food:2,
  signed:[false,false,false],deal:[false,false,false,false],
  power:0,used:[],round:0,strike:false,end:'',case:'',bench:[]
})
// A second supplier route. The mill can issue silk yarn directly to outside
// weavers, take their raw fibre or turn a tailor's order into a bargaining chip.
function outside(c,add) {
  const f=c.f
  if(c.at==='silkFloor'&&!f.edit&&!f.strike&&!f.valve) {
    const ready=c.rank('craft')+c.trait('focus')>=5||f.quick
    const help=c.rank('lore')+c.trait('sight')>=4||c.done('cloth:design')
    if(ready||help||f.shifts>=2)add('valve','Reset the boiler governor',{group:'Shaft',hours:help?1:3,cost:ready?{}:{iron:1},hint:'Permanently add one degree of safe heat. Craft and focus 5 save one iron. Lore and sight 4 or a hand-set draft save time.'},()=>{
      f.valve=true
      c.xp('craft',2)
      c.log('You put the lever over by hand while Tull reads the scale. The old stop on the drain valve had worn a flat on the shaft. A new seat lets the water run all the way out. The safe limit rises to '+heatLimit(f)+'.')
    })
  }
  if(c.at==='silkOffice') {
    if(c.done('cloth:dene')&&!f.dene&&!f.infirmary)add('dene','Present Dene’s linen order',{group:'Warehouse',hint:'Count two of the four bolts needed for Saint’s sheets.'},()=>{
      f.dene=true;f.bins.bolt+=2
      c.log('The stamp on the back of the bill is a heel print in blue ink. Dene has paid for two bolts from the ward chest.')
    })
    if(f.bins.yarn>=2)add('skeins','Reel off a pair of tram skeins',{group:'Warehouse',hint:'Take two yarn out of the bins for hand weaving.'},()=>{
      f.bins.yarn-=2;c.give('silkTram',2)
      c.log('You wind the soft silk on a frame the length of your forearm. The two hanks take up less space than a handkerchief.')
    })
    if(f.bins.blue>=2)add('organzine','Twist two blue into organzine',{group:'Warehouse',hint:'Turn two blue into two strong silk warps.'},()=>{
      f.bins.blue-=2;c.give('silkOrganzine',2)
      c.log('The indigo rubs off on the heel of your hand as you lay the ends together. Hard twisting gives the warp enough strength to stand the pull of the frame.')
    })
    const fibre=c.tagged('fiber').find(k=>c.item(k).tags.includes('silk')&&!c.item(k).slot)
    if(fibre&&!f.strike)add('deliver','Supply silk to the reelers',{group:'Warehouse',cost:{[fibre]:1},hint:'Add six yarn and two husks to the bins.'},()=>{
      f.bins.yarn+=6;f.bins.husk+=2
      c.log('Io weighs the bags before and after she empties them. Six yarn and two husks go down under your name.')
    })
  }
  if(c.at!=='silkHall')return
  if(f.strike&&!f.used.includes('tailors')&&(c.done('cloth:names')||c.done('cloth:drawer')||c.done('cloth:home')))add('tailors','Bring the outworkers to the hall',{group:'Picket round',hint:'Once per strike. Two pressure and two meals. No picket round passes.'},()=>{
    f.used.push('tailors')
    f.food=Math.min(f.food+2,12)
    f.power+=2
    c.log('The first woman to arrive is carrying a chair. The rest have brought a pot, enough spoons for the whole line and the address of every house still taking work from the factor. Pressure rises by two.')
  })
  if(f.end&&!f.apprentice) {
    add('prentice','Take on a paid learner',{group:'After the vote',hours:2,cost:c.done('silk:board')?{}:{coin:4},hint:'An elected board pays the four-coin entry fee. Open the workroom for a new hand.'},()=>{
      f.apprentice=true
      c.log('Io brings a lad named Rill. “He’s my cousin’s eldest. He can run a loom but he has trouble telling one blue from another. Don’t put him where that matters.” Rill has been carrying all his possessions in a folded newspaper since Tuesday.')
    })
  } else if(f.apprentice&&!f.lesson) {
    const skilled=c.rank('heart')+c.trait('speech')>=4
    add('lesson','Give Rill charge of the bins',{group:'After the vote',hours:skilled?2:5,hint:'Make a raised key for the labels. Heart and speech 4 speed the lesson.',disabled:f.bins.card<1?'Bring a punched card from the mill.':''},()=>{
      f.bins.card--;f.lesson=true
      c.xp('heart',3)
      c.give('silkRule')
      c.mark('lesson','Taught Rill to read the bins by touch')
      c.log('One hole for a cold blue. Two holes for a warm one. Rill takes the third sample apart with a needle and shows you the yellow woven into the edge. Neither of you had seen it. He gives you the first notched gauge he made. You agree on a wage above the gate rate.')
    })
  }
}
export default {
  id:'silk',title:'The Ninth Daughter',
  guide:{at:'free',text:'Arrange a silk line, organise the three trades and look into a disputed roll of voters.'},
  needs:['fen','path'],
  places:{
    silkStair:{name:'The Back Stair',links:['silkOffice','silkGate'],desc:'Pale dust falls between the steps on to the people waiting underneath. A small door at the height of your knee bears the letters A. V.'},
    silkGate:{name:'Ninth Daughter Mill',links:['free'],desc:'A narrow canal enters the mill on the third storey and comes out hot enough to boil an egg. Eight stone girls hold up the pediment. A place has been left for another.'},
    silkFloor:{name:'The Common Shaft',links:['silkGate'],desc:'A single belt, black and polished as a gentleman’s boot, runs the length of the floor. The reelers keep a box of dead moths for the city museum.'},
    silkHall:{name:'The Buttonhole',links:['silkGate'],desc:'Under a dress shop, behind a very convincing wall of drawers, the three trades keep a meeting room. A sliver of sky can be seen through the buttonhole of a velvet coat.'},
    silkOffice:{name:'The Counting House',links:['silkGate'],desc:'Venn the factor sits behind a counter made from the side of a ship. Once a year his staff sand it down and paint on a lower waterline.'},
    silkLoft:{name:'The Card Loft',links:['silkFloor'],desc:'Cards hang in pleated lengths from a hundred hooks. Hold one to the window and the eight daughters on the pediment vanish. A ninth stands where there was only light.'}
  },
  items:{
    silkKey:{name:'Counting key',slot:'charm',tags:'key official brass',traits:{speech:2},desc:'The key to Venn’s upstairs room. Recognised by the hands. Wearing it requires a six-coin bond before recruiting delegates.'},
    silkBelt:{name:'Gate captain’s belt',slot:'charm',tags:'belt uniform leather',traits:{guard:1},desc:'An extra coin each paid shift on gate duty. Starting a strike in uniform costs two pressure.'},
    silkFlag:{name:'Wind flag',tags:'flag silk textile marine',value:7,slot:'offhand',traits:{sail:2,speed:1},desc:'Stores one short gust. Sail instantly between Lorn, Shingle Bay, Orr Ferry and the Oyster Steps.'},
    silkLace:{name:'Surgeon’s lace',tags:'lace silk textile medicine',value:9,desc:'Draws a wound together. Heals 12 health without taking time.'},
    silkDeed:{name:'Ninth ward deed',tags:'paper deed document',desc:'A court order, very slightly chewed. Hobb at the Lashings will want to see this.'},
    silkRule:{name:'Rill’s notched gauge',tags:'tool wood',slot:'tool',traits:{focus:2,sight:1},value:9,desc:'Three raised notches. The first stands for cold blue.'},
    silkTram:{name:'Tram silk',tags:'yarn thread silk weft',value:4,desc:'Soft, lightly twisted weft silk from the Ninth Daughter.'},
    silkOrganzine:{name:'Blue organzine',tags:'yarn thread silk warp blue',value:5,desc:'Hard-twisted warp silk from the mill’s indigo vats.'}
  },
  init:initial,
  scene(c) {
    const f=c.f
    if(c.at==='silkGate') return f.end?'The terms of the settlement hang over the gate. '+clauses(f)+'.':
      f.strike?'The pickets at the Buttonhole are waiting for you. Venn will negotiate in the counting house.':
      (f.shifts?'The Buttonhole wants a delegate from each trade. At the counting house the factor pays for finished orders.':c.past==='field'?'Two coins a shift, including deductions. If they take you on as a hungry hand, the first envelope includes two loaves. One coin will come off each of the next two paid shifts.':c.past==='mill'?'The skilled bench has a place by the big end of the drive. A man you served time with at the works makes a sign to keep your mouth shut about your old rate.':'A notice offers two coins per finished shift on the Common Shaft. A porter sells places in the queue and keeps an eye on the back stair.')
    if(c.at==='silkStair')return passage(c)
    if(c.at==='silkFloor') return floorScene(f)+(assess(c)?'\n\n'+assess(c):'')
    if(c.at==='silkHall') return status(f)+(!f.end&&!f.strike&&firstStrike(c)?' Starting adjustment '+firstStrike(c)+' pressure.':'')
    if(c.at==='silkOffice') return 'Stock — '+measures(f.bins)+'.'+(f.strike?'\n\n'+status(f):'')
    if(c.at==='silkLoft') return 'Stock — '+measures(f.bins)+'. '+leads(f)
    if(c.at==='court'&&f.brief&&!f.case) return 'The ninth ward suit. Seats '+(f.bench.map(k=>witnesses[k][0]).join(', ')||'empty')+'. Record — '+testimony(f)+'. Delegates, Hobb at the Lashings and the coal porter in the counting house can testify.'
  },
  actions(c,add) {
    const f=c.f
    outside(c,add)
    privateList(c,add)
    if(c.at==='silkGate'&&f.infirmary&&c.hp<c.maxHp) add('bed','Rest in the infirmary',{hours:2,hint:'Restore all health.'},()=>{
      c.heal(c.maxHp)
      c.log('A sister walks down the row tipping a spoonful of warm milk into every open mouth. You sleep through the whistle.')
    })
    if(c.at==='silkFloor') floor(c,add)
    if(c.at==='silkHall') hall(c,(key,label,opts,run)=>add(key,label,opts.group==='Delegates'&&unionHold(c)?{...opts,disabled:unionHold(c)}:opts,run))
    if(c.at==='silkOffice') {
      bargain(c,add)
      stockroom(c,add)
    }
    forgery(c,add)
    away(c,add)
  },
  journal(c) {
    const f=c.f
    const note=f.strike?'Pressure '+f.power+'/'+price(f)+'. Picket at the Buttonhole. Settle in the counting house.':
      !f.end&&(f.shifts||f.started)?'Organise two trades at the Buttonhole in Lorn. '+coalition(f)+'/3 signed.':''
    return [note,leads(f)].filter(Boolean).join(' ')||undefined
  },
  tests:tests()
}

function tests(){
  const a=(...ids)=>ids.map(k=>k.startsWith('@')?'go:'+k.slice(1):'silk:'+k)
  const line=pattern=>a('plan','clear',...[...pattern].map(x=>'fit'+x),'done')
  const gate=a('@green','@market','@quay','@free','@silkGate')
  const floor=[gate,'go:silkFloor']
  const to=place=>a('@silkGate','@silk'+place)
  const all=[floor,a('book','run2','plan','sky','fitF','done','run1','plan','deck','done','run2'),to('Hall'),a('io','tull','nera')]
  const brief=[floor,a('run1','plan','sky','done','run2','plan','deck','done','run2','@silkLoft','read')]
  const night=[gate,'go:silkStair',{id:'silk:tally',answer:'Laurel'},a('@silkGate','@silkFloor','run2','plan','sky','done','run1','run1','plan','deck','done','run1','run1','@silkGate','@silkStair')]
  const identify=names=>names.map(i=>a('person'+i,'trace','closefile'))
  const known=j=>c=>'silk:person'+c.f.black.people.findIndex((x,i)=>x.proof&&c.f.black.secret[i]===j)
  const cover=[night,identify([0,1,2]),'silk:cover']
  const gatekeepers=[night,identify([0,1,2]),to('Floor'),a('run1','run1'),to('Stair'),known(1),a('lever','closefile'),known(0),a('wire','closed','ratefull'),to('Floor'),Array(5).fill('silk:run1')]
  const vote=[gatekeepers,to('Hall'),a('rent','tull','nera','demand3','call','counter0','counter1'),to('Office'),a('coffer','accept'),to('Hall'),a('prentice','lesson')]
  return [
    {name:'Full rent outlasts a public vote',steps:[vote,to('Floor'),'silk:run3'],check:c=>c.f.black.debt===5&&c.f.black.saved===45&&c.f.black.end==='closed'},
    {name:'The second shift opens the drains',steps:[vote,to('Stair'),'silk:relays',to('Floor'),line('RKCKC'),'silk:run3'],check:c=>c.done('silk:relays')&&c.f.black.end==='relays'&&!c.f.black.saved&&!c.f.black.debt&&c.f.bins.card===18},
    {name:'A cut and a complaint on the same shift',steps:[night,identify([0,1,2]),to('Floor'),a('run1','run1'),to('Stair'),known(2),'silk:lever',to('Floor'),Array(3).fill('silk:run1')],check:c=>c.f.black.smoke===6&&c.done('silk:burnt')},
    {name:'dismissed captain cannot hand over the gate',steps:[night,a('person0','lever','wire','person1','wire')],check:c=>c.f.black.people[0].dismissed&&!c.f.black.people[0].lever&&!!gateBlock(c.f.black)},
    {name:'back stair kitchen with an empty pot',steps:[cover,to('Hall'),a('rent','nera','call','counter0','march','soup','counter2','writ'),to('Office'),'silk:accept'],check:c=>c.done('silk:cover')&&c.done('silk:treaty')&&!c.f.food&&c.f.power===9},
    {name:'the informer takes the stand',steps:[cover,to('Floor'),a('run1','@silkLoft','read','@silkFloor'),to('Hall'),a('evidence','@silkGate','@free','@court','seatear','seatnera','judgment')],check:c=>c.done('silk:free')&&!c.f.porter&&!c.f.black.saved},
    {name:'millwright first envelope',steps:['path:past','path:pastmill',floor,'silk:run1','silk:run3'],check:c=>c.f.cardKind==='trade'&&c.f.bins.yarn===3},
    {name:'field first envelope',steps:['path:past','path:pastfield',floor,'silk:run1','silk:run1'],check:c=>c.count('bread')>=4&&c.count('coin')===15&&c.f.advance===1},
    {name:'gate uniform',steps:['path:past','path:pastsiege',floor,'silk:run1','wear:silkBelt','silk:run1'],check:c=>c.count('coin')===17},
    {name:'purchase the gate',steps:['path:past','path:pastcell','path:trainguile','path:takebarter',night,identify([0,1,2]),known(1),'silk:wire','silk:boss','silk:ratefull',a('@silkGate','@silkFloor'),Array(5).fill('silk:run1'),a('@silkGate','@silkStair','box','purge')],check:c=>c.done('silk:purge')&&c.f.black.sign==='Laurel'&&c.f.black.saved===0},
    {name:'exposed on the wall',steps:[gate,a('@silkStair','tally','person0'),Array(6).fill('silk:payslip')],check:c=>c.done('silk:burnt')},
    {name:'Rill and the payroll',
      steps:[all,a('feedbread','call','counter0','counter1','counter2'),to('Office'),'silk:accept',to('Floor'),'silk:run3','silk:run1',to('Hall'),a('prentice','lesson'),'wear:silkRule',to('Floor'),'silk:valve',to('Office'),'silk:skeins'],
      check:c=>c.done('silk:lesson')&&c.has('silkTram',2)&&c.f.valve},
    {name:'three unions and the board',
      steps:[all,a('feedbread','feedbread','demand3','call','counter0','counter1','counter2','march'),to('Office'),a('coffer','accept'),to('Hall'),'silk:minutes',to('Floor'),'silk:run1'],
      check:c=>c.done('silk:board')&&c.f.bins.card===2&&c.f.end==='accept'},
    {name:'cold mixed run',
      steps:[all,to('Floor'),a('lead1'),line('RDPRDKBF'),a('plan','save','turn','undo','restore','done','run3')],
      check:c=>c.done('silk:master')&&c.f.bins.flag===4},
    {name:'return and resettle',
      steps:[all,a('demand1','call','retreat','call','march'),to('Office'),a('buy','buyout'),to('Hall'),a('repay','minutes')],
      check:c=>c.done('silk:buyout')&&c.f.repaid&&!c.f.deal[1]},
    {name:'two seats and the Fen poll',
      steps:[brief,a('@silkFloor'),to('Hall'),a('evidence'),to('Office'),a('porter','takeflag','@silkGate','@free','windfenMouth','@fenLock','@fenRafts','hobb'),'fen:cut',a('@fenLock','@fen','@woods','@green','@market','@quay','@free','@court','seatporter','reset','seathobb','seatnera','judgment','@free','@vine','@green','@woods','@fen','@fenLock','@fenRafts','roll')],
      check:c=>c.done('silk:free')&&c.has('fenWax',3)&&c.has('fenPearl')},
    {name:'the court intervenes in a live strike',
      steps:[brief,'go:silkFloor',to('Hall'),a('rent','evidence','call','march','@silkGate','@free','@court','seatio','reset','@free','@silkGate','@silkOffice','porter','@silkGate','@free','@court','seatnera','seatporter','judgment','@free','@silkGate','@silkHall','soup','parade'),to('Office'),'silk:accept'],
      check:c=>c.done('silk:free')&&c.done('silk:treaty')&&c.f.power===8},
    {name:'a newspaper from the picket line',
      steps:[all,to('Floor'),a('lead2','run3'),line('S'),a('run1'),to('Office'),'silk:gazette',to('Hall'),a('feedcoin','demand0','call','print','counter1'),to('Office'),'silk:accept'],
      check:c=>c.f.gazette&&c.done('silk:treaty')&&!c.f.deal[0]},
    {name:'a silent settlement',
      steps:[brief,'go:silkFloor',line('RKCFSS'),a('run1','@silkLoft','blank')],
      check:c=>c.done('silk:blank')&&c.has('silkFlag',2)},
    {name:'a quiet sale',
      steps:[brief,'go:silkFloor',to('Office'),a('paid','takebolt','takeoil')],
      check:c=>c.done('silk:paid')&&c.has('coin',37)&&c.has('oil')&&c.has('cloth')},
    {name:'the river unions',
      steps:[all,to('Floor'),a('plan','sky','done','run2','plan','house','done','run1'),to('Office'),a('infirmary','regatta'),to('Hall'),a('call','boats','counter1','counter2'),to('Office'),'silk:accept'],
      check:c=>c.done('silk:treaty')&&!c.done('silk:board')&&c.f.regatta},
    {name:'wax and wharves',
      steps:[a('@green','@woods','@fen','@fenLock','@fenRafts'),'fen:cut',a('@fenLock','@fen','@woods','@green','@vine','@free','@silkGate','@silkHall','filter'),to('Floor'),a('run2','plan','deck','done','run3','run3'),line('SSS'),a('run1','plan','sky','done','run2'),to('Office'),a('veil','@silkGate','@free','windcoast')],
      check:c=>c.f.filter&&c.at==='coast'&&c.f.veil}
  ]
}
