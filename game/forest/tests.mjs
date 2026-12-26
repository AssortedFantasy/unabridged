export const start=['go:green','go:vine','go:steppe','go:sun','go:jade','go:forestRoot']
export const route=str=>str.split(' ').map(id=>id.includes(':')?id:'forest:'+id)
export const bell=[start,route('tag up1 pipes fork1 set1x2 up3 knock')]
const ask=[bell,route('news home prints')]
const choir=route('hold pipes fork2 set2x1 pulse')
const raised=[start,choir,route('up2 sleep sleep home hold up1 pipes fork1 set1x2 up3 knock dive swim2 swim5 stops swim7 haul0 swim8 swim6 swim9 haul1 bail')]
const roots='look pickWillow barge pole deck pot potWillow returnFerry rootTofen rootToquay rootTofen deck bed0 cutDeck returnFerry rootToquay rootTofen rootToquay rootTofen next rootTojade'.split(' ').map(k=>'flora:'+k)
const school='look pickWillow barge pole deck pot potWillow returnFerry trial sign rootTovine rootToruin rootTogreen rootTowoods next rootTofen rootToquay rootTofen next rootTojade'.split(' ').map(k=>'flora:'+k)
export default [
  {name:'wreck raised by hand',steps:[bell,route('wear:forestMask pipes fork0 set0x6 dive swim2 swim5 swim8 swim10 dive swim9 tow1 swim6 swim3 bail dive swim2 swim5 swim8 swim10 dive swim7 tow0 swim8 quiet swim6 quiet swim3 repair')],check:c=>c.f.fate==='pier'&&!c.f.organ&&!c.has('floraBarge')},
  {name:'a whole school line in the rain',steps:['go:green','go:market','go:quay',school,'go:forestRoot',bell[1],route('pipes fork2 set2x0 dive swim1 swim5 swim8 pith swim10 launch strokef2 strokef3 strokef1 strokef3 strokef2 strokef3 strokef3 drop home go:jade flora:look flora:barge flora:deck flora:airRoof flora:returnFerry flora:liftSky flora:seedSky0 flora:downSky')],check:c=>c.done('flora:shower')&&c.state.flags.flora.sites.woods.wild.includes('Willow')},
  {name:'return of the brood',steps:[bell,route('dive swim1 swim4 hatch bail pulse recall hold pulse beds keep0 close pulse pulse')],check:c=>c.has('forestLaunch')&&c.f.young[0]===3&&c.has('forestSeed')},
  {name:'a barge in both directions',steps:['go:green','go:market','go:quay',roots,'go:forestRoot',bell[1],route('dive swim1 swim4 swim7 haul0 swim8 pith swim10 drop home go:jade flora:look flora:barge flora:deck flora:airRoof flora:returnFerry flora:liftSky flora:seedSky0 flora:downSky')],check:c=>c.at==='jade'&&c.f.moor[0]===3&&c.state.flags.flora.sites.jade.wild.includes('Willow')},
  {name:'six-stream car',steps:[ask,route('pipes fork0 set0x6 pipes fork1 set1x6 lift supper')],check:c=>c.at==='forestBell'&&c.f.family==='lift'&&c.has('forestComb')},
  {name:'glass car',steps:[ask,route('up2 beds skim close home basket')],check:c=>c.f.family==='box'},
  {name:'single-stream scent',steps:[start,route('fish up1 lure3 up3 knock')],check:c=>c.f.open},
  {name:'cross to Ink',steps:[start,route('up1 up4 ink down2 sleep up5')],check:c=>c.has('forestLung')&&c.has('forestSeed')},
  {name:'five singers',steps:[start,choir],check:c=>c.f.choir},
  {name:'living pier',steps:[raised,route('dive swim3 survey repair cross')],check:c=>c.f.fate==='pier'&&c.at==='forestBell'&&c.has('forestVest')},
  {name:'sapling over two dives',steps:[raised,route('dive swim3 tow2 swim0 dive tow2 swim1 swim4 plant bail dive swim3 repair sail4 swim1 dock bail dive swim1 swim4 swim7 swim10 sail1')],check:c=>c.f.fate==='ship'&&c.has('forestSextant')&&c.f.diving.at===1&&c.f.diving.air===7},
  {name:'pardon',steps:[bell,route('dive swim2 swim6 tow3 swim8 swim10 read drop home up2 up5 pardon')],check:c=>c.at==='forestSun'&&c.has('forestRudder')},
  {name:'single tow',steps:[bell,route('pipes fork2 set2x0 dive swim1 swim4 swim7 swim10 launch strokef2 strokef3 strokef1 strokef3 strokef2 strokef3 strokef3 rainwoods')],check:c=>c.f.perfect&&c.at==='woods'},
  {name:'sawfish cut',steps:[bell,route('dive swim1 swim4 swim7 tow0 swim8 swim5 bail')],check:c=>c.f.moor[0]===8}
]
