// The first passenger delivered sets the route's rule. Subsequent runs can
// improve the delivery record, never replace Ivet's first apprenticeship.
import {ring,town,choose,list,dot,paragraphs,camp} from './dominions.mjs'
import {sites,mothers,districts} from './mothers.mjs'
const goes=[2,5,4,0,1,3]
const weights=[2,1,3,1,2,1]
const lessons=[
  ['Noy’s carpetbag','Noy schools the foal to take an offered nail in her lips. By the third mile the filly is taking out her own loose shoes.','farrier','Ivet’s first workshop is small enough to fit in a pannier. She travels the road you laid out, stopping at every smithy to ask what a man would charge to ease a lame god.'],
  ['Pella’s loom','Pella weaves a black thread over and under the girl’s fingers. The pattern is a map of home. Ivet opens her hand to see if it is still there.','weaver','Ivet works the first map of the mare on a child’s loom. A woman who buys the cloth in the Red Cantons recognises a speck of green and begins to cry. She was born in that room.'],
  ['Ado’s dry dock','Ado starts, as she does with all apprentices, by showing Ivet the bottom of the boat. Nothing looks quite so frail until you see what the water does to hold it up.','shipwright','The first hull she ever lays down has the lines of a horse swimming in deep water. You can sail it upriver in a headwind.'],
  ['Gray Geese’s rope','Gray Geese throws a coil of silk into empty air. Ivet keeps hold of the other end and finds, when the sun comes up, that she has bridged the two halves of the night.','bridge keeper','Ivet charges an ox one penny and a goose two, because of the trouble. Above the tollboard she has written that anyone who has ever worn a crown and got tired of it may pass free.'],
  ['Gant’s copper bell','Under the bell the child and the blind woman count the long slow breaths of the foal. There has not been so much quiet between two people in the history of the mare.','diver','At the bottom of the Lantern Sea, Ivet finds her old gold spear with a garden on the point of it. She takes up a few cuttings for the kitchen window.'],
  ['Red Hen’s tuning fork','Red Hen strikes a fork against the rail. Ivet sings the note back. The filly looks round and adds a third, very much lower than either of them thought she could go.','bell founder','Even when you ring one of Ivet’s bells in anger, by the time the note goes over the next hill it sounds like an invitation to dinner.']
]
const method=[0,1,2,0,2,1]
const tricks=['Fetch one waiting passenger from another stop.','Carry four weight on every ride.','Return empty to your last stop once for free.']
const lesson=i=>tricks[method[i]]
const cap=f=>method[f.firstHand]===1?4:3
const load=f=>f.escort.reduce((n,i)=>n+weights[i],0)
const endAt=(f,i)=>f.slate[goes[i]]
const waiting=(f,i)=>!f.escort.includes(i)&&!f.school.includes(i)
const finish=f=>f.school.length===6
const cargo=(f,i)=>mothers[i]+' '+weights[i]+' → '+sites[endAt(f,i)]
const manifest=f=>ring.filter(i=>waiting(f,i)).map(i=>sites[f.slate[i]]+' · '+cargo(f,i)).join('\n')
function score(c,i){
  const f=c.f
  f.school.push(i)
  c.log(lessons[i][1])
  if(f.firstHand<0){f.firstHand=i;c.log('First lesson · '+lesson(i))}
}
function close(c){
  const f=c.f
  if(!finish(f))return
  f.training=false;f.record=Math.min(f.record,f.rides)
  if(!f.kin){
    f.kin=lessons[f.firstHand][2];c.mark('grown','Brought Ivet up to be a '+f.kin)
    c.give('truceBag');c.xp('wild',3)
    c.log('The first post is in. On the steps of the last house Ivet speaks to you very seriously about her prospects. She wants to be a '+f.kin+'.\n\n'+lessons[f.firstHand][3]+'\n\nYou keep the saddlebag. The foal has outgrown it. The three posts now run between the new towns.')
  }
  if(f.rides<=4&&!c.done('truce:express')){
    c.mark('express','Made the first post in four rides or fewer')
    c.give('truceWhistle')
    c.log('The mothers have not even had time to finish their tea. They give you a whistle cut from the last scrap of the rider’s gold.')
  }
  c.log(f.rides+' rides. Best · '+f.record+'.')
}
export function schoolScene(c){
  const f=c.f
  if(!f.nameFoal)return paragraphs([
    f.end==='aunt'?'“Aunt,” says Ivet. “Come quickly.”':f.end==='reins'?'For the first time your right to ride is of no use to anyone. Ivet beckons you down.':'The mare has come back of her own accord. Ivet is waiting where you let her go.',
    'There is a little red filly on the grass. For a while she is exactly the size of an ordinary horse. Then she stands up and a small raincloud forms under her belly.',
    'The six mothers ask Ivet to take them visiting. Your first post will be her education.'
  ])
  if(f.training)return 'First post · '+sites[f.roost]+' · '+f.school.length+'/6 delivered. Continue at the remount office there. You may restart here.'
  return paragraphs([f.kin?'Ivet the '+f.kin+' · best '+f.record+' rides. A fresh run changes only the record.':'Route for '+f.nameFoal+' · start anywhere. Choose the first passenger you deliver carefully. That trade will be Ivet’s for life.',
    'Take each mother to the town she wants to visit. Carry three weight. Local visits are free. Aim for four rides or fewer. You can finish in any number.',ring.map(i=>sites[f.slate[i]]+' · '+cargo(f,i)+' · '+lesson(i)).join('\n')])
}
export function schoolDesk(c,add,arrival){
  const f=c.f
  if(!f.nameFoal){
    add('foal','Name the foal',{input:{label:'Name',initial:'Little Tuesday',limit:30},hint:'Open the first post and choose a teacher for Ivet.'},answer=>{
      f.nameFoal=answer||'Little Tuesday';c.log('“'+f.nameFoal+'.” A pair of ears the size of red sails swings towards you.')
    })
    return
  }
  const a=choose(add,'The first post')
  if(f.training){
    a('restart','Begin the route again','Reset all deliveries and the first lesson for this run.',()=>{
      f.training=false;c.log('You return the borrowed saddle and start a clean sheet.')
    })
    return
  }
  for(const j of districts(f))a('start'+j,'Start with '+f.nameFoal+' at '+sites[j],'Bring each visitor to her host. A ride can take more than one passenger.',()=>{
    Object.assign(f,{training:true,escort:[],school:[],rides:0,lastStop:-1,roost:j,firstHand:-1,firstAid:false})
    arrival(c,j)
  },'',1)
}
export function postScene(c){
  const f=c.f
  return paragraphs([
    dot([sites[f.roost],f.rides+' rides',f.school.length+'/6 delivered','Load '+load(f)+'/'+cap(f)]),
    'Aboard · '+list(f.escort.map(i=>cargo(f,i))),manifest(f),
    f.firstHand<0?'First delivery sets the lesson. If two arrive together the first aboard teaches first.'+(f.kin?' Her original trade stays.':' Ivet takes that trade for life.'):
    'Teacher · '+mothers[f.firstHand]+' · '+lesson(f.firstHand)+(f.firstAid?' Used.':'')
  ])
}
function fly(c,j,arrival,free=false){
  const f=c.f
  if(free)f.firstAid=true
  else f.rides++
  f.lastStop=f.roost;f.roost=j
  arrival(c,j)
  for(const i of f.escort)if(endAt(f,i)===j)score(c,i)
  f.escort=f.escort.filter(i=>endAt(f,i)!==j)
  close(c)
}
export function postActions(c,add,arrival){
  const f=c.f,a=choose(add,'Passengers'),b=choose(add,'Carry the post'),j=f.roost
  for(const i of ring){
    if(f.school.includes(i))continue
    const aboard=f.escort.includes(i),home=f.slate[i]===j,here=endAt(f,i)===j
    const fetch=!home&&!aboard&&method[f.firstHand]===0&&!f.firstAid
    if(!home&&!fetch&&!aboard)continue
    const prime=f.firstHand<0?' First lesson · '+lesson(i):''
    if(aboard){
      if(home)a('off'+i,'Set down '+mothers[i],'Wait here for another ride.',()=>{
        f.escort=f.escort.filter(x=>x!==i);c.log(mothers[i]+' hands back her ticket.')
      })
    }else a('on'+i,(fetch?'Fetch ':here?'Walk with ':'Board ')+mothers[i]+' · '+weights[i],
      lessons[i][0]+' to '+sites[endAt(f,i)]+'.'+(fetch?' Spend the one distant pickup.':'')+prime,()=>{
        if(fetch)f.firstAid=true
        if(here){score(c,i);close(c)}
        else{f.escort.push(i);c.log(mothers[i]+' takes the next place. Load '+load(f)+'/'+cap(f)+'.')}
      },!here&&load(f)+weights[i]>cap(f)?'Over capacity.':'')
  }
  for(const k of districts(f))if(k!==j){
    const free=!f.escort.length&&k===f.lastStop&&method[f.firstHand]===2&&!f.firstAid
    const off=f.escort.filter(i=>endAt(f,i)===k)
    b('fly'+k,(free?'Free return to ':'Fly to ')+sites[k],'Deliver · '+list(off.map(i=>mothers[i]))+'.'+(off.length&&f.firstHand<0?' Ivet learns to be a '+lessons[off[0]][2]+'.':''),()=>fly(c,k,arrival,free),'',1)
  }
}
