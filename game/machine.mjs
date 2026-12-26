// The sea laundry. machine:pilot and :room0..7 recover the passengers.
// A room's number is its index in tickets. :all earns machineSleeve.
// :sea0 sends sailcloth to Clover. :sea6 links engineerBuckle via a stitched road.
// :relief opens postal work. :watch, :seam, :tide persist as flight rules.
import {tickets} from './machine/tickets.mjs'
import {inspect,wringer} from './machine/rescue.mjs'
import {loft,loftScene,hangar} from './machine/loft.mjs'
import {shore,shoreScene} from './machine/shore.mjs'

const start=['go:green','go:woods','go:fen','go:under','go:machineLaundry','go:machineMangle']
const restore=(t,i)=>['machine:ticket'+i,...t.plan.map(k=>'machine:'+(k>0?'over':'under')+Math.abs(k)),'machine:release']
const sail=(i,s)=>['machine:launch'+i,...s.split(' ').map(a=>'machine:fly'+a),'machine:land']
const ship=[start,restore(tickets[0],0),restore(tickets[1],1),'go:machineLaundry','go:machineLoft',sail(0,'hold hold hold')]
const first=[ship,sail(2,'over1 over3 ease over2'),sail(3,'under3 under1 under1 ease hold'),sail(5,'over2 hold under1 over2 hold ease'),'go:machineLaundry','machine:brin','machine:seam']
const tests=[
  {name:'Stock ship',steps:[first,'machine:breakfast','go:machineLoft','machine:draft','machine:pace','machine:launch7','machine:flyhold','machine:dock'],check:c=>c.has('machineTin')&&c.has('machineApron')&&c.f.medals.includes(5)},
  {name:'Heavy weather',steps:[start,...tickets.map(restore),'go:machineLaundry','go:machineLoft','machine:slot1','machine:fitwing','machine:slot0','machine:fitwing','machine:stock','machine:rig',sail(0,'under2 hold hold'),sail(1,'under4 under3 hold over2'),sail(2,'under1 over3 hold under1'),sail(4,'under2 hold under3 under1 under1'),sail(5,'under5 over1 over1 ease under1 hold'),'go:machineLaundry','machine:brin','machine:tide','go:machineLoft','machine:launch1','machine:reverse','machine:peg','machine:flyhold','machine:back'],check:c=>c.done('machine:tide')&&c.f.medals.length===5&&!c.f.trip.history[0].spent},
  {name:'Full wash',steps:[start,...tickets.map(restore)],check:c=>c.done('machine:found')&&c.has('machineSleeve')&&c.has('machinePeg')},
  {name:'Leave the piano, recover it later',steps:[start,'machine:ticket0','machine:over2','machine:release','machine:ticket0','machine:chalk','machine:under2','machine:undo','go:machineLaundry','rest','go:machineMangle',restore(tickets[0],0).slice(1)],check:c=>c.f.saved.length===1&&c.f.extra[0]===0}
]
export default {
  id:'machine',title:'Do Not Iron the Sea',
  guide:{at:'under',text:'Fold living rooms in the hospital laundry on the black beach, then fly a ship as thin as a bedsheet.'},
  places:{
    machineLaundry:{name:'Black Beach · Hospital Laundry',links:['under'],desc:'A long low shed at the very edge of the Lantern Sea. Salt comes up through the gratings at high water. The laundress is on her knees in the shallows trying to get hold of a corner of the sea.'},
    machineMangle:{name:'The wringer',links:['machineLaundry'],desc:'A pair of enormous porcelain rollers. One turns as fast as light. The other has a handle.'},
    machineLoft:{name:'The drying loft',links:['machineLaundry'],desc:'Six wet panels on a spar. Look down the edge and the whole thing disappears. A pan of stars catches the drips.'}
  },
  items:{
    machinePeg:{name:'Horizon peg',desc:'A silver clip that can hold the whole sky still for a breath. One reprieve per flight at Black Beach.',slot:'head',tags:'silver tool',traits:{focus:2,sight:1},value:19},
    machineSleeve:{name:'Sleeve of empty rooms',desc:'The waiting room absorbs the blow. The treatment room sends a cool blue light to the bruise.',slot:'offhand',tags:'waterproof cloth',traits:{rain:2,guard:2,vigor:2},value:38},
    machineTin:{name:'Ring of hospital tin',desc:'Look through this ring to get a little perspective.',slot:'charm',tags:'tin metal',traits:{lore:2,sight:2},value:34},
    machineLetter:{name:'Postal pilot’s tail',desc:'A scarlet swallowtail coat that steers of its own accord.',slot:'back',tags:'cloth red',traits:{sail:3,speed:2},value:29},
    machineApron:{name:'Apron for two',desc:'Turn the pocket inside out to find a second pocket and a different opinion.',slot:'body',tags:'cloth waterproof',traits:{heart:2,rain:2},value:23}
  },
  init:()=>({saved:[],extra:[],table:null,...hangar()}),
  scene(c){
    const f=c.f
    if(c.at==='machineMangle')return inspect(c)
    if(c.at==='machineLaundry')return shoreScene(f)
    if(c.at==='machineLoft')return loftScene(c)
  },
  actions(c,add){
    if(c.at==='machineMangle')wringer(c,add)
    if(c.at==='machineLoft')loft(c,add)
    if(c.at==='machineLaundry'){
      shore(c,add)
      if(!c.f.hem&&!c.f.end)add('hem','Take the other corner',{hours:0},()=>{
        c.f.hem=true
        c.log('“I’m Brin. Mind your fingers.” Together you lift a little triangle of dark water. Where it comes out of the sea it is dry. There are luminous drawings on its underside. A series of rooms with small people running through them.\n\n“A laundress gets into a kind of conversation with a stain. What put it there, why it likes this particular shirt. When it got to the point where the stain was answering back, I sent for help.”')
        c.log('Follow the strip to the wringer. You can stop the rollers as long as you need. Nothing else has a say in the matter.')
      })
    }
  },
  journal(c){
    const f=c.f
    if(f.trip)return 'A flight is waiting in the drying loft at Black Beach. Undo a turn or abandon it for free.'
    if(f.chart.includes(5)&&!f.end)return 'Talk to Brin on Black Beach. She needs a way out of the drain.'
    if(f.table)return tickets[f.table.i].title+' is in the wringer at Black Beach. Folding is free. The chalk line can help.'
    if(f.hem||f.saved.length)return 'At the Lantern Sea laundry, '+f.saved.length+' of eight strips clear. '+f.extra.length+' sets of effects recovered. '+(f.end?'Postal flights in the loft.':f.saved.length>=2?'Fly from the loft. '+f.chart.length+' voyages clear.':'Two rescues open the ship.')
  },
  tests
}
