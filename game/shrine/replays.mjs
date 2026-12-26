const sh=(...ids)=>ids.map(id=>id.startsWith('@')?'go:'+id.slice(1):id.startsWith('.')?id.slice(1):'shrine:'+id)
const start=sh('@green','@market','@pass','@ruin','@glass','@shNave')
function sail(path) {
  let phase=0
  return [...path].flatMap(dir=>{
    const goal='eswn'.indexOf(dir)
    const n=(goal+4-phase)%4
    phase=(goal+1)%4
    return sh(...Array(n).fill('swivel'),'beam'+['east','south','west','north'][goal])
  })
}
const night=[sh('@shTide','joinnight','launch'),sail('nnwweeeewwss'),sh('launch'),sail('nnnneewwssss'),sh('moor','@shNave')]
const wing=sh('@shMews','joinwing','brood2','@shNave','@glass','@orchard','@vine','@green','@market','@pass','@ruin','@court','@free','@vine','@orchard','@glass','@shNave','@shMews','shears','@shNave')
const coal=sh('@shKiln','joincoal','die0','stoke','blast','stamp','stamp','die1','stoke','blast','stoke','stamp','stamp','stoke','stoke','stamp','die2','stoke','stamp','stoke','blast','stamp','stoke','stamp','stamp','cage','@shNave')
const ox=sh('@shYoke','joinox','under','brace0','lower1','lower2','lower1','lower0','lower2','divide','@shNave')
const ear=sh('@shShell','joinear','record','speed0','speed1','speed2','voice1','speed0','speed1','speed2','voice2','speed0','speed1','speed2','say0','say2','say1','witness','@shNave')
const coin=sh('@shScale','joincoin','auction','bid0','bid0','bid6','bid0','bid6','bid0','settle2','@shNave')
const draft=sh('@shChapter','draft','writewing','writecoal','writeox','sign')
const meet=sh('judge0','judge1','judge2','chairhouses','visit','visit','visit','visit','chair','judge0','judge1','judge2','chairpolicy','policyschool')
const kitchen=sh('@shNave','@glass','@orchard','@vine','@green','.bake','charterhouse')
const saint=sh('@shFaces','lifepot','@shNave','@glass','@orchard','@vine','@green','witness0','@inn','witness1','@green','@vine','@orchard','@glass','@shNave','@shFaces','saint','pray','invocations','invokepot','@shNave')
const apostate=sh('@shKiln','joincoal','@shNave','@glass','@ruin','@pass','@market','.buy:wood','.buy:wood','.buy:wood','.buy:wood','.buy:wood','.buy:wood','pray','anathema')
export const tests=[
  {name:'Dowry recognises a round trip at the same price',steps:[start,sh('@shScale','joincoin','pray','discount','@shNave','@glass','@ruin','@pass','@market'),Array(4).fill(sh('.buy:bread','.sell:bread'))],check:c=>c.count('coin')===12&&c.count('bread')===2&&c.f.accounts.coin.dev===1&&!c.f.sale},
  {name:'Minting teeth takes a shift even in the market',steps:[start,sh('@shKiln','joincoal','@shNave','@glass','@ruin','@pass','@market','.buy:wood','.buy:wood','.buy:wood'),Array(2).fill(sh('pray','ban','.sell:iron','.sell:iron','.buy:wood','.buy:wood','.sell:wood','.sell:wood'))],check:c=>c.hour===26&&c.state.xp.craft===4&&c.count('coin')===14},
  {name:'lector and reed',steps:[start,ear,sh('.wear:shReed','pray','rules','invest')],check:c=>c.rank('lore')===c.baseRank('lore')+2&&c.trait('focus')===1},
  {name:'buy with Dowry',steps:[start,sh('@shScale','joincoin','pray','discount','@shNave','@glass','@ruin','@pass','@market','.buy:iron')],check:c=>c.count('coin')===7&&c.f.sale===3&&c.f.accounts.coin.dev===4},
  {name:'reclaim a sale',steps:[start,sh('@shKiln','joincoal','pray','sparks','@shNave','@glass','@ruin','@pass','@market','.sell:bread','.sell:bread','.sell:bread')],check:c=>c.has('bread',2)&&c.count('coin')===15&&!c.f.sparks&&c.f.accounts.coal.dev===0},
  {name:'a spark saves the wood but the ore still counts',steps:[sh('@green','@woods','.wood'),start,sh('@shKiln','joincoal','pray','sparks','@shNave','@glass','@ruin','@pass','@mine','.ore','.smelt')],check:c=>c.has('wood')&&c.has('iron')&&c.f.sparks===2&&c.f.accounts.coal.dev===1},
  {name:'putting the bell away is not an injury',steps:[start,ox,sh('.wear:shBell','.rest','pray','guard','.remove:shBell')],check:c=>c.hp===20&&c.f.guard===10&&c.f.accounts.ox.dev===10},
  {name:'orthodox after schism',steps:[start,apostate,sh('pray','ban','.sell:gem','.buy:wood','.buy:wood','pray','rules','instant')],check:c=>c.f.accounts.coal.fault===0&&c.has('iron',2)},
  {name:'peahen',steps:[start,night],check:c=>c.has('shLens')&&c.done('shrine:moor')},
  {name:'all broods',steps:[start,wing],check:c=>c.has('shKnot')},
  {name:'a full measure before the flight',steps:[start,wing.slice(0,2),
    sh('@shNave','@glass','@ruin','@court','@free','@vine','@orchard','@glass','@shNave','@shMews'),wing.slice(2)],
    check:c=>c.f.accounts.wing.dev===16&&c.state.log.some(l=>l.text.includes('You gain 4 devotion.'))},
  {name:'teeth',steps:[start,coal],check:c=>c.has('shCork')},
  {name:'stairs',steps:[start,ox],check:c=>c.done('shrine:stairs')},
  {name:'cylinder',steps:[start,ear],check:c=>c.has('shWhistle')},
  {name:'what the sand kept',steps:[start,sh('@shShell','joinear','record','speed0','speed1','speed2','say0','say2','say1','pardon','@shNave','@glass','@ruin','@court','@free','@spire','@ink','lecture','.rest','.rest','.rest','lecture')],
    check:c=>c.f.casebook.hearings===2&&c.f.casebook.heard.length===3&&!c.has('shDeposition')&&c.state.log.some(l=>l.text.includes('I took dictation'))},
  {name:'wedding',steps:[start,coin],check:c=>c.done('shrine:name')},
  {name:'A bed in the house of refuge',steps:[start,
    sh('@shScale','joincoin','auction','bid6','bid0','bid0','bid0','bid0','bid6','settle0','@shNave'),draft,
    sh('chairhouses','visit','visit','visit','visit','chair','judge2','judge2','judge2','judge0','judge1','judge1','chairpolicy','policyrefuge'),
    sh('@shNave','@glass','@orchard','@vine','@green','@inn','.rest')],
    check:c=>c.has('cloth')&&c.has('bread',3)&&c.has('herb')&&c.state.log.some(l=>l.text.includes('Gain 1 devotion.'))&&c.state.log.some(l=>l.text.includes('Devotion is full.'))},
  {name:'six gods and a constitution',steps:[start,night,wing,coal,ox,ear,coin,draft,meet,sh('@shNave','assemble','bodywalk'),kitchen.slice(1)],check:c=>c.done('shrine:church')&&c.has('shShoe')&&c.f.houses.length===1},
  {name:'saint and office',steps:[start,sh('@shMews','joinwing','@shNave'),saint,draft,sh('chairoffice','sitpot0')],check:c=>c.done('shrine:saintpot')&&c.f.seats.pot===0},
  {name:'dissent',steps:[start,apostate,sh('pray','rules','atone','pray','rules','leave')],check:c=>!c.f.order&&c.has('shTract')&&c.f.accounts.coal.fault===0},
  {name:'flight',steps:[start,sh('@shMews','joinwing','pray','wind','@shNave','@glass','@ruin')],check:c=>c.hour===15&&c.f.accounts.wing.dev===2},
  {name:'dawn',steps:[start,sh('@shTide','joinnight','pray','lamp','.rest','.rest')],check:c=>c.has('salt',2)&&!c.f.lamp},
  {name:'borrowed silver',steps:[start,sh('@shScale','joincoin','pray','loan','.rest','.rest','.rest','.rest','.rest','.rest','.rest','.rest')],check:c=>c.has('coin',18)&&c.f.accounts.coin.fault===0},
  {name:'brace',steps:[start,sh('@shYoke','joinox','pray','burden','bind')],check:c=>c.hp===20},
  {name:'song and tutor',steps:[start,sh('@shShell','joinear','pray','tutor','hirecraft','@shNave','@glass','@orchard','@vine','@green','.spin','.bake','@woods','.wood','pray','learnwild')],check:c=>c.state.xp.craft===5&&c.state.xp.wild===4},
]
