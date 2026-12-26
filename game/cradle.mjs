// The Long Sundays. From Yearwood. cradle:nGrown and cradle:pGrown at 18,
// cradle:family when both are adults. cradleQuilt is wearable and never needed
// in inventory to continue the story. Time here advances on explicit actions.
import {home,initial,picked} from './cradle/common.mjs'
import {growing,growingScene,family,album} from './cradle/growing.mjs'
import {away} from './cradle/away.mjs'
import {tests} from './cradle/tests.mjs'
export default {
  id:'cradle',needs:['school'],title:'The Long Sundays',
  guide:{at:'orchard',text:'Help Bena raise two children in the shelter of a Yearwood bathhouse.'},
  places:{cradleRow:{name:'Damson Row',links:['orchard'],desc:'A terrace of bathhouses between two rings of a damson tree. The little front gardens are older than the backs.'}},
  items:{cradleQuilt:{name:'The Sunday quilt',desc:'Nine squares of family history. Worn over the shoulders when the nights turn cold.',slot:'back',traits:{warmth:3,heart:1},tags:'bedding cloth'}},
  init:initial,
  scene(c){
    if(c.at!==home)return
    return c.f.leaf===9?family(c.f)+'\n\n'+album(c.f):growingScene(c)
  },
  actions(c,add){
    away(c,add)
    if(c.at===home&&c.f.leaf<9)growing(c,add)
  },
  journal(c){
    const f=c.f
    if(!f.call)return
    if(f.trip)return 'Take the children to '+c.place(f.trip).name+' or unpack at Damson Row.'
    if(f.leaf===9)return 'Both children grown. See the quilt at Damson Row.'
    return 'Damson Row, Yearwood · Leaf '+(f.leaf+1)+'/9 · '+(!f.boy?'Name the baby.':picked(f,'table')<0?'A family question at the kitchen table.':f.left+' Sundays. Sew a square to pass two years.')
  },
  tests
}

