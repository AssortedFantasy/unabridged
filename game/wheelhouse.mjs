import {hall,hallText} from './wheelhouse/hall.mjs'
// Rimhaven · the Loose Axle. round = win for coin at every game.
// trim/siege/tell confer the three permanent table reads outside match play.
// dawn = managed a solvent shift, save1/3/5/7/9/11 = rescues, safe = all.
// bond enables matches, prize = first victory. trust/free are historical
// deeds, flags.wheelhouse.charter tracks current ownership of the Prize.
// bench awards the gavel. shade/sponsor are three/six distinct successful
// sporting conditions. sponsor opens a second ship in wheel's Net Loft.
import {tableText,tableActions,page} from './wheelhouse/floor.mjs'
import {games} from './wheelhouse/bank.mjs'
import {officeView,officeActions,nightView,nightActions} from './wheelhouse/watch.mjs'
import {matchView,matchActions} from './wheelhouse/match.mjs'
import {oddsView,odds,result,ticketHint,trackTicket,crossing} from './wheelhouse/odds.mjs'
import {tests} from './wheelhouse/tests.mjs'

export default {
  id:'wheelhouse',needs:['wheel'],title:'The Loose Axle',
  guide:{at:'rim',text:'Board a beached gambling ship. Learn three games and take a shift on the strange sea beneath its tables.'},
  places:{wheelhouseDeck:{name:'The Loose Axle',links:['rim'],desc:'A racing hull on six wooden wheels. A queue of men and women in their shore clothes climbs the gangplank to a low room full of thick yellow light.'}},
  items:{
    wheelhouseShade:{name:'The clerk’s green eyeshade',desc:'Reduces glare on the water. Makes every coin look like a very small piece of cabbage.',slot:'head',traits:{focus:2,sight:2},tags:'cloth glass',value:14},
    wheelhouseGavel:{name:'The gaming gavel',desc:'The retired court clerk’s hammer. Rule on an extra table each shift at the Loose Axle.',slot:'tool',traits:{lore:2,speech:1},tags:'wood hammer tool',value:15},
    wheelhouseLead:{name:'Marra’s sounding lead',desc:'Tallow on the flat end brings back samples from the bottom of any sea.',slot:'tool',traits:{sail:2,focus:1},tags:'lead metal tool',value:12},
    wheelhousePipe:{name:'Whistling clapper',desc:'There’s a little silver tongue in the mouthpiece. It remembers things you never got to say.',slot:'offhand',traits:{speech:2,heart:1},tags:'silver instrument',value:14},
    wheelhouseSeal:{name:'Cal’s seal',desc:'A captain’s ring with the figure of a dog in the stone.',slot:'charm',traits:{sail:2,wild:1},tags:'ring silver gem',value:17},
    wheelhouseBell:{name:'Bell of the last watch',desc:'Warm bronze. It rings for the ones who came home.',slot:'tool',traits:{spirit:2,luck:2},tags:'bronze metal instrument',value:30},
    wheelhouseFlag:{name:'The Prize’s racing silk',desc:'Cut an inch short at the hoist, to show the distance by which the ship escaped her owners.',slot:'back',traits:{speed:2,sail:2},tags:'cloth silk flag',value:24}
  },
  init:()=>({page:'floor',hand:null,k:0,net:0,best:0,played:[],trained:[false,false,false],wins:[0,0,0],bluffs:0,
    opening:null,files:[null,null,null],study:-1,proved:[],lessons:[],
    draft:null,slip:null,rulings:[],bookNet:0,
    night:null,chart:false,saved:[],record:0,shifts:0,claim:false,charter:'',match:null}),
  scene(c){
    if(c.f.slip&&c.at!=='wheelhouseDeck')return trackTicket(c)
    if(c.at!=='wheelhouseDeck')return
    const f=c.f
    if(f.hand)return tableText(c)
    if(f.page==='hall')return hallText(f)
    if(f.page==='book')return oddsView(c)
    if(f.page==='office')return officeView(f)
    if(f.page==='watch')return nightView(c)
    if(f.page==='match')return matchView(f)
    return tableText(c)
  },
  actions(c,add){
    if(c.f.slip&&c.at!=='wheelhouseDeck')return crossing(c,add)
    if(c.at!=='wheelhouseDeck')return
    const f=c.f
    if(f.hand)return tableActions(c,add)
    if(f.page==='match')return matchActions(c,add)
    if(f.page==='watch')return nightActions(c,add)
    if(f.page==='hall')return hall(c,add)
    if(f.page==='book')return odds(c,add)
    if(f.page==='office'){
      if(f.claim&&!f.chart)add('match','Face the owner of the Prize',{hours:0,hint:'Three games for the charter. No coin required.'},()=>page(c,'match','The owner comes in through the door of the clock.'))
      return officeActions(c,add)
    }
    tableActions(c,add)
    if(f.page==='floor')add('hall','Visit the gaming bench',{hours:0,hint:'Appeal three old cases or replay your own deals with the cards exposed.'},()=>page(c,'hall','A row of very old men in very high chairs. The clerk keeps a small ladder.'))
    if(f.page==='floor'&&c.state.flags.wheel)add('odds','Visit the Wheel Yard bookmaker',{hours:0,hint:'Back your next single heat or fishing run. Combine conditions for higher returns.'},()=>page(c,'book','A thin man lifts the flap at the end of the counter for you.'))
    if(f.page==='floor'&&f.played.length>=2)add('office','See Vale in the counting room',{hours:0,hint:'Manage the house on a six-bell watch.'},()=>page(c,'office','Vale lifts a corner of the carpet. You look down into deep water. A sailor in white trousers floats past, quite alive, holding on to a hat.'))
  },
  after:result,
  journal(c){
    const f=c.f
    let s=''
    if(f.hand)s='Finish '+games[f.hand.k]+'.'
    else if(f.night)s='Return to your shift. Float '+f.night.bank+' · '+f.night.deck.length+' bells left.'
    else if(f.match)s='Finish the match for the Prize.'
    else if(f.played.length>=2&&!f.charter)s=f.claim?'Face the owner at the counting room.':f.saved.includes(11)&&f.saved.length>=3?'Stand surety for four shells at 6.':'Manage a shift. Find the articles at 11 and save two others.'
    else if(f.charter&&f.saved.length<6)s='Passengers still missing at the odd buoys.'
    if(f.slip)s+=(s?' ':'')+'Ticket · '+ticketHint(f.slip)
    if(s)return 'Rimhaven · the Loose Axle. '+s
  },
  tests
}
