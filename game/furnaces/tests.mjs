const start=['go:green','go:woods','go:fell','go:red','go:furnacesRain','furnaces:board']
function play(s){return s.split(' ').map(x=>x.startsWith('!')?{id:'furnaces:write',answer:x.slice(1)}:x.startsWith('@')?'go:'+x.slice(1):x.startsWith('-')?x.slice(1):'furnaces:'+x)}
const twins=[start,play('rolls !F3PRF3RFP run12 bench twin drive B')]
const chorus=[twins,play('switch rolls !F3LFJ run12 !P switch drive P')]
export default [
  {name:'A note in each hand',steps:chorus,check:c=>c.f.chorus&&c.has('furnacesBell')},
  {name:'A street full of bread',steps:[start,play('F F F P visitb mother B B B H H rise')],check:c=>c.has('furnacesStarter')},
  {name:'A roll while away',steps:[start,play('rolls !F3P proof wind @red -rest')],check:c=>c.f.paid.b&&c.f.wind===0},
  {name:'Catch the roof',steps:[start,play('F F H H bridgeC3')],check:c=>c.f.land.C3==='%'&&c.has('furnacesPlug')}
]


