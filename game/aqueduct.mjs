// Public road via spire. aqueduct:burst (first real spill), :lake (new
// mains), :six, :keeper and :union. aqueductKey and aqueductYoke travel.
// No ambient simulation. project() forecasts one service, settle() commits it.
import {initial,weather} from './aqueduct/model.mjs'
import {office,officeScene} from './aqueduct/office.mjs'
import {settle,street,streetScene} from './aqueduct/town.mjs'
import {sea,seaScene,wake} from './aqueduct/sea.mjs'
import tests from './aqueduct/replays.mjs'

export default {
  id:'aqueduct',title:'A House Above the Rain',needs:['fen'],
  guide:{at:'spire',text:'Take charge of a cliff town’s water mains. The carriers on Basket Row have seen a lamp moving in the sky.'},
  places:{
    aqueductOffice:{name:'Water Table',links:['spire'],desc:'Twelve Towers rises sheer out of a town built on brackets. Halfway up the cliff a surveyor has drawn the whole place in blue chalk on a table. Her sleeve is blue to the elbow.'},
    aqueductSea:{name:'Wet Stair',links:['aqueductOffice','aqueductRow'],desc:'The top seven steps lead out into the square mile of air that belongs to all the windows of Twelve Towers. A narrow boat hangs underneath, full of last night’s rain.'},
    aqueductRow:{name:'Basket Row',links:['aqueductOffice'],desc:'The street is a flight of steps with a flat worn into each riser at shoulder height. The porters stop here for a breath without putting down their loads.'}
  },
  items:{
    aqueductSlate:{name:'Folding water table',desc:'A public plan, hinged for travelling. Draw the line and the drops follow it.',slot:'tool',traits:{craft:1,lore:1,focus:2},tags:'slate tool stone',value:22},
    aqueductFrame:{name:'A window from Low Street',desc:'The inner casement of a house washed out of Candle Fen. Take it to the fourth slip on Low Street.',tags:'wood glass tool',value:14},
    aqueductGlass:{name:'Moon-glass compass',desc:'A thin curved piece of an eel’s discarded moon. It points to the nearest spawning ground.',slot:'tool',tags:'glass tool shell',traits:{sail:2,sight:2,focus:1},value:24},
    aqueductYoke:{name:'Six-street yoke',desc:'A carrier’s frame carved to match two hundred years of shoulders.',slot:'back',tags:'wood tool',traits:{haul:4,guard:1},value:24},
    aqueductKey:{name:'Key of the seventh bell',desc:'A very small brass key that smells of rainwater. It turns freely in the locks of the six wards.',slot:'charm',tags:'brass metal',traits:{craft:2,heart:1,focus:1},value:30}
  },
  init:()=>({
    signed:false,open:false,runs:0,bell:0,mode:'main',plan:initial(),book:[null,null,null],sel:0,
    reached:{},trip:null,
    wins:0,clear:0,dry:Array(6).fill(0),street:-1,proved:Array(6).fill(false),project:Array(6).fill(''),
    reserve:0,turns:0,lake:0,seasons:Array(6).fill(false)
  }),
  scene(c){
    if(c.at==='aqueductSea')return seaScene(c)
    if(c.at==='aqueductOffice')return officeScene(c)
    if(c.at==='aqueductRow')return streetScene(c)
  },
  actions(c,add){
    if(c.at==='aqueductSea')sea(c,add)
    if(c.at==='aqueductOffice')office(c,add,(ctx,d)=>{wake(ctx.f,d);settle(ctx,d)})
    if(c.at==='aqueductRow')street(c,add)
  },
  journal(c){
    const f=c.f
    if(f.signed)return 'Water Table near Twelve Towers · '+weather(f).name+'. '+(!f.open?f.wins+'/2 full bells.':f.seasons.filter(Boolean).length+'/6 weathers served. Lake '+f.lake+'/3.')
  },
  tests
}
