// Enter from jade. Public hooks: reef:city, defence, works, orchard, wild/tame,
// privateer, oath0/1/2, truce, throat, bite/seal, throne, circuit, dynasty,
// memory, below. Items reefLamp, reefLeaf, reefScion, reefTooth. The reef:seal
// ferry permanently links jade and fenRafts. No tide advances without consent.
import {blank,bar,panel,phase,tides,title} from './reef/common.mjs'
import {forecast,gather,settlement,workScene} from './reef/port.mjs'
import {garden,sprout,wheelScene} from './reef/garden.mjs'
import {fleet,fleetScene,seaScene} from './reef/fleet.mjs'
import {council,councilScene} from './reef/clans.mjs'
import {house,kinScene,present} from './reef/house.mjs'
import {founding,bannerScene,banners} from './reef/banner.mjs'
import {passengerText} from './reef/passenger.mjs'
import tests from './reef/tests.mjs'

function call(c) {
  const f=c.f,n=phase(f)
  const log=gather(c)
  const bloom=sprout(f)
  if(f.chill)f.dew=(f.dew||0)+1
  f.t++
  f.pending=n===3
  if(f.pending)f.selection=-1
  c.xp('wild',2)
  c.log([
    'The sea goes out so far that a woman with a basket walks to the next island to pay a call.',
    'The boats lift off their props. A trail of oil flowers opens behind each one.',
    'The rain begins with a long dry rattling in the leaves above your head. Flowers fall before the first drop of water.',
    'For a moment the rain blows quite level. Then someone strikes the great iron step with a maul. The term of the royal mask is over.'
  ][n]+' '+log+(bloom?' '+bloom:'')+(f.pending?' Name the next ruler at the House of Masks before ringing again.':''))
}
function steps(c,add) {
  const f=c.f
  if(c.at!=='reef')return
  if(!f.founded) {
    for(const [id,where,hint,story] of [
      ['lee','Behind the red wall','Creek plots escape all wind damage.','Wind piles up on the other side of the wall like an animal outside a door.'],
      ['port','At the old customs post','One extra coin every tide.','The customs post comes with a tame crow. The crow can tell a false penny by the sound of it.'],
      ['deep','At the drowned wells','One extra pitch every tide.','Little black globes come nudging up against your feet. You could caulk a navy with the oil here.']
    ])panel(add,'Choose a permanent landing')(id,where,hint,()=>{
      f.founded=id;present(f)
      c.log(story+' '+founding(c)+'\n\nOnda of the Salt Widows puts the town in your hands. You have a longhouse, two mangroves, a fish fence and one family on stilts. Ring the bell to gather their yield whenever you like. Four rings make a reign. Decide who follows Onda at the House of Masks.')
    })
    return
  }
  const act=panel(add,'Royal steps')
  act('bell','Ring for '+tides[phase(f)],'Gather the forecast yield. Advance the garden and reign one tide.',()=>call(c),
    f.pending?'Crown a successor in the House of Masks.':f.trip?'Finish the voyage first.':'',4)
  act('lesson','Ask Onda about the harbour','Trade, wind and rival heirs.',()=>{
    c.log('“Nothing here moves until you ring. Set your houses on the Survey Walk and deal with stores at the Builders’ Bridge. The wheel is Finch’s garden. The jetty leads to pirate waters. Bring their captains to the Three Stools.\n\n“Come Black wind, the angriest of the three will test your shore. Raise a horn tower, hire patrols or make peace. At the House of Masks see who’s next in line. We get four tides in office. After that I hope to go back to making spoons.”')
  },'',0)
  if(phase(f)===3&&!f.grace) {
    if(f.songs)act('sing','Sing the water flat','Use one of '+f.songs+' songs. Prevent storm damage and a raid.',()=>{
      f.songs--;f.grace=1
      c.log('The song goes under the waves. A little hand rises in salute and the current stops.')
    })
    if(c.has('silkFlag'))act('fend','Turn the storm aside','Spend a wind flag. Prevent storm damage and a raid.',()=>{
      f.grace=1
      c.log('The black wind runs out into open sea after the red silk.')
    },'',1,{silkFlag:1})
  }
  if(c.done('silk:treaty')&&!f.ropes)act('union','Employ the mill reelers','Bring in a gang from Lorn. Three wood and four crew until next muster.',()=>{
    f.ropes=true;f.wood+=3;f.crew+=4
    c.log('The mill hands walk down the floating street two abreast. They unload three baulks of timber before looking round for somewhere to get a hot meal.')
  })
}
const required='Choose a permanent landing at the royal steps first.'
export default {
  id:'reef',title:'The Stair at Low Water',needs:['fen','silk'],
  guide:{at:'jade',text:'Claim a landing by the red wall, plant a floating orchard and raise a dynasty among three pirate clans.'},
  places:{
    reefLedger:{name:'The Bridge Roll',links:['reefWalk','reefMask'],desc:'Two brothers in white shirts sit with their feet on a long board. The name of every householder who ever refused a levy has been cut into the surface.'},
    reef:{name:'The Royal Steps',links:['jade'],desc:c=>c.f.reigns.length?'Onda has finished the spoon. Nobody will take it from her. It has the proportions of a perfect human ear.':'A red staircase descends from the sea wall into the green water. A woman at the foot is shaving a spoon with a knife. She has the face of a king on the back of her head.'},
    reefWalk:{name:'The Survey Walk',links:['reef'],desc:'Three long rows of moorings, four to a row. The tallest trees have their feet in the deepest water.'},
    reefBridge:{name:'Builders’ Bridge',links:['reefWalk','reef'],desc:'Every nail in the town comes over this bridge twice. Once in a barrel, once in the hand of a small boy paid to straighten it.'},
    reefWheel:{name:'Finch’s Garden Wheel',links:['reef'],desc:'Six baskets hang from the spokes of a great horizontal wheel. The ponds underneath go from sweet spring water through the living brown of the river to open sea.'},
    reefJetty:{name:'The Nutmeg Jetty',links:['reef'],desc:'The last ship of a spice fleet went down here and spilled a hundred tons of cargo into the silt. At low tide you can smell the bottom.'},
    reefSea:{name:'Five Bends',links:[],desc:'A twisting passage through the mangroves, just wide enough to let three boats pass abreast.'},
    reefMoot:{name:'Three Stools',links:['reefJetty','reef'],desc:'Parley takes place on a sandbank under a white umbrella. Out of earshot on each side a little boat waits with a half-dozen men and a heap of stones.'},
    reefMask:{name:'House of Masks',links:['reef'],desc:'A single long table holds a model of the royal stair. A carved face with holes for living eyes rests on the top step.'},
    reefUnder:{name:'The Lower City',links:[],desc:'Your feet press a ceiling of rippled sand. Beyond it another house, another table, another model stair. The little face on its last step has your eyes.'}
  },
  items:{
    reefLamp:{name:'Widow’s lantern',tags:'fruit reed light red dye',slot:'offhand',traits:{sight:2},value:7,desc:'A red reed fruit with light trapped in the skin. Useful to the Salt Widows and against patrols.'},
    reefLeaf:{name:'Compass leaf',tags:'leaf compass marine',slot:'tool',traits:{sight:1,sail:1},value:5,desc:'Keeps a course in singing fog. Worth five coins at the Hall of Shells in Jade.'},
    reefScion:{name:'Green scion',tags:'scion living',desc:'A soft strip of bark with a pulse. Take to the old grove at Jade.'},
    reefTooth:{name:'Sea wall tooth',tags:'relic bronze',desc:'Salty metal, an arm long. Take it back to the red wall at Jade.'},
    reefCotton:{name:'Boat cotton lint',tags:'cotton fiber plant',value:4,desc:'Long pale lint from a pond root with gold flowers. Ready to be carded.'},
    reefStrap:{name:'Sailmaker’s palm',tags:'tool leather',slot:'hand',traits:{focus:1,sail:1,haul:1},value:8,desc:'A leather strap backed by a dimpled metal disc. Drives a heavy needle without splitting the thumb.'}
  },
  init:blank,
  scene(c) {
    const f=c.f
    if(c.at==='reef')return !f.founded?'Onda needs a harbour steward. Choose the landing that will shelter your people. Only the bell here advances a tide.':
      (f.pending?'The mask is vacant. Visit the House of Masks.':title(f)+' · reign '+(f.reigns.length+1)+'.')+'\n\n'+forecast(f)+
      (f.under&&!f.below?'\n\nThere is a door in the last step.':'')
    if(!f.founded&&['reefWalk','reefBridge','reefMask','reefMoot','reefWheel','reefJetty','reefLedger'].includes(c.at))return required
    switch(c.at){
      case 'reefLedger':return bannerScene(c)
      case 'reefWalk':return workScene(f)
      case 'reefBridge':return bar(f)+'.'
      case 'reefMask':return kinScene(f)
      case 'reefWheel':return wheelScene(f)
      case 'reefJetty':return fleetScene(c)+passengerText(f)
      case 'reefSea':return seaScene(f)+passengerText(f)
      case 'reefMoot':return councilScene(f)
    }
  },
  actions(c,add) {
    steps(c,add);settlement(c,add);garden(c,add);fleet(c,add);council(c,add);house(c,add);banners(c,add)
  },
  journal(c) {
    const f=c.f
    if(!f.founded)return
    if(f.pending)return 'Name the next ruler at the House of Masks in Jade. The tide will wait.'
    if(f.trip)return 'Finish the crossing from the Nutmeg Jetty. Cargo is at risk until you land.'
    if(f.leviathan&&!f.wall)return 'Carry the tooth to the red wall at Jade.'
    if(f.truce&&!f.leviathan)return 'Sail for the white boundary from the Nutmeg Jetty.'
    if(!f.truce)return 'At the Royal Steps in Jade, ring for '+tides[phase(f)]+'. Oaths sworn at Three Stools '+f.pacts.filter(Boolean).length+'/3.'
  },
  tests
}
