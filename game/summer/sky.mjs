// The keeper stays on the ground. The player's real hours and the bird's
// wingbeats are different clocks. This lets the keeper work the weather.
import {weather} from '../weather/climate.mjs'
import {home,along,country,nearby,name,route} from './country.mjs'
import {owns} from './bird.mjs'

const missions={
 ladder:['The woman on the ladder',12,'Fly to the Blue Stair, take a passenger and bring her back to Houndfell.','Bee ties a red thread to your little finger. By the time it breaks you can see the backs of your own hands on the ground, folded neatly together.'],
 ice:['The egg winter',19,'Take three frost eggs from ice nests on the Blue Stair, the Pale Reach, the Lantern Sea or the Meridian. Bring them together to the furnace at the Ninth Borough.','The winter birds have gone south without their eggs. In the Ninth Borough there is a kiln as big as a street.'],
 net:['The weavers of nets',24,'Free the three sisters over the Last Court, the Jade Estuary and Stillwater. Crossed roads close behind you. Return to Houndfell.','“I was not the last,” Bee says. “I was the first one down.” On every roof a man with a reel of twine is waiting.'],
 hunter:['The knife in the sky',20,'Draw the kestrel through three red snares at different towns. Bring it within reach of the bell pilot at Houndfell.','It moves like a pair of shears snipping a line of washing. During the night it has cut the world loose from its four corners.'],
 song:['The long call',24,'Hear the three notes at Ibis Gate, the Yearwood and the Velvet Border, in any order. Come to the Meridian with your chosen chord.','There are three instruments in the body of a firebird. A bone pipe for weather, a dry rattle for timber and a low drum for blood.'],
 mother:['The first rider',26,'Return the mother’s name to the three old fires at the Blue Stair, Twelve Towers and the Sorrel Sea. Bring her to the hill where she began.','Bee gets off her stool at last. She is wearing a high saddle under her coat. “I used to be her daughter. I want her to remember that very clearly when we meet.”']
}
const notes={sun:'weather',orchard:'timber',veil:'blood'}
const eggs=['sky','frost','under','clock']
const sisters={
 court:'A judge in a rich blue wig, still waving her pen, drops straight through her own sentencing speech.',
 jade:'You hear a woman singing two notes at once. One of them continues after you have cut her free.',
 still:'The oldest is so thin that for a long time she has to tell you which strands of silver are part of her.'
}
const names={sky:'the weight of a feather',spire:'the name of the seventh bell',steppe:'the place where a shadow lies down'}
const label=(c,k)=>name(c,k)
const word=n=>n>0?'+'+n:String(n)
const rider=b=>owns(b,'bell')
function objective(s){
 switch(s.id){
  case 'ladder':return s.load?'fell':'sky'
  case 'ice':return s.load>=3?'brass':null
  case 'net':return s.done.length===3?'fell':null
  case 'hunter':return s.cuts>=3?'fell':null
  case 'song':return s.done.length===3?'clock':null
  case 'mother':return s.done.length===3?'fell':null
 }
}
const task=s=>({net:sisters,song:notes,mother:names})[s.id]
const wanted=s=>task(s)?Object.keys(task(s)).filter(k=>!s.done.includes(k)):[]
function free(b,s,k){
 if(s.id==='ladder')return !s.load&&k==='sky'
 if(s.id==='ice')return s.load<3&&eggs.includes(k)&&(s.eggs[k]||0)<(owns(b,'thief')?2:1)
 return wanted(s).includes(k)
}
function snatch(c,k){
 const s=c.f.flight
 if(s.id==='ladder'){
   s.load=1;c.log('The woman takes your beak in her two hands and looks you over. “You’re the little one I fell off,” she says. She is old enough to be your grandmother.')
 }else if(s.id==='ice'){
   s.eggs[k]=(s.eggs[k]||0)+1;s.load++
   c.log('A thin sheet of ice peels from the bottom of the egg and goes skimming over '+name(c,k)+'.')
 }else{
   s.done.push(k)
   if(s.id==='net')c.log(sisters[k])
   if(s.id==='song')c.log('The note for '+notes[k]+' goes into you like a needle into a seam. You can sing the word without breathing.')
   if(s.id==='mother'){
     s.load++
     c.log('She remembers '+names[k]+'. Bee begins to grow inside her saddle.')
   }
 }
}
const leg=(c,b,s,d,soar)=>{
 const w=weather(c,s.at)
 const tail=along(s.at,d,w.direction)
 const drag=tail<0&&w.wind>=3?1:0
 const lift=tail>0&&w.wind>=2
 const frost=(w.snow||w.frost)&&!owns(b,'wing')
 const burden=s.load>(owns(b,'quill')?2:1)
 const net=Number(!!s.net[d]&&!owns(b,'spur'))
 const newSky=!s.seen[d]&&owns(b,'glass')
 const effort=soar?0:lift&&owns(b,'storm')?0:1+drag+Number(burden)+net*2
 const heat=(soar?-3:lift?1:0)-Number(frost)-Number(w.storm)+Number(newSky)+(w.heat?1:0)
 return {effort,heat,net,w}
}
function end(c,ok){
 const f=c.f,s=f.flight,b=f.bird
 delete f.flight
 if(!ok){
   c.log('A hot little body lands in your hands. The red thread is burnt through. Bee sits beside you until the trembling stops. Another flight can start at the watch house.')
   b.falls=(b.falls||0)+1
   return
 }
 const first=!b.sagas[s.id]
 b.sagas[s.id]=(b.sagas[s.id]||0)+1
 b.stars+=first?3:1
 c.give('summerPin',first?2:1);c.xp('wild',first?4:1)
 const log={
  ladder:'Two Bees sit across the table from each other. At about four in the afternoon they fall into a furious argument about the name of the dog their father had. At six they agree to go and find him.',
  ice:'By dawn there is a queue at the kiln. Three naked, furious winter birds are pecking at the snow in the street. One of the workmen hands you a box of cold air.',
  net:'The last thread comes away from your foot. Three old women walk barefoot into the watch house. The goat gets up, comes over to the third and kneels.',
  hunter:'In the arms of the pilot the kestrel turns back into a pair of shears. It is quite small. The old woman puts it away with her sewing.',
  song:'The tower strikes. Every field in the country turns its face into the sound. The note that came first stays with you.',
  mother:'Bee holds out her arms. For a moment, over the hill, the light goes out as if a great hand has passed between the world and the sun. Then she comes down.\n\nIt takes four hours to comb the last sparks out of her mother’s hair.'
 }
 c.log(log[s.id])
 c.mark(s.id==='mother'?'homecoming':s.id,missions[s.id][0])
 if(s.id==='ice')c.give('summerWinter')
 if(s.id==='hunter'&&first)c.give('summerShears')
 if(s.id==='net'&&first)c.give('summerVeil')
 if(s.id==='song'){
   b.song=notes[s.done[0]]
   c.log('Your bird sings '+b.song+'. '+songHint[b.song])
 }
 if(s.id==='mother'&&first)c.give('summerSun')
}
const songHint={weather:'Start with five more wingbeats.',timber:'Any new perch is free.',blood:'The kestrel will follow you twice as slowly.'}
function nextHunter(c,s,d){
 if(!s.hunter||s.cuts>=3)return ''
 if(c.f.bird.song==='blood'&&s.turn%2===0)return s.hunter
 return route(c,s.hunter,d)[0]||s.hunter
}
function fly(c,d,soar){
 const b=c.f.bird,s=c.f.flight,from=s.at
 const {effort,heat}=leg(c,b,s,d,soar)
 s.wing-=effort;s.heat=Math.min(12,s.heat+heat);s.at=d;s.seen[d]=true
 if(s.id==='net'||s.id==='mother')s.net[from]=true
 if(s.hunter&&s.cuts<3){
   s.hunter=nextHunter(c,s,d)
   if(s.traps[s.hunter]){
     delete s.traps[s.hunter];s.spent[s.hunter]=true;s.cuts++
     c.log('A thread goes tight across the street below. The kestrel loses a blade. '+s.cuts+'/3.')
     if(s.cuts===3)s.hunter=null
   }else if(s.hunter===s.at){
     if(owns(b,'spur')||owns(b,'thief'))c.log('You turn under the blades and let them cut the air.')
     else {s.heat-=3;c.log('Two tail feathers go spinning away. Lose 3 heat.')}
   }
 }
 s.turn++
 c.log('Above '+name(c,d)+' · '+word(-effort)+' endurance, '+word(heat)+' heat. '+country[d].stake[0].toUpperCase()+country[d].stake.slice(1)+' below.')
 if(s.heat<0&&owns(b,'ash')&&!s.rose){
   s.rose=true;s.heat=5;s.wing=Math.max(s.wing,4)
   c.log('You taught it this on the ground. A little fire comes out of the old scar.')
 }
 if(s.heat<0)return end(c,false)
 if(d===objective(s)&&!free(b,s,d))return end(c,true)
 if(s.turn>=s.max)end(c,false)
}
function open(c,id){
 const f=c.f,b=f.bird
 const max=missions[id][1]+(b.song==='weather'?5:0)
 const wing=9+Number(owns(b,'wing'))*4+(3-b.talents.length)+(f.mother?2:0)
 f.flight={id,at:'fell',wing,cap:wing,heat:5+3*Number(owns(b,'coal'))+Number(b.white),max,turn:0,load:0,seen:{fell:true},fed:{},done:[],net:{},eggs:{},
    hunter:id==='hunter'||id==='mother'?'clock':null,cuts:0,traps:{},spent:{}}
 f.menu=''
 c.log(missions[id][3])
}
function briefing(c,b,s){
 const rows=[missions[s.id][2]]
 if(s.hunter)rows.push('Kestrel above '+name(c,s.hunter)+' · '+s.cuts+'/3 snares struck. It pursues one road per flight. Contact costs 3 heat unless you have the spur or beak.')
 if(s.load)rows.push((s.id==='ice'?'Eggs':'Riders')+' · '+s.load)
 if(s.done.length)rows.push((s.id==='song'?'Chord · '+s.done.map(k=>notes[k]).join(', '):'Found · '+s.done.map(k=>name(c,k)).join(', ')))
 const w=weather(c,s.at),up=weather(c,s.at,c.hour+1)
 rows.push(w.kind+' · '+w.direction+w.wind+(owns(b,'glass')?' → in one hour '+up.kind+' '+up.direction+up.wind:'')+' · '+(s.max-s.turn)+' flights left. Negative heat grounds you.')
 const targets=objective(s)?[objective(s)]:s.id==='ice'?eggs.filter(k=>free(b,s,k)):wanted(s)
 if(targets.length){
  rows.push(targets.map(d=>{
    const path=route(c,s.at,d)
    return path.length?name(c,d)+' via '+name(c,path[0])+' ('+path.length+')':name(c,d)+' · here'
  }).join(' · '))
 }
 return rows.join('\n')
}
export const skyTitle=c=>{
 const f=c.f,s=f.flight,b=f.bird
 return b.name+' above '+label(c,s.at)+' · '+s.wing+'/'+s.cap+' endurance · '+s.heat+' heat.'
}
export function skyScene(c){
 const f=c.f,s=f.flight,b=f.bird
 if(!s)return
 if(f.menu==='hide')return ''
 return skyTitle(c)+'\n'+briefing(c,b,s)
}
function build(c,add,b){
 const group='Above the bells'
 if(c.at!==home||c.f.run)return
 if(c.f.menu!=='sky'){
   add('ride','Tie the red thread to '+b.name,{group,hours:0,hint:'Share the bird’s sight. You stay on the ground.'},()=>{c.f.menu='sky'})
   return
 }
 for(const [id,[label,,hint]] of Object.entries(missions)){
   if(id!=='ladder'&&!b.sagas.ladder)continue
   if(id==='mother'&&(!c.f.mother||!b.sagas.song))continue
   add('ride'+id,label+(b.sagas[id]?' · '+b.sagas[id]:''),{group,hours:0,hint:hint+(id==='song'?' First note gives a lasting ability.':'')},()=>open(c,id))
 }
 add('backsky','Keep both feet on the ground',{group,hours:0},()=>{c.f.menu=''})
}
export function sky(c,add){
 const f=c.f,b=f.bird,s=f.flight,group='Above the bells'
 if(!f.on||!b?.adult)return
 if(!s)return build(c,add,b)
 if(f.menu==='hide'){
   add('see','Look through the bird’s eyes',{group,hours:0,hint:skyTitle(c)},()=>{f.menu=''})
   return
 }
 const at=s.at,ns=nearby(c,at)
 for(const d of [at,...(rider(b)?ns:[])])if(free(b,s,d)){
   const verb=({ladder:'Take the passenger',ice:'Steal a frost egg',song:'Listen for '+notes[d],mother:'Call the name',net:'Free the sister'})[s.id]
   add('take'+d,verb+(d===at?'':' at '+name(c,d)),{group,hours:0,hint:d===at?'Carry it with you.':'The tongue calls from a road away.'},()=>{
     snatch(c,d)
     if(at===objective(s))end(c,true)
   })
 }
 if(s.hunter&&s.cuts<3&&!s.traps[at]&&!s.spent[at]){
   add('snare','Stretch a red snare',{group,hours:0,hint:'Triggers when the kestrel enters or stays at this town.'},()=>{
     s.traps[at]=true;c.log('You twist a thread around the highest chimney. It will only hold once.')
   })
 }
 const nest=b.perches[at],used=s.fed[at]
 if(!used){
   if(nest){
     add('perch','Fold your wings on the perch',{group,hours:1,hint:'Restore full endurance and '+(owns(b,'coal')?4:3)+' heat once here.'},()=>{
       s.fed[at]=1;s.wing=s.cap;s.heat=Math.min(12,s.heat+(owns(b,'coal')?4:3));c.log('The old sticks creak in the wind.')
     })
   }else{
     const cost=b.song==='timber'||f.land[at]?{}:{wood:owns(b,'quill')?1:2}
     add('build','Build a lasting perch',{group,hours:1,cost,hint:'Spend wood from your pack. Then roost here once per flight. Free on ground transformed by the fire.'},()=>{
       b.perches[at]=1;c.log('You feel the twigs going between your fingers as the nest takes shape.')
     })
     add('dip','Drink from a chimney',{group,hours:1,hint:'Once at this town. Restore 2 endurance and 2 heat, up to 12.'},()=>{
       s.fed[at]=1;s.wing=Math.min(s.cap,s.wing+2);s.heat=Math.min(12,s.heat+2);c.log('The soup in a kitchen below has gone cold.')
     })
   }
 }
 if(!s.lunch)add('lunch','Feed the bird through the thread',{group,hours:0,cost:{bread:1},hint:'Once this flight. Gain 3 endurance and 3 heat.'},()=>{
   s.lunch=true;s.wing=Math.min(s.cap,s.wing+3);s.heat=Math.min(12,s.heat+3);c.log('The loaf unravels into a single strand of wheat.')
 })
 const soaring=f.menu==='soar'
 for(const d of ns){
   const {heat,effort,net}=leg(c,b,s,d,soaring),hunter=nextHunter(c,s,d)
   const cost=effort>s.wing?'Needs '+effort+' endurance':''
   const loss=hunter===d&&!s.traps[hunter]&&!owns(b,'spur')&&!owns(b,'thief')?3:0
   const cold=Math.min(12,s.heat+heat)-loss<0
   const attack=hunter?' Kestrel → '+name(c,hunter)+(s.traps[hunter]?' (snared).':loss?' (−3 heat).':'.'):''
   add('air'+d,(soaring?'Glide to ':'Fly to ')+name(c,d),{group:'Wings',hours:1,disabled:cost,hint:effort+' endurance · '+word(heat)+' heat.'+(net?' Netted.':'')+attack+
      (cold?(owns(b,'ash')&&!s.rose?' Use the scar.':' This will ground you!'):'')},()=>{
     f.menu='';fly(c,d,soaring)
   })
 }
 add('soar',soaring?'Beat your wings':'Glide over nets and wind',{hours:0,group:'Wings',hint:'Gliding swaps all endurance cost for 3 heat.'},()=>{f.menu=soaring?'':'soar'})
 add('hide','Leave the bird circling',{group,hours:0,hint:'Return to the ground. Turn the weather or seek supplies without spending flights.'},()=>{f.menu='hide'})
 add('land','Break the thread',{group,hours:0,hint:'Abandon this flight. Perches stay. Return to the watch house to try again.'},()=>end(c,false))
}
