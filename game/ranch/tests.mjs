const start=['go:green','go:market','go:pass','go:ranchYard']
const act=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'ranch:'+k)
export default [
 {name:'Basket refund when the watch ends early',steps:[start,act('buygrey kind kind kind pagesell give back pagestock buysnow back pagefields watch7 back pagerounds cover back pagefields sleep stop back pickup')],check:c=>c.has('ranchEgg')&&c.count('coin')===7&&!c.f.cover},
 {name:'Marked collection leaves other stock alone',steps:[start,act('buybell back pagestock buysnow back pagefields watch3 pass back pagerounds pageroster mark2 pagerounds gatherall back pageagents pagesales bundleranchFleece')],check:c=>!c.has('ranchFleece')&&!c.has('ranchEgg')&&c.f.herd[1].bag===4&&c.f.herd[0].bag===0},
 {name:'Four classes and separate holdings',steps:[start,act('buyred kind kind kind pagering enter0 dop doh dob dot dot dop rest rest rest enter1 dop doh dot dob doh dop rest rest rest enter2 doh doh dop dob dot dob rest rest rest enter3 dop dob doh dot dob doh back letter go:pass go:market buy:ink go:pass go:ranchYard copy interview share')],check:c=>c.has('ranchRosette')&&c.done('ranch:valley')&&c.f.fields.every(p=>p.seed)},
 {name:'Close tracks on the pass',steps:[start,act('buygrey go:pass pageagents wild stalk0 freeze pause freeze sketch stalk1 circle low freeze walk quiet stalk2 pause low circle freeze low quiet adopt')],check:c=>c.f.herd[1].breed==='hill'&&c.f.kept.pass},
 {name:'First chalk cart',steps:[start,act('buyred halter wear:ranchTally back pageagents pagehauls book0 go:pass go:mine pageagents load go:pass go:market go:green pageagents porters')],check:c=>c.f.lots[0]&&c.has('coin',20)},
 {name:'Mercantile studs',steps:[start,act('buytinder go:pass pageagents localjenny go:ranchYard pageherd see1 pagestud matejenny back pagefields watch3 pass')],check:c=>c.f.herd[2].breed==='mule'},
 {name:'Cheese and the parish buyer',steps:[act('go:green go:market buy:salt buy:salt go:pass go:ranchYard buyred take back pageworkshop pagedairy makeCurds pageworkshop pagevat press wait12 grey go:pass go:market go:green pageagents pagesales traderanchWheel')],check:c=>c.has('coin',21)&&c.has('ranchWhey')},
 {name:'Three nights and a calf',steps:[start,act('buyred pagestud matered back pagefields watch3 pass')],check:c=>c.f.herd[1].young===2&&c.done('ranch:first')},
 {name:'Wearing a pony',steps:[start,act('buytinder halter wear:ranchTally go:pass')],check:c=>c.trait('haul')===3&&c.trait('speed')===2},
 {name:'First clip',steps:[start,act('buybell take pagemove to2 back pagefields field2 mow')],check:c=>c.has('ranchFleece')&&c.has('ranchHay',5)}
]

