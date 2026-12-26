const orders={w:'west',e:'east',n:'north',s:'south',r:'raise'}
export const nec=(...ids)=>ids.map(id=>'necro:'+id)
export const start=['go:green','go:vine','go:necroPress','necro:open']
export const steps=s=>nec(...[...s].map(k=>orders[k]))
export const dig=(id,s)=>[nec('plan','dig'+id),steps(s)]
export const per=[start,dig('per','rnnwnww')]
export const dog=[per,dig('dog','eeennn')]
export const doc=[per,dig('doc','rnseenne')]
export const band=[per,dig('band','rerenenn')]
export const lord=[dog,dig('lord','renwwwnn')]
export const seal=[lord,dig('doc','rnseenne'),dig('seal','swrnnneee')]
const ride=k=>[nec('riders','ride'+k),'go:vine']
const shadow=(...ids)=>nec('shadow',...ids)
const go=(...ids)=>ids.map(i=>'go:'+i)
const rise=[seal,dig('band','rerenenn'),nec('stand')]
const walk=(...sites)=>nec(...sites.map(s=>'walk'+s))
const echo=(i,path)=>nec('fold'+i,...[...path].map(k=>k==='!'?'swap':k==='.'?'callstill':'call'+orders[k]))
const folds=[echo(0,'wwnnnww'),echo(1,'rnee!ss'),echo(2,'rn!ee!nwnwn')]
const hiring=(...a)=>a.map(k=>'bare:'+k)
const pressToWall=go('vine','green','market','pass')
const ballot=[per,ride('per'),go('green','market','pass'),shadow('shift','shift','shift'),
  hiring('notice','hire'),'oil',hiring('edge','bench','sixth','seat0','seat1','door0','seat2','seat3','door2',
    'shut','rooms','seat5','seat4','work','shut','turn','seat0','seat2','door0','print0','shut','ashes',
    'print2','shut','break','shut','dead','shut')]
const permit=[per,pressToWall,hiring('notice','hire'),'oil',hiring('edge','bench','sixth',
  'shut','rooms','shut','turn','shut','ashes','shut','break','shut','dead','shut','boss'),
  go('market','green','vine','necroPress'),nec('counter')]
export const tests=[
  {name:'The dead swing the vote and work the pans',steps:[ballot,hiring('count3','rotate'),
    go('market','quay','coast'),shadow('shift')],
    check:c=>c.done('bare:rotation')&&c.state.flags.bare.week.lock.includes(3)&&c.count('salt')===3},
  {name:'Fold the roll over the Press names instead',steps:[ballot,hiring('cover0','part')],
    check:c=>c.state.flags.bare.week.lock.join(',')==='2'},
  {name:'Tie the whole shift into one shirt',steps:[permit,folds,nec('bind','back','plan','digper')],
    check:c=>c.done('necro:double')&&c.f.run.will>=2},
  {name:'Stop the hunt and break the infirmary',steps:[seal,nec('plan','digdog','howl','cave','raise','undo','pause')],
    check:c=>c.f.run.quiet===1&&!c.f.run.g.includes('#')&&c.at==='necroPress'},
  {name:'A secret in the quarry',steps:[dog,ride('dog'),go('green','woods'),shadow('boot','bury'),go('green','market','pass','mine'),shadow('sniff','followwoods')],
    check:c=>c.at==='woods'&&c.done('necro:hunt')&&c.f.anchor==='woods'},
  {name:'Two paid shifts and a sleeve on the inside',steps:[permit,folds,nec('share','back'),pressToWall,
    hiring('edge','bench','pairjob'),go('mine'),'ore',go('pass'),'oil',go('market','quay'),'fish',go('coast'),'salt',
    go('quay','market','pass'),hiring('edge','bench','match'),go('market','green','vine','necroPress'),nec('plan','digper')],
    check:c=>c.done('bare:twoshifts')&&c.has('bareSleeve')&&c.f.run.turns===10},
  {name:'Turn the sheet over and silence a hunt',steps:[permit,nec('fold0','silence','callwest','swap','copyPause','continue','copyUndo','copyReset')],
    check:c=>c.f.copy.credit===2&&c.f.copy.a.turns===9},
  {name:'Meet your other shift',steps:[seal,dig('roots','srnnwwn'),dig('band','rerenenn'),dig('mint','nrwesw'),
    nec('counter'),folds,nec('share'),echo(3,'!ee!rwsesrsww')],
    check:c=>c.done('necro:joint')&&c.has('necroBoots')&&c.f.echoes===4},
  {name:'A country with five neighbours',steps:[rise,walk('steppe','sun'),nec('treatsun','dawn'),
    walk('high','pass','mine','under','still'),nec('treatpass'),
    walk('court','ruin','court','still'),nec('treatstill'),
    walk('under','bone','under','mine','pass'),nec('treatbone'),
    walk('high','sun','coast','quay','coast','sun'),nec('treatquay'),
    walk('steppe','vine'),{id:'necro:name',answer:'Undersea'},nec('land','landquay','board','table','regroup','land','landyard')],
    check:c=>c.f.country==='Undersea'&&c.has('necroSpine')&&c.has('necroCrown')&&c.at==='necroPress'},
  {name:'Turn the town on its own spine',steps:[rise,nec('table','goalsun'),walk('steppe','sun'),nec('rotate','reverse','land','landsteppe')],
    check:c=>c.at==='steppe'&&c.f.town.body==='hpbs'&&c.f.town.steam===0},
  {name:'Perrin binds a contract of his own',steps:[per,ride('per'),shadow('shift','shift','shift','shift')],
    check:c=>c.done('necro:wage')&&c.has('herb',8)&&c.has('coin',15)},
  {name:'A counterfoil for every pair',steps:[per,ride('per'),go('green','market','pass'),shadow('slip'),go('market','quay','free'),shadow('shares','shift')],
    check:c=>c.has('ink',2)&&c.done('necro:shares')},
  {name:'Silt remembers Etta',steps:[dog,ride('dog'),shadow('bury'),go('free','quay'),shadow('boot'),go('coast'),shadow('lamp','followvine')],
    check:c=>c.at==='vine'&&c.done('necro:home')},
  {name:'Speak through a drain',steps:[doc,ride('doc'),go('free','court','ruin'),shadow('tube'),go('court','still'),shadow('name','mend')],
    check:c=>c.f.mend>c.hour&&c.done('necro:name')&&c.trait('heart')>=3},
  {name:'A second Moss',steps:[lord,ride('lord'),shadow('borrow'),go('free'),shadow('borrow'),go('vine','orchard'),shadow('vessel','borrow')],
    check:c=>c.done('necro:vessel')&&c.trait('guile')>=3&&c.trait('lore')>=3},
  {name:'Take the whole cellar',steps:[seal,dig('roots','srnnwwn'),dig('band','rerenenn'),dig('mint','nrwesw')],
    check:c=>Object.keys(c.f.perfect).length===8&&c.done('necro:roots')&&c.at==='necroPress'},
  {name:'Suspend a possession and rewind the hunt',steps:[per,nec('plan','digdog','solo','choose12','east','pause'),'rest',nec('resume','undo','hold','choose5','east','again'),steps('eeennn')],
    check:c=>c.done('necro:dog')&&c.f.perfect.dog}
]
