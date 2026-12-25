// Blue Pottle off fen. Stable exports are defined in brew/signs.mjs
// (six brew<Sign> salts, glass and materials) and brew/powers.mjs
// (cordials, vices, travelling mercury and landscape sulphur). Trades may
// consume any products. brew:boil, :half, :square track 1/18/36 distinct
// pairs. :glass and :sites are permanent. :lynx and :star record resonance.
import {materials} from './brew/signs.mjs'
import {products,benchScene,bench,kitchen,fieldBench} from './brew/bench.mjs'
import {ongoing,field,caseActions,circulate,modify} from './brew/powers.mjs'
import {tests} from './brew/tests.mjs'

export default {
  id:'brew',title:'Blue Pottle',
  guide:{at:'fen',text:'Study the six signs of matter at Blue Pottle. Marry skin and marrow to brew cordials, grow glass and coax a new animal out of the still.'},
  places:{
    brewHouse:{name:'Blue Pottle',links:['fen'],desc:'A bottle kiln, blue as a jay’s wing. Its enormous belly holds a kitchen, a little patch of green water and enough garden to keep a household in greens. A woman with a smear of gold across her forehead is cleaning a pan with a handful of grass.'},
    brewStill:{name:'The Marriage Still',links:['brewHouse'],desc:'Copper beaten to the thickness of a poppy petal. Two vessels, one open to the air and one with a long slender neck, stand on a bed of white sand.'}
  },
  items:{...materials,...products,brewFolio:{name:'The woman pouring',desc:'The back of Palla’s book. Perforated with the thirty-six stars of the table of marriages.'}},
  init:()=>({
    started:false,lesson:false,case:false,portable:false,known:{},plan:null,last:null,assay:false,index:null,page:0,allow:false,
    fitted:{},book:{},heart:[null,null],shrines:{}
  }),
  scene(c){
    const f=c.f
    if(c.at==='brewStill'||f.case&&f.portable)return benchScene(c)
    if(c.at==='brewHouse')return (f.lesson?'“When skin and marrow oppose, you get glass,” says Palla. “Bring it to me. Glass is how we improve the still.”':'“You can eat here,” says the woman. “You can work too if you can stand the smell. I’m Palla.”')+' '+Object.keys(f.book).length+'/36 marriages · '+Object.keys(f.fitted).length+'/6 glass fittings.'
  },
  actions(c,add){
    const f=c.f
    if(c.at==='brewHouse')kitchen(c,add)
    if(c.at==='brewStill')bench(c,add)
    field(c,add)
    if(f.started||Object.keys(f.book).length||f.case||f.heart.some(Boolean)){
      caseActions(c,add);fieldBench(c,add)
    }
  },
  modify,after:circulate,
  journal(c){
    const f=c.f, n=Object.keys(f.book).length
    if(f.started||n)return (ongoing(f)?ongoing(f)+'. ':'')+(n?n+'/36 marriages. Consult Beak’s index at the Marriage Still.':'At Blue Pottle in Candle Fen, marry a first skin to a second marrow. Try herb with bread.')
  },
  tests
}
