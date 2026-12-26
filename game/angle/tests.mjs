const chair=['go:green','go:market','go:quay','go:angChair','angle:begin']
const play=s=>s.split(' ').map(k=>k.includes(':')||k==='spin'||k==='rest'||k==='wait'?k:'angle:'+k)
const ring=play('pagecast hookcork wind true down')
const soup=[chair.slice(0,2),'buy:herb',chair.slice(2),play('pagecast hooktie draw true wind')]
const screw=[chair,play('go:angWheel go:angHands go:angFold go:angEye pagefolk screw back pagecast pagestyle settunnel pagecast pageread guidefloe')]
export default [
  {name:'Wade the fast seam in clothes from the creel',steps:[
    play('go:green spin spin go:market buy:rope buy:rope buy:oil buy:oil go:quay go:angChair begin'),
    play('pagecast hooktie true draw wind ice pagecast hookcork true wind ice pageboard picktie cookfillet pickcork cookglue back rest'),
    play('pagecast hooktie true draw wind ice pageboard picktie cookfillet sewangWader sewangApron sewangNeedle back wear:angWader'),
    play('pagecast pagestyle buildstakes setford go:angWheel go:angHands go:angFold pagefolk light oil back pagecast hookslip true free')],
    check:c=>c.hp===c.maxHp&&c.f.freed.slip===1&&c.has('angApron')&&c.has('angNeedle')&&!c.has('angSkin')&&!c.has('angBone')},
  {name:'The kite clears the bed after a deep cast',steps:play('go:green spin spin go:market buy:ore buy:rope buy:cloth buy:wood go:quay go:angChair begin pagebox kitfly fitp pagecast pagestyle buildkite buildstakes back pagecast hooktie cut pagecast pagestyle setkite pagebox record0 back pagecast pagestyle setshore pagebox recall0 pagecast hookcork soar free'),
    check:c=>c.f.cast==='kite'&&c.f.freed.cork===1&&c.f.book.cork.len===24},
  {name:'Thaw chart remembers the ice screw',steps:screw,check:c=>c.state.log.at(-1).text.includes('ice screw')},
  {name:'A shelf ice catch in Thaw',steps:[screw,play('back pagecast hookfloe true lift draw draw free')],check:c=>c.f.freed.floe===1&&c.day===1},
  {name:'Bellman rises at dawn in the bowl',steps:play('go:green spin spin spin go:market buy:gem buy:oil buy:fish go:quay go:angChair begin pagebox kitfly fitl pagecast pagestyle buildmirror setmirror rest pagecast pageread guidebellman back pagecast hookbellman true true wind lift free'),
    check:c=>c.f.freed.bellman===1&&c.time===6},
  {name:'A wooden decoy takes the place of a spoon',steps:play('go:green go:market buy:wood buy:wood buy:ore buy:oil go:quay go:angChair begin pagecast pagestyle builddecoy setbait pagecast hookpurser true draw lift wind free'),
    check:c=>!c.has('oil')&&c.f.fly==='w'&&c.f.freed.purser===1},
  {name:'A mixed lot for the wholesale smoke shed',steps:[chair.slice(0,2),'buy:wood','buy:salt','buy:fish',chair.slice(2),
    play('pagecast hookcork wind true ice go:quay go:market exchange:enter exchange:browse exchange:list0 exchange:inspectexCure exchange:pairfish_fish_angWholecork')],
    check:c=>c.count('exCure')===2&&!c.has('angWholecork')&&!c.has('fish')&&!c.has('wood')&&!c.has('salt')},
  {name:'Smoked fish on the road',steps:[chair.slice(0,2),'buy:wood','buy:salt',chair.slice(2),
    play('pagecast hookcork wind true ice pageboard pickcork cooksmoke back pagecast pagestyle setford pagecast hooktie cut go:quay kipper')],
    check:c=>c.hp===c.maxHp&&c.has('angBone')&&!c.has('angKipper')},
  ...[true,false].map(direct=>({name:'Ferry soup from the '+(direct?'net':'creel'),steps:[soup,direct?[]:play('ice pageboard picktie'),'angle:cooksoup'],
    check:c=>c.f.soup===1&&c.f.book.tie.n===1&&c.f.empty.tie>c.hour&&!c.has('angWholetie')&&!c.has('fish')&&!c.has('herb')&&c.has('bread',4)&&c.count('coin')===18})),
  {name:'On the closing bell',steps:[chair,play('pageleague race rest'),Array(7).fill('wait'),play('pagecast hookcork true draw free')],check:c=>c.hour===c.f.match.end&&c.f.match.scores.cork===c.f.book.cork.len},
  {name:'One cast too late',steps:[chair,play('pageleague race rest rest pagecast hookcork true draw free')],check:c=>c.f.book.cork.n===1&&!c.f.match.scores.cork},
  {name:'Run forecast after the lift closes',steps:[chair,play('go:angWheel pagefolk lift back pageread track')],check:c=>c.state.log.at(-1).text.includes('Chair held')},
  {name:'Bone, blade and fly',steps:[chair,play('pagecast hookcork wind true ice pageboard pickcork cookfillet')],check:c=>c.has('fish')&&c.has('angBone')&&!c.has('angWholecork')},
  {name:'Joint title and the wedding boats',steps:[chair,play('go:angWheel pagefolk wheel grind20 grind00 grind20 grind10 grind10 grind10 pond bread race go:angHands pagefolk loop stroke0 stroke0 stroke0 stroke1 stroke2 stroke3 stroke3 stroke3')],check:c=>c.f.gate==='race'&&c.f.bride&&c.f.rod==='ferry'},
  {name:'Lantern crossing and a bell at sea',steps:[chair,play('go:angWheel go:angHands go:angFold pagefolk light hoof01 hoof00 hoof23 hoof11 hoof01 go:angEye pagefolk startclock go:angFold go:angHands go:angWheel go:angChair go:angWillow go:angCup go:angSalt go:angTongue pagefolk chime')],check:c=>c.done('angle:flock')&&c.done('angle:source')&&c.f.rod==='minute'},
  {name:'Four buckets above the black water',steps:[chair,play('go:angWillow go:angCup pagefolk sound pipe00 pipe02 pipe11 pipe02 pipe00 pipe02')],check:c=>c.f.siphon},
  {name:'Elm and the missing star',steps:play('go:green spin spin go:market buy:ink buy:ink buy:oil buy:salt go:quay go:angChair begin pagefolk sack send3 send1 back pagebox kitfly fitd go:angWillow go:angCup go:angSalt pagecast hookmail low wind true lift free go:angCup go:angWillow go:angChair pagefolk letter go:angWillow go:angCup go:angSalt pagefolk hat ink back pagebox kitfly fits go:angTongue rest wait wait wait pagecast hooksail lift brace true low free pagefolk spar face0 face1 face2 face2 go:angSalt go:angCup go:angWillow go:angChair pagefolk home'),check:c=>c.done('angle:post')&&c.has('angMoon')},
  {name:'Perch reappears at sea',steps:[chair,ring,play('rest go:angWillow go:angCup go:angSalt go:angTongue pagecast ringcork true draw free')],check:c=>c.has('angCompass')},
  {name:'Four ribbons on a worm',steps:[chair,
    play('pageleague race pagecast hooktie draw true wind free go:angWheel pagecast hookmallet wind lift free go:angHands pagecast hookhinge draw true wind free pageleague finish'),
    play('pageleague next race pagecast hookbuttons draw wind free go:angWheel pagecast hookmallet true wind free go:angChair pagecast hookcork true wind free go:angWillow pagecast hooktusk low true wind free go:angChair go:angWheel go:angHands go:angFold pagecast hookslip wind true free pageleague finish'),
    play('pageleague next race pagecast hookslip wind true free go:angEye pagecast hookpin draw wind free go:angFold go:angHands pagecast hookbuttons wind true free pageleague finish'),
    play('pageleague next race pagecast hookbuttons wind free go:angWheel pagecast hookmallet true wind free go:angChair pagecast hooktie wind true free pagecast hookcork draw draw free go:angWillow pagecast hooktusk true wind free go:angCup pagecast hooklamp draw draw free pageleague finish'),
  ],check:c=>c.done('angle:champion')&&c.f.ribbons.length===4&&c.has('angBell')},
  {name:'Lure and outfit survive a cut line',steps:[chair,play('pagebox kitfly fitd pagebox record0 back pagecast hookprayer wait')],check:c=>!c.f.battle&&c.f.rigs[0].fly==='d'},
]

