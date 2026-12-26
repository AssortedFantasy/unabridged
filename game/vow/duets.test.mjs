// Real routes including both early access via Evelin and posthumous access via an ending.
const go=(...sites)=>sites.map(s=>'go:'+s)
const v=(...ids)=>ids.map(s=>'vow:'+s)
const past=['path:past','path:pastcourt']
const begin=[past,v('open','start','word2'),go('green'),v('open','well'),go('inn'),v('open','turn','want2')]
const early=[begin,go('green','market','pass','ruin'),v('open','page'),go('court','free'),v('open','eve','burn','school')]
const hear=(k,s)=>[v('listen'+k),[...s].map(ch=>'vow:'+({'0':'mouth0','1':'mouth1',b:'both',r:'breath'}[ch])),v('duetFinish')]
const plum=hear('table','00101br1')
const patrol=hear('gate','1001br0011')
const gate=[go('court'),v('open','followgate','listenDoor','drill1','drill0','drill1','retain2','nightguard')]
const sign=[go('free','vine'),v('open','followtable','assign2','assign0','assign1','backLine','assign2','deed','pick')]
const care=[go('green','market'),v('open','glass'),go('green','inn'),v('open','attend','take','watch')]
const water=[go('green','market','quay','coast'),v('open','beach','endalone')]
const a=s=>s.split(' ').map(k=>'affairs:'+k)
const windows=[
 go('affairsStair'),
 a('visitc meet dish1 dish3 dish0 walk reply0 walk reply1 court promise clinic'),
 'WDRC CDRW WWRD RCCD DDWR CDWR'.split(' ').map(row=>['affairs:choose0',[...row].map(ch=>'affairs:do'+ch),'affairs:live']),
 a('wake marry stairs dot bucket coursec up up hold pane0 down down deposit stairs'),
 go('free'),v('open','school')
]
export const duets=[
 {name:'The woman under the cup',steps:[early,windows,hear('cup','0011rb01b'),v('out','followcup','immerse'),go('affairsStair'),a('dot coursec up pane1 pane0 up hold pane1')],check:c=>c.done('vow:cress')&&c.state.flags.affairs.dot.bundle.length===3},
 {name:'A third remedy from the speaking room',steps:[early,plum,patrol,gate,sign,go('green','inn'),care,v('case'),water],check:c=>c.f.saved==='case'&&c.has('vowBoots')&&c.f.sanctuary&&c.done('vow:end')},
 {name:'The family letter',steps:[begin,care,v('letDie'),go('green','market','quay','free','court','still'),v('open','boat','endalone'),go('court','free'),v('open','school'),plum,patrol,hear('home','0b1010101rb'),go('quay','coast'),v('open','followhome','letterEnd0','carry1')],check:c=>c.has('vowLetters')&&c.done('vow:inherit')&&c.f.clinic.cases.home.tie},
 {name:'A pilot for the twins',steps:[early,hear('river','1br01b010'),go('court','still'),v('open','followriver','ferry3','float','ferry2','ferry1','passage','cross')],check:c=>c.has('vowBird')&&c.at==='quay'&&c.f.clinic.cases.river.tie}
]
