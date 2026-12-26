import {folk,name,names} from './people.mjs'
// Keep a local copy of a booked bill so an unfinished party can survive a
// different White Apron premiere. Plate lead is sweet / sharp / deep there.
const bills=[
 ['launch','Two ships in a cradle',[0],['Foam on the water','Greenheads','Black-bottomed boats'],['soft','green','smoke'],
  'Sol wants a launching party for two infants and a little wooden boat for each. Give Ando a turn in the kitchen. He would like to be useful.',
  'Sol lifts her daughter’s boat onto the water. It turns in a perfect circle and heads back to her. Her son’s goes straight under a barge. Ando has tied threads to both.','A little boat basket for breakfast routes.'],
 ['allnight','The last night of work',[1,3],['Watch oil','Bath buns','Morning coffee'],['rich','soft','sharp'],
  'Bina and Dulcie want a party for people who have spent their working lives clearing up after parties. Both insist on cooking.',
  'At dawn, when the last cups have been taken away, Bina and Dulcie lie down on the kitchen floor and roll about on their backs like dogs. You get the privilege of doing all the washing up.','Their flask adds two free cups to every breakfast.'],
 ['wake','Keep the pepper tin',[7],['Sefe’s first loaf','Wedding salt','End of the pepper'],['crisp','sharp','spice'],
  'Hedd found an old pepper tin with people’s names written inside the lid. She would like to cook one of the courses at Sefe’s wake.',
  'Hedd unfolds the little paper lining. The ink is badly faded. In the last few weeks of her life Sefe had been testing out names for her successor. The funny thing is, the names are all recipes.','Learn Sefe’s own pepper bread.'],
 ['rise','Egg before dawn',[6],['Lark eggs','Soldiers','Curd sun'],['soft','crisp','rich'],
  'Tol has sent a tracing of his first kitchen play. Gil is willing to bring the sun up if you give him a pan.',
  'On the wall, a tiny shadow sun climbs the sky over the rim of the bench. A real bird sings to meet it. A boy in a painter’s cap takes notes in the back row.','Call the neighbourhood chorus at the White Apron.'],
 ['sky','A room in section',[2,4],['Paper roof','Counting sticks','Wet plaster'],['smoke','crisp','soft'],
  'Tol wants to explain what happened to the breakfast room. Cast Cor as the painter and Ebb as the collector. Let them each cook one part of the house.',
  'Cor scrapes the bottom of his pan with a wooden knife. Tol starts to cry. He thought everyone would hate him for keeping the room hidden. Ebb wipes the wet plaster from his hands and starts showing him how to make out a receipt.','Take a painter’s roll of sky cloth.'],
 ['tour','',[],[],[],'A piece of your own from the White Apron. Set three people to work on the food.','The shutters rattle all up the stair. One at a time, people are opening them wide to clap. Tol puts your name up above the Orange Kitchen for the week.','Take the applause back to the White Apron for a touring fee.']
]
const ready=(c,k)=>({
 launch:c.f.invited.includes(0),allnight:c.f.invited.includes(1)&&c.f.invited.includes(3),wake:c.f.sent.length===7,
 rise:c.done('feast:debut'),sky:c.done('feast:paint')&&c.f.sent.length===7,tour:!!c.state.flags.feast?.premiere
})[k]
export function galaList(c){
 return bills.filter(([k])=>ready(c,k)&&(!c.f.shows[k]||k==='tour'&&c.f.shows[k]!==JSON.stringify(c.state.flags.feast.premiere))).map(([k,title,cast,food,tags,story,end,gift])=>{
  let signature=''
  if(k==='tour'){
   const p=c.state.flags.feast.premiere
   title=p.title;food=p.plates.map(o=>o.name);tags=p.plates.map(o=>['sweet','sharp','rich'][o.lead]);signature=JSON.stringify(p)
  }
  return {k,title,cast,food,tags,story,end,gift,signature,leads:[],scores:[]}
 })
}
export function galaIntro(g){
 return g.title+' · '+g.story+'\nInvite four or five. A different cook leads each course. Delight at least two per course and at least four in total. '+g.tags.join(' → ')+'.'
}
export function galaState(t){
 const g=t.gala
 return g.title+' · '+g.food.map((food,j)=>food+' ('+g.tags[j]+')'+(g.leads[j]!=null?' · '+name(g.leads[j])+' '+g.scores[j]+'♥':'')).join(' → ')+'.\nNeed 2♥ each course, 4 people delighted overall'+(g.cast.length?', starring '+names(g.cast):'')+'.'
}
export function galaDish(c,t,i){
 const g=t.gala,j=t.round,base=g.tags[j],fav=folk[i][2].split(' ')
 const spices=c.f.home[i]?fav:[fav.find(x=>x!==base)]
 const taste=[...new Set([base,...spices])].join(' ')
 const line=[
  'Ando keeps one foot under the cradle while he stirs.',
  'Bina lights a little wick in the middle of the dish.',
  'Cor cuts a letter out of the crust. It looks like the initial of the guest beside him.',
  'Dulcie rubs rose water into her wrists and dusts the plate with sugar.',
  'Ebb divides the dish as precisely as an estate.',
  'Fara turns the platter out on a bed of damp shells.',
  'Gil brings it in under a cloth. The queen announces the name.',
  'Hedd serves out of a broken pot mended with silver wire.'
 ][i]
 return [g.food[j],taste,5,line]
}
export function award(c,t){
 const g=t.gala
 if(!g)return
 if(t.round!==3||g.scores.some(x=>x<2)||t.happy.length<4||g.cast.some(i=>!g.leads.includes(i))){
  c.log('The company will try again. You keep the friendships from tonight.')
  return
 }
 c.log(g.end+' '+g.gift)
 c.f.shows[g.k]=g.signature||true
 c.mark(g.k,g.k==='tour'?'Took an original kitchen play on tour':g.title)
 if(g.k==='sky')c.give('supperSky')
 if(g.k==='tour')c.give('supperBill')
 if(g.k==='launch')c.give('supperBoat')
}
