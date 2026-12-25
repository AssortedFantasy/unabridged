import { sights,tones,gloss,job } from './eye.mjs'
import { weather } from '../weather/climate.mjs'

export const roleNames={chart:'The missing mile',oracle:'The bones under the road',glass:'The long view',folio:'The school of motion'}
const flags={chart:1,oracle:2,glass:4,folio:8}
const names={leaf:'leaf',tide:'wave',air:'wing',ember:'flame'}
const starters={
  chart:'Stand in the place that took up one comma in the atlas. A stone rolls the width of a yard under your heel and for a moment you know how wide the comma was. You want to walk every inch of it.',
  oracle:'You start to notice the same joints recurring in the bones of animals that have no business being related. A great beast, walking in pieces, right through the country.',
  glass:'There’s a point beyond infinity. You have seen it at the dim margin of a bad lens, the place where the rays begin to converge a second time.',
  folio:'You learnt to copy a hand by moving as it moved. Once you learnt to do it in the air you found that everything in the world has a hand.'
}
const directions={
  leaf:'The two points are close enough to touch. The green in Brackenford. The first oak in Hartwood.',
  tide:'Walk the green road twice. Once out to the trees and once straight back. The current comes home against you.',
  air:'At the trees spend an hour doing nothing at all. One, exactly. For the length of it you must be still.',
  ember:'When your waiting ends the first evening star should be up. There are only three whole hours that will do, from six through eight at night.'
}
const voices={
  chart:['You trace the lost road with a fingertip.','The eddies come in pairs.','A gap between steps.','Your shadow reaches towards home.'],
  glass:['Two points in sharp focus.','A ray reflected down its own course.','One band of pure darkness.','The afterimage lasts until the stars come out.'],
  oracle:['A pair of joints locked together.','The beast turns on itself.','A single beat of an enormous heart.','A star in a hollow tooth.'],
  folio:['You hold two fingers tip to tip.','You copy the turn of a wheel.','A rest between two movements.','A slow opening of the eyes at dusk.']
}
const active=(f,t)=>f.signs?.[t]?.length>=2
export const whole=f=>tones.every(t=>active(f,t))
const count=f=>tones.filter(t=>active(f,t)).length
const note=(f,k)=>f.signs?.[sights[k].kind]?.includes(k)
const meter=f=>tones.map(t=>names[t]+' '+Math.min(2,f.signs?.[t]?.length||0)+'/2').join(' · ')
const level=f=>Object.keys(f.places||{}).length
const did=(c,id)=>!!c.state.bag[id]
export function panel(add,group){
  return (id,label,hint,run,hours=0,g=group,disabled='',cost={},input)=>add(id,label,{hint,hours,group:g,disabled,cost,input},run)
}

const glass={
  '01':['Rain glass','Green and blue flow together into a lens that will hold a whole storm.','charm',{rain:4,sail:2},'salt'],
  '02':['Eye of the treetop','A circle of almost colourless light. From it you see the world much as a kite must see it.','head',{sight:4,wild:1},'herb'],
  '03':['Yellow magnifier','A hot lens. In its yellow circle you can see the moment before a seed opens.','tool',{craft:1,fire:3},'oil'],
  '12':['White water prism','The face towards the sky stays dry even at the bottom of the sea.','offhand',{sail:3,focus:2},'fish'],
  '13':['The smoke in water','Two halves of a deep violet sun, one clear at dawn and the other at twilight.','charm',{spirit:3,stealth:2},'ore'],
  '23':['High sun','A colour deep in the white of the flame. You can draw it out to a line and cut with it.','hand',{blade:2,fire:3},'iron']
}
const pair=(x,y)=>[tones.indexOf(x),tones.indexOf(y)].sort().join('')
const toGlass=(v,id)=>['frLight'+id,{name:v[0],desc:v[1],slot:v[2],traits:v[3],tags:'glass lens crystal tool',value:16}]
const familiars={
  leaf:['Hare of the empty field','The skeleton jumps out of your hands. At each jump a fine coat of dark fur grows back a little further down its body.','feet',{speed:3,wild:1}],
  tide:['Long swimmer','A ribbon of little bones swims into your sleeve. Sometimes at night it takes you through places you would drown in by day.','body',{sail:3,rain:3}],
  air:['The bird with no wake','Air fills the hollow pinions. A creature made of almost nothing settles between your shoulder blades.','back',{stealth:3,haul:2}],
  ember:['Little furnace','An egg made of teeth falls open and a little red animal comes out looking for a hand to warm.','offhand',{warmth:3,fire:3}]
}
export const nearItems={
  ...Object.fromEntries(Object.entries(glass).map(([id,v])=>toGlass(v,id))),
  ...Object.fromEntries(tones.map(k=>{const [name,desc,slot,traits]=familiars[k];return ['frBone'+k,{name,desc,slot,traits,tags:'bone familiar animal'}]})),
  frKnot:{name:'Loop of the long walk',desc:'Eight places without a single backward step and a knot tied where you set out. It draws you uphill.',slot:'back',traits:{speed:2,haul:3,wild:1},tags:'rope cord'},
  frDance:{name:'The body’s double',desc:'A light second skin made of movements remembered. It turns before you see the blow.',slot:'body',traits:{guard:2,speed:2,focus:2},tags:'skin echo'},
  frFar:{name:'Seed of a longer day',desc:'Everywhere you go, a little of you keeps going.',slot:'charm',traits:{lore:2,wild:2,sight:2},tags:'seed relic'}
}

function sense(c,where) {
  const f=c.f,t=sights[where].kind
  const signs=f.signs??={}
  const places=signs[t]??=[]
  if(places.length>=2||places.includes(where))return
  places.push(where)
  if(places.length===1)c.log('A disturbance in the shape of a '+names[t]+'. It would take a second one in another place to tell you what you’ve felt.')
  else{
    c.log(voices[job(c)][tones.indexOf(t)]+' '+directions[t])
    c.xp('lore')
    if(whole(f)){
      c.mark('measure','Caught the world out by a mile')
      c.log('There is a distance in the atlas that is wrong. In the place between the two ends of it there is room for the whole sky. You know how to find it. Recall the four signs if you forget.')
    }
  }
}
function see(c,j) {
  const f=c.f,at=c.at,v=sights[at]
  const places=f.places??={}
  const known=places[at]||0
  if(known&flags[j])return
  if(!f.awake) {
    f.awake=true
    c.log(starters[j])
  }
  places[at]=known|flags[j]
  if(!f.quiet)c.log(v[j])
  if(!known&&level(f)===24){
    c.mark('restless','Could not stay at home')
    c.log('You have been to more places than you had names for as a child. Now you cannot imagine the end of the road.')
  }
  if(!known&&level(f)===40){
    c.mark('world','Saw forty corners of the world')
    c.give('frFar')
    c.log('That brightness behind your eyes has become a little hard seed. You can feel the whole turning of a day in it.')
  }
}
function follow(c,j) {
  const f=c.f,v=sights[c.at]
  // The observation itself stays in the open panel.
  if(active(f,v.kind))c.log('You recognise the '+names[v.kind]+'. '+directions[v.kind])
  else if(note(f,c.at))c.log('You have this half of the '+names[v.kind]+'. Look for the other half somewhere else.')
  sense(c,c.at)
  if(j==='glass'&&!f.lens)f.lens=v.kind
}
function chartScene(c) {
  const f=c.f
  if(!f.loop)return 'Mark a starting point. Try to walk a loop through eight different places before returning, without crossing your own trail.'
  return 'Running line · '+f.loop.map(k=>c.place(k).name).join(' → ')+'. Close a loop of eight different places for a knot. You can also double back all the way to the start.'
}
function chartActions(c,a) {
  const f=c.f,list=f.loop
  if(!list||list[0]!==c.at)a('peg',list?'Restart the running line':'Tie the first knot','Follow the public roads. Returning to an intermediate place shortens the line.',()=>{
    f.loop=[c.at];c.log('You tie the shadow of one heel to the ground. The other foot goes on a little way without you.')
  })
  if(list?.length>1&&list.at(-1)===c.at)a('pull','Pull back to '+c.place(list[0]).name,'Return along the line. Gives up this attempt. A loop of four makes the return free.',()=>{
    c.move(list[0]);f.loop=null
    c.log('All the distances come running back at you. It takes a moment for the ends of the road to stop vibrating.')
  },1,'Running line','',list.length>=4?{}:{bread:1})
  if(list)a('untie','Untie the running line','Discard the path.',()=>{f.loop=null;c.log('The line runs away into the nearest ditch.')})
}
function walk(c,a,from) {
  const f=c.f,list=f.loop
  if(!list)return
  if(list.at(-1)!==from||!a.id.startsWith('go:')||!sights[c.at]){
    f.loop=null;c.log('The walking line goes slack as you leave the open roads. You can start another anywhere you have taken a bearing.');return
  }
  const i=list.indexOf(c.at)
  if(i<0)list.push(c.at)
  else if(i===0&&list.length>=3) {
    if(list.length>=(f.longest||0))f.longest=list.length
    c.log('A circuit of '+list.length+' places. In the enclosed space you feel the distance itself trying to turn over in its sleep.')
    if(list.length>=8&&!f.knot){
      f.knot=true;c.give('frKnot');c.xp('wild',3);c.mark('loop','Walked eight places in a single loop')
      c.log('The two ends tie themselves behind your shoulders. You have a loop of the long walk.')
    }
    f.loop=[c.at]
  }else list.length=i+1
}
const pairOf=c=>c.f.lens&&pair(c.f.lens,sights[c.at].kind)
function glassScene(c) {
  const f=c.f
  return (f.lens?'Holding '+gloss[f.lens]+' light.':'Hold one light to a different colour in another place.')+
    ' Here · '+gloss[sights[c.at].kind]+'. '+Object.keys(f.fusions||{}).length+'/6 combinations. A clear sky or a still hour here puts the nearest colour in an empty hand.'
}
function glassActions(c,a) {
  const f=c.f,k=sights[c.at].kind,p=pairOf(c)
  if(f.lens!==k)a('catch','Keep the '+gloss[k]+' light','Replace any light held in your hand.',()=>{
    f.lens=k;c.log('You blot out the horizon with a finger. A sliver of '+gloss[k]+' remains in your closed fist.')
  })
  if(!glass[p])return
  const [name,text,,,drop]=glass[p],known=f.fusions?.[p]
  a('join',known?'Distil '+c.item(drop).name:'Make '+name,known?'Spend the held colour and keep the material.':text,()=>{
    f.lens=''
    if(known){c.give(drop);c.log('The colours separate and leave a little hard knot of matter in your hand.');return}
    const made=f.fusions??={};made[p]=true
    c.give('frLight'+p);c.xp('craft',2);c.log(text)
    if(Object.keys(made).length===6){
      c.mark('spectrum','Held every pair of lights')
      c.log('Holding all six positions in your mind, you can see a black pinhole in the middle. There is a great deal of daylight on the other side.')
    }
  },1)
}

const omens={
  leaf:['Bring something edible into your pack.','You hear little teeth testing the edge of your food.'],
  ember:['Spend a coin or use a piece of metal.','A spark of light between your knuckles runs up your arm and under your tongue.'],
  air:['Pass over a road without spending a whole day.','One of the hollow bones flies ahead to wait for you.'],
  tide:['Rest or recover some health.','A thin wet coil unwinds itself around your heart.']
}
function oracleScene(c) {
  const f=c.f,k=sights[c.at].kind
  let instruction='Take a sign from the local bones. Carry it out, then wake it in a place of a different kind.'
  if(f.omen)instruction=f.met?'The '+names[f.omen]+' answered. '+(k===f.omen?'Carry the bones to a different sign.':'You can assemble the bones here.'):
    'The '+names[f.omen]+' is listening. '+omens[f.omen][0]+' Then assemble its bones in another country.'
  return instruction+
    ' Here · '+names[k]+'. '+Object.keys(f.alive||{}).length+'/4 creatures awake.'
}
function oracleActions(c,a) {
  const f=c.f,k=sights[c.at].kind,o=f.omen
  if(!f.alive?.[k]&&o!==k)a('foretell','Call the '+names[k]+' bones',omens[k][0]+(o?' Replaces the last sign.':''),()=>{
    f.omen=k;f.met=false
    c.log('You throw the little pieces so that none touches the others. One tips up on end, pointing at your chest. '+omens[k][0])
  })
  if(o&&f.met)a('wake','Assemble the '+names[o]+' bones','Give them room to live outside the place that formed them.',()=>{
    const alive=f.alive??={}
    alive[o]=true;f.omen='';f.met=false
    c.give('frBone'+o);c.xp('wild',2);c.log(familiars[o][1])
    if(Object.keys(alive).length===4){
      c.mark('skeleton','Raised four creatures from a single skeleton')
      c.log('The four new bodies never touch. In the long space between them something stirs and stretches out a leg. You understand now what a mile is for.')
    }
  },1,'The bones',o===k?'Need a country with a different sign':'')
}
function augury(c,a,old) {
  const f=c.f,o=f.omen
  if(!o||f.met)return
  const change=(sign,tag)=>Object.keys({...old.bag,...c.state.bag}).some(id=>
    sign*((c.state.bag[id]||0)-(old.bag[id]||0))>0&&c.items[id]?.tags.includes(tag))
  if(o==='leaf'&&(change(1,'food')||c.count('bread')>(old.bag.bread||0))||
    o==='tide'&&(a.id==='rest'||c.hp>old.hp)||o==='air'&&c.at!==old.at&&a.hours<24||
    o==='ember'&&(change(-1,'metal')||c.count('coin')<(old.bag.coin||0))){
    f.met=true;c.log(omens[o][1]+' Wake the creature in a different kind of place.')
  }
}

// A copyist remembers the last three timed movements. A reversed pair of
// gestures can give a very different echo.
const figures={
  xxo:['The falling heel','Walk, walk, be still.','stride',3],
  oxo:['The motion of a door','Be still, walk, be still.','rest',3],
  xwx:['The arm of the forge','Walk, work, walk.','hand',3],
  wow:['A hinge in water','Work, be still, work.','head',3],
  oxx:['The heel coming up','Be still, walk, walk.','breath',3],
  wxo:['The long wing','Work, walk, be still.','sail',3]
}
const echoStats={stride:{speed:4},rest:{guard:2},hand:{craft:2},head:{lore:2},breath:{vigor:8},sail:{sail:3,haul:2}}
const glyph={x:'walk',w:'work',o:'be still'}
const moves=f=>[...(f.moves||'')].map(k=>glyph[k]).join(' · ')
export const stats=f=>f.echo?echoStats[f.echo]:null
function copyScene(c) {
  const f=c.f
  return 'Last steps · '+(moves(f)||'none')+'. Walking changes place, wait or rest stands still, other timed work counts as work. '+(f.echo?describe(f.echo)+' for '+f.left+' more timed moves. ':'')+Object.keys(f.learnt||{}).length+'/6 figures copied.'
}
const describe=k=>Object.entries(echoStats[k]).map(([s,n])=>'+'+n+' '+s).join(' · ')
function copyActions(c,a) {
  const f=c.f
  for(const [id,[name,tip,echo,n]] of Object.entries(figures)) {
    const familiar=f.learnt?.[id]
    a('body'+id,(familiar?'✓ ':'')+name,tip+' '+describe(echo)+' for the next '+n+' timed actions.',()=>{
      f.echo=echo;f.left=n;f.moves=''
      c.log('You perform the three movements once, very slowly. At the end you find that there is another body moving inside yours, a fraction of a second ahead.')
      const learnt=f.learnt??={}
      if(!familiar) {
        learnt[id]=true;c.xp('lore')
        if(Object.keys(learnt).length===6){
          c.give('frDance');c.mark('dance','Learnt the movements of a second body')
          c.log('It steps clear of your skin and looks you over, from the soles of your feet to the hair on your head. Then it puts you on like a coat.')
        }
      }
    },0,'Echoes',f.moves===id?'':tip)
  }
}
const lives={chart:[chartScene,chartActions],glass:[glassScene,glassActions],oracle:[oracleScene,oracleActions],folio:[copyScene,copyActions]}

export function reacts(c,a,old) {
  const j=job(c),f=c.f
  if(f.echo&&a.hours&&--f.left<=0)f.echo=''
  if(!j){if(f.awake){f.panel=false;f.loop=null}return}
  const moved=c.at!==old.at
  if(moved)f.panel=false
  if(j==='chart'&&moved)walk(c,a,old.at)
  if(j!=='chart'&&f.loop)f.loop=null
  if(j==='oracle')augury(c,a,old)
  if(j==='folio'&&a.hours&&!a.id.startsWith('far:')) {
    const k=moved?'x':['rest','wait'].includes(a.id)?'o':'w'
    f.moves=((f.moves||'')+k).slice(-3)
    if(figures[f.moves]&&!f.quiet)c.log('Your body remembers '+figures[f.moves][0].toLowerCase()+'.')
  }
  const v=sights[c.at]
  if(!v)return
  if(moved||!(f.places?.[c.at]&flags[j]))see(c,j)
  if(j==='glass'&&!f.lens&&(moved&&weather(c).kind==='clear'||a.id==='wait')) {
    f.lens=v.kind
    if(!f.quiet)c.log('You catch a little '+gloss[v.kind]+' light in the cup of your hand.')
  }
  if(!moved&&a.hours&&!a.id.startsWith('far:')&&!f.quiet)sense(c,c.at)
  if(whole(f)&&!f.door){
    if(moved) {
      if(c.at==='woods'&&old.at==='green'&&a.id==='go:woods')f.step=1
      else if(f.step===2&&old.at==='woods'&&a.id==='go:green'){
        f.step=3
        c.log('One more stride to the green. The road rises against your foot like a living thing. The far side of the stride is so very far away that the roofs are smaller than the stars. You could step down between.')
      }else f.step=0
    }else if(a.hours&&f.step===1&&c.at==='woods')f.step=a.id==='wait'&&c.time>=18&&c.time<=20?2:0
    else if(a.hours&&f.step===2)f.step=0
  }
}
export function nearScene(c){
  const f=c.f,j=job(c)
  if(!j||!sights[c.at]||!f.panel)return
  return sights[c.at][j]+'\n'+lives[j][0](c)+'\n'+meter(f)+'. Here · '+names[sights[c.at].kind]+'. Find each sign in two different places. Work or wait, or study the distance directly.'
}
export function nearActions(c,add,depart){
  const f=c.f,j=job(c)
  if(!j||!sights[c.at])return
  const a=panel(add,roleNames[j])
  if(c.at==='green'&&(f.door||f.step===3))depart(c,a)
  if(!f.panel){
    a('see',['Follow the far line','Examine the local bones','Look beyond the focal point','Copy the movement'][['chart','oracle','glass','folio'].indexOf(j)],'Notice the country. '+meter(f)+'.',()=>{
      f.panel=true;follow(c,j)
    })
    return
  }
  a('close','Look away','Keep your discoveries.',()=>{f.panel=false;c.log('The near world takes its usual shape.')})
  a('hush',f.quiet?'Notice the distances again':'Let the sights go by','Switch travel impressions and passive signs on or off. You can still focus here.',()=>{
    f.quiet=!f.quiet;c.log(f.quiet?'The road is enough for now.':'You find your eyes measuring the distance to the horizon again.')
  })
  if(count(f))a('recall','Recall the four signs','What you know about a missing distance.',()=>{
    c.log(tones.map(t=>names[t]+' · '+(active(f,t)?directions[t]:['Look among trees.','Look near water.','Seek heights.','Look near fire.'][tones.indexOf(t)])).join('\n'))
  })
  if(f.reply==='home'&&c.at!=='green')a('home','Go home in one step','Finish the step on Brackenford Green.',()=>{
    c.move('green');c.log('The ground stops running away under you. You are standing where you started.')
  },0,'The last mile')
  if(f.reply==='wing'&&f.lastFlight!==c.day)for(const [k,at] of Object.entries({leaf:'woods',tide:'under',air:'high',ember:'sun'}))if(at!==c.at)a('fly'+k,'Fly to '+c.place(at).name,'One great wingbeat a day.',()=>{
    f.lastFlight=c.day;c.move(at);c.log('Out of the corner of your eye you see the light dim in an arc across the whole of the world.')
  },0,'The last mile')
  lives[j][1](c,a)
}
export function nearJournal(c){
  const f=c.f
  if(!job(c)||!f.awake||f.quiet||f.door)return
  if(f.step===3)return 'On Brackenford Green an immense country lies between two footsteps. The way may close if you leave.'
  return whole(f)?'Recall the four signs. Something is wrong with the distance between Brackenford Green and Hartwood.':meter(f)+'. Look into distances, work or wait. Signs must come from different places.'
}
