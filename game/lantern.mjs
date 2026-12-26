// under → lanternPier. Marks wash, ward, foundry, heart record the first
// rescue of each street. f.pacts holds permanent jobs at Vale's kitchen.
// Exports lanternLace, lanternHood, lanternApron. Imports light, belowGlass,
// sailLens. The optics module is pure; only stageActions advances a run.
import {streets} from './lantern/streets.mjs'
import {begin,echoAt} from './lantern/optics.mjs'
import {duets,instructions,rehearsal,lessons} from './lantern/duet.mjs'
import {view,stageActions} from './lantern/stage.mjs'
import {kitchen,kit,people,workshop} from './lantern/house.mjs'
import {tests} from './lantern/replays.mjs'
import {activeBoard,inFleet,rescued,stairs,mooring,fleetActions} from './lantern/fleet.mjs'

const boards={...streets,...duets}
const current=f=>inFleet(f)?activeBoard(f):boards[f.run.stage]
function launch(c,board,load=kit(c)){
  c.f.run=begin(board,load)
  c.move('lanternWall')
  c.log(board.story)
}
function finish(c,board,b,won){
  const f=c.f
  if(inFleet(f))return rescued(c,b,won)
  f.run=null;c.move('lanternPier')
  if(!won){
    c.log('Vale douses the lantern. You have your hand back, empty. “Same street again? I can hold it for you.”')
    return
  }
  const record=f.records[board.id]
  if(!record){
    c.mark(board.id,board.name+' by lantern light')
    c.xp('lore',2);c.give('coin',5);c.log(board.end+' Vale pays five coin.')
    if(board.id==='hand'){
      // These marks are exclusive. The first successful return settles
      // whether the second hand lives with you or keeps a place in town.
      f.home=echoAt(b)===b.home?'joint':'apart'
      if(f.home==='joint'){
        c.mark('joint','Two sets of keys')
        c.give('lanternSecond')
        c.log('You put your two halves back together. It takes practice, sleeping on one pillow, but one of you can always read under the covers. Your shadow gives you the spare night light.')
      }else{
        c.mark('apart','A forwarding address')
        c.give('lanternPost')
        c.log('Your shadow gives the registrar an address across town. You get the first of a long series of postcards, the wet ink still moving. A bathysphere passes over an underwater village. Someone opens a window and waves.')
      }
    }
  }
  if(b.lace&&!record?.lace){
    c.give('lanternLace')
    c.log('The lace comes away with your fingers. Each street has one length to give.')
  }
  if(!b.hurt&&!record?.clean){c.give('oil');c.xp('guile');c.log('No broken threads. You can keep the oil in the line.')}
  f.records[board.id]={name:board.name,best:Math.min(record?.best??Infinity,b.beat),clean:!!record?.clean||!b.hurt,lace:!!record?.lace||b.lace,
    trace:!record||b.beat<=record.best?b.trace:record.trace}
}
function open(f){
  return Object.values(streets).filter(s=>s.id==='wash'||(s.id==='heart'?f.records.ward&&f.records.foundry:f.records.wash))
}
function lead(f){
  if(!f.records.wash)return 'Reach Pip in Monday Wash and bring him to the door.'
  if(!f.records.ward||!f.records.foundry)return 'Find '+[!f.records.ward&&'Mull at the infirmary',!f.records.foundry&&'Reed at the pump'].filter(Boolean).join(' and ')+'. Visit the kitchen to enlist help.'
  if(!f.records.heart)return 'Stop the chalk glare in the Limestone Heart.'
  if(!f.records.bakery)return 'A whole town has come out on the ceiling. Rehearse The End of Bread on Vale’s glass.'
  if(!f.records.vine||!f.records.arch)return [!f.records.vine&&'Try a black double at the sun wells.',!f.records.arch&&'Try a bright double at the bridge.'].filter(Boolean).join(' ')
  if(!f.home)return 'In A House with Two Doors, where your double finishes decides where you live.'
  return f.home==='joint'?'Two mugs by the window. One for you and one for your shadow.':'Your shadow has its own place across town. The postcards still come.'
}
export default {
  id:'lantern',title:'The Half Light District',
  needs:['below'], // Only the travelling shadow replay needs the drydock.
  guide:{at:'under',text:'At the Unlit Landing, send your hand’s shadow through drowned streets to bring a boy’s shadow home.'},
  places:{
    lanternStairs:{name:'The Widow Stairs',links:[],desc:'Once a year the drowned sail up the lake. Down here a year lasts from the first bell in the evening to the second.'},
    lanternPier:{name:'The Unlit Landing',links:['under'],desc:'A kitchen on a raft, with its own small pier. Aunt Vale trims a lantern as big as a beer cask. On the limestone wall beyond, streets run between the cracks.'},
    lanternWall:{name:'On the limestone',links:[],desc:'Your fingers walk on the wall.'}
  },
  items:{
    lanternBottle:{name:'A bottled shadow',desc:'The toll collector’s left hand. A useful ally on a moonless night.',slot:'offhand',traits:{stealth:3,guile:1},tags:'glass black',value:26},
    lanternShoes:{name:'Dry dancing shoes',desc:'Silk slippers for dancing on water.',slot:'feet',traits:{rain:2,speed:3},tags:'silk waterproof',value:30},
    lanternFolio:{name:'Photograph of the drowned',desc:'The widows are in the front row. A hundred more faces than the camera ought to hold.',slot:'charm',traits:{heart:2,spirit:3,sight:1},tags:'art glass',value:45},
    lanternLace:{name:'Widow’s lace',desc:'Made of tiny black knots. Take it to Vale’s bench on the Unlit Landing.',tags:'black silk cloth',value:9},
    lanternHood:{name:'Pinhole diving hood',desc:'The darker the water, the clearer the view.',tags:'cloth silk waterproof',slot:'head',traits:{sight:3,focus:2,rain:1},value:22},
    lanternApron:{name:'Sleeve ward apron',desc:'A dozen pockets for the patients.',tags:'cloth garment',slot:'body',traits:{vigor:6,heart:1},value:16},
    lanternSecond:{name:'Second hand night light',desc:'It keeps watch over your dreams when you turn over.',tags:'light glass',slot:'offhand',traits:{spirit:3,sight:2},value:24},
    lanternPost:{name:'Living postcard',desc:'The water ripples when you tilt it. There is mail in the windows.',tags:'paper map',slot:'tool',traits:{sail:2,focus:3},value:24}
  },
  init:()=>({run:null,help:false,records:{},pacts:{},visit:'',companion:'',glass:false,made:false,lesson:'',strips:{},home:'',
    fleet:null,heirlooms:[],victories:0,fastest:0,old:false}),
  scene(c){
    const f=c.f
    if(c.at==='lanternWall'&&f.run)return view(f.run,current(f),f.help)
    if(c.at==='lanternStairs')return stairs(c)
    if(c.at==='lanternPier'&&f.lesson)return instructions(duets[f.lesson],f.strips[f.lesson])
    if(c.at==='lanternPier')return [f.visit?'':lead(f),kitchen(c)].filter(Boolean).join('\n\n')
  },
  journal(c){
    if(c.f.run)return 'At the Unlit Landing on the Lantern Sea. Finish '+current(c.f).name+' or pull out.'
    if(c.f.fleet)return 'The Widow Stairs · '+c.f.fleet.won.length+' decks cleared. Return to the Unlit Landing.'
    if(c.f.records.wash)return 'Unlit Landing · '+lead(c.f)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='lanternWall'){
      if(f.run)stageActions(c,add,current(f),finish)
      else add('out','Return to the landing',{hours:0},()=>{c.move('lanternPier');c.log('You fold up your fingers.')})
      return
    }
    if(c.at==='lanternStairs')return fleetActions(c,add,(board,load)=>launch(c,board,load))
    if(c.at!=='lanternPier')return
    if(f.run){
      add('resume','Take up the slide',{hours:0},()=>{c.move('lanternWall');c.log('The town sits where you left it.')})
      return
    }
    if(f.lesson)return rehearsal(c,add,(board,duet)=>launch(c,board,{...kit(c),...duet}))
    if(!f.old){
      if(people(c,add))return
      mooring(c,add)
    }
    if(f.records.wash)add('old',f.old?'Return to the kitchen':'Replay old streets and duets',{hours:0,group:'Slides'},()=>{
      f.old=!f.old;c.log(f.old?'Vale holds the glass to the light. “There’s still some life in these.”':'Vale puts the glass away.')
    })
    lessons(c,add,f.old)
    for(const board of open(f)){
      const r=f.records[board.id]
      if(!!r!==f.old)continue
      const hint=r?'Best '+r.best+' beats'+(r.lace?' · lace taken':' · lace left')+(r.clean?' · unhurt':''):board.tip
      add(board.id,(r?'Revisit ':'Enter ')+board.name,{group:r?'Old streets':'The wall',hint},()=>launch(c,board))
    }
    if(!f.old)workshop(c,add)
  },tests
}
