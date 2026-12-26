// A single public road from inn. Tables are menus, so a wager survives
// travel and other business. inn:bones = paid wins at all four, inn:champion
// grants innCup. inn:bell / :foxes / :twins / :oar settle each family.
// inn:flat or :wedding plus :homelin / :homereed / :homewar are permanent.
// inn:shift and :feast mean perfect service. innCordial heals on the road.
// inn:seat (both rumours), :raid (jars), :cover (river freedom), then
// :safe (innSmall), :fleet (innCoat), :potter (innGloves). Optional innCub.
// :kept (innPacket) / :spare, :return<past>, :slate. f.word records a
// public claim, private word or denial (open / quiet / deny) for Malt End.
import {tap,names,here,enter} from './inn/common.mjs'
import {diceScene,boneActions} from './inn/dice.mjs'
import {tests} from './inn/replays.mjs'
import {barScene,barActions,toastScene,toasts,freshNews} from './inn/service.mjs'
import {benchScene,benchActions,visit} from './inn/people.mjs'
import {outside,loveJournal,houseScene,houseActions} from './inn/love.mjs'
import {gossipScene,gossipActions} from './inn/gossip.mjs'
import {jobScene,jobActions,jobRoad,jobJournal} from './inn/caper.mjs'
import {identity,door,callTitle,memoryScene,memoryActions,memoryJournal,outsider} from './inn/remember.mjs'
import {ache,tension,heartActions,afterScene,far} from './inn/ache.mjs'
import {coachState,coachScene,coachActions,coachRest} from './inn/coach.mjs'

const menus={
  old:['Your place at the table','Choose a name here and decide how much to tell the regulars.',memoryScene,memoryActions],
  heart:['Stay after closing','An old acquaintance and a new intimacy.',afterScene,heartActions],
  bench:['Meet the regulars','Talk, bring gifts and hear confidences at the long bench.',benchScene,benchActions],
  shift:['Work behind the bar','Tend two mugs, serve the regulars and keep the tips.',barScene,barActions],
  coach:['Drive the away coach','Bring three riders, the stove and half the taproom to the match.',coachScene,coachActions],
  toast:['Pass the dipper','House customs, camp visitors and news from your travels.',toastScene,toasts],
  gossip:['Trade rumours','Catch a lie or follow a whisper round the houses.',gossipScene,gossipActions],
  job:['Behind the settle','The private table and a river job.',jobScene,jobActions],
  house:['Go up to your room','Share work and letters.',houseScene,houseActions],
  bones:['Play dice','Four games, free practice and the Fox Cup.',diceScene,boneActions]
}
function room(c){
  const day=c.time
  const detail=day<5?'A single thick candle burns in a saucer of beer. The cows at the other end of the wall are snoring.':day<11?'Under the door comes a white tide of flour. Someone at the bakehouse has let a sack go.':day<16?'Two carters are having bread and dripping by the window. The horses put their heads in to breathe on it.':day<20?'The low sun throws a bar across the room at the exact height of a seated man’s eyes. Everyone is leaning to the left.':'A man takes off his coat and a dozen people turn to see if there’s going to be a fight.'
  return door(c)+'\n\n'+detail+'\n\nAt the long bench · '+here(c).map(id=>names[id]).join(', ')+'.'
}
export default {
  id:'inn',title:'The Fox and Firkin',needs:['path'],
  guide:{at:'inn',text:'Slip behind the settle into the taproom for a throw of the bones and a seat among the regulars.'},
  places:{[tap]:{name:'Firkin Taproom',links:['inn'],desc:'Three steps down behind the settle. The stone floor has been hollowed into little valleys between the tables. Nettle keeps the beer in the old arrow slits.'}},
  items:{
    innReins:{name:'Last House reins',desc:'Let the leather slip and the road runs through your hands.',tags:'leather award',slot:'hand',traits:{speed:2,wild:2},value:21},
    innSign:{name:'Sign of the running fox',desc:'Equip to call the travelling kitchen or the passing bed once a day, depending on your choice on moving day.',tags:'wood award',slot:'charm',traits:{speed:1,speech:1,heart:1},value:22},
    innPacket:{name:'A packet from home',desc:'Two pieces of stiff card and something you used to know.',slot:'charm',traits:{spirit:2,focus:1}},
    innCordial:{name:'House cordial',desc:'The unlikely fruit of the Firkin vine. Drink for 5 health.',tags:'drink fruit medicine',value:4},
    innLatch:{name:'Latchstring',desc:'Once a day, return to your room from an old landmark or a nearby survey station.',slot:'charm',traits:{warmth:1,speech:1}},
    innCup:{name:'Fox Cup',desc:'Two handles, two running foxes and the names of forty-seven champions. Yours is the last.',slot:'offhand',traits:{luck:2,speech:1},tags:'metal silver',value:45},
    innCub:{name:'Six-legged fox cub',desc:'Show it to Oates behind the settle. It can find hidden trinkets in Hartwood.',tags:'animal',slot:'offhand',traits:{sight:2}},
    innFlag:{name:'Little blue flag',desc:'Sail between Orr Ferry, Lorn, Shingle Bay, Stillwater and the Lantern Sea.',tags:'cloth',slot:'offhand',traits:{sail:2}},
    innSmall:{name:'Key of the snug',desc:'Turn it in the air to make a little space for yourself.',slot:'charm',traits:{speech:2,spirit:2}},
    innCoat:{name:'Pilot’s coat',desc:'A double shoulder and a hood lined in oiled velvet.',tags:'waterproof cloth',slot:'body',traits:{rain:3,sail:3}},
    innGloves:{name:'Clay gloves',desc:'Work hot clay like snow.',slot:'hand',traits:{craft:1,fire:3}}
  },
  bonuses(c){if(c.f.phase===7&&c.f.plan==='copies')return {sail:1}},
  init:()=>({
    ...identity(),...ache(),...coachState(),
    mode:'',trust:{},invite:{},die:-1,opponent:'',played:[],tells:{},wins:[0,0,0,0],net:0,cup:0,game:null,
    secrets:[],met:[],gifts:{},friend:'',calls:{},visits:0,visited:0,path:{},first:{},branch:{},letters:0,
    tales:[],rounds:0,plucked:0,served:{},told:0,right:0,whispers:0,scout:{},phase:0,delivered:[],route:-1,
    second:-1,sponsor:-1,carriers:[]
  }),
  scene(c){
    if(c.at===tap)return menus[c.f.mode]?.[2](c)||room(c)
  },
  actions(c,add){
    coachRest(c,add)
    if(c.hp<c.maxHp&&c.has('innCordial'))add('drink','Drink a house cordial (+5 health)',{group:'Essentials',cost:{innCordial:1},hours:0},()=>{
      c.heal(5);c.log('Glass as thin as apple skin. You bite through it and get a mouthful of sun.')
    })
    outside(c,add)
    if(c.f.word)outsider(c,add)
    if(c.f.phase)jobRoad(c,add)
    if(c.at!==tap)return
    const f=c.f
    if(!f.mode){
      for(const [id,[title,hint]] of Object.entries(menus)){
        if(id==='house'&&!f.vow)continue
        if(id==='heart'&&!tension(c))continue
        if(id==='job'&&!c.done('inn:seat')&&!c.done('inn:oar'))continue
        const news=id==='toast'?freshNews(c).length:0
        const label=id==='old'?callTitle(c):id==='bones'&&f.game?'Resume the wager':id==='shift'&&f.shift?'Resume your shift':news?title+' ('+news+' new)':title
        add(id,label,{hours:0,hint,group:['old','heart'].includes(id)?'At the door':'The Fox and Firkin'},()=>enter(c,id,label+'.'))
      }
    }else{
      menus[f.mode][3](c,add)
      add('back','Look around the taproom',{hours:0,group:'Taproom',hint:f.game?'Your wager will wait.':''},()=>enter(c,'','You step back to let a tray go by.'))
    }
  },
  journal(c){
    const f=c.f
    if(!f.mode&&!c.state.seen[tap])return
    const leads=loveJournal(c)
    if(memoryJournal(c))leads.push(memoryJournal(c))
    if(f.pace===4)leads.push(far(c)?'A homecoming in '+(f.returning-c.hour)+' hours.':'Stay after closing to meet '+names[f.accused]+'.')
    if(f.phase&&f.phase!==7)leads.push(jobJournal(c))
    if(f.game)leads.push('An unfinished wager at the bone table.')
    if(f.bus)leads.push('Away coach · mile '+f.bus.at+'. Return to Firkin Taproom to drive on.')
    if(f.letter)leads.push(f.letter>c.hour?'A reply is due in '+(f.letter-c.hour)+' hours.':'A letter waits in your room.')
    return leads.join(' ')||undefined
  },
  after:visit,
  tests
}

