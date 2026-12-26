import {wellActions,wellText} from './well.mjs'
import {where,names,wishes} from './sky.mjs'
export const items={
 bannerComb:{name:'Rose comb',desc:'Teeth paired for a storm bird’s crest.',tags:'bone tool'},
 bannerShoe:{name:'Padded shoe',desc:'Twelve little stitches to each iron nail.',tags:'iron leather tool'},
 bannerDiadem:{name:'Crown of soundings',desc:'An ounce of lead for every subject.',tags:'metal history'},
 bannerLamp:{name:'Tin lighthouse',desc:'A beam in the shape of a bedroom.',slot:'offhand',traits:{sight:2},tags:'metal light'},
 bannerSpool:{name:'Spool of voices',desc:'The last exchange at the anchor well.',tags:'wood reel'},
 bannerLead:{name:'Tag’s guide line',desc:'The free end yearns for the highest point.',slot:'tool',traits:{sail:3,haul:2},tags:'rope tool'},
 bannerBird:{name:'Pear gull',desc:'A bird big enough to take up a wagon or make a nest of a burnt-out house.',slot:'mount',traits:{sail:2,speed:2,haul:2},tags:'bird mount'},
 bannerPair:{name:'The wheel pair',desc:'Blind horses that find their footing even while falling.',slot:'mount',traits:{haul:4,guard:1},tags:'horse mount'},
 bannerRing:{name:'Ring of the first captain',desc:'A lapis oval still warm from the hands of a defeated prince.',slot:'charm',traits:{heart:1,speech:3},tags:'gem ring'}
}
export const defaults=()=>({street:-1,catch:[],bell:null,egg:null,track:null,hearing:[],settled:''})
const tone=['low','mid','high']
const path=(f,i)=>f.sky[i].berth===4?'Step through the blue stove light into '+names[i]+'. At home on the star the snow is a deep cobalt.':
 f.sky[i].berth===5?'Climb out along the iron ladder to '+names[i]+'. Across the gap the streetlamps of '+names[f.sky[i].twin]+' are just coming on.':
 f.sky[i].berth===6?'To reach '+names[i]+' you have to crawl under a curling wave of ice.':'In '+where(f.sky[i])+' there is a street that slopes up into '+names[i]+'.'
const eggText=f=>{
 const e=f.egg
 if(!e)return 'The sea egg has landed in a fork of Pera’s pear tree. The tip of a beak emerges. “A fisher bird learns to peck by echo. Get the three chords of the shell in tune with the sea and it’ll knock its way out.”'
 if(e.name)return e.name+' is building a nest. A pair of upturned carts, half the town washing and the crown of an apple tree are already in place.'
 return 'Tune beak, breast and heel to high, mid, low. Each tap raises its own note and the next on the circle. High wraps back to low.\n\nShell · '+e.notes.map(n=>tone[n]).join(', ')+' · '+e.taps+' taps.'
}
const song=e=>e.notes.join('')==='210'
function orchard(c,add){
 const f=c.f,e=f.egg
 if(!e){
   add('listen','Put your ear to the egg',{hours:0},()=>{
     f.egg={name:'',notes:[0,0,0],taps:0}
     c.log('You hear the sea of a world so far away that all its ships are stars.')
   })
   return
 }
 if(e.name){
   if(f.fruitDay!==c.day)add('fruit','Catch a rising pear',{hours:1,hint:'The gull will bring one down each day. Restore 5 health.'},()=>{
     f.fruitDay=c.day;c.heal(5);c.log(e.name+' drops a yellow pear into your hand, beak, tongue and all. You take the fruit cautiously.')
   })
   return
 }
 if(song(e))return add('name','Name the hatchling',{input:{label:'Call the bird',initial:'Breaker',limit:28},hint:'Keep a Pear gull mount.'},answer=>{
   e.name=answer||'Breaker'
   c.give('bannerBird');c.mark('bird','Hatched the last sea egg');c.xp('wild',2)
   c.log('The sound of the sea swells to a roar. Three thousand little shards of shell fly off. You call “'+e.name+'!” The bird rises with its feet still wrapped around your waist.')
 })
 for(const [i,n] of ['beak','breast','heel'].entries()){
   const alone=f.catch.includes(0)||f.sky[0].berth===3||c.done('host:flight')
   for(const single of alone?[false,true]:[false]){
     const notes=e.notes.slice()
     notes[i]=(notes[i]+1)%3
     if(!single)notes[(i+1)%3]=(notes[(i+1)%3]+1)%3
     add((single?'mute':'tap')+i,(single?'Muffle and tap ':'Tap ')+n,{hours:0,hint:(single?'Raise one note. ':'')+notes.map(k=>tone[k]).join(', ')},()=>{
       e.notes=notes;e.taps++
       c.log(song(e)?'The two halves of the egg begin to slide apart.':'The sound travels a long way under the hard green shell.')
     })
   }
 }
 add('tune','Ask about dampers',{hours:0},()=>c.log('“With a comb I could do one at a time,” says Pera. “I dropped mine down a well. Or let a bird handler who knows the Redoubt flights show you how.”'))
}
const horseText=f=>{
 const t=f.track
 if(!t)return 'Tor is walking two immense mares round a chain that passes through seven rooms. “The day they stop walking, the chain comes off. But they have never in all their lives stopped walking.”'
 if(t.won)return 'Rue and Hazel have to be asked to take a walk now. They think it over quite seriously each time.'
 return 'Rooms 1 to 7 in a loop. Bring Rue to 2 and Hazel to 6 together. Ring the bells as you pass their rooms. Already rung · '+(t.rung.join(', ')||'none')+'.\n\nRue at '+t.r+' · Hazel at '+t.h+' · bells needed at 3 and 5. '+t.left+' strides before the chain tightens.'
}
const step=(p,k)=>(p+k+6)%7+1
function horses(c,add){
 const f=c.f,t=f.track
 if(t?.won)return
 if(!t)return add('lead','Lead the wheel pair out',{hours:1,hint:'Ten strides. Landing Chain at Kilns gives three more.'},()=>{
   f.track={r:1,h:4,left:f.sky[1].berth===1?13:10,rung:[]}
   c.log('The gate will open at opposite ends if you ring the two warning bells. Landing either horse in the room with a bell is enough. Tor throws you a silk line.')
 })
 const moves=[['Walk',1,1],['Canter Rue',2,1],['Canter Hazel',1,2],['Turn both',-1,-1]]
 if(f.catch.includes(1)||c.trait('haul')>=3)moves.push(['Wait with Rue',0,1],['Wait with Hazel',1,0])
 for(const [i,[label,a,b]] of moves.entries()){
   const r=step(t.r,a),h=step(t.h,b)
   add('step'+i,label,{hours:0,hint:'Rue to '+r+', Hazel to '+h+'.',disabled:r===h?'They would collide.':''},()=>{
     t.r=r;t.h=h;t.left--
     const bells=[]
     for(const p of [r,h])if((p===3||p===5)&&!t.rung.includes(p)){t.rung.push(p);bells.push(p)}
     if(t.rung.length===2&&r===2&&h===6){
       t.won=true;c.give('bannerPair');c.xp('wild',2);c.mark('pair','Stopped the wheel pair')
       c.log('A click. Another. You lead the team out, cut the line and stand a long way back. The big mares take one more step each. The whole room can hear them thinking. Then Hazel unfolds her knees, sinks happily to the floor and sleeps.')
     }else if(!t.left){
       f.track=null;c.log('Tor catches the line before it tightens round your wrist. The mares trot on. Try again. The padded shoe from Keels or Haul 3 lets one horse wait.')
     }else c.log(bells.length?'A bell sounds in room '+bells.join(' and ')+'.':'Their hooves make the chain shiver.')
   })
 }
 add('letgo','Let go of the horses',{hours:0},()=>{f.track=null;c.log('Tor walks them back to the beginning.')})
}
// Each person called alters what the next can say. The royal chair can
// be awarded before the anchor well is opened. New testimony reopens it.
const voices=[
 ['the Regent','“The queen went over the side. I would have paid a kingdom to have her back. As you see,” he says, spreading his hands, “I did.”'],
 ['the anchor child','“He gave me an end of rope to hold and told me I was to be captain if the lady didn’t come back. I would like to be captain now.”'],
 ['Mother Tag','“He was a baby himself. Tied the line to his baby brother. When it snapped I heard the two of them crying all night.”'],
 ['the old Queen','“There was an anchor fastening us to the star. I went down to cut it. My boys knew just enough of ships to make the younger one captain. It was our only ship.”'],
 ['the army','“I saw the lads shelter a wounded spearman under their own two shields,” says a survivor of the turning post. “I would sleep easily under either one.”'],
 ['the sisters of Choir','“Anyone can learn to sing, your Grace.” The second sister slips the smaller boy a paper with all the words.']
]
function courtText(f){
 return 'Two boys sit at opposite ends of a long bed. The elder, still in his Regent’s boots, can barely touch the floor. The younger holds the frayed end of an old rope. “They tell me we have to decide who was captain.”\n\nHeard · '+(f.hearing.map(i=>voices[i][0]).join(', ')||'no one')+'. '+(f.settled?'Ruling · '+f.settled+'. A fresh witness can reopen the hearing.':'')
}
function court(c,add){
 const f=c.f,a=f.hearing,has=i=>a.includes(i)
 const available=[true,true,f.catch.includes(4)||f.catch.includes(3),f.catch.includes(5),f.spared.length>0,f.sky[2].berth===2||c.done('host:register')]
 for(const [i,[name,text]] of voices.entries()){
   if(!available[i]||has(i))continue
   add('hear'+i,'Call '+name,{hours:0,hint:f.settled?'Reopen the hearing.':''},()=>{
     f.settled='';f.ruling='';a.push(i);c.log(text)
   })
 }
 if(f.settled)return
 add('records','Read the ship’s law',{hours:0},()=>c.log('A Regent can serve in a minority, a captain must be obeyed at sea, and an abandoned ship belongs to its crew. Call both boys first. Proof of a voyage may come from the wells at Keels. Until you hear the whole family, a later witness can reopen your ruling.'))
 if(!has(0)||!has(1))return
 const rule=(id,title,text)=>add(id,title,{hours:1,hint:'Sets the school’s patron until fresh testimony. '+{rule:'Extra trumpet.',boy:'Extra Vault.',crew:'Exchange ranks in battle.',off:'Field hospital.'}[id]},()=>{
   f.settled=title;f.ruling=id
   if(c.mark('chair','Sat in judgement over Crown')){c.give('bannerRing');c.xp('heart',2)}
   if(has(2)&&has(3)&&c.mark('family','Brought a royal family to the same table'))c.give('gem')
   c.log(text)
 })
 rule('rule','Leave the Regent in charge','A tailor comes to measure the Regent for a coat of state. “Half an inch in the cuffs for growing,” says the tailor. “If you last the year.”')
 if(has(2)||has(3)||f.catch.includes(2))rule('boy','Recognize the anchor child','The boy stands on the bed, sways and recovers. His first order is to free the anchor. His brother kneels and begins to undo the knot round his ankle.')
 if(has(4)||has(5))rule('crew','Hand the ship to its crew','The boys watch with round eyes as the crew carry out the bed. A captain is elected underneath it. The next morning you find the brothers at the back of the line to join.')
 if(has(2)&&has(3))rule('off','Sign off the whole crew','“This voyage ended when the line parted.” The old Queen turns to Tag. “Do you suppose they’ll let us go ashore together?” Very gently the two of them lift the sleeping boys from the bed.')
}
export function cityText(f){
 const i=f.street
 if(i>=0)return path(f,i)+'\n\n'+[eggText,horseText,courtText,wellText][i](f)
 return f.sky.map((s,j)=>names[j]+' · '+where(s)+(s.damage?' · damaged':wishes[j]===s.berth?' · petition met':'')).join('\n')+'\n\nThe armies scatter to their new homes. Each city keeps a door in the tent.'
}
export function cities(c,add){
 const f=c.f
 if(f.street<0){
   add('school','Attend Edra’s field school',{group:'Doors in the tent',hours:0,hint:'Play any battle, meet the winter officers or try out new companies.'},()=>{
     f.school=true;c.log('Edra sweeps a map of the mountain clean of crumbs. Several students scurry after the largest ones with picks.')
   })
   for(const [i,s] of f.sky.entries())if(!s.damage)add('visit'+i,'Visit '+names[i],{group:'Doors in the tent',hours:0,hint:['A sea egg is about to hatch.','Tor needs to free two horses.','Decide who has charge of the ship.','Go diving up the masts.'][i]},()=>{
     f.street=i;c.log(path(f,i))
   })
   return
 }
 ;[orchard,horses,court,wellActions][f.street](c,add)
 add('out','Return to the tent floor',{hours:0,hint:'Keep your place here.'},()=>{f.street=-1;c.log('The hanging cloth drops behind you.')})
}
