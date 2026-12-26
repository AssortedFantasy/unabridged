// Glass Marches → mirrorlandShop. mirrorlandLens (offhand) carries the gifts of
// f.council, the source IDs of last year's three-family, fertile villages.
// :birth = first growth, :league = 3 towns, :eddy = whirlpool, :world = 9.
// The surveyor's chain and Friday's bell let travellers cross a dry town road.
import {shop,sea,start,outside,shopScene,boardScene,boardActions} from './mirrorland/board.mjs'
import {forecast,powers} from './mirrorland/year.mjs'
import {keelActions,keelScene} from './mirrorland/keel.mjs'
import {moneyActions,moneyScene,office} from './mirrorland/money.mjs'
import {tests} from './mirrorland/replays.mjs'

export default {
  id:'mirrorland',title:'Nine Fields of Glass',
  guide:{at:'glass',text:'Visit the burnisher. Tilt two suns over a hand-sized country and carry its towns from road to road.'},
  places:{
    [shop]:{name:'The burnisher’s shed',links:['glass'],desc:'A grinding wheel hisses in the wet. Ida stands barefoot in a drift of metal filings. All the mirrors in this room have their faces to the wall.'},
    [sea]:{name:'The nine panes',desc:'The sea lies in the palm of a hand. You can see where the lifeline cuts a trench through the shoals.'}
  },
  items:{
    mirrorlandLens:{name:'Settler’s handglass',tags:'glass silver tool',slot:'offhand',desc:'Wear this to catch new landscapes on the old survey roads, enter the nine panes and borrow one gift from each thriving town. The burnisher can replace it.'},
    mirrorlandRing:{name:'January in a ring',slot:'charm',tags:'silver ring',traits:{focus:2,luck:1},desc:'Turn it over. The scratch you made at New Year’s has just begun to show.'},
    mirrorlandKeel:{name:'Cutter whistle',tags:'brass tool',desc:'In your pack this wakes the ferrymen of every town, even in unlit water.'},
    mirrorlandCoat:{name:'Coat of nine towns',slot:'body',tags:'cloth garment',traits:{guard:2,vigor:8,heart:1},desc:'At least one town has made itself at home in the breast pocket.'}
  },
  init:()=>({...start(),...office()}), bonuses:powers,needs:['mirror'],tests,
  actions(c,add){
    if(c.at!==sea)return outside(c,add)
    boardActions(c,add,forecast(c.f))
    keelActions(c,add)
    moneyActions(c,add)
  },
  scene(c){
    if(c.at===shop)return shopScene(c)
    if(c.at===sea)return keelScene(c)||moneyScene(c)||boardScene(c,forecast(c.f))
  },
  journal(c){
    const f=c.f
    if(!f.country)return
    const goal=!f.year?'Give the pilot a year of weather.':!f.welcome?'Get five families ashore.':!f.heard?'Meet Linnet in council.':
      f.voyage?'Your cutter is waiting under the press.':f.saved.length<4?'Bring the cutter home to B2. Rescues '+f.saved.length+'/4.':
      !f.law?'The king’s ear is waiting. Hear the case in council.':!f.third?'Use the press in council or stage a single voyage with all four prizes.':f.bloom.length+' landscapes in flower so far.'
    return f.country+' · Year '+f.year+'. '+goal+' Wear the handglass on the old survey roads or return to the burnisher’s shed in the Glass Marches.'
  }
}
