const enter=['go:green','go:woods','go:fell','go:red','go:bastionGlory']
const play=s=>s.trim().split(/\s+/).map(a=>a.includes(':')?a:'bastion:'+a)
const peace=play('take begin aim3 look1 ride spare bell look2 spare look0 ride bell look1 spare peace')
const crown=[peace,play('freestone look1 freepike bell bell board')]
const avar=[crown,play('step7 step9 step8 step18 step13 step11 step6 step16 end3')]
const kennel=['go:red','go:glass','go:siegeHush']
const calls=(k,s)=>['siege:course'+k,...s.split('').map(n=>'siege:blow'+n)]
const school=[calls('straw','000222'),calls('latch','00013222')]
const car=play('prints mountkite rack2 mountchoir roll car0 car0 shoot car0 car0 shoot shoot yield0 yield1 roll car0 car0 shoot car0 shoot car2 car2 shoot car2 shoot roll car0 car0 shoot car0 shoot shoot crewbread car1 car2 creworgan shoot shoot shoot yield8 treaty0')
const rout=play('take begin bell bell bell sendstone look1 sendstone bell board')
const hold=play('take fitmill look2 fitkite begin aim3 look1 ride bell dig look2 dig bell ride bell aim2 look1 spare dig bell look2 dig repair bell aim1 look1 spare ride bell look0 repair look2 spare bell')
export default [
  {name:'Empty the cellars before the ford',steps:[enter,
    play('take begin bell bell bell lift sendpike bell look1 lift sendpike bell look2 lift sendpike bell sendstone look0 sendstone bell board'),
    play('step7 step9 step8 step18 step13 step11 step6 step16 end3 prints roll crewodo creworgan')],
    check:c=>c.done('bastion:fallen')&&!c.f.stock&&c.f.lines.every(l=>l.saved&&!l.trapped)&&c.f.warn.every(v=>!v)&&c.f.car.left===3},
  {name:'A heron flies over the lift',steps:[enter,play('take begin bell bell bell lift sendwing bell')],
    check:c=>c.f.lines[0].lost&&c.f.lines[0].trapped&&!c.f.lines[0].saved},
  {name:'Three roads from Glory',steps:[enter,avar,car,
    play('firstk pairkm go:red go:glass build firstq pairqo go:red build firstb pairfb go:red go:fell build')],
    check:c=>c.done('bastion:walks')&&c.done('bastion:double')&&c.has('bastionKerchief')&&c.has('bastionHalf')},
  {name:'Two signals at home',steps:[enter,avar,car,
    play('firstq pairqf cancel firstq pairqo go:red build firstm pairmf go:red build firstk pairkb go:red build loaves'),
    kennel,school,'siege:partnerpeg','go:glass','go:ruin','go:pass','go:market','go:green','deeds:office','deeds:view','deeds:trust','siege:look','siege:begin'],
    check:c=>c.done('bastion:pipe')&&c.state.flags.siege.game.hound.n===8&&c.state.flags.siege.game.bird.left===2&&c.has('bread',4)},
  {name:'Tin at the curtain',steps:[enter,kennel,school,'siege:partnertin','go:glass','go:red','go:bastionGlory',play('take begin hound1')],
    check:c=>!c.f.lines[1].army.length&&c.f.lines[0].army[1].k==='stone'},
  {name:'The kennels under Glory',steps:[enter,avar,kennel,school,calls('crown','00021220010')],
    check:c=>c.done('siege:whelps')&&c.has('siegeLitter')},
  {name:'A flight on the night watch',steps:[enter,avar,'go:red','go:fell','go:woods','go:green','deeds:office','deeds:view','deeds:trust','siege:look','siege:begin','siege:bird','siege:flag9'],
    check:c=>c.state.flags.siege.game.bird.at===9},
  {name:'the winter exchange',steps:[enter,avar,car],check:c=>c.has('bastionMirror')&&c.f.sworn===3&&c.done('bastion:winter')},
  {name:'withdraw',steps:[enter,avar,play('prints roll car0 car4 toggle0 shoot withdraw roll')],check:c=>c.f.car.turn===1&&c.f.car.face===0&&!c.f.car.hold[0]},
  {name:'seven bells',steps:[enter,hold],check:c=>c.done('bastion:whole')&&c.f.lines.every(l=>l.wall>0)},
  {name:'Turn the Minster on the saw mill',steps:[enter,hold,play('sendstone look1 freeram bell bell tocsin freepike bell flour board')],
    check:c=>c.done('bastion:crown')&&c.f.lines[0].spent&&c.f.lines[1].spent&&!c.f.lines[2].guard},
  {name:'The whole flight',steps:[enter,play('take begin bell bell bell look2 sendstone bell flock')],
    check:c=>c.f.warn.every(w=>w==='warned')},
  {name:'first king',steps:[enter,rout,play('step7 step9 step8 step6 step11 step1 step0 end0')],check:c=>c.done('bastion:fallen')&&c.has('bastionMantle')&&c.f.lines.every(l=>l.trapped)},
  {name:'birds',steps:[enter,crown,play('step7 step9 step8 step18 step13 step3 step4 end1')],check:c=>c.done('bastion:parley')&&c.has('bastionHeron')},
  {name:'throne',steps:[enter,crown,play('step7 step9 step8 step18 step13 step11 step6 step16 step17 step19 step24 end2')],check:c=>c.has('bastionCrown')},
  {name:'remember',steps:[enter,crown,play('step7 back step7 step9 step8 step18 step13 step11 step6 step16 end3')],check:c=>c.has('bastionHand')},
]
