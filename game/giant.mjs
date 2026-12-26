// One lifelong fish. Public entrance giantShale from coast. The boat
// and warp are private to this voyage. :hook, :layer, :eye, :touch,
// :one and optional giantEar survive the return. :free instead leaves
// the same fish in the water and opens the shore observations in log.mjs.
import {initial,home,sea,field,span,shellScene,sight,anniversary,jump,echoes,sounds,bonuses} from './giant/log.mjs'
import {loss,wreck,shore,shop,yardScene} from './giant/hull.mjs'
import {surface,survey,drop,diary,take,takeScene} from './giant/sound.mjs'
import {lineScene,play} from './giant/fight.mjs'
import {beach,finishScene,stone,stoneScene} from './giant/leader.mjs'
import tests from './giant/tests.mjs'

function actions(c,add){
  const f=c.f
  if(f.released)echoes(c,add)
  if(c.at==='giantStone')return stone(c,add)
  if(c.at!==sea&&c.at!==home)return
  if(c.at===sea){
    if(f.landing)return beach(c,add)
    if(f.fight)return play(c,add)
    if(f.take)return take(c,add)
  }
  if(f.tab){
    if(f.tab==='book')diary(c,add)
    if(f.tab==='shop')shop(c,add)
    if(f.tab==='drop')drop(c,add)
    add('back',c.at===sea?'Back to the oars':'Back to the slip',{hours:0,group:'Put away'},()=>jump(c,'','You run the point of a finger along the cut and close the flap.'))
    return
  }
  if(c.at===sea)survey(c,add)
  else if(!f.end)shore(c,add)
  else if(!f.hung)add('dry','Hang up the warp',{hours:0,hint:'Leave the line to dry on the shale.'},()=>{
    f.hung=true
    c.log('For the first time you see the whole length of it on land. It passes the stumps and goes most of the way up the hill, then comes down by way of a patch of thistles that used to be a track. The next morning, in the low sun, the twists of fibre move in a line all at once. You put out a hand.')
  })
  if(f.start)add('book','Unwrap the oilcloth',{hours:0,group:'Knife marks',hint:'Read the rim, depth key, fixes and lessons from the line.'},()=>jump(c,'book','The oilcloth smells strongly of the inside of the narrow drawer it lives in. On the inside is a ring of eight marks.'))
}
function scene(c){
  const f=c.f
  if(c.at==='giantStone')return stoneScene(c)
  if(c.at===home)return f.start?[shellScene(c),yardScene(c)].join('\n\n'):'You have come down the beach alone. There is enough light left to see a long way out.'
  if(c.at!==sea)return
  return [shellScene(c),f.landing?finishScene(c):f.fight?lineScene(c):f.take?takeScene(c):surface(c)].join('\n\n')
}
function after(c,a,old){
  const f=c.f
  if(!f.start)return
  if(c.at!==home&&c.at!==sea&&old.at!==home&&old.at!==sea)return
  anniversary(c)
  if(c.at!==sea){
    if(old.at!==c.at)f.tab=''
    if(f.boat){
      f.boat=null;f.fight=null;f.take=null;f.landing=null
      c.log('The last thin ripple closes. To reach the deep water again you’ll need to sail from the shale.')
    }
    return
  }
  const b=f.boat
  if(!b)return
  // The road pack owns the flasks. Decanting in Water and flasks
  // spends a day of the boat's supply without losing the line.
  if(a.id==='march:decant'){
    b.water-=24
    c.log('You scratch another day off the side of the keg. '+span(b.water-c.hour)+' of water left on station.')
  }
  if(b.hull<=0||c.hp<=0||c.hour>=b.water){wreck(c,c.hour>=b.water);return}
  if((f.take||f.fight||f.landing)&&a.hours&&!a.id.startsWith('giant:')){
    loss(c,'You lose your place in the rhythm for an hour. When you put a hand to the warp there’s no life in it. Another week, another spring.')
  }
}
export default {
  id:'giant',title:'The Long End',tests,needs:['march'],init:initial,actions,scene,after,bonuses,
  defeat(c,at){if(at===sea)wreck(c,false,true)},
  guide:{at:'coast',text:'Go down to the Black Shale alone. Stand still a minute and look well beyond the birds.'},
  places:{
    giantShale:{name:'Black Shale',links:['coast'],desc:sight},
    giantDeep:{name:'The Hollow Latitude',links:[],desc:'Sea to the rim of the world in every direction. A long line running out of sight down the curve of the bow.'},
    giantStone:{name:'On the Sill',links:[],desc:'A dead fish, a long tongue of warm black rock and your boat in a little pool.'}
  },
  items:{giantEar:{name:'Ear stone of the great fish',desc:'The stone that carried an ocean in balance. Held under your ear it hums against the roots of your teeth.',tags:'bone stone jewel relic',slot:'charm',traits:{vigor:12,spirit:3,sight:4,wild:2},value:180}},
  journal(c){
    const f=c.f
    if(f.released)return sounds(c)
    if(!f.start||f.end)return
    if(f.boat)return 'The Hollow Latitude · '+span(f.boat.water-c.hour)+' water. '+(f.fight||f.take||f.landing?'Stay with the line.':'Allow four days for the crossing home.')
    if(c.at===home||c.at==='coast')return 'One fish beyond Black Shale. '+field(c)
  }
}

