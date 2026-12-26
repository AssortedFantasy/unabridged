import {name} from './people.mjs'
import {loadScene,loadActions,moonScene,moonActions} from './roadshows.mjs'
import {kingScene,kingActions,poolScene,poolActions} from './excursions.mjs'

// Only the four linked pairs below can propose outings. An active invitation
// adds one action at its public destination. Pause anywhere between moves.
const journeys={
 '07':['rim','A lunch on wheels','Ando and Hedd have borrowed a boat that goes on land. They want to sell hot dinners on the steepest street in the port.',loadScene,loadActions],
 '16':['sky','The moon in broth','Bina and Gil have an invitation to perform for the people who live on the Blue Stair. Bina is afraid of heights. She has never told Gil.',moonScene,moonActions],
 '24':['court','The king is dead','Cor has printed a fourth stroke after King Osric’s name. An old gentleman with a very long beard is here to claim the supper owing to a king numbered three.',kingScene,kingActions],
 '35':['red','An hour in hot water','Dulcie wants to eat a hot egg and have her hands done, for once, by someone else. Fara has closed her stall for the day.',poolScene,poolActions]
}
const pair=k=>name(+k[0])+' and '+name(+k[1])
export const tripPlace='supperOut'
export const tripItems={
 supperCart:{name:'Roller galley',tags:'wood vehicle',slot:'mount',traits:{speed:1,haul:3},value:24,desc:'Ride between Rimhaven and Twelve Towers in two hours. The kettle comes with you.'},
 supperMoon:{name:'Travelling moon',tags:'glass light tool',slot:'offhand',traits:{sight:3,spirit:1},value:22,desc:'The queen of the shadow theatre takes her evening walks by its light.'},
 supperSalve:{name:'Oyster balm',tags:'medicine herb',value:6,desc:'A little tin from Kettle Country. Heal 10 whenever hurt.'},
 supperSeed:{name:'King’s seed',tags:'food seed grain',value:13,desc:'The last grain of a royal supper. Plant it in the Orange Kitchen for a perpetual supply of rye.'},
}
export function tripNote(c){
 const f=c.f,k=f.trip
 if(k)return pair(k)+' · '+journeys[k][1]+' at '+c.place(journeys[k][0]).name+'.'
 if(f.board)return 'Introduce each pair over a shared course in the Orange Kitchen. They’ll invite you to lunch in the country. No deadline. You can change plans here.'
}
export function arrange(c,add){
 const f=c.f
 if(f.trip&&!f.board)return add('walks','Change outing',{hours:0,hint:tripNote(c)},()=>{f.board=true;c.log('You look over the invitations.')})
 if(!f.board){
  if(f.lines.length&&Object.keys(f.trips).length<4)add('walks','Plan a day out',{hours:0,hint:'Join two friends for a meal away from home. See who wants to travel together.'},()=>{f.board=true;c.log('Someone has tacked an old road map to the back of the door.')})
  return
 }
 for(const [k,[at,title,text]] of Object.entries(journeys)){
  if(f.trips[k])continue
  add('day'+k,pair(k)+' · '+c.place(at).name,{group:'Outings',hours:0,hint:title+'. '+text,disabled:f.lines.includes(k)?'':'Introduce this pair over supper.'},()=>{
   f.board=false;f.trip=k
   f.halts[k]??={eaten:false}
   c.log(text+' Meet them at '+c.place(at).name+'.')
  })
 }
 if(f.trip)add('later','Postpone the outing',{hours:0,hint:'Keep any progress.'},()=>{f.trip='';f.board=false;c.log('You pick another day.')})
 add('return','Back to the kitchen',{hours:0},()=>{f.board=false;c.log('You fold the map back up.')})
}
function complete(c,outcome){
 const f=c.f,k=f.trip
 f.trips[k]=outcome;delete f.halts[k];f.trip=''
 c.mark('day'+k,journeys[k][1]+' with '+pair(k));c.xp('heart',2);c.move(journeys[k][0])
 if(Object.keys(f.trips).length===4){
  c.mark('walks','Dined abroad with all eight neighbours')
  c.log('Hedd passes you a little book of bills from all eight travellers. The last page is a promise to bring a picnic to every supper.')
 }
}
export function roadScene(c){
 const f=c.f,k=f.trip
 if(!k)return 'The food is gone. The cloth has been shaken out.'
 const state=f.halts[k],[,title,text,scene]=journeys[k]
 return title+' · '+pair(k)+'\n\n'+(!state.eaten?text+' You can find lunch here or bring a parcel to eat straight away.':scene(c,state))
}
function arrival(c,add){
 const f=c.f,k=f.trip
 if(!k)return add('stray','Return to Twelve Towers',{},()=>{c.move('spire');c.log('You find the road home.')})
 const [at,,,,act]=journeys[k],s=f.halts[k]
 if(!s.eaten){
  const meal=(id,reply)=>add('snack'+id,id?'Share '+c.item(id).name:'Help prepare the local dish',{hours:id?0:2,cost:id?{[id]:1}:{},hint:'Recover 6 health.'},()=>{
   s.eaten=true;c.heal(6);c.log(reply)
  })
  meal('',{
   '07':'The galley cook lets you scrape the last oyster cream from the pot with a finger of warm bread.',
   '16':'The porters catch little pools of cloud in a ladle and simmer them down to a salty white broth.',
   '24':'You peel tiny potatoes until the carver cuts you three dripping slices of beef.',
   '35':'You put eggs in a string bag and dangle them in a pool. Perfectly set whites and the yolks still running.'
  }[k])
  for(const id of ['supperPicnic','feastLunch','plotPie','coreHare','feastSeat'])if(c.state.bag[id])meal(id,'The three of you share out the '+c.item(id).name.toLowerCase()+'. You sit a little longer than is strictly necessary.')
 }else act(c,add,s,outcome=>complete(c,outcome))
 add('elsewhere','Go back to '+c.place(at).name,{hours:0,hint:'Pick up here later.'},()=>{c.move(at);c.log('The others will keep a place for you.')})
}
export function road(c,add){
 const f=c.f
 if(c.at===tripPlace)return arrival(c,add)
 if(f.trip&&c.at===journeys[f.trip][0])add('join','Join '+pair(f.trip)+' for lunch',{hours:0,hint:journeys[f.trip][1]},()=>{
  c.move(tripPlace);c.log('A table for three, a little apart from the others.')
 })
 if(c.state.bag.supperSalve&&c.hp<c.maxHp)add('balm','Use oyster balm (+10 health)',{group:'Essentials',hours:0,cost:{supperSalve:1}},()=>{
  c.heal(10);c.log('The scent of hot springs and salt water lingers on your hands.')
 })
 if((c.at==='rim'||c.at==='spire')&&c.wears('supperCart')){
  const at=c.at==='rim'?'spire':'rim'
  add('ride','Roll to '+c.place(at).name,{hours:2,group:'Travel'},()=>{
   c.move(at);c.log('There is one bad turn on the descent. The tea in the kettle goes right up the spout and back down.')
  })
 }
 if(c.at==='supperKitchen'&&c.state.bag.supperSeed)add('sow','Plant the king’s seed',{hours:1,cost:{supperSeed:1},hint:'Harvest two bread once a day.'},()=>{
  f.rye=true;c.log('A root finds a crack between two boards. Out of every crack in the kitchen comes a blade of royal rye.')
 })
 if(c.at==='supperKitchen'&&f.rye&&f.ryeDay!==c.day)add('reap','Bake two royal loaves',{hours:1},()=>{
  f.ryeDay=c.day;c.give('bread',2);c.log('You eat the heel while it is still hot.')
 })
}
