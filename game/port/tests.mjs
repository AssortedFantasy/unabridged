import {tracker} from './faces.mjs'
import {burialNote} from './faith.mjs'
const p=s=>s.split(' ').map(a=>a.startsWith('@')?'go:port'+a.slice(1):a.includes(':')||a==='rest'||a==='wait'?a:'port:'+a)
const city=p('go:green go:market go:quay go:coast @Gate')
const crossing=p('passage hand bail bail bail bail bail')
const linen=[city,p('passage hand freightlinen')]
const fast=p('trim trim trim sound sound')
const returnEast=p('@Cliff @Light')
const migrant=[city,p('button @Market @Works sleeve @Market @Stairs list @Market @Gate'),crossing,p('@Jetty @Palm palm @Hearth wait wait child @Palm ren')]
const elder=[migrant,'go:portHearth',returnEast,crossing,p('@Bank @Kitchen')]
const farm=[city,crossing,p('@Cliff @Hearth @Field ditch field rentfield')]
const seal=[city,p('button @Market @Works sleeve @Market @Stairs list @Market @Works @Mill split @Kitchen @Bank contracts @Gate @Court audit @Gate @Bank copylist @Stairs @Press sizes')]
const bind=[city,p('@Market goods buyfish buysalt @Lane @Kitchen cook brothfish back @Lane @House living rent back')]
const lessons=k=>[p('school '+k+' lesson lesson lesson lesson lesson lesson'),
  Array.from({length:3},()=>['port:exam',c=>'port:read'+c.f.quiz.slot]),'port:back']
const service=p('prayers port:wait office port:wait office port:wait office port:wait office back')
const career=(past,job,skill)=>p('path:past path:past'+past+' path:train'+skill+' path:take'+job)
const strike=[city,p('@Bank @Kitchen @Mill split')]
const labour=[city,p('shift @Bank @Kitchen shift @Lane shift @House living rent back')]
const memorial=supply=>[city,p('shift @Market goods buyoil '+supply+' @Stairs @Press @Chapel prayers light port:wait office port:wait office back @Kitchen @Bank @Gate'),crossing,p('@Cliff @Hearth prayers vigil port:wait office port:wait office back')]
export const tests=[
  {name:'Follow a child inland across the Strait',steps:[city,p('directory listtable1 findnia')],
    check:c=>tracker(c).includes('Take ship for Dar Light.')},
  {name:'The salt grader brings Benna home',steps:[city,crossing,p('@Cliff alias @Banker rest shift match @Palm @Hearth homeboy @Cliff @Light passage bookben hand bail bail bail bail bail @Court @Hill horse')],
    check:c=>c.done('port:son')&&c.f.duplicate&&c.f.moves.ben&&c.count('coin')===25},
  {name:'The Salt Exchange notice and the captain’s paid return',steps:[p('go:green go:market buy:ink go:quay go:coast @Gate'),crossing,
    p('@Cliff @Banker notice @Cliff alias @Banker match @Palm twonames'),Array(33).fill('rest'),p('@Jetty @Light set passage bookset hand bail bail bail bail bail')],
    check:c=>c.done('port:horses')&&c.f.moves.set&&!c.f.moves.ben&&c.has('portGlass')&&!c.f.letters.includes('set')},
  {name:'last watch on time',steps:[linen,'rest',Array(5).fill('port:bail')],check:c=>c.at==='portLight'&&c.count('coin')===26},
  {name:'last watch late',steps:[linen,'rest','wait',Array(5).fill('port:bail')],check:c=>c.at==='portLight'&&c.count('coin')===22},
  {name:'catch the cart',steps:[linen,'port:cart',fast],check:c=>c.done('port:postcart')&&c.count('coin')===30},
  {name:'miss the cart',steps:[linen,'port:cart','wait',fast],check:c=>!c.done('port:postcart')&&c.count('coin')===22},
  {name:'lost the linen',steps:[city,p('passage rest rest rest hand freightlinen cart'),Array(5).fill('port:trim')],check:c=>c.at==='portLight'&&!c.f.clean&&!c.done('port:postcart')&&c.count('coin')===13},
  {name:'the common table',steps:[memorial('buycloth'),p('@Cliff grave @Hearth prayers roots back guest @Cliff @Light passage bookmis hand bail bail bail bail bail @Market goods buyfish buysalt @Lane @Kitchen cook brothfish @Chapel both')],check:c=>c.done('port:common')&&c.f.moves.mis},
  {name:'Return for Missa after delivering the urn',steps:[memorial('buysalt'),p('@Cliff grave @Hearth prayers ashes back @Cliff @Light'),crossing,
    p('@Court @Hill @Chapel prayers urn'),c=>{
      if(!burialNote(c.f).includes('Mothers’ House'))throw Error('Missing lead back to Missa')
      return 'port:back'
    },p('@Hill @Court @Gate'),crossing,p('@Cliff @Hearth guest @Cliff @Light passage bookmis hand bail bail bail bail bail @Market goods buywood @Lane @House living buyroom @Lane @Kitchen @Chapel house')],
    check:c=>c.done('port:urn')&&c.done('port:house')&&c.f.moves.mis&&!burialNote(c.f)},
  {name:'packet',steps:[city,p('passage hand freightlinen bail bail boat cast bail bail @Jetty goods buyportFruit @Light'),crossing],check:c=>c.done('port:west')&&c.has('portCompass')&&c.f.clean===2},
  {name:'old letters',steps:[city,p('@Bank @Stairs'),lessons('osi'),lessons('mar'),p('@Bank @Gate hearings case00 case11 case20 case30 case41 case50')],check:c=>c.done('port:tongues')&&c.has('portLexicon')&&c.f.readings===6},
  {name:'fresh water',steps:[farm,p('strip2 sowreed'),Array(9).fill('rest'),p('cutcrop back @Hearth @Jetty goods buywood buywood @Hearth @Field field dike back farm')],check:c=>c.done('port:weir')&&c.f.ready.includes('fara')&&!c.f.ready.includes('oro')},
  {name:'two west tenants',steps:[farm,p('lease back farm @Hearth @Cliff @Light passage bookfara bookoro hand bail bail sit bail bail')],check:c=>c.f.moves.fara&&c.f.moves.oro&&c.done('port:salt')},
  {name:'delivered coat',steps:[migrant],check:c=>c.f.found&&c.f.aunt&&c.f.promise},
  {name:'child east',steps:[career('field','bear','wild'),migrant,p('east @Hearth @Cliff @Light passage booknia hand bail bail bail bail bail @Bank @Kitchen @Lane @House chairs')],check:c=>c.has('portGlass')&&c.f.moves.nia},
  {name:'mother west',steps:[elder,p('@Lane @Works west @Market @Gate passage bookia hand bail bail bail bail bail @Cliff @Hearth chairs')],check:c=>c.done('port:chairs')&&c.f.moves.ia&&c.f.letters.includes('fara')},
  {name:'Boots for a woman already across',steps:[elder,p('@Lane @Works west @Market @Gate passage bookia hand bail bail bail bail bail @Cliff @Hearth @Field ditch field rentfield lease back farm @Hearth @Cliff @Light passage bookfara hand bail bail bail bail bail'),crossing,p('@Cliff @Hearth chairs')],
    check:c=>c.done('port:chairs')&&c.f.moves.fara&&!c.f.letters.includes('fara')&&c.f.bonds.fara>=3},
  {name:'stopping a wheel',steps:[career('mill','waste','craft'),strike,p('picket @Kitchen @Bank contracts @Gate picketbread picketoath picketvote')],check:c=>c.done('port:union')},
  {name:'crew replaced',steps:[strike,'port:picket',Array(9).fill('rest')],check:c=>c.done('port:out')&&!c.f.flaw},
  {name:'A private claim and a stall for Sen',steps:[strike,p('@Kitchen @Bank contracts @Kitchen @Mill private @Works @Market goods buywood buywood @Gate stay @Court roll joinkeel')],
    check:c=>c.done('port:settled')&&c.f.senChoice==='east'&&c.has('portBench')&&c.f.member==='keel'},
  {name:'Reading the news at the picket',steps:[city,p('@Market goods buyink @Stairs @Press press formhours printorr @Stairs @Bank @Kitchen @Mill split picket @Kitchen @Bank contracts @Gate picketink picketbread picketoath picketvote @Court roll joinhand')],
    check:c=>c.f.member==='hand'&&c.done('port:union')&&c.count('portPaper')===1},
  {name:'bare arm',steps:[career('siege','ward','blade'),strike],check:c=>c.f.sling&&c.f.bonds.sen===3&&!c.f.flaw},
  {name:'public',steps:[seal,p('@Stairs rest shift @Market goods buyink @Stairs @Press expose')],check:c=>c.done('port:list')},
  {name:'other road to evidence',steps:[career('cell','barter','guile'),city,p('button @Market @Works sleeve @Market @Stairs list')],check:c=>c.f.duplicate},
  {name:'law',steps:[city,p('@Court council lawwage speechkeel speechlamp divide')],check:c=>c.f.laws.wage},
  {name:'at sea during division',steps:[city,p('@Court council lawopen speechhand @Gate'),crossing,p('rest rest rest')],check:c=>!c.f.bill&&c.f.laws.open},
  {name:'room and a friend',steps:[bind,p('rest people faceava hello share invite back living lodge board')],check:c=>c.f.housemates.includes('ava')},
  {name:'the red vat',steps:[city,p('@Market goods buycloth buysalt @Works bath soak dipr shake dipr shake dipb take')],check:c=>c.has('portBolt')},
  {name:'Reheat the second bolt and cut a coat',steps:[city,p('@Market goods buywood buycloth buysalt @Works bath soak dipr shake dipr shake dipb take back goods buycloth buysalt back bath soak dipb dipy dipy fire take coat wear:portCoat')],
    check:c=>c.wears('portCoat')&&c.f.order===2&&!c.has('portBolt')},
  {name:'both shores',steps:[city,p('@Court @Hill @Chapel'),service,p('@Kitchen @Bank @Gate'),crossing,p('@Cliff @Hearth'),service],check:c=>c.done('port:hours')&&c.has('portWick')&&c.has('portBowl')},
  {name:'food for the sisters',steps:[city,p('shift @Court @Hill @Chapel prayers alms alms mission')],check:c=>c.f.mission},
  {name:'Lise without intervention',steps:[city,p('@Market people facelise hello'),Array(12).fill('rest'),'port:return'],check:c=>c.f.lives.lise.closed&&!c.f.lives.lise.help&&c.has('fish')},
  {name:'Lise with cart',steps:[city,p('@Bank goods buyrope @Gate @Market people facelise hello neighbour'),Array(12).fill('rest'),p('@Gate people facelise return')],check:c=>c.f.lives.lise.help&&c.has('fish',2)},
  {name:'a new Speaker',steps:[labour,p('people faceava hello share walk people later facesa hello share walk back @Stairs @Press @Court roll roll jointable stand stumphand stumptable poll')],check:c=>c.f.jobs===3&&c.done('port:citizen')&&c.done('port:speaker')},
  {name:'private square',steps:[seal,p('@Stairs rest shift @Market goods buyink catch buysalt @Lane @Kitchen shift cook brothfish @Bank @Stairs school osi lesson lesson lesson back school mar lesson lesson lesson @Press margins @Stairs @House'),{id:'port:final',answer:'Mackerel Square'}],check:c=>c.done('port:margin')&&c.done('port:square')&&c.f.square==='Mackerel Square'}
]
