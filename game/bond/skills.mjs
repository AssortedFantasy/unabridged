import {friend,cast,affection,traits,name,owned} from './company.mjs'
import {atOdds,breakWord,owed} from './promise.mjs'
const gift=(name,desc,slot,tags,traits)=>({name,desc,slot,tags,traits})
export const items={
 boApron:gift('Treen work apron','A good deep pocket and three generations of clay in the seams.','body','cloth garment leather',{craft:1,fire:3,haul:1}),
 boRule:gift('Nico’s folding rule','An unbroken length of every bridge he ever built.','tool','wood tool brass',{focus:2,craft:1,dig:2}),
 boLetter:gift('Family passport','Valid at any gate where two people are waiting on opposite sides.','charm','paper',{speech:3,heart:1}),
 boRings:gift('Lua’s travelling rings','Three little hoops. The last one unfolds into a mirror.','head','brass jewel',{guile:1,stealth:2,speech:1}),
 boPortrait:{name:'Portrait of Apricot',desc:'Sen’s pupil painted him at home in the courtyard. Carry to the green with Tuesday.',tags:'art pigment'},
 boPick:gift('Plum’s dance pick','Polished to a white shine at the point.','tool','metal tool',{speed:2,focus:1,lore:1}),
 boBill:gift('Two names on a bill','Carry it folded to the exact width of your breast pocket.','charm','paper art',{speech:2,guile:1}),
 boPlate:gift('Dinner club plate','Moth’s colours under glaze. The last bite is for the sitter.','offhand','ceramic art',{heart:1,luck:2}),
 boPenny:{name:'Minta’s share',desc:'One common penny with the mark of a dog’s tooth. A claim on a vessel at Shingle Bay.',tags:'silver'},
 boCollar:gift('Blue leather collar','A strip of soft leather to wrap twice about your wrist.','charm','leather brass',{sail:3,sight:2}),
 boCuff:gift('Marshal’s cuff','The braid is new every spring.','hand','cloth garment',{blade:1,guard:1}),
 boFan:gift('Standing fan','Dyed grass stretched in a frame of good cane.','offhand','reed cloth',{heart:1,fire:3}),
 boWatch:gift('An old man’s watch','Runs a little fast in the afternoons.','charm','gold metal',{luck:2,guile:1}),
 boPhoto:gift('The birthday photograph','Three people and just a little ghost of a tail in white.','charm','art paper',{lore:1,spirit:3}),
 boBed:gift('Double groundsheet','One long seam and a bit of room at the foot for wet boots.','back','canvas cloth bedding',{rain:3,warmth:3,vigor:4}),
 boSling:gift('Lifting sling','Two leather palms held by a length of plaited cord.','offhand','leather rope tool',{might:2,haul:3,guard:1}),
 boCase:gift('Interpreter’s roll','A little case of needles and inks for mending maps, flags and diplomatic relations.','tool','cloth tool dye',{guile:1,lore:1,speech:2}),
 boBook:gift('The book of people','Under every name a story in a second hand.','offhand','paper art',{heart:1,lore:1,focus:2})
}
const actions={
 hester:['Mend a leaking flask','Hester gets the bottom to fit by pulling the seam in with her teeth. “Good for another year.”','cloth','oil',2,'craft'],
 nico:['Put a splice in the hauling line','“Take your time.” You hardly need the second try, but it’s nice to have another go with him watching.','wood','rope',1,'craft'],
 lua:['Interpret for a trading party','It takes you most of the hour to contrive that the interested parties don’t meet until Lua has had time to hear each of them out alone.',null,'coin',3,'guile'],
 sen:['Gather bitters with the doctor','She holds each little leaf up between finger and thumb. “Most gratifying. Until recently there was only one known specimen in the country and they’d spelt it wrong.”',null,'herb',2,'lore'],
 moth:['Trade plants for cuttings','A short trowel with a little bend in it and a long argument conducted almost entirely in vegetable names.','bread','herb',3,'wild'],
 sella:['Unpick a set of old curtains','By the time you’re done you have in your hands most of a very handsome suit.','coin','cloth',2,'craft'],
 joa:['Set a night line','In the crook of each elbow a good-sized fish and over the pair of them that look of rare satisfaction.','herb','fish',2,'wild'],
 lace:['Put up a farm worker’s lunch','An explanation of what the little parcels tied in leaves are called takes all the way to supper.','salt','bread',3,'heart'],
 viol:['Sell an unfinished piece','“I think you’ll find that’s about the value of it to me. You must put your own figure on the potential.”','cloth','coin',7,'guile'],
 linn:['Barter for arms','She points to your kit. Not a word is exchanged. A good service knife is handed over hilt first.','ore','knife',1,'blade'],
 tuesday:['Milk a shadow','They sit very still in the dark for a long time with both hands cupped. You get the bottle ready. “Now.”','fish','ink',2,'lore']
}
const supplies={bread:2,herb:2,wood:2,cloth:3,salt:2,oil:3,ore:3,rope:4,ink:4,fish:3,iron:6,knife:5}
export const capacity=c=>3+Math.floor(c.rank('heart')/3)
export function bonus(c){
 const f=c.f,k=f.active,p=f.roster[k]
 if(!p)return
 const out={...cast[k].base}
 if(p.trust>=5&&!atOdds(p))Object.assign(out,cast[k].later)
 for(const set of [!atOdds(p)&&f.lesson?.owner===k&&f.lesson.bonus,f.until>c.hour&&f.ready])if(set)
   for(const [id,n] of Object.entries(set))out[id]=(out[id]||0)+n
 return out
}
const schemes={
 heart:['Share the watch',{guard:1,warmth:2,rain:2},'There are four sets of boot prints in the dirt round camp. Two of them are made with the same pair of boots. A very old trick.'],
 lore:['Read the ground',{sight:2,focus:2,wild:1},'You put half a dozen pieces of evidence together. A bit of soot on a thread, the lay of the grass, what the children knew of this road. You build up a picture of the next stretch.'],
 guile:['Practise a cover story',{stealth:2,speech:2,luck:1},'You’re second cousins on the way to the funeral of a wealthy aunt. During the rehearsal you discover you have no good answer for who has the keys to the wine cellar. By nightfall you have three.'],
 craft:['Adjust each other’s harness',{haul:3,might:2,speed:2},'You walk the whole length of the camp and back again with the weight riding high between your shoulders. The raw place on the hip will have time to heal now.']
}
export function aid(c,add){
 const f=c.f,p=friend(f),k=f.active,n=cast[k].name,cap=capacity(c)
 function use(id,label,group,debit,hint,effect,opt={}){
   const missing=opt.disabled|| (f.reserve<debit?'Rest to recover effort.':'')
   return add(id,label,{group,hint:debit+' effort. '+hint,...opt,disabled:missing},()=>{
     f.reserve-=debit;effect()
   })
 }
 const group='A helping hand'
 const [job,txt,cost,gain,num,skill]=actions[k]
 const breaking=p.returnDue==='owed'
 use('work',(breaking?'Break your promise · ':'')+job,group,1,(num+(p.worker?1:0))+' '+c.item(gain).name.toLowerCase()+'. '+skill+' practice.'+(breaking?' Lose 2 trust. Further work, lessons and advanced talents stop until you make good. '+owed(c):''),()=>{
   c.give(gain,num+(p.worker?1:0));c.log(txt);c.xp(skill);breakWord(c)
 },{cost:cost?{[cost]:1}:{},hours:p.trust>=5?1:2,disabled:p.returnDue==='late'?owed(c):c.state.flags.pair?.unpaid&&['sella','moth','joa'].includes(k)?'Share the work in The Wedding Breakfast first.':''})
 if(c.hp<c.maxHp)use('catch','Stop for breath',group,1,'Recover '+(5+c.rank('heart'))+' health.',()=>{
   c.log(cast[k].hurt);c.heal(5+c.rank('heart'))
 },{hours:0})
 if(p.lastMeal!==c.day){
   const meal=owned(c,'food','bread')
   add('meal','Share a meal',{group,cost:{[meal]:1},hint:'Once each day. Trust +1, 2 effort and 4 health.'},()=>{
     p.lastMeal=c.day;affection(p);f.reserve=Math.min(cap,f.reserve+2);c.log(cast[k].meal);c.heal(4)
   })
 }
 for(const [skill,[label,pack,line]] of Object.entries(schemes)){
   const r=c.rank(skill),hours=6+2*r
   const set={...pack}
   if(r>=4)set[{heart:'blade',guile:'craft',lore:'heart',craft:'wild'}[skill]]=1
   if(r>=7)set[skill]=1
   const plan=use('plan'+skill,label,'Prepare for the road',r>=8?1:2,traits(set)+' for '+hours+'h. Replaces the last plan.',()=>{
     f.until=c.hour+plan.hours+hours;f.ready=set;f.plan=label
     c.log(n+' · '+line)
   },{disabled:r<2?'Requires '+skill+' 2.':''})
 }
}
export function suppliers(c,add){
 const f=c.f,p=friend(f),r=c.rank('guile'),who=name(c)
 for(const [i,[id,v]] of Object.entries(supplies).entries()){
   const gate=i<4?1:i<8?3:5
   const price=Math.max(v,v+4-Math.floor(r/2)-Number(p.trust>=5))
   add('fetch'+id,'Send for '+c.item(id).name.toLowerCase(),{group:i<6?'Provisions':'Special orders',hours:r>=7?1:3,cost:{coin:price},hint:'1 effort. A courier can reach you anywhere.',disabled:r<gate?'Guile '+gate+' required.':f.reserve<1?'Out of effort.':''},()=>{
     f.reserve--
     c.give(id)
     c.log(who+' comes back with a parcel of '+c.item(id).name.toLowerCase()+' and a very favourable opinion of the last of the runners.')
     if(p.run!==c.day){c.xp('guile');p.run=c.day}
   })
 }
}
export function lessons(c,add){
 const f=c.f,p=friend(f),k=f.active
 const r=c.rank('heart'),l=c.rank('lore')
 const group='Learn from one another'
 if(f.lesson?.owner===k)add('forget','Set the lesson aside',{hours:0,group},()=>{
   delete f.lesson
   c.log('You take the little card out of your pocket, fold it along the centre and slip it into the back of the book.')
 })
 for(const [other,q] of Object.entries(f.roster)){
   if(k===other||q.trust<3)continue
   const both=r>=6&&l>=4,strong=r>=8&&l>=7
   const base=cast[other].base
   const set=strong?{...base,...cast[other].later}:both?{...base}:{[Object.keys(base)[0]]:1}
   const pair=[k,other].sort().join('_'),known=f.combinations[pair]
   const fee=known||l>=6?0:1
   const disabled=atOdds(p)||atOdds(q)?'Resolve the quarrel before trading lessons.':p.trust<3?'The current companion needs 3 trust.':r<3?'Heart 3 required.':!known&&!p.insight&&l<3?'One shared memory or Lore 3.':''
   add('study'+other,'Learn '+cast[other].name+'’s methods',{group,hours:known?1:3,cost:fee?{ink:fee}:{},disabled,
     hint:traits(set)+' while with '+name(c)+'. Replaces your previous lesson. '+(!known&&l<3?'Uses one memory.':'')},()=>{
       if(!known&&l<3)p.insight--
       f.lesson={owner:k,from:other,bonus:set}
       const note=circles[pair]||'You tell '+name(c)+' how '+cast[other].name+' does it, moving their hands for them at first. By the end you’ve found a quicker way of doing it yourself.'
       c.log(known?'The second time through it’s enough to do the first half and let the hands remember the rest.':note)
       if(!known){affection(q);affection(p);c.xp('lore',2);f.combinations[pair]=true}
     })
 }
 if(p.insight>0){
   const count=Math.min(3,1+Math.floor(l/4))
   for(const [id,title] of [['heart','Who got home'],['lore','What the books missed'],['guile','How they got away with it'],['craft','How it held together']]){
     add('teach'+id,title,{group:'Write up one memory',hint:'1 memory for '+count+' '+id+' experience. Lore 4 and 8 increase this.'},()=>{
       p.insight--;c.xp(id,count)
       c.log(name(c)+' · '+({heart:'You make a habit of putting the names of the people first and the names of the places second. It surprises you how often they coincide.',guile:'The stories that turned out to be false go down the left margin. All the ways you might have told them better fill the right.',lore:'There are three versions. One in the book and two very different ones between you. You leave room at the bottom for a fourth.',craft:'The shape becomes clear when you leave out all the little pieces. It takes a second sheet to put it together the way you saw it.'})[id])
     })
   }
 }
}
const circles={
 hester_nico:'Nico draws a hinge on the back of an envelope and Hester outlines a potter’s thumb over it. You sit grinning at the discovery that each of them has spent thirty years in business for want of a good left hand.',
 hester_lua:'“Young people have an extraordinary idea of what a parent will believe about where they were last night.” A little pause. “But you have only to be twenty-five to understand what an employer will believe about your mother.”',
 hester_sen:'On the picture of the bones of the hand you draw a heavy red line through the places that hurt most at the end of a day at the wheel. The old words for these injuries all come from the potters’ yards.',
 lua_nico:'They both say a good sign is a sign you can give without putting down what you’re doing. It takes you almost the whole afternoon to come up with a satisfactory one for “things are getting out of hand”.',
 nico_sen:'A small seam in a piece of bone. A thin pale line in a bit of green timber. Both of them are telling you the same thing. It’s been under a great deal of strain and now it has somewhere else to grow.',
 lua_sen:'“To whom it may concern.” Three years of a man’s life in a line and a half. One thing the doctor and the interpreter agree on is the absolute necessity of actually having seen the person in question.',
 joa_lua:'Every penny of every fortune in the world must go through customs at least once in its life. You mark on the map the places where you’d most like to be the one holding out a hand.',
 hester_moth:'There’s a particular blue that hardly anybody will eat off. Together you try every shade of glaze in the sample book until the beans on the saucer look absolutely delicious.',
 linn_nico:'Before either gives an order both look at the feet of the man who’s meant to carry it out. “Too much weight on the back foot,” you say together. “He’s getting ready to run.”',
 lace_moth:'A whole afternoon, a bowl of ripe figs each and a conversation about the way people you’re related to remember you at a particular age and leave you there forever.',
 sella_tuesday:'Turn very slightly away from a strong light. Keep one person in the room in the corner of your eye at all times. The difference between playing a part and being one is in what you do with your hands when the light goes out.',
 joa_viol:'A book is a fine thing to have. A second book is an invitation to a very long trial. A third book, however, explains the first two.',
}
const kit=[
 ['boBed',2,'cloth','cloth','fiber','rope','A groundsheet for two. The eyelets come out near enough in line that you can both sit down without getting a wet back.'],
 ['boSling',3,'leather','cloth','cord','rope','Your weights balance one another. For a moment the thing on the ground between you seems as light as air.'],
 ['boCase',4,'pigment','ink','silk','cloth','For every needle a separate little channel between layers of soft cloth. Nothing in the case makes a sound if you shake it.'],
 ['boBook',5,'paper','cloth','dye','ink','You leave a good margin by the spine in case something occurs to you later. It takes you nearly the whole evening to decide on the first name.']
]
export function make(c,add){
 const p=friend(c.f),r=c.rank('craft')
 for(const [id,gate,t1,b1,t2,b2,txt] of kit){
   const m=owned(c,t1,b1),n=owned(c,t2,b2),out=c.item(id)
   if(c.has(id))continue
   const fee=(c.items[m].tags.includes(t1)&&c.items[n].tags.includes(t2))||r>=gate+2?0:2
   const cost={[m]:1,...(fee?{coin:fee}:{})}
   cost[n]=(cost[n]||0)+1
   add('make'+id,'Make '+out.name.toLowerCase(),{cost,hours:r>=6?1:3,group:'Joint work',hint:traits(out.traits)+'. 1 effort. True '+t1+' and '+t2+' save the fitting cost.',disabled:r<gate?'Craft '+gate+' required.':fewer(c,p)},()=>{
     c.f.reserve--;c.give(id);c.log(txt);c.xp('craft',2)
   })
 }
}
function fewer(c,p){return p.trust<3?'Requires 3 trust.':!c.f.reserve?'Out of effort.':''}
