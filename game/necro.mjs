// necro:per/dog/doc/lord unlock shadow passengers, band raises Company.
// seal and roots open the living vineyard. necroGold is spendable bone.
import {stairs,select,planText,boardText,commands} from './necro/orders.mjs'
import {roads,shadowScene,trestle,riderNote,shadowAfter,shadowStats} from './necro/shadows.mjs'
import {boardTown,townScene,townActions,townNote} from './necro/town.mjs'
import {tests} from './necro/tests.mjs'

export default {
  id:'necro',title:'The Marrow Press',
  guide:{at:'vine',text:'Under a vineyard in the Red Cantons a gravedigger has buried himself alive. Learn to command an army of the dead.'},
  places:{
    necroTown:{name:'The walking vineyard',links:[],desc:'The end house in the street swings gently in the air. Under it, nine hundred pairs of feet.'},
    necroPress:{name:'Marrow Press yard',links:['vine'],desc:'Seven rows of vines, a whitewashed tower and the open mouth of the screw pit. A woman sits on the edge sharpening a nail. The wine in the tasting glasses is as clear as water.'},
    necroChalk:{name:'The chalk treadle',links:[],desc:'Four chalk squares to a side. An entire cellar under your feet.'}
  },
  items:{
    necroSpine:{name:'Model of a walking country',slot:'back',traits:{guard:2,haul:3,vigor:6},tags:'bone house',desc:'An entire town riding on your back. Its legs fold up like those of a grasshopper.'},
    necroCrown:{name:'Crown of houses',slot:'head',traits:{heart:2,spirit:3,speech:2},tags:'bone crown',desc:'Little thin lines of smoke go up from the chimneys when you stand still.'},
    necroGold:{name:'Gilt tooth',tags:'bone gold precious',value:2,desc:'A hollow tooth from the Marrow Press. A dead person can get a surprising amount of work out of one.'}
  },
  init:()=>({
    open:false,page:'',won:{},perfect:{},run:null,prev:null,undo:false,chamber:'',pick:'',metronome:false,
    town:null,compacts:{},country:'',goal:'',stops:false,dawn:false,
    rider:'',road:'',ends:{},used:{},slip:false,voice:false,scent:'',anchor:'',lessons:[],signed:[],mend:0
  }),
  bonuses:shadowStats,after:shadowAfter,
  scene(c){
    const f=c.f
    if(c.at==='necroChalk')return boardText(c)
    if(c.at==='necroTown')return townScene(c)
    if(c.at!=='necroPress')return shadowScene(c)
    if(!f.open)return
    if(f.page==='plan')return planText(c)
    if(!f.won.per)return 'Merrin draws four steps in white chalk. “My brother’s in the screw pit. You’re going to need to put him together first.”'
    return 'Gilt teeth · '+c.count('necroGold')+'   Cellars cleared · '+Object.keys(f.won).length+'/8'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='necroChalk')return commands(c,add)
    if(c.at==='necroTown')return townActions(c,add)
    if(c.at!=='necroPress'){
      if(f.town&&f.stops)boardTown(c,add)
      return roads(c,add)
    }
    if(!f.open){
      add('open','Let Merrin bury your voice',{hint:'Learn necromancy. You can leave at any time.'},()=>{
        f.open=true;c.log('“My brother went down to bury nine hundred people. Afterwards he lay down too. They’ve been pressing him for three days. Here. Taste.”\n\nYou find you can remember laying out nine hundred bodies. Each under a separate sheet. The bill for linen almost broke you.\n\nMerrin catches your cry in a little earth and tamps it down. “Now the dead will hear you. You have to mean it when you tell them to get up.”')
      })
      return
    }
    if(f.page==='plan')return select(c,add)
    if(f.page==='riders')return trestle(c,add)
    stairs(c,add)
    trestle(c,add)
    boardTown(c,add)
    if(f.won.per&&!f.metronome)add('clock','Fit a ratchet to the screw',{cost:{necroGold:3},hint:'Gain one extra beat on every descent.'},()=>{
      f.metronome=true;c.log('At the end of the stroke the screw hangs for a single blessed moment in the air.')
    })
  },
  journal(c){
    const f=c.f
    if(!f.open)return
    const notes=[]
    if(f.run)notes.push('A descent waits on the chalk treadle at the Marrow Press in the Red Cantons.')
    else if(!f.won.seal&&!f.rider)notes.push('At the Marrow Press in the Red Cantons. '+planText(c))
    if(f.rider)notes.push(riderNote(c))
    if(townNote(c))notes.push(townNote(c))
    if(f.mend>c.hour)notes.push('Mending for '+(f.mend-c.hour)+'h.')
    for(const [skill,t,n] of f.lessons)if(t>c.hour)notes.push('+'+n+' '+skill+' for '+(t-c.hour)+'h.')
    return notes.join(' ')||undefined
  },
  tests
}
