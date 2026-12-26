const h=s=>s.split(' ').map(k=>'hero:'+k)
const start=['go:green','go:market','go:pass','go:high','go:heroRise',h('oath')]
const winter=[start,h('pacts pactaerial council map towinter advance dart hunters challenge cries cryVala supply burnbolt hitstrike cries cryAdara hitshield')]
const sea=[winter,'wear:heroFang',h('map tosea advance epin board smash epin epin board smash wpin release challenge cries cryVala supply burnbolt hitnova')]
const realms=[sea,'wear:heroAnchor',h('map tospire flank dive wing egg bound dive dive claw challenge cries cryVala supply burnhorn hitnova'),
  'wear:heroStar',h('map tothorn advance chargeAdara chargeRann chargeIram chargeVala challenge aim3 cries cryVala supply burnhorn hitnova supply burnbolt'),
  'wear:heroOak',h('weapons armstaff trophy trophy trophy trophy council siege hard confirm vow')]
const chains=[realms,h('cries cryVala supply burnhorn hitnova supply burnbolt hitvolley hitvolley hitvolley hitshield')]
const king=[chains,h('hitvolley')]
const afterOath=king.flat(Infinity).slice(start.flat(Infinity).length)
const walls=[start,h('weapons armaxe council pacts pactsappers council map tosea storm challenge hitshield hitshield')]
export const tests=[
  {name:'The seventh mouth cannot name a blow',steps:[{id:'profile:name',answer:'Beryl'},'profile:mask',king,'profile:mask'],
    check:c=>c.f.nameless&&c.f.byname==='Seventh Spear'&&c.f.war.id==='king'&&!c.f.war.banned&&c.f.war.hp[3]>0},
  {name:'A public war name reaches the tyrant even under a hood',steps:['profile:mask',start,h('banner'),{id:'hero:call',answer:'Ash'},h('council'),afterOath],
    check:c=>!c.f.nameless&&c.f.byname==='Ash'&&c.f.war.banned==='nova'},
  {name:'Storming leaves no free road on a second expedition',steps:[start,h('map tosea storm home map tosea')],
    check:c=>!c.f.opened.sea&&!c.f.breach&&c.f.host===44},
  {name:'A third shield wall leaves both flanks open',steps:[walls,h('hitshield')],
    check:c=>c.f.war.guard===18&&c.f.host===9},
  {name:'A volley closes both flanks',steps:[walls,h('hitvolley hitshield hitshield hitvolley hitshield')],
    check:c=>c.done('hero:freesea')&&c.f.host>0},
  {name:'Banner and weapon of the iron host',steps:[start,h('banner'),{id:'hero:paint',answer:'The Iron Host'},h('council weapons armmaul'),{id:'hero:name',answer:'Red Wrath'},h('council captains leadAdara leadAdara council stores empty packlife packhorn council map tosea home')],
    check:c=>c.f.band==='The Iron Host'&&c.f.armName==='Red Wrath'&&c.f.party[0]==='Rann'},
  {name:'Siege veteran at the threshold',steps:['path:past','path:pastsiege','path:trainblade','path:takeward',start,h('pacts pactwall council map towinter storm challenge')],
    check:c=>c.f.war.guard>=11&&c.count('coin')===12},
  {name:'A map and a free approach',steps:['path:past','path:pastchart','path:trainlore','path:takeglass',start,h('map tospire flank dive wing egg home')],
    check:c=>c.at==='heroRise'&&!c.f.area},
  {name:'Defeat of the early assault',steps:[sea,h('siege hard confirm vow hitstrike hitstrike hitstrike')],
    check:c=>c.done('hero:eclipse')&&c.f.dead.length===4&&c.f.burned.length===4&&c.has('heroAsh')},
  {name:'Planning an ascendant siege leaves the prince and his guard intact',steps:[sea,h('siege hard council map tothorn advance chargeAdara chargeRann chargeIram chargeVala challenge hitstrike')],
    check:c=>c.f.hard&&c.f.war.guard===4&&c.state.log.some(l=>l.text.includes('The prince rides past'))},
  {name:'A harvest of four shackles restores sixteen host before reinforcements',steps:[chains,'path:past','path:pastfield',h('honour legacy')],
    check:c=>c.f.war.id==='king'&&c.f.host===50},
  {name:'A veteran holds the line at full fire',steps:[chains,'path:past','path:pastsiege',h('honour legacy')],
    check:c=>c.f.war.fire===9&&c.f.war.guard===35},
  {name:'The tyrant has learned the hero’s favourite blow',steps:king,
    check:c=>c.f.war.id==='king'&&c.f.war.banned==='nova'&&c.f.war.hp[3]>0},
  {name:'The optician shatters the ward',steps:[king,'path:past','path:pastchart','path:trainlore','path:takeglass',h('honour calling')],
    check:c=>c.f.glory&&!c.f.war.hp[3]&&c.f.round===6},
  {name:'The millwright buys five rounds instead',steps:[king,'path:past','path:pastmill','path:traincraft','path:takeclock',h('honour calling')],
    check:c=>c.f.glory&&c.f.war.hp[3]>0&&c.f.grace===5},
  {name:'Ascendant Varkesh and the last possible killing blow',steps:[king,h('aim3 cries cryAdara supply burnward hitvolley supply burnbolt hitshield supply burnbolt hitnova')],
    check:c=>c.done('hero:legend')&&c.done('hero:dawn')&&c.f.great.length===4&&c.has('heroDiadem')&&c.f.round===9},
  {name:'One blow too late for Dyrra',steps:[king,h('aim3 cries cryAdara supply burnward hitvolley supply burnbolt hitshield supply burnbolt hitshield hitnova')],
    check:c=>c.done('hero:slayer')&&c.done('hero:lostwinter')&&!c.done('hero:dawn')&&c.has('heroAsh')&&!c.has('heroDiadem')},
  {name:'The last vows',steps:[sea,h('siege confirm vow altar giveVala abandon flee')],
    check:c=>c.done('hero:fallenVala')&&c.f.grace===4&&c.f.dead.length===4&&c.f.end==='eclipse'},
]
