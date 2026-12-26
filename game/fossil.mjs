// Running Wall, via bone. The three routes are line0/1/2, the migration
// exports fossil:cast0 (bells), cast1 (hunter), cast2 (swarm), cast3 (eel),
// whole (one rain), tab (returned), tea (siblings), beds (all underprints).
// Only a pour moves the plain. Quitting or leaving never erases discoveries.
import {foot,places,items,active,summit} from './fossil/land.mjs'
import {climbInit,climbScene,climbActions} from './fossil/climb.mjs'
import {digInit,dig} from './fossil/dig.mjs'
import {migrateInit,migrateScene,migrateActions} from './fossil/migrate.mjs'
import {farm,farmInit,farmPlace,farmItems,openFarm,farmScene,returnFlight} from './fossil/farm.mjs'
import {tests} from './fossil/tests.mjs'

export default {
  id:'fossil',title:'The Running Wall',
  guide:{at:'bone',text:'At Sawyers’ Lip, ride fossil tracks up a cliff and find the boy who vanished in a quarry blast.'},
  places:{...places,[farm]:farmPlace},items:{...items,...farmItems},tests,
  init:()=>({...climbInit(),...digInit(),...migrateInit(),...farmInit()}),
  scene(c){
    if(c.at===farm)return farmScene(c)
    if(!active(c))return
    return [!c.f.run&&climbScene(c),summit(c)&&migrateScene(c)].filter(Boolean).join('\n\n')
  },
  actions(c,add){
    if(c.at===farm)return openFarm(c,add)
    if(c.at==='clock')return returnFlight(c,add)
    if(!active(c))return
    if(summit(c))migrateActions(c,add)
    if(c.f.run&&summit(c))return
    climbActions(c,add)
    if(!c.f.started||c.at===foot&&c.f.hoist)return
    dig(c,add)
    if(c.at===foot)openFarm(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.started)return
    const tab=f.home?f.returned?'':'Meet the siblings at Sawyers’ Lip.':f.ready?'Bring Tab west in five rains.':f.front?'Find Tab at Tallow Shed, terrace four.':f.back?'Find the shoe in the Split House, terrace two.':'The house stands east on terraces two and four.'
    return ['Sawyers’ Lip off the Rib Roads. '+f.known.length+'/15 ledges, '+f.whole.length+'/3 complete tracks.',tab,!c.done('fossil:rain')?'Bring rain from any summit.':'Living casts '+f.casts.filter(Boolean).length+'/4.'].filter(Boolean).join(' ')
  },
}

