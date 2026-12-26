const atWreck=['go:green','go:market','go:pass','go:mine','deep:descend',Array(5).fill('deep:down'),'deep:board']
// Trim:orders; a bare colon rings with no orders.
const steer=phrase=>phrase.split(' ').flatMap(part=>{
  if(!part.includes(':'))return 'deep:'+part
  const [trim,orders]=part.split(':')
  return [...(trim?['deep:btrim','deep:bvalve'+trim]:[]),...[...orders].map(j=>'deep:border'+j),'deep:bring']
})
const church=steer('bdive sailspire 3:03 1:13 cash bcrew bilsa')
const rill=steer('bdive sailgarden 5:05 5:35 1:12 :13 sailoars 0:03 5:45 3:03 4:05 :15 :13 sailkeel 0:03 :03 :01 :01 5:13 saillight 4:04 :03 :03 :03 5:04 0:01 :01 :13')
const other=steer('bdive sailboiler 3:13 1:13 sailwife 5:01 4:14 4:34 5:03 :13 cash bshop bdyke btin bback')
const quiet=steer('bdive sailcoins 1:13 0:01 3:03 :03 sailpike 3:13 5:13 sailthroat 2:35 2:03 0:01 :14 5:13 saillight 5:03 :03 4:03 :04 :02 0:01 :01 2:13')
const abyss=steer('bfuture bschool bshop bstrap bback bdeep sailspire 3:035 5:135 sailgarden 5:015 5:135 1:134 sailoars 3:035 5:035 5:125 :134 sailkeel 0:013 4:035 3:013 :013 saillight 5:013 3:013 :014 0:013 2:034')
export const boatTests=[
  {name:'All ten hauls and the school under pressure',steps:[atWreck,church,rill,other,quiet,abyss],check:c=>c.done('deep:quiet')&&c.done('deep:pressure')&&c.has('deepWhistle')&&c.f.march.race===18},
  {name:'Young boats down to sea',steps:[atWreck,church,rill,steer('bfuture bbrood platform out'),'go:pass','go:market','go:quay','deep:schoolfish'],check:c=>c.has('fish',2)&&c.f.march.future==='brood'},
  {name:'Pause the water and rig the lamp',steps:[atWreck,steer('bdive sailspire 3:03 platform out descend'),Array(5).fill('deep:down'),steer('board 1:13 cash bcrew bilsa'),rill,steer('bfuture bpilot platform out skip16')],check:c=>c.f.at===16&&c.f.lamp>=19},
  {name:'A fresh shell after flooding',steps:[atWreck,steer('bdive sailspire : : : : :'),church],check:c=>c.f.march.fails===1&&c.has('deepBathysphere')}
]
