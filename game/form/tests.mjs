import {draws,signsOf,signs} from '../brew/signs.mjs'
const act=(...ids)=>ids.map(k=>'form:'+k)
const brew=(...ids)=>ids.map(k=>'brew:'+k)
const road=['go:green','go:woods','wood','go:fen','herb','go:brewHouse',brew('lesson','mud','air')]
const bath=['go:formBath','go:formVat',act('part0','fitwood','part1','fitbrewDown')]
const start=[road,bath]
const pair=i=>brew('pick'+draws[i],'pick'+draws.find(k=>signsOf[k][1]===i),'fire')
const dissolve=(id)=>act('add','feed'+id)
const signed=i=>['go:formBath',act('read','try'+i,'sign')]
const born=i=>[road.filter(k=>!['wood','herb'].includes(k)),'go:brewStill',pair(i),'go:brewHouse','go:fen','herb','go:woods','wood','go:fen','go:brewHouse',bath,act('add','show'+i,'feedbrew'+signs[i]),'form:bottle',signed(i)]
const fen=['go:brewHouse','go:fen']
const green=[fen,'go:woods','go:green']
const mine=[green,'go:market','go:pass','go:mine']
const end=(i,extra=[])=>[born(i),extra,'wear:formVeil','remove:formVeil']
export const tests=[
  {name:'fractionation',steps:[start,act('part2','fitbrewShuck'),dissolve('brewKnot'),dissolve('brewKnot'),act('cut','boil2','bottle','exchange')],check:c=>c.has('formRoot')&&c.f.vat.mix[2]===2&&c.f.vat.jar[0]===1},
  {name:'pellicle',steps:[start,dissolve('brewKnot'),act('add','show5','feedbrewShuck','cut','boil0')],check:c=>c.f.vat.mix[5]===2},
  {name:'the orchard',steps:[end(0),fen,act('plant','eatherb','water','fruit'),'go:woods',act('plant','eatwood','water','roots','rootfen')],check:c=>c.at==='fen'&&c.done('form:root')&&c.trait('guard')===2},
  {name:'many mouths',steps:[end(1),act('lay','eatbread'),'rest',green,act('send0'),'rest','rest','form:pay'],check:c=>c.done('form:fang')&&c.f.body.served[0]===0},
  {name:'coal belly',steps:[end(2),green,act('burn','eatwood','winter'),'bake','form:door'],check:c=>c.done('form:flame')&&c.f.body.done.includes('green')},
  {name:'a cloud passes',steps:[end(3),fen,act('gather','flyN','fold')],check:c=>c.at==='green'},
  {name:'become a widow',steps:[end(4),green,act('borrow0'),'bake',act('print','settle')],check:c=>c.done('form:eye')&&c.trait('heart')===3},
  {name:'Sloughing a coat at full health',steps:[end(5),mine,'ore',act('stone','eatore','stone','eatore'),'rest','form:slough'],check:c=>c.hp===c.maxHp&&c.f.body.ring===0&&c.f.body.slabs.length===1},
  {name:'Recall the pair after a hatch',steps:[born(1),green,act('favour','favour','favour','send0','lay','eatbread'),'rest','rest',c=>{
    const b=c.f.body
    if(b.parts[0]!==2||b.parts.reduce((a,x)=>a+x,0)!==10)throw Error('Brood took the returning workers’ places')
    return 'form:pay'
  }],check:c=>c.f.body.parts[0]===4&&c.f.body.parts.reduce((a,x)=>a+x,0)===12&&c.f.body.parts[1]>=3},
  {name:'Recall the pair before a hatch',steps:[born(1),green,act('send3'),'rest','rest','form:pay'],check:c=>c.f.body.parts.join()==='2,2,2,2'},
  {name:'the ringing road',steps:[end(5),mine,'ore',act('stone','eatore','stone','eatore','wall')],check:c=>c.done('form:shell')&&c.trait('guard')===2}
]

const det=[born(0),'go:formWard',act('wake','saykin'),'go:formBath',green]
const breath=moves=>Array.from(moves,k=>'form:beat'+({F:'flat',C:'call',S:'step',R:'rush'})[k])
const approach=[det,'go:inn',act('kneel','inside','trail')]
tests.push(
  {name:'the nape',steps:[approach,breath('FCRF'),'form:nape','go:green','bake'],check:c=>c.done('form:fawn')&&c.has('formFright')&&c.f.det.paid===c.day},
  {name:'a finger',steps:[approach,breath('FRR'),'form:nurse'],check:c=>c.done('form:fed')&&c.done('form:clinic')&&c.has('formTooth')},
  {name:'a very old fear',steps:[approach,breath('CCSSF'),'form:skin','form:callDet'],check:c=>c.done('form:skin')&&c.done('form:house')},
  {name:'wild through the hedge',steps:[approach,breath('RR'),'form:feral','go:green','go:woods','form:callDet'],check:c=>c.done('form:feral')&&c.has('formLife')},
  {name:'in the old coat',steps:[born(1),'path:past','path:pastcell','path:trainguile','path:takesalt','go:formWard','form:wake',{id:'form:saykin',answer:'cinnamon'},'go:formBath',green,act('coat','steal','inside','trail'),breath('FRR'),'form:nurse'],check:c=>c.f.scent.word==='cinnamon'&&c.f.scent.clue==='stolen'},
  {name:'a little sleep',steps:[born(1),'path:past','path:pastfield','path:trainwild','path:takebear','go:formWard',act('wake','sayapart'),'go:formBath',fen,'go:woods',act('callwork','inside','trail','beatstep','quiet')],check:c=>c.f.scent.chase.still},
  {name:'for the widow',steps:[born(0),'path:past','path:pastcourt','go:formWard',act('wake','saykin'),'go:formBath',green,'go:inn',{id:'form:widow',answer:'Morrow never came'},act('inside','trail'),breath('FCRF'),'form:nape'],check:c=>c.f.scent.verse==='Morrow never came'&&c.done('form:road')}
)
const blood=[born(0),'go:formVat',act('empty','part3','fitwood','add','show0','feedbrewKnot','add','show4','feedbrewLens','turn','push1','push1','push1','back','combine','boil2','bottle')]
const returnFromMarket=['go:green','go:woods','go:fen','go:brewHouse','go:formBath','go:formVat']
tests.push(
  {name:'the pupil of fire',steps:[blood,'go:formBath',green,'go:market','buy:iron',returnFromMarket,act('forge','bind','back'),'go:formBath',act('grafts','organ2','graft'),green,'go:market','buy:ink'],check:c=>c.done('form:graft')&&c.has('formCoal')&&c.trait('warmth')>=1},
  {name:'the fitter',steps:[blood,'go:formBath',green,'go:market','buy:iron',returnFromMarket,act('forge','bind','tool2'),'wear:formKitFlame'],check:c=>c.trait('fire')===3&&c.has('formLife')}
)
// Follow the second careers through their world milestones.
const harvest=id=>act('plant','eat'+id,'water','fruit')
const job=i=>[act('send'+i),'rest','rest','form:pay']
const drink=Array(4).fill('form:gather')
tests.push(
  {name:'one shade',steps:[born(0),fen,harvest('herb'),'go:woods',harvest('wood'),'go:green',harvest('bread')],check:c=>c.done('form:pollen')},
  {name:'four small tasks',steps:[born(1),green,job(0),job(1),job(2),job(3)],check:c=>c.done('form:society')},
  {name:'One cart on the inn road',steps:[born(1),green,act('send0','source3','place1','source3','place1'),Array(5).fill('bake'),
    Array(6).fill(['go:inn','go:green']),'go:market','go:quay','go:coast'],
    check:c=>c.count('fish')===1&&c.count('salt')===1&&c.f.body.track===0&&c.f.body.roads.length===4},
  {name:'the four droughts',steps:[born(3),fen,act('up','up','up','flyN'),drink,'form:rain',drink,act('down','flyE'),drink,'form:rain',drink,act('up','flyS'),drink,'form:rain',drink,act('up','flyS'),drink,'form:rain'],check:c=>c.done('form:drought')},
  {name:'day face',steps:[born(1),act('lay','eatbread'),'wear:formVeil','rest','rest',c=>{if(c.trait('sight'))throw Error('Body remained active');return 'remove:formVeil'}],check:c=>c.f.body.brood.due>c.hour&&c.trait('sight')===2}
)

const asleep=[born(0),'go:formWard',act('wake','saykin'),'go:formBath',fen,harvest('herb'),'go:woods',harvest('wood'),'go:green',harvest('bread'),'go:inn',act('kneel','inside','trail'),breath('FCRF'),'form:nape','go:green','go:woods','go:fen','go:brewHouse','go:formBath','go:formWard','rest',Array(17).fill(c=>c.time>=21||c.time<5?'form:body':'wait'),act('underside','before')]
const cross=s=>Array.from(s.replace(/\D/g,''),n=>'form:foot'+n)
tests.push(
  {name:'born before the mouth',steps:[asleep,cross('234232334241 2324314414 3214332134 11332342442 24!231142'),'form:outBefore','wear:formBelly','wear:formUnder'],check:c=>c.done('form:all')&&c.at==='formWard'&&c.hp>0&&c.trait('sail')>=3},
  {name:'loss of air',steps:[asleep,Array(6).fill('rest')],check:c=>!c.f.ancient.run&&c.at==='formWard'&&c.hp<c.maxHp},
  {name:'speak from inside',steps:[asleep,{id:'form:remember',answer:'heel'},'form:special','form:leaveBefore'],check:c=>!c.f.ancient.run&&c.at==='formWard'}
)
