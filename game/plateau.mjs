// Public deeds: rise, harbour, wood, charter, reunion, calves, compass,
// palace, river, relay, bird, racer. homes[0..5] = -1 undecided, -2 high,
// 0..11 settled at letters A..L. See plateau/table for item and map IDs.
// Only local actions advance a watch. Off-site time never spends lift.
import {gate,air,town,places,items,init,square,haven,letters,site,above,ports,settled} from './plateau/table.mjs'
import {atGate,gateScene,groundActions,landScene} from './plateau/land.mjs'
import {sailing,fly,races,retreat} from './plateau/flight.mjs'
import {townScene,supper,village} from './plateau/wood.mjs'
import {portScene,portActions,lessons} from './plateau/ports.mjs'
import {tests} from './plateau/tests.mjs'

export default {
  id:'plateau',title:'When the pines take wing',
  guide:{at:'steppe',text:'Climb Reeve’s Ladder, set fire to a pine and ride it over a tableland of grazing slate does.'},
  places,items,init,tests,
  scene(c){
    if(!c.at.startsWith('plateau'))return
    if(c.at===gate)return gateScene(c)
    if(c.at===air)return sailing(c)
    if(c.at===town)return townScene(c)
    const d=haven(c),i=square(c)
    if(d>=0)return portScene(c,d)
    if(i>=0)return landScene(c,i)
  },
  actions(c,add){
    const f=c.f
    if(c.at==='wildsHall'&&f.photos)add('print','Deliver the slate doe photographs',{hours:1,hint:'6 coin per ground. '+f.photos+' plates.'},()=>{
      c.give('coin',6*f.photos);f.photos=0;c.xp('lore',2)
      c.log('Ned sets the plates in a row above the little paper tongues. He has cut an opening in the wall behind each one to let the daylight through.')
    })
    if(!c.at.startsWith('plateau'))return
    if(c.at===gate)return atGate(c,add)
    const d=haven(c),i=square(c)
    if(c.at===air){fly(c,add);lessons(c,add);races(c,add)}
    else if(c.at===town)supper(c,add)
    else if(d>=0)portActions(c,add,d)
    else if(i>=0){groundActions(c,add,i);village(c,add,i)}
    add('retreat','Return to Reeve’s Ladder',{group:'Way out',hours:1,hint:'Keep the Table as it stands. Leave your tree and any parcel.'},()=>retreat(c))
  },
  journal(c){
    const f=c.f
    if(!f.started||f.reunion&&!c.at.startsWith('plateau'))return
    if(!f.visits.length)return 'Sorrel Sea → Reeve’s Ladder. Launch a tree at J and fly off any edge. Follow the cup line home.'
    if(!f.met)return 'Meet the Wandering Wood over '+letters[above(f)]+'. Fly a tree to the same square. It moves one step every watch.'
    if(settled(f)<6)return 'Find berths for the six households of the Wood ('+settled(f)+'/6). Over '+site(above(f))+'. '+(f.answer?'':'Speak to Tin at Reeve’s Ladder.')
    return f.reunion?'Dinner by the spring. '+f.visits.length+' of four harbours visited.':'Set two places for dinner at Reeve’s Ladder.'
  }
}
