const play=s=>s.trim().split(' ').map(k=>k.includes(':')?k:'blast:'+k)
const start='go:blastYard stake '
const quiet='path:past path:pastcourt path:trainheart path:takehouse meal0 bet3 start lane2 trade lane1 lane1 lane0 lane0 past trump accuse trump still aim2 droppurse aim3 dropcake aim1 dropbrush float float float pump tug let back'
const gross='path:past path:pastcell path:trainguile path:takesalt clothes borrowblastMail ready wear:blastMail meal2 bet2 start lane0 lane0 trade lane1 lane2 lane2 still trump still still trump pluck pluck pluck pluck pluck pluck wreck wreck wreck kiss'
const wreck='meal1 bet1 start lane1 lane1 lane1 lane1 lane1 lane1 still ease still trump still float float aim3 droppants float float float pump pump wreck kiss'
const coast='meal0 bet0 start lane1 lane1 lane1 lane1 lane1 lane1 still still still still still float float '
const runIn=' float float float drive drive drive nose'
const lastHit='meal0 bet3 start lane1 lane1 lane1 lane1 lane1 lane1 still still past ease still float float aim3 droppants float float float pump tug cheat nose'
const photo=coast+'float'+runIn.replace('nose','kiss')
const cleanRoad='meal1 bet0 start quit resume lane1 lane1 lane1 lane1 lane1 lane1 still ease still trump still float float float float float float tug tug let nose'
const hotPie=start+'clothes borrowblastBoots ready wear:blastBoots meal1 bet3 start lane2 lane2 lane1 lane1 lane1 brake '
export default [
 {name:'The pie spoils a silent bow',steps:play(hotPie+'still'),check:c=>c.f.race.hush===1&&c.f.race.bag.includes('pie')},
 {name:'Bow under the table to seal the double',steps:play(start+'meal3 bet3 start lane2 lane2 lane1 lane1 lane1 lane1 dodge trump accuse trump still float float float float float float drive drive drive nose'),check:c=>c.done('blast:stake3')&&c.f.race.hits===2&&!c.f.race.bag.includes('pie')},
 {name:'A bedpan at the tape seals the double twice',steps:play(start+lastHit+' again '+lastHit),check:c=>c.f.results.every(x=>x.hits===2&&x.won)&&c.count('blastFlute')===1},
 {name:'Only the first close finish pays for the plate',steps:play(start+photo+' again '+photo),check:c=>c.done('blast:photo')&&c.f.results[1].prize===c.f.results[0].prize+8},
 {name:'Business catches a coasting privy but stumbles on a direct hit',steps:play(start+coast+'float'+runIn+' again '+coast+'aim3 droppants'+runIn),check:c=>c.f.results[1].margin===-1&&c.f.results[0].margin===11&&c.f.results[0].hits===1&&c.f.wins===1},
 {name:'Claim the racing mare on the last board',steps:play(start+wreck),check:c=>c.has('blastHorse')&&c.done('blast:snap')&&c.done('blast:stake1')},
 {name:'House keeper and organist',steps:play(start+quiet),check:c=>c.f.race.trade==='house'&&c.f.race.recognised&&c.done('blast:triple')&&c.done('blast:stake3')&&c.has('blastFlute')},
 {name:'Armoured smuggler loses very loudly',steps:play(start+gross),check:c=>c.f.race.margin<0&&c.done('blast:stake2')&&c.has('blastDuck')&&c.wears('blastMail')},
 {name:'Try another bet',steps:[play(start),{id:'blast:name',answer:'His Royal Highness'},play(cleanRoad+' again '+wreck+' ledger')],check:c=>c.f.wins===2&&c.f.wagers[0]&&c.f.wagers[1]&&c.f.results[0].runner==='His Royal Highness'},
 {name:'Hat catches a falling melon',steps:play(start+'clothes borrowblastHat ready wear:blastHat meal0 bet1 start lane2 lane2 lane2 go:inn go:blastYard'),check:c=>c.f.race.dented&&c.f.race.caught===1&&c.wears('blastHat')}
]

