// The Long Mare is a four-square train. The houses are physical carriages.
// Never remove a car when its passengers get off. An empty can still be a
// useful spacer, particularly after turning the train end for end.
import {offset,dirs,terrain,income,tile,taps} from './burn.mjs'
const lodgers={
  glass:{
    name:'Schoolroom',
    tale:'A class of thirty adults squeezed into very small chairs. Nobody told them they could get up. Peel taught himself to write from their copybooks.',
    calls:{
      i:[0,2,'Seal the school for winter','The class steps into the great blocks at Ice House and holds the door for Peel. He puts one hand on the latch. “No. I don’t want to skip any of it.” A lesson appears on the outside of the ice in the teacher’s firm blue hand.'],
      b:[5,8,'Open a night school','Half the class collects the day’s bread while the other half clears the ovens. Mal draws the letter A on the stones with an iron poker. For the first time, thirty people see what it means to come to the end of a school day.']
    }
  },
  elm:{
    name:'Carpenter’s shop',
    tale:'An extraordinarily large plane, twelve feet long, with a bench for each man on the crew. Beside it a stack of boards from which someone is knocking.',
    calls:{
      o:[3,5,'Put down the boards as cuttings','The carpenters follow Jella, carrying planks on their shoulders. At planting depth the sleepers inside all give a shout. Jella takes the great plane for a bench, and a room grows up around her.'],
      i:[6,8,'Steam the boards into boats','Peel has the doors of the ice house open. The new boats fit exactly, one to a row. In the first boat a woman in a white nightgown sits up, picks up the oars and rows away into a wall of summer.']
    }
  },
  sheets:{
    name:'Laundry',
    tale:'Sim’s first wash. Her sister has pinned every sheet out in order, from coarse to fine. Each time the sun goes down a new baby turns up among the warmest ones.',
    calls:{
      r:[6,8,'Make a landing field','The laundry women run a line from bed to bed and stitch across it with a needle on a long pole. The next person to fall on the field is a little girl. She goes up again twice for the fun of it.'],
      o:[0,2,'Hang a nursery in the trees','Jella asks if the children can stay. She hopes the rooms will learn what a family sounds like again. Below the first low branch a carpenter once asleep in a board makes little sounds of delight.']
    }
  }
}
const carName=k=>k==='head'?'Mare':lodgers[k].name
export const roadItems={
  furnacesDesk:{name:'Folding school desk',desc:'A perfect height for writing orders in the field.',tags:'wood tool',slot:'back',traits:{focus:2,lore:1},value:20},
  furnacesPlane:{name:'Keel plane',desc:'You can hear a dead carpenter in the grain.',tags:'tool wood metal',slot:'tool',traits:{craft:2,might:1},value:20},
  furnacesSling:{name:'Red Berth sling',desc:'A shoulder strap wide enough for a bed. Good for stretcher work at the Road Ward.',tags:'cloth tool',slot:'back',traits:{haul:3,guard:2},value:20},
  furnacesRein:{name:'Reins of the Long Mare',desc:'A line of white sheets runs out over the horizon. The ground puts forth a hoof.',tags:'mount',slot:'mount',traits:{speed:2,haul:4,warmth:2},value:36}
}
export const wake=()=>({cars:['head','glass','elm','sheets'],track:['D4','C4','B4','A4'],heat:4,off:{},best:0,moves:0,read:'',last:'',rivets:0})
const atEnd=m=>Object.keys(m.off).length===3
function call(m,k){
  const p=m.track[m.cars.indexOf(k)]
  const dest=Object.entries(lodgers[k].calls).find(([t])=>taps[t][1]===p)
  if(!dest)return
  const [t,[min,max,label,text]]=dest
  return {t,min,max,label,text,ready:m.heat>=min&&m.heat<=max}
}
export function duties(f){
  if(!f.street)return ''
  const m=f.street
  return atEnd(m)?'The Long Mare runs light. Carry hot freight over the Burn.':
    'Long Mare · '+m.track[0]+' · heat '+m.heat+'/8 · '+Object.keys(m.off).length+'/3 housed. Use the street board.'
}
export function board(f){
  const m=f.street
  const line=m.cars.map((k,i)=>carName(k)+' '+m.track[i]+(m.off[k]?' (empty)':'')).join(' — ')
  const needs=Object.entries(lodgers).map(([k,o])=>m.off[k]?o.name+' at '+taps[m.off[k]][0]:
    o.name+' → '+Object.entries(o.calls).map(([t,[a,b]])=>taps[t][1]+' at '+a+'–'+b).join(' or ')).join('\n')
  return line+'\nHeat '+m.heat+'/8 · '+m.moves+' moves'+(m.last?' · '+m.last:'')+'\n'+needs+
    '\n\nBring each carriage itself to one of its addresses. Turn her head one square at a time. The others follow. Each step adds the landing heat less 2. You can also sound a bath horn to move her in the direction you face. Two horns together swap the carriages behind her head.'
}
export function advance(f,d){
  const m=f.street,p=offset(m.track[0],d)
  if(!p||tile(f,p)==='#')return {why:'No footing. '+(p||'Edge')+'.'}
  if(m.track.slice(0,-1).includes(p))return {why:'She would step on her own back.'}
  const heat=m.heat+income(f,p)-2-Number(!!m.rivets)
  if(heat<0||heat>8)return {why:'Would reach '+heat+' heat. Trim it first.'}
  return {p,heat,why:''}
}
function move(f,d){
  const m=f.street,{p,heat,why}=advance(f,d)
  if(why){m.last=why;return 'The Mare balks. '+why}
  m.track.unshift(p);m.track.pop()
  m.heat=heat;m.moves++
  m.last='Stepped '+dirs[d]+' to '+p
  return 'The street moves '+dirs[d]+'. '+m.cars.map((k,i)=>carName(k)+' '+m.track[i]).join(', ')+'. Heat '+heat+'.'
}
function swap(m){[m.cars[1],m.cars[3]]=[m.cars[3],m.cars[1]]}
export function honk(c,plans){
  const f=c.f
  if(!f.street)return
  const horns=plans.filter(a=>a.ch==='S'&&!a.burst)
  if(horns.length===2){
    swap(f.street);c.log('A sound of rails crossing. The first and last carriages have traded places.')
  }else if(horns.length)c.log(move(f,horns[0].d))
}
export function street(c,add,v){
  const f=c.f,m=f.street,group='The Long Mare'
  for(let d=0;d<4;d++){
    const {p,heat,why}=advance(f,d)
    add('lead'+d,'Lead '+dirs[d]+(p?' to '+p:''),{group,disabled:why,hint:why||terrain(f,p)+' · heat → '+heat},()=>c.log(move(f,d)))
  }
  add('reverse','Move the head to the other end',{hours:0,group,hint:'Reverse the four squares. Keep carriages in their current order behind the head.'},()=>{
    m.track.reverse();m.last='Turned end for end';c.log('The tail opens a great yellow eye. What was the head goes to sleep.')
  })
  if(!atEnd(m)){
    add('shunt','Exchange the first and last cars',{hours:c.state.bag.steelJack?0:2,group,hint:'Keep all four squares. A Road Ward lifting jack makes this instant.'},()=>{
      swap(m);c.log('On the sound of Sim’s whistle the street crouches and shakes itself, like a dog getting out of a bath.')
    })
    add('rollcars','Send the first car to the back',{group,hours:1,hint:'Move the other two one place closer to the head.'},()=>{
      m.cars.push(m.cars.splice(1,1)[0]);c.log('A line of hands catches the shop fronts as they go by.')
    })
  }
  const boiler='Street boiler'
  for(const n of [1,-1])if(m.heat+n>=0&&m.heat+n<=8){
    const near=m.track.includes(v.pos)
    add(n>0?'heat':'cool',n>0?'Add 1 heat':'Shed 1 heat',{group:boiler,hours:near?0:2,hint:'Instant when your piloted bath stands on any part of the street.'},()=>{
      m.heat+=n;c.log('The Mare shakes out her mane of drying sheets. Heat '+m.heat+'.')
    })
  }
  add('coil','Call her back to Bread Street',{hours:3,group:boiler,hint:'Return to starting squares and heat 4. Keep car order and all new homes.'},()=>{
    m.track=wake().track;m.heat=4;m.last='Back at D4';c.log('Mal stands at his door with a loaf as long as he is tall. The Mare comes home at a good trot.')
  })
  for(const [k,o] of Object.entries(lodgers)){
    if(m.off[k])continue
    const request=call(m,k),group='Passengers'
    if(!m.read.includes(k))add('meet'+k,'Walk through the '+o.name,{hours:0,group},()=>{
      m.read+=k;c.log(o.tale)
    })
    if(!request)continue
    const {t,min,max,label,text,ready}=request
    add('let'+k,label,{group,disabled:ready?'':'Set heat to '+min+'–'+max+'.',hint:'Permanent home at '+taps[t][0]+'. Keep the empty carriage. '+(t==='b'?'A night school feeds both baths.':t==='i'?'An ice crew cools the Mare.':t==='r'?'A landing field catches burst water.':'A living orchard holds rain.')},()=>{
      m.off[k]=t
      c.log(text);c.give(({glass:'furnacesDesk',elm:'furnacesPlane',sheets:'furnacesSling'})[k]);c.xp('heart',2)
      c.mark('house'+k,'Gave the '+o.name+' a home at '+taps[t][0])
      if(atEnd(m)){
        c.mark('mare','Found a home for every door on the Long Mare')
        c.give('furnacesRein')
        c.log('The street lies down at last. Sim and Abba go up to the roof with a clean towel each and take their first swim together in seven years. There is room for freight now. Lead the head onto a flue to load hot stone.')
      }
    })
  }
  if(Object.values(m.off).includes('i')&&m.heat>0)add('ice','Break a slab of ice over the nose',{group:boiler,hours:0,hint:'Cool the Mare to zero.'},()=>{
    m.heat=0;c.log('A soft explosion of snow. Heat 0.')
  })
  if(Object.values(m.off).includes('b')&&f.crew.some(w=>w.p<4&&!w.broken))add('school','Send both baths to night school',{group:boiler,hours:1,hint:'Raise any working bath below 4 pressure to 4.'},()=>{
    for(const w of f.crew)if(!w.broken)w.p=Math.max(w.p,4)
    c.log('Mal sends out a shovel of glowing coals from under each oven.')
  })
  if(Object.values(m.off).includes('o')&&v.w<3)add('squeeze','Wrinkle the leaves over the tank',{group:boiler,hours:1,hint:'Refill this bath to 3 water.'},()=>{
    v.w=3;c.log('The small rain travels up the line and runs off your elbow into the tank.')
  })
  if(!atEnd(m))return
  const t=tile(f,m.track[0]),cargo='Fire freight'
  if(!m.rivets)add('load','Lift a hot stone',{group:cargo,disabled:t==='+'?'':'Put the head on a flue.',hint:'Deliver to A4 or any pool while the stone is hot. Start with 8 heat. Lose 1 extra per step.'},()=>{
    m.rivets=1;m.heat=8;c.log('The head takes hold of the stone. It flares like a second sunrise.')
  })
  else {
    const ok=t==='a'||t==='~'
    add('ship','Plunge the stone',{group:cargo,disabled:!ok?'Reach a pool or A4.':m.heat<1?'Stone cold. Reheat it.':'',hint:'Earn 1 iron and 1 salt. At 5+ heat, gain an extra iron.'},()=>{
      c.give('iron',m.heat>=5?2:1);c.give('salt');m.rivets=0;m.heat=3;c.log('The bathers all cheer as a wave of scalding brine goes up. The iron is lying bright on the bank.')
    })
  }
}
