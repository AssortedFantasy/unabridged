const start=['path:past','path:pastcell']
const steps=s=>s.trim().split(/\s+/).map(k=>k[0]==='!'?k.slice(1):k[0]==='@'?'go:'+k.slice(1):k==='h'?'disgrace:openhere':'disgrace:'+k)
const test=(name,job,s,check)=>({name,steps:[start,job?['path:trainguile','path:take'+job]:[],steps(s)],check})
const planted='!path:use h flick @green h openplant plantinn @inn h '
export default [
 test('Whipping post','','h meet pastchurch miracle @green h old @market !buy:cloth h prop @quay @free h join callmarket speech insult insult marry',c=>c.has('disGold')),
 test('wedding bells','','h meet pastwidow scribe @green h old @market @quay h rose promise @free h join spoon spoon spoon drop',c=>c.done('disgrace:drop')&&c.f.loot===27),
 test('bridegroom','','h meet pastwidow scribe @green h old @market @quay @free h join ruin speech insult take',c=>c.has('disWheel')),
 test('floor','','h meet pasthorse @green h old @market @quay @free h join spoon spoon spoon fail',c=>c.done('disgrace:fail')),
 test('pocket','palm','h inspect liftLeft liftRight liftRight loose liftLeft liftLeft @green h inspect liftLeft liftRight loose liftLeft liftRight loose liftLeft',c=>c.has('disVelvet')),
 test('collapse','barter','h openstock pitchvanity !rest !rest !rest openhere distress',c=>!c.f.issue&&c.f.used.ruininn),
 test('clerk at the oven','','@green !bake h trick',c=>c.has('ink',3)),
 test('factor at the oven','barter','@green !bake h trick',c=>c.f.training.barter===2),
 test('smuggler at the oven','salt','h openzoo hatchschool @green !bake h trick',c=>c.f.cargo[0].size===3),
 test('cutpurse at the oven','palm','@green !bake h trick flick',c=>c.has('disXgreen')),
 {name:'two invented names',steps:[start,...steps('!path:trainguile !path:takebarter h'),{id:'disgrace:alias',answer:'Mister'},'disgrace:openstock',{id:'disgrace:name',answer:'Prince and Co'}],check:c=>c.f.firm==='Prince and Co'&&c.f.alias==='Mister'},
 test('stranger','','!wear:pathCoat h meet pastwidow scribe @green h old @market @quay @free h join ruin speech insult double',c=>c.done('disgrace:double')),
 test('crowd','palm','!path:use h flick @green h openplant plantinn @inn h report',c=>c.has('disXgreen')&&c.f.swaps[0].done),
 test('name yourself','palm',planted+'admit @green h',c=>c.f.swaps[0].cleared==='admit'&&!c.done('disgrace:accuse')&&c.count('coin')===20),
 test('return the fee','palm',planted+'report @green h recant',c=>c.f.swaps[0].cleared==='money'&&!c.f.swaps[0].heard&&c.count('coin')===20&&c.has('disXgreen')),
 test('the other theft','palm',planted+'report @green h uproar restore',c=>c.done('disgrace:recant')&&c.f.swaps[0].heard&&!c.has('disXgreen')&&c.count('coin')===26),
 test('keep the lining','palm','!path:use h flick @green h inspect liftLeft h openplant plantinn @inn h admit @green h inspect',c=>c.f.palm.green.stack.length===3&&!c.f.palm.green.stack.includes('prize')&&c.count('disXgreen')===1),
 test('already picked','palm','!path:use h flick @green h inspect liftLeft liftLeft loose liftLeft h openplant plantinn @inn h admit @green h inspect',c=>c.f.palm.green.stack.length===2&&c.count('disXgreen')===1),
 test('animals','salt','!path:use h openzoo hatchschool @green h openzoo looseschool @inn @green h vermin',c=>c.has('disXgreen')&&c.f.used['ridgreen']),
 test('Uninterested buyer','salt','h openzoo hatchwire @green @market h openzoo sellwire',c=>c.count('coin')===16&&!c.f.cargo.length),
 test('The third new stop','salt','h openzoo hatchwire @green @market @green @market @quay h openzoo sellwire',c=>c.count('coin')===23&&!c.f.cargo.length),
 test('Full grown before departure','salt','@green !bake !bake h openzoo hatchschool feedschool feedschool feedschool feedschool @inn h openzoo sellschool',c=>!c.f.cargo.length&&c.f.shame===1),
 test('Hands out on changing trade','palm','!rest !rest h inspect liftLeft !path:trainguile !path:takebarter',c=>!c.f.page&&c.f.palm.inn.stack.length===4),
 test('The band knows the lie','','h meet pastwidow scribe @green h old @market @quay h rose tell @free h join ruin speech insult again speech spoon spoon drop',c=>c.f.clatter===6&&c.done('disgrace:drop')),
 test('enterprise','barter','h openstock pitchvanity @green h study openstock float @market h study openstock float unload',c=>c.done('disgrace:house'))
]
