// Named employees have one right of address each, after two completed legs.
// Their votes on incorporation count even when they move to another vehicle.
import {name,model,driver,total,centre,worksAt} from './land.mjs'
import {wallet,post} from './clock.mjs'
import {menu,pager,selected,change} from './ui.mjs'

export const crew=[
 {
   name:'Edna Snow',join:0,pay:1,skill:'Saves an hour on slow post legs. One extra coin in post receipts.',
   hello:'A posthorse bit off her right index finger. She whistles for it through the gap in her fist and you watch the big grey ear tilt towards her, half a street away. “You can’t take that sort of thing personally.”',
   issue:'A twelve-year-old girl has slept three nights in a mail bag. “There’s a board school on the other bank,” Edna says. “They’d take her if we could get her there every morning. She can put the brake on if there’s a hill.”',
   ask:'Keep a school seat',cost:0,good:'Reserve a complimentary place on every occupied post leg. Lose one paid fare. Earn goodwill for the road.',
   help:'On her first morning she sits beside Edna with the new slate held face out. When they come back she is asleep with two rows of figures printed on her cheek.',
   deny:'Leave her at the mission',
   loss:'The mission takes her in at the kitchens. Edna goes there on her free Sundays. “Good first reader,” she says, “still in very good condition.”'
 },{
   name:'Bent Ash',join:5,pay:1,skill:'Builds a rack under the seat for 2 extra bulk.',
   hello:'Two brothers named Bent and Straight when their mother could still make a joke of it. One went into the forest with the axe. The other drove a team almost as far as the fence and waited for the wood to fall.',
   issue:'The tree came down in the wrong direction. Straight lived a winter and left Bent a boy with a hare lip and a saw too big for his hands. A carpenter will shorten the teeth and take the boy on for ten coin.',
   ask:'Pay the carpenter',cost:10,good:'Receive a pair of wheels from the apprentice. Bent starts the next grade.',
   help:'A little ash curls up out of the saw cut. The boy blows it out of his own eyes, angry at being unable to reach it with the back of a hand full of tools.',
   deny:'Take the boy as a loader',
   loss:'He can tie a running knot with one hand now. Bent keeps him well away from the swinging chains. There is a slight curl to his back already.'
 },{
   name:'Madam Hull',join:8,pay:2,skill:'One hour faster on river links.',
   hello:'She found a calf standing on the towpath when the snow melted. She has taught it to follow the boat by offering it sugar out of a little canvas box. This is the third year and it stands as high as a cart.',
   issue:'A tow boy took a turn round his waist and the count on the sluice was wrong. The foreman sent in a bill for a broken ring before the family even got word he’d gone. Hull wants a hearing.',
   ask:'Keep the boy on the roll',cost:8,good:'Pay the arrears to his family. Receive their boat hook. River drivers can call in a lock keeper to lift a roadblock.',
   help:'The family bring the hook in a clean rag. It has been in the water a long time. At the hearing Hull gives the rag to the youngest child and keeps a hand on the shaft while she speaks.',
   deny:'Settle with the foreman',
   loss:'An unbroken iron ring is dug out of the bank three weeks later. It lies on the foreman’s step for a season before someone takes it away.'
 },{
   name:'Ned Berth',join:7,pay:2,skill:'Reduces road loss risk by 5 points on every link.',
   hello:'Until recently he worked the other side of the turnpike. He still gets Christmas cards from men with a price on their heads. He holds each one above the lamp to see if any money has been enclosed.',
   issue:'“One of mine has taken to working the culvert under the west road. I know the men for that job. He’s going to be found with a broken neck sooner or later.” Ned wants to hire him on as an outrider.',
   ask:'Offer him the badge',cost:9,good:'All your vehicles lose 2 points of road risk. Turns away some legitimate business at the tollhouse.',
   help:'His first day he rides behind the last wheel and keeps looking round to see who is following him. Ned gives him a mirror off a lady’s dressing table.',
   deny:'Claim the reward',
   loss:'Ned waits outside until the man knows you asked for the money. Only then will he put him in the cart.'
 },{
   name:'Cass Tinker',join:9,pay:1,skill:'Automatic servicing costs one coin less.',
   hello:'Cass mends the chairs in every room where he has to wait. He leaves six copper nails in a bag in your desk as a retaining fee. “Just in case I’m the one who has to break something.”',
   issue:'The wheelwrights’ company has got wind of a man mending wheels in the yard without a name in their book. Cass can pay for the examination. He cannot read the questions.',
   ask:'Stand as his reader',cost:4,good:'Cass earns his licence. A trained hand can fit small parts with a single piece of stock.',
   help:'He asks the examiners to look out the window while he fits a tyre. When they turn around he has used all six chairs. They come to the yard for the next examination.',
   deny:'Outsource the repairs',
   loss:'You see him once under an upturned cart with a little pile of school books against one wheel. He tells you they keep it from rolling.'
 },{
   name:'Effie Cross',join:10,pay:2,skill:'Reads lamps through fog. Passes an expensive toll gate without delay.',
   hello:'“I can see the clock at the top of the city from here,” she says. You say it’s a fine day for it. She corrects you. “No, that’s where it is when I shut my eyes.”',
   issue:'Her sister has lost most of her sight. Effie will undertake the last return on the city run until her sister has learned to count the bells. The first lesson went rather badly in a thunderstorm.',
   ask:'Buy a double set of bells',cost:11,good:'Receive one two-tone harness bell. The first passenger at each staffed terminal rides on a matching signal.',
   help:'The first note you hear is a dull thing like rain on a cellar door. Then a second one lifts out of it. The woman with her back to the clock points straight at the coach.',
   deny:'Tell her to find a room nearby',
   loss:'The family find a room against a courtyard wall. One of the other tenants bangs a saucepan with a spoon at the end of every shift.'
 },{
   name:'Jack Kestrel',join:12,pay:2,skill:'Avoids five points of excise risk.',
   hello:'He has a little yellow book in which he puts down the height and colour of every man he owes money to. “I don’t do names,” he says. “They put you at a disadvantage.”',
   issue:'A watchman’s widow has found the yellow book. There is a sketch of her husband on the last page with the amount owing crossed out in thick ink. She wants to know how it was settled.',
   ask:'Tell her about the short bottle',cost:5,good:'Clear up to 3 heat. Jack teaches a warning sign against false consignments.',
   help:'The bottle is in a drawer in the yardmaster’s desk. The mark on the glass used to mean that payment was due on delivery. The widow has the other two bottles. Both are empty.',
   deny:'Buy the book back',
   loss:'She gives it to you for a place inside the coach on market days. She has learned the names of the men who ride on the box.'
 },{
   name:'Gentle Alwyn',join:8,pay:1,skill:'One extra coin on common loads.',
   hello:'A singer out of work. When the old city hall was still there they used to put him on the steps to sell tickets to anyone who stopped to listen. “One way or another I’ve always worked out of doors.”',
   issue:'The company has a regulation that a dead man travels at the freight rate. Alwyn has been giving up his seat inside the coach to help a woman take her husband home. The other passengers want their money back.',
   ask:'Refund the fare',cost:6,good:'Open a route for pauper burials. Gain 5 goodwill and two general waybills.',
   help:'He sings the last mile of the journey from the box. Someone in a field puts down a fork and takes a cap off. A little while later somebody else does too.',
   deny:'Charge the difference',
   loss:'The woman has to go home first for the money. Alwyn spends the interval at the back of the freight shed singing to the packing cases.'
 }
]
export const newStaff=()=>crew.map((p,id)=>({id,hired:!id,level:0,trips:0,tired:0,raise:false,pay:p.pay,answer:'',course:false}))
export const assigned=(f,id)=>f.fleet.find(v=>v.driver===id)
export const available=f=>f.staff.filter(r=>r.hired&&r.trips>=2&&!r.answer).length
const hourCost=c=>Math.max(1,6-Math.floor((c.rank('heart')+c.trait('speech'))/2))
const hire=(c,i)=>Math.max(1,crew[i].join-Number(c.done('ranch:trained'))-Math.min(3,Math.floor((c.rank('heart')+c.trait('speech'))/2)))
const favour=c=>c.f.staff.filter(r=>r.answer==='yes').length
const label=(c,i)=>{
 const f=c.f,d=f.staff[i],v=assigned(f,i)
 return crew[i].name+' · '+(!d.hired?hire(c,i)+' to hire':v?name(v):'Standing by')+(d.hired&&d.trips>=2&&!d.answer?' · Request':'')
}
export function staffScene(c){
 const f=c.f
 if(f.page==='staff')return [(f.assign?'Select a driver for '+name(selected(c))+'. The other vehicle must also be idle.':'A driver stays on the books until you assign them a vehicle. Each one may bring a request to the office after two legs.'),
   ...crew.map((_,i)=>label(c,i))].join('\n')
 const i=f.person,a=crew[i],d=f.staff[i]
 return [label(c,i)+' · '+(a.pay+Number(d.raise))+' coin per departure. '+a.skill,
   a.hello,d.hired?d.trips+' legs · Grade '+d.level+'/3 · Fatigue '+d.tired+'/5. Grades rise every five legs. A tired driver costs an extra coin and takes six extra points of risk.':'',
   d.trips<2?'':d.answer?(d.answer==='yes'?a.help:a.loss):a.issue].filter(Boolean).join('\n\n')
}
function judgement(c,i,yes){
 const f=c.f,d=f.staff[i],s=crew[i]
 d.answer=yes?'yes':'no'
 if(!yes){
   if(i===3)wallet(f,9)
   f.revolt+=2
   c.log(s.loss)
   return
 }
 wallet(f,-s.cost)
 if(i===0)f.scholarship=true
 if(i===1){c.give('fleetWheel',2);d.level=Math.min(3,d.level+1)}
 if(i===2){c.give('fleetScut');f.locks=true}
 if(i===3)f.outman=true
 if(i===4)f.reader=true
 if(i===5){c.give('fleetBell');f.bells=true}
 if(i===6){f.heat=Math.max(0,f.heat-3);f.signal=true}
 if(i===7){f.friends+=5;c.give('fleetPaper',2)}
 c.xp('heart',2)
 c.log(s.help)
 if(favour(c)>=4)c.mark('crew','Honoured the demands of four road crews')
}
export function staff(c,add){
 const f=c.f
 if(f.page==='staff'){
   pager(c,add,crew,(_,i)=>menu(c,add,'person'+i,label(c,i),'person',crew[i].skill,'On the books',()=>{f.person=i}),'More',8)
   if(f.assign)menu(c,add,'care','Back to vehicle','care')
   menu(c,add,'buy','Commission a vehicle','buy')
   return
 }
 const i=f.person,d=f.staff[i],p=crew[i],v=assigned(f,i),target=selected(c)
 const group='The yard office'
 if(!d.hired){
   const cost=hire(c,i)
   add('hire','Hire '+p.name+' for '+cost,{group,hours:1,hint:'Pay from company funds. Hire charges fall with heart, speech and stock training.',disabled:f.cash<cost?'Need '+cost+' company coin.':undefined},()=>{
     wallet(f,-cost)
     d.hired=true
     c.log(p.hello)
   })
 }else{
   if(f.assign&&target.driver!==i&&!target.active&&!v?.active)add('replace','Assign to '+name(target),{group, hours:2,hint:v?'Exchange drivers and adapt the routes to the new capacity.':'Existing driver returns to the spare list.'},()=>{
     if(v)v.driver=target.driver
     target.driver=i;f.assign=false
     change(c,'care','Both halves of the docket have been signed. Check the weights before you authorise another load.')
   })
   if(!v?.active){
     if(!d.course&&d.level<3)add('train','Teach the route book',{group,hours:hourCost(c),cost:{ink:1},hint:'One immediate grade. Grade 2 attracts trade, grade 3 increases speed. Each grade lowers loss risk.'},()=>{
       d.course=true;d.level++
       c.log('You take turns covering the ink marks with a finger and saying which way the next road runs. By the end the paper is quite soft.')
       c.xp('lore')
     })
     if(!d.raise)add('raise','Guarantee a living wage',{group,hint:'Permanent. One more coin each departure. The driver takes a second rest on the return and stops accumulating fatigue.'},()=>{
       d.raise=true;d.tired=0
       c.log('A pencil stroke at the bottom of a page. '+p.name+' asks to have a copy to bring home.')
     })
     if(d.tired)add('day','Allow a day off',{group,hours:8,hint:'Clear fatigue.'},()=>{
       d.tired=0
       c.log('The bench outside the harness shop has a good view of the whole street.')
     })
   }
   if(d.trips>=2&&!d.answer){
     add('grant',p.ask+(p.cost?' · '+p.cost:'') ,{group:'A request',hint:p.good,disabled:f.cash<p.cost?'Need '+p.cost+' company coin.':undefined},()=>judgement(c,i,true))
     add('deny',p.deny,{group:'A request',hint:'Decline for good. +2 opposition.'+(i===3?' Collect 9 company coin.':'')},()=>judgement(c,i,false))
   }
 }
 menu(c,add,'staff','Back to drivers','staff')
 menu(c,add,'buy','Acquire a vehicle','buy')
}
