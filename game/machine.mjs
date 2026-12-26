// The sea laundry. machine:pilot and :room0..7 recover the passengers.
// A room's number is its index in tickets. :all earns machineSleeve.
// :sea0 sends sailcloth to Clover. :sea6 links engineerBuckle via a stitched road.
// :relief opens postal work. :watch, :seam, :tide persist as flight rules.
// After :post the leave slip can go to :ward or :ferry, unlocking that panel.
import {tickets} from './machine/tickets.mjs'
import {inspect,wringer} from './machine/rescue.mjs'
import {loft,loftScene,hangar} from './machine/loft.mjs'
import {shore,shoreScene} from './machine/shore.mjs'
import {options} from './machine/flight.mjs'

const start=['go:green','go:woods','go:fen','go:under','go:machineLaundry','go:machineMangle']
const restore=(t,i)=>['machine:ticket'+i,...t.plan.map(k=>'machine:'+(k>0?'over':'under')+Math.abs(k)),'machine:release']
const sail=(i,s)=>['machine:launch'+i,...s.split(' ').map(a=>'machine:fly'+a),'machine:land']
const ship=[start,restore(tickets[0],0),restore(tickets[1],1),'go:machineLaundry','go:machineLoft',sail(0,'hold hold hold')]
const first=[ship,sail(2,'over1 over3 ease over2'),sail(3,'under3 under1 under1 ease hold'),sail(5,'over2 hold under1 over2 hold ease'),'go:machineLaundry','machine:brin','machine:seam']
const footsteps=s=>s.split(' ').map(k=>'engineer:walk'+k)
const crossing=[first,'go:under','go:still','go:ink','go:spire','go:brass','go:oxYard','go:engineerBuckle',
  ...['step1x4 ahead ahead lean1 step0x1 step3x4 step2x3 ahead',
    'step1x4 ahead lean1 step3x5 ahead step2x3 lean2 step0x2 ahead step1x7 ahead lean0 step0x4 ahead',
    'ahead lean1 step2x1 step3x5 lean2 ahead step1x6 step0x3 ahead lean1 step2x4 ahead step3x8 ahead lean0 step0x4 ahead'
  ].map((s,i)=>['engineer:survey'+i,footsteps(s),'engineer:landWalk']),'engineer:street','engineer:porch1']
const parcel=id=>['engineer:home'+id,'engineer:district6',
  footsteps('step1x4 ahead step3x5 ahead step2x3 lean2 step0x3 ahead lean0 step3x7 ahead lean2 step1x8 ahead step0x6 lean1 step2x6 ahead lean0 step3x10 ahead ahead'),
  'engineer:landHouse'+id,'engineer:rideWard6']
const post=['machine:draft','machine:pace','machine:launch7',
  ...Array.from({length:5},(_,i)=>c=>'machine:fly'+options(c.f.trip.history.at(-1)).find(q=>q.label===c.f.project.steps[i]).id),'machine:land']
const leave=[first,'go:machineLoft',post,post,post,'machine:launch8',
  ...'hold hold over2 ease over1 over2'.split(' ').map(x=>'machine:fly'+x)]
const tests=[
  {name:'Send both Brins away after changing the address',steps:[leave,'machine:flyunder1','machine:back','machine:flyunder2','machine:leaveF','machine:slot1','machine:fitferry'],
    check:c=>c.done('machine:ferry')&&!c.done('machine:ward')&&c.f.slots[1]==='ferry'},
  {name:'A pear for each visitor',steps:[leave,'machine:flyunder1','machine:leaveD','machine:slot4','machine:fitward'],
    check:c=>c.done('machine:ward')&&c.f.slots[4]==='ward'},
  {name:'Three post runs across one tide',steps:[first,'go:machineLoft',post,post,post],check:c=>c.f.post===3&&c.has('machineLetter')},
  {name:'Second watch',steps:[first.slice(0,-1),'go:machineMangle',restore(tickets[2],2),restore(tickets[3],3),'go:machineLaundry','machine:watch','go:machineLoft','machine:launch4','machine:peg','machine:flyhold','machine:peg','machine:flyhold'],check:c=>c.done('machine:watch')&&c.f.trip.history.at(-1).damage===0},
  {name:'A strap through two worlds',steps:[crossing,parcel(6),'go:machineMangle',...tickets.map(restore).slice(2),'go:machineLaundry','go:machineLoft','machine:slot0','machine:fithoof','machine:slot1','machine:fitclass','machine:rig',sail(6,'hold over2 under2 spread over3'),'go:machineLaundry','machine:cross','engineer:stitch'],check:c=>c.done('engineer:lesson')&&c.done('machine:sea6')&&c.at==='machineLaundry'},
  {name:'Brin’s surgery',steps:[crossing,parcel(4),'go:machineMangle',restore(tickets[3],3),'go:machineLaundry','go:machineLoft','machine:launch1','machine:peg','machine:flyhold','machine:peg','machine:flyhold'],check:c=>c.done('engineer:mistakes')&&c.f.trip.history.at(-1).damage===0},
  {name:'Stock ship',steps:[first,'machine:breakfast','go:machineLoft','machine:draft','machine:pace','machine:launch7','machine:flyhold','machine:dock'],check:c=>c.has('machineTin')&&c.has('machineApron')&&c.f.medals.includes(5)},
  {name:'Heavy weather',steps:[start,...tickets.map(restore),'go:machineLaundry','go:machineLoft','machine:slot1','machine:fitwing','machine:slot0','machine:fitwing','machine:stock','machine:rig',sail(0,'under2 hold hold'),sail(1,'under4 under3 hold over2'),sail(2,'under1 over3 hold under1'),sail(4,'under2 hold under3 under1 under1'),sail(5,'under5 over1 over1 ease under1 hold'),'go:machineLaundry','machine:brin','machine:tide','go:machineLoft','machine:launch1','machine:reverse','machine:peg','machine:flyhold','machine:back'],check:c=>c.done('machine:tide')&&c.f.medals.length===5&&!c.f.trip.history[0].spent},
  {name:'Full wash',steps:[start,...tickets.map(restore)],check:c=>c.done('machine:found')&&c.has('machineSleeve')&&c.has('machinePeg')},
  {name:'Leave the piano, recover it later',steps:[start,'machine:ticket0','machine:over2','machine:release','machine:ticket0','machine:chalk','machine:under2','machine:undo','go:machineLaundry','rest','go:machineMangle',restore(tickets[0],0).slice(1)],check:c=>c.f.saved.length===1&&c.f.extra[0]===0}
]
export default {
  id:'machine',title:'Do Not Iron the Sea',needs:['engineer'],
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
    if(f.post>=3&&!f.leave)return 'There’s a year of paid leave inside Brin’s first pay packet. Decide where it goes in the drying loft at Black Beach.'
    if(f.chart.includes(5)&&!f.end)return 'Talk to Brin on Black Beach. She needs a way out of the drain.'
    if(f.table)return tickets[f.table.i].title+' is in the wringer at Black Beach. Folding is free. The chalk line can help.'
    if(f.hem||f.saved.length)return 'At the Lantern Sea laundry, '+f.saved.length+' of eight strips clear. '+f.extra.length+' sets of effects recovered. '+(f.end?'Postal flights in the loft.':f.saved.length>=2?'Fly from the loft. '+f.chart.length+' voyages clear.':'Two rescues open the ship.')
  },
  tests
}
