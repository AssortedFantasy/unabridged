import {houses,names,tally} from './ring.mjs'
import {hear,casebook,lead} from './inquest.mjs'
import {chamberText,chamber} from './charter.mjs'

const clear=[
 ['Brace the Abbey roof','craft','wood','The five masons hold hands to stretch a measuring line across the nave. The longest has to go on tiptoe. In the end the roof fits better on the cloister.'],
 ['Draw the bolts from Fort','blade','iron','One deep breath and you are pulling barbed iron from the bird’s back. For every bolt you draw a suit of armour in the gallery falls apart.'],
 ['Find Crown in the mist','lore','oil','It takes a lantern and the better part of a royal genealogy to find the stair that still goes up. The last two staircases turn into deer paths and disappear into the woods.'],
 ['Call Mews out of the reeds','wild','fish','All night the wild geese answer. Then one white head rises from the heather. The girl at the end of its beak has a little fish in each hand.'],
 ['Lift the beam off Ovens','heart','bread','You need a hundred backs to move a beam like that. They get a shoulder under each end, the middle rises, and out come the cooks, carrying dinner at a run.']
]

export function poolScene(c){
 const f=c.f
 if(f.inHouse)return chamberText(c)
 const help=f.wreck.length||f.drop>=0?'Clear wrecks to reach their guests. Dredge any dropped cargo for its papers.':'The palaces stand open.'
 if(!f.hara)return 'The woman under the willow is wringing out her stockings. She looks as surprised as you are.\n\n'+help
 return casebook(c)
}
export function poolActions(c,add){
 const f=c.f
 add('fell','Walk the wall to Houndfell',{group:'Travel'},()=>{c.move('fell');c.log('The moor rolls you gently down to the wall.')})
 add('rail','Climb back to the Swan Rail',{group:'Travel'},()=>{c.move('royalRail');c.log('You climb a narrow stair along the edge of a wing.')})
 if(f.inHouse)return chamber(c,add)
 if(f.verdict&&!f.ride&&!f.lessonBoard)add('council',f.charter?'Use the rights of the charter':'Convene the first parliament',{hours:0,hint:f.charter?'Your privileges at the Queens’ Pool.':'Negotiate a charter for the fleet, the veterans and your own salary.'},()=>{
   f.inHouse=true;c.log('A pair of broad wings rises over the five benches, shutting out the weather.')
 })
 if(f.panel)return hear(c,add)
 if(!f.hara)add('grey','Ask the woman for her name',{hours:0},()=>{
   f.hara=true
   c.log('“Hara. For the last twenty years I have answered to Grey Nan, which is an improvement. Did Lark send you?”\n\nYou tell her about the body. The woman lets a stocking fall in the water.\n\n“I gave my wife my crown and the use of my face. I came down here to look after the ground nests. Once a year we traded places for a week so she could see the lambs.” She puts a hand to her breast. “There was a black spot here. I saw it on my skin the day she died. Someone meant to kill her. Find out who.”')
 })
 if(f.drop>=0)add('dredge','Dredge the '+houses[f.drop]+' cargo',{group:'Salvage',hours:c.trait('sail')>=2||c.has('rope')?1:4,hint:'Bring rope or Sail 2 for a quicker recovery.'},()=>{
   f.drop=-1;c.xp('craft',1);c.log('The white parachute comes up covered in little brown eels. You cut the cords and tow the cargo to the lake steps.')
 })
 const t=tally(f.plan)
 for(let i of f.wreck){
   const [name,skill,item,text]=clear[i]
   const quick=c.rank(skill)>=3||c.has(item)
   add('raise'+i,name,{group:'Salvage',hours:quick?1:5,hint:'Reach '+names[t.post[i]]+'. Bring '+c.item(item).name+' or '+skill+' 3 for quick work.'},()=>{
     f.wreck.splice(f.wreck.indexOf(i),1);c.xp(skill,1);c.log(text)
   })
 }
 if(f.hara)hear(c,add)
}
export function poolJournal(c){
 const f=c.f
 return f.hara?lead(c):'Meet the woman in grey at the Queens’ Pool off Houndfell. '+(f.wreck.length?f.wreck.map(i=>houses[i]).join(', ')+' need help.':'')
}
