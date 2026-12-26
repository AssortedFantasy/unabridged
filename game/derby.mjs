// Twelve Towers → derbyRoof. Public milestones derby:first (first win),
// :pea and :souls (titles), :roofs (records), :young and :dynasty (breeding).
// Flight rules shared by all games live in derby/flight.mjs.
import {raceInit,racing,racingScene,openWins} from './derby/racing.mjs'
import {loftInit,loft,loftScene} from './derby/loft.mjs'
import {kettle,kettleScene,kettleInit} from './derby/kettle.mjs'
import {bank,bankScene} from './derby/book.mjs'
// :opened and derbyRing (relay access), :lane/:pasture (ranch partnership),
// :roll and derbyTapes (tenants identified), :inside/:grandstand, :supper.
import {stair,stairScene,stairInit} from './derby/stair.mjs'
// White Flight: :whiteflight and derbyPacket (ranchChalk), :lastcart.
import {nightGate,night,nightScene,flightInit} from './derby/white.mjs'
// :terms (private agreement), :ruling (public), :justice (all hearings).
import {benchScene,hearingsDesk,hearingInit} from './derby/hearings.mjs'
import {tests} from './derby/tests.mjs'

export default {
  id:'derby',title:'The Bells of Oyster Street',
  needs:['ranch'], // cross-replay of the White Flight supply route
  guide:{at:'spire',text:'Ring the bells for every pigeon in the race over Twelve Towers. Raise a family of champions on Oyster Street.'},
  places:{
    derbyRelay:{name:'The White Flight',links:[],desc:'A cinder track on the flat roof over the press box. On the far side of the valley a train stands with its boiler alight.'},
    derbyStair:{name:'The Thirteenth Stair',links:[],desc:'A line of white shells on a dark floor. All the way up the stairs, little hatches through which you can see a lamp or a hand.'},
    derbyRoof:{name:'Oyster Street race roof',links:['spire','derbyLoft','derbyKettle'],desc:'A roof as flat as a table. Four bells stacked in a frame. Down below a man is selling half a cup of hot peas for the price of a song. Every door opens on the same square.'},
    derbyKettle:{name:'The Eel and Abacus',links:[],desc:'A tavern with a long counter and a little window at knee height to take bets from the street below. There are seven Sundays in a week in here.'},
    derbyLoft:{name:'The union pigeon loft',links:[],desc:'The roof of the school kitchen. A deafening rattle of dry peas in a tin. A thousand little blue heads in a thousand little doors.'}
  },
  items:{
    derbySlate:{name:'League clerk’s slate',slot:'tool',traits:{guile:1,lore:2,speech:2},tags:'stone tool',desc:'One side for the race as sworn, the other for the race as run.'},
    derbyPacket:{name:'Roof seed packet',tags:'paper',desc:'The white kernels rattle against each other. Take to the White Drove dog school at Cross Sticks.'},
    derbySleeve:{name:'The relay sleeve',slot:'offhand',traits:{haul:3,wild:1,speed:1},tags:'cloth',desc:'Twenty-four women sewed a single seam.'},
    derbyRing:{name:'Onion’s silver band',value:10,tags:'silver metal',desc:'A boy has drawn the school on the inside. On the outside, tracks of many small feet.'},
    derbyShell:{name:'Oyster lane shell',slot:'charm',traits:{wild:1,speed:1},tags:'shell',desc:'Still wet with chalky milk. The drovers at Cross Sticks know this road.'},
    derbyTapes:{name:'The rent collector’s tapes',slot:'back',traits:{haul:2,focus:1},tags:'cloth',desc:'A knotted piece of tape for every household, all sewn into the same wide belt.'},
    derbyChair:{name:'The twenty-fifth chair',slot:'offhand',traits:{guard:2,heart:2},tags:'wood furniture',desc:'A little stool that unfolds in company. You need never be turned away.'},
    derbyGlass:{name:'Kett’s field glasses',slot:'tool',traits:{sight:3,guile:1},tags:'glass tool',desc:'Focus with your thumbs. You can see the writing on the slips across the street.'},
    derbyPencil:{name:'Bookmaker’s pencil',slot:'hand',traits:{guile:2,focus:2},tags:'wood tool',desc:'On a string with a licence to take bets in Twelve Towers.'},
    derbyCup:{name:'Golden pea cup',tags:'gold luxury',value:20,desc:'The Pea Cup trophy at pigeon scale. Even the handles have little handles.'},
    derbySilks:{name:'All Souls silks',slot:'body',traits:{speed:2,sight:2,wild:1},tags:'silk garment',value:32,desc:'A race jacket in the colours of Oyster Street. A single feather stands straight up from each shoulder.'},
    derbyBand:{name:'Three names ring',slot:'charm',traits:{wild:2,heart:1},tags:'metal',desc:'Red enamel. The names go all the way round.'},
    derbyClock:{name:'Moss’s racing clock',slot:'tool',traits:{focus:3,sight:1},tags:'tool brass',desc:'Within each second another face with another little hand, and another within that.'}
  },
  init:()=>({...raceInit(),...loftInit(),...stairInit(),...kettleInit(),...flightInit(),...hearingInit(),bank:null,bankLast:''}),
  journal(c){
    const f=c.f
    if(f.bank?.last)return 'Settle the Sunday book at the Eel and Abacus in Twelve Towers. '+f.bank.held+' coin in the till.'
    if(f.race)return 'Finish the race from the Oyster Street roof at Twelve Towers.'
    if(f.night)return 'Finish the White Flight at the race roof in Twelve Towers.'
    if(c.has('derbyPacket'))return 'Carry the packet of roof seed to the White Drove dog school at Cross Sticks Stock Farm.'
    if(f.starts&&f.delivered.length<8)return 'Union pigeon loft, Oyster Street at Twelve Towers. '+(f.opened?'Return to the Stair. '+f.delivered.length+'/8 deliveries.':'Ask Moss about the spare ring.')
    if(f.starts&&!f.cups[1])return 'Oyster Street at Twelve Towers. '+(f.tour?'Your cup series awaits you.':openWins(f)<2?'Win two different races to enter the Pea Cup.':f.cups[0]?'Enter All Souls.':'Enter the Pea Cup.')
  },
  scene(c){
    const f=c.f
    if(c.at==='derbyKettle')return f.bench?benchScene(f):f.bank?bankScene(f):kettleScene(c)
    if(c.at==='derbyStair')return stairScene(c)
    if(c.at==='derbyRelay')return nightScene(c)
    if(c.at==='derbyRoof')return racingScene(f)
    if(c.at==='derbyLoft')return f.race?'Your bird is out over the roofs. Finish at the bells first.':loftScene(f)
  },
  actions(c,add){
    if(c.at==='derbyKettle'){
      if(!c.f.bank&&!c.f.kettle)hearingsDesk(c,add)
      if(!c.f.bench){
        if(!c.f.bank)kettle(c,add)
        bank(c,add)
      }
    }
    if(c.at==='derbyRoof'){racing(c,add);nightGate(c,add)}
    if(c.at==='derbyRelay')night(c,add)
    if(c.at==='derbyLoft'){
      if(c.f.starts)add('tostair',c.f.opened?'Enter the Thirteenth Stair':'Ask Moss about the spare ring',{hours:0,group:'Silver band'},()=>{
        c.move('derbyStair');c.log(c.f.opened?'A hand lifts the latch.':'Moss unrolls the band. A white pigeon turns up out of nowhere. Where she stops, a set of little doors appears in the plaster. “Somebody’s been racing home to us,” says Moss.')
      })
      loft(c,add)
    }
    if(c.at==='derbyStair'){
      stair(c,add)
      add('fromstair','Go back to the loft',{hours:0,group:'School'},()=>{c.move('derbyLoft');c.log('A smell of hot bread.')})
    }
  },tests
}

