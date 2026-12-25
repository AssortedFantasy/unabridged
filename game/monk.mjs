// Red • The House of Weight. Milestones monk:foot, school, dark, vowed,
// mirror, founded, oarship, fifth, room. mkPole / mkBasin / mkCircle are
// the teachers’ gifts. mkBook and mkBoat are the ferry’s credentials.
import {arts,skillItems,vows,verses,tier,names,learn} from './monk/common.mjs'
import {training,lessonScene,chooseLesson,grounds} from './monk/training.mjs'
import {yard,challenges,battleScene,battle} from './monk/exchange.mjs'
import {tests} from './monk/tests.mjs'

import {roadPlaces,roadItems,roadDefaults,witnesses,secret,roads,roadScene,roadNotes,fieldView,fieldPlay} from './monk/roads.mjs'

import {schoolPlaces,schoolItems,schoolDefaults,ferryScene,ferry} from './monk/ferry.mjs'

import {chamber,weightItems,weightDefaults,finalOpponents,heartScene,sightScene,weight,heartNote} from './monk/weight.mjs'
import {restDefaults,restPlaces,restItems} from './monk/houses.mjs'
import {bench,benchView,benchNote} from './monk/bench.mjs'

import {roadBonus} from './monk/old.mjs'
import {shiftDefaults} from './monk/shift.mjs'
const places={...restPlaces,...chamber,...schoolPlaces,...roadPlaces,
  mkHall:{name:'The House of Weight',links:['red'],desc:'A long low house set on the lip of the great kettle. Steam beads on the iron shutters. In the yard a novice sweeps the same patch of earth with the wrong end of a broom.'},
  mkSteps:{name:'The leaning stair',links:['mkHall'],desc:'A hundredweight of chains and not a single nail. The steps rise in a shimmering arc from the meadows into low cloud. An abbot in a straw hat sits on the first one.'},
  mkBath:{name:'The nine pools',links:['mkHall'],desc:'Water the colour of pears runs through the bathing chambers. The mistress of the sluices walks on the partitions in a pair of wooden shoes.'},
  mkWheel:{name:'The chamber of glosses',links:['mkHall'],desc:'A single brass wheel takes up most of the floor. Sister Flint is making a rubbing. She holds the charcoal in the crook of her elbow.'},
  mkYard:{name:'The wrestling floor',links:['mkHall'],desc:'Three battered flagstones. Above the door someone has chalked the word PLEASE in letters you could read from the other side of the valley.'}
}
const init=()=>({...shiftDefaults(),...restDefaults(),...weightDefaults(),...schoolDefaults(),...roadDefaults(),novice:false,depth:[0,0,0],eyes:[],texts:[],text:'',vow:'none',kept:[],game:null,won:{},answers:[],page:'',tea:0})
const intro='The novice sets the broom aside. You see now how she has used the handle to make a hole for every chestnut in the basket on her arm. “Take a cord if you want to stay. The three teachers are all awake for once.”'
function practice(f) {
  return arts(f)+'\n'+vows[f.vow][0]+' • '+vows[f.vow][1]+(f.text?'\n“'+verses[f.text][0]+'.” '+verses[f.text][1]:'')
}
function sitting(c,add){
  const f=c.f
  if(f.page){
    const vow=f.page==='vow'
    for(const [k,[label,hint]] of Object.entries(vow?vows:verses)){
      if(!vow&&!f.texts.includes(k))continue
      add('wear'+k,label,{hours:0,group:vow?'Vows':'Verses',hint,disabled:(vow?f.vow:f.text)===k?'Already chosen.':''},()=>{
        if(vow)f.vow=k
        else f.text=k
        c.log(vow?k==='none'?'You smooth the cord out on your knee.':'You tie the knot for '+label+'.':'You copy the line onto your palm in soot. It will be gone by morning, but you’ll have it by heart.')
        f.page=''
      })
    }
    add('close','Fold the cloth',{hours:0},()=>{f.page='';c.log('You put away the cloth.')})
    return
  }
  add('vow','Make or release a vow',{hours:0,group:'Sitting hall',hint:'Tie a knot with a first win or by reversing a first win on the wrestling floor. Knots kept · '+(f.kept.map(k=>vows[k][0]).join(', ')||'none')+'.'},()=>{
    f.page='vow';c.log('The cord is spread on a white cloth. You may untie what you have tied.')
  })
  if(f.texts.length)add('texts','Choose a verse',{hours:0,group:'Sitting hall',hint:'Carry one verse into each contest.'},()=>{
    f.page='texts';c.log('A few words will fit on a palm. Choose them carefully.')
  })
  if(f.tea!==c.day)add('tea','Wash the tea bowls',{hours:1,group:'Sitting hall',hint:'Recover 6 health. Once a day.'},()=>{
    f.tea=c.day;c.heal(6);c.log(c.pick(['You are trusted with a cup so thin you can see the bones in your fingers through it.','Somebody leaves a ginger sweet in the deep bowl at the end of the table.','The kettle lid bobs on the spout. It could be a little man trying to see over a wall.']))
  })
}
const fighters={...yard,...witnesses,...finalOpponents}
function win(c,k,route){
  if(k==='self')c.f.part=4
  if(k==='twig'&&c.mark('twig','Learned to land on the wrestling floor'))c.log('The ferryman asks if you’d care for a second match.')
  if(k==='boat'&&c.mark('oar',route==='mind'?'Changed the ferryman’s mind':'Broke the ferryman’s guard'))learn(c,'debt')
  if(k==='skin'&&c.mark('mirror',route==='mind'?'Gave the old self a place by the window':'Caught the old self before she fell')){
    learn(c,'empty');c.give('gem');c.log('Under the stone where she knelt you find a gem with a line like your scar running all the way through it.')
  }
}
function session(c,add,g) {
  if(g.kind==='dig'||g.kind==='water')fieldPlay(c,add,g)
  if(g.kind==='lesson')chooseLesson(c,add,g)
  if(g.kind==='fight')battle(c,add,fighters[g.key],g,win)
  add('yield',g.kind==='fight'?'Yield the exchange':'Leave this lesson',{hours:0,group:'Release',hint:'You may start again.'},()=>{
    c.f.game=null;c.log('You bow once to the room and once on your way out.')
  })
}
function journal(f) {
  const lines=roadNotes(f)
  if(benchNote(f))lines.push(benchNote(f))
  if(heartNote(f))lines.push(heartNote(f))
  for(let i=0;i<3;i++)if(f.depth[i]===3&&!f.told[i])lines.push('Ask '+names[i]+' about the accident.')
  if(tier(f)===3&&f.scholar===-1)lines.push(f.rule?'Settle village calls at the dry ferry.':'Found a school at the dry ferry beyond the wrestling floor.')
  if(!tier(f))lines.push('Take a first lesson on the stair, at the pools or in the chamber of glosses.')
  else if(!f.won.skin)lines.push('Try the wrestling floor.')
  return lines
}
export default {
  id:'monk',title:'The House of Weight',init,tests,places,bonuses:roadBonus,
  needs:['path'],
  guide:{at:'red',text:'Live at a monastery on the lip of a volcano, win a fight by changing a mind, and teach what you learn.'},
  items:{...restItems,...weightItems,...schoolItems,...skillItems,...roadItems},
  scene(c){
    const f=c.f,g=f.game
    if(g&&c.at===g.at){
      if(g.kind==='dig'||g.kind==='water')return fieldView(g)
      if(g.kind==='lesson')return lessonScene(g)
      if(g.kind==='fight')return battleScene(f,fighters[g.key],g)
    }
    if(!Object.hasOwn(places,c.at))return !g&&f.line.begun?([benchView(c),sightScene(c)].filter(Boolean).join('\n\n')||undefined):sightScene(c)
    if(!f.novice)return c.at==='mkHall'?intro:'Ask for a novice’s cord at the House of Weight.'
    if(g)return 'A lesson is waiting at '+c.place(g.at).name+'.'
    if(c.at==='mkLong')return benchView(c)
    if(c.at==='mkHeart')return heartScene(f)
    if(c.at==='mkFerry')return ferryScene(f)
    const field=roadScene(c)
    if(field)return field
    if(c.at==='mkHall')return practice(f)+'\n\n'+(tier(f)===3?'The ferry house is beyond the wrestling floor. Finish all three lessons with a teacher to hear about the accident.':'Try a lesson at each of the stair, pools and wheel. A single lesson opens the wrestling floor.')
    if(c.at==='mkYard')return practice(f)
    const i=grounds.indexOf(c.at)
    if(i!==-1)return names[i]+' • '+f.depth[i]+'/3 lessons.'
  },
  actions(c,add){
    const f=c.f,g=f.game
    if(!f.novice){
      if(c.at==='mkHall')add('join','Take an undyed cord',{hint:'Come and go freely. No permanent vows.'},()=>{
        f.novice=true;c.give('mkCord');c.log('The novice ties it twice round your waist. “The first turn is for the weight of your body,” she says. “You tell me what the second one is for.”')
      })
      return
    }
    if(g){if(c.at===g.at)session(c,add,g);return}
    bench(c,add)
    weight(c,add)
    ferry(c,add)
    roads(c,add)
    if(c.at==='mkHall')sitting(c,add)
    if(c.at==='mkYard')challenges(c,add)
    const i=grounds.indexOf(c.at)
    if(i!==-1){training(c,add,i);secret(c,add,i)}
  },
  journal(c){
    if(!c.f.novice)return
    const lines=journal(c.f)
    if(c.f.game)lines.unshift('Resume at '+c.place(c.f.game.at).name+'.')
    if(lines.length)return 'Kettle Country. '+lines.join(' ')
  }
}
