const row=['go:green','go:woods','go:fell','go:red','go:fireRow','fire:start']
const pump=words=>words.split(' ').flatMap(s=>[...(s.length>1?['fire:brigJet'+s.slice(0,-1)]:[]),'fire:brigStep'+s.at(-1)])
const alarm=[row,'go:fireLane','go:firePump','fire:brigCall0',pump('2 north1 4 5 6 south9 8 5'),'fire:brigExit','fire:brigCall1',pump('north2 3 6 5 west4 south7 8 5'),'fire:brigExit','fire:brigCall2',pump('8 east9 6 west5 4 1 2 5'),'fire:brigExit']
const brass=['go:green','go:market','go:quay','go:free','go:spire','go:brass','go:foundryHall','go:foundryFloor','foundry:pour','foundry:pour','go:foundryStable','foundry:build','foundry:fitP','foundry:template']
const stoke=['go:foundryHall','go:brass','go:spire','go:free','go:quay','go:market','go:green','go:woods','go:fell','go:red','go:fireRow','go:fireLane','go:firePump']
function play(text){
  return text.trim().split(/\s+/).map(k=>k.startsWith('@')?'go:fire'+k.slice(1):k.includes(':')?k:'fire:'+k)
}
const bell='makebell chargeore chargeore ring pump ring pump ring bathair'
const easy=[row,play('@Hearth '+bell+' @Hall visitsingers share')]
const eclipse=['go:green','go:market','buy:iron','buy:iron',row.slice(0),
  play('@Cut wire wire wash bathe burn @Hearth makehammer chargefireRime chargefireSun draw pump pump set pump ring bathair')]
const build=[easy,play('@Hearth copies copybell @Row @Town found council lawsingers site0 buildshop site1 buildbath site2 buildcourt site3 buildmarket site4 buildcourt site5 buildpump month ruledrink month ruleold month rulework month rulelower month')]
const align=play('@Lift wheel0x1 wheel0x1 wheel0x1 wheel0x1 wheel1x1 wheel2x1 wheel2x1 start')
const save=play('descend walkschool chalk chair walkcage up descend walkschool walkgarden chorus sing walkschool walkcage up descend walkwheel listen listen gauge walkcage listen truth up descend lamp walkwheel walkgate plug walkwheel watch walkcage up')
const tunnel=[row,play('@Cut wash cut drain dig1 dig1 dig1 dig1 dig1 haul wash cut drain chalkline dig0 haul wash cut drain chalkline dig2 haul')]
const iron=' chargeore chargeore '
const draw='draw pump pump '
const ring='ring pump '
const set='set pump '
const sword='makesword'+iron+draw+draw+'ring bathair '
const plate='makeplate'+iron+set+set+'ring bathair '
const light='makelight'+iron+'fluxsoot '+ring+ring+'ring bathair '
const bright='makesword'+iron+'fluxsoot '+draw+ring+'ring bathair '
const chain='makechain'+iron+'fluxsoot '+set+set+'ring bathair '
const hammer='makehammer'+iron+draw+set+'ring bathair '
function guild(k,patterns){
  return patterns.map(pattern=>play('@Hearth '+pattern+' @Hall guilds visit'+k+' monopoly'))
}
const varied=draw+set+'ring bathair'
const lastS='makelight chargeore chargefireTongue fluxsand '+varied
const lastW='makechain chargefireRose chargefireRose fluxsoot '+set+ring+'fold bathair'
const lastK='makesword chargefireRime chargefireRose fluxsoot '+varied
const all=[easy,play('@Hearth @Cut scree scree scree scree scree wash wash wash wash wash cut dig0 haul cut dig1 haul cut dig2 haul cut dig2 haul @Hearth @Hall'),
  guild('singers',[light,bell,lastS]),guild('water',[chain,hammer,plate,lastW]),guild('knives',[sword,plate,bright,lastK])]
const fair=['knives','water','singers'].map(k=>play('fair versus'+k+' trialtrue trialbare trialbrace'))
const burnt=[easy,play('@Hearth copies copybell @Row @Town found site0 buildshop site3 buildmarket month ruledrink site0')]
const hearing=[eclipse,play('@Row pack wear:fireSledge @Lane aidbrace ren test awardinspect placebrace spanpublic')]
export default [
  {name:'Lowering the health ceiling leaves the cuirass sound',steps:[row,play('@Hearth '+plate+' @Row pack wear:fireCuirass'),'go:red','go:glass','go:shNave','go:shYoke',
    'shrine:joinox','shrine:under','shrine:brace0','shrine:lower1','shrine:lower2','shrine:lower1','shrine:lower0','shrine:lower2','shrine:divide','wear:shBell','rest','remove:shBell'],
    check:c=>c.hp===c.maxHp&&c.f.rack[0].wear===c.f.rack[0].max},
  {name:'The deputy halts an unsafe shift',steps:[hearing,play('@Row unpack @Town found site0 buildshop site3 buildmarket site0 halt ruledrink')],
    check:c=>c.f.city.streak===1&&c.f.city.ring[0]==='shop'&&c.count('ore')===4&&c.has('wood')&&c.f.city.site===-1},
  {name:'One stop key does not cool two distant mills',steps:[row,play('@Hearth '+plate+' @Row @Lane aidcrew ren awardsettle placebrace spanmoney @Town found site0 buildshop site5 buildshop site0 halt')],
    check:c=>c.f.city.streak===0&&c.f.city.ring[0]==='shop'&&!c.f.city.ring[5]&&c.count('ore')===2&&c.f.city.flames[0].site===5},
  {name:'the bucket crew rebuilds a burned mill',steps:[burnt,play('rebuild month')],check:c=>c.f.city.ring[0]==='shop'&&c.f.city.streak===1&&c.has('ore')&&c.count('wood')===1},
  {name:'a replacement mill loses the fire lane',steps:[burnt,play('rebuild site0 demolish site0 buildshop month')],check:c=>!c.f.city.ring[0]&&!c.has('ore')&&c.f.city.flames.length===1},
  {name:'the chain saves a rope',steps:[row,play('@Hearth makechain chargeore chargeore set pump set pump set bathair @Row pack wear:fireChain'),'go:red','go:fell','go:woods','go:green','helm','go:woods','cut:2','cut:1','wait','wait','wait','window','go:green','tell','go:woods','home'],check:c=>c.done('core:home')&&c.f.rack[0].wear===c.f.rack[0].max-1},
  {name:'a sabre for the boards',steps:[row,play('@Hearth '+sword+' @Row pack wear:fireSabre'),'go:red','go:fell','go:woods','go:green','go:listsYard','lists:bea','lists:stop','lists:cut'],check:c=>c.at==='listsYard'&&c.rank('blade')>2&&c.f.rack[0].wear===c.f.rack[0].max-1},
  {name:'dinner bell',steps:easy,check:c=>c.f.houses.singers.done===1&&c.f.rack.length===0},
  {name:'clock pin',steps:[build,align,save,play('@Town @Row @Cut scree @Hearth '+hammer+' @Cut @Lift pin @Cut cut halfway dig1')],check:c=>c.done('fire:hinge')&&c.f.cut.depth===3&&c.f.cut.bag.length===3},
  {name:'the street',steps:[build,align,save,play('street @Cut cut dig1 dig0 haul')],check:c=>c.done('fire:journey')&&c.count('fireTongue')===2},
  {name:'chalk routes and a second crop',steps:[tunnel,align,save,play('descend walkschool walkgarden ask walkschool walkcage up still @Cut wash cut drain chalkline dig1 bloom haul')],check:c=>c.done('fire:garden')&&c.has('fireDial')&&c.count('fireSun')===15},
  {name:'packed sledge',steps:[eclipse,play('@Row pack wear:fireSledge'),'go:red','go:fell','go:woods','wood'],check:c=>c.trait('craft')===2&&c.has('wood',5)&&c.f.rack[0].wear===c.f.rack[0].max-1},
  {name:'the hearing',steps:[hearing,'fire:crossglass'],check:c=>c.at==='glass'&&c.done('fire:bridge')&&c.has('fireKey')},
  {name:'Brass shields after the fire',steps:[alarm,'fire:brigStory','fire:brigmain','go:fireLane','go:fireRow','go:red','go:fell','go:sky','go:clock','go:brass','go:foundryHall','go:foundryStable','go:foundryShed','foundry:governor'],check:c=>c.has('fireGovernor')&&c.f.brigade.verdict==='main'&&c.done('fire:marks')&&c.state.flags.foundry.governor},
  {name:'Both banks in lockstep',steps:[alarm,play('brigmain banks brakeeast brakeoff pipeeast bankW pipewest bankN bankS bankE bankE bankW pipenorth bankN bankS pipesouth bankS bankN familywall')],check:c=>c.done('fire:both')&&c.has('firePortrait')&&c.f.reunion==='wall'},
  {name:'A second pair of feet',steps:[brass,stoke,'fire:brigPony','fire:brigCall0',pump('6 5 5 5'),'fire:brigExit'],check:c=>c.f.brigade.call===1&&c.f.brigade.best[0].includes(0)},
  {name:'Protect a working mill',steps:[row,play('@Hearth '+bell+' @Row @Town found site0 buildshop @Pump brigCall3'),pump('west4 5 2 5'),play('brigExit @Town month')],check:c=>c.done('fire:brigade')&&c.f.city.ring[0]==='shop'&&!c.f.brigade.watch},
  {name:'the ringing road',steps:[row,play('@Hearth '+bell+' @Row pack wear:fireBell'),'go:red','go:fell','go:woods','go:green','fire:echo','go:market','go:pass','go:mine','fire:echo','go:pass','go:ruin','fire:echo','go:court','fire:echo','go:still','go:under','fire:echo'],check:c=>c.done('fire:chorus')},
  {name:'pattern repeat',steps:[row,play('@Hearth '+bell+' copies copybell @Row pack wear:fireBell')],check:c=>c.f.packed.bell===2&&c.wears("fireBell")&&c.f.rack.length===2},
  {name:'proving fair',steps:[eclipse,'go:fireHall',fair],check:c=>c.has('fireCollar')&&c.has('fireBrand')},
  {name:'guild books',steps:all,check:c=>c.done('fire:union')&&c.f.unlocked.song},
  {name:'the great city',steps:build,check:c=>c.done('fire:city')},
  {name:'gardener',steps:[build,align,save,play('descend walkschool walkgarden ask listen listen listen listen listen still')],check:c=>c.done('fire:garden')},
]
