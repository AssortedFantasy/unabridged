// A single public road from inn. Tables are menus, so a wager survives
// travel and other business. inn:bones = paid wins at all four, inn:champion
// grants innCup. inn:bell / :foxes / :twins / :oar settle each family.
// inn:flat or :wedding plus :homelin / :homereed / :homewar are permanent.
// inn:shift and :feast mean perfect service. innCordial heals on the road.
import {tap,names,here,enter} from './inn/common.mjs'
import {diceScene,boneActions} from './inn/dice.mjs'
import {tests} from './inn/replays.mjs'
import {barScene,barActions,toastScene,toasts,freshNews} from './inn/service.mjs'
import {benchScene,benchActions,visit} from './inn/people.mjs'
import {outside,loveJournal,houseScene,houseActions} from './inn/love.mjs'

const menus={
  bench:['Meet the regulars','Talk, bring gifts and hear confidences at the long bench.',benchScene,benchActions],
  shift:['Work behind the bar','Tend two mugs, serve the regulars and keep the tips.',barScene,barActions],
  toast:['Pass the dipper','House customs, camp visitors and news from your travels.',toastScene,toasts],
  house:['Go up to your room','Share work and letters.',houseScene,houseActions],
  bones:['Play dice','Four games, free practice and the Fox Cup.',diceScene,boneActions]
}
function room(c){
  const day=c.time
  const detail=day<5?'A single thick candle burns in a saucer of beer. The cows at the other end of the wall are snoring.':day<11?'Under the door comes a white tide of flour. Someone at the bakehouse has let a sack go.':day<16?'Two carters are having bread and dripping by the window. The horses put their heads in to breathe on it.':day<20?'The low sun throws a bar across the room at the exact height of a seated man’s eyes. Everyone is leaning to the left.':'A man takes off his coat and a dozen people turn to see if there’s going to be a fight.'
  return detail+'\n\nAt the long bench · '+here(c).map(id=>names[id]).join(', ')+'.'
}
export default {
  id:'inn',title:'The Fox and Firkin',
  guide:{at:'inn',text:'Slip behind the settle into the taproom for a throw of the bones and a seat among the regulars.'},
  places:{[tap]:{name:'Firkin Taproom',links:['inn'],desc:'Three steps down behind the settle. The stone floor has been hollowed into little valleys between the tables. Nettle keeps the beer in the old arrow slits.'}},
  items:{innCordial:{name:'House cordial',desc:'The unlikely fruit of the Firkin vine. Drink for 5 health.'},innLatch:{name:'Latchstring',desc:'Once a day, return to your room from an old landmark or a nearby survey station.'},innCup:{name:'Fox Cup',desc:'Two handles, two running foxes and the names of forty-seven champions. Yours is the last.'}},
  init:()=>({
    mode:'',trust:{},invite:{},die:-1,opponent:'',played:[],tells:{},wins:[0,0,0,0],net:0,cup:0,game:null,
    secrets:[],met:[],gifts:{},friend:'',calls:{},visits:0,visited:0,path:{},first:{},branch:{},letters:0,
    tales:[],rounds:0,plucked:0,served:{}
  }),
  scene(c){
    if(c.at===tap)return menus[c.f.mode]?.[2](c)||room(c)
  },
  actions(c,add){
    if(c.hp<c.maxHp&&c.has('innCordial'))add('drink','Drink a house cordial (+5 health)',{group:'Essentials',cost:{innCordial:1},hours:0},()=>{
      c.heal(5);c.log('Glass as thin as apple skin. You bite through it and get a mouthful of sun.')
    })
    outside(c,add)
    if(c.at!==tap)return
    const f=c.f
    if(!f.mode){
      for(const [id,[title,hint]] of Object.entries(menus)){
        if(id==='house'&&!f.vow)continue
        const news=id==='toast'?freshNews(c).length:0
        const label=id==='bones'&&f.game?'Resume the wager':id==='shift'&&f.shift?'Resume your shift':news?title+' ('+news+' new)':title
        add(id,label,{hours:0,hint},()=>enter(c,id,title+'.'))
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
    if(f.game)leads.push('An unfinished wager at the bone table.')
    if(f.letter)leads.push(f.letter>c.hour?'A reply is due in '+(f.letter-c.hour)+' hours.':'A letter waits in your room.')
    return leads.join(' ')||undefined
  },
  after:visit,
  tests
}

