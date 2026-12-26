const enter=['go:green','go:vine','go:free','go:spire','go:draughtsCourt']
const a=s=>s.split(' ').map(k=>'draughts:'+k)
const play=(line,prefix='push')=>Array.from(line,m=>'draughts:'+prefix+m)
const pair=line=>play(line,'both')
const pearl=[enter,a('meetpearl'),play('57373535')]
const door=[pearl,a('stairs name billdoor peek'),pair('35353535')]
export const tests=[
  {name:'two legs, title by a point',steps:[pearl,a('meettanner'),play('27472402'),a('meetmina'),play('42561535'),a('meetmina'),play('24242424')],check:c=>c.has('draughtsPin')},
  {name:'practice, suspend and resume',steps:[enter,a('meetpearl rules tip chalk try3 try2 undo real rise sit concede stay'),play('57373535'),a('stairs name wax'),play('57373535')],check:c=>!c.f.game&&c.f.games===2},
  {name:'old letters',steps:[enter,a('study'),['4','6','4','35','40','74','73','42','25'].map((line,i)=>[a('puzzle'+i),play(line,'set'),a('close')])],check:c=>c.has('draughtsLens')},
  {name:'split the bet',steps:[door,a('billfix'),pair('16214346')],check:c=>c.done('draughts:short')},
  {name:'three releases and a school',steps:[door,a('billcage'),pair('35735737'),a('billlock'),pair('13513513'),a('hire shift school')],check:c=>c.has('draughtsGlove')&&c.done('draughts:school')},
]
