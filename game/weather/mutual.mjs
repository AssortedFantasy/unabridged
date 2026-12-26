// A season of underwriting and interference alongside the Weather Yard.
// Claims are evaluated at the insured hour by tick, before forecasts expire.
// weather:mutual, common, marble, grey, clearcase. No access to the player's
// own money except explicit, capped investments.
import {zones,weather} from './climate.mjs'
import {stock,change,mark,previewChange} from './still.mjs'
import {day} from './crises.mjs'
export const room='weatherUnder'
const bank='Friendly Society for Rain'
export const hall={name:'The umbrella room',links:['weatherYard'],desc:'A schoolroom full of umbrellas. The last eight on the back row are open. Under each sits an old man in a green velvet jacket, adding up the losses of the winter before you were born.'}
export const goods={
 weatherSeal:{name:'Seal of the mutual',slot:'charm',tags:'seal brass tool',traits:{guile:2,heart:1,speech:2},desc:'A blue enamel umbrella folded into a buttonhole.'},
 weatherBribe:{name:'The treasurer’s pocket',slot:'tool',tags:'cloth coin',traits:{luck:3,guile:2},desc:'Deep enough for two silver bars, just.'},
 weatherWire:{name:'Stolen weather wire',slot:'offhand',tags:'wire metal instrument',traits:{shock:2,focus:2,sight:2},desc:'At the Friendly Society, send a second order down the line each round.'}
}
const peril={
 wet:['rain or snow',w=>w.wet,'rain','clear'],
 cold:['snow or blizzard',w=>w.snow,'snow','heat'],
 blow:['wind 3+',w=>w.wind>=3,'storm','clear'],
 still:['wind 0 or 1',w=>w.wind<2,'fog','storm'],
 dry:['no precipitation',w=>!w.wet,'clear','rain'],
 shade:['no direct sun',w=>!['clear','heat'].includes(w.kind),'cloud','clear'],
 sun:['direct sun',w=>['clear','heat'].includes(w.kind),'clear','cloud'],
 mild:['snow-free skies',w=>!w.snow,'heat','snow']
}
// name, local venture, risks across seasons, claim, word from the depot
const lives={
 orr:['Widow Nettle','the orphanage roof',['wet','blow'],8,'The nail holes make constellations on the dormitory floor.'],
 marsh:['Drum','the last pollinators',['cold','wet'],10,'Every beekeeper has put a fistful of straw in the chimney.'],
 high:['Shears','a rope bridge',['blow','cold'],14,'There is only one ticket for the crossing. It is passed back over on a string.'],
 sun:['Joy','the closing of the well',['dry','sun'],12,'A little girl at the bottom calls up to say she can see the stars.'],
 court:['Nod','a jury of boatmen',['still','blow'],8,'They must moor together to reach a verdict.'],
 jade:['Ochre','a drying floor',['wet','shade'],13,'Hundreds of small yellow fish lift their tails in the same direction.'],
 frost:['Dell','the sleigh road',['mild','sun'],14,'The workmen can feel the sea rise and fall through the handles of their picks.'],
 steppe:['Father Able','the night race',['cold','still'],9,'The first hundred runners take the lamps. The second hundred are led by the smell of sweat.'],
 sky:['Burr','the painted sails',['wet','still'],11,'Every sail has a picture of the town it is to land in.'],
 shore:['Knuckle','the last rock pool',['sun','dry'],7,'There is a little country in each pool. When the sun comes out they go to war over shade.']
}
const ids=Object.keys(lives)
const arrivals=['The red man folds a corner of the paper and licks it.','A young deaf woman passes you a slate with your own figures written on it backwards.','A man with a wet hat has been in this room for twenty years. He lets you sit down.','Somebody has put an open umbrella over the clock. Even the clerk has taken off his shoes.']
const speed=(c,d)=>c.rank('lore')>=4||c.f.stations[d.z]||c.wears('weatherNeedle')||c.f.master
const at=(c,d)=>weather(c,zones[d.z][0],d.due)
const hit=(d,w)=>peril[d.key][1](w)
const stake=d=>lives[d.z][3]
const left=(c,d)=>d.due-c.hour
const coin=n=>n+' coin'
const key=d=>peril[d.key][0]
const title=d=>lives[d.z][1]+' · '+zones[d.z][1]
const covered=d=>d.sign==='full'||d.sign==='half'
const risk=d=>d.sign==='half'?Math.ceil(stake(d)/2):stake(d)
const upcoming=(c,u)=>u.rows.filter(d=>!d.reading&&left(c,d)>0)
const wires=(c,u)=>2+Number(c.wears('weatherWire'))+Number(!!u.invested)+Number(!!u.signal)
const won=u=>u.cash>=16+u.invested
const level=u=>u.friends>=6&&won(u)?'a public trust':won(u)?'a private fortune':u.friends>=6?'a ruin with friends':'receivership'
const book=c=>c.f.mutual
function start(c){
 c.f.mutual={n:0,cash:20,friends:0,claims:0,invested:0,clues:[],
   record:[],towns:{},enemy:c.rand(4),cleared:false,changed:0}
 c.log('The old men offer you twenty silver pennies of the Society’s capital and the four remaining meetings before dissolution. “Anything beyond sixteen, less any money you put in, you may keep. We should like the roofs to stay on, where convenient.”')
 round(c)
}
function round(c){
 const u=book(c)
 u.n++;u.orders=0;u.rows=[];u.page='offers';u.closed=false;u.cleared=false
 const bag=[...ids]
 for(let i=0;i<6;i++){
   const z=bag.splice(c.rand(bag.length),1)[0],p=lives[z],key=p[2][c.rand(2)]
   const fee=Math.floor(p[3]/2)+c.rand(4)-1
   u.rows.push({z,key,fee,due:c.hour+6+(i%3)*3,sign:'',hedge:false})
 }
 // The same hand tampers with one instrument each round. The suspects
 // leave different physical traces; accepting cover lets you examine them.
 u.rig=c.rand(6)
 u.deadline=c.hour+12
 c.log('Meeting '+u.n+' of four. '+arrivals[u.n-1]+' The chits mature in six, nine and twelve hours.')
}
function margin(c,d){
 const w=at(c,d)
 const precise=speed(c,d)||d.survey||d.wire||left(c,d)<=3
 if(!precise)return 'Now '+mark(weather(c,zones[d.z][0]))+' · inspect for forecast'
 const crooked=d.exposed&&!book(c).caught&&!book(c).cleared
 return 'Forecast '+mark(w)+' · '+(crooked?'scratched seal, loss will be reported':hit(d,w)?'claim expected':'likely clear')
}
function summary(c,u){
 const count=Math.max(0,wires(c,u)-u.orders)
 return 'Meeting '+u.n+'/4 · '+coin(u.cash)+' in reserve · '+friends(u)+' · '+u.claims+' paid · '+Math.max(0,u.deadline-c.hour)+'h left · '+count+(count===1?' wire order.':' wire orders.')
}
const friends=u=>u.friends+(u.friends===1?' friend':' friends')
const traces=[
 ['bone glue','a forked thumbprint','the smell of pipe smoke','brown paper'],
 ['blue ink','a forked thumbprint','the smell of almonds','brown paper'],
 ['blue ink','a plain thumbprint','the smell of pipe smoke','greaseproof paper'],
 ['bone glue','a plain thumbprint','the smell of almonds','greaseproof paper']
]
const suspects=['Reed, the seal maker','Cass, the switchwoman','Mercy, the tea girl','Orme, the manager']
const motives=[
 '“You have to make it rain over a roof to find a leak. I was sick of paying for holes no one had seen.” Reed has spent eleven years fitting the homes of the poor with good brass gutters.',
 'Cass is twenty miles down the telegraph line by the time they cut the wire. Under her desk there is a second set of chits made out to the families of the men who died digging the conduit.',
 'Mercy has learned to steam a tin open without leaving a mark. All autumn she has been turning hail to diamonds for a man who tells her that is what he does for a living.',
 'The manager has a little book of days that have yet to happen. Every entry ends with the same three words. Society finally dissolved.'
]
function trace(c,u){
 if(u.caught||u.clues.length>=4)return
 const i=u.clues.length
 u.clues.push(traces[u.enemy][i])
 c.log('Between the inner and outer seal you find '+u.clues[i]+'. Hett takes a rubbing. Someone is putting a finger on the scales.')
}
export function settleMutual(c,from,to){
 const u=book(c)
 if(!u||u.ended||u.closed)return
 const lines=[]
 for(const [i,d] of u.rows.entries()){
   if(d.reading||d.due>to)continue
   const w=at(c,d),natural=hit(d,w),crooked=i===u.rig&&!u.caught&&!u.cleared
   const claim=natural||crooked
   d.reading=mark(w);d.claim=claim;d.crooked=crooked
   if(u.page==='detail'&&u.pick===i)u.page='offers'
   let result
   if(covered(d)){
     let payout=claim?risk(d):0
     if(d.hedge&&payout>0)payout=Math.min(payout,2)
     u.cash-=payout
     if(claim)u.claims++
     const protectedLife=d.sign==='full'||!natural||d.relief
     if(protectedLife){u.friends++;u.towns[d.z]=(u.towns[d.z]||0)+1}
     if(crooked&&!natural&&!d.exposed)trace(c,u)
     result=claim?'paid '+payout+(d.hedge?' after reinsurance':'')+(crooked&&!natural?' on a false report':''):'kept premium'
     if(!protectedLife)result+=' · half ruined'
   }else if(d.sign==='bet'){
     const gain=claim?stake(d):0
     u.cash+=gain
     if(natural&&!d.relief)u.friends--
     result=claim?'won '+gain+' on failure':'lost stake'
   }else{
     if(d.relief){u.friends++;u.towns[d.z]=(u.towns[d.z]||0)+1}
     result=d.relief?'relief arrived':natural?'uninsured damage':'untouched'
   }
   d.result=result
   if(d.sign||d.relief)lines.push(lives[d.z][0]+' · '+result)
 }
 if(lines.length)c.log(lines.join('\n'))
 if(to>=u.deadline){
   u.closed=true;u.page='audit'
   const row='Meeting '+u.n+' · '+coin(u.cash)+' · '+friends(u)+'.'
   u.record.push(row)
   c.log(row+' The committee stands adjourned. Return to the umbrella room in the Weather Yard.')
 }
}
export function mutualScene(c){
 const u=book(c)
 if(!u)return 'It costs nothing to take a chair. For four twelve-hour meetings the old men will let you gamble with their money.'
 if(u.ended)return 'Under your portrait someone has written “'+c.name+' · '+(u.outcome==='public'?'the people’s umbrella':u.outcome==='grey'?'accounts missing':won(u)?'the marble staircase':'receivership')+'”. '+u.record.at(-1)
 const s=summary(c,u)
 if(u.page==='case')return s+'\nHett’s rubbings · '+(u.clues.join(' · ')||'none')+'. Inspect a scratched seal before the chit matures, or pay a false claim.'
 if(u.closed)return s+'\n'+u.rows.map(d=>lives[d.z][0]+' · '+d.reading+' · '+d.result).join('\n')+(u.n===4?'\nThe committee expects '+level(u)+'.':'')
 if(u.page==='detail'){
   const d=u.rows[u.pick]
   return s+'\n'+title(d)+'. '+lives[d.z][4]+'\nReading for '+key(d)+' in '+left(c,d)+'h. '+margin(c,d)+'.'+
     (d.wire?' Telegraph · '+d.wire+' from '+day(d.wireStart??d.due)+' for 4h.':'')
 }
 return s+'\nAccept up to three chits. A full policy earns goodwill even if it costs you the reserve. Every reading is real. You can still change the weather.'
}
export function mutualNote(c){
 const u=book(c)
 return u&&!u.ended?(u.closed?'Friendly Society adjourned. Return to the umbrella room at the Weather Yard.':summary(c,u)+' Umbrella room, Weather Yard.'):''
}
function casebook(c,u,add){
 const group='The crooked seal'
 for(const [i,who] of suspects.entries()){
   add('accuse'+i,'Accuse '+who,{group,hours:0,hint:traces[i].join(' · '),disabled:u.clues.length<2?'Collect two rubbings':u.wrong?.includes(i)?'Already cleared':''},()=>{
     if(i===u.enemy){
       c.log(motives[i]+'\n\nHett puts the two halves of the seal in different pockets. “I like to know who is going to make it rain.”')
       u.caught=true;u.friends+=2;u.cash+=5;c.mark('clearcase','The umbrella inquiry')
       if(!c.has('weatherWire'))c.give('weatherWire')
       u.page='offers'
     }else{
       u.cash-=4;u.friends--; (u.wrong??=[]).push(i)
       c.log('The committee pays four pennies for slander. The accused returns your umbrella inside out.')
     }
   })
 }
 add('backcase','Close the drawer',{hours:0},()=>{u.page='offers'})
}
function offer(c,u,d,i,add){
 const group='At the green baize'
 const taken=u.rows.filter(r=>r.sign).length
 const back=()=>{u.page='offers'}
 add('chits','Return to all chits',{group,hours:0},back)
 if(!d.survey)add('inspect','Read the instrument and inspect the seals',{hours:c.rank('lore')>=3?0:1,group,hint:'See the forecast. A damaged seal gives a clue.'},()=>{
   d.survey=true
   c.log(zones[d.z][1]+' · '+margin(c,d))
   if(u.rig===i&&!u.caught){
     d.exposed=true;trace(c,u)
     c.log('The outer seal can be lifted with the point of a pin. The hand will report a loss even in fair weather.')
   }
 })
 if(d.exposed&&!u.cleared&&!u.caught){
   add('reseal','Reseal under Hett’s hand',{group,hours:0},()=>{u.cleared=true;c.log('The needle settles at its true reading.')})
 }
 if(!d.sign&&taken<3){
   for(const [id,verb,fee,hint] of [
     ['full','Underwrite in full',d.fee,'Pay '+stake(d)+' on loss. A friend either way.'],
     ['half','Split the risk',Math.ceil(d.fee/2),'Pay '+Math.ceil(stake(d)/2)+' on loss. They need relief if it goes wrong.'],
     ['bet','Buy a failure chit',-Math.ceil(stake(d)/2),'Receive '+stake(d)+' if the instrument reports loss. Lose goodwill on a real disaster.']
   ])add('write'+id,verb+' · '+(fee>=0?'+':'')+fee,{hours:0,group,hint,disabled:fee<0&&u.cash+fee<0?'Reserve too low':''},()=>{
      d.sign=id;u.cash+=fee;c.log(lives[d.z][0]+' watches you sign. '+hint)
   })
 }
 if(covered(d)&&!d.hedge){
    const price=Math.max(1,Math.ceil(risk(d)*.42)-(c.rank('guile')>=3?1:0))
    add('hedge','Reinsure for '+coin(price),{hours:0,group,hint:'Limit this claim to two coin.',disabled:u.cash<price?'Reserve too low':''},()=>{
     u.cash-=price;d.hedge=true;c.log('Across the water someone slides a little lead weight along a string.')
    })
 }
 if(!d.relief)add('aidchit','Lay in emergency supplies',{group,cost:{bread:1},hours:1,hint:'Protect a family on an uninsured loss or a half policy.'},()=>{
   d.relief=true;c.log(lives[d.z][4]+' The relief cart arrives just before dark.')
 })
 if(u.orders<wires(c,u)&&!d.wire){
   // The four-hour interval must include the reading. Recheck its left edge
   // after travel or an inspection since choosing an earlier bell costs no time.
   const earliest=Math.min(3,left(c,d)),lead=Math.min(earliest,d.lead||0)
   const start=d.due-lead,end=start+4
   const timing='Starts '+day(start)+' for 4h.',nextLead=lead===earliest?0:lead+1
   add('advancewire',lead===earliest?'Reset the wire to the reading':'Start the wire an hour earlier',{group:'Telegraph',hours:0,
     hint:'Move the start from '+day(start)+' to '+day(d.due-nextLead)+'. The four hours will still cover the reading.'},()=>{
      d.lead=nextLead
      c.log('The clerk moves a brass pin along the clock face. “Start at '+day(d.due-d.lead)+'. Four hours, just as before.”')
   })
   for(const yes of [false,true]){
     const k=peril[d.key][yes?2:3],item=stock[k]
     const has=c.has(item)
     const cost=has?{[item]:1}:{}
     const wind=d.key==='blow'||d.key==='still'?(k==='storm'?5:0):undefined
     const price=has?0:c.f.stations[d.z]?2:4
     const extra=wind==null?{}:{wind}
     const impact=previewChange(c,d.z,start,end,k,extra,d.due)
     const fraud=!yes&&d.exposed&&!u.caught&&!u.cleared?' The forged claim still stands.':''
     add(yes?'breakchit':'savechit',(yes?'Call the peril':'Prevent the peril')+' · '+k,{group:'Telegraph',hours:0,cost,
       disabled:price&&price>u.cash?'Reserve too low':'',hint:(price?coin(price)+' from reserve. ':'')+timing+fraud+impact+' Later magic can supersede it.'},()=>{
       u.orders++;d.wire=k;d.wireStart=start;u.cash-=price;u.changed++
       change(c.f,d.z,start,end,k,extra)
       c.log('Hett wires '+zones[d.z][1]+' for four hours of '+k+' from '+day(start)+'. She does not ask who holds the policy.')
     })
   }
 }
}
function finish(c,u,mode){
 const pay=Math.max(0,u.cash-16)
 u.ended=true
 if(mode==='public'){
   c.mark('common','A society of neighbours')
   c.give('coin',Math.min(pay,u.invested));if(!c.has('weatherSeal'))c.give('weatherSeal')
   c.f.patrons={...c.f.patrons}
   for(const [z,n] of Object.entries(u.towns))c.f.patrons[z]=(c.f.patrons[z]||0)+n
   c.log('The old men sign over their umbrellas. In each district that spoke for you, the Friendly Society will now issue weather pots. The children have already put a circus up in the schoolroom.')
 }else if(mode==='private'){
   c.mark('marble','The marble staircase')
   if(pay)c.give('coin',pay)
   c.log('A clerk counts out '+coin(pay)+'. They have put you on the board. Three of the old men go down the stairs backwards to make room.')
 }else{
   c.mark('grey','Under the table')
   if(!c.has('weatherBribe'))c.give('weatherBribe')
   c.give('coin',8);c.log('You take the velvet off the last umbrella and find a pocket sewn under it. In the lower seam there are eight pennies and a note with your name on it.')
 }
 c.xp('guile',2);c.mark('mutual','The Friendly Society for Rain')
 u.outcome=mode
}
export function society(c,add){
 const u=book(c)
 if(!u||u.ended){
   add('joinbank',u?'Stand for another term':'Pull up a chair',{group:bank,hours:0,hint:'No personal liability. Four meetings, twelve real hours each. Take up to three contracts per meeting.'},()=>start(c))
   if(u)add('historybank','Read the minute book',{group:bank,hours:0},()=>c.log(u.record.join('\n')))
   return
 }
 if(u.page==='case'&&!u.caught)return casebook(c,u,add)
 if(!u.caught)add('showcase','Examine the crooked seal · '+u.clues.length+' traces',{group:bank,hours:0},()=>{u.page='case'})
 if(u.closed){
   if(u.n<4)add('againbank','Open meeting '+(u.n+1),{hours:0,group:bank},()=>round(c))
   else{
     add('trust','Mutualise the Society',{group:bank,hours:0,hint:'Recover your investment, issue free glass to protected districts and receive the umbrella seal.',disabled:u.friends<6?'Need six friends':!won(u)?'Reserve must cover 16 and investment':''},()=>finish(c,u,'public'))
     add('privatise','Take your share · '+coin(Math.max(0,u.cash-16)),{group:bank,hours:0,hint:'Leave sixteen in the reserve. The Society covers any shortfall.'},()=>finish(c,u,'private'))
     if(!u.caught&&u.clues.length)add('embezzle','Reach under the last umbrella',{group:bank,hours:0,hint:'Leave the fraud in place. Receive eight coin and the treasurer’s pocket.'},()=>finish(c,u,'grey'))
   }
   return
 }
 if(u.page==='detail'&&!u.rows[u.pick].reading)return offer(c,u,u.rows[u.pick],u.pick,add)
 if(!u.signal&&c.done('summer:escort'))add('pilots','Hire the bell pilots',{group:bank,hours:1,hint:'A district you evacuated sends runners. One extra order per meeting.'},()=>{
   u.signal=true;c.log('A bruise in the shape of a bell still darkens the shoulder of the pilot. “When we had to go, you gave us a lift.”')
 })
 if(c.items.summerWinter&&c.has('summerWinter'))add('winterbox','Crack the kiln winter',{group:bank,hours:1,cost:{summerWinter:1},hint:'Fill two snow cellars and a white gale. Use them to cover claims or turn the sky elsewhere.'},()=>{
   c.give('weatherSnow',2);c.give('weatherIce')
   c.log('By the time Hett gets the lid back on there is a drift three feet deep on the stairs.')
 })
 if(!u.invested)add('invest','Put up your own five coin',{group:bank,hours:0,cost:{coin:5},hint:'One extra wire order each meeting. Your money is at risk.'},()=>{
   u.cash+=5;u.invested=5;c.log('Hett takes a copy of your right thumb.')
 })
 for(const [i,d] of u.rows.entries())if(!d.reading){
   const sig=d.sign?' · '+d.sign+(d.hedge?' insured':''):''
   add('bid'+i,lives[d.z][0]+' · '+title(d)+sig,{group:'Chits',hours:0,hint:'In '+left(c,d)+'h · '+key(d)+' · fee '+d.fee+', claim '+stake(d)+'. '+margin(c,d)},()=>{
     u.pick=i;u.page='detail'
   })
 }
 const due=Math.min(...upcoming(c,u).map(d=>d.due))
 add('bellbank','Wait for the next readings',{group:bank,scheduled:true,hours:due-c.hour},()=>c.log('The ink is almost dry.'))
 add('closebank','Wait until the committee rises',{group:bank,scheduled:true,hours:u.deadline-c.hour},()=>c.log('You put your feet up on the old coal scuttle.'))
}
export function patron(c,z,add){
 const n=c.f.patrons?.[z]
 if(!n)return
 const k=weather(c).kind
 add('gift','Collect the Society’s glass · '+n+' left',{group:bank,hours:0,hint:'One '+c.item(stock[k]).name+'. A gift for underwriting the district.'},()=>{
   c.f.patrons[z]--;c.give(stock[k]);c.log('The keeper of the schoolroom presents you with a little glass umbrella full of '+k+'.')
 })
}
