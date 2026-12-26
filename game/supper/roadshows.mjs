const load=[
 ['Pea pot',6,3],['Rum keg',5,1],['Oyster pan',4,2],['Loaf box',4,1],['Egg basket',3,2],['Iron stove',2,2]
]
function weigh(mask){
 let start=0,end=0
 for(const [i,[,a,b]] of load.entries()){
  const side=mask&(1<<i)?1:-1
  start+=side*a;end+=side*b
 }
 return [start,end]
}
const balance=n=>n?Math.abs(n)+(n>0?' forward':' aft'):'level'
const result=m=>weigh(m).map(balance).join(' → ')
function fits(c,m){
 const [a,b]=weigh(m)
 return a===0&&Math.abs(b)<=(c.trait('haul')>=2||c.done('core:workwood')?3:1)
}
export function loadScene(c,s){
 if(s.running)return 'The launch slides between two big merchant ships. Hungry hands along the rails send the pans up and the money down. A bell sounds below decks. Hedd has found an old sleeping cabin behind the stove.\n\n“Enough room to stay aboard,” Ando says. “Or we could carry the oven when we go back.”'
 return 'The land boat has two axles. Too heavy at either end and it’ll tip. Balance it exactly before lunch and within '+(c.trait('haul')>=2||c.done('core:workwood')?3:1)+' after. Each load gives both weights. The rum will go down rather faster than the peas.\n\nForward · '+(load.filter((_,i)=>s.mask&(1<<i)).map(v=>v[0]).join(', ')||'empty')+'\nBalance before → after · '+result(s.mask)
}
export function loadActions(c,add,s,finish){
 if(s.running){
  add('freight','Keep the wheels under the kitchen',{hint:'Take the roller galley. Ride between Rimhaven and Twelve Towers.'},()=>{
   c.give('supperCart');c.log('The stove comes as part of the price. Hedd sits on the roof in a little cloud of wood smoke as you roll down the hill.');finish('road')
  })
  add('mooring','Rent the cabin to the watch',{hint:'Earn 16 coin and teach Hedd to carry two extra cups on breakfast rounds.'},()=>{
   c.give('coin',16);c.log('They will have somewhere warm between watches. Hedd takes the little swinging stove home and fits a double boiler over it.');finish('cabin')
  })
  return
 }
 for(const [i,[title,a,b]] of load.entries()){
  const m=s.mask^(1<<i)
  add('load'+i,title+' '+a+' → '+b+' · move '+(m&(1<<i)?'forward':'aft'),{hours:0,group:'Stowage',hint:result(m)},()=>{
   s.mask=m;c.log(title+' rolls '+(m&(1<<i)?'forward':'aft')+'. '+result(m)+'.')
  })
 }
 add('roll','Release the brake',{hours:1,disabled:fits(c,s.mask)?'':'Balance both loads.'},()=>{s.running=true;c.log('Ando casts off. The boat slides down the cobbles without spilling so much as a spoonful of peas.')})
 add('axle','Ask Ando to measure the axles',{hours:0},()=>c.log('“Twenty-four going out. Eleven coming back. Try the heaviest keg at one end, then the oyster pan beside it.” Haul 2 or experience at the Long Pit lets you steady a difference of three on the way back.'))
}
// Turn the panes at either end of each cord. Noon is panel zero.
const lamps=['first','second','third','fourth','fifth','sixth']
const cords=[[0,2],[1,4],[0,5],[3,4],[1,2],[2,5]]
const beats=[
 [45,'Make a queen in a long skirt.','Gil’s white glove opens a door halfway up the stair. A queen steps out through it and very nearly falls.'],
 [54,'Make two swifts to guide her.','Three real swifts make a pass at the shadows. The fourth goes straight up Gil’s sleeve. His queen appears to be laughing.'],
 [15,'Light the stairs home.','A road of light appears across the slope of cloud. Bina looks down. The stair is a needle below her. “I want to go home,” she says quietly.']
]
const face=mask=>lamps.map((_,i)=>mask&(1<<i)?'●':'○').join(' ')
const toggle=([a,b])=>(1<<a)|(1<<b)
export function moonScene(c,s){
 const part=s.part||0
 if(part===3)return 'The porters are waiting for an encore. Bina is holding on to the milk jug. She won’t let go, even when Gil asks her to pour.'
 return 'A white curtain across a bowl of hot broth. Six lights behind it. Pull a cord to switch both its lamps. Each scene starts where the last one ended.\n\n'+beats[part][1]+'\nWanted · '+face(beats[part][0])+'\nNow · '+face(s.lights||0)+'\n● lit · ○ dark'
}
export function moonActions(c,add,s,finish){
 const part=s.part||0
 if(part===3){
  add('guide','Walk Bina down the stair',{hint:'Gil stays with the company. He can reach any breakfast line from either side.'},()=>{
   c.log('She tells you how to do it. A hand on her elbow. No talking. At the bottom of the stair she looks up to see Gil’s huge ridiculous face projected on the moon. He is blowing her a kiss.');finish('guide')
  })
  add('house','Bring the whole company downstairs',{hint:'Take the travelling moon.'},()=>{
   c.log('“Last one down carries the piano,” Gil calls. Four porters come down at a run. On the ground, still shaking, Bina presents you with the moon.');c.give('supperMoon');finish('moon')
  })
  return
 }
 if((s.lights||0)===beats[part][0]){
  add('act','Raise the curtain',{hours:1},()=>{s.part=part+1;c.log(beats[part][2])})
  return
 }
 for(const [i,cord] of cords.entries()){
  const n=s.lights^toggle(cord)
  add('cord'+i,'Pull '+cord.map(x=>lamps[x]).join(' and '),{hours:0,group:'Behind the screen',hint:face(n)},()=>{
   s.lights=n;c.log(face(n))
  })
 }
 if(c.rank('lore')>=3||c.trait('sight')>=2||c.done('feast:debut'))add('filter','Fit a punched card',{hint:'Use Lore 3, Sight 2 or practice on the Revolving Range to set these lights together.'},()=>{
  s.lights=beats[part][0];c.log('You make a little card of holes. Bina threads a string through each. One pull and all the lamps are right.')
 })
 add('stars','Ask Bina which lights are paired',{hours:0},()=>c.log('“Three cords for the first lamp’s family. The second goes with the fifth, the fifth with the fourth. Look at one lamp at a time, starting with the fourth. You can’t upset it with any other cord.”'))
}
