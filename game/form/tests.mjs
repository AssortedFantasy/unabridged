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
  {name:'the ringing road',steps:[end(5),mine,'ore',act('stone','eatore','stone','eatore','wall')],check:c=>c.done('form:shell')&&c.trait('guard')===2}
]



