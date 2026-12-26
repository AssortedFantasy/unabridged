const go=s=>s.split(' ').map(t=>t.startsWith('@')?'go:'+t.slice(1):'wilds:'+t)
const start=go('@green @woods @wildsHall sign')
const track=[start,'wear:wildsGlass',go('@woods field findwoods0 follow hide rush study')]
const loft=[start,go('loft attune')]
const night=go('watchCrew rescue0 throw2 throw2 throw2 throw2 rescue1 noisefear throw0 noisekin throw7 throw7')
const fieldWire=[loft,go('hall'),'wear:wildsGlass',go('@woods field findwoods0 follow hide rush wire cutcall')]
const flood=[loft,night,go('loftDesk oddWire needle ward1 wardring wardstay wardring double ward2 wardpipe wardstay wardpump double'),
  go('wardstay ward3 ward4 wardcollect ward3 ward0 wardland double wardstay ward3 ward5 wardstay wardcollect ward3 ward0 wardland double'),
  go('wardstay ward3 ward6 wardcollect ward3 ward0 wardland wardstay haulWire')]
export const tests=[
  {name:'A first note',steps:track,check:c=>c.f.book.woods0.study===1},
  {name:'The ninth stroke',steps:[flood,go('loftDesk hall park rounds hall @woods field toLoft fromLoft')],check:c=>c.has('wildsTide')&&c.at==='wildsBlind'&&c.f.ear.rounds===4&&c.f.ear.ward.saved.length===3},
  {name:'A bee answers herself',steps:[fieldWire,go('answerWire leave list out @wildsHall loft spools loadwoods0call')],check:c=>!!c.f.ear.answers.woods0&&c.f.ear.voices.woods0.call>=4},
  {name:'All six posts',steps:[loft,night,
    go('rescue2 throw3 throw3 noisefear throw0 throw0 throw0 throw0'),
    go('rescue3 throw3 noisefear throw0 noisekin throw3 noisefear throw0 throw0 noisekin throw12 noisefear throw3'),
    go('rescue4 noisefear throw12 throw12 noisekin throw4 noisefear throw12 noisekin throw1'),
    go('rescue5 throw3 throw3 throw3 throw3 noisefear throw0 noisekin throw15 noisefear throw0 throw0 throw0')],check:c=>c.has('wildsSounder')&&c.done('wilds:shelter')&&c.f.ear.settled.under===8},
  {name:'Hold the hunters on a field impression',steps:[fieldWire,go('leave list out @wildsHall loft watchCrew rescue1 noiseecho throw7')],check:c=>c.f.ear.board?.used||!!c.f.ear.won[1]},
]
// Movement uses the same visible range, concealment and alarm values a player
// sees. Stop at one for a tag, on top of the track for a portrait.
const slow=(range=1)=>Array.from({length:(5-range)*2},()=>c=>{
  if(c.f.track.range<=range)return 'wait'
  return c.f.track.cover?'wilds:creep':'wilds:hide'
})
const note=(id,last='draw leave list')=>[go('find'+id+' follow'),slow(),go('study '+last)]
const outside=['wear:wildsGlass',go('@woods field')]
const held=[start,go('park hall'),outside,note('woods0','catch list out @wildsHall park settle')]
const nursery=[held,go('audience welcome pen hall @woods field findwoods2 follow hide rush study creep hide catch list out @wildsHall park settle design raise pen audience'),
  Array(4).fill('wilds:welcome'),'wilds:pen']
const file=[start,outside,note('woods0'),note('woods1'),note('woods2'),note('woods3'),go('out @wildsHall museum')]
const place=[go('arrange catalogwoods0 placedraw catalogwoods1 placedraw catalogwoods2 placedraw catalogwoods3 placedraw foyer touring tour inviteblind tour')]
const lesson=()=>c=>'wilds:answer'+c.f.exam.ids.indexOf(c.f.exam.answer)
tests.push(
  {name:'Stock a pond after preparing the trays',steps:[
    'go:green','spin','go:market',Array(3).fill('buy:fish'),'buy:herb','buy:herb','go:green','go:woods','wood','wood',
    go('@wildsHall sign shop camera rub wash hall park design buildbank pen audience rationfish ponds')],
    check:c=>c.has('wildsPlate',8)&&c.f.pond&&c.f.rations&&c.f.pens[4].feature==='bank'&&!c.has('fish')},
  {name:'The last place in the nursery',steps:[nursery,go('first1 audience tickets welcome')],
    check:c=>c.f.pens[4].stock[0].id==='woods2'&&c.f.pens[4].stock.every(q=>q.n===7)&&c.f.daybook.includes('3 coin. 1 young.')},
  {name:'Perch fry from the Willows',steps:['go:green','go:market','buy:wood',go('@green @woods @wildsHall sign @woods @angWillow'),
    'angle:begin','angle:pagefolk','angle:bed','angle:back','angle:pageboard','angle:scoop',go('@woods @wildsHall park audience fry')],
    check:c=>c.f.pond&&!c.has('angFry')},
  {name:'A marked bee',steps:[start,outside,go('findwoods0 follow'),slow(),'wilds:study',{id:'wilds:tag',answer:'Alice'},go('list marked')],check:c=>c.f.book.woods0.name==='Alice'&&c.f.target==='woods0'},
  {name:'Placement',steps:[held,go('audience welcome pen free0')],check:c=>c.done('wilds:park')&&c.f.releases===1},
  {name:'Three nights out of the pen',steps:[held,go('free0 hall @woods'),'wood',go('field ground counts screen0'),Array(9).fill('rest')],
    check:c=>{const l=c.f.land.woods,r=l.returns[0];return r.counts.length===3&&!r.aid&&r.counts.at(-1)>0&&c.done('wilds:rooted')&&l.rooted[0]}},
  {name:'The school',steps:[file,place,go('foyer lesson quiz'),lesson(),lesson(),lesson()],check:c=>c.done('wilds:teacher')&&c.f.applause.school===20},
  {name:'Across the web',steps:[start,outside,go('findwoods0 follow'),slow(),go('study branch')],check:c=>c.f.target!=='woods0'&&Object.keys(c.f.relations).length===1},
  {name:'Case of the henhouse',steps:[start,go('office fileyard hall'),outside,'wilds:sill',note('woods2'),'wilds:leaf2',note('woods11'),go('sloe out @green field boy out @woods field kin out @wildsHall office fees')],check:c=>c.done('wilds:yard')&&c.has('wildsPelt')},
  {name:'Growth',steps:[start,'go:woods','go:green','go:market','buy:wood','buy:herb','go:green','go:woods','go:wildsHall',outside,go('ground refuge build makehedge makepool overview counts'),Array(6).fill('rest')],check:c=>c.f.land.woods.cover>=7&&c.f.land.woods.water>=5&&c.f.land.woods.pop.every(n=>n>0)}
)

const woodCase=[start,go('office filemother hall @woods @fen field leaf2'), 'wear:wildsGlass', note('fen11','tag list otter out @woods @green @market @quay field landing')]
const named=[start,go('park hall'),outside,go('findwoods0 follow hide rush study creep'),{id:'wilds:tag',answer:'Anne'},go('list marked')]
const heldMark=[named,go('follow hide rush hide catch list out @wildsHall park settle')]
const soldMother=[woodCase,note('quay1'),go('pole out @market @green @woods @fen field marked follow'),slow(),go('trap list foster out @woods @wildsHall office'),Array(6).fill('rest'),go('visit')]
tests.push(
  {name:'A round trip creates no stock',steps:[start,go('park hall'),outside,go('findwoods0 follow hide rush study creep hide catch list out @wildsHall park sendBack')],check:c=>c.day===1&&c.f.land.woods.pop[0]===4},
  {name:'An empty paint pot',steps:[named,go('follow hide rush hide trap list findwoods0 follow')],check:c=>!c.f.track.marked&&!c.f.tags.woods&&c.f.book.woods0.sold.startsWith('Anne')},
  {name:'Leave the marked one alone',steps:[named,go('other hide rush hide trap list marked follow')],check:c=>c.f.track.marked&&c.f.book.woods0.name==='Anne'},
  {name:'One bee in two places',steps:[heldMark,go('hall @woods field findwoods0 follow')],check:c=>!c.f.track.marked&&c.f.pens[4].stock[0].named==='Anne'&&c.f.book.woods0.away},
  {name:'Return the marked bee first',steps:[heldMark,go('free0 hall @woods field marked follow')],check:c=>c.f.track.marked&&!c.f.pens[4].stock[0].named&&!c.f.book.woods0.away},
  {name:'Three wet paw prints',steps:soldMother,check:c=>c.done('wilds:mother')&&c.f.orphaned&&!c.has('wildsWader')&&c.f.land.fen.care>=2}
)
const cable=[start,go('office filestamp hall @woods @fell field wire leaf2'),'wear:wildsGlass',note('fell11'),go('out @woods @green @market @pass @ruin field endWire out @pass @market @green @woods @wildsHall office alibi')]
tests.push(
 {name:'Reading by feel',steps:[file,place,go('foyer arrange catalogwoods0 placestudy catalogwoods1 placestudy catalogwoods2 placestudy catalogwoods3 placestudy foyer touring tour')],check:c=>c.done('wilds:guide')&&c.has('wildsSeal')},
 {name:'Dry plate',steps:[start,go('shop rent hall'),outside,go('findwoods0 follow'),slow(0),go('study frame lens0 speed0 lamp photo')],check:c=>c.f.book.woods0.plate>=4},
 {name:'The charge',steps:cable,check:c=>c.done('wilds:stamp')&&c.f.land.fell.refuge},
 {name:'The mother',steps:[woodCase,note('quay1'),go('pole out @market @green @woods @fen field homeBank out @woods @wildsHall office'),Array(6).fill('rest'),'wilds:visit'],check:c=>c.has('wildsWader')},
 {name:'A new landing for Arlet',steps:[woodCase,note('quay1'),go('pole out @market @green @woods'),'wood',go('@fen field shift out @woods @wildsHall office'),Array(6).fill('rest'),go('visit hall @woods @green @market @quay field findquay1 follow')],check:c=>c.has('wildsWader')&&c.f.moveOtter&&c.f.track.cover},
 {name:'Off the books',steps:[start,outside,go('findwoods0 follow'),slow(0),go('study trap list ground clear')],check:c=>c.f.land.woods.hunt>0&&c.f.sales===1&&c.has('wildsDust')}
)
const links=go('field ground corridor out')
const fourRoads=[start,go('office filecolony hall shop rub rub hall @woods @green @market'),Array(4).fill('buy:rope'),go('@green @woods'),links,'go:fen',links,go('@woods @green @market @quay'),links,'go:coast',links,go('@quay field survey'),Array(9).fill('rest'),go('out @coast field check out @quay @market @green @woods @wildsHall office maps')]
const owl=[start,go('office filelight hall @woods @green @market @pass @high @frost field catt leaf2'),'wear:wildsGlass',note('frost10'),go('plates out @high @pass @market @green @woods @wildsHall office publish')]
tests.push(
 {name:'Ledge',steps:owl,check:c=>c.done('wilds:light')&&c.f.land.frost.hunt>=3},
 {name:'Little crossing',steps:fourRoads,check:c=>c.done('wilds:colony')&&c.f.sample.length===3},
 {name:'Named animal',steps:[start,outside,note('woods0','tag list marked'),Array(3).fill('rest'),'wilds:follow',slow(),'wilds:sight'],check:c=>c.f.book.woods0.notes.length===1}
)
