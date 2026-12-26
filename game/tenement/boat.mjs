// Exactly five squares across. Air boats run on printed tides, not elapsed
// hours. X is home. A snapshot per stroke permits undos after a real reload.
import {home,name,landing,shape,pair,choose} from './house.mjs'
import {works} from '../wright/local.mjs'
export const skies=[
 ['The slates','..>A./.^.#./X..>B/.#..*/.C.<.',
  'A chair sails past the window. A woman is clinging to the bottom of it. Every window in the upper town looks into the same square of sky. And today the sky is full of seawater.',
  'A string of house keys','Each is cut to fit a different room in one building that went down eleven years ago in Weighwater.'],
 ['The bell garden','C~.<*/.#^#./Xv.~A/.#.#./.>.B~',
  'Only the crosses on the belfries show. Whenever the swell goes out a hundred bells sound at the same moment.',
  'A little clapper','It is still warm. Under a thick deposit of salt the name of an old street is legible.'],
 ['The upper docks','~>B#A/v#.~./X~#^~/~.^#./*#~C<',
  'Through the water you can see hundreds of people going about their business upside down. A ship slips into harbour. It is the Lesser Swan, on her way across the Strait.',
  'A ship’s lantern','For one night it burns with the oil in a lamp hanging far away.'],
 ['The inverted sea','A#~>*/~.<#B/X#~~./.v#^#/~C.~.',
  'Below the boats, above the birds, a whole dark country of ropes and rigging. At slack water you can hear people calling through the planks.',
  'The first house bell','The nickname of every child who ever slept in that house is scratched in very small letters round the rim.']
]
export const boatInit=()=>({charted:false,sky:0,crew:[],craft:[],trophies:[],haul:[],rigged:false,trip:-1,atSea:false})
const flat=n=>skies[n][1].replaceAll('/','')
const berth=10
const marks='ABC'
const letter=(n,i)=>3*n+i
const letters=n=>[0,1,2].map(i=>letter(n,i))
const count=(f,n)=>letters(n).filter(k=>f.haul.includes(k)).length
const steps=[['North',-5,'↑'],['East',1,'→'],['South',5,'↓'],['West',-1,'←']]
const tile=(j,v)=>j<0||j>=25||Math.abs(j%5-v%5)>1
const coords=j=>'ABCDE'[j%5]+(1+Math.floor(j/5))
const course=f=>f.craft.at(-1)
const stepDir=(ch,ebb)=>{
  const n='^>v<'.indexOf(ch)
  return n<0?-1:(n+(ebb?2:0))%4
}
function seaRow(f,v,labels){
  const a=course(f),n=f.sky
  const d=stepDir(v,a?.ebb)
  const k=marks.indexOf(v)
  if(d!==-1)return steps[d][2]
  if(v==='*'&&(f.trophies.includes(n)||a?.star))return '·'
  if(k!==-1&&(f.haul.includes(letter(n,k))||a?.cargo.includes(letter(n,k))))return '·'
  return v==='.'?'·':v
}
const roster=f=>f.crew.map(name).join(' and ')
function print(f,guests){
  const n=f.sky,map=flat(n),a=course(f),visible=letters(n).filter(k=>!f.haul.includes(k)&&!a?.cargo.includes(k))
  const rows=['     A  B  C  D  E']
  for(let i=0;i<5;i++)rows.push((i+1)+'    '+[0,1,2,3,4].map(j=>a?.pos===i*5+j?'●':seaRow(f,map[i*5+j])).join('  '))
  return rows.join('\n')+'\n'+visible.map(k=>marks[k%3]+' · '+guests[k][0]+' ('+coords(map.indexOf(marks[k%3]))+')').join('  /  ')
}
function launch(c,who){
  const f=c.f
  const gifts=who.filter(i=>shape(c,i).gain>0).length
  const ready=f.friends[pair(...who)]?1:0
  const muscle=who.includes(1)||works(c,'lift',home)>0||c.trait('haul')>=3
  const sails=c.trait('sail')>=2||c.state.bag.portCompass||c.job==='ford'
  return {
    pos:berth,cargo:[],star:false,
    strokes:12+gifts+ready+(who.includes(2)?3:0)+(sails?1:0)+(f.rigged?2:0),
    seats:muscle?3:2,hull:who.includes(3)?4:2,ebb:false,block:false,
    brakes:who.includes(5)?2:0,step:who.includes(4)?2:0,oil:who.includes(0)?1:0
  }
}
const stats=a=>a.strokes+' strokes · '+a.hull+' dry boards · '+a.cargo.length+'/'+a.seats+' aboard'+(a.brakes?' · '+a.brakes+' free brakes':'')+(a.step?' · '+a.step+' long pulls':'')+(a.oil?' · 1 tide turn':'')
export function rescueView(c,guests){
  const f=c.f,n=f.sky,a=course(f)
  return skies[n][0]+' · '+count(f,n)+'/3 ashore. '+(a?roster(f)+' · '+coords(a.pos)+' · '+(a.ebb?'ebb':'flood')+'.\n'+stats(a)+'.\nAboard · '+(a.cargo.map(i=>guests[i][0]).join(', ')||'nobody')+(a.star?' and '+skies[n][3]:'')+'.':skies[n][2])+
    '\n\n'+print(f,guests)+'\nX home · ● boat · # wall · ~ costs one board · ★ or * keepsake. Arrows reverse after each pull.'
}
export function attempt(f,d,brake=false,long=false){
  const last=course(f),map=flat(f.sky)
  const a={...last,cargo:[...last.cargo]}
  const go=(dir)=>{
    const j=a.pos+steps[dir][1]
    if(tile(j,a.pos)||map[j]==='#')return false
    a.pos=j
    if(map[j]==='~')a.hull--
    if(map[j]==='*'&&!f.trophies.includes(f.sky))a.star=true
    const k=marks.indexOf(map[j]),target=letter(f.sky,k)
    if(k>=0&&!f.haul.includes(target)&&!a.cargo.includes(target)&&a.cargo.length<a.seats)a.cargo.push(target)
    return true
  }
  if(!go(d))return
  if(long){
    if(!go(d))return
    a.step--
  }
  const drift=stepDir(map[a.pos],a.ebb)
  if(brake&&drift<0)return
  if(brake){if(a.brakes)a.brakes--;else a.strokes--}
  else if(drift>=0&&!go(drift))a.hull--
  a.strokes--;a.ebb=!a.ebb
  return a
}
const bill=(a,b)=>coords(b.pos)+' · '+(a.strokes-b.strokes)+' stroke'+(a.strokes-b.strokes>1?'s':'')+(a.hull>b.hull?' · lose '+(a.hull-b.hull)+' board':'')+(b.cargo.length>a.cargo.length?' · pick up '+(b.cargo.length-a.cargo.length):'')+(b.star&&!a.star?' · keepsake':'')
const afloat=(f,v)=>{f.craft.push(v)}
const empty=f=>{f.crew=[];f.craft=[]}
export const chapters=c=>c.done('port:beacon')?4:3
export function boats(c,add,guests){
  const f=c.f,n=f.sky,a=course(f)
  if(!a){
    for(let j=0;j<chapters(c);j++)if(n!==j)choose(c,add,'sky'+j,skies[j][0]+' · '+count(f,j)+'/3','boat','Change waters.',()=>{f.sky=j},'Flooded windows')
    if(count(f,n)<3||!f.trophies.includes(n)){
      for(const s of [0,2,4]){
        const who=f.order.slice(s,s+2),v=launch(c,who)
        add('launch'+s,landing(s)+' · '+who.map(name).join(' and '),{group:'Take the boat',hours:0,hint:stats(v),disabled:who.some(i=>!f.rest[i])?'Both doors must be open.':''},()=>{
          f.crew=who;afloat(f,v);c.log('The table goes out through the window upside down. '+roster(f)+' sit in the grooves worn by seven years of feet.')
        })
      }
      if(!f.rigged)add('rig','Rig a spritsail',{hours:2,cost:{cloth:1,rope:1},hint:'Start every voyage with two extra strokes.'},()=>{
        f.rigged=true;c.log('There is wind enough to fly in, if only the water will let you go.')
      })
    }
    if(f.trophies.includes(n))add('see','Inspect '+skies[n][3].toLowerCase(),{hours:0},()=>c.log(skies[n][4]))
  }else{
    const action=(k,v,label,group)=>{
      if(!v)return
      const log=bill(a,v)
      add(k,label+' · '+coords(v.pos),{hours:0,group,hint:log,disabled:v.strokes<0?'Out of strokes.':v.hull<0?'No more dry boards.':''},()=>{
        afloat(f,v);c.log(log+'.')
      })
    }
    steps.forEach(([label],d)=>{
      action('row'+d,attempt(f,d),label,'One pull')
      action('brake'+d,attempt(f,d,true),label+' and brake','Hold against the current')
      if(a.step)action('long'+d,attempt(f,d,false,true),'Double '+label.toLowerCase(),'Rook’s long pull')
    })
    if(a.oil)add('turn','Turn the tide',{hours:0,hint:'Eska reads the next verse. Reverse all arrows once without moving.'},()=>{
      afloat(f,{...a,ebb:!a.ebb,oil:0});c.log('As far as the eye can see, the crests bend the other way.')
    })
    if(a.pos===berth&&(a.star||a.cargo.length)){
      add('land','Draw the boat inside',{hours:2,hint:'Bring home everyone and everything aboard. Give the new arrivals a place at supper.'},()=>{
        if(a.star){
          f.trophies.push(n);c.log(skies[n][3]+'. '+skies[n][4]);c.give('coin',4)
          if([0,1,2].every(i=>f.trophies.includes(i))){
            if(c.mark('relics','Recovered three pieces of a drowned street'))c.give('tenementHelm')
          }
        }
        for(const i of a.cargo){f.haul.push(i);c.log(guests[i][0]+'. '+guests[i][3])}
        if(a.cargo.length===3)c.mark('three','Brought a whole roof through one window')
        c.xp('wild',2)
        empty(f);f.page='air'
        if(count(f,n)===3&&n+1<chapters(c))f.sky++
      })
    }
    if(f.craft.length>1)add('unrow','Undo last pull',{hours:0},()=>{f.craft.pop();c.log('Back at '+coords(course(f).pos)+'.')})
    add('abort','Haul back on the painter',{hours:0,hint:'Reset this trip. Everyone returns to the start. Earlier rescues stand.'},()=>{
      empty(f);c.log('The flood runs backwards as you take in the last few yards of rope.')
    })
  }
  choose(c,add,'pilot','Read the pilot’s notes','pilot')
  choose(c,add,'air','Back to the upper windows','air','Keep your place on the water.')
}
export const pilotText='Launch with two people on one landing. Both must be open. Base 12 strokes. Add one per full place on that landing and one if they’re friends. A river guide, a Strait compass or Sail 2 adds one. A spritsail adds two.\n\nEska can reverse the current once. Dar adds a seat (a lift from the Open Bench or haul 3 does the same). Una adds three strokes. Tess gives two extra boards. Rook can make two double pulls. Len can brake free twice.\n\nPull one square for a stroke. Only the arrow you land on carries you one more square. Braking there costs one more stroke. The arrows reverse after each pull. A long pull crosses two squares and feels only the last current. A crash against a wall on a current costs one board, as does each entry into rough water. Zero boards is safe.\n\nYou take people aboard until full. Starred keepsakes take no space. Return to A3 and draw inside. Make as many trips as you like. Undo or reset a trip for free. Your crew stays with you even if you leave and rearrange the flats.'

