export const road='green market pass high frost doublesClub'.split(' ').map(x=>'go:'+x)
export const d=s=>s.split(' ').map(x=>'doubles:'+x)
export const line=s=>[...s].map(x=>'doubles:'+(x==='L'?'lift':'lane'+x))
export const begin=[road,d('sedge school'),line('54L434')]
export const cups=[begin,d('flags'),line('54L43233'),d('echo'),line('5434323L')]
export const regular=[begin,d('asksedge'),'go:frost','go:high',d('treble bass treble bass treble flight')]
export const pairs=s=>s.split(' ').flatMap(pair=>[
  ...pair.startsWith('*')?['doubles:swap']:[],
  'doubles:mine'+pair.at(-2),'doubles:p'+pair.at(-1)
])
export const firstStreet=[begin,d('pit streetwindow'),pairs('24 26 35 14 24 32')]
export const night=[firstStreet,d('streetvat'),pairs('33 45 54 53 62 73'),d('streetbell'),pairs('23 33 *52 31 13 22 *14 22'),d('streetdoor'),pairs('26 26 35 44 45 54 44 44')]
const l=s=>s.split(' ').map(x=>'lists:'+x)
const south=['frost','high','pass','market','green','listsYard','listsSlip'].map(x=>'go:'+x)
const home=[night,d('up'),south,l('pairlesson floatturn floatcut pairyard floatcut floatdart floatheave floatheave floatrest floatdart floatheave'),
  l('pairshirts floatturn floatcut floatback floatturn floatbutt pairlamps floatturn floatturn floatcut floatbutt floatback floatcut'),
  l('pairreturn floatturn floatturn floatbutt floatback floatcut floatcut tapping north')]
const club=['go:frost','go:doublesClub']
const tour=[regular,club,d('bookporters'),'go:frost','go:high',d('stage'),line('4L112L432'),club,
  d('jory echo'),line('2454565L'),d('askjory'),'go:frost','go:red',d('pane3 pane5 glass'),club,
  d('booklanterns'),'go:frost','go:red',d('stage'),line('111124223'),club,
  d('tal school'),line('532121'),d('asktal'),'go:frost',d('test price spring'),'go:doublesClub',
  d('bookduel'),'go:frost',d('stage stop stage'),line('113111113'),'go:doublesClub',d('coach carred')]
export const tests=[
  {name:'Climb the falls',steps:[cups,d('crown'),line('5434553121')],check:c=>c.done('doubles:crown')&&c.has('doublesChain')},
  {name:'A call can be retracted',steps:[road,d('tal school left undo right rules rules stop sedge school'),line('54L434')],check:c=>c.has('doublesBoots')},
  {name:'A turn at the light end',steps:[regular,'go:frost','go:doublesClub',d('school'),line('54L434')],check:c=>c.f.path.sedge==='flight'},
  {name:'The family photograph',steps:[begin,d('jory echo'),line('2454565L'),d('askjory'),'go:frost','go:red',d('pane3 pane5 glass')],check:c=>c.f.path.jory==='glass'},
  {name:'A cut of silver',steps:[begin,d('tal bank'),line('532121133'),d('asktal'),'go:frost',d('test guild knife')],check:c=>c.done('doubles:bank')&&c.f.path.tal==='knife'},
  {name:'Tal trades boards and brings the far line back to Edie',steps:[
    road,d('tal school'),line('556435'),d('asktal'),'go:frost',d('vote guild spring'),'go:doublesClub',
    south,l('crew crewice pairlesson floatturn callslip change floatcut'),'go:listsYard',road,
    d('book teachfar flags'),line('56L32113')],
    check:c=>c.done('doubles:flags')&&c.f.taught==='4657643546'&&c.state.flags.lists.reach.tape[1].join()==='cut,slip,1'},
  {name:'Loose marks wash away',steps:[begin,d('bank'),line('54L432323')],check:c=>!c.f.won.bank&&c.f.best.bank===31},
  {name:'Hold the door',steps:[night,d('loaf up book teachbell school stop')],check:c=>c.done('doubles:door')&&c.has('doublesOar')&&c.f.taught==='33213242'},
  {name:'Rewind on the street',steps:[begin,d('pit streetwindow streetRules mine2 unpick'),pairs('24 26'),d('up jory pit back'),pairs('26 35 14 24 32'),d('up book teachself flags')],check:c=>c.has('doublesCoat')&&c.f.run.line==='34345454'},
  {name:'Two sisters on the old channel',steps:[home,d('book teachriver school stop south'),l('crew crewice pairRace')],check:c=>c.done('lists:sisters')&&c.f.taught.length===10&&c.state.flags.lists.reach.run.quick},
  {name:'Tour the three houses',steps:tour,check:c=>c.done('doubles:tour')&&c.has('doublesBell')&&c.at==='red'},
  {name:'Give May her own programme',steps:[home,d('booksisters south stage'),line('3242224232'),'wear:doublesTicket','go:listsYard',l('kit reed')],check:c=>c.has('doublesTicket')&&c.state.flags.lists.duel.you===1},
  {name:'The children lend their runners',steps:[firstStreet,d('up'),south,'go:listsLocks',l('roundflour runners gate3 unwind gate0 gate1 gate0 gate3 gate3 collect')],check:c=>c.done('lists:locks')&&c.has('bread',4)},
]
