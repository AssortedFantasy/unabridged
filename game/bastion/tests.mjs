const enter=['go:green','go:woods','go:fell','go:red','go:bastionGlory']
const play=s=>s.trim().split(/\s+/).map(a=>a.includes(':')?a:'bastion:'+a)
const peace=play('take begin aim3 look1 ride spare bell look2 spare look0 ride bell look1 spare peace')
const crown=[peace,play('freestone look1 freepike bell bell board')]
const rout=play('take begin bell bell bell sendstone look1 sendstone bell board')
const hold=play('take fitmill look2 fitkite begin aim3 look1 ride bell dig look2 dig bell ride bell aim2 look1 spare dig bell look2 dig repair bell aim1 look1 spare ride bell look0 repair look2 spare bell')
export default [
  {name:'seven bells',steps:[enter,hold],check:c=>c.done('bastion:whole')&&c.f.lines.every(l=>l.wall>0)},
  {name:'first king',steps:[enter,rout,play('step7 step9 step8 step6 step11 step1 step0 end0')],check:c=>c.done('bastion:fallen')&&c.has('bastionMantle')},
  {name:'birds',steps:[enter,crown,play('step7 step9 step8 step18 step13 step3 step4 end1')],check:c=>c.done('bastion:parley')&&c.has('bastionHeron')},
  {name:'throne',steps:[enter,crown,play('step7 step9 step8 step18 step13 step11 step6 step16 step17 step19 step24 end2')],check:c=>c.has('bastionCrown')},
  {name:'remember',steps:[enter,crown,play('step7 back step7 step9 step8 step18 step13 step11 step6 step16 end3')],check:c=>c.has('bastionHand')},
]
