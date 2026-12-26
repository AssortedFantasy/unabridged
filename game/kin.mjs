// Yearwood → kinPost. The five households form a loop in people.mjs order.
// kinRound governs local time. kinDoor is reached via the surgery drawer.
// Portable gifts kinWheel (calm), kinClasp (mere), kinTable (kin).
// Deeds kin:reading, :rounds, :home0..4, :families, :book, :bench, :year,
// :calm, :witness, :door, :mere, :charter, :accord, :seal, :walking, :kin.
// Continues core:home/post, feast:first/host and feastLunch if available.
// kinStores accepts core workshop products. kin:doors gives kinStrap.
// kin:stolen / kin:blaze is exclusive with kin:charter / kin:kin. Both
// unlock kinTable. The second Saturday consumes its own borrowed hours.
import {extra,holidayPlace,saturdayState,glimpse,startSaturday,saturdayScene,onSaturday} from './kin/saturday.mjs'
import {pastSupplies} from './kin/recognition.mjs'
import {stores,depot,storeScene,storeActions,drop} from './kin/stores.mjs'
import {homes} from './kin/people.mjs'
import {newHome,houseScene,houseActions,place,roster,count,aided} from './kin/care.mjs'
import {district,roundScene,civicActions,officeActions} from './kin/round.mjs'
import {office,council,archive,search,witness,enquiries,archiveScene,archiveActions,debate,charterScene,longView} from './kin/ledger.mjs'
import {nightRoom,nightPlace,nightStart,nightScene,nightActions,nightNote} from './kin/night.mjs'
import {nightTests} from './kin/night-replay.mjs'
import {tests} from './kin/replay.mjs'

const places={
  [nightRoom]:nightPlace,
  [extra]:holidayPlace,
  [stores]:depot,
  [office]:{name:'The Travelling Surgery',links:['orchard',...homes.map(h=>h.id),council],
    desc:'A low building on the runners of a very large sledge. On a nail by the stove hangs a travelling coat. On the desk a brass case stands open, showing four enamel tiles in the shape of leaves.'},
  [council]:{name:'The Round House',links:[],
    desc:'The map is painted directly on the table. At each place a small brass bell hangs mouth down from the ceiling. The bell ropes come together in a single knot.'},
  [archive]:{name:'Inside the Last Day',links:[],
    desc:'A flight of stairs, each one worn down in the middle by thousands of passing feet. At the bottom is the inside of the door you came in by.'},
}
homes.forEach((h,i)=>{
  places[h.id]={name:h.name,links:[homes[(i+1)%5].id],desc:h.desc}
})
const items={
  kinSlippers:{name:'Music box slippers',slot:'feet',tags:'cloth',traits:{stealth:2,focus:1},desc:'Every step has already been taken once before.'},
  kinPillow:{name:'A tenth square',slot:'charm',tags:'cloth bedding',traits:{heart:1,spirit:1},desc:'A hand-sized pillow from the night nursery. Spend your extra Sunday at Damson Row.'},
  kinWheel:{name:'Wheel of visits',tags:'tool wood',slot:'offhand',traits:{speed:2},desc:'Travel directly between any two households in the Yearwood without spending an hour.'},
  kinClasp:{name:'Mere’s road clasp',tags:'brass charm',slot:'charm',traits:{lore:1,spirit:2},desc:'Fold the road and return to the Travelling Surgery from any house, the Yearwood or the Round House.'},
  kinTable:{name:'Board of places',tags:'wood furnishing',desc:'Return to the travelling supper from Brackenford, the Cantons, Lorn or the great interchanges beyond them. The family will see you fed.'},
  kinStrap:{name:'Five-door strap',tags:'leather tool',slot:'back',traits:{haul:3,heart:1},desc:'The names of five homes are tooled into the underside. The padded section sits across the shoulder.'},
  kinFrame:{name:'Casebook frame',tags:'tool paper',slot:'tool',traits:{lore:1,focus:2},desc:'A folded map of the year. Equip for a complete first observation and an extra ribbon move.'},
}
const init=()=>({
  night:nightStart(),saturday:saturdayState(),
  load:null,request:-1,outreach:Array(5).fill(''),rack:false,picnic:false,
  open:false,houses:Array.from({length:6},newHome),study:0,manual:'',fund:2,
  team:[],drift:[1,1,1,1,1],turn:0,focus:0,clear:0,streak:0,relief:false,
  letters:[],petitions:[],search:false,dispatches:[],route:[],unlocked:false,
  inn:false,retired:false,debate:false,terms:[0,0,0],yes:[],pact:'',walking:false,lastPage:false,
})
const index=c=>homes.findIndex(h=>h.id===c.at)
const ordinary=['green','free','vine','high','sun','fell','under','court','sky','still','clock','glass','orchard']
function shortRoads(c,add,i) {
  const f=c.f,group='Travelling practice'
  if (i>=0&&c.has('kinWheel')) for (const j of district) if (j!==i) {
    add('wheel'+j,'Roll to '+place(j),{group,hours:0,hint:'Unwind the road to '+homes[j].name+'.'},()=>{
      c.move(homes[j].id)
      c.log('You turn the wheel and a step takes you over the sill at '+homes[j].name+'.')
    })
  }
  if ((i>=0||c.at==='orchard'||c.at===council)&&c.has('kinClasp')) add('fold','Fold the road to the surgery',{group,hours:0},()=>{
    c.move(office)
    c.log('The little clasp closes. You step into the familiar warmth of the surgery.')
  })
  if (f.walking&&[office,'green'].includes(c.at)) {
    const dest=c.at===office?'green':office
    add('green','Enter '+c.place(dest).name,{group,hours:0},()=>{
      c.move(dest)
      c.log('The surgery turns on its runners and the place you want is outside the front door.')
    })
  }
  if (ordinary.includes(c.at)&&c.has('kinTable')) add('supper','Return for the travelling supper',{group,
    hint:'Return to the surgery and recover all health.'},()=>{
    c.move(office)
    c.heal(c.maxHp)
    c.log('You lay a hand on the board and draw up a chair. You leave the table thoroughly fed. Nobody has asked you where you’ve been.')
  })
}
function scene(c) {
  if (!Object.hasOwn(places,c.at)) return
  const f=c.f
  if (!f.open) return 'The Travelling Surgery needs a family doctor. Call there to take up the travelling bag.'
  if (c.at===nightRoom) return nightScene(c)
  if (c.at===stores) return storeScene(c)
  if (c.at===archive) return archiveScene(c)
  if (c.at===council) return f.debate?charterScene(f):[roundScene(c),glimpse(c)].filter(Boolean).join('\n')
  if (c.at===extra) return saturdayScene(c)
  if (c.at===office) {
    if (!count(f)) return roster(c).join('\n')||'Take the slate path to the Damson School for a first call, or start with any of the five families. You can keep several appointments open at once.'
    return [
      count(f)+'/15 calls · '+f.fund+' funds · '+f.study+' leaves · '+f.turn+' seasonal turns.',
      ...roster(c),
      !f.search?'Behind the coat something rustles.':f.unlocked?'':search(f),
      f.pact&&count(f)===15&&!f.lastPage?'There are chairs on the road outside. It is time for supper.':'',
    ].filter(Boolean).join('\n')
  }
  return houseScene(c,index(c))
}

function actions(c,add) {
  const f=c.f
  if (!f.open) {
    if (c.at===office) add('bag','Take up the travelling bag',{hint:'Begin five families’ stories. Only the bell at the Round House advances their seasons.'},()=>{
      f.open=true
      f.focus=c.rand(5)
      c.log('A young clerk in a faded jacket is waiting behind the stove. “Doctor Mere went out on the last day of the year. We’re still on that day, in places. Can you take her round?”\n\nHe lifts out a ribbon with four coloured tiles. “Find the time that’s got loose and the thing carrying it. Put the year in an order the patient can live with. Go back later to see what became of them. Els at the school has been asking for you.”')
      pastSupplies(c)
    })
    return
  }
  if (c.at===nightRoom) return nightActions(c,add)
  const i=index(c)
  if (i>=0) {
    drop(c,add,i)
    houseActions(c,add,i)
  }
  if (c.at===stores) storeActions(c,add)
  if (c.at===office) {
    longView(c,add)
    enquiries(c,add)
    officeActions(c,add)
    add('board','Read the round list',{group:'Practice',hours:0},()=>{
      c.log(homes.map((h,j)=>h.name+' · '+h.family+' · '+f.houses[j].files.length+'/3 seen · '+f.houses[j].trust+' trust · '+f.drift[j]+' drift').join('\n')+'\n\nAfter a follow-up train a visitor at 3 trust. Guests who know the roads can help the next house on this list. The last house looks in on the first.')
    })
  }
  if (c.at===archive) archiveActions(c,add)
  if (c.at===extra) onSaturday(c,add)
  if (c.at===council) {
    if (!f.saturday.taken) debate(c,add)
    startSaturday(c,add)
    if (!f.debate) civicActions(c,add)
  }
  witness(c,add)
  shortRoads(c,add,i)
}

function journal(c) {
  const f=c.f
  if (!f.open) return
  const delivery=nightNote(f)+(f.load?'Take the second bag to '+homes[f.load.i].name+'.':'')
  if (f.lastPage||f.saturday.grand&&!roster(c).length) return delivery
  const clues=roster(c)
  if (delivery) clues.push(delivery)
  if (!count(f)) clues.push('Take a first call from the Travelling Surgery off the Yearwood. Try the Damson School.')
  else if (!f.search) clues.push('Examine the coat at the Travelling Surgery.')
  else if (!f.unlocked) clues.push(search(f)||'Open the surgery drawer after seeing three houses and ringing the Round House bell twice.')
  else if (!f.houses[5].files.length) clues.push('Attend Doctor Mere through the surgery drawer.')
  else if (f.saturday.taken) clues.push(glimpse(c)+' Enter from the Round House.')
  else if (!f.pact) clues.push('See the clerk under the table or negotiate a charter at the Round House. A vote needs five households seen ('+aided(f)+') and four seasonal turns ('+f.turn+').')
  else clues.push(count(f)===15?'Hold the travelling supper at the surgery.':'Complete the family books for the travelling supper. '+count(f)+'/15 calls.')
  return clues.join(' ')
}
export default {
  id:'kin',title:'The Travelling Surgery',needs:['path','feast'],
  guide:{at:'orchard',text:'Take the lost doctor’s bag and visit five families living in the wrong seasons.'},
  places,items,init,scene,actions,journal,tests:[...tests,...nightTests],
}
