const move=(...xs)=>xs.map(x=>'parasite:'+(typeof x==='number'?(x?'bite'+x:'coast'):x))
const start=['go:green','go:woods','go:fen','go:under','go:bone','go:parasiteAcre']
const rescue=(k,...xs)=>move('enter'+k,...xs,'save')
const picnic=[start,rescue('lawn',1,2)]
const open=[picnic,rescue('vows',4,5,5,2),rescue('wash',3,4,0)]
const jetty=[open,rescue('frost',1,2,3,2),rescue('shore',0,0,1,3,4)]
export const tests=[
  {name:'All the way to a private day',steps:[jetty,rescue('hands',0,0,3,4,5),move('holiday','net')],
    check:c=>c.done('parasite:private')&&c.has('parasiteKey')&&c.has('parasiteOx')&&c.has('parasiteSail')&&c.has('parasiteClock')&&c.has('fish',2)},
  {name:'An open fair',steps:[jetty,rescue('hands',0,0,3,1,6),move('residents','wives')],
    check:c=>c.done('parasite:fair')&&c.has('parasiteSleeve')&&c.has('parasiteLace')},
  {name:'Alternating shifts',steps:[jetty,rescue('hands',0,0,0,0,6),move('holiday')],
    check:c=>c.done('parasite:shifts')&&c.has('parasiteHand')&&c.has('parasiteLace')},
  {name:'Nellum takes the ladder',steps:[picnic,rescue('wake',0,1,0,5),rescue('ferry',5,3,0,0,2),
    move('residents','sexton','name','back','enterfrost','mute',1,'undo','rules','leave','resume',0,0,0,'rewind','leave','cross')],
    check:c=>c.at==='under'&&c.f.kept.wake.sexton==='man'&&c.f.kept.ferry.home&&c.f.boat==='Always Like This'&&!c.f.run.frames[0].spent},
  {name:'Try the same day another way',steps:[start,rescue('lawn',1,0),rescue('wash',3,0,2),rescue('vows',1,3,4,2),
    move('residents','needle','back','eggs','jawroot','back','rehearse','singlawn',1,2,'teach','donor','tunelawn'),
    rescue('frost',6,4,2,1),move('eggs','edit1','note3','back')],
    check:c=>!c.f.kept.lawn.hen&&c.f.kept.wash.shore===5&&!c.f.kept.vows.hot&&c.f.changed[1]===2&&c.f.kept.frost.key},
]
