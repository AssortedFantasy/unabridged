// A single starter should be enough to find all nine in any order.
const m=(...xs)=>xs.map(k=>'moth:'+k)
const trip=(...steps)=>m('climb',...steps.map(x=>'tile'+(typeof x==='number'?'go'+x:x)),'comeDown')
const door=['go:green','go:market','go:pass','go:high','go:sky','go:clock','go:veil','go:mothHouse']
const first=[door,m('welcome1','upstairs'),trip(1,'take0',0,'blanket',4,'take1',0)]
const four=[first,trip(4,8,'take3','blanket',4,0,'wait',12,'take5',8,4,0)]
const six=[four,trip(4,5,9,'weight',10,'take4',9,5,0),trip(1,2,'weight',6,7,11,'take6',7,6,5,0)]
const nine=[six,trip(3,...Array(12).fill('wait'),'blanket','wait','take2',2,1,0),
  trip(3,7,'weight',15,14,'take7',9,5,0),trip(1,2,6,'weight',10,'blanket',9,'weight',14,15,'take8',14,4,0)]
const cats=trip(1,2,'wait','hold0',...Array(7).fill('wait'),'blanket',5,'take10',0)
export const roofTests=[
  {name:'Nine lives with one dog',steps:[nine,cats,m('roofjudgment','catquilt')],
    check:c=>c.done('moth:nine')&&c.done('moth:cats')&&c.f.catLaw==='quilt'},
  {name:'Cut a native out of paper',steps:[six,cats,m('roofjudgment','catroam','roofprints','fold0'),
    trip(1,2,6,15,'take9',14,'blanket',10,9,5,0)],
    check:c=>c.done('moth:fold')&&c.f.pets[2].kind===0&&c.f.pets[2].hidden[1]===1},
  {name:'Cat school and paused dreams',steps:[six,cats,m('roofjudgment','catloft','house','loft','pet1','catSchool5','house','upstairs','climb','tilego1','house','upstairs')],
    check:c=>c.f.pets[1].blush===5&&c.f.roof.crew[0].at===1}
]
