// Score scripts pull Red directions, 0–5 in stone.mjs order.
export const entry=['go:green','go:market','go:pass','go:ruin','go:crypt1A1','crypt:flights']
const pulls=s=>[...s].map(k=>'crypt:bellStep'+k)
export const score=(i,s)=>['crypt:flight'+i,...pulls(s),'crypt:cadence']
export const tour=[...entry,...['00222010032','00321','122121132','331123230322100','010022230012','14200334421'].flatMap((s,i)=>score(i,s))]
export const duetTests=[
 {name:'Iss takes the archive over a propped bridge',steps:[['go:green','go:woods','wood','go:green','go:inn'],tour,
   'back works side5 dig back go2 go5 go1 underJaw jawProp jawFire bear0 crossJaw1 bear0 crossJaw0 bear3 crossJaw5 bear1 crossJaw1 bear0 crossJaw2 bear0 crossJaw0 bear0 crossJaw4 takeBreath bear0 crossJaw0 bear0 crossJaw1 braceJaw'.split(' ').map(id=>'crypt:'+id)],
   check:c=>c.done('crypt:wholeJaw')&&c.done('crypt:plans')&&c.has('cryptSnail')},
 {name:'Survive the wet end on a second expedition',steps:[entry,score(0,'00222010032'),'crypt:back','crypt:go1',Array(6).fill(['crypt:echoStep9','crypt:echoStep1']),entry.slice(0,-1),'crypt:go1','crypt:echoStep9'],check:c=>c.f.losses===1&&c.at==='crypt1B3'&&c.hp===7&&c.f.turn===15},
 {name:'Last fares on both lines',steps:[tour,
   ['back','go2','go5','go1','underJaw','bear0','crossJaw3','bear0','crossJaw0','bear0','crossJaw2','bear0','crossJaw0','bear0','crossJaw1','braceJaw','night'].map(k=>'crypt:'+k),
   ['2204410133','001145452233'].map((s,i)=>['crypt:coach'+i,...[...s].map(k=>'crypt:fare'+k),'crypt:payCoach'])
 ],check:c=>c.done('crypt:allFares')&&c.has('cryptRingCoach')},
 {name:'My stair to the kitchen',steps:[tour,['back','go1','map','zone0','row0','pin0','flights','ownStair',
   'holdFile1','bellStep0','holdFile1','bellStep3','holdFile0','bellStep2','holdFile0','bellStep1','holdFile0','bellStep2','holdFile0','bellStep2',
   'cadence','back','echoStep0'].map(k=>'crypt:'+k)],check:c=>c.done('crypt:arch')&&c.at==='crypt1A1'},
 {name:'Six across on a single breath',steps:['go:green','go:market','buy:wood','go:pass','go:ruin',tour.slice(4),
   ['back','go2','go5','go1','underJaw','jawFire','bear0','crossJaw3','takeBreath','bear0','crossJaw0','bear0','crossJaw5','bear0','crossJaw0','bear0','crossJaw4','bear0','crossJaw0','bear0','crossJaw2','bear0','crossJaw0','bear0','crossJaw1','braceJaw'].map(k=>'crypt:'+k)],check:c=>c.done('crypt:wholeJaw')&&c.has('cryptPeg')&&c.has('cryptSnail')},
 {name:'The singers in the stone',steps:tour,check:c=>c.done('crypt:flights')&&c.done('crypt:refrain')&&c.has('cryptBowl')&&c.has('cryptChalk')},
 {name:'An orderly with a second thought',steps:[entry,'crypt:flight0','crypt:holdFile1','crypt:bellStep2','crypt:bellUndo','crypt:back','crypt:flights',pulls('22100032'),'crypt:cadence','crypt:back','crypt:go1','crypt:echoStep9'],check:c=>c.at==='crypt1B3'&&c.done('crypt:steps')}
]
