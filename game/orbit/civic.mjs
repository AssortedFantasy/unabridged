import {weather} from '../weather/climate.mjs'
import {place,o,earned,known,opt,leave,Knife} from './common.mjs'
import {materials,choices} from '../void/stock.mjs'
import {stars} from './outer.mjs'
import {lights} from './forge.mjs'
import {fish} from './riders.mjs'

// Stores belong to the public town, not its founder. Direction, local
// production and the order of the workshops matter: a baker can use a log
// arriving on that very tide. Stored loads can circulate on later tides.
// Sending a street somewhere else loses only its stock; the people move.
const trades=[
  ['Timber','wood','wood hardwood bark charcoal',['wood']],
  ['Provisions','bread','food fruit grain vegetable',['bread','fish']],
  ['Tools','iron','ore metal copper iron',['ore','iron']]
]
const labels=['yard','school','kitchen']
const inputs=[2,1,0]
const outputs=[0,2,1]
const categories=[
  ['Forest',0,['woods','fen','orchard','fell','steppe','red','jade','green','sky']],
  ['Waterfront',1,['rim','coast','quay','free','under','ink','still','vine','bone']],
  ['Town',2,['inn','market','pass','mine','ruin','brass','clock','high','court','frost','veil','sun','spire','glass']]
]
const role=[
  ['mill','join','A carpenter recognises the swing of your arm and turns the bench so that you can both work at it without bumping elbows.'],
  ['chart','folio','The teachers keep a place by the fire for anyone who has learnt a country from the page before trying to walk it. A second set of slates is put out.'],
  ['field','field','They let you turn the last spoonful of flour out of the bag. The cook doesn’t have to explain why. You know how many grains come to a mouthful.']
]
const civic=f=>f.doors.every(d=>d.at&&d.shop>=0)
const kind=at=>categories.find(([,n,places])=>places.includes(at))||categories[2]
const street=(c,i)=>c.place(c.f.doors[i].at).name
const supply=n=>trades[n][0]
const inventory=a=>a.map((n,i)=>n?supply(i)+' ×'+n:'').filter(Boolean).join(', ')||'empty'
const opposite=f=>f.backwards?2:1
const recipient=(f,i)=>(i+opposite(f))%3
const nameAt=(c,i)=>street(c,i)+' '+labels[c.f.doors[i].shop]
const shipment=(f,i)=>f.send[i]
const professional=(c,s)=>{
  const [past,job]=role[s]
  return c.past===past||c.job===job
}
export function local(c,at){
  const [label,id]=kind(at),w=weather(c,at)
  const plenty=id===0?w.wet&&!w.frost:id===1?w.wind>=2&&!w.storm:w.temp>=5&&w.temp<=24
  const loss=(w.storm&&!c.f.roof&&!c.trait('rain'))||(w.frost&&!c.f.roof&&c.trait('warmth')<2)
  const n=loss?0:plenty?2:1
  return {label,id,w,n}
}
function streets(c){
  const f=c.f
  const lines=f.doors.map(({at,shop},i)=>{
    const {label,id,w,n}=local(c,at),send=shipment(f,i)
    return (f.desk===i?'• ':'')+(i+1)+' '+nameAt(c,i)+' · '+label+', '+w.kind+' '+w.temp+'° · gathers '+n+' '+supply(id)+'. Stores · '+inventory(f.stocks[i])+'.\nSend '+(send===3?'nothing':supply(send))+' to '+(recipient(f,i)+1)+'. Needs '+supply(inputs[shop])+' → makes '+supply(outputs[shop])+'.'
  })
  return lines.join('\n\n')
}
const productivity=(c,i)=>{
  const f=c.f,{at,shop}=f.doors[i]
  const expert=professional(c,shop)
  const fit=kind(at)[1]===inputs[shop]
  const pair=f.ordinance==='share'&&f.citizens[shop]==='trust'
  return 2+Number(expert)+Number(fit)+Number(pair)
}
function forecast(c){
  const f=c.f,stocks=f.stocks.map(s=>s.slice()),sends=[],work=[],result=[]
  for(let i=0;i<3;i++){
    const {id,n}=local(c,f.doors[i].at)
    stocks[i][id]+=n
  }
  // No load travels twice in a single sitting.
  for(let i=0;i<3;i++){
    const id=shipment(f,i)
    if(id<3&&stocks[i][id]){
      stocks[i][id]--
      sends.push([recipient(f,i),id])
    }
  }
  sends.forEach(([i,id])=>stocks[i][id]++)
  for(const [i,d] of f.doors.entries()){
    const row=stocks[i],s=d.shop
    if(row[inputs[s]]){
      row[inputs[s]]--;row[outputs[s]]+=productivity(c,i)
      work.push(i)
      result.push((i+1)+' open')
    } else result.push((i+1)+' needs '+supply(inputs[s]))
    stocks[i]=row.map(v=>Math.min(5,v))
  }
  return {stocks,work,msg:result.join(' · ')}
}
function session(c){
  const f=c.f,{stocks,work}=forecast(c)
  const expert=work.filter(i=>professional(c,f.doors[i].shop))
  c.log(['The schoolmistress opens the meeting and closes it a moment later on the grounds that nobody is working. “We can all go home and get some sleep.”','From the other streets a little procession forms. With only one place working there is a great deal of standing about watching someone else do a job.','Two shift bells ring at once. By now nobody bothers to explain what the third empty hook in the belfry is for. A few people still keep an eye on it.','Three bells. At the sound a woman runs out of the kitchen in an apron of flour and rings a little handbell of her own. Even the chair, brought up from Lo on a blanket, makes a noise with its feet.'][work.length])
  if(expert.length)c.log(role[f.doors[expert[0]].shop][2])
  f.stocks=stocks;f.sittings++;f.meals+=work.length
  if(f.tolls)f.fund+=work.length
  if(work.length>=2)c.xp('craft')
  if(work.length===3){
    f.prosper++
    c.mark('circuit','Kept all three streets of the star city working together')
    if(f.prosper===1)c.give('orbitBadge')
  }
  if(f.ordinance==='harbour'&&work.includes(f.doors.findIndex(d=>d.shop===0)))c.give('orbitPass')
}
function council(c,add){
  const f=c.f,i=f.desk,d=f.doors[i]
  leave(c,add,'orbitLo','Close the meeting','The schoolmistress puts the board back in the cupboard.')
  if(!civic(f))return
  const w=forecast(c)
  for(let j=0;j<3;j++)if(j!==i)opt(c,add,'desk'+j,'Select '+nameAt(c,j),()=>{
    f.desk=j; c.log('You go round to the other side of the table.')
  },{group:'Streets'})
  for(let id=0;id<=3;id++)if(f.send[i]!==id)opt(c,add,'send'+id,id===3?'Keep everything':'Send '+supply(id),()=>{
    f.send[i]=id
    c.log(id===3?'The clerk rules a line through the column.':'One load of '+supply(id)+' goes to '+street(c,recipient(f,i))+' if available. '+forecast(c).msg+'.')
  },{group:'Instructions for '+street(c,i),hint:'Standing order. Gather first, then ship, then work.'})
  opt(c,add,'reverse','Reverse all routes',()=>{
    f.backwards=!f.backwards
    c.log('Three sets of porters change hats. '+forecast(c).msg+'.')
  },{group:'Streets'})
  add('sitting','Run a shift and hear petitions',{hours:8,hint:'Collect and ship, then consume one input at each workplace that can open. Capacities 5 per good. '+w.msg},()=>session(c))
  opt(c,add,'stores','Buy or contribute goods',()=>{
    c.move('orbitDepot'); c.log('A familiar sort of room. Flour on one side, lumber on the other, women sitting on sacks counting the cutlery.')
  })
  opt(c,add,'petitions','Read the petitions',()=>{
    c.move('orbitHall');c.log(f.sittings?'“The council will hear the first petitioner.”':'The great hall is still full of scaffolding. You will need to complete a shift before the people can come in.')
  })
  opt(c,add,'winter','Inspect the next shift’s weather',()=>{
    c.log(f.doors.map(({at},n)=>{
      const w=weather(c,at,c.hour+8)
      return street(c,n)+' · '+w.kind+', '+w.temp+'°, wind '+w.wind+' '+w.direction+'.'
    }).join('\n')+'\n\nForest prefers rain, waterfront prefers wind, town prefers 5 to 24 degrees. Frost or storms stop gathering without shelter or suitable clothes. Work from stores continues.')
  })
}
function depot(c,add){
  const f=c.f,i=f.desk
  leave(c,add,'orbitCouncil','Return to the council','The porter catches the last bag and sets it down with great care.')
  if(!civic(f))return
  for(const [j,[title,id,tags,base]] of trades.entries()){
    if(f.stocks[i][j])add('draw'+j,'Take '+c.item(id).name,{hint:'Take one from this street in return for one common penny in wages.',disabled:f.fund<=0?'Common purse empty':''},()=>{
      f.fund--;f.stocks[i][j]--;c.give(id);c.log('The porter salutes you with his cap. “I can get you another one by tomorrow.”')
    })
    opt(c,add,'supply'+j,'Contribute '+title,()=>{
      f.consign=j;c.log('The clerk accepts '+tags.split(' ').join(', ')+'.')
    },{group:'Gifts'})
  }
  if(f.consign>=0){
    const j=f.consign,[title,id,tags,base]=trades[j]
    choices(c,add,{id:'giveStock',label:'Give '+title,group:'Substitutes',options:materials(c,tags,base),hint:'Stock one load. The purse gives one coin in return if funded.',disabled:f.stocks[i][j]>=5?'Store full':'',effect:()=>{
      f.stocks[i][j]++;f.consign=-1
      if(f.fund>0){f.fund--;c.give('coin')}
      c.log('The clerk screws a small metal stamp down on the handle of the door. The goods are in.')
    }})
  }
  if(!f.roof)add('winterRoof','Roof all three markets',{hint:'Spend 3 timber loads in this street. Keeps gathering going through frost and storms.',disabled:f.stocks[i][0]<3?'Need three loads of timber':''},()=>{
    f.stocks[i][0]-=3;f.roof=true;c.log('No two streets see the same weather. It takes a week to persuade the architect to leave the sunny side of the roof open until he’s seen it rain from underneath.')
  })
}
const letters=[
  ['The empty seat','A man from the yard sits in the place reserved for the father of one of the schoolchildren.\n\n“I don’t know what to tell you. I build boats. I work away, three or four weeks at a stretch. Every time I come home I have to pay a piece of silver to get to my own street. The boy says they make him pay twice a day.”','Let the porters collect tolls','Two men stand by the road. One collects a penny. The other, at his own expense, puts it in the boy’s pocket.','Abolish the penny','The man from the yard goes down on his knees and makes a little boat out of the bill. The schoolchildren sail it on the nearest puddle.'],
  ['A chair for strangers','“Some of you don’t remember. You were very young when your streets came. The whole place moved a long way in one night. If we can move a street, surely we can move a chair. And if we can move a chair, surely we can let somebody sit in it.”\n\nThe woman points out three people still standing at the back.','Invite the Rain Street','Eight new members take a single seat round the table. There is a certain amount of difficulty with the cushion.','Invite the shipwrights','The men and women of the travelling yard have brought their own stools. They form a second ring round the first.'],
  ['The last speaker','A small boy climbs up onto the table. He has marks on his forehead exactly like the feet of the chair. “We found this in the place that was left when you took the street away.”\n\nHe puts a very small, very old hand in yours. Somewhere on the beach in Lo, four wooden feet take a step by themselves.','Give the child the keys','He puts the keys on the ground. Together the two of you make the smallest possible house with them.','Keep the public keys','You leave him one key, the one that opens the stair cupboard in the dark between the stars. It fits the trunk he keeps his toys in.']
]
function hall(c,add){
  const f=c.f
  leave(c,add,'orbitCouncil','Go back to the desk','The next shift is due.')
  if(!civic(f))return
  if(!f.townName) add('nameTown','Give the town a name',{hours:0,input:{label:'Name on the register',initial:'Nearside',limit:38}},answer=>{
    f.townName=answer||'Nearside'
    c.log('In a tall, pencilled hand the clerk enters “'+f.townName+'” on the first line of an empty page. Below it he writes “Recorder, '+c.name+'.”')
  })
  const n=f.petitions.length
  if(n<3){
    const [title,msg,a,answerA,b,answerB]=letters[n]
    const term=n===2?f.prosper>0:f.sittings>n
    opt(c,add,'readVote','Hear '+title,()=>{
      f.listening=true
      c.log(msg)
      if(!n){
        if(c.past==='cell')c.log('You recognise the man. In the old office you used to enter his deductions. Sometimes you kept one.')
        if(c.past==='siege')c.log('His hands are scarred from a yard hook. He was one of the men who brought the boats in after the siege. He notices you only at the last moment and stands to attention.')
        if(c.past==='court')c.log('You sang at his wedding. You are still waiting for the last of your fee. The boy has his mother’s eyes.')
      }
    },{disabled:term?'':n===2?'Open all three workplaces together':'Hold another shift'})
    if(f.listening){
      const enact=(j,text)=>{
        f.petitions.push(j);f.listening=false;c.log(text);c.xp('heart',2)
        if(!n){f.tolls=!j;if(j)f.fund+=2}
        if(n===1)f.ordinance=j?'harbour':'share'
        if(n===2){
          c.mark('heir','Decided who holds the keys of the star city')
          if(j)c.give('orbitCityKey')
          else c.give('orbitToy')
        }
      }
      opt(c,add,'approve',a,()=>enact(0,answerA),{hint:['Collect a common penny from each open street per shift.','Add one extra unit of output at workshops with a related public trust.','Carry a little house that helps you speak and see.'][n]})
      opt(c,add,'amend',b,()=>enact(1,answerB),{hint:['Receive two pennies from the boatman once.','Gain a Knife Tide favour letter whenever the yard opens.','Keep the key to every city tool shed.'][n]})
      if(n===0&&['cell','siege','court'].includes(c.past))opt(c,add,'remember','Call him by his old name',()=>{
        f.friend=true;f.fund+=4
        enact(1,'“Will.”\n\nIt is a very small noise. You were never sure afterwards whether you said it out loud. He walks the length of the room and puts his arms around you. Behind him the administrator quietly withdraws the bill. An anonymous gift covers the unpaid fees.')
      },{hint:'Make a personal appeal. Settle the dispute with a gift of four extra pennies.'})
    }
  }
  if(f.petitions.length>=2){
    for(const [id,label] of [['harbour','the yard delegation'],['share','the public trusts']])if(f.ordinance!==id)add('delegate'+id,'Give the floor to '+label,{hours:1,hint:id==='harbour'?'A letter for the fleet per working yard shift.':'Rain Street backs the yard, the orchard the school and the miners the kitchen. Trust grants one extra output.'},()=>{
      f.ordinance=id;c.log('An exchange of personal belongings. Somebody has been keeping a little dog under the chair.')
    })
  }
}
export const foundTown=[stars,fish,o('sun2 meet'),lights,o('union sun3 foot0 foot1 foot2 question road0 road1 road2 losky wear:orbitRoad sun2 downLight stake anchor out go:fell go:woods go:green stake anchor out go:market buy:wood buy:wood buy:ink buy:ink stake anchor lo change plot0 kind0 foundwood plot1 kind1 foundink plot2 kind2 foundbread out')]
export default {
  init:()=>({stocks:[[1,1,1],[1,1,1],[1,1,1]],send:[3,3,3],desk:0,consign:-1,sittings:0,meals:0,prosper:0,petitions:[]}),
  places:{
    orbitCouncil:place('The three streets','A round slate table with a narrow cut all down the middle where the road runs through it. Three wooden trays, each containing a handful of counters. They don’t seem to mind the weather.'),
    orbitDepot:place('Public stores','The inspector taps the barrels, beginning at the bottom, with a little knife shaped like a thumb.'),
    orbitHall:place('The open meeting','The council sits at the school on a low bank of benches. On the other side of the wall a child is being taught to blow a very small trumpet.')
  },
  items:{
    orbitBadge:{name:'Three-shift badge',desc:'Three overlapping circles cut from the same silver penny.',tags:'silver',slot:'charm',traits:{craft:1,heart:1}},
    orbitToy:{name:'The house of little keys',desc:'When you put an eye to the door you can see somebody looking in from the other side.',slot:'charm',traits:{speech:2,sight:3}},
    orbitCityKey:{name:'Public key of Lo',desc:'One size fits every workshop in the star city.',tags:'brass metal tool',slot:'tool',traits:{craft:2,haul:3}}
  },
  scene(c){
    const f=c.f
    if(!f.lo)return
    if(c.at==='orbitSurvey'){
      const s=local(c,f.survey)
      return s.label+' · Local supply '+supply(s.id)+' ×'+s.n+' this shift. A business using local supply makes an extra load.'
    }
    if(!civic(f))return
    if(c.at==='orbitCouncil')return (f.townName||'New town')+' · Shift '+(f.sittings+1)+' · Common purse '+f.fund+'. '+forecast(c).msg+'.\n\n'+streets(c)
    if(c.at==='orbitDepot')return nameAt(c,f.desk)+' · '+inventory(f.stocks[f.desk])+' · Common purse '+f.fund+'.'
    if(c.at==='orbitHall')return (f.townName||'The town needs a name')+' · '+f.petitions.length+'/3 petitions heard · '+f.prosper+' shifts with all three streets at work.'
  },
  actions(c,add){
    const f=c.f
    if(!f.lo)return
    if(c.at==='orbitLo'&&civic(f))opt(c,add,'council','Convene the three streets',()=>{
      c.move('orbitCouncil')
      c.log('The schoolmistress calls out the names of the shops. The porters take up the chalk.')
    })
    if(c.at==='orbitCouncil')council(c,add)
    if(c.at==='orbitDepot')depot(c,add)
    if(c.at==='orbitHall')hall(c,add)
  },
  tests:[
    {name:'town meeting',steps:[foundTown,o('council sitting petitions'),{id:'orbit:nameTown',answer:'West by Home'},o('readVote approve out send0 desk1 send1 desk2 send2 reverse winter sitting petitions readVote amend readVote approve out stores out')],check:c=>c.f.townName==='West by Home'&&c.done('orbit:heir')},
    {name:'an old wedding debt',steps:[o('path:past path:pastcourt'),foundTown,o('council sitting petitions readVote remember')],check:c=>c.f.friend}
  ]
}
