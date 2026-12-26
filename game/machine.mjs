// The sea laundry. machine:pilot and :room0..7 recover the passengers.
// A room's number is its index in tickets. :all earns machineSleeve.
import {tickets} from './machine/tickets.mjs'
import {inspect,wringer} from './machine/rescue.mjs'

const start=['go:green','go:woods','go:fen','go:under','go:machineLaundry','go:machineMangle']
const restore=(t,i)=>['machine:ticket'+i,...t.plan.map(k=>'machine:'+(k>0?'over':'under')+Math.abs(k)),'machine:release']
const tests=[
  {name:'Full wash',steps:[start,...tickets.map(restore)],check:c=>c.done('machine:found')&&c.has('machineSleeve')&&c.has('machinePeg')},
  {name:'Leave the piano, recover it later',steps:[start,'machine:ticket0','machine:over2','machine:release','machine:ticket0','machine:chalk','machine:under2','machine:undo','go:machineLaundry','rest','go:machineMangle',restore(tickets[0],0).slice(1)],check:c=>c.f.saved.length===1&&c.f.extra[0]===0}
]
export default {
  id:'machine',title:'Do Not Iron the Sea',
  guide:{at:'under',text:'Visit the hospital laundry on the black beach. Fold a strip of living rooms to let the patients out.'},
  places:{
    machineLaundry:{name:'Black Beach · Hospital Laundry',links:['under'],desc:'A long low shed at the very edge of the Lantern Sea. Salt comes up through the gratings at high water. The laundress is on her knees in the shallows trying to get hold of a corner of the sea.'},
    machineMangle:{name:'The wringer',links:['machineLaundry'],desc:'A pair of enormous porcelain rollers. One turns as fast as light. The other has a handle.'}
  },
  items:{
    machinePeg:{name:'Horizon peg',desc:'A silver clip that can hold the whole sky still for a breath. One reprieve per flight at Black Beach.',slot:'head',tags:'silver tool',traits:{focus:2,sight:1},value:19},
    machineSleeve:{name:'Sleeve of empty rooms',desc:'The waiting room absorbs the blow. The treatment room sends a cool blue light to the bruise.',slot:'offhand',tags:'waterproof cloth',traits:{rain:2,guard:2,vigor:2},value:38}
  },
  init:()=>({saved:[],extra:[],table:null}),
  scene(c){
    const f=c.f
    if(c.at==='machineMangle')return inspect(c)
    if(c.at==='machineLaundry')return f.saved.length?f.saved.length+' strips clear, '+f.extra.length+' sets of effects recovered.':'“That hem there. If you’d be so good.” Inside, someone taps on glass.'
  },
  actions(c,add){
    if(c.at==='machineMangle')wringer(c,add)
    if(c.at==='machineLaundry'){
      add('hem','Take the other corner',{hours:0},()=>{
        c.f.hem=true
        c.log('“I’m Brin. Mind your fingers.” Together you lift a little triangle of dark water. Where it comes out of the sea it is dry. There are luminous drawings on its underside. A series of rooms with small people running through them.\n\n“A laundress gets into a kind of conversation with a stain. What put it there, why it likes this particular shirt. When it got to the point where the stain was answering back, I sent for help.”')
        c.log('Follow the strip to the wringer. You can stop the rollers as long as you need. Nothing else has a say in the matter.')
      })
    }
  },
  journal(c){
    const f=c.f
    if(f.table)return tickets[f.table.i].title+' is in the wringer at Black Beach. Folding is free. The chalk line can help.'
    if(f.hem||f.saved.length)return 'At the Lantern Sea laundry, '+f.saved.length+' of eight strips clear. '+f.extra.length+' sets of effects recovered.'
  },
  tests
}
