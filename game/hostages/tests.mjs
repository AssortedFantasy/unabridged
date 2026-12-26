import {stroke} from './flight.mjs'
// Find a simultaneous delivery from the public wind and two visible targets.
// Keep actions real even when a larger world has advanced the random stream.
function nextBag(c,letters=5){
  const {run,post}=c.f
  function path(r,i){
    if(i===5)return r.hits.filter(k=>'fghij'.includes(k)).length===letters?[]:undefined
    const [w,e,first,second]=post.line[i]
    const g={w,e,marks:[{where:first,k:'abcde'[i]},{where:second,k:'fghij'[i]}]}
    for(const who of ['E','B'])for(const n of [1,-1,2,-2,0]){
      if(who==='B'&&!n)continue
      const x=stroke(r,g,who,n)
      if(letters===5&&x.take.length!==2)continue
      const suffix=path({...x,hits:r.hits.concat(x.take.map(t=>t.k))},i+1)
      if(suffix)return [(n?who+n:'G'),...suffix]
    }
  }
  const route=path(run,run.step)
  if(!route)throw Error('No perfect post round')
  return 'hostages:fly'+route[0]
}
const round=[...['round','dispatch'].map(x=>'hostages:'+x),...Array(5).fill(c=>nextBag(c)),'hostages:land']
const route=['go:green','go:market','go:pass','go:high','go:frost','go:hostagesPins']
const act=s=>s.split(' ').map(k=>'hostages:'+k)
const fair='join fair flyE1 flyB-1 flyE-1 flyB1 land'
const voice='lace flyE1 flyE-2 flyG flyE1 land'
const ring='horse flyB1 flyE1 flyE1 flyB-1 land'
const spindle='lace flyE1 flyB2 flyE-2 flyE1 land'
const lance='horse flyB1 flyE1 flyE1 flyE1 land'
const plan=s=>act('model '+s.split(' ').map(k=>'pin'+k).join(' ')+' lift')
const quiet=[route,act(fair+' supper draw promiseE forge promiseB '+voice+' '+ring),plan('ll ll lv lv rr rv rr')]
const battle=[route,act(fair+' reception '+spindle+' '+lance),plan('ll lv lv ll lv rr rv')]
const settle=act('hostagesVale rings rotateL ring rotateK ring twist ring ring ring')
const school=[quiet,act('hostagesVale kids apprentice hostagesAloft prison pace sol pair postEcaller postBfarrier hostagesPins oathDay')]
const winter=act('winterarrival flyB1 flyB-2 flyG flyE-1 flyE1 land wintergarden flyB1 flyE1 flyB1 flyE-2 flyE-1 land winterbelfry flyE1 flyB1 flyG flyE-2 flyG land')
const tea=(k,path)=>['gaol:cup'+k,...[...path].map(ch=>'gaol:link'+(ch==='h'?'h':(ch===ch.toUpperCase()?'e':'p')+ch.toUpperCase())),'gaol:sip']
const toTea='frost high pass ruin court gaolSteps gaolHouse gaolMosaic'.split(' ').map(p=>'go:'+p)
const home=[...toTea.slice(0,-1)].reverse().concat('go:hostagesPins')
const porcelain=[toTea,'gaol:porcelain',tea('red','NEEEsseseeeW'),tea('north','EeeeenneESSE'),home]
const wards=[quiet,toTea,'gaol:porcelain',tea('red','NEEEsseseeeW'),tea('dog','neeeseeWWssswww'),tea('rope','ESEEEENNwsswww'),
  'gaol:hourdog','gaol:keepHour','gaol:hourrope','gaol:keepHour',tea('pall','SheeenneESSwwwwnnw'),'gaol:deedborough',home,
  act('hostagesVale kids cups hostagesPins')]
const refuge=[wards,toTea.slice(0,-1),'gaol:wards','gaol:invite','gaol:listen','go:gaolSteps','go:court','go:ruin','go:pass','go:high','gaol:aunt',
  'go:pass','go:market','buy:rope','go:pass','go:ruin','go:court','go:gaolSteps','go:gaolHouse','gaol:kinRoad','gaol:teachpaper','gaol:teachboat','gaol:family','gaol:morning','gaol:tent']
const breach=[route.slice(0,2),'buy:ink',route.slice(2),act(fair+' draw promiseE forge promiseB '+spindle+' '+lance+' oath'),plan('ll lv lv ll lv rr rv'),
  act('hostagesVale pension kids exchange prison sleep hostagesAloft sol captain postBcaptain hostagesVale postEqueen hostagesPins oathDay')]
export const tests=[
  {name:'an answer comes to the kitchen before the errand',steps:[wards,act('hostagesAloft prison pace sol pair postEcaller postBfarrier hostagesPins oathDay'),round,round,round,toTea.slice(0,-1),'gaol:wards','gaol:listen','gaol:reply','gaol:kinRoad','gaol:teachpost','gaol:teachclay','gaol:family','gaol:tent'],check:c=>c.done('gaol:kin')&&c.at==='high'&&c.done('hostages:kinMail')},
  {name:'the free troop carries a third bag home',steps:[route.slice(0,2),'buy:iron',route.slice(2),quiet.slice(1),act('hostagesVale kids apprentice hostagesAloft prison shift sol runaways postEcaller postBcaptain hostagesPins oathDay round scout dispatch'),...Array(5).fill(c=>nextBag(c,3)),'hostages:land'],check:c=>c.has('ink',2)&&c.f.post.record<=8&&!c.f.post.scout},
  {name:'the last visit after hearing every household',steps:[battle,settle,act('kids aunt prison pace hostagesAloft sol captain postBcaptain hostagesVale postEqueen hostagesAloft ferry hostagesPins visit')],check:c=>c.f.patch&&c.f.ferry==='spent'},
  {name:'break two promises, rescue the next heirs later',steps:[breach,act('germ'),winter,act('past lastWatch lastDance cancelWard queencourt winterGem')],check:c=>c.has('gem')&&c.f.final==='letters'&&c.f.children==='village'&&c.f.mother==='well'&&c.f.union==='home'&&c.f.winter.hours===0},
 {name:'one door into the foster home',steps:refuge,check:c=>c.done('gaol:kin')&&c.at==='high'&&c.done('hostages:wardsAtCups')},
 {name:'all ten letters on variable routes',steps:[school,round,round,round,round],check:c=>c.has('hostagesPost')&&c.f.post.record===10&&c.f.post.outcomes.length===3&&c.has('ink',8)},
 {name:'plant the house at the Two Pins',steps:[school,porcelain,act('plant winterarrival flyCE rewind down'),winter,act('queenorchard winterRoad winterBack')],check:c=>c.done('gaol:north')&&c.done('hostages:kernel')&&c.f.winter.hours===14&&c.at==='hostagesPins'},
 {name:'ordinary ink and a missing hour',steps:[school,act('germ'),winter,act('past queenhost winterRest')],check:c=>c.f.winter.hours===9&&c.f.winter.past},
 {name:'keep the pilots and start a school',steps:[school,act('hostagesAloft workE')],check:c=>c.f.final==='school'&&c.has('ink')&&c.has('hostagesCord')},
 {name:'walk all ten fighters off the field',steps:[battle,settle,act('kids aunt prison pace hostagesAloft sol captain postBcaptain hostagesVale postEqueen hostagesPins oathDay')],check:c=>!c.f.fallen.length&&c.f.truce==='peace'&&c.has('hostagesSpurs')},
 {name:'civil servants buy out a war',steps:[battle,act('hostagesVale pension kids exchange prison sleep hostagesAloft sol runaways postBfarrier hostagesVale postEqueen hostagesPins oathDay')],check:c=>c.f.truce==='pension'&&c.f.children==='bound'},
 {name:'wreaths',steps:[route,act(fair)],check:c=>c.f.fair&&c.f.ties===2},
 {name:'the pilots bring the districts with them',steps:quiet,check:c=>c.f.E===4&&c.f.B===4&&c.f.pilots.E&&c.f.pilots.B&&!c.f.warden&&!c.f.war&&!c.f.silenced},
 {name:'a war in the vale',steps:battle,check:c=>c.f.war&&c.f.warden&&c.f.silenced&&c.f.K===4&&c.f.L===4}
]








