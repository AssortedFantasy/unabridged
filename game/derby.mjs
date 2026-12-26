// Twelve Towers → derbyRoof. Public milestones derby:first (first win),
// :pea and :souls (titles), :roofs (records), :young and :dynasty (breeding).
// Flight rules shared by all games live in derby/flight.mjs.
import {raceInit,racing,racingScene,openWins} from './derby/racing.mjs'
import {loftInit,loft,loftScene} from './derby/loft.mjs'
import {kettle,kettleScene,kettleInit} from './derby/kettle.mjs'
import {bank,bankScene} from './derby/book.mjs'
import {tests} from './derby/tests.mjs'

export default {
  id:'derby',title:'The Bells of Oyster Street',
  guide:{at:'spire',text:'Ring the bells for every pigeon in the race over Twelve Towers. Raise a family of champions on Oyster Street.'},
  places:{
    derbyRoof:{name:'Oyster Street race roof',links:['spire','derbyLoft','derbyKettle'],desc:'A roof as flat as a table. Four bells stacked in a frame. Down below a man is selling half a cup of hot peas for the price of a song. Every door opens on the same square.'},
    derbyKettle:{name:'The Eel and Abacus',links:[],desc:'A tavern with a long counter and a little window at knee height to take bets from the street below. There are seven Sundays in a week in here.'},
    derbyLoft:{name:'The union pigeon loft',links:[],desc:'The roof of the school kitchen. A deafening rattle of dry peas in a tin. A thousand little blue heads in a thousand little doors.'}
  },
  items:{
    derbyGlass:{name:'Kett’s field glasses',slot:'tool',traits:{sight:3,guile:1},tags:'glass tool',desc:'Focus with your thumbs. You can see the writing on the slips across the street.'},
    derbyPencil:{name:'Bookmaker’s pencil',slot:'hand',traits:{guile:2,focus:2},tags:'wood tool',desc:'On a string with a licence to take bets in Twelve Towers.'},
    derbyCup:{name:'Golden pea cup',tags:'gold luxury',value:20,desc:'The Pea Cup trophy at pigeon scale. Even the handles have little handles.'},
    derbySilks:{name:'All Souls silks',slot:'body',traits:{speed:2,sight:2,wild:1},tags:'silk garment',value:32,desc:'A race jacket in the colours of Oyster Street. A single feather stands straight up from each shoulder.'},
    derbyBand:{name:'Three names ring',slot:'charm',traits:{wild:2,heart:1},tags:'metal',desc:'Red enamel. The names go all the way round.'},
    derbyClock:{name:'Moss’s racing clock',slot:'tool',traits:{focus:3,sight:1},tags:'tool brass',desc:'Within each second another face with another little hand, and another within that.'}
  },
  init:()=>({...raceInit(),...loftInit(),...kettleInit(),bank:null,bankLast:''}),
  journal(c){
    const f=c.f
    if(f.race)return 'Finish the race from the Oyster Street roof at Twelve Towers.'
    if(f.starts&&!f.cups[1])return 'Oyster Street at Twelve Towers. '+(f.tour?'Your cup series awaits you.':openWins(f)<2?'Win two different races to enter the Pea Cup.':f.cups[0]?'Enter All Souls.':'Enter the Pea Cup.')
  },
  scene(c){
    const f=c.f
    if(c.at==='derbyKettle')return f.bank?bankScene(f):kettleScene(c)
    if(c.at==='derbyRoof')return racingScene(f)
    if(c.at==='derbyLoft')return f.race?'Your bird is out over the roofs. Finish at the bells first.':loftScene(f)
  },
  actions(c,add){
    if(c.at==='derbyKettle'){
      if(!c.f.bank)kettle(c,add)
      bank(c,add)
    }
    if(c.at==='derbyRoof')racing(c,add)
    if(c.at==='derbyLoft')loft(c,add)
  },tests
}

