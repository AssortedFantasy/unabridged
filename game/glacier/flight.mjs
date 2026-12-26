import {at,lane,loc,moves} from './river.mjs'

// Horn scores are repeatable. All the birds hear one call, but a call
// blocked by a boulder, the lip or the wrong gate means ride in place.
export const calls={n:'North',e:'East',s:'South',w:'West',ride:'Quiet'}
export const courses=[
  ['The wet child','One little bird is sitting on the church roof. The congregation has spent all morning singing to it in a foreign language.',[['Orra',43,80]]],
  ['Bread and water','A pair of young birds is following the smell of bread from the Oven. One will drown there. Lead the smaller one down into the cave to drink at the Fountain.',[['Flour',26,0],['Drop',38,82]]],
  ['The poor sighted','Sickle was found hanging by one foot in the cables of the iron sun. She can still hear you. Her sister hears everything from the other side.',[['Sickle',22,13],['Moon',55,76,'mirror']]],
  ['Salt for the pigs','The two wild boars that live on Streak’s back have got into the salt. He will only move for you on the even beats.',[['Streak',54,8,'slow'],['Rind',36+9,10]]],
  ['Two widows','Both of them are looking for the old pier under the water. It was taken up into the sky in a storm. A little bird with no business here follows them around.',[['Bride',29,4],['Joy',50,4,'mirror'],['Crumb',63,89]]],
  ['The far shore','They have been travelling so long that when you look through the feathers at the base of a single wing you can see the red lights of the villages they passed as chicks.',[['Atlas',41,72,'slow'],['Crown',43,82,'mirror'],['Tape',29,76]]],
  ['The broken compass','One bird walks sideways. Two others can only follow by running. The clerk looks up, delighted. She hasn’t had a problem like this in years.',[['Spindle',28,85,'turn'],['Mere',59,4],['Lard',39,13,'mirror']]],
  ['All hands','A whole continent is making its first short flight. The course marked out for them on the river is the shape of their migration in the open sea.',[['Heron',29,13,'turn'],['Snow',23,17,'slow'],['Whisk',45,82],['Law',66,80,'mirror']]]
]
export const quirks={mirror:'East and west reversed',slow:'Only steps on even beats',turn:'Turns every call clockwise a quarter',normal:'Ordinary calls'}
export const orders=(kind,call,t)=>{
  if(kind==='slow'&&t%2)return 'ride'
  if(kind==='mirror')return ({w:'e',e:'w'})[call]||call
  if(kind==='turn')return ({n:'e',e:'s',s:'w',w:'n'})[call]||call
  return call
}
export const finished=(i,list)=>courses[i][2].every((b,k)=>b[2]===list[k])
export function step(entry,p,t,call,clear=[]){
  const dest=entry[2]
  if(p===dest)return p
  const want=orders(entry[3],call,t)
  if(want==='ride')return p
  const q=moves(p,t,false,false,false,clear).find(m=>m[0]===want)?.[2]??p
  return lane(q)%4===0&&q!==dest?p:q
}
export function next(i,list,t,call,clear,solo){
  return courses[i][2].map((bird,k)=>solo!=null&&solo!==k?list[k]:step(bird,list[k],t,call,clear))
}
export function note(i,list,t,clear){
  return courses[i][2].map(([n,p,d,k],j)=>{
    const q=list[j]
    return n+' · '+(q===d?'home at '+loc(q,t):loc(q,t)+' → '+loc(d,t)+'. '+quirks[k||'normal']+'.')
  }).join('\n')
}
