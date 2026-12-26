// The Tallow House. Street work pays in goods. The six fire clubs can become
// tribute districts, mutual aid or informants. The payroll travels on actual
// roads and is vulnerable to the same watch and weather as ordinary traffic.
import {ally} from '../heist/ledger.mjs'
import {wards,hub,here,place,hiding,offer,tab,open,award,heart,sneak,work,fight,foot,study,trail,seen,influence,risk,issue,weatherAt,beat,home,local} from './law.mjs'
const stalls=[
 ['A school porter','bread',3,'A great flap in the coat for carrying the school bell without making a sound. You help yourself to the dinner that keeps it quiet.'],
 ['A money changer','gem',1,'The little brass scales are just coming level. She has a hand high above the table to keep you watching the other one. You get there first.'],
 ['A steward','ink',2,'New seals on a row of pots. You leave him two little rings of red wax, as neat as they came from the block.'],
 ['A man with a hobble','rope',2,'Two coils looped together. It takes a little judgement to tell which end pulls on the horse.'],
 ['A dry cooper','iron',1,'The metal is still warm. The apprentice by the door counts the hoops again and comes up short.'],
 ['A blind puller','oil',2,'The tin dips under the sill out of sight of the men on the roof. You do the rest by touch.']
]
const charity=[
 'You bring mattresses upstairs in the school. At the end of the day half the children come back to sleep on them.',
 'A bell above the market, hung low enough for the shortest woman there. The metal was melted down from the old collecting tins.',
 'The porter who used to watch the petty cash comes out of retirement to mind the widows’ money. He works from a chair in the sun.',
 'The first duty of the patrol is digging. They can get a passage out of a snowdrift quicker than a door off its hinges.',
 'The crews can afford hooks now. At the dock fire you see them coming, six ranks deep, black points down against the smoke.',
 'Up here the clubs run chains between the windows and insist on testing them every morning with the heaviest man on the street.'
]
const threats=[
 'The keeper of the school measures the flame on his candle. It used to be a penny a term for each child. He asks you for a number to write beside it.',
 'The dyers meet you together, arms crossed over red aprons. On the first mention of a fire they part like a pair of doors.',
 'No one wants trouble with a judge. Everyone who has seen the contents of his privy knows how little it takes to make an accident.',
 'At first they are inclined to make fun of you. Then the innkeeper puts out the cooking fire and asks who has change for a silver piece.',
 'The dry docks are full, one long road of wood and canvas down to the water. The boatmen hear you out in silence.',
 'You point to the cloth on a canopy, then up at the kitchen, where the fat is running down the chimney. The keeper goes to get his purse.'
]
const hands=[
 {name:'Sol Hale',job:'the driver',where:'pass',item:'rope',friend:c=>c.done('heist:returned0')||ally(c,0)||c.done('road:merchant'),
  why:'Pike, Ris or a Five Mouths merchant',skill:fight,perk:'Keep the box level at high speed. Shortcut at the toll.',
  story:'Sol was paid a day’s wages for the distance from the axle of a cart to its tail. He walked it for thirty years unloading iron. “I know better than that now,” he says. “Up front.”'},
 {name:'Bess',job:'the counter',where:'free',item:'ink',friend:c=>c.done('heist:returned1')||ally(c,2)||c.done('bar:charter'),
  why:'Liska, Selve or a legal practice',skill:study,perk:'Forge the docket without a plate. Count the money without the key.',
  story:'She did the sums for the camp followers when the king was last at war. “Wouldn’t take their paper. I took the horses. Made a mistake with the horses.”'},
 {name:'Birdman Matt',job:'the lookout',where:'quay',item:'fish',friend:c=>c.done('heist:returned2')||c.done('spy:leak')||c.done('spy:law0'),
  why:'Kett or an ally at the baths',skill:trail,perk:'A clean signal at the crane. Call off a rider once on the road.',
  story:'When all else fails Matt can talk to the dunlins. He is standing on one leg now to hear what a little flock at the ferry slip has to tell him.'}
]
const crew=(f,j)=>f.gang.includes(j)
const held=f=>Object.values(f.partners).filter(x=>x.mode==='tribute').length
const workhouses=f=>Object.values(f.partners).filter(x=>x.mode==='club').length
const demands=(c,i)=>Math.min(7,3+Number(beat(i,c.f.now).includes(hub(c)))*2+Number(c.f.heat[i]>=3)+Number(c.f.trust[i]<0))
const pocket=c=>sneak(c)+Number(c.done('heist:quiet'))+Number(weatherAt(c).fog)+Number(crew(c.f,2))
const day=f=>Math.floor(f.now/24)
const role=c=>c.f.ends.fate||'freelance'
function street(c,add){
  const f=c.f,i=here(c),k=hub(c),w=wards[i],act=offer(c,add,'On the street')
  const [name,item,n,log]=stalls[i],seen=pocket(c)<demands(c,i)
  const done=f.tags[k+'stall']===day(f)
  if(!done){
    act('dip','Lift '+n+' × '+c.item(item).name+' from '+name.toLowerCase(),'Hand '+pocket(c)+' vs '+demands(c,i)+'. '+(seen?'Recognised. A witness opens a writ.':'Clean. +1 heat.'),()=>{
      f.tags[k+'stall']=day(f);c.give(item,n);c.log(log)
      c.xp('guile');f.record++
      if(seen)issue(c,i,'Theft from a stall',1,k)
      else risk(f,i,1)
    })
    act('purse','Take the float by force','Earn '+(6+i)+' coin and incur a robbery writ. Costs up to 3 health. The district remembers.',()=>{
      f.tags[k+'stall']=day(f);f.record+=2
      c.give('coin',6+i);c.xp('blade');c.log('You put your hand over the mouth of the cash box. The money goes out under your thumb. Someone brings a broom down hard across your knuckles.')
      influence(f,i,-1);issue(c,i,'Robbery in company',2,k)
      c.hurt(Math.max(0,3-fight(c)))
    },{disabled:c.hp<=Math.max(0,3-fight(c))?'Recover first':''})
    act('ruse','Switch a bad bank note','Three coin and a tub of stamp ink. Lore + focus 3 passes. Failure opens a writ.',()=>{
      f.tags[k+'stall']=day(f);f.record++
      c.give('coin',3);c.give('wantedInk');c.xp('lore')
      c.log('The porter lifts the little blue note to the light. Just for a moment there is that doubtful look on his face. Then the money comes out.')
      if(study(c)<3)issue(c,i,'Passing bad paper',1,k)
    },{cost:{ink:1}})
  }
  const p=f.partners[i],office=home(c)||hiding(f,k)
  if(!p&&office){
    act('threat','Demand protection money','Take 8 coin now and up to 12 more in daily collections. A serious writ. Local trust −3.',()=>{
      c.log(threats[i]);c.give('coin',8);f.record+=3
      f.partners[i]={mode:'tribute',paid:day(f),rising:0}
      influence(f,i,-3);issue(c,i,'Collecting fire money',3,k)
      if(held(f)>=3)award(c,'fire','Feared by three fire clubs','wantedKnuckle')
    })
    act('brigade','Charter a neighbourhood fire club','Spend six hours. Gain local trust, hire riders for free, call for papers daily.',()=>{
      f.partners[i]={mode:'club',paid:day(f)}
      influence(f,i,2)
      c.xp('heart',2);c.log(charity[i])
      if(workhouses(f)>=3)award(c,'common','Returned the watch to three neighbourhoods','wantedBell')
    },{cost:heart(c)>=3||c.done('silk:union')?{}:{wood:1},hours:6})
  }else if(office&&p?.mode==='tribute'){
    const days=Math.min(3,day(f)-p.paid)
    act('collect','Call for '+(days*4)+' coin','One collection per active day, three days banked. Raises heat. Every second visit prompts a complaint.',()=>{
      c.give('coin',days*4);p.paid=day(f);p.rising++
      risk(f,i,2)
      c.log(p.rising===1?'The smallest coins in the town. You count them twice because they want to make you.':'They mark the day of your visit in chalk on the door. Inside a family is packing without speaking.')
      if(p.rising%2===0)issue(c,i,'Collecting fire money',3,k)
    },{disabled:days?'':'Nothing due today'})
    act('return','Turn the collection over to a fire club','Return 8 coin, recover 4 trust and earn the right to call for papers. Existing writs remain.',()=>{
      p.mode='club';p.paid=day(f)
      influence(f,i,4);c.log(charity[i]);c.xp('heart',2)
      if(workhouses(f)>=3)award(c,'common','Returned the watch to three neighbourhoods','wantedBell')
    },{cost:{coin:8}})
  }else if(p?.mode==='club'){
    act('call','Send for the neighbourhood watch','Two passes. Once a day anywhere in this district.',()=>{
      p.paid=day(f);f.cover+=2
      c.log('The patrol has given you a pair of passes, one for the way out and one for the way back.')
    },{disabled:day(f)>p.paid?'':'Available next active day'})
  }
  tab(c,add,'crew','The Tallow House','Recruit for the payroll run. No entry fee.')
  tab(c,add,'tools','Supply the trade','Make gear, passes and court cord.')
  if(c.done('wanted:deputy'))tab(c,add,'badge','Put the badge to work','Intervene in local charges.')
}
const kits=[
 ['wantedInk','stamp ink',{ink:1,oil:1},2,'Two pots. Wash a customs mark under Cover.'],
 ['wantedBoot','runner’s shoes',{cloth:1,wood:1},1,'Speed and stealth on the road.'],
 ['wantedGlass','spying glass',{gem:1,iron:1},1,'Sight and focus.'],
 ['wantedSkirt','hawker’s coat',{cloth:2,rope:1},1,'Carry two more bulk and speak for the market.'],
 ['wantedCord','court cord',{rope:1,iron:1},2,'Catch a runner in the act. Useful on patrol.'],
 ['wantedPlate','master plate',{iron:1,ink:1},1,'Prepare the stamped docket or print new paper.']
]
function tools(c,add){
  const act=offer(c,add,'Tools of the trade')
  for(const [k,name,cost,n,hint] of kits){
    const make=work(c)>=3||c.done('gaol:stop')
    act('make'+k,'Make '+name,hint+(!make?' At the shop rate. Craft + focus 3 or Bennet’s help waives the fee.':''),()=>{
      c.give(k,n);c.xp('craft',2);c.log('The last of the apprentices leaves the room. The master puts the articles out one at a time on a plain piece of linen. “I make these for the court as well.”')
    },{cost:make?cost:{...cost,coin:2},hours:2})
  }
  if(seen(c,'wantedPlate'))act('print','Print an unissued pass','Keep the plate. Lore + focus 4 yields two passes. Risk a charge of forgery at heat 4.',()=>{
    c.f.cover+=study(c)>=4?2:1
    c.log('The paper lifts easily from the plate. You hold it by a corner and blow in a straight line across the ink.')
    if(c.f.heat[here(c)]>=4)issue(c,here(c),'Making a false return',2)
  },{cost:{wantedInk:1}})
}
function crewList(c,add){
  const f=c.f,act=offer(c,add,'At the stable')
  for(const [j,h] of hands.entries()){
    if(crew(f,j))continue
    const local=hub(c)===h.where,friend=h.friend(c)
    act('hire'+j,'Hire '+h.name+' · '+h.job,h.perk+' '+h.why+' helps from anywhere. Otherwise visit '+place(c,h.where)+'.',()=>{
      f.gang.push(j);c.log(h.story)
    },{disabled:friend||local?'':'Meet at '+place(c,h.where),cost:friend||h.skill(c)>=3?{}:{[h.item]:1}})
  }
  if(!f.ends.box&&!f.job){
    const known=f.record>=2||c.done('wanted:runner')||c.done('heist:quiet')||c.done('wanted:deputy')||workhouses(f)>=1
    act('runbox','Take the payroll contract','Meet the coach in the Cloth Market. Route through Orr Ferry, Lorn and the King’s court.',()=>{
      f.job={step:0,alarm:0,tallies:[],sealed:false,used:[],share:0}
      c.log('The letter smells of wick ends. “At the weighing of the wages the officer sets aside an allowance for fires. At the weighing of the fires he sets the money aside for himself. High time a little of it went elsewhere.”')
      c.log('One coach with three keys. Three different addresses on the door over one another. At the top in fat capitals, THE TALLOW HOUSE.')
    },{disabled:known?'':'Do two street jobs, run freight, make a clean robbery, earn a badge or set up a fire club'})
  }
  if(f.job)job(c,add)
  if(f.ends.fate)business(c,add)
}
const route=['market','quay','free','court']
export function payroll(f){return route[f.job?.step]}
const objectives=['Get aboard the pay coach','Turn the crane across the water','Pass the road clerk','Open the strongbox']
const alarmLimit=6
function play(c,add,key,label,alarm,share,tag,log,opts={}){
  const f=c.f,j=f.job,k=hub(c),i=here(c)
  const plus=Number(beat(i,f.now).includes(k)&&!j.used.includes('watch'+j.step))
  const exposed=alarm+plus
  const fail=j.alarm+exposed>=alarmLimit
  const name=objectives[j.step]
  add(key,label,{group:name,hint:'+'+exposed+' alarm'+(plus?' (patrol)':'')+' · '+share+' extra coin'+(tag?' · evidence':'')+(fail?' · coach seized!':''),
    ...opts},()=>{
    j.alarm+=exposed;j.share+=share
    if(tag)j.tallies.push(tag)
    c.log(log)
    if(fail){
      f.job=null;issue(c,i,'Seizure of the pay coach',3,k)
      c.log('A mounted patrol in close order across the street. You cut away with nothing. The officer will keep his appointment with a fresh coach. You may take another contract.')
      return
    }
    j.step++
    c.xp('guile')
    if(j.step===4){
      f.ends.box=j.share+16;f.ends.evidence=j.tallies.length
      f.job=null;f.record+=4
      c.mark('coach','Opened the chest of the Tallow House')
      c.log('In each little purse a name, a thumb mark and a due date. One belongs to Joss Linn. Your own name is stitched into the last. The courier holds his cap in front of him, waiting for you to say what to do with the money.')
    }
  })
}
function job(c,add){
  const f=c.f,j=f.job,k=hub(c),i=here(c),act=offer(c,add,'On the coach')
  const go=(...args)=>play(c,add,...args)
  if(payroll(f)===k){
    if(j.step===0){
      go('driver','Drive in Sol’s place',0,0,'axle','You take a signed bill for the damage to a wheel and limp to the door in the driver’s boots.',{disabled:crew(f,0)||f.badges||seen(c,'hostPass')?'':'Need Sol, a deputy’s star or Three seals'})
      go('climb','Climb in from above',1,2,'','Under the canvas a small parcel done up in a red stocking. At the back of the seat a man on his knees looking for it.',{cost:trail(c)>=3?{}:{rope:1}})
      go('bench','Buy the guard’s seat',0,0,'','He watches you count the money twice. “I want it understood,” he says, “that I’ve got a bad hip.”',{cost:{coin:3}})
      go('push','Throw out the rear guard',3,5,'','A hard shove. His stick rattles under the wheel. You take the packets from the rack while the old man tries to get up.')
    }else if(j.step===1){
      go('dock','Signal the crane men',0,2,'sling','Two whistles, high and low. The big hook comes swinging in with the payment list impaled on it.',{disabled:crew(f,2)||ally(c,0)||c.done('sail:pilot')?'':'Need Matt, Ris or a master pilot'})
      go('grease','Slip the brake by hand',work(c)>=3?0:1,3,'sling','Oil runs black over your wrist and the bench under you leans out over the water. The foreman reaches straight through the window to receipt the fee.',{cost:{oil:1}})
      go('ford','Splash down the shallow road',weatherAt(c).wet?3:2,4,'','The water strikes you like a sheet of glass. From across the river a dog sings out and another answers.')
    }else if(j.step===2){
      go('docket','Substitute a stamped docket',0,0,'paper','The clerk tears off your half. Under the light a watermark, a hand reaching into a bag.',{disabled:crew(f,1)||seen(c,'wantedPlate')||seen(c,'gaolSeal')?'':'Need Bess, a master plate or the visitor’s seal'})
      go('ticket','Demand a written receipt',heart(c)>=3?0:1,1,'paper','He searches for a pen and finally writes the figures in pencil. You notice the amount is different from the one on his wall.')
      go('gallop','Run the barrier',crew(f,0)||foot(c)>1?1:3,6,'','The horse gathers herself up and takes the painted board in her stride. Through a hole in the floor the little black toll box comes up and strikes you between the knees.')
    }else{
      go('audit','Call the figures through the lock',0,2,'code','The old lock has a voice in it. You can barely hear the words for the creaking of the springs. It reads out a list of beneficiaries, strictly by precedence.',{disabled:crew(f,1)||study(c)>=4||c.done('bar:practice')?'':'Need Bess, Lore + focus 4 or a legal practice'})
      go('pry','Force the strongbox',fight(c)>=4||work(c)>=4?1:3,8,'','Once you are through the oak and down to the nail heads it’s just a question of leverage. A whistle goes in the street. You have a hand in the cash.')
      go('unlock','Buy the clerk’s key',0,1,'','He has the impression pinned inside a silk bag to keep the wax soft.',{cost:{coin:4}})
    }
  }
  if(j.alarm&&crew(f,2)&&!j.used.includes('Matt'))act('scatter','Whistle up the dunlins','Remove three alarm. Once per job.',()=>{
    j.used.push('Matt');j.alarm=Math.max(0,j.alarm-3)
    c.log('An acre of wings on the road. You can hear the whistles of a pair of sentries trying to find one another.')
  },{hours:0})
  const stop=payroll(f)
  if(!j.used.includes('watch'+j.step))act('pilot','Send a pass ahead to '+place(c,stop),
    (stop===k&&!beat(i,f.now).includes(k)?'No surcharge now. Cover a later change of watch.':'Prevent the patrol’s +1 alarm at this stop.')+' Spends one pass. Travel inspections still apply.',()=>{
    f.cover--;j.used.push('watch'+j.step)
    c.log('One of the watchmen raises a hand. The other opens the gate.')
  },{hours:0,disabled:f.cover?'':'One pass needed'})
  if(j.alarm>=2&&!j.used.includes('repair'))act('repair','Stop for a change of wheels','−2 alarm once per job.',()=>{
    j.alarm-=2;j.used.push('repair')
    c.log('You lift the body of the coach on a wheel jack and take off the two rearmost wheels. For a moment even the guard lends a hand.')
  },{cost:{wood:1},hours:2})
}
function decide(c,add){
  const f=c.f,e=f.ends,act=offer(c,add,'The strongbox')
  const claim=(key,amount,log)=>{
    e.fate=key
    c.give('coin',amount)
    c.log(log+' Your share is '+amount+' coin.')
  }
  act('take','Purchase the Tallow House','Keep the whole take. Writs in two districts. Collect 3 extra coin daily at each tribute district’s seat.',()=>{
    claim('owner',e.box,'The courier asks for the keys to the new house. He has had three employers in two months and he has not seen one of them twice. You open the purse with your name on it. Everything in it is gold.')
    issue(c,0,'Seizure of the pay coach',4,'market')
    issue(c,2,'Purchasing a royal office',4,'court')
    award(c,'owner','Bought the Tallow House with its own money','wantedCap')
  })
  act('share','Pay the arrears on the bridge','Divide equally, receive eight coin. Earn all six districts’ trust and a carrier at each existing refuge.',()=>{
    claim('steward',8,'By dusk there is a line down both sides of the bridge. They bring stools. The old man from the rear seat stamps the back of every hand that accepts a purse. His bad hip is giving him trouble.')
    for(let i=0;i<6;i++)influence(f,i,2)
    for(const x of Object.values(f.houses))x.desk=true
    award(c,'steward','Paid the arrears under the hounds','wantedToken')
  })
  const need=e.evidence+Number(c.done('press:record'))+Number(c.done('bar:charter'))+Number(c.done('heist:trial'))
  act('sendup','Put the subscribers on trial','Three exhibits or equivalent records. Take 12 coin and four passes. Audit each district seat daily for another pass and −3 heat.',()=>{
    claim('auditor',12,'In the box of the court you watch the men named in the book taking turns to stand up. One remains seated. The officer on his left takes the chair away.')
    f.cover+=4
    award(c,'auditor','Named the subscribers to the six fires','wantedRing')
  },{disabled:need>=3?'':'Have '+need+'/3. Seek a practice charter, complete press record or inquiry at the Left Glove.'})
}
function business(c,add){
  const f=c.f,i=here(c),e=f.ends
  const due=f.tags['profit'+i]!==day(f)
  const act=offer(c,add,'At the Tallow House')
  if(!home(c))return
  if(e.fate==='owner'&&f.partners[i]?.mode==='tribute'&&due)act('profit','Lift the office commission','3 coin daily per tribute seat, +1 heat.',()=>{
    f.tags['profit'+i]=day(f);c.give('coin',3);risk(f,i,1)
    c.log('The landlord is keeping two books. You are satisfied that you see the more profitable of the pair.')
  })
  if(e.fate==='steward'&&due)act('profit','Make a relief call','Two bread daily per seat. Earn one trust.',()=>{
    f.tags['profit'+i]=day(f);c.give('bread',2);influence(f,i,1)
    c.log('Two loaves set aside for the man on the boxing stool. That is you today. The second one is still warm.')
  })
  if(e.fate==='auditor'&&due)act('profit','Read out the cattle returns','−3 local heat. One pass daily per seat.',()=>{
    f.tags['profit'+i]=day(f);f.cover++;risk(f,i,-3)
    c.log('You know instinctively which column has been added up by a nervous man. He offers a pass in lieu of an explanation.')
  })
}
export function ringScene(c){
  const f=c.f,i=here(c),w=wards[i],j=f.job
  if(f.page==='street')return w.witness+', '+w.occupation+'. '+w.scene+'\n\nOne street job per post each active day. '+(f.partners[i]?'Fire club · '+f.partners[i].mode+'.':'Start a fire club at a refuge or '+place(c,w.seat)+'.')+' '+held(f)+' tribute districts · '+workhouses(f)+' neighbourhood clubs.'
  if(f.page==='crew')return [
    'The Tallow House collects fire subscriptions all along the king’s road. The payroll that covers the men who collect the money is itself insured against theft. The House pays out either way.',
    'Crew · '+(f.gang.map(k=>hands[k].name).join(', ')||'none')+'. '+(j?objectives[j.step]+' at '+place(c,payroll(f))+'. '+(j.used.includes('watch'+j.step)?'Your pass covers the coach at that stop.':'Patrol on site adds one alarm.')+' At six you lose the coach. Take '+(j.share+16)+' · exhibits '+j.tallies.length+'/3 · alarm '+j.alarm+'/6.':
      f.ends.box&&!f.ends.fate?'Take '+f.ends.box+' · '+f.ends.evidence+' exhibits. Decide whose money it is.':'Position · '+role(c)+'.')
  ].join('\n\n')
}
export function ring(c,add){
  const f=c.f
  if(f.page==='street')street(c,add)
  if(f.page==='tools')tools(c,add)
  if(f.page==='crew'){
    if(f.ends.box&&!f.ends.fate)return decide(c,add)
    crewList(c,add)
  }
}
