// A single public road from inn. Tables are menus, so a wager survives
// travel and other business. inn:bones = paid wins at all four, inn:champion
// grants innCup. No off-site actions before the player opts into a lead.
import {tap,names,here,enter} from './inn/common.mjs'
import {diceScene,boneActions} from './inn/dice.mjs'
import {tests} from './inn/replays.mjs'

const menus={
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
  items:{innCup:{name:'Fox Cup',desc:'Two handles, two running foxes and the names of forty-seven champions. Yours is the last.'}},
  init:()=>({
    mode:'',trust:{},invite:{},die:-1,opponent:'',played:[],tells:{},wins:[0,0,0,0],net:0,cup:0,game:null
  }),
  scene(c){
    if(c.at===tap)return menus[c.f.mode]?.[2](c)||room(c)
  },
  actions(c,add){
    if(c.at!==tap)return
    const f=c.f
    if(!f.mode){
      for(const [id,[title,hint]] of Object.entries(menus))add(id,id==='bones'&&f.game?'Resume the wager':title,{hours:0,hint},()=>enter(c,id,title+'.'))
    }else{
      menus[f.mode][3](c,add)
      add('back','Look around the taproom',{hours:0,group:'Taproom',hint:f.game?'Your wager will wait.':''},()=>enter(c,'','You step back to let a tray go by.'))
    }
  },
  tests
}
