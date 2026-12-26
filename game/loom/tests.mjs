import {streets} from './streets.mjs'
const entry=['go:green','go:vine','go:free','go:spire','go:loomHouse']
const l=s=>s.split(' ').map(k=>'loom:'+k)
const cut=answer=>({id:'loom:cut',answer})
const job=(k,strip)=>['loom:job'+k,cut(strip),'loom:release']
const start=[entry,l('start addA release addB addC release mode mode1 addA release mode mode3 addC release mode mode5 addA release')]
const trip=(id,tape)=>['loom:street'+id,tape.split('/').map(s=>[cut(s),'loom:drop'])]
const arrival=[start,'loom:down',trip('door','C')]
const all=[start,'loom:down',streets.map(s=>trip(s.id,s.cut))]
const works=['loom:step','go:loomWorks']
const empty=l('run watch empty')
const call=i=>[c=>Math.floor(c.time/4)===i?'loom:team':'loom:bell'+i,c=>c.f.pairs.includes(c.f.rota[i])?'wait':'loom:team']
const flight=(id,moves)=>['cloth:launch'+id,...[...moves].map(k=>'cloth:fly'+['coast','dive','climb','slip','brake','lift','race']['gdcsblr'.indexOf(k)])]
const backToSchool=['loom:inside','loom:up','go:spire','go:free','go:vine','go:green','go:market','go:clothYard','go:clothLoom','go:clothSchool']
export const tests=[
  {name:'Keep the spare reed and its trigger in one pigeonhole',steps:[arrival,works,l('feed feed2'),cut('-CHDCHA'),'loom:swap',cut('+AHBB'),
    l('trip trip1 plans file0 menu clear feed feed0 trip trip0 plans fetch0'),empty],
    check:c=>c.f.mill.trip===1&&c.f.mill.record===48&&c.has('loomBobbin')},
  {name:'Two schools string a cable and fly the weights sideways',steps:[all,works,l('feed feed2'),empty,'go:loomSill',
    l('slate model post'),call(1),backToSchool,flight('green','ggg'),flight('gull','dsglsgb'),
    flight('oven','ggds'),flight('spool','rlbsc'),flight('star','grcdsb'),flight('wire','cldrggcb'),
    'cloth:aircable',l('cable'),'cloth:aircable',l('inside streetdoor wing')],
    check:c=>c.f.drop.side===0&&c.has('loomKite')&&c.done('cloth:airgull')},
  {name:'All three engine prizes',steps:[arrival,works,l('feed feed1'),cut('+A+C+B+A+C+B'),empty,
    l('feed feed2'),cut('-CHDCHA'),'loom:swap',cut('+AHBB'),l('trip trip1 run'),'go:loomSill','rest','go:loomWorks','loom:empty',
    l('feed feed0 swap'),cut('+C:B'),'loom:swap',cut('+A+CC+C:B'),l('trip trip3'),empty],
    check:c=>c.has('loomBobbin')&&c.has('loomLadle')&&c.has('loomSheave')},
  {name:'A roof and a livelihood',steps:[all,works,l('feed feed1'),cut('+A+C+B+A+C+B'),empty,empty,'go:loomSill',
    l('slate pair0 pair5 pair1 pair4 pair2 pair3 post'),[0,1,2,3,4,5].map(call)],
    check:c=>c.done('loom:kin')&&c.has('loomRoof')&&c.has('loomKite')},
  {name:'The washer’s trick before the barber',steps:[entry.slice(0,4),['mask:start','mask:wash0','mask:wipe1','mask:wipe2','mask:wipe1','mask:wipe0','mask:out','go:loomHouse'],
     start[1],l('down streetdoor shave1')],check:c=>c.f.drop.cols[1]==='1'&&!c.f.routes.soap},
  {name:'A shift from an imported draft',steps:[['go:green','go:market','go:clothYard','go:clothLoom','cloth:ties','cloth:record','go:clothYard','go:market','go:green'],
    entry.slice(1),start[1],'loom:down',trip('door','C'),works,l('feed feed3'),empty],
    check:c=>c.has('loomReel')&&c.f.mill.record===48},
  {name:'All the porters’ demonstrations',steps:[start,'loom:down',streets.map(s=>trip(s.id,s.cut))],
    check:c=>c.has('loomPipe')&&c.has('loomGulls')&&c.has('loomGlass')&&Object.keys(c.f.routes).length===8},
  {name:'Eight gold pins',steps:[start,'loom:down',['B/AB','HC+C/BA/-BA','HB+B/A+C/+A','~B:A/-BC/C','HD-C/HA+A/C+B','-C/-A~B/AB','C+A/HA-A/-B','A-B/~A-B/C-A/+BA'].map((s,i)=>trip(streets[i].id,s))],
    check:c=>c.has('loomMedal')&&c.done('loom:pins')},
  {name:'Reverse interventions and falls',steps:[arrival,trip('soap','C'),l('streetbroth diagram shave0 wind addB drop up down wind')],
    check:c=>!c.f.drop.help&&!c.f.drop.cuts.length&&c.f.drop.cols.join('/')==='a1/2/1/2b'},
  {name:'Learn the shafts by hand',steps:start,check:c=>c.done('loom:under')&&c.count('coin')===22},
  {name:'A working set of public scales',steps:[start,job('clock','ABCA'),job('cream','+A-C'),job('plank','~ABC:A'),
    job('choir','HA HA HA HB HB HC'),job('chalk','HA ~B HC +A'),job('twin','+B~A-C:BHA'),job('all','+A+C+B+A+C+B')],
    check:c=>c.done('loom:house')&&c.has('loomShare')&&c.has('loomThumb')},
  {name:'Keep a cut through a typo',steps:[start,'loom:jobcream',cut('+A-C'),l('book save0 back clear book load0'),cut('!?'),l('trace release')],check:c=>c.f.best.cream.length===2}
]
