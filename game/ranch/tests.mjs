const start=['go:green','go:market','go:pass','go:ranchYard']
const act=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'ranch:'+k)
export default [
 {name:'Three nights and a calf',steps:[start,act('buyred pagestud matered back pagefields watch3 pass')],check:c=>c.f.herd[1].young===2&&c.done('ranch:first')},
 {name:'Wearing a pony',steps:[start,act('buytinder halter wear:ranchTally go:pass')],check:c=>c.trait('haul')===3&&c.trait('speed')===2},
 {name:'First clip',steps:[start,act('buybell take pagemove to2 back pagefields field2 mow')],check:c=>c.has('ranchFleece')&&c.has('ranchHay',5)}
]
