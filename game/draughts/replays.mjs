const enter=['go:green','go:vine','go:free','go:spire','go:draughtsCourt']
const a=s=>s.split(' ').map(k=>'draughts:'+k)
const play=(line,prefix='push')=>Array.from(line,m=>'draughts:'+prefix+m)
const pair=line=>play(line,'both')
const pearl=[enter,a('meetpearl'),play('57373535')]
const door=[pearl,a('stairs name billdoor peek'),pair('35353535')]
const printRoute=line=>line.split(' ').flatMap(m=>['cards:rvpair'+m[0],'cards:rvland'+m[1]])
export const tests=[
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
