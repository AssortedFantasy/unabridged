import {position} from './play.mjs'
import {score} from './board.mjs'
const enter=['go:green','go:vine','go:free','go:spire','go:draughtsCourt']
const a=s=>s.split(' ').map(k=>'draughts:'+k)
const play=(line,prefix='push')=>Array.from(line,m=>'draughts:'+prefix+m)
const pair=line=>play(line,'both')
const slides=line=>Array.from(line,m=>'draughts:slide'+parseInt(m,16))
const pearl=[enter,a('meetpearl'),play('57373535')]
const door=[pearl,a('stairs name billdoor peek'),pair('35353535')]
const printRoute=line=>line.split(' ').flatMap(m=>['cards:rvpair'+m[0],'cards:rvland'+m[1]])
export const tests=[
  {name:'reconsider a narrow loss without rewriting it',steps:[enter,a('meetpearl'),play('24242131'),
    a('study review practice save earlier again2 retract again2 again0 again3 again0')],
    check:c=>c.f.games===1&&c.f.records.pearl.loss===1&&!c.f.records.pearl.win&&c.count('coin')===12&&
      score(position(c.f.last))==='9–10'&&score(position(c.f.study.practice.boards[0]))==='5–4'},
  {name:'the downstairs board stays on file',steps:[door,a('out study keep drawer look1 practice save'),
    pair('535'),a('retract both5 leavePractice')],
    check:c=>c.f.games===3&&c.f.study.name==='Fay the Tanner'&&c.f.study.original===c.f.kept.linked.boards[1].line},
  {name:'a reply for Pearly’s father',steps:[enter,a('study puzzle7 set4 set2 close out askPearl'),
    'go:spire','go:free','go:vine',a('seeBunt endBunt'),'go:free','go:spire','go:draughtsCourt',a('meetpearl bunt push1')
  ],check:c=>c.f.game.seen&&c.done('draughts:keys')},
  {name:'the seven bedrooms',steps:[door,a('toy point slide4 lift cover toy'),slides('48f2f5'),a('all'),slides('f1702c661b216392eb4'),a('closeHouse out sleep')],check:c=>c.has('draughtsLatch')&&c.f.best===19},
  {name:'print an original win, feed a rival stale analysis',steps:[
    'go:green','go:market','buy:ink','go:green',enter.slice(1),a('meetpearl'),play('35051243'),
    a('study keep review near compose close column'),'rest','rest',a('mail out leak meetporter push3')
  ],check:c=>c.f.game.watch==='35051243'&&c.done('draughts:setter')&&!c.f.print.when},
  {name:'opponent recognises the repeat',steps:[
    enter,a('meettanner'),play('27472402'),a('meettanner'),play('27472402')
  ],check:c=>c.f.records.tanner.river==='27472402'&&c.f.games===2},
  {name:'the night post brings a letter to Crow Court',steps:[
    'go:green','go:cardsParlour','cards:join','cards:verso','cards:sailpint',printRoute('20 01 02 20 11 02 00 31 02'),'cards:rvsign',
    'cards:rvpost','cards:rvaddressvine','cards:rvaddressmine','cards:rvaddressdraughtsCourt','cards:rvdispatch',
    printRoute('00 11 02 20 01 10 30 21 32'),'cards:rvopen','cards:rvride','cards:rvnext','cards:rvnext',a('meettanner')
  ],check:c=>c.has('cardsPouch')&&c.done('cards:answer')&&c.f.game.tips===2},
  {name:'two legs, title by a point',steps:[pearl,a('meettanner'),play('27472402'),a('meetmina'),play('42561535'),a('meetmina'),play('24242424')],check:c=>c.has('draughtsPin')},
  {name:'practice, suspend and resume',steps:[enter,a('meetpearl rules tip chalk try3 try2 undo real rise sit concede stay'),play('57373535'),a('stairs name wax'),play('57373535')],check:c=>!c.f.game&&c.f.games===2},
  {name:'old letters',steps:[enter,a('study'),['4','6','4','35','40','74','73','42','25'].map((line,i)=>[a('puzzle'+i),play(line,'set'),a('close')])],check:c=>c.has('draughtsLens')},
  {name:'split the bet',steps:[door,a('billfix'),pair('16214346')],check:c=>c.done('draughts:short')},
  {name:'three releases and a school',steps:[door,a('billcage'),pair('35735737'),a('billlock'),pair('13513513'),a('hire shift school')],check:c=>c.has('draughtsGlove')&&c.done('draughts:school')},
]
