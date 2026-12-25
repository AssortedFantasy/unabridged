const chair=['go:green','go:market','go:quay','go:angChair','angle:begin']
const play=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'angle:'+k)
const ring=play('pagecast hookcork wind true down')
export default [
  {name:'Perch reappears at sea',steps:[chair,ring,play('rest go:angWillow go:angCup go:angSalt go:angTongue pagecast ringcork')],check:c=>c.f.battle.tag&&c.f.battle.len>c.f.tags.cork.len},
  {name:'Thaw ribbon on a worm',steps:[chair,play('pageleague race pagecast hooktie draw draw give true wind free go:angWheel pagecast hookmallet wind lift free go:angHands pagecast hookhinge draw true wind free pageleague finish')],check:c=>c.done('angle:ribbon0')&&c.f.ribbons.length===1},
  {name:'Lure and outfit survive a cut line',steps:[chair,play('pagebox kitfly fitd pagebox record0 back pagecast hookprayer wait')],check:c=>!c.f.battle&&c.f.rigs[0].fly==='d'},
]
