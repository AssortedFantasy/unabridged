// In the rate book, the second coach is a trip you plan and drive in miniature.
// No auto-tick. Fares settle only at the Cut. c.move is used only for tickets
// explicitly punched afterwards. milestone village:coach opens a return from orchard.
import {act,adults,person,clamp,note,bond} from './common.mjs'
import {clueOnRoad,findCase,onCase,caseScene,inquiry} from './inquest.mjs'
const stop=['Malt End','Orr Ferry','Shingle Bay','Candle Fen','Hartwood','Red Cantons','Yearwood']
const hubs=['villageEnd','quay','coast','fen','woods','vine','orchard']
const roads=[[0,1,2],[0,4,2],[0,5,2],[1,2,2],[1,3,2],[2,3,3],[3,4,1],[3,6,3],[4,5,2],[5,6,2]]
const between=(a,b)=>a===b?0:roads.find(([x,y])=>near(a,b,x,y))?.[2]
const options=[
  ['springs','High springs',3,'Add one space.'],
  ['relay','Post horses',4,'Two extra miles on every circuit.'],
  ['shed','Wayside shed',3,'One free unload and later pickup per circuit.'],
  ['ferry','Ferry warrant',4,'Cross between Orr Ferry and the Yearwood in two miles.'],
  ['lamp','Road lamps',3,'Gain two miles on every delivery deadline.'],
  ['box','Parcel drawer',4,'The smallest parcel in your load rides free of space.']
]
const tales={
  Water:[
    [0,3,1,5,'A boot full of pear seedlings','The toes of the boot are split. You can see the long white roots feeling for something to hold on to.','Mica’s apprentice runs down to the wet ground and treads the boot into the mud. A tree is the first thing to stand upright here since the storm.'],
    [3,2,2,8,'A box of winter pears','The first crop is short and extraordinarily hard. The sea captains say they last all the way to the Spice Islands.','The captain has the whole crew ashore to see where the pears come from. She leaves a sack of dry meal in exchange.']
  ],
  Cook:[
    [0,5,2,3,'A tureen of passenger soup','The lid keeps lifting an inch at a time to let off steam.','A small boy takes your place at the table and has seconds. On the way out you see him filling a jar for someone else.'],
    [5,1,1,8,'An empty bowl','Only the smallest blue bowl of the supper service came back. Inside it is the address of a man who went away hungry.','The man sits on a wall with the empty bowl in both hands. A procession of people file past him. Each puts in a spoonful of something from home.']
  ],
  Writer:[
    [0,1,1,2,'A very small invitation','The envelope is just large enough for the words COME ANYWAY.','At the ferry two people open the letter together. They put it in an old tobacco box and walk away arm in arm.'],
    [1,6,2,7,'A couple in borrowed clothes','The last time the Tofts went on a honeymoon somebody called the whole regiment back on duty.','They ask to be left in the orchard until the trees lose count.']
  ],
  Steps:[
    [0,4,1,2,'A man who can stop walking','Inside is a passenger who has paid expressly to sit down the whole way.','In Hartwood he gets down, takes his boots off and puts them up on a branch. He walks away barefoot.'],
    [4,2,2,9,'Seven pairs of worn-out soles','A cobbler has drawn a map of the streets on the bottom of each.','The coastguard hangs a pair on a nail at the end of every road out of town. From here on, he says, you are on your own time.']
  ],
  Shroud:[
    [0,6,2,5,'A box with handles','A long narrow box draped in black. The man on the gate will not ask for a ticket.','The mourners arrive carrying bouquets. The box opens to reveal a fiddle of exceptional size. You can feel the first deep note in your ribs.'],
    [6,3,1,7,'A very cheap hat','Somebody has sat on it. A message pinned to the lining reads “This is all I want buried.”','You lay the hat down at the water’s edge and wait. A little flotilla of ducklings tows it off into the mist.']
  ]
}
const ordinary=[
  [0,1,1,3,'Hooks for the ferry'],[0,4,1,3,'Night watch lanterns'],[0,5,1,3,'Fresh bread'],[0,2,2,6,'A wheelwright and tools'],[0,3,1,4,'A length of blue wool'],[0,6,2,5,'A nursery class'],
  [1,0,1,9,'River mail'],[1,3,1,6,'A leaky basket of live bait'],[2,0,2,11,'Sea coal'],[2,3,1,8,'A barrel of salt'],[3,0,1,10,'A sack of peat'],[3,5,2,10,'A reed merchant’s stall'],
  [4,0,1,9,'An armful of split logs'],[4,6,1,7,'Two trays of acorns'],[5,0,2,10,'A basket of blue grapes'],[5,4,1,7,'A barrel of cider'],[6,0,1,11,'An envelope full of seeds'],[6,1,2,10,'A cart packed up in pieces']
]
const marketName=['the lane','a ferryman','two salt rakers','a rush cutter','a charcoal burner','a grower','an apothecary']
const perks={
  Water:'Gain a mile on the road between Orr Ferry and Candle Fen.',
  Cook:'An extra mile of fodder on every trip.',
  Writer:'Add one mile to all deadlines.',
  Steps:'Gain a mile on the road between Hartwood and the Red Cantons.',
  Shroud:'Keep an extra seat on the coach.'
}
const trip=act('On the road')
const table=act('Coach office')
export const coaches=()=>({coach:{turn:0,trip:null,stars:0,rides:0,route:[],parts:[],map:false,won:{},history:[]}})
export const coachItems={
  villageSeventh:{name:'Sunday punch',desc:'A brass ticket punch with one day missing from the wheel.',slot:'tool',traits:{speed:2,lore:2,focus:2},tags:'tool brass metal'},
  villageWhip:{name:'The second coachman’s reins',desc:'The reins from the first coach were found still threaded through the rings. This pair has a clasp you can undo with one hand.',slot:'hand',traits:{speed:3,haul:3},tags:'leather tool'}
}
const office=c=>c.f.coach
const current=c=>office(c).trip
const earned=(d,k)=>d.won[k]===2
const active=(c,k)=>office(c).parts.includes(k)
const near=(a,b,x,y)=>a===x&&b===y||a===y&&b===x
function distance(c,a,b){
  const d=office(c)
  if(near(a,b,1,6)&&(active(c,'ferry')||c.done('legacy:common')))return 2
  if(near(a,b,1,3)&&earned(d,'Water')||near(a,b,4,5)&&earned(d,'Steps'))return 1
  return between(a,b)
}
function closest(c,from){
  const scores=stop.map((_,i)=>i===0?0:99)
  for(let pass=0;pass<6;pass++)for(let a=0;a<7;a++)for(let b=0;b<7;b++){
    const n=distance(c,a,b)
    if(n)scores[a]=Math.min(scores[a],scores[b]+n)
  }
  return scores[from]
}
const showRoads=c=>stop.map((n,i)=>n+' → '+stop.map((a,b)=>distance(c,i,b)?a+' '+distance(c,i,b):'').filter(Boolean).join(', ')).join('\n')
function welcome(c){
  return Object.keys(c.f.mile.done).filter(k=>tales[k]&&!earned(office(c),k))
}
const seat=(c,k)=>c.f.mile.done[k]
const part=(c,k)=>tales[k][office(c).won[k]||0]
function description(c){
  const d=office(c)
  const stories=welcome(c).map(k=>c.f.mile.list[k].name+' · '+part(c,k)[4]+' · '+stop[part(c,k)[0]]+' → '+stop[part(c,k)[1]])
  return 'By the bakehouse a second coach stands on the wheels of the first. The driver is looking for someone who can bring a full load home.\n\n'+
    'Routes driven '+d.turn+' · '+d.stars+' fare marks · '+d.rides+' tickets. '+(d.parts.length?options.filter(([k])=>active(c,k)).map(([,s])=>s).join(', ')+'.':'')+
    '\n\nChoose a commission or take ordinary fares. Pick up parcels at their origin and return to Malt End within your mileage. Road miles use no outside time. Two timely commissions earn each passenger’s service.\n\n'+
    (stories.join('\n')||'New commissions come from placing travellers at the Cut.')
}
function board(c,k=''){
  const f=c.f,d=office(c),n=d.turn
  const parcels=[]
  function put(a,key='',id=0){
    const [from,to,size,due,label,story,finish]=a
    parcels.push({key,from,to,size,id,label,due:due+(active(c,'lamp')?2:0)+Number(earned(d,'Writer')),story:story||'',finish:finish||'',status:'waiting'})
  }
  if(k)put(part(c,k),k)
  for(let j=0;j<6;j++){
    const pair=6+2*j
    put(ordinary[pair+(j+n)%2])
  }
  for(let j=0;j<3;j++)put(ordinary[(2*j+n)%6])
  const residents=adults(f).filter(p=>!p.illness&&!p.grief)
  if(residents.length){
    const p=residents[n%residents.length]
    put([0,1+(p.h+n)%6,1,6,p.name+' · day ticket','The kitchen has been talking about this trip since breakfast.'], '',p.id)
  }
  const miles=11+Number(active(c,'relay'))*2+Number(earned(d,'Cook'))+Number(c.trait('speed')>=2)+Number(c.done('legacy:dry'))+3*Number(d.inquest?.result==='road')
  const holds=3+Number(active(c,'springs'))+Number(earned(d,'Shroud'))
  d.trip={n:0,used:0,miles,holds,parcels,lay:false}
  d.map=false
  c.log('The driver hands you the waybill. “First load here. The rest is up to you.”')
}
const packed=t=>t.parcels.filter(x=>x.status==='aboard')
const served=t=>t.parcels.filter(x=>x.status==='delivered')
const weight=(c,l)=>l.reduce((s,x)=>s+x.size,0)-Number(active(c,'box')&&l.some(x=>x.size===1))
const line=x=>x.label+' · '+x.size+' space · '+stop[x.from]+' → '+stop[x.to]+' by mile '+x.due
export function coachScene(c){
  const d=office(c),t=d.trip
  if(onCase(c))return caseScene(c)
  if(!t)return description(c)+(d.map?'\n\n'+showRoads(c):'')
  const load=packed(t),made=served(t)
  const copy=stop[t.n]+' · mile '+t.used+'/'+t.miles+' · '+weight(c,load)+'/'+t.holds+' space · '+made.length+' delivered. Home in '+closest(c,t.n)+' miles.'
  const freight=load.map(line).join('\n')||'Empty.'
  const k=t.parcels.find(x=>x.key)
  return copy+'\n\nAboard · '+freight+(k?'\n\nCommission · '+line(k)+' · '+(k.status==='delivered'?k.on?'on time':'late':k.status):'')+
    (d.map?'\n\n'+showRoads(c)+'\n\n'+t.parcels.filter(x=>x.status==='waiting').map(line).join('\n'):'')
}
function move(c,b,n){
  const t=current(c)
  t.used+=n;t.n=b
  const unload=packed(t).filter(x=>x.to===b)
  for(const x of unload){
    x.status='delivered';x.on=t.used<=x.due
    if(x.finish)c.log(x.on?x.finish:'You arrive too late. The parcel is left at the gatehouse to be called for. The commission can be tried again.')
  }
  c.log('At '+stop[b]+'. '+(unload.length?unload.map(x=>x.label+(x.on?' on time.':' late.')).join(' '):'No one getting off.'))
}
function settle(c){
  const d=office(c),t=d.trip,f=c.f,loads=served(t),quick=loads.filter(x=>x.on)
  const pay=loads.length+quick.length,stars=quick.length
  c.give('coin',pay);c.xp('wild',Math.min(3,stars||1))
  for(const x of loads){
    if(x.on&&!d.route.includes(x.to)&&x.to)d.route.push(x.to)
    const p=person(f,x.id)
    if(p){bond(p,x.on?2:1);p.money=clamp(p.money+2,0,120)}
    if(x.to===0){
      if([2,5,6].includes(x.from))f.food=clamp(f.food+3,0,80)
      else f.fund=clamp(f.fund+3,0,500)
    }
    if(!x.key||!x.on)continue
    const k=x.key,r=seat(c,k),traveller=person(f,r.id)
    d.won[k]=(d.won[k]||0)+1
    if(traveller)bond(traveller,2)
    else if(!r.id)f.jobs[r.job]=clamp((f.jobs[r.job]||0)+4,0,20)
    if(earned(d,k)){
      c.mark('round'+k,'Kept a second promise to '+f.mile.list[k].name)
      note(c,x.label+' delivered. '+perks[k],true)
    }
  }
  d.turn++;d.stars+=stars;d.rides=Math.min(12,d.rides+Number(stars>0))
  d.history.unshift('Day '+f.day+' · '+loads.map(x=>x.label).join(', ')+' · '+pay+' coin.')
  d.history.length=Math.min(5,d.history.length)
  d.trip=null;d.map=false
  c.log('You come home with '+pay+' coin and '+stars+' fare marks.'+(stars?' A ticket is punched.':''))
  if(d.route.includes(6)&&c.mark('coach','Drove a coach right to the Yearwood'))c.log('You can now punch a ticket in the Yearwood for a direct return to Malt End.')
  if(Object.values(d.won).filter(n=>n===2).length>=3&&c.mark('driver','Finished three passengers’ rounds')){
    c.give('villageWhip');c.log('The driver has been keeping a second pair of reins under the seat. “I think you’ll be needing these.”')
  }
}
function plan(c,add){
  const d=office(c)
  for(const k of welcome(c)){
    const [a,b,size,due,what]=part(c,k)
    table(add,'drive'+k,what,stop[a]+' → '+stop[b]+'. '+size+' space by mile '+due+' before bonuses. After two · '+perks[k],()=>board(c,k),{hours:1})
  }
  table(add,'driveFree','Take ordinary fares','One coin per delivery and another if timely. Return within mileage.',()=>board(c),{hours:1})
  for(const [k,title,n,hint] of options)if(!active(c,k))table(add,'fit'+k,title+' · '+n+' marks',hint,()=>{
    d.parts.push(k);d.stars-=n;c.log('The wheelwright hands back your coach. '+hint)
  },{group:'Fittings',disabled:d.stars<n?'Need '+n+' fare marks':''})
  if(d.rides)for(const n of d.route)table(add,'ticket'+n,'Ride to '+stop[n],'Use one ticket. Travel in one hour.',()=>{
    d.rides--;c.move(hubs[n]);c.log('A little spray of gravel on the verge. You step down in '+stop[n]+'.')
  },{group:'Punched tickets',hours:1})
  if(d.history.length)table(add,'portTrips','Read the day book','Last five circuits.',()=>c.log(d.history.join('\n')))
}
export function coachActions(c,add){
  const d=office(c),t=d.trip
  if(onCase(c))return inquiry(c,add)
  if(t)clueOnRoad(c,add)
  else findCase(c,add)
  table(add,'roadMap',d.map?'Fold the route map':'Check the route map','See road lengths and waiting loads.',()=>{d.map=!d.map;c.log(d.map?'You open the map.':'You fold the map.')})
  if(!t)return plan(c,add)
  for(let b=0;b<7;b++){
    const n=distance(c,t.n,b)
    if(!n)continue
    const ready=t.parcels.filter(x=>x.from===b&&x.status==='waiting').map(x=>x.label)
    const unload=packed(t).filter(x=>x.to===b).length
    trip(add,'roll'+b,'Drive to '+stop[b]+' · '+n+' miles',unload+' to deliver. '+(ready.length?'Waiting · '+ready.join(', '):'No pickups.'),()=>move(c,b,n),{disabled:t.used+n+closest(c,b)>t.miles?'Too far to get home':''})
  }
  t.parcels.forEach((x,i)=>{
    if(x.status==='waiting'&&x.from===t.n){
      trip(add,'board'+i,'Load '+x.label,line(x),()=>{
        x.status='aboard';c.log(x.story||'You put the parcel from '+marketName[t.n]+' under the bench and pass a strap around it.')
      },{group:'At this stop',disabled:weight(c,[...packed(t),x])>t.holds?'Full coach':''})
    }
    if(x.status==='aboard'&&(x.from===t.n||active(c,'shed')&&!t.lay))trip(add,'lay'+i,'Set down '+x.label,'Leave for pickup here.',()=>{
      if(x.from!==t.n)t.lay=true
      x.from=t.n;x.status='waiting';c.log('You leave the load in the care of the ostler.')
    },{group:'Repack'})
  })
  if(!t.n&&served(t).length)trip(add,'payRoad','Settle the fares','End the run. Keep delivered fares only. Timely deliveries earn marks and unlock ticket destinations.',()=>settle(c))
  trip(add,'portCancel','Return the waybill','Cancel this run and forfeit all fares. No other loss.',()=>{
    d.trip=null;d.map=false;c.log('The relief coach takes over. No money changes hands.')
  })
}
export function coachReturn(c,add){
  const d=office(c)
  if(c.at==='orchard'&&d?.rides&&d.route.includes(6))table(add,'coachHome','Ride the coach to Malt End','One ticket. '+d.rides+' remaining.',()=>{
    d.rides--;c.move('villageEnd');c.log('The last passenger off the coach is carrying two pairs of boots.')
  },{hours:1})
}
