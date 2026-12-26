// The volunteer pump, off Sawyers’ Lane. fire:pump pays out the governor
// for Neverday; fire:marks resolves the question of unmarked property.
// Current fire watch lives on the brigade, keyed to one city site + plan.
import {selected,summary} from './forge.mjs'
import {pickPiece} from './rack.mjs'
import {metrics} from './city.mjs'
import {create,picture,play} from './pump.mjs'
import {both,twins,alarm} from './banks.mjs'

const calls=[
  {
    id:0,name:'The washhouse',goal:2,beats:9,spots:[1,6,9],objects:['brass fire mark','wet coats','hiring slate'],
    heat:[2,0,0,0,0,1,2,0,1],wind:'EESW',sparks:[1,8,9,2,6,7,3,1,4],
    scene:'The bathers stand in the snow in their undershirts. The men with the private pump have come to retrieve a little brass shield from the wall. The bathers would prefer their coats.',
    finds:[
      'The mark is screwed to a piece of charred wood. It promises protection to this building for one year. The date of issue is tomorrow.',
      'Steam comes off the row of men as the coats go on. A washerwoman takes two without asking. Her sister is in the queue at the next bath.',
      'A man called Cobb has hired the bath house from midnight to four. Under “Purpose” he has written “Survey of losses”.'
    ]
  },
  {
    id:1,name:'The cork works',goal:2,beats:10,spots:[3,7,4],objects:['purse of premiums','patent pump','Cobb’s boots'],
    heat:[0,2,2,2,0,1,3,2,0],wind:'WNSSE',sparks:[3,4,7,6,9,7,1,2,3,7],
    scene:'There is a tick in the wall, quick as a sparrow’s heart. Each tick is a cork working its way out of the chest where Old Su keeps her fire pumps under pressure.',
    finds:[
      'All the premiums are in old halfpennies from houses too poor to afford a full mark. Somebody has filed off a corner of each one.',
      'The patent pump has a make of governor you can dismantle with three fingers. A night shift could keep this in repair.',
      'Cobb’s boots are full of water. Folded into the toe of each is a list in very fine handwriting, “Houses too far from the well”.'
    ]
  },
  {
    id:2,name:'The small hours',goal:2,beats:11,spots:[9,1,3],objects:['night register','roll of plans','silver type'],
    heat:[3,2,2,2,0,3,2,1,3],wind:'NNWES',sparks:[4,1,9,6,8,3,9,2,4,1,9],
    scene:'The private brigade have turned their hose on the door to the printing house. Inside, in oilcloth parcels, is the morning edition. A little black stream of type is running down the hill.',
    finds:[
      'In the margin of the register, a note. “We shall put in for the marks after the fires. Nobody asks a widow to keep her receipt.”',
      'The plans are for a public water main. The rich houses have been coloured blue. Their pipes are to fill the wells of their neighbours in the event of fire.',
      'The letters are cut the wrong way round. They will make a readable impression in wet sand for casting. You find just enough type for the word PAID.'
    ]
  }
]
const map=[1,2,3,6,9,8,7,4]
const watches=['Furnace Bank','Chandlers','North Gate','Choir Loft','The Narrow','Bread Oven','Ash Walk','Wool Pool']
export const company=()=>({p:null,call:0,best:[[],[],[]],verdict:'',watch:null,responses:0,copy:false,perfect:false})
export const brigadeItems={
  fireClutch:{name:'Little brass clutch',desc:'Carry this to recall your cart once more on single calls at the Volunteer pump house.',tags:'tool brass metal',value:11},
  firePortrait:{name:'Last print of Sawyers’ Lane',desc:'A paper copy from a recovered negative. Look behind the people on the ladder.',tags:'paper art evidence',value:15},
  fireGovernor:{name:'Three-finger governor',desc:'A pump valve with a little spring catch. Fits the dispatch drum at Crown & Thistle in the Ninth Borough.',slot:'tool',traits:{fire:2,craft:1},tags:'brass metal tool',value:18},
  fireMask:{name:'Volunteer’s smoke hood',desc:'Wet wool, mica eyepieces and a smell of soap.',slot:'head',tags:'wool cloth waterproof',traits:{fire:3,rain:1,sight:1},value:21},
  fireShield:{name:'Afterthought fire mark',desc:'Paid in full. A pair of hands around a spark.',slot:'charm',tags:'brass metal seal',traits:{heart:2,guard:1},value:18}
}
function cityCall(f){
  if(!f.city.begun)return
  const a=metrics(f),i=a.fires[0]
  if(i===undefined)return
  const heat=Array(9).fill(0)
  map.forEach((room,j)=>{heat[room-1]=Math.min(3,a.heat[j])})
  const spots=[map[i],map[(i+7)%8],map[(i+1)%8]]
  return {id:3,name:'Watch · '+watches[i],site:i,plan:f.city.ring[i],goal:f.reunion==='wall'?1:2,beats:10,spots,
    objects:['pressure cock','west valve','east valve'],heat,wind:'ESWNN',sparks:[...spots,...spots,...spots,...spots],
    scene:'Rehearse the next fire on a plan of your actual streets. Land '+(f.reunion==='wall'?'one valve':'two valves')+' to post a watch at '+watches[i]+' for one month. Replacing that building cancels the watch.'}
}
function gear(c){
  const f=c.f,b=f.brigade,p=selected(f),[bite,give,voice]=p?.v||[0,0,0]
  const template=c.state.flags.foundry?.brigadePattern
  const t=b.copy&&template&&c.state.bag.foundryRein?{...template,index:0,at:5,bag:[]}:null
  return {
    power:bite>=6?3:2,cap:give>=6?2:1,recall:Number(voice>=6)+Number(voice>=10)+Number(!!t?.gear.includes('B')),
    water:3+Number(f.city.ring.includes('pump'))+Number(f.city.law==='water')+Number(!!t?.gear.includes('F'))+Number(b.verdict==='main'),
    extra:Number(f.lane.mended)+Number(f.resolution==='garden')+Number(!!t?.gear.includes('R')),
    trot:t
  }
}
const spec=g=>g.water+' water · jet '+g.power+' · carry '+g.cap+' · '+g.recall+' recalls · '+g.extra+' extra moves'+(g.trot?' · '+g.trot.name+' runs '+g.trot.program:'')
const incident=b=>b.p.id===3?b.p.layout:calls[b.p.id]
const proofs=b=>b.best.filter(row=>row.includes(0)).length
const show=b=>calls.map((site,i)=>site.name+' · '+(b.best[i].map(n=>site.objects[n]).join(', ')||'nothing recovered')).join('\n')
export function house(f){
  const b=f.brigade
  if(f.twins)return both(f.twins)
  if(b.p)return picture(b.p,incident(b))
  const p=selected(f)
  return (b.call<3?calls[b.call].scene:!b.verdict?'Cobb is in the lockup. His daughter Ise asks you to bring everything you got off the walls.':'Ise teaches fire drill at the bath house now. The men are happy to sit waist deep in water and let the lesson go on all day.')+
    '\n\n'+(p?summary(p):'Loan pump available.')+' Bite 6 raises jet power to 3. Give 6 carries two loads. Voice 6 and 10 each add a recall from a corner. You keep the piece.\n\n'+show(b)+
    (b.watch?'\nWatch posted at '+watches[b.watch.i]+' until the end of next month.':'')
}
function finish(c,p,site){
  const f=c.f,b=f.brigade
  b.p=null
  if(p.won.length<site.goal){
    c.log('The roof team take the rest. '+p.won.length+' of '+site.goal+' landed. Walk the rooms again on Ise’s sand table. You can change the outcome until you file the report.')
    return
  }
  if(site.id===3){
    const live=cityCall(f)
    if(!live||live.site!==site.site||live.plan!==site.plan)return c.log('The works changed while you were away. Ask for a fresh plan.')
    b.watch={i:site.site,plan:site.plan}
    b.responses++;c.log('Ise posts the new watch at '+watches[site.site]+'. That building can stay at work through the next month. Watch the other sites.')
    if(!c.done('fire:brigade')){c.mark('brigade','Put the Stoke volunteers on live watch');c.xp('craft',2)}
    return
  }
  const old=b.best[site.id]
  for(const j of p.won)if(!old.includes(j)){
    old.push(j);c.log(site.finds[j])
    if(site.id===0&&j===1)c.give('cloth',2)
    if(site.id===1&&j===1)c.give('fireRime',2)
    if(site.id===2&&j===2)c.give('ink',2)
  }
  if(site.id===b.call){
    b.call++;c.give('coin',5);c.xp('wild',2)
    c.log('Ise counts out five coin from her purse. “I’m glad you went in. Some people see there’s no mark and pass right by.”')
    if(b.call===2){
      c.give('fireGovernor');c.mark('pump','Kept the cork works from exploding')
      c.log('Old Su slips you a spare Three-finger governor. “Try it on the railway under the Ninth Borough.”')
    }
    if(b.call===3)c.log('The trial opens at nine. Find Ise here first. To build the case for a public main, trace the first object listed on every call.')
  }else c.log('The roof team remember a little more. You add the missing pieces to your notes.')
  if(!b.perfect&&b.best.every(s=>s.length===3)){
    b.perfect=true;c.give('fireMask');c.mark('fullhouse','Traced every lost parcel in the three fires')
  }
}
function trial(c,add){
  const f=c.f,b=f.brigade
  if(b.call<3||b.verdict)return
  add('brigStory','Hear Cobb’s daughter',{hours:0,hint:'No decision yet.'},()=>c.log('“My father forged the marks. He carries his tools on a cart behind the private pump. If a poor house catches he screws the plate on before they arrive. When the pump sees a shield they have to put the fire out. Who would tell on him?”\n\nIse waits. “I did. He missed our house by one street. My mother was in the attic all night.”'))
  for(const [id,label,hint,end] of [
    ['cart','Give Ise the cart','Keep the forgeries going. Extra ink and iron sand.','Ise takes her mother’s street first. Before they have finished their breakfast every house there has a shield. The man from the insurance office looks at all the fresh screw heads and quietly puts away his notebook.'],
    ['guild','Take the private brigade’s contract','Buy a genuine mark for every house in the lane. Gain a wearable fire mark.','The private brigade take Cobb on as a copper engraver. All summer long the workers of Sawyers’ Lane wake to the noise of cold metal chattering. On the far bank the blazes still burn to the lintel.'],
    ['main','Put all three records before the town','Open a public main. One more tank of water on every call and 2 extra water in town.','Three witnesses turn out their pockets at the table. Children from the hearing follow the line of the new main across the map with a wet thumb. By nightfall there is a trench through the governor’s lawn.']
  ])add('brig'+id,label,{group:'Permanent settlement',hint,disabled:id==='main'&&proofs(b)<3?'Need the brass fire mark, purse of premiums and night register. Revisit the calls.':''},()=>{
    b.verdict=id
    if(id==='cart'){c.give('ink',5);c.give('ore',8)}
    if(id==='guild')c.give('fireShield')
    c.mark('marks','Settled the case of the forged fire marks');c.log(end)
  })
}
export function brigade(c,add){
  const f=c.f,b=f.brigade
  if(c.done('foundry:wire')&&c.items.foundryRein)add('brigShed','Ride the pipe to the timing shed',{},()=>{
    c.move('foundryShed');c.log('The brass ceiling opens on a square of warm darkness. You land feet first in the Ninth Borough.')
  })
  if(f.twins)return twins(c,add)
  if(b.p){
    const site=incident(b)
    play(c,add,b.p,site,(p,end)=>{if(end)finish(c,p,site);else b.p=p})
    return
  }
  const g=gear(c)
  alarm(c,add,g)
  g.recall+=Number(c.has('fireClutch'))
  g.water+=Number(f.reunion==='pocket')
  function offer(site){
    const revisit=site.id<3&&site.id<b.call
    add('brigCall'+site.id,(revisit?'Reconstruct · ':'Answer · ')+site.name,{group:revisit?'Sand table':'Calls',hint:'Land '+site.goal+' in '+(site.beats+g.extra)+' moves. '+spec(g)+'. '+(site.id===3?site.scene:site.objects.join(', ')+'.')},()=>{
      b.p=create(site,g);if(site.id===3)b.p.layout=site
      c.log(site.scene+'\n\nSet a jet before a step if needed. Walk onto each parcel and take it back to 5. You can wind in early after landing '+site.goal+'. The clock stops when you leave.')
    })
  }
  for(const s of calls)if(s.id<=b.call)offer(s)
  const city=cityCall(f)
  if(city&&!b.watch)offer(city)
  if(c.state.bag.foundryRein&&c.state.flags.foundry?.brigadePattern){
    const t=c.state.flags.foundry.brigadePattern
    add('brigPony',b.copy?'Stable the iron copy':'Run a copy of '+t.name,{hours:0,hint:t.program+' from the brass stable at Crown & Thistle. Each move it follows one instruction after you.'},()=>{
      b.copy=!b.copy;c.log(b.copy?'The iron copy paws at a little mound of salt.':'The stable boy fetches the halter.')
    })
  }
  add('brigHelp','Study a water map',{hours:0,hint:spec(g)},()=>c.log('One water per jet, spent when you step. The pump cools the whole row or column first. Move one room, then each fire at heat 2 or more adds one heat to the next room downwind. A second spark may fall. Base stays cool. Step hints include the result.\n\nA well tower and Chan’s charter each add one water. A mended viaduct and the slow garden each buy one more move. A dangerous building at the rim opens a watch rehearsal here.'))
  trial(c,add);pickPiece(c,add,'Lend a piece')
}
