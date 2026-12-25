const row=['go:green','go:woods','go:fell','go:red','go:fireRow','fire:start']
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
export default [
  {name:'dinner bell',steps:easy,check:c=>c.f.houses.singers.done===1&&c.f.rack.length===0},
  {name:'pattern repeat',steps:[row,play('@Hearth '+bell+' copies copybell @Row equip')],check:c=>c.f.worn===2&&c.f.rack.length===2},
  {name:'proving fair',steps:[eclipse,'go:fireHall',fair],check:c=>c.has('fireCollar')&&c.has('fireBrand')},
  {name:'guild books',steps:all,check:c=>c.done('fire:union')&&c.f.unlocked.song},
  {name:'the great city',steps:build,check:c=>c.done('fire:city')},
  {name:'gardener',steps:[build,align,save,play('descend walkschool walkgarden ask listen listen listen listen listen still')],check:c=>c.done('fire:garden')},
]
