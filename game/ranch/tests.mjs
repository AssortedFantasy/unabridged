import {workshop} from './works.mjs'
import {trials} from './trials.mjs'
import {agents} from './roads.mjs'
const start=['go:green','go:market','go:pass','go:ranchYard']
const act=s=>s.split(' ').map(k=>k.includes(':')||k==='rest'||k==='wait'?k:'ranch:'+k)
const express=(k,out,home)=>act('pagehauls book'+k+' '+out+' pageagents rush '+home+' pageagents porters')
const dog=[start,act('buyred go:ranchChalk')]
const ground=i=>[i?act('grounds'+i):[],...trials.slice(i*3,i*3+3).map((m,j)=>['ranch:drove'+(i*3+j),...Array.from(m.answer,d=>'ranch:sweep'+d)])]
const firstwinter=[act('table winter workshop0 workshop1 scratch workshop1 workshop2 donate2 endweek'),...[2,1,0,0,0].map(i=>act('cutmeal'+i+' endweek'))]
export default [
 {name:'The steward promises spring money an hour before summer',
   steps:[start,act('buyred kind kind kind pageschool teach1 teach1 back pagering'),Array(39).fill('rest'),act('wait wait enter1 dot doh dot dob doh dop')],
   check:c=>c.hour===336&&c.count('coin')===32&&c.f.prizes.includes(1)},
 {name:'The trained roan earns the express warrant on the four heaviest routes',
   steps:[start,act('buytinder kind kind kind kind halter wear:ranchTally pageschool teach0 teach0 teach0 back pageagents'),
    express(7,'go:pass go:mine go:under','go:mine go:pass go:ruin go:glass'),
    express(6,'go:red','go:glass go:ruin go:court'),
    express(5,'go:ruin go:pass go:high go:sun','go:jade'),
    express(4,'go:sun go:steppe','go:sun go:coast go:rim'),act('pagehauls')],
   check:c=>{
     let label
     agents(c,(id,text)=>{if(id==='book7')label=text},true)
     return c.has('ranchTicket')&&label?.includes('35 coin')
   }},
 {name:'Leave a sack in Well Head',steps:[dog,ground(0),act('table winter workshop0 loadlimit givefeed21 scratch givefeed21 endweek')],
   check:c=>c.f.winter.food.join()==='5,0,0'&&!c.f.winter.debt&&!c.f.winter.limit},
 {name:'A shuffled winter without the cobbler',steps:[dog,ground(0),firstwinter,
   act('deepwinter cutmeal0 workshop2 donate2 endweek cutmeal2 workshop1 endweek cutmeal1 endweek cutmeal2 endweek cutmeal1 endweek cutmeal0 endweek')],
   check:c=>c.done('ranch:deepwinter')&&c.has('ranchWrap')},
 {name:'A dog without a leader',steps:[start,act('buyred pagesell cut go:ranchChalk drove0 sweeps sweeps sweepe')],check:c=>c.f.white.best[0]===3&&!c.f.herd.length},
 {name:'Three hundred feet on the chalk',steps:[dog,...[0,1,2,3,4].map(ground)],check:c=>c.done('ranch:white')&&c.has('ranchCollar')},
 {name:'Three fires and a duck',steps:[dog,ground(0),firstwinter,act('irrigate shelterherd winterstock1')],check:c=>c.done('ranch:fires')&&c.f.herd[1].breed==='runner'},
 {name:'A biscuit returns to the pocket',steps:[dog,act('drove0 doghold0 sweeps dogundo')],check:c=>!c.f.white.drive.history.length&&c.f.white.drive.p.x.join()==='7,8'},
 {name:'Feed the herd and keep one measure for sowing',steps:[start,act('buyred back work pagefields fillranchCake singleranchOats watch14 pass')],check:c=>c.f.manger===9&&c.count('ranchOats')===1&&c.f.herd[0].days===14},
 {name:'Press the oats and keep the bread',steps:[start,act('buyred back work pageworkshop pagemeat makeCake')],check:c=>!c.has('ranchOats')&&c.has('bread',2)&&c.has('ranchCake',2)&&c.has('oil')},
 {name:'A hide only cuts once',steps:[start,act('buyred pagesell cut back pageworkshop pagehides makeRaw makeRaw makeRaw')],check:c=>{
   let next
   workshop(c,(id,label,opts)=>{if(id==='makeRaw')next=opts.cost})
   return c.count('ranchRaw')===9&&!c.has('ranchHide')&&next.ranchHide===1
 }},
 {name:'Basket refund when the watch ends early',steps:[start,act('buygrey kind kind kind pagesell give back pagestock buysnow back pagefields watch7 back pagerounds cover back pagefields sleep stop back pickup')],check:c=>c.has('ranchEgg')&&c.count('coin')===7&&!c.f.cover},
 {name:'Marked collection leaves other stock alone',steps:[start,act('buybell back pagestock buysnow back pagefields watch3 pass back pagerounds pageroster mark2 pagerounds gatherall back pageagents pagesales bundleranchFleece')],check:c=>!c.has('ranchFleece')&&!c.has('ranchEgg')&&c.f.herd[1].bag===3&&c.f.herd[0].bag===0},
 {name:'The dealer keeps the pen fee',steps:[start,act('buyred back'),Array(5).fill(act('pagestock buygrey pagesell sell back'))],
   check:c=>c.count('coin')===7&&c.state.xp.guile===0&&c.f.herd.length===1},
 {name:'Stock from the fair settles in',steps:[start,act('buyred go:pass go:market go:green pageagents localgrey go:market go:pass go:ranchYard pageherd see2')],
   check:c=>c.f.herd[1].paid===2&&!c.f.herd[1].bag},
 {name:'A rabbit in the mine',steps:[start,act('buygrey kind kind kind halter wear:ranchTally go:pass go:mine pageagents team')],
   check:c=>c.count('ore')===3&&c.f.herd[0].shape===5},
 {name:'Four classes and separate holdings',steps:[start,act('buyred kind kind kind pagering enter0 dop doh dob dot dot dop rest rest rest enter1 dop doh dot dob doh dop rest rest rest enter2 doh doh dop dob dot dob rest rest rest enter3 dop dob doh dot dob doh back letter go:pass go:market buy:ink go:pass go:ranchYard copy interview share')],check:c=>c.has('ranchRosette')&&c.done('ranch:valley')&&c.f.fields.every(p=>p.seed)},
 {name:'Close tracks on the pass',steps:[start,act('buygrey go:pass pageagents wild stalk0 freeze pause freeze sketch stalk1 circle low freeze walk quiet stalk2 pause low circle freeze low quiet adopt')],check:c=>c.f.herd[1].breed==='hill'&&c.f.kept.pass},
 {name:'First chalk cart',steps:[start,act('buyred halter wear:ranchTally back pageagents pagehauls book0 go:pass go:mine pageagents load go:pass go:market go:green pageagents porters')],check:c=>c.f.lots[0]&&c.has('coin',20)},
 {name:'Mercantile studs',steps:[start,act('buytinder go:pass pageagents localjenny go:ranchYard pageherd see1 pagestud matejenny back pagefields watch3 pass')],check:c=>c.f.herd[2].breed==='mule'},
 {name:'Cheese and the parish buyer',steps:[act('go:green go:market buy:salt buy:salt go:pass go:ranchYard buyred take back pageworkshop pagedairy makeCurds pageworkshop pagevat press wait12 grey go:pass go:market go:green pageagents pagesales traderanchWheel')],check:c=>c.has('coin',21)&&c.has('ranchWhey')},
 {name:'Three nights and a calf',steps:[start,act('buyred pagestud matered back pagefields watch3 pass')],check:c=>c.f.herd[1].young===2&&c.done('ranch:first')},
 {name:'Wearing a pony',steps:[start,act('buytinder halter wear:ranchTally go:pass')],check:c=>c.trait('haul')===3&&c.trait('speed')===2},
 {name:'First clip',steps:[start,act('buybell take pagemove to2 back pagefields field2 mow')],check:c=>c.has('ranchFleece')&&c.has('ranchHay',5)}
]

