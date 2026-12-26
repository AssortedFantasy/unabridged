// Blue Pottle off fen. Stable exports are defined in brew/signs.mjs
// (six brew<Sign> salts, glass and materials) and brew/powers.mjs
// (cordials, vices, travelling mercury and landscape sulphur). Trades may
// consume any products. brew:boil, :half, :square track 1/18/36 distinct
// pairs. :glass and :sites are permanent. :lynx and :star record resonance.
import {materials} from './brew/signs.mjs'
import {products,benchScene,bench,kitchen,fieldBench,study,studyState,notes,research} from './brew/bench.mjs'
import {pelican,pelicanState,chamber,drift} from './brew/pelican.mjs'
import {nursery,nurseryState,room,outside} from './brew/life.mjs'
import {ongoing,field,caseActions,circulate,modify} from './brew/powers.mjs'
import {props} from './brew/matter.mjs'
import {tests} from './brew/tests.mjs'
import {chartItems,countryState,countryBonuses,clinicNote,clinicScene,clinic,calls} from './brew/countries.mjs'
import {mapTests} from './brew/maptests.mjs'

const catalogue={...materials,...products,...chartItems,
  brewFolio:{name:'The woman pouring',desc:'The back of Palla’s book. Perforated with the thirty-six stars of the table of marriages.'},
  brewVoice:{name:'A little voice',desc:'Six different last words in one throat. Wear next to the heart.',tags:'quest',slot:'charm',traits:{heart:2,lore:2,speech:2,spirit:2}},
  brewMap:{name:'The seventh sign',desc:'A field book of the new animals. A motion to learn in the nursery at Blue Pottle.'},
  brewSeed:{name:'Seed of the next house',desc:'Gold from the heart of Palla. Plant on the Green or at Stillwater.'}}
for(const [id,x] of Object.entries(props(products)))catalogue[id]={...catalogue[id],...x}
export default {
  id:'brew',title:'Blue Pottle',needs:['feast','djinn'],
  guide:{at:'fen',text:'Study the six signs of matter at Blue Pottle. Marry skin and marrow to brew cordials, grow glass and coax a new animal out of the still.'},
  places:{
    brewHouse:{name:'Blue Pottle',links:['fen'],desc:c=>'A bottle kiln, blue as a jay’s wing. Its enormous belly holds a kitchen, a little patch of green water and enough garden to keep a household in greens. '+(c.f.child.end?'A boy in an apron is sweeping the hearth.':'A woman with a smear of gold across her forehead is cleaning a pan with a handful of grass.')},
    brewMapRoom:{name:'The map room',links:['brewHouse'],desc:'Under the kiln, six shallow dishes joined by tubes. A broad woman in white sleeves is looking down the spout of a kettle.'},
    brewStill:{name:'The Marriage Still',links:['brewHouse'],desc:'Copper beaten to the thickness of a poppy petal. Two vessels, one open to the air and one with a long slender neck, stand on a bed of white sand.'},
    brewBird:{name:'The Pelican',links:['brewHouse'],desc:'A brass bird in a well of stairs. Two lights go sliding round its belly. At each of the six fins a little chute empties into a separate bone dish.'},
    brewNest:{name:'The Nursery',links:['brewHouse'],desc:'A shelf lined with moss. Three small holes in the ceiling let in the air, the light and the sound of people talking in the kitchen.'},
    brewStudy:{name:'The Writing Room',links:['brewHouse'],desc:'Sheets of paper weighted at the corners with old teeth. Under the table, a second still small enough to fit in an ordinary writing case.'}
  },
  items:catalogue,
  init:()=>({
    started:false,lesson:false,case:false,portable:false,known:{},plan:null,last:null,assay:false,index:null,page:0,allow:false,
    shelf:false,fitted:{},book:{},heart:[null,null],shrines:{},bird:pelicanState(),child:nurseryState(),beak:studyState(),country:countryState()
  }),
  scene(c){
    const f=c.f
    if(c.at==='brewMapRoom')return clinicScene(c)+(f.case&&f.portable?'\n\n'+benchScene(c):'')
    if(c.at==='brewStill')return benchScene(c)
    if(f.case&&f.portable){const local=({brewBird:chamber,brewNest:room,brewStudy:notes})[c.at];return (local?local(c)+'\n\n':'')+benchScene(c)}
    if(c.at==='brewBird')return chamber(c)
    if(c.at==='brewNest')return room(c)
    if(c.at==='brewStudy')return notes(c)
    if(c.at==='brewHouse'&&f.child.end)return 'Senn is getting the kitchen ready for another shift. On the table in a saucer is a bead of blood with the whole sky in it.'
    if(c.at==='brewHouse')return (f.lesson?'“When skin and marrow oppose, you get glass,” says Palla. “Bring it to me. Glass is how we improve the still.”':'“You can eat here,” says the woman. “You can work too if you can stand the smell. I’m Palla.”')+' '+Object.keys(f.book).length+'/36 marriages · '+Object.keys(f.fitted).length+'/6 glass fittings.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='brewMapRoom')clinic(c,add)
    calls(c,add)
    if(c.at==='brewHouse')kitchen(c,add)
    if(c.at==='brewStill')bench(c,add)
    if(c.at==='brewBird')pelican(c,add)
    if(c.at==='brewNest')nursery(c,add)
    if(c.at==='brewStudy')study(c,add)
    outside(c,add)
    field(c,add)
    if(f.started||Object.keys(f.book).length||f.case||f.heart.some(Boolean)){
      caseActions(c,add);fieldBench(c,add)
    }
  },
  modify,after:circulate,bonuses:countryBonuses,
  tick(c,from,to){drift(c,from,to);research(c,from,to)},
  journal(c){
    const f=c.f, n=Object.keys(f.book).length
    const a=f.child
    const chart=clinicNote(c)
    if(a.name)return (chart?chart+' ':'')+(ongoing(f)?ongoing(f)+'. ':'')+a.name+' · '+(!a.end?'Visit Palla in the nursery at Blue Pottle.':!a.road?'Pick up the little animal in the nursery.':
      (a.sister?'':'Meet Palla at Stillwater. ')+(a.trail.length===6?'Field studies complete.':'Field studies in '+['woods','coast','mine','pass','ruin','quay'].filter(k=>!a.studies[k]).map(k=>c.place(k).name).join(', ')+'.'))
    if(f.started||n)return (chart?chart+' ':'')+(ongoing(f)?ongoing(f)+'. ':'')+(n?n+'/36 marriages. Consult Beak’s index at the Marriage Still.':'At Blue Pottle in Candle Fen, marry a first skin to a second marrow. Try herb with bread.')
    return chart||undefined
  },
  tests:[...tests,...mapTests]
}
