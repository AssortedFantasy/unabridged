import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createGame} from '../engine.mjs'
import {loadSubset} from '../check.mjs'
import {doc,lord} from '../game/necro/tests.mjs'

// Timed benefits, deliveries and recovery start when the modified action ends.
// Carry a dose to the job so earlier work cannot spend its charges.
const well='go:green go:woods go:fen go:under go:still go:libHall library:casewell library:readwell2 library:cite0 library:readwell0 library:cite1 library:readwell1 library:cite2'
const shadow=(route,who)=>[...route.flat(Infinity),'necro:riders','necro:ride'+who,'go:vine'].join(' ')
const cases=[
  ['go:green go:market go:quay go:angChair angle:begin go:angWheel angle:pagefolk','angle:lift',1,12,f=>f.lift],
  ['go:green go:market go:quay go:coast sail:board sail:W sail:N','sail:egg',1,8,f=>f.egg],
  ['go:green go:market go:quay go:coast go:portGate go:portMarket go:portStairs go:portPress go:portChapel port:prayers port:wait port:office port:wait port:office','port:vow',1,72,f=>f.bless],
  ['go:green go:woods go:fen go:under go:belowSlip below:hullfist below:go below:toPost below:trace below:hook0 below:toChime below:vent below:toCloud below:trace below:home below:go below:toPost below:toDam below:inspect','below:start',1,24,f=>f.alarm],
  ['go:green go:woods go:fell go:sky go:clock go:veil go:dmHouse dream:visitR dream:route dream:touch dream:beatT dream:beatT dream:beatT dream:peel dream:beatG dream:beatG dream:beatG dream:move2a dream:beatR dream:beatR dream:beatR dream:move5a dream:beatG dream:beatG dream:beatG dream:move1a dream:beatR dream:beatR dream:beatR dream:move3a dream:dispatch dream:carmine dream:infant dream:bundle dream:seal','dream:wake',7,12,f=>f.post.seal],
  ['go:green deeds:office deeds:view deeds:cash deeds:stay','deeds:sleep0',8,30,f=>f.benefit.until],
  [well,'library:printnursery',2,12,f=>f.due.well],
  [well+' library:offerwell','library:auctionwell',2,12,f=>f.due.well],
  ['go:green go:market go:quay go:free go:spire go:ink go:pressRoom press:start press:compose press:filevotes press:head-1 press:usesole','press:print',2,4,f=>f.due],
  ['go:green go:wrBench wright:join wright:board wright:build go:green wright:open wright:requests wright:client0','wright:deliver',2,8,f=>f.done.saw.due],
  ['go:green go:market go:pass go:ranchYard ranch:buyred ranch:halter wear:ranchTally ranch:back ranch:pageagents ranch:pagehauls ranch:book0 go:pass go:mine ranch:pageagents','ranch:load',1,11,f=>f.freight.end],
  ['go:innTap inn:bench inn:sitwar','inn:invite',1,48,f=>f.invite.war],
  ['go:green flora:look','flora:pickFlax',1,7,f=>f.sites.green.ready.Flax],
  ['bond:meet bond:takehester key:turn go:green helm bake bake','bond:planheart',1,10,f=>f.until,'bond:with bond:help'],
  [shadow(doc,'doc')+' go:free go:court go:ruin necro:shadow necro:tube go:court go:still necro:shadow necro:name','necro:mend',1,8,f=>f.mend],
  [shadow(lord,'lord')+' necro:shadow','necro:borrow',1,8,f=>f.lessons[0][1]]
]
const owner=id=>id.split(':')[0]
const game=createGame(await loadSubset(['brew',...cases.map(([,job])=>owner(job))]))
function run(state,route){
  return route.split(' ').filter(Boolean).reduce((s,id)=>game.act(s,id),state)
}
const supplies=['Fly','Lens'].map(last=>run(game.fresh(),
  'go:green go:woods go:fen go:brewHouse brew:lesson brew:mud brew:air go:brewStill brew:pickbrewFly brew:pickbrew'+last+' brew:fire go:brewHouse go:fen go:woods go:green go:inn'))

for(const [route,job,base,duration,deadline,menu=''] of cases){
  test(job+' keeps its full '+duration+'h after work',()=>{
    for(const [index,dose] of ['Summer','Smith'].entries()){
      if(!index&&base===1)continue // High summer only shortens jobs of at least two hours.
      const ready=run(supplies[index],route+' brew:case brew:drinkbrew'+dose+' brew:shut '+menu)
      const s=game.load(game.save(game.act(ready,job)))
      assert.equal(s.hour-ready.hour,base+(index?1:-1))
      assert.equal(deadline(s.flags[owner(job)])-s.hour,duration)
      if(job==='ranch:load'){
        assert.match(s.log.find(l=>l.turn===s.turns&&l.text.includes('clean straw')).text,/in 11h/)
        assert.match(game.view(s).journal.find(n=>n.id==='ranch').text,/in 11h/)
      }
    }
  })
}
