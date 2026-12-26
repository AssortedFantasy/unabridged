const join=['go:green','go:steelPost','steel:join']
const play=line=>line.trim().split(/\s+/).filter(Boolean).map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'steel:'+k)
const rat=play('look findrat fight actstep actknife0 actknife0 actknife0 kill')
function lesson(k,id){return play('school shop buy'+id+' wear:'+id+' schools study'+k+' drill drill drill close go:green')}
const trained=[join,lesson('bow','steelBow')]
const rats=[trained,play('look findrat fight actbow3 kill rest look findrat fight actbow3 kill rest')]
const hunt=(id,route,turns)=>{
  const roads=route?route.split(' ').map(s=>'go:'+s):[]
  return [play('blood rest go:green'),roads,play('look find'+id+' fight '+turns),
    ...(route?[['steel:spare',...roads.slice(0,-1).reverse(),'go:green','go:steelPost']]:[])]
}
const road=[rats,play('go:steelPost school shop buysteelBoss wear:steelBoss close wear:steelBadge'),
  hunt('inker','market','actbow3 actcover actbow3 actcover actbow3'),
  hunt('jar','market pass ruin','actbow0 actcover actaway actbow3 actbow0 actbow3'),
  hunt('gate','market quay','actbow3 actbow2 actbow0'),
  hunt('maker','market pass mine','actbow3 actbow0 actcover actbow3'),
  hunt('bailiff','market pass','actbow3 actcover actbow3 actbow2 actbow3 gear actcoal'),
  play('bounties vowmercy close'),
  hunt('road','','actbow3 actbow1 actcover actbow1 gear actcoal actcover actbow1')]
export default [
  {name:'Teach the velvet shot',steps:[join,play('bounties writ3 close'),lesson('bow','steelBow'),play('go:woods go:fell go:red go:frost look findstag fight anatomy target3 actbow3 actfocus actbow3 actfocus actbow3 spare go:red go:fell go:woods go:green go:steelPost bounties lessonblue aidblue')],check:c=>c.f.bounties===1&&!c.f.writ&&c.f.rep.blue===1&&c.f.aid==='blue'},
  ...[
    ['sword','Back','actsword1'],['axe','Adze','actaway actaxe2'],['spear','Lance','actspear1'],
    ['hammer','Maul','actaway acthammer3'],['hand','Cestus','actaway acthand1'],
    ['chain','Flail','actaway actchain0'],['staff','Crook','actaway actstaff2'],
  ].map(([k,id,turns])=>({name:'first field credit · '+k,steps:[join,lesson(k,'steel'+id),play('look findrat fight '+turns+' kill')],check:c=>c.f.practised[k]===4})),
  {name:'green rat',steps:[join,'wear:knife','go:green',rat],check:c=>c.f.wins===1&&c.has('steelFur')},
  {name:'low tackle holds until the wrist lock',steps:[join,lesson('hand','steelCestus'),play('go:woods look findpig fight actstep acthand1 acthand2')],
    check:c=>c.hp===6&&c.f.bout.notes.includes('Enemy stunned.')&&!c.f.bout.foe.pin},
  {name:'boar feints past a repeated counter',steps:[join,lesson('sword','steelBack'),play('go:woods look findpig fight actsword1 actsword1')],
    check:c=>c.f.bout.feint&&!c.f.bout.retort&&c.hp===10},
  {name:'cover disguises a fresh counter',steps:[join,lesson('sword','steelBack'),play('go:woods look findpig fight actsword1 actsword1 actcover actsword1')],
    check:c=>!c.f.bout.feint&&c.f.bout.retort===5},
  {name:'bind after a parry stays in contact',steps:[join,play('school shop buysteelBack wear:steelBack schools studysword drill drill drill branch close go:green go:market go:quay go:free look findband fight actstep actsword1 actsword5')],
    check:c=>c.f.bout.notes.includes('Enemy stunned.')&&Math.abs(c.f.bout.them-c.f.bout.you)===1},
  {name:'a fresh claw has no wound to exploit',steps:[join,play('school wear:knife studyknife drill drill drill close go:green go:market go:quay go:coast look findcrab fight actstep anatomy target1 actknife3')],
    check:c=>c.f.bout.parts[0].hp===5&&c.f.bout.parts[0].max===7},
  {name:'first bow proof',steps:[trained,play('look findrat fight anatomy target1 actbow3 kill')],check:c=>c.f.proofs.bow.feat},
  {name:'step out of hoarfrost',steps:[join,play('go:green go:market go:pass go:high look findstag fight actstep')],check:c=>c.hp===20&&c.f.bout.ground[1]==='frost'&&!c.f.bout.self.pin},
  {name:'cut the velvet',steps:[trained,play('go:market go:pass go:high look findstag fight anatomy target3 actbow3 actfocus actbow3 actfocus actbow3 kill')],check:c=>c.hp===20&&c.has('steelAntler')},
  {name:'the dead on the road',steps:[join,play('go:green go:woods look findpig fight actrest actrest actrest')],check:c=>c.f.grave.at==='woods'&&c.at==='inn'&&!c.f.bout},
  {name:'a grave holds your last two coins',steps:[join,play('school shop buysteelBow buysteelCrook close go:green go:woods look findpig fight actrest actrest actrest')],check:c=>c.f.grave.coins===2&&!c.has('coin')},
  {name:'a joiner’s stake is not a bow shot',steps:[play('path:past path:pastmill path:traincraft path:takejoin'),trained,play('look findrat fight actvocation kill')],check:c=>c.f.wins===1&&c.f.practised.bow===3&&!c.f.proofs.bow},
  {name:'recover a grave',steps:[join,play('go:green go:woods look findpig fight actrest actrest actrest rest go:green go:steelPost'),lesson('bow','steelBow'),
    play('go:woods look findrevenant fight anatomy target2 actbow3 actbow2 gear actcoal actaway actbow2 actbow0 actbow2 actbow0 kill')],check:c=>c.has('steelWake')&&c.done('steel:return')&&!c.f.grave},
  {name:'no oath money for rats',steps:[trained,play('go:steelPost bounties vowclean close go:green look findrat fight actbow3 spare rest look findrat fight actbow3 spare')],check:c=>c.f.kept===0&&c.f.honour===2&&c.f.oath==='clean'},
  {name:'released by a smuggler',steps:[play('path:past path:pastcell path:trainguile path:takesalt'),join,'steel:memory',lesson('bow','steelBow'),play('go:market go:quay go:free look findband fight actvocation gear actcoal actbow3 spare')],check:c=>c.done('steel:legacy')&&c.has('steelLedger')},
  {name:'lessons require new prey',steps:[rats,play('look findrat fight anatomy target1 actbow3 actbow0 kill')],check:c=>c.f.practised.bow===5&&c.f.proofs.bow.kinds.length===1&&c.f.proofs.bow.feat},
  {name:'No grave preserves a surrender',steps:[join,play('school shop buysteelCestus wear:steelCestus schools studyhand drill drill drill branch close go:green look findrat fight actaway acthand1 spare go:steelPost look findcur fight actaway acthand1 acthand0 spare go:green look findrat fight actaway acthand1 spare')],check:c=>c.count('steelFur')===1},
  {name:'the lost host and two ranks on one proof',steps:[road,play('endraise rest go:woods look findpig fight anatomy target2 actbow3 actbow0 kill')],check:c=>c.f.kept===1&&c.done('steel:raise')&&c.has('steelFang')&&c.done('steel:bow')&&c.count('steelBraid')===1},
  {name:'the cutting stroke',steps:[road,'steel:endsever'],check:c=>!c.f.kept&&c.f.infamy===1&&c.done('steel:sever')&&c.has('steelDivide')},
]
