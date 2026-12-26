const yard=['go:green','go:market','go:pass','go:high','go:cragHut','crag:buttons']
const courses=[
 'run pull right stop pull run',
 'pull pull cutL stop pull pull right',
 'pull run run right stop pull pull run',
 'run pull right left pull stop stop pull run run',
 'pull run left stop pull pull right stop cutL dashR pull right',
 'pull left pull stop pull right run left stop',
 'run pull run pull stop run',
 'run pull right run left pull run',
 'run run pull stop pull right pull stop pull run'
]
const stroke=(i,mirrored=false)=>courses[i].split(' ').map(a=>'crag:sled'+(mirrored?({left:'right',right:'left',cutL:'cutR',dashR:'dashL'}[a]||a):a))
const campaign=courses.slice(0,5).map((_,i)=>['crag:call',stroke(i)])
const table=['go:vine','go:steppe','go:plateauSteps','plateau:walk']
const rise=['go:green',table,'plateau:walkE','plateau:launch','plateau:retreat','go:steppe','go:vine',yard]
const frost=[rise,campaign[0],'crag:ashRoad',stroke(8),'crag:unhitch','go:high','go:pass','go:market','go:green',table,'plateau:frostLine']
const dream=['under0','roll','jaw','sniff1','roll','sniff3','patch','sniff6','bark','sniff9','scissors','wakeDog','under0','sniff2','roll','jaw','sniff5','roll','sniff8','sniff10','captain','sniff11'].map(k=>'crag:'+k)
const ascent=[rise,campaign.slice(0,3),'crag:ashRoad',stroke(8),'crag:unhitch','crag:hirevel','crag:hirepip','crag:out','crag:stancepiton','crag:up1','crag:yearlings','crag:ride4',stroke(6),'crag:ride7',stroke(7)]
export const patrolTests=[
 {name:'Stop a fire with live frost',steps:[frost,'plateau:melt','plateau:walkE','plateau:holdFlame','plateau:watch','plateau:watch'],check:c=>c.state.flags.plateau.freeze===1},
 {name:'Yearlings to the sideways meadow',steps:[ascent,Array(3).fill(['crag:call0','crag:call1']),'crag:bleat','crag:ride4',stroke(7,true),'crag:ride1',stroke(6,true),'crag:rideDoe'],check:c=>c.done('crag:hooves')&&c.done('crag:whistle')&&c.at==='crag4'},
 {name:'The first dog',steps:[yard,campaign,dream,'crag:openDog','crag:unhitch','crag:hirevel','crag:hirepip','crag:out','crag:stancepiton','crag:up1','crag:findDog'],check:c=>c.f.cache.iron1===2&&c.done('crag:inkDog')},
 {name:'Return the letter',steps:[yard,campaign,dream,'crag:return','crag:mailDogs'],check:c=>c.has('ink')&&c.done('crag:postDogs')},
 {name:'Ice road between the two mountains',steps:[frost,...'EABCDHL'.split('').map(a=>'plateau:ice'+a),'plateau:retreat','plateau:tocrag','crag:totable'],check:c=>c.done('plateau:winterroad')&&c.at==='plateauSteps'&&c.has('cragRime',2)},
 {name:'A street from the snow',steps:[yard,campaign,'crag:raceDog',stroke(5),'crag:raceDog',stroke(5,true)],check:c=>c.has('cragHearth')&&c.has('cragLens')&&c.done('crag:street')},
 {name:'Sled across six pitches',steps:[yard,campaign.slice(0,3),'crag:unhitch','crag:hirevel','crag:hirepip','crag:out','crag:stancepiton','crag:up1','crag:ride4',stroke(6),'crag:ride7',stroke(7),'crag:ride4',stroke(7,true),'crag:ride1',stroke(6,true),'crag:downrope'],check:c=>c.at==='cragHut'&&!c.f.active&&c.done('crag:bypass')&&!c.done('crag:first')},
 {name:'Throw out the drag',steps:[yard,'crag:call','crag:sledleft','crag:drag'],check:c=>c.at==='cragKennel'&&!c.f.sled},
]

