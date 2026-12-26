import {weather} from '../weather/climate.mjs'
const w=seq=>seq.split(' ').map(id=>'wyrm:'+id)
const start=['go:green','go:market','go:pass','go:high','go:frost','wyrm:enter']
const hatch=[start,w('choose01 choose11 choose20 mouse pool year')]
const pacts=[hatch,w('low visit0 throne kneel witness higher visit1 trail lead sleep lead lead higher visit2 well oar0 oar1 higher home')]
const friends=[pacts,w('bench housemask speak claim wear back housestag speak claim back housewake speak claim back housetwin speak claim wear back floor passroad leaveFloor home year')]
const family=[friends,w('gold buildnest buildpipe buildvane home star meetmask dance beat3 beat3 beat1 beat5 eggshell home year')]
const line=[family,w('star send0 home bench housewake wear back floor passoath passpardon leaveFloor home year')]
const vault=[line,w('root open ask peace roomking call roomcalf walk roomgirl compass release last shell star')]
const fight=w('attack airrush airrush airbreathe aircover airdive airhook aircover airbreathe')
export const tests=[
  {name:'Through the shell',steps:[start,w('choose02 wake enter choose12 choose22 wake')],check:c=>c.f.stage===3&&c.f.breath===2&&c.at==='frost'},
  {name:'Families',steps:[line,w('star heir0')],check:c=>c.f.generation===2&&c.f.age===1&&c.done('wyrm:line')},
  {name:'An heir meets a stranger through the old house',steps:[line,w('star heir0 year star meetmask dance beat1 beat5 beat3 beat3 egglung home year year star heir0 year star')],
    check:c=>c.f.generation===3&&c.f.parent.startsWith('Reed Glass of Winter ')&&c.f.parent!=='Reed Glass of Winter '+c.f.kin.mask},
  {name:'The ghost road',steps:[vault,w('home wake maud pass pass')],check:c=>c.at==='frost'&&c.done('wyrm:path')&&c.f.delivered&&c.done('wyrm:accord')},
  {name:'Three fires',steps:[hatch,w('low visit0 threaten tax2 watch higher visit1 threaten tax2 watch higher visit2 threaten tax2 watch higher home year')],check:c=>c.done('wyrm:squeeze')},
  {name:'A treaty cannot refill the winter store',steps:[hatch,w('low visit0 raid throne kneel witness')],check:c=>c.f.villages[0].year===c.f.year&&c.f.villages[0].status==='friend'},
  {name:'Raven',steps:[hatch,w('sky trackcrow attack airbreathe')],check:c=>c.f.war.crow},
]

tests.push(
  {name:'Mountain hunt',steps:[line,w('root open home sky trackcrown'),fight],check:c=>c.done('wyrm:slayer')},
  {name:'A treaty cancels the hunt',steps:[line,w('root open home sky trackcrown home root peace home sky trackcrow')],check:c=>c.done('wyrm:parley')&&c.count('wyrmPin')===1},
  {name:'A yearling loses the trail',steps:[line,w('sky tracksoot home star heir0 sky trackox')],check:c=>c.f.age===1&&c.f.pick==='ox'},
  {name:'Tar Mothers strike from above',steps:[line,w('bench housepit speak claim wear back home sky trackox attack airrush airhook airbreak airrush')],check:c=>c.f.war.ox},
  {name:'A letter after retirement',steps:[hatch,w('low visit0 threaten higher visit1 trail lead sleep lead lead higher visit2 well oar0 oar1 higher home bench housestag speak claim back housewake speak claim back housetwin speak claim wear back home year gold buildnest buildpipe buildvane home year year root open home sky trackcrown'),fight,w('home root roomking boots home low visit0 throne kneel witness home root letter')],check:c=>c.f.delivered&&c.has('wyrmBoot')&&c.count('wyrmRing')===1},
  {name:'The old roads',steps:[line,w('gold buildspurs buildarmour buildarchive read read read show home bench housepit speak claim wear back home root open peace roomking boots roomcalf swim roomgirl compass keep last shell star home wake tile')],check:c=>c.done('wyrm:palace')&&c.done('wyrm:bench')&&c.has('wyrmBoot')},
  {name:'Revolt',steps:[hatch,w('low visit0 threaten raid higher home year')],check:c=>c.f.villages[0].status==='wild'}
)
const pass=[hatch,w('spur party0 hike20 camp hike11 round supply hike21 hike10')]
tests.push(
  {name:'On a dragon’s back',steps:[pass,'wear:wyrmHide',w('aim2 exhale1 home wake')],check:c=>c.f.crossings[0]&&c.wears('wyrmHide')&&c.done('wyrm:outflow')&&c.f.outflow[0].region==='sky'&&weather(c,'sky').snow},
  {name:'Shelter keeps while the party digs in',steps:[hatch,w('spur party0 hike10 tent camp')],check:c=>c.f.trip.fire===2},
  {name:'A shelter lasts two marches under Rime',steps:[hatch,w('spur party0 hike10 tent camp hike20 round')],check:c=>c.f.trip.fire===1&&c.f.trip.pass},
  {name:'Borrow the wind',steps:[hatch,w('sky trackcrow attack airbank airbreathe')],check:c=>c.f.war.crow}
)
