// Each restored household sends a Sunday visitor to the Row. The extra
// square, kin:tenth, lets the grown family TRY past choices in conversation.
// It cannot rewrite careers, decisions, or old relationship scores downward.
import {forecast,change,scrap,name,prose,picked,folk} from './common.mjs'
import {nel,boy} from './kids.mjs'
import {pair,bena} from './together.mjs'
import {menu,back} from './growing.mjs'
const school=[
  ['Els','The skipping game','v','A skipping rope',{nv:2,pv:1},{b:2,pair:1},
    'Els ties one end to a gate. She has taught the children a song with every name in the street in it. Your own name is coming round.'],
  ['Fenner','A birthday party','h','One green candle',{ph:2,nh:1},{n:1,p:1,pair:1},
    'Nobody here knows exactly how old Fenner is, not even Fenner. You decide on an enormous number for the candles and bake by the light of them.'],
  ['Heth','A washing lesson','r','Water wings',{nr:2,pr:1},{b:2,p:1},
    'A bucketful of dirty water hits the bank and twenty little shapes rise up out of it. Heth teaches you the names of all the little creatures that live in an old shirt.'],
  ['Odo','Make a paper','v','First edition',{pv:2,nv:1},{n:1,b:2},
    'Odo brings in his little press. On the back page there is an engraving of the baths done by somebody who has never been in one. You set about correcting it.'],
  ['Sil','The puppet matinee','h','A wooden hand',{nh:2,ph:1},{n:1,p:1,b:1},
    'Sil gives all the puppets the afternoon off. The hands go on by themselves. Nel can make hers look exactly like a very superior lady wearing muffs.']
]
export const available=c=>school.some((x,i)=>c.done('kin:dream'+i)&&!c.f.guests.includes(i))
export function invites(c,add){
  const f=c.f
  for(const [i,[visitor,label,h,t,privateDay,openDay,story]] of school.entries()){
    if(!c.done('kin:dream'+i)||f.guests.includes(i))continue
    const e=c.state.flags.kin?.night?.results[i]===1?openDay:privateDay
    add('invite'+i,visitor+' · '+label,{hint:forecast(f,e)+'. Adds a Sunday and a patch. One invitation per leaf.'},()=>{
      f.guestLeaf=f.leaf;f.guests.push(i);f.left++;f.page=''
      change(f,e);scrap(f,h,t)
      c.log(story+' Bena puts an extra Sunday on the calendar.')
    })
  }
}
const sample=(f,k)=>({...f,leaf:f.then,careers:f.then<6?{}:f.careers})
const memories={n:nel,p:boy,pair,b:bena}
const mix=c=>c.state.flags.kin?.night?.results[6]===1
export function squareScene(c){
  const f=c.f,y=f.then
  if(y<0)return 'In the old house the kitchen light is still on. Nobody in this room is a child any more. Pick one moment in each pair of years to visit again. The answers are yours to try. What actually happened stays in the family book.\n\n'+(mix(c)?'A day together · each visit also gives one kinship.':'Private Sundays · each visit also gives one trust with each child.')
  const m=f.quilt[y],v=sample(f)
  const line='Ages '+(y*2+6)+' and '+(y*2)+' · '+m.t+(m.m?' · “'+m.m+'”':'')
  if(!f.who)return line+'\n\nWhich Sunday do you want to talk about?'
  const d=memories[f.who](v),a=d.answers[picked(v,f.who)]
  return line+'\n\n'+prose(f,d.text)+'\n\n'+(a?'Last time · '+a.label+'.':'That was one of the Sundays you missed.')
}
export function squareActions(c,add){
  const f=c.f
  if(!c.done('kin:tenth'))return
  if(f.page!=='square'){
    if(!f.page&&f.redone.length<9)menu(c,add,'square','Turn over the tenth square','Live out the Sundays you missed.')
    return
  }
  const y=f.then
  if(y<0){
    back(c,add)
    for(const [i,p] of f.quilt.entries())if(!f.redone.includes(i))add('then'+i,'Ages '+(6+2*i)+' & '+(2*i)+' · '+p.t,{hours:0,group:i<5?'Early years':'Older children'},()=>{
      f.then=i;c.log('Someone turns the corner of the quilt.')
    })
    return
  }
  add('choose','Choose another year',{hours:0},()=>{f.then=-1;f.who='';c.log('The house is still.')})
  const v=sample(f),k=f.who
  if(!k){
    for(const x of folk)add('with'+x,name(f,x),{hours:0,hint:picked(v,x)<0?'Missed.':'Recall the day or try another answer.'},()=>{f.who=x;c.log('You settle down together.')})
    return
  }
  const d=memories[k](v)
  for(const [i,a] of d.answers.entries()){
    const e=mix(c)?{pair:1}:{n:1,p:1}
    e[k]=(e[k]||0)+1
    add('remember'+i,a.label,{hint:forecast(f,e)+'. Keep this version of the memory. No changes to money or careers.'},()=>{
      f.redone.push(y);f.then=-1;f.who='';f.page=''
      change(f,e);c.xp({h:'craft',v:'heart',r:'wild'}[a.h])
      c.log(prose(f,a.result+'\n\n'+(picked(v,k)===i?'“That’s just how I remember it,” says Bena. “I’ve been hoping you did too.”':'Everyone sits very still as the other version of that afternoon passes through the room.')))
      if(f.redone.length===9){
        c.mark('other','Remembered a second childhood')
        c.give('cradleButton')
      }
    })
  }
}
