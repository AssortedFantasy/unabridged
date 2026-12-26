// Cart cases run on the existing seven paces of a steel fight. The litter and
// its patients belong to the bout, so a withdrawal never edits the roster.
// b.rescue is the only extension to a regular encounter. See stretcher.mjs.
import {circuits,circuitsMenu} from './circuits.mjs'
export const routes={
  pin:{
    title:'The other half of the badge',at:'green',id:'cur',people:[['Adle',3,9]],risk:'dust',
    call:'Adle, our youngest porter, has gone down in the grass. She put her half of a ward badge round a mastiff’s neck. It will not let anyone else near her.',
    result:'Adle opens her fist. A claw, caught in a loop of badge wire. “Couldn’t walk, the poor old thing. Did he get up all right?” She gets up first, to look for him.',
    mate:'Adle',skill:'Crook',desc:'Throw a hooked line six paces and reel in four.',
    story:'Adle was the last of seven to fall off a yellow cart. All seven were travelling to a house where anyone too hurt to work might live and still eat. There was a road under the cart until somebody took the road away.'
  },
  float:{
    title:'Two in a coracle',at:'quay',id:'heron',people:[['Ivo',2,8],['Ada',5,9]],risk:'tide',
    call:'A basket boat has split down the middle on a coal boat’s wash. One half is turning round the landing stage, the other going out to sea. A fisherman in a blue shirt is counting very slowly up to ten.',
    result:'The man in the blue shirt gets to nine. Two more blue shirts appear above the bank. He puts both arms round his sisters, hard enough for one of them to bring up a small fish.',
    mate:'Ivo and Ada',skill:'Yoke',desc:'Strap two patients together and haul them with one retreat.',
    story:'The sisters built the cart themselves. Yellow was the colour of the little valley they came from, the year a trader spilt a barrel of mustard seed on the way through.'
  },
  teeth:{
    title:'Price before burial',at:'free',id:'band',people:[['Tallow',5,10]],risk:'seal',
    call:'Tallow spat three teeth into a silver dish on the way down. In Lorn a man with three teeth in a dish may be certified dead at any moment, on the sworn word of a licensed judge.',
    result:'Tallow asks for the dish. “That’s a nice piece of silver,” he says, and tests it with one of his remaining teeth.',
    mate:'Tallow',skill:'Stay',desc:'Give every patient four more beats of strength.',
    story:'Tallow was the clerk who found the valley for the porters. He bought it with the proceeds from the sale of his own body, to be delivered to the medical school in due course.'
  },
  seam:{
    title:'A coat in a wall',at:'ruin',id:'bones',people:[['Nettle',4,10]],risk:'stone',
    call:'A seamstress has sewn herself to a crack in the wall with a strand of hair. Each time she slips down a little farther the thread hums. The old garrison has begun to stir.',
    result:'Nettle takes a hairpin out of your collar and her needle out of the wall. From the other end she draws a whole blue and white flag, folded like a letter.',
    mate:'Nettle',skill:'Quilt',desc:'A padded litter stops trampling and hard blows from hurting patients.',
    story:'The flag is the flag of the house they meant to open. Nettle embroidered both sides so nobody would have to look at the back of it from their bed.'
  },
  kiln:{
    title:'A hand inside the governor',at:'red',id:'wheel',people:[['Hobb',4,11]],risk:'steam',
    call:'A hand reaches out between the spokes of a wheel. The engine keeps turning because if it stops for a moment Hobb will have to admit that the hand on his sleeve is his own.',
    result:'Hobb puts his two hands on his knees and looks from one to the other. “Lost count,” he says. “Once it got going I thought there were dozens of us in that wheel.”',
    mate:'Hobb',skill:'Skids',desc:'Runner boards carry patients over fire. The rescue dash travels four spaces.',
    story:'Hobb drove the cart. The last thing he saw before the fall was a woman just ahead of his front wheel. She was rolling up the road like a carpet. He saw her turn her head. One ear.'
  },
  rain:{
    title:'Catchers on the roof',at:'furnacesRain',id:'firebird',people:[['Lem',2,8],['Kit',6,12]],risk:'roof',
    call:'The chimney of the walking baths has been plugged with a nest of iron nails. Two catchers have gone up to move it, with a clean sheet between them. A hungry furnace tern comes home at speed.',
    result:'The nails in the nest turn out to be a brood of iron birds. Lem and Kit carry them down the ladder one by one wrapped in face cloths. Sim finds room for them on the boiler shelf.',
    mate:'Lem and Kit',skill:'Steam line',desc:'Use two pressure washes per rescue even without a bath bell.',
    story:'Kit felt the movement of a long creature under the earth while she lay against the chimney. It went towards the market. It had far too many legs to be a living road.'
  },
  wheel:{
    title:'The woman with one ear',at:'market',id:'toll',people:[['Sarra',5,12],['Page',3,9]],risk:'roll',
    call:'Sarra, the woman who gave you your badge, has wrapped a strip of old road round the forelegs of a knight’s horse. She is tangled in it. His page is down too. The knight is trying to get them both loose with the point of his lance.',
    result:'A last foot of road uncurls round the page’s fingers. Sarra unties the yellow ribbon from her hair. “I was pulling the road out from under the horse,” she says. “I didn’t see the cart come round the bend.” The page is crying. Sarra holds him until he is done.',
    mate:'Sarra',skill:'Badge',desc:'Start with the nearer patient on your back.',
    story:'Sarra puts the half badge on the table. “I took an ear off myself when I cut that road. Hoped it would be enough to pay. It was a foolish hope.”'
  }
}
export const publicItems={
  steelCoach:{name:'White cart',desc:'A pony with the manners of a surgeon. Wear to carry two patients and change sides with the foe on any stretcher call.',slot:'mount',traits:{guard:2,speed:2,haul:3},tags:'mount wood',value:45},
  steelJack:{name:'Road Ward lifting jack',desc:'One strong arm and a claw. Shifts carriages and lifts the feet of a walking bath.',slot:'tool',traits:{might:2,haul:2},tags:'tool metal iron',value:16},
  steelRoll:{name:'Stretcher roll',desc:'Two stout poles, six yards of canvas. Below the names of seven patients somebody has written yours.',slot:'back',traits:{guard:2,heart:1},tags:'cloth canvas tool',value:22},
  steelHandbell:{name:'Coracle bell',desc:'The sisters ring it when the boat is coming in. It can be heard over any furnace.',slot:'charm',traits:{sail:2,heart:2},tags:'brass instrument',value:17},
  steelCrank:{name:'Hobb’s brake wheel',desc:'One turn sets a dozen feet down gently. Fits a bath at Little Rain.',slot:'offhand',traits:{craft:1,fire:2},tags:'metal tool',value:23},
  steelRoof:{name:'Chimney harness',desc:'One line to the wrist, one to the waist. Lets a walking bath step sideways.',slot:'back',traits:{speed:2,fire:2},tags:'rope cloth',value:28},
  steelValley:{name:'Valley flag',desc:'Blue for the roof. White for the bed inside it.',slot:'back',traits:{heart:2,vigor:7},tags:'cloth silk',value:38}
}
export const cases=()=>({job:'',rescued:{},talked:[],partner:'',extra:'',base:'',patrol:'',proofs:{},patients:0,early:0,ride:false})
export const isClear=w=>['pin','float','teeth','seam','kiln'].every(k=>w.rescued[k])
export const assist=(w,id)=>w.partner===id||w.extra===id
function open(c,id){
  const w=c.f.cart
  if(w.rescued[id])return false
  if(id==='pin')return true
  if(!w.rescued.pin)return false
  if(id==='wheel')return isClear(w)
  if(id==='rain')return c.done('furnaces:burst')||c.done('furnaces:twin')
  return true
}
export function cartLead(c){
  const w=c.f.cart
  if(w.job)return 'Carry the stretcher to '+c.place(routes[w.job].at).name+' and Look for trouble. '+routes[w.job].title+'.'
  if(w.rescued.wheel&&!w.base)return 'Settle the question of Sarra’s house at the Road Ward.'
  if(w.rescued.pin&&!w.rescued.wheel)return 'A seat beside the driver · new stretcher calls at the Ward.'
  return w.patrol?'Bring the cart on a trail · '+circuits[w.patrol].title+'.':''
}
export function cartScene(c){
  const w=c.f.cart
  return 'The walls are lined with yellow wheels, all broken at the same spoke. A girl in a porter’s cap holds out a white canvas roll.\n'+
    (w.patrol&&(w.job||!w.base)?'Field roll · '+circuits[w.patrol].title+' · choose Bring the cart on a regular trail.\n':'')+'Brought out '+w.patients+' · under fire '+w.early+' · crew '+([w.partner,w.extra].filter(Boolean).map(k=>routes[k].mate).join(', ')||'alone')+
    (w.base?' · '+w.base:'')+'\n'+(cartLead(c)||'Pick a call, then Look for trouble there. The call waits. Withdraw or lose the patient to try again.')+
    '\nPull patients within one pace, strap them on and get back to the left edge. The first pace in the display is 1. Reach safety during the fight for full pay, or secure everyone and win.'
}
export function roster(c,add){
  const w=c.f.cart
  circuitsMenu(c,add)
  if(w.job)add('dropCase','Return this call to the wall',{group:'Stretcher calls',hours:0,hint:'Pick it up again at any time.'},()=>{
    w.job='';c.log('The pin goes back through the hole in the paper.')
  })
  else for(const [k,r] of Object.entries(routes))if(open(c,k))add('case'+k,r.title+' · '+c.place(r.at).name,{group:'Stretcher calls',hours:0,hint:r.call},()=>{
    w.job=k;c.log(r.call+' '+cartLead(c))
  })
  for(const k of Object.keys(w.rescued)){
    const r=routes[k]
    if(!w.talked.includes(k))add('story'+k,'Sit with '+r.mate,{group:'The yellow cart',hours:0},()=>{
      w.talked.push(k);c.log(r.story);c.xp('heart')
    })
    if(assist(w,k))continue
    add('send'+k,'Bring '+r.mate+' · '+r.skill,{group:'Stretcher crew',hours:0,hint:r.desc+(w.extra||w.base?' Keep the previous first partner as second.':' Replace your partner.')},()=>{
      w.extra=w.base?w.partner:'';w.partner=k;c.log(r.mate+' joins you. '+r.desc)
    })
  }
  if(w.rescued.wheel&&!w.base){
    const all=w.talked.filter(k=>k!=='rain').length>=6
    for(const [k,name,text,benefit] of [
      ['court','Hold Sarra’s hearing','Nettle spreads the flag over the table. The page puts the point of a lance on it and shows exactly how the road went. Sarra gets seven years at the post carrying other people’s badges out into the rain. The house gets the knight’s levy.','Hire two crew. Collect a new field dressing before each ordinary battle.'],
      ['valley','Give Sarra another set of wheels','The sisters show Sarra where to put her feet. “Two rules,” says Adle. “No horses on the road, and nobody riding in the back who can walk.” The first passenger is an old mastiff.','Hire two crew. Start ordinary fights with a free field retreat manoeuvre.']
    ])add('found'+k,name,{group:'The yellow cart',hint:'Permanent. '+benefit,disabled:all?'':'Hear all six accounts first.'},()=>{
      w.base=k;w.ride=true;c.give('steelValley');c.mark(k,'Made a house for the wounded · '+k);c.log(text+' '+benefit)
    })
  }
  if(w.base)add('toggleAid',w.ride?'Leave the house crew at home':'Call the house crew to ordinary fights',{group:'The yellow cart',hours:0},()=>{
    w.ride=!w.ride;c.log(w.ride?'A white pennant at the back of the field.':'The house crew packs the tent.')
  })
}
