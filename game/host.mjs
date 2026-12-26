// hostYard off court. hostPennon (commission), hostDrum (victory), hostPass (compact).
// host:pupils brings in lists:teacher. host:peace covers host:compact, host:fraud
// or host:victory. host:ward / host:recall settle a military victory and
// determine whether a household can call a sentry or use Nel's silent drill.
// host:marshal, hostBaton for three distinct front-line wins. host:register,
// hostBook for clearing the receiving tent. After peace, an outstanding
// eviction can be settled during its homecoming using a witness or coin.
import * as command from './host/command.mjs'
import * as roll from './host/roll.mjs'
import * as parade from './host/parade.mjs'
// The iron rookery uses host:flight / host:postrelay / host:postmirror
// in the upside war. From there banner:bird and bannerDrum open new tactics.
import * as post from './host/post.mjs'
import * as stove from './host/stove.mjs'
const districts={
  field:{name:'Muster Field',links:['marsh','mill','hill'],terrain:'plain',food:2,pay:2,
    desc:'Warm mud. Women are making the camp in the order they remember from childhood. The trench around the officers’ tent describes the outline of a much grander tent.'},
  marsh:{name:'Lark Marsh',links:['mill','lock'],terrain:'water',food:2,pay:0,
    ask:'Venn the eel reeve offers the marsh boats if you redeem their nets from the broker. The broker, for his part, offers you the entire village for the price of a company of men.',
    bargain:['Redeem the nets',5,0,'Venn waves a rolled mortgage. The fleet takes a full hour to emerge from the reeds. The last boat carries a little load of grave goods for a man at Long Lock.'],
    levy:['Buy the village',1,0,'The broker gives you a door key with a wooden girl on the end. “You’ll want that if they lock themselves in again.”'],
    desc:'The stilt houses all have little barnacles on their doorsteps. Venn tells you there used to be salt water here, before the first king took against the sea.'},
  mill:{name:'Flour Hall',links:['hill','square'],terrain:'plain',food:3,pay:0,
    ask:'A row of bakers’ wives block the door of the Hall. Somebody sold the winter seed as flour. They would like it replaced. Behind them the great wheel is turning, slowly, in the wrong direction.',
    bargain:['Replant the winter wheat',0,6,'With the first handful you hear a sound like rain. The mill is vomiting up the stolen seed. The women have seen a reversal before. They stand clear of the stones.'],
    levy:['Turn out the bakers',0,0,'A fat tomcat follows the last woman out. On the stairs are little cakes for the boys who went away to war and never came back.'],
    desc:'In the stone niches beneath the eaves a line of clay soldiers is melting slowly into the wall. Each holds a tiny loaf to his chest.'},
  hill:{name:'Bell Hill',links:['dig'],terrain:'height',food:0,pay:2,
    ask:'The sisters have been using a great bronze bell as a soup kettle. Their prioress points you towards an empty belfry. “If the king wants bells he can buy the poor their dinner.”',
    bargain:['Endow the kitchen',2,3,'From all along the ridge sound little answering notes. Each sister has been secretly keeping a bell, for the day when they may sing again.'],
    levy:['Requisition the bronze',0,0,'“Ring it well,” says the prioress. “That way we shan’t hear them crying.”'],
    desc:'On clear nights you can see all the way to the Last Court. Which is odd because the mountain of Saint Orra is in the way.'},
  lock:{name:'Long Lock',links:['square','keep'],terrain:'water',food:1,pay:1,
    desc:'Each morning the lock keeper cuts a new notch in his staff. The dead come up behind him and measure themselves. He has been measuring the height of his eldest son for two hundred years.',
    demand:['Carry the keeper’s letter',2,4,'The boy reads it, puts down the staff and says he will go home with his father, provided all his friends can come too. A hundred oars strike the water.'],
    spy:['Lift a ferryman’s calendar','A day cut from the week, marked in green. The ferrymen use it to catch up on sleep. On the back someone has written that a day left blank belongs to the first person to name it.']},
  square:{name:'Penny Square',links:['dig','keep'],terrain:'plain',food:0,pay:3,
    desc:'A recruit is throwing his own head at a stall of painted coconuts. Each time the head lands among them it stays very quiet and the stallholder has to guess.',
    demand:['Stand surety for the widows',7,0,'The widows sit in a ring with their long spears laid down. Their young lieutenant is the first to stick out a grey hand. “We will sign. How will you pay the interest?”'],
    spy:['Bribe the engraver','She lets you take a rubbing of the master die. The legend runs inwards, round and round, until the last two words are almost too small to read. PAID TODAY.']},
  dig:{name:'The Cut',links:['keep'],terrain:'height',food:1,pay:1,
    desc:'The Cut is full of buried ladders. The soldiers dig them up, climb them to the lip of the pit and drive them into the ground again. These are the engineers who dug the tunnels under the first king.',
    demand:['Feed the digging crews',1,7,'The engineers ask you to sit down with them. All the time you are eating a little crack in the great wall of the pit is growing wider. As you shake hands an entire road falls out.'],
    spy:['Trace the buried road','In the rock is a section of a road from a day the king cancelled. Even the king cannot destroy a date. You can prise it out, a very thin white wafer smelling of snow.']},
  keep:{name:'Redoubt of the Nine',links:[],terrain:'height',food:0,pay:0,
    desc:'The battlements are made of shields. In each bronze boss a foot soldier looks out and wonders what has become of his family. General Nel stands above them with her hair flying out like a winter flag.'},
}
const ids=Object.keys(districts)
const border=['marsh','mill','hill']
const deep=['lock','square','dig']
const roads=id=>ids.filter(k=>districts[k].links.includes(id)||districts[id].links.includes(k))
const name=id=>districts[id].name
const list=arr=>arr.map(name).join(', ')||'none'
const clamp=(n,max=30)=>Math.max(0,Math.min(n,max))
const delta=n=>n<0?String(n):'+'+n
const allied=(f,k)=>f.land[k]==='ours'
const red=(f,k)=>f.land[k]==='red'
function network(f,source='field',ours=true){
  const seen=[source]
  for(const a of seen) for(const b of roads(a))
    if(!seen.includes(b) && (ours?allied:red)(f,b)) seen.push(b)
  return seen
}
function flow(f){
  const linked=network(f), supplied=linked.includes(f.at)
  const yieldOf=field=>linked.reduce((n,k)=>n+districts[k][field],0)
  const catchOfDay=f.doctrine==='eel'&&linked.includes('marsh')?2:0
  return {linked,supplied,food:(supplied?yieldOf('food')+catchOfDay:0)-Math.ceil(f.host.filter(k=>k!=='tin').length/(f.doctrine==='baggage'?4:2)),
    pay:supplied?Math.ceil(yieldOf('pay')/(f.doctrine==='smoke'?2:1)):0}
}
const seasons=[
  ['Still air','All companies fight at full strength.'],
  ['Driving rain','Bows lose two strength. Boat crews gain one.'],
  ['High sun','Horse gain one strength. Pikes lose one.'],
  ['Low mist','Wings gain one for a feint. Bow companies lose one.'],
]
const weather=f=>seasons[f.sky]
const companies={
  tin:{name:'Kitchen Guard',arm:'pupil',power:5,cost:0,why:'An armoured horse emerges from behind the buckle of your glove. Behind it files a little queue of goats with guns on their backs.'},
  pike:{name:'Potters',arm:'pike',power:4,cost:0,why:'The old clay pits turned out fine polemen. Their shield rims still leave red marks on white cloth.'},
  horse:{name:'Post riders',arm:'horse',power:4,cost:0,why:'All the horses know the way home.'},
  bow:{name:'Yewmen',arm:'bow',power:4,cost:0,why:'Each bowyer has sworn to kill the man who cut the old tree down. Unfortunately he is a bowyer too.'},
  raft:{name:'Eel boats',arm:'boat',power:4,cost:4,from:'marsh',why:'The poles go up. Venn unships his great iron eel fork. “Now where are those lovely straight ditches of yours?”'},
  spade:{name:'White Aprons',arm:'engineer',power:4,cost:5,from:'mill',why:'In a night and a morning the millwrights assemble a small working replica of the Redoubt of the Nine. A cat gets in quite easily. They take careful notes.'},
  choir:{name:'Bronze sisters',arm:'singer',power:4,cost:5,from:'hill',why:'The sisters can address a man by his true name at three hundred yards. It is a very odd feeling to be named by someone you have never met.'},
  pupils:{name:'Six Boards',arm:'pupil',power:5,cost:0,why:'Your pupils file in two by two. A small rat in a riding coat brings up the rear. They have packed, between them, nine sets of blunts and one very sharp cheese knife.'},
  pale:{name:'The Returned',arm:'singer',power:5,cost:3,why:'They choose a brass hand as their badge. The newest of them can remember the prices of everything in Lorn down to the halfpenny. He weeps when you tell him the price of boots.'},
}
const beats={pike:'horse',horse:'bow',bow:'pike',boat:'bow',engineer:'pike',singer:'horse'}
const counters={pike:'bow',horse:'pike',bow:'horse',boat:'pike',engineer:'horse',singer:'bow',pupil:'pike'}
const order=['left','centre','right']
const formations={
  line:['Line',[1,1,1],'A little strength everywhere.'],
  hook:['Left hook',[3,1,-1],'Mass the spears on the left.'],
  wedge:['Wedge',[0,4,0],'Break their centre.'],
  wheel:['Right wheel',[-1,1,3],'Let the right wing ride ahead.'],
  wings:['Hollow square',[2,-1,2],'Hold both wings.'],
}
const tactics={
  hold:['Stand fast',[0,0,0],0,0],
  flank:['Outflank',[1,0,1],3,0],
  press:['Send reserves',[0,3,0],2,0],
  feint:['Feint right',[3,0,-1],0,2],
  hide:['March under canvas',[-1,0,3],0,2],
}
function fresh(){
  return {started:false,at:'field',land:Object.fromEntries(ids.map(k=>[k,k==='field'?'ours':border.includes(k)?'free':'red'])),
    watch:1,food:12,pay:9,sky:0,threat:'',due:4,raids:0,stalls:0,wall:[],seal:[],evicted:[],signed:[],papers:[],spies:0,
    host:['pike','horse','bow'],wounds:{},xp:{},shape:'line',patterns:{},seen:[],fights:0,wins:0,
    battle:null,menu:'',scars:0,breach:0,won:false,end:'',aid:[],roll:roll.fresh(),doctrine:'',post:post.fresh(),hob:0,grate:null}
}
function richest(f){
  // Nel reads the roads. Cutting a convoy counts more than rich soil.
  const linked=network(f),front=network(f,'keep',false)
  const options=ids.filter(k=>allied(f,k)&&roads(k).some(r=>front.includes(r)))
  const worth=k=>{
    const cut=network({...f,land:{...f.land,[k]:'red'}})
    return (linked.length-cut.length)*4+districts[k].pay+districts[k].food-(f.wall.includes(k)?2:0)
  }
  return options.sort((a,b)=>worth(b)-worth(a))[0]
}
function warn(c){
  const f=c.f
  // A fresh column has not seen either of our forgeries, even when the
  // previous one withdrew because its road was cut.
  f.stalls=0
  f.threat=richest(f)||''
  if(f.threat&&f.doctrine==='baggage'&&f.due>f.watch+1) f.due--
  if(f.threat) c.log('A crow brings a little lead model of '+name(f.threat)+' in its beak. The scouts expect an attack there on watch '+f.due+'.')
}
function account(c){
  const f=c.f
  const a=flow(f)
  const hungry=f.food+a.food<0
  f.food=clamp(f.food+a.food)
  f.pay=clamp(f.pay+a.pay)
  if(hungry) {
    const unit=f.host.find(k=>k!=='tin'&&!(f.wounds[k]>0))
    if(unit){
      f.wounds[unit]=2
      c.log('The sacks are empty. The '+companies[unit].name+' go off to dig for roots. Unavailable for two watches.')
    }
  }
}
function ready(f){
  return f.host.filter(k=>!(f.wounds[k]>0))
}
const gates=[
  ['The floating palisade','water','Rafts of sharpened poles bob across the moat. A boy in the tower drops a pebble over the side and counts how long it takes the dead to bring it back.'],
  ['The parade ground','plain','Across a wide parade ground you can see the pinpricks of red light where the enemy have cut holes in their standards to aim through.'],
  ['The ninth gate','height',districts.keep.desc],
]
const gate=f=>Math.min(2,f.breach+deep.filter(k=>allied(f,k)).length-1)
function openBattle(c,k,defence=false){
  const f=c.f, far=deep.includes(k)
  const stage=k==='keep'?gate(f):0
  const terrain=k==='keep'?gates[stage][1]:districts[k].terrain
  const base=k==='keep'?5+stage:far?5:4
  const ranks=['bow','horse','pike']
  const remembered=f.doctrine==='smoke'?'':Object.keys(f.patterns).sort((a,b)=>f.patterns[b]-f.patterns[a])[0]||''
  const counter=f.seen.length&&f.doctrine!=='flags'?f.fights%3:-1
  const troops=order.map((_,i)=>i===counter?counters[f.seen[i]]:ranks[(ids.indexOf(k)+i+f.raids)%3])
  const cut=roads(k).filter(a=>allied(f,a)).length>=2
  const forces=troops.map((arm,i)=>base+Number(i===1)+Number(arm==='horse'&&terrain==='plain')-Number(cut&&!defence))
  f.menu=''
  f.battle={k,defence,troops,forces,remembered,counter,slots:[],sapped:false,terrain,stage}
  c.log((defence?'An orderly slides off a sweating pony. “They’re coming through!” ':'The officers form a ring around your cloak. ')+(k==='keep'?gates[stage][2]:districts[k].desc))
}
function marchClock(c){
  const f=c.f
  f.watch++
  f.sky=c.rand(seasons.length)
  for(const k of f.host) f.wounds[k]=Math.max(0,(f.wounds[k]||0)-1)
  account(c)
  if(f.threat && (!allied(f,f.threat)||!roads(f.threat).some(k=>network(f,'keep',false).includes(k)))){
    c.log('Nel calls off the march on '+name(f.threat)+'. Her supply train cannot get through.')
    f.threat=''
    f.due=f.watch+3
  }
  if(!f.threat) {
    if(f.due<=f.watch) f.due=f.watch+3
    warn(c)
    return
  }
  if(f.watch<f.due) return
  const k=f.threat
  f.threat=''
  f.raids++
  f.due=f.watch+4
  if(f.wall.includes(k)){
    f.wall=f.wall.filter(x=>x!==k)
    c.log('The redcoats make a bonfire of the outer works at '+name(k)+'. By the time the cinders cool the road is clear. The place holds.')
  } else if(f.at===k && ready(f).length>=3){
    openBattle(c,k,true)
    return
  } else {
    fall(c,k)
  }
  warn(c)
}
function fall(c,k){
  const f=c.f
  if(k==='field'){
    f.food=clamp(f.food-3)
    f.pay=clamp(f.pay-4)
    c.log('Nel sacks Muster Field. Her men carry off up to four silver and three grain. By morning the quartermaster has moved the tents behind the king’s colonnade. Your road home is still open.')
    return
  }
  f.land[k]='red'
  if(f.at===k){
    f.at=roads(k).find(a=>allied(f,a))||'field'
    c.log('The baggage gets away to '+name(f.at)+'.')
  }
  c.log('Nel takes '+name(k)+'. The people pile their shoes in the street, as you do here when the dead come home.')
}
function column(f){
  const b=f.battle,kind=b.terrain
  return b.slots.map((key,i)=>{
    const {power,arm}=companies[key]
    const their=b.troops[i]
    const edge=beats[arm]===their || (arm==='pupil'&&i!==1) ? 2 : beats[their]===arm ? -1:0
    const place=kind==='water'?(arm==='boat'?3:arm==='horse'?-2:0):kind==='height'?(arm==='bow'?2:arm==='horse'?-1:0):arm==='horse'?2:0
    const sky=f.sky===1?(arm==='bow'?-2:arm==='boat'?1:0):f.sky===2?(arm==='horse'?1:arm==='pike'?-1:0):f.sky===3&&arm==='bow'?-1:0
    const skill=(key==='tin'||arm==='engineer')&&b.k==='keep'?3:arm==='singer'&&b.defence?2:0
    const escort=b.slots.some(a=>companies[a].arm==='singer')&&i===1?1:0
    const vet=Math.min(2,Math.floor((f.xp[key]||0)/2))
    const rule=f.doctrine==='wire'?Number(b.defence)-Number(arm==='horse'):f.doctrine==='guard'?(b.defence?2:-1):Number(f.doctrine==='eel'&&kind==='water')
    return power+edge+place+sky+skill+escort+vet+rule+formations[f.shape][1][i]-(f.shape===b.remembered?2:0)
  })
}
function odds(f,key,sel){
  const b=f.battle,[,bonus]=tactics[key],left=column(f)
  const scores=left.map((v,i)=>v+bonus[i]+(sel?.mods[i]||0)+Number(f.sky===3&&key==='feint'&&i!==1)+Number(b.sapped&&i===1)*2)
  const ties=b.defence||f.doctrine==='sword'&&f.shape!==b.remembered
  const held=scores.map((s,i)=>s>b.forces[i]||(ties&&s===b.forces[i]))
  const won=held.filter(Boolean).length>=2
  const note=scores.map((s,i)=>s+(held[i]?'✓':'×')+b.forces[i]).join(' · ')
  return {won,held,note}
}
function resolve(c,key){
  const f=c.f, b=f.battle, k=b.k, [, ,food,pay]=tactics[key],sel=command.chosen(c),r=odds(f,key,sel)
  f.food-=food+(k==='keep'?4:0)
  f.pay-=pay
  f.patterns[f.shape]=(f.patterns[f.shape]||0)+1
  f.seen=b.slots.map(a=>companies[a].arm)
  f.fights++
  f.battle=null
  c.log(formations[f.shape][0]+' · '+tactics[key][0]+' · '+r.note+'.')
  command.execute(c,b,r,sel)
  for(const [i,a] of b.slots.entries()){
    if(r.held[i]) f.xp[a]=(f.xp[a]||0)+1
    else{
      f.scars++
      const covered=sel?.protectedLine===i||sel?.protectedLine===3
      f.wounds[a]=(b.defence?2:3)-Number(covered)
      c.log('The '+companies[a].name+' break on the '+order[i]+'. '+(covered?'Covered withdrawal. One watch to regroup.':'Two watches to regroup.'))
      if(!covered) roll.lost(c,a,name(k),companies[a].name)
    }
  }
  if(r.won){
    f.wins++
    c.xp('blade',2)
    if(b.defence) c.log('You hold. A red drummer on the far bank taps out a compliment in the old code.')
    else if(k==='keep' && b.stage<2){
      f.breach++
      c.log(gates[b.stage][0]+' falls. The colours come back to camp. Nel has seen your hand and there is another line of defence ahead.')
    } else {
      f.at=k
      f.land[k]='ours'
      f.pay=clamp(f.pay+2)
      c.log('You take '+name(k)+'. Two chests of clipped silver come out of the well. The drummer asks for permission to play the evening call.')
      if(k==='keep'){
        f.won=true
        c.mark('victory','Stormed the Redoubt of the Nine')
        c.give('hostDrum')
        c.log('At the ninth gate a short young woman in a great wool coat sits on an upturned bucket. “We were only waiting for the pay cart,” says General Nel. “Was it such a long time after all?” She hands you a bundle of nine thousand pay slips, tied up in a little girl’s red hair ribbon.')
        return
      }
    }
  }else{
    c.log('A field of unclaimed boots. A man in your colours counts his fingers for the third time. The surgeons have the night to work in.')
    if(b.defence) fall(c,k)
  }
  if(b.defence) warn(c)
  else marchClock(c)
}

const bill=(pay,food)=>[pay&&pay+' silver',food&&food+' grain'].filter(Boolean).join(', ')
const lack=(f,pay=0,food=0)=>(f.pay<pay||f.food<food)?'Need '+bill(pay,food)+'.':''
function battleActions(c,add){
  const f=c.f,b=f.battle
  command.orderActions(c,add)
  if(b.choosing) return
  if(c.state.bag.bannerDrum&&!b.echo)add('echo','Sound the upside drum',{group:'Command',hours:0,hint:'Swap the enemy wings, keeping their troops and strengths together. Once per battle.'},()=>{
    b.troops.reverse();b.forces.reverse();b.echo=true
    if(b.counter===0||b.counter===2)b.counter=2-b.counter
    c.log('The echo reaches their left before the note reaches their right. Nel has to wheel the whole front to keep her companies from meeting one another head on.')
  })
  if(b.slots.length<3){
    for(const k of ready(f)) if(!b.slots.includes(k)){
      const unit=companies[k]
      const a={...f,battle:{...b,slots:[...b.slots,k]}}
      const power=column(a).at(-1)
      add('send'+k,unit.name+' · '+power,{hours:0,group:'Deploy '+order[b.slots.length],hint:'Strength with current formation. '+unit.arm+' faces '+b.troops[b.slots.length]+'.'},()=>{
        b.slots.push(k)
        c.log(unit.name+' to the '+order[b.slots.length-1]+'.')
      })
    }
  } else {
    for(const [k,[label,,food,pay]] of Object.entries(tactics)){
      const r=odds(f,k,command.chosen(c))
      add('strike'+k,label+' · '+(r.won?'win':'lose'),{group:'Give battle',hours:4,disabled:command.invalid(c)||lack(f,pay,food+(b.k==='keep'?4:0)),
        hint:r.note+'. '+(bill(pay,food)||'No extra stores')+'. Losing companies must regroup.'},()=>resolve(c,k))
    }
    if(!b.sapped && b.slots.includes('spade')) add('sap','Dig under the centre',{group:'Command',hours:0,disabled:lack(f,0,1),hint:'Spend 1 grain to add 2 centre strength this battle.'},()=>{
      b.sapped=true
      f.food--
      c.log('A long low sound and twenty yards of the enemy line settle gracefully into the mud.')
    })
  }
  for(const [k,[label,mods,desc]] of Object.entries(formations)) if(f.shape!==k) {
    add('form'+k,label+' · '+mods.map(delta).join(' / '),{hours:0,group:'Formation',hint:desc+(b.remembered===k?' Nel expects this. Lose 2 on each front.':'')},()=>{
      f.shape=k
      c.log('The signallers call for '+label.toLowerCase()+'.')
    })
  }
  if(b.slots.length) add('undo','Recall last company',{hours:0,group:'Command'},()=>{
    c.log('The '+companies[b.slots.pop()].name+' return to the reserve.')
  })
  add('abort',b.defence?'Abandon '+name(b.k):'Stand down',{hours:b.defence?4:0,group:'Command'},()=>{
    f.battle=null
    if(b.defence) {fall(c,b.k);warn(c)}
    else c.log('You roll up your cloak. The adjutant has left a little paper horse on it.')
  })
}

function battleScene(f){
  const b=f.battle,values=column(f)
  const fronts=order.map((lane,i)=>{
    const k=b.slots[i]
    return lane+' · '+(k?companies[k].name+' '+values[i]:'open')+' vs '+b.troops[i]+' '+b.forces[i]+(b.counter===i?' (counter)':'')
  }).join('\n')
  const predicted=b.remembered?' Nel expects '+formations[b.remembered][0]+'. Matching it costs 2 on every front.':''
  return (b.defence?'Defend ':'Take ')+(b.k==='keep'?gates[b.stage][0]+' (4 grain per assault)':name(b.k))+' · '+b.terrain+' · '+weather(f).join('. ')+' '+f.food+' grain, '+f.pay+' silver.\n\n'+fronts+'\n\n'+formations[f.shape][0]+' · '+formations[f.shape][1].map(delta).join(' / ')+'.'+predicted+' Win two fronts. '+(b.defence||f.doctrine==='sword'&&f.shape!==b.remembered?'You':'They')+' take ties. Winning companies gain strength every other win, up to +2. Broken companies miss two watches.\n\nPikes beat horse, horse beat bows, bows beat pikes. Boats beat bows in any terrain. Engineers beat pikes. Singers beat horse and lift the centre. Pupils excel on the wings.'
}
const finishers={
  compact:['The Long Payday','The cart stops outside the Redoubt at noon. One by one the dead come out to take their pay. A little girl on a low wall tries to count them. She grows up and has a daughter before the last man passes, but the noon bell is still ringing. General Nel hands you a safe conduct with the names of three towns on it. “Now we have something to leave our children.”','The three towns now elect their own treasurer. Each winter the court sends a cart to ask her for a loan.'],
  fraud:['The eighth day','You hang the new calendar in every camp. Yesterday, today, Payday, tomorrow. The coin bears the date, the order bears the seal. At sunrise on the eighth day the dead take their wages. At sunset the king cancels the day. The silver goes with it. Nel stays an instant longer than the rest. She is looking for a word for what you’ve done.','From time to time a traveller loses a day here. Those who get it back have a little money to spend.'],
  ward:['The winter guard','You leave the payroll intact. For a wage of one silver nail a year each soldier undertakes to watch one door. For the first winter in living memory the rich sleep badly and the poor sleep well. Nel takes the post outside the palace nursery.','Old officers stand watch over the newborn. The first word of quite a few children is “Halt.”'],
  recall:['The broken roll','You burn the roll in a brazier and announce a general discharge. On every hill for nine miles a row of fires goes up in answer. Nel is still there when the red ash blows away. “I put down a false name,” she says. “I was fifteen.” You give her the coat off your back.','The new militia takes volunteers only. General Nel, now the oldest woman in the kingdom by a comfortable margin, teaches writing at the mill.'],
}
function conclude(c,key){
  const f=c.f,[title,log]=finishers[key]
  f.end=key
  f.threat=''
  f.menu=''
  c.log(log)
  if(key==='compact') c.give('hostPass')
  c.give('coin',key==='fraud'?22:15)
  c.xp(key==='fraud'?'guile':'heart',3)
  c.mark(key,title)
  c.mark('peace','Ended the war of the unpaid dead')
  if(!f.fights) c.mark('bloodless','Brought the host home without a battle')
  c.log('Your commission ends. The king counts out your fee, then quickly takes his hand away. There is still work to do in the returning towns.')
}

const returns={
  marsh:['Settle the lock keeper’s son','Venn has a spare boat. The boy steps into it, looks down at the planks and asks which end goes first. His father steps in beside him. For a long time nobody on the bank moves.',{wood:1,rope:1},'fish',6],
  mill:['Bake for both armies','The potters make the ovens. The dead leave thumbprints in the dough, as proof that they have been here. On baking day a whole street smells of summer rain.',{bread:2},'herb',4],
  hill:['Cast a bell for the missing','The sisters have kept the old mould under the kitchen floor. A boy in a red coat climbs the tower on a rope. You hear the first note inside your teeth.',{ore:2},'gem',1],
}
const contributions={
  marsh:['lock','rope','From opposite ends of the jetty father and son haul in the same coil of rope. Twice round the post, the very knot the boy has been trying to remember.'],
  mill:['fire','bread','A clay hand reaches out from under the eaves with a loaf wrapped in a dry handkerchief. One little black mark where a torch fell on it.'],
  hill:['relay','ore','Nel has kept the lead eggshell. A smith folds the two halves round a hard iron seed to make the tongue of the bell.']
}
const witnesses={
  marsh:['jon','Jon Reed','Jon sets two pots on the table. The broker has signed for the rent on both halves of the river. He makes no further claim on the village.'],
  mill:['non','Non Pike','Non backs her cart into the hall and leaves it there. The bailiff reads her load sheet. Every sack of flour taken from the bakers is accounted for, down to the mouse tax.'],
  hill:['cole','Jan Cole','Jan takes his old place at the pay table. “Deduct the cost of the bell from the officer who signed the order.” The deputy suddenly remembers where he put the bronze.'],
}
function outstanding(f){return f.evicted.filter(k=>!f.aid.includes(k))}
function tentNote(f){
  const missing=f.roll.missing.length,claims=4-Object.keys(f.roll.signed).length
  return missing||claims?' Receiving tent · '+missing+' missing parties, '+claims+' open claims.':''
}
function peaceActions(c,add){
  const f=c.f
  if(!f.end){
    const future=!c.done('siege:night')
    add('ward','Commission a winter guard',{group:'The roll',hint:'Keep the old army in the service of the villages.'+(future?' In a home siege a sentry can turn beasts back at one opening.':'')},()=>conclude(c,'ward'))
    add('recall','Burn the muster roll',{group:'The roll',hint:'Discharge all nine thousand.'+(future?' Nel teaches households to follow silent orders in a home siege.':'')},()=>conclude(c,'recall'))
    return
  }
  for(const [k,[label,story,materials,item,n]] of Object.entries(returns)) if(!f.aid.includes(k)){
    const [dispatch,part,contribution]=contributions[k],help=f.post.done.includes(dispatch),cost={...materials}
    if(help){
      cost[part]--
      if(!cost[part])delete cost[part]
    }
    const [file,witness,testimony]=witnesses[k],owed=f.evicted.includes(k),testifies=owed&&f.roll.signed[file]
    const terms=!owed?'':testifies?witness+' will recover the deed for the old tenants. ':'Repay 3 coin to return the deed, or settle '+witness+'’s case in the receiving tent to waive it. '
    add('aid'+k,label,{group:'Homecomings',cost:owed&&!testifies?{...cost,coin:3}:cost,hours:4,hint:terms+'Receive '+n+' × '+c.item(item).name+'.'},()=>{
      if(help)c.log(contribution)
      if(testifies)c.log(testimony)
      if(owed) {
        f.evicted=f.evicted.filter(x=>x!==k)
        c.log('You give back the deed. For the first time since you took command you go unescorted through '+name(k)+'.')
      }
      c.log(f.end==='fraud'&&k==='mill'?'The potters make the ovens. Half the loaves lie on a long table till the end of the week. A baker asks you which day exactly the other army is coming. You tell her to give the bread away.':story)
      f.aid.push(k)
      c.give(item,n)
      c.xp('heart',2)
      if(f.aid.length===3) {
        c.mark('returns','Settled both armies in the valley')
        c.give('hostToken')
        c.log('The three towns strike you a medal out of the last pay piece. It has a face on both sides. The younger is yours.')
      }
    })
  }
}

const drills={
  tin:'Strong on either wing. +3 at the Redoubt. Eats no grain in camp.',
  raft:'On water +3. Rain +1. Beats bows.',
  spade:'At the Redoubt +3. Spend grain to undermine the centre. Beats pikes.',
  choir:'Defending +2. Centre +1. Beats horse.',
  pupils:'On either wing +2.',
  pale:'Defending +2. Centre +1. Beats horse.',
}
function recruits(c,add,spend){
  const f=c.f
  for(const [k,u] of Object.entries(companies)) if(!f.host.includes(k)){
    if(k==='tin'&&!c.done('host:pewter'))continue
    const boat=k==='raft'&&f.doctrine==='eel'&&deep.includes(f.at)
    const lock=u.from&&!allied(f,u.from)&&!boat?'Hold '+name(u.from)+'.':
      k==='pupils'&&!c.done('lists:teacher')?'Train a second champion in the fencing yard off Brackenford Green.':
      k==='pale'&&!f.signed.length?'Obtain a red company’s signature.':''
    spend('hire'+k,'Recruit '+u.name,'Muster',u.cost,0,u.arm+' · base '+u.power+'. '+drills[k],()=>{
      f.host.push(k)
      c.log(u.why)
      if(k==='pupils') c.mark('pupils','Led the Six Boards school to war')
    },lock||(!flow(f).supplied?'Restore the road to camp.':''))
  }
  for(const k of f.host) if(!['pike','horse','bow'].includes(k)) {
    add('leave'+k,'Stand down '+companies[k].name,{group:'Release',hours:0,hint:'Save grain. Rehiring costs full price. Veterans keep their experience.'},()=>{
      f.host=f.host.filter(a=>a!==k)
      c.log('The '+companies[k].name+' go home carrying the colours in a bag.')
    })
  }
}
function council(c,add,spend){
  const f=c.f, here=f.at
  for(const k of border) {
    const d=districts[k]
    if(f.land[k]!=='free'||!roads(here).includes(k)) continue
    for(const kind of ['bargain','levy']){
      if(kind==='levy'&&f.doctrine==='kin') continue
      const [label,pay,food,story]=d[kind],fair=kind==='bargain'
      spend(kind+k,label,'Treat with '+name(k),pay,food,d.ask+(fair?' Gain a seal and enter the town.':' Gain 4 silver. Forfeit this seal until you pay restitution. Unsettled deeds cost 3 personal coin after peace unless '+witnesses[k][1]+' can testify.'),()=>{
        f.land[k]='ours'
        f.at=k
        if(fair){
          f.seal.push(k)
          if(f.doctrine==='kin') f.wall.push(k)
        }
        else {
          f.evicted.push(k)
          f.pay=clamp(f.pay+4)
        }
        c.log(story)
      })
    }
  }
  if(f.evicted.includes(here)){
    spend('restore','Restore the tenants','Claims',7,2,'Recover the seal of '+name(here)+'.',()=>{
      f.evicted=f.evicted.filter(k=>k!==here)
      f.seal.push(here)
      c.log('You stand on the roof of a cart and read out each name. For the first time all afternoon there is no need to raise your voice.')
    })
  }
  for(const k of deep) {
    if(!roads(here).includes(k)&&here!==k&&!f.post.done.includes({lock:'lock',square:'hunt',dig:'relay'}[k])) continue
    const d=districts[k]
    if(!f.signed.includes(k)){
      const [label,pay,food,story]=d.demand
      const seals=f.doctrine==='kin'?1:2
      spend('sign'+k,label,'Envoys · '+name(k),pay,food,'A company signs the compact and yields the district. Required seals · '+seals+'.',()=>{
        f.signed.push(k)
        f.land[k]='ours'
        c.xp('heart',1)
        c.log(story)
      },f.seal.length<seals?'Need '+seals+' town seal(s).':'')
    }
    if(!f.papers.includes(k)&&f.doctrine!=='kin'){
      const [label,story]=d.spy
      const tax=allied(f,k)?0:Math.max(1,2+2*f.papers.length-f.spies-Math.floor(c.rank('guile')/2))
      spend('spy'+k,label,'Envoys · '+name(k),tax,1,'Collect one of three pieces of the false payday. Occupation removes the bribe.',()=>{
        f.papers.push(k)
        c.xp('guile',2)
        c.log(story)
      })
    }
  }
  const missing=border.filter(k=>!f.seal.includes(k))
  spend('compact','Send the pay cart','Settle the war',10,4,'Three town seals, a red signature and an open road to camp. Give the towns control of the treasury.',()=>{
    conclude(c,'compact')
  },missing.length?'Need seals from '+list(missing)+'.':!f.signed.length?'Parley with a far-bank company.':!flow(f).supplied?'Open the road to camp.':'')
  if(f.papers.length===3) for(const [k,label] of [['late','After tomorrow'],['early','Before yesterday'],['now','Between today and tomorrow']]){
    spend('date'+k,label,'Insert the false payday',1,0,'The coin promises payment TODAY. The new day must immediately follow the striking of the coin. A wrong date costs one watch.',()=>{
      if(k==='now') conclude(c,'fraud')
      else c.log('The die cracks. Redcoats line the road waiting for the cart that never came. Your engraver presses a fresh piece of copper to the block.')
    })
  }
}

function fieldActions(c,add){
  const f=c.f,here=f.at
  function spend(id,label,group,pay,food,hint,act,blocked=''){
    add(id,label,{hours:4,group,hint:(bill(pay,food)?bill(pay,food)+'. ':'')+hint,disabled:blocked||lack(f,pay,food)},()=>{
      f.food-=food
      f.pay-=pay
      act()
      f.menu=''
      if(!f.end) marchClock(c)
    })
  }
  for(const [k,label,hint] of [
    ['','Field orders','March, attack, entrench or recover.'],
    ['talk','Council','Enter a free town by treaty or force. Send envoys, steal papers or settle the war.'],
    ['roster','Companies','Recruit, release and inspect companies.'],
    ['parade','Parade ground','Set a standing order based on your skills, equipment and deeds.'],
    ['map','War map','Inspect roads and supplies.'],
    ['plan','Read the commission','Review the three routes to peace and the rules of supply.'],
  ]) if(f.menu!==k){
    add(k||'field',label,{hours:0,group:'Headquarters',hint},()=>{
      f.menu=k
      c.log(label+'.')
    })
  }
  if(f.menu==='talk'){council(c,add,spend);return}
  if(f.menu==='parade'){parade.teach(c,add,spend);return}
  if(f.menu==='roster'){recruits(c,add,spend);return}
  if(f.menu) return
  if(f.post.done.includes('hunt')&&here!=='field'&&!roads(here).includes('field')){
    spend('whistle','Follow the kennel road home','Roads',0,0,'Return directly to Muster Field with the baggage.',()=>{
      f.at='field';c.log('The white hound goes ahead. Not one cart axle so much as catches in a rut.')
    })
  }
  if(f.post.done.includes('fire')&&f.threat&&f.threat!==here&&!f.wall.includes(f.threat)){
    spend('shelter','Soak the approaches to '+name(f.threat),'Field',2,1,'The rookery stops the next raid there.',()=>{
      f.wall.push(f.threat);c.log('Black shadows pass over the district. The newly dug ditches fill with water.')
    })
  }
  for(const k of roads(here)){
    if(allied(f,k)){
      spend('to'+k,'March to '+name(k),'Roads',0,0,districts[k].terrain+'. Roads to '+list(roads(k))+'.',()=>{
        f.at=k
        c.log(districts[k].desc)
      })
    } else if(red(f,k)){
      add('take'+k,'Attack '+(k==='keep'?gates[gate(f)][0]:name(k)),{group:'Roads',hours:0,hint:k==='keep'?'Siege stage '+(gate(f)+1)+'/3. Each additional far crossing held bypasses one stage. Spend 4 grain plus tactics.':districts[k].terrain+'. Inspect enemy lines before committing. Two friendly approaches weaken the garrison.',
        disabled:k==='keep'&&f.food<4?'Stock 4 grain.':ready(f).length<3?'Three fit companies needed.':''},()=>openBattle(c,k))
    } else add('terms'+k,'Meet the people of '+name(k),{group:'Roads',hours:0,hint:'Go to the council for terms.'},()=>{
      f.menu='talk'
      c.log(districts[k].ask)
    })
  }
  if(!flow(f).supplied) spend('flee','Abandon the baggage','Relief',0,0,'Return to camp with no grain.',()=>{
    f.food=0
    f.at='field'
    c.log('You slash the traces. The last wagon goes over in the water. By evening the colours are flying at Muster Field.')
  })
  if(here!=='field'&&!f.wall.includes(here)){
    spend('fort','Raise earthworks','Field',f.doctrine==='wire'?0:f.host.includes('spade')?1:3,1,'Repel the next raid here, even while away.',()=>{
      f.wall.push(here)
      c.log('You pile the ditch spoil in wicker baskets. Children watch to see who will dig up the first old penny.')
    })
  }
  if(f.threat && f.stalls<2){
    spend('delay','Plant false orders','Field',(1+f.stalls)*(f.doctrine==='flags'?1:2),0,'Delay the attack by two watches. Twice per raid.',()=>{
      f.due+=2
      f.stalls++
      c.log('With immense dignity the baggage train begins to turn about. Nel is said to be asking her officers to spell their mothers’ names.')
    })
  }
  if(f.spies<3) spend('agent','Recruit a camp follower','Field',0,2,'Reduce all future spy bribes by one.',()=>{
    f.spies++
    c.log(['A tooth puller takes the first pair of boots. He will be inside the Redoubt by supper.','A seamstress unpicks a little red thread from the shoulder of your coat. “I’ve been doing this for both sides since before you were born.”','A woman sells your adjutant his own hat. She’ll do.'][f.spies-1])
  })
  spend('camp','Make camp','Field',0,0,'Gain 3 grain and recover an extra watch of wounds.',()=>{
    for(const k of f.host) f.wounds[k]=Math.max(0,(f.wounds[k]||0)-1)
    f.food=clamp(f.food+3)
    c.log(c.pick(['The surgeons lay out their needles on a white cloth. A boy goes round selling turnips hot out of the ashes.','Two old soldiers fall out over who first invented the ditch. The evening passes pleasantly.','The cooks put all the pots together. Nobody will admit to having contributed the catfish.']))
  })
  for(const [k,label,cost,food,pay] of [
    ['grain','Supply two loaves',{bread:2},8,0],['silver','Advance four coins',{coin:4},0,8],
  ]) add(k,label,{group:'Commissary',hours:0,cost,hint:'Add '+bill(pay,food)+' to campaign stores. Limit 30 each.',disabled:f.food+food>30||f.pay+pay>30?'Too little room in stores.':''},()=>{
    f.food+=food
    f.pay+=pay
    c.log('The quartermaster signs away another little piece of the king’s credit.')
  })
}
function map(f){
  const line=network(f)
  const names={free:'free',ours:'ours',red:'red'}
  return ids.map(k=>{
    const d=districts[k]
    return (k===f.at?'Here · ':'')+d.name+' · '+names[f.land[k]]+(f.wall.includes(k)?', fortified':'')+(allied(f,k)&&!line.includes(k)?', cut off':'')+' · '+d.terrain+' · '+d.food+' grain, '+d.pay+' silver → '+list(roads(k))
  }).join('\n')
}
function fieldScene(f){
  const a=flow(f)
  const stats='Watch '+f.watch+' · '+name(f.at)+' · '+weather(f)[0]+' · '+f.food+' grain ('+delta(a.food)+'), '+f.pay+' silver ('+delta(a.pay)+')'+(a.supplied?'':' · road cut')+' · '+ready(f).length+'/'+f.host.length+' fit.'
  const alarm=f.threat?'Nel marches on '+name(f.threat)+' in '+(f.due-f.watch)+' watches. Defend in person, raise earthworks or cut her road. False orders left · '+(2-f.stalls)+'.':'No attack reported.'
  const head=stats+'\n'+alarm+'\n\n'
  if(f.menu==='map') return head+map(f)
  if(f.menu==='parade') return head+parade.short(f)+'\n\nTeaching a drill costs a watch. The army keeps it even if you change equipment.'
  if(f.menu==='plan') return head+
    'A watch is one field order, four hours. The campaign waits when you leave. Each connected district pays and feeds the army each watch. Each pair of companies eats one grain, rounded up. Stores hold 30 each. If cut off, you collect nothing. Hunger costs a company two watches.\n\n'+
    'Treat with the three near towns in council. Take their roads across the river. Nel attacks from the Redoubt through red districts. A raiding party will turn back if you close its road. Earthworks stop one attack.\n\n'+
    'Victory · Cross at Long Lock, Penny Square or the Cut. The Redoubt has three defences, each costing 4 grain to assault. Each additional far crossing held bypasses a defence.\nCompact · Collect all three town seals. Negotiate with one red company from an adjoining district. Send the pay cart with 10 silver and 4 grain.\nFalse payday · Send spies into all three far districts from nearby roads. Insert a new date in the calendar.'
  if(f.menu==='roster') return head+f.host.map(k=>{
    const u=companies[k]
    return u.name+' · '+u.arm+' · strength '+(u.power+Math.min(2,Math.floor((f.xp[k]||0)/2)))+' · '+(f.wounds[k]>0?f.wounds[k]+' watches to recover':'ready')+'. '+(drills[k]||u.why)
  }).join('\n')+'\n\nPair companies to save grain. Three fit companies are needed for battle.'
  if(f.menu==='talk') return head+'Town seals · '+list(f.seal)+'\nRed signatures · '+list(f.signed)+'\nStolen papers · '+list(f.papers)+'\n\nSend envoys or spies to adjacent districts. Seal three towns and secure one signature to settle the debt, or steal papers from all three far districts to forge a payday.'
  return head+districts[f.at].desc+'\n\n'+
    'Held · '+list(ids.filter(k=>allied(f,k)))+'. Earthworks · '+list(f.wall)+'.\n'+
    (f.at==='field'?'Meet a near town to gain a road across the river. ':'')+
    'Council · '+f.seal.length+'/3 seals, '+f.signed.length+' signatures, '+f.papers.length+'/3 papers. Take the Redoubt, pay the dead or cheat the calendar.'
}

const enter=['go:green','go:market','go:quay','go:free','go:court','go:hostYard','host:accept']
const play=line=>line.split(' ').map(k=>'host:'+k)
const siege=play('talk bargainmill roster hirespade takesquare sendspade sendhorse sendpike strikeflank takekeep formhook sendpike sendspade sendbow strikehide takekeep sendpike sendspade sendhorse strikehide takekeep formwheel sendpike sendspade sendhorse sap strikehold')
// Shared replay prefix for testing both military settlements in a household.
export const stormRedoubt=[enter,siege]
const leadSiege=siege.flatMap((k,i)=>k==='host:takekeep'?[k,'host:direct','host:orderlead'+siege.slice(0,i).filter(s=>s===k).length]:[k])
const cases=play('filejon pot tax report1 filenon rut post report0 filecole grip strap report2 filerobin yarn ward report1')
const requisition=[enter,play('talk levymarsh talk spylock talk levymill talk spysquare talk levyhill talk spydig talk datenow')]
const graduates='bea turn cut amos heave cut dart dart rest heave butt heave kit cut dart dart butt rest dart butt cup cut cut cut rest heave butt cut back butt dart back dart dart commons teachcut run run erase teachdart run erase teachheave teachbutt run erase teachcut run erase erase teachbutt run erase teachturn run'.split(' ').map(k=>'lists:'+k)
export default {
  id:'host',title:'The war of the unpaid dead',
  needs:['lists'],
  guide:{at:'court',text:'Accept the commission at the king’s muster, command the river crossings and settle two centuries of unpaid wages.'},
  places:{
    hostStove:{name:'The stove campaign',desc:'A cast-iron hotplate in the shape of a fort. There are several little flags made out of twists of paper stuck to the rim.',links:[]},
    hostLoft:{name:'The iron rookery',links:[],desc:'On the rooftops of the royal muster a woman with a mane of white hair arranges toy soldiers in the dust between two large and patient birds.'},
    hostTent:{name:'The receiving tent',links:['hostYard'],desc:'The tent is a patchwork of old regimental flags. You can lie on your back here and read the names of sixty engagements in reverse.'},
    hostYard:{name:'The king’s muster',links:['court'],desc:'A hundred horses stand with their heads in the shade of the colonnade. Beyond them a line of low hills, a river and the red flash of a signal mirror.'}},
  items:{
    hostTin:stove.item,
    ...post.items,
    hostPennon:{name:'King’s pennon',tags:'cloth banner',slot:'back',value:8,traits:{speech:1,heart:1},desc:'A square of sun-faded blue. The corner has been chewed by several generations of warhorse.'},
    hostDrum:{name:'Redoubt drum',tags:'instrument wood',slot:'offhand',value:32,traits:{blade:1,sight:2,might:1},desc:'Gives the distance to the nearest soldier in slow solemn beats.'},
    hostPass:{name:'Three seals',tags:'document seal',slot:'charm',value:32,traits:{speech:2,heart:2},desc:'Safe conduct through the territory of the free towns, for you and the dead of your household.'},
    hostToken:{name:'Two-faced medal',tags:'metal award',slot:'charm',value:25,traits:{vigor:6,lore:1},desc:'The other face ages in reverse. It is currently about three hundred years old.'},
    hostBook:{name:'Field register',tags:'book paper',slot:'offhand',value:18,traits:{heart:1,lore:2},desc:'Names in pencil which even the rain has failed to wash away.'},
    hostBaton:{name:'Marshal’s baton',tags:'clay award',slot:'offhand',value:30,traits:{blade:2,focus:2},desc:'An earthenware rod bound at both ends in gold wire. Easy to break.'},
  },
  init:fresh,
  scene(c){
    const f=c.f
    if(c.at==='hostStove')return stove.stoveText(f)
    if(c.at==='hostLoft')return post.scene(c)
    if(c.at==='hostTent') return roll.scene(f)
    if(c.at==='court'&&f.end) return finishers[f.end][2]
    if(c.at!=='hostYard') return
    if(!f.started) return 'Nine thousand redcoats came back with the old roads. They hold the three crossings of the Orr. They ask for two hundred years of back pay. The king offers you a commission and a very short order. “Send them home.”'
    if(f.end) return finishers[f.end][0]+'. '+finishers[f.end][2]+'\n\n'+f.wins+' victories in '+f.fights+' battles. '+f.scars+' companies broken. '+f.aid.length+'/3 towns resettled.'+(outstanding(f).length?' Deeds still held · '+list(outstanding(f))+'.':'')+tentNote(f)
    if(f.won) return 'The Redoubt has fallen. General Nel is waiting for you to decide the fate of her men.'
    if(f.battle) return [battleScene(f),command.note(c)].filter(Boolean).join('\n\n')
    return fieldScene(f)+(f.doctrine&&f.menu!=='parade'?'\n\n'+parade.short(f):'')
  },
  journal(c){
    const f=c.f
    if(!f.started) return
    if(f.end) {
      const note=tentNote(f)
      if(f.aid.length===3&&!note)return
      return finishers[f.end][0]+' · '+f.aid.length+'/3 homecomings at the king’s muster off the Last Court.'+note
    }
    if(f.won) return 'Decide what to do with the old army at the king’s muster.'
    return 'King’s muster off the Last Court · watch '+f.watch+' · '+name(f.at)+'. '+(f.battle?'Battle at '+name(f.battle.k)+'.':f.threat?'Raid on '+name(f.threat)+' at watch '+f.due+'.':'Awaiting orders.')
  },
  actions(c,add){
    if(c.at==='hostStove'){
      stove.actions(c,add)
      add('loftback','Back to the rookery',{group:'Travel',hours:0},()=>{c.move('hostLoft');c.log('Mistress Vine puts down her magnifying glass.')})
      return
    }
    if(c.at==='hostLoft'){
      post.actions(c,add)
      if(c.done('host:postmirror'))add('hob','Look under the stove',{hours:0,group:'Travel',hint:'Lead a rescue among people the size of a thumbnail.'},()=>{
        c.move('hostStove');c.log('Smoke rises from a little chimney on a rivet.')
      })
      add('down','Climb back to the muster',{group:'Travel',hours:0},()=>{c.move('hostYard');c.log('The warm kitchen chimney gives you a foothold.')})
      return
    }
    if(c.at==='hostTent') return roll.actions(c,add)
    if(c.at!=='hostYard') return
    const f=c.f
    if(!f.started) add('accept','Take command',{hours:1,hint:'Lead three companies. Win by force, treaty or fraud. The campaign waits for your orders.'},()=>{
      f.started=true
      c.give('hostPennon')
      c.log('The quartermaster is a long thin woman with the same nose as the king. “He says send them home. Ask him where he thinks home is after two hundred years.” She gives you a folded map, a pennon and three companies of foot and horse. “I’d start with the bakers. Everybody needs bread.”')
    })
    else if(f.end||f.won) peaceActions(c,add)
    else if(f.battle) battleActions(c,add)
    else fieldActions(c,add)
    post.visit(c,add)
  },
  tests:[
    ...post.replays(enter,stormRedoubt,requisition,[enter,play('talk bargainmill talk bargainhill delay tofield talk bargainmarsh talk signlock talk compact')]),
    {name:'pay the bakers from the false payday',steps:[requisition,'host:aidmill'],check:c=>c.count('coin')===31&&c.f.evicted.join(',')==='marsh,hill'&&c.f.aid.includes('mill')},
    {name:'Non Pike wins back the mill',steps:[requisition,'go:hostTent',play('filenon rut post report0'),'go:hostYard','host:aidmill'],check:c=>c.count('coin')===38&&c.f.evicted.join(',')==='marsh,hill'&&c.f.aid.includes('mill')},
    {name:'New raiders have not seen the old forgeries',steps:[enter,play('talk bargainmill delay delay talk bargainhill tomill talk signsquare delay')],check:c=>c.f.threat==='square'&&c.f.stalls===1&&c.f.due===12},
    {name:'family deputations',steps:['go:green','bake','bake','bake','bake',enter.slice(1),'wear:hostPennon',play('parade teachkin talk bargainmill talk signsquare')],check:c=>c.f.signed.includes('square')&&c.f.seal.length===1&&c.f.wall.includes('mill')},
    {name:'the stretchers',steps:[enter,'go:hostTent','host:jobletters','go:hostYard',play('talk bargainmill takesquare sendpike sendhorse sendbow direct orderchant strikehold')],check:c=>c.f.fights===1&&c.f.roll.missing.length===0&&c.f.scars>0},
    {name:'marshal of the first rank',steps:[enter,leadSiege,'host:ward','wear:hostBaton'],check:c=>c.hp===11&&c.wears('hostBaton')&&c.done('host:marshal')},
    {name:'the register',steps:[enter,play('talk bargainmarsh talk spylock talk bargainmill talk spysquare talk bargainhill talk spydig talk datenow'),'go:hostTent',cases],check:c=>c.has('hostBook')&&!c.f.roll.errors},
    {name:'carry out the missing',steps:[enter,'go:hostTent','host:jobroad','go:hostYard',siege,'go:hostTent',play('missingbow trail')],check:c=>c.f.roll.recovered===1&&!c.f.wounds.bow},
    {name:'all three siege lines',steps:[stormRedoubt,'host:recall'],check:c=>c.f.wins===4&&c.has('hostDrum')&&c.done('host:recall')},
    {name:'the winter guard',steps:[stormRedoubt,'host:ward'],check:c=>c.done('host:ward')&&c.done('host:peace')},
    {name:'a day with no tomorrow',steps:[enter,play('talk bargainmarsh talk spylock talk bargainmill talk spysquare talk bargainhill talk spydig talk datenow')],check:c=>c.done('host:fraud')&&c.done('host:bloodless')},
    {name:'the long payday',steps:[enter.slice(0,2),'buy:wood','buy:rope','buy:ore','buy:ore',enter.slice(2),
      play('talk bargainmill talk bargainhill delay tofield talk bargainmarsh talk signlock talk compact aidmill aidmarsh aidhill')],check:c=>c.has('hostPass')&&c.has('hostToken')&&c.done('host:bloodless')},
    {name:'defence of the restored tenants',steps:[enter,play('talk levymarsh talk restore camp sendbow sendhorse sendpike strikehold fort roster hireraft')],check:c=>c.f.wins===1&&c.f.seal.includes('marsh')&&c.f.host.includes('raft')},
    {name:'rebuild after a sack',steps:[enter,play('talk bargainmill camp camp abort camp camp camp camp abort takemill sendpike sendbow sendhorse formwings strikeflank')],check:c=>c.f.raids===2&&allied(c.f,'field')&&allied(c.f,'mill')},
    {name:'Six Boards on campaign',steps:['go:green','go:listsYard',graduates,enter,play('roster hirepupils talk bargainhill takedig sendpupils sendpike sendbow formwings strikeflank')],check:c=>c.done('host:pupils')&&c.f.at==='dig'},
  ],
}
