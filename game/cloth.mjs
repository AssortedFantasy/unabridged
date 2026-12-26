// Physical stock is in the common inventory. A label in f.labels records
// the construction of each hand-cut piece. The front label is the one worn.
// Labels are trimmed after outside sales. A bare item keeps its base traits.
// cloth:ibb, dene, ban unlock local favours in Fen, Silk and Reef.
// cloth:names/drawer and home bring sewing hands out at the Lorn strike.
// cloth:design and weaver lower material or time costs in industrial work.
// Flying school at clothSchool. cloth:airwire gives clothGlider. A cable
// links clothSchool to loomSill once cloth:airgull and loom:up are both set.
// cloth:village opens clothBeam, with one changeable public mooring.
import {items,book,row,addTraits,extra,isFinished,fileLabel} from './cloth/book.mjs'
import {initial,supplyScene,supplies} from './cloth/supply.mjs'
import {setup,loomScene,loom} from './cloth/loom.mjs'
import {dyeInit,dyeScene,dye} from './cloth/dye.mjs'
import {cutScene,cut} from './cloth/cut.mjs'
import {flatInit,flatScene,flat} from './cloth/flat.mjs'
import {tailorInit,tailorScene,tailor,details} from './cloth/tailor.mjs'
import {marketInit,localScene,catwalkScene,fairExit,markets,routes} from './cloth/market.mjs'
import {pitScene,stairs} from './cloth/stairs.mjs'
import {skyItems,schoolInit,schoolText,skyNote,school} from './cloth/school.mjs'
import {beamInit,beamText,village} from './cloth/village.mjs'
import tests from './cloth/tests.mjs'

// Keep the label with the exact installed copy even in a room with two
// identical article IDs. Deeds already moves the physical item. Never edit
// the house, since deeds owns it. Sale and rebuilding both return contents.
function household(c,action,old) {
  const f=c.f
  if(!old||!action.startsWith('deeds:'))return
  const {at,room}=old,plan=old.houses[at]?.plan
  if(!plan)return
  const slot=i=>at+'/'+i
  if(action.startsWith('deeds:fitcloth')){
    const k=action.slice('deeds:fit'.length)
    if(!isFinished(k))return
    const rack=f.storage[slot(room)]??=[]
    while(rack.length<plan[room].things.length)rack.push(null)
    rack.push(f.labels[k]?.shift()||null)
    return
  }
  function retrieve(i,one=-1) {
    const rack=f.storage[slot(i)]
    if(!rack)return
    const pieces=one<0?rack:rack.splice(one,1)
    for(const piece of pieces)if(piece)fileLabel(c,piece)
    if(one<0||!rack.length)delete f.storage[slot(i)]
  }
  if(action==='deeds:take0'||action==='deeds:take1')retrieve(room,Number(action.at(-1)))
  if(action==='deeds:knock'||action.startsWith('deeds:build'))retrieve(room)
  if(action==='deeds:sell')plan.forEach((_,i)=>retrieve(i))
}

export default {
  id:'cloth',needs:['fen','path'],title:'The Draper’s Yard',guide:{at:'market',text:'Take a fleece through the loom, draft your own garments and follow regional fashions from the cloth yard.'},
  items:{...items,...skyItems},
  places:{
    clothBeam:{name:'The Yellow House',links:[],desc:'A flight of houses strung out along the river. A schoolroom sways under the beam.'},
    clothSchool:{name:'Flying school',links:['clothLoom'],desc:'A runway of red tiles above the Four-Bar Weaving Shed. In a box of torn sleeves a small determined animal is learning to fly.'},
    clothStairs:{name:'The White Stairs',links:['clothTailor','clothCut'],desc:'One stair goes up the outside of the building. A second descends inside. Everyone here has to pass the woman at the foot of the second stair.'},
    clothYard:{name:'Draper’s Yard',links:['market'],desc:'Two long sheds shut out the noise of the market. Everything in the yard has a price, including the contents of the basket under the cutting table.'},
    clothPens:{name:'Pell’s Shearing Board',links:['clothYard','fell'],desc:'The road climbs to a fold on the lower fell. A pile of folded hurdles reaches to the roof. The boards have been scrubbed clean for shearing.'},
    clothWool:{name:'The Wool Room',links:['clothYard','clothPens'],desc:'An open leat runs past the scouring pans and out to the retting pond. Light falls all along the row of wheels from windows set high in the north wall.'},
    clothLoom:{name:'Four-Bar Weaving Shed',links:['clothWool','clothYard'],desc:'A stout oak loom, sunk at the foot for the treadles. For a penny the boy next door will sit behind it all day and pick up fallen spools.'},
    clothVat:{name:'The Bluehouse',links:['clothLoom','clothYard'],desc:'A woollen cord hangs from the lowest rafter, dark at one end and pale at the other. Each new dyer takes a cutting and tries to match the blue.'},
    clothCut:{name:'The Cutting Room',links:['clothVat','clothYard'],desc:'Two heavy shears on a long board. The cutter has sewn a sheath for a piece of chalk into the sleeve of her gown.'},
    clothFlat:{name:'The Show Flat',links:['clothYard'],desc:'One bed, a bare floor, a small table, a pair of high windows. The lease includes the room behind, where the sewing women drink tea and do the accounts.'},
    clothTailor:{name:'Sisters’ Fitting Room',links:['clothYard','clothCut'],desc:'The mirror came from a house clearance. An old man’s name and the sum of his debts are written in pencil on the back.'},
    clothRoad:{name:'The Packet Room',links:['clothYard'],desc:'Letters from the factors are sorted by road and threaded on strings. A cart stands in the alley with its wheels off for repair.'}
  },
  init:()=>({...JSON.parse(JSON.stringify(initial)),...setup(),...dyeInit(),...marketInit(),...flatInit(),...tailorInit(),...schoolInit(),...beamInit(),group:'',cut:null,number:0,labels:{},storage:{},sewn:[],collections:[],recipes:[],repeats:0}),
  actions(c,add) {
    if(c.at==='clothSchool')return school(c,add)
    if(c.at==='clothBeam'||c.f.moor.posted.length)village(c,add)
    if(c.at==='clothYard') {
      const act=row(add,'Draper’s Yard')
      act('help','Ask the cutter where to start','Learn how to make or buy cloth.',()=>{
        c.f.first=true
        c.log('“Quick job? Spin flax on Brackenford Green or buy cloth in the market. Open it in my cutting room. A smock, a bag or a hood should fit.”\n\n“For a full length, shear a fleece and scour it in the Wool Room. Spin once each for warp and weft. Take both to the weaving shed. Weave for the cutting room, dye it in the Bluehouse and mark it in chalk before you cut. Everything keeps until you get back.”')
      },'',0)
    }
    supplies(c,add);loom(c,add);dye(c,add);cut(c,add);flat(c,add);tailor(c,add);markets(c,add);routes(c,add);stairs(c,add)
  },
  scene(c) {
    if(c.at==='clothSchool')return schoolText(c)
    if(c.at==='clothBeam')return beamText(c)
    if(c.at==='clothYard')return 'Open market cloth at the Cutting Room for a quick start. For a full length, start at Pell’s Shearing Board. '+c.f.rolls.length+' lengths on the rack.'
    return [supplyScene(c),loomScene(c),dyeScene(c),cutScene(c),flatScene(c),tailorScene(c),catwalkScene(c),localScene(c),pitScene(c)].filter(Boolean).join('\n\n')||undefined
  },
  journal(c) {
    const f=c.f
    if(f.job>=0)return 'On order — '+details(c,f.job)
    if(f.cut)return 'Finish marking the '+book[f.cut.k].name.toLowerCase()+' at the Cutting Room in Draper’s Yard.'
    if(f.ledger&&!f.shepherd)return f.witness?'Settle Madra’s claim at Pell’s Shearing Board.':'Find the road crew at Houndfell for Madra.'
    if(f.first&&!f.number)return 'Weave or open a length at the yard and cut a piece. Ask at the Fitting Room for orders.'
    return skyNote(c)
  },
  after(c,a,prev) {
    fairExit(c,prev)
    household(c,a.id,prev.flags.deeds)
    for(const [k,list] of Object.entries(c.f.labels)) {
      const n=c.state.bag[k]||0
      if(!n)delete c.f.labels[k]
      else if(list.length>n)list.length=n
    }
  },
  bonuses(c) {
    const t={}
    for(const k of Object.values(c.state.gear||{}))if(c.state.bag[k]&&c.f.labels[k]?.length)addTraits(t,extra(c.f.labels[k][0]))
    if(c.wears('clothSling')&&c.f.made.includes(4))addTraits(t,{haul:1})
    if(c.wears('clothRobe')&&c.f.made.includes(5))addTraits(t,{speech:1})
    return t
  },
  tests
}
