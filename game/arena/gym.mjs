import {weather} from '../weather/climate.mjs'
import {page,pages,link,back} from './club.mjs'
export const academy=()=>({
  fit:[0,0,0,0],form:-1,course:null,crafting:'',firstMat:'',stage:0,trained:0,
  transfers:{},coach:'',deputy:'',roadside:false,stands:{},aboard:'',itinerary:'',
  crowdTotal:0,routeWins:0,gateChoice:'family',groundPlan:'plain',schools:0,contracts:[],sponsors:0
})
export const disciplines=['Stride','Grip','Aim','Lungs']
const bonuses=['speed','might','focus','vigor']
const stance=['Reaches farther. Run three posts at rank 2.','Checks hit harder. Master the wrap at rank 2.','More accurate long shots. Set your feet for a shot at rank 2.','Higher breath cap. Better half-time recovery.']
const lines=[
  'The first post is smooth from hundreds of hands. The last one is still rough. The starters have been betting on who’ll wear it down first.',
  'A ball soaked in the wash trough weighs as much as a baby. The kit woman has brought a real baby along for comparison.',
  'A cupboard full of old frying pans. When you hit one, the cook calls out what she last made in it.',
  'Four gatekeepers with a length of rope. The first one jogs. The second has his coat off. The fourth is one of those people who can talk cheerfully all the way up a hill.'
]
export function bonus(c){
  const f=c.f
  if(!f.fit||f.form<0)return
  return {[bonuses[f.form]]:f.fit[f.form]*(f.form===3?2:1)}
}
// Gains, breath cost and a route through the exercise circuit. Stations
// alternate turf, bench and rail. Crossing to a new station improves a rep.
const exercises={
  dash:['Start off the boards',[4,0,0,1],3,'turf'],
  stairs:['Carry sacks uphill',[1,2,0,3],4,'rail'],
  rope:['Climb the wet rope',[0,4,0,1],3,'rail'],
  pace:['Catch on the turn',[2,1,3,0],3,'turf'],
  pans:['Ring three pans',[0,1,4,0],2,'bench'],
  wrestle:['Stand the tackle',[1,3,1,0],3,'bench'],
  mile:['Run the outside line',[1,0,0,4],3,'turf'],
  breathe:['Walk the rail',[0,0,1,1],-4,'rail']
}
function parameters(c,i){
  const f=c.f,t=weather(c,'steppe'),n=f.fit[i]
  return {i,n,goal:10+n*2,other:(i+1)%4,second:3+n,sky:t.kind,
    energy:11+Math.min(2,Math.floor(c.trait('vigor')/3))+Number(c.rank('wild')>=3),
    scores:[0,0,0,0],left:6,room:'',last:'',count:0,help:c.rank('heart')>=2||c.trait('speech')>0,
    sure:c.rank('lore')>=3||c.trait('focus')>0,rain:t.wet&&c.trait('rain')<1,cold:t.frost&&c.trait('warmth')===0,
    sweat:t.heat&&c.trait('fire')===0}
}
function exercise(t,k){
  const [,raw,cost,place]=exercises[k],gains=raw.slice()
  const diff=t.last===k,turn=!!t.room&&place!==t.room
  let effort=cost+Number(diff)
  if(k!=='breathe'){
    effort+=Number((place==='turf'&&t.rain)||(place==='rail'&&t.cold)||t.sweat)
    if(t.sure&&turn&&t.count===0)effort--
    const j=gains.indexOf(Math.max(...gains))
    if(turn)gains[j]++
    if(diff)gains[j]=Math.max(0,gains[j]-2)
  }
  return {effort,gains,place,turn}
}
const requirements=t=>disciplines[t.i]+' '+t.scores[t.i]+'/'+t.goal+' and '+disciplines[t.other]+' '+t.scores[t.other]+'/'+t.second
function finish(c,t){
  const f=c.f
  f.course=null;f.screen='gym'
  const hit=t.scores[t.i]>=t.goal&&t.scores[t.other]>=t.second
  if(!hit){c.log('One of the gatekeepers draws a line in the chalk. Close the circuit and try a different order. '+requirements(t)+'.');return}
  f.trained++;f.fit[t.i]++
  c.log('Six marks on the post. '+disciplines[t.i]+' reaches '+f.fit[t.i]+'. You can carry one form into the wider world.')
  c.xp(['wild','blade','lore','heart'][t.i],2)
  if(f.trained===4)c.mark('fitness','Made four qualifying circuits')
  if(f.trained===12){c.mark('allround','Mastered every circuit at the Wheel');c.give('arenaBelt')}
}
export const designs={
  arenaKicks:['Two-piece spikes','feet',{speed:2,wild:1},['leather','cloth','hide'],['metal','iron','ore'],2,'Metal studs in a cloth sole. Tour boots for chasing loose balls.'],
  arenaGrip:['Catching gloves','hand',{might:2,guard:1},['fiber','cloth','leather'],['oil','wax','resin'],2,'Close stitches under each knuckle.'],
  arenaLens:['Sight line','head',{focus:2,sight:1},['glass','crystal','gem'],['wood','bark','bone'],3,'A circle of polished glass with a single hair across it.'],
  arenaSweater:['Oiled jersey','body',{warmth:2,rain:2,vigor:2},['wool','cloth','felt'],['wax','oil','resin'],2,'The heavy smell stays in the cloth through the longest storm.'],
  arenaCap:['Captain’s cap','head',{speech:2,heart:1},['silk','cloth','felt'],['dye','ink','pigment'],1,'A cap to speak from on a crowded touchline.'],
  arenaBag:['Ice bag','back',{guard:1,haul:2,vigor:3},['canvas','cloth','leather'],['salt','mineral','herb'],2,'Ice wrapped in a rectangle of tarred canvas. Carries the weight low.'],
  arenaSlate:['Sighted slate','tool',{lore:1,focus:1,craft:1},['stone','slate','ore'],['chalk','ink','charcoal'],2,'A folding slate. Eight notches for the eight posts.']
}
export const kit=Object.fromEntries(Object.entries(designs).map(([id,[name,slot,traits,,,n,desc]])=>[id,{name,slot,traits,desc,value:4+n*3,tags:'sport gear'}]))
kit.arenaBelt={name:'Twelve-notch belt',slot:'charm',traits:{might:2,speed:1,vigor:4},tags:'sport leather',value:30,desc:'A bright brass buckle made from the oldest start whistle.'}
const traitText=traits=>Object.entries(traits).map(([k,n])=>'+'+n+' '+k).join(', ')
function options(c,tags){
  return [...new Set([...tags.filter(id=>c.items[id]&&c.has(id)),...tags.flatMap(tag=>c.tagged(tag))])].filter(id=>!c.wears(id))
}
function charge(c,d){return Math.max(0,d[5]-Number(c.rank('craft')>=2)-Number(c.rank('craft')>=5))}
export function gymScene(c){
  const f=c.f,t=f.course
  switch(f.screen){
    case 'gym':return 'Six exercises per circuit. Meet both targets to earn one grade, up to 3 in each. Rest and change stations to stretch your breath. Road matches use all four grades for a player or the first runner of a coach.\n\n'+
      disciplines.map((name,i)=>name+' '+f.fit[i]+'/3 · '+stance[i]).join('\n')+'\n\nActive form · '+(f.form>=0?traitText(bonus(c)):'none')+'. Carrying a form adds its trait outside matches too.'
    case 'course':
      return lines[t.i]+'\n\n'+requirements(t)+' · '+t.left+' reps · '+t.energy+' breath · '+(t.room||'start')+'\n'+
        t.sky+' · station change +1 to strongest gain. Repeat an exercise and lose 2 from it. Prices include gear and weather.'+
        (t.sure&&!t.count?' First station change saves 1 breath.':'')
    case 'forms':return 'Choose one active form. You can change or release it here at any time. All four grades count on tour regardless.'
    case 'equipment':return f.marks+' club marks · craft '+c.rank('craft')+'. Choose two unequipped materials. Craft 2 and 5 each save a mark. Equip the result in Character. Tour effects read your outfit at kick-off.'
    case 'material':{
      const d=designs[f.crafting]
      return d[0]+' · '+traitText(d[2])+'\n'+(f.stage?'First · '+c.item(f.firstMat).name+'\n':'')+'Choose '+(f.stage?'second':'first')+' material · '+d[3+f.stage].join(' or ')+'. Both consumed on completion.'
    }
  }
}
export function gymActions(c,add){
  const f=c.f
  const open=(...a)=>link(c,add,...a)
  switch(f.screen){
    case 'gym':
      if(f.course)open('course','Resume your circuit')
      else disciplines.forEach((name,i)=>{
        const t=parameters(c,i)
        add('gym'+i,'Train '+name,{hours:2,group:'Circuit',hint:requirements(t)+' · '+t.energy+' breath · '+t.sky+'.',disabled:f.fit[i]>=3?'Mastered':''},()=>{
          f.course=t;f.screen='course';c.log('Maud chalks the targets on the floor. The order is up to you.')
        })
      })
      open('forms','Carry a form')
      open('equipment','Make equipment')
      open('tour','Travelling fixtures')
      break
    case 'course':{
      const t=f.course
      for(const [k,[label]] of Object.entries(exercises)){
        const {effort,gains,place,turn}=exercise(t,k)
        const hint=gains.map((v,i)=>v?'+'+v+' '+disciplines[i]:'').filter(Boolean).join(', ')+' · '+(effort<0?'recover '+(-effort):'spend '+effort)+' breath.'
        add('rep'+k,label+' · '+place,{hours:0,group:'Circuit',hint,disabled:t.energy<effort?'Out of breath':''},()=>{
          t.scores=t.scores.map((v,i)=>v+gains[i]);t.energy-=effort;t.left--;t.last=k;t.room=place
          if(turn&&k!=='breathe')t.count++
          c.log(label+'. '+hint)
          if(!t.left)finish(c,t)
        })
      }
      if(t.help)add('spot','Ask for a spotter',{hours:0,hint:'Heart 2 or speech · recover 3 breath once without using a rep.'},()=>{
        t.help=false;t.energy+=3;c.log('A runner steps in behind you and takes the load long enough for three clear breaths.')
      })
      open('pause','Pause circuit','gym')
      open('stop','Abandon circuit','gym','','Navigation',()=>{f.course=null})
      return true
    }
    case 'forms':
      disciplines.forEach((name,i)=>{
        if(f.fit[i])open('form'+i,name+' · +'+f.fit[i]*(i===3?2:1)+' '+bonuses[i],'gym','','Form',()=>{f.form=i})
      })
      open('loose','Release form','gym','','Form',()=>{f.form=-1})
      break
    case 'equipment':
      for(const [id,d] of Object.entries(designs)){
        open('make'+id,d[0]+' · '+d[1],'material',traitText(d[2])+' · '+charge(c,d)+' marks. '+d[3].join('/')+' plus '+d[4].join('/')+'.','Workshop',()=>{f.crafting=id;f.stage=0})
      }
      open('gym','Training ground')
      break
    case 'material':{
      const d=designs[f.crafting],xs=options(c,d[3+f.stage]),price=charge(c,d)
      for(const id of pages(xs,f)){
        if(!f.stage)open('choose'+id,c.item(id).name,'material','Choose first material.','Materials',()=>{f.firstMat=id;f.stage=1})
        else add('cut'+id,'Finish with '+c.item(id).name,{cost:f.firstMat===id?{[id]:2}:{[f.firstMat]:1,[id]:1},hours:2,group:'Materials',
          hint:price+' club marks.',disabled:f.marks<price?'Need more club marks':c.wears(f.firstMat)?'Remove the first material from your outfit':''},()=>{
          f.marks-=price;c.give(f.crafting);c.xp('craft',2)
          c.log('The apprentice stencils your number on the inside. '+d[0]+' is ready to wear.')
          f.screen='equipment'
        })
      }
      page(add,c,xs)
      if(!xs.length)add('missing','No suitable materials',{hours:0,disabled:'Bring unequipped '+d[3+f.stage].join(' or ')+'.'},()=>{})
      open('equipment','Choose a different project')
      break
    }
    default:return false
  }
  back(c,add)
  return true
}
