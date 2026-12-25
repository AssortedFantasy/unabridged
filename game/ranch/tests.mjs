const start=['go:green','go:market','go:pass','go:ranchYard']
const act=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'ranch:'+k)
export default [
 {name:'First chalk cart',steps:[start,act('buyred halter wear:ranchTally back pageagents pagehauls book0 go:pass go:mine pageagents load go:pass go:market go:green pageagents porters')],check:c=>c.f.lots[0]&&c.has('coin',20)},
 {name:'Mercantile studs',steps:[start,act('buytinder go:pass pageagents localjenny go:ranchYard pageherd see1 pagestud matejenny back pagefields watch3 pass')],check:c=>c.f.herd[2].breed==='mule'},
 {name:'Cheese and the parish buyer',steps:[act('go:green go:market buy:salt buy:salt go:pass go:ranchYard buyred take back pageworkshop pagedairy makeCurds pageworkshop pagevat press wait12 grey go:pass go:market go:green pageagents pagesales traderanchWheel')],check:c=>c.has('coin',21)&&c.has('ranchWhey')},
 {name:'Three nights and a calf',steps:[start,act('buyred pagestud matered back pagefields watch3 pass')],check:c=>c.f.herd[1].young===2&&c.done('ranch:first')},
 {name:'Wearing a pony',steps:[start,act('buytinder halter wear:ranchTally go:pass')],check:c=>c.trait('haul')===3&&c.trait('speed')===2},
 {name:'First clip',steps:[start,act('buybell take pagemove to2 back pagefields field2 mow')],check:c=>c.has('ranchFleece')&&c.has('ranchHay',5)}
]

