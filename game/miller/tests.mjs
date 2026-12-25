const mill=['path:past','path:pastmill']
const use=j=>['path:traincraft','path:take'+j]
const m=s=>s.split(' ').map(w=>w[0]==='@'?'go:'+w.slice(1):'miller:'+w)
function prove(k,routes,code){
  const words=['ask'+k,'changes','reset']
  for(const [i,n] of Object.entries(routes)){
    words.push('key'+i)
    for(let j=0;j<4;j++)if((n^(1<<i))&(1<<j))words.push('effect'+j)
  }
  words.push('pageproof','begin',...code.split('').map(i=>'pull'+i))
  return m(words.join(' '))
}
const home=[mill,m('open studymill askbowl begin pull0 pull1 pull0 pull1 @green open studymill askbucket begin pull2 pull0 pull2 pull0 pagebody'),{id:'miller:frame',answer:'The Local'},m('socket0 mount0 live0'),'wear:millerFrame']
const ferry=[mill,m('open mott tools'),prove('old',{1:3,2:2},'1212'),m('@green @market open'),prove('iron',{1:1,2:10,3:12},'12131213'),m('@quay open')]
const master=[ferry,prove('load',{1:5,2:10},'121121'),m('@market @green @inn open own'),prove('answer',{1:3,2:12},'121121')]
const walk=[home,m('@market open studymill @quay open studymill @coast open studymill @quay @market @green @woods open studymill @fen open studymill @under open studymill @still open studymill @under @mine open studymill @pass open studymill @ruin open studymill @court @free open studymill @vine @green @woods @fell open studymill @woods @green @vine @steppe open studymill')]
const outsider=['path:past','path:pastfield',m('@green @market'),'buy:wood',m('@pass @mine'),'ore','smelt',use('waste')]
export const tests=[
  {name:'Cut wooden pivots and buy wire to keep the iron',steps:[mill,m('open pagestock filepin cutwood filewire buywire')],
    check:c=>c.has('iron')&&!c.has('wood')&&c.has('millerpin',2)&&c.has('millerwire',2)&&c.count('coin')===9},
  {name:'All fifteen movements',steps:[walk,m('pagebody socket1 mount0 socket2 mount0 socket3 mount0 live1 live2')],check:c=>c.done('miller:alphabet')&&c.f.live===7&&c.trait('haul')>=4},
  {name:'The same mine as a rag picker',steps:[outsider,m('open studywaste')],check:c=>c.past!=='mill'&&c.f.studies.waste.includes('mine')&&c.has('millerwire',2)},
  {name:'The same mine as an apprentice',steps:[mill,m('@green @market @pass @mine open studymill')],check:c=>c.f.studies.mill.includes('mine')&&c.count('millerwire')===1&&c.f.tuition===1},
  {name:'No craft history',steps:['go:green'],check:c=>!c.f.open&&!c.f.proved.length&&!c.trait('dig')},
  {name:'Wear a working body',steps:home,check:c=>c.f.bodyName==='The Local'&&c.wears('millerFrame')&&c.trait('dig')>=1&&c.trait('might')>=2},
  {name:'The old man’s pin',steps:[master,m('apart')],check:c=>c.done('miller:mill')&&c.has('millerProof')},
  {name:'Two ends of a rope',steps:[ferry,m('askload partner begin pull1'),prove('load',{1:5,2:10},'12112212').slice(1),
    m('@market @green @inn open'),prove('answer',{1:3,2:12},'121121'),m('shop account pagebody frame socket0 mount0 socket1 mount0 live1 stop'),'wear:millerFrame'],
    check:c=>c.done('miller:together')&&c.done('miller:partners')&&c.f.live===1&&c.trait('dig')>0&&!c.trait('haul')},
  {name:'Join a ship cradle',steps:[mill,use('join'),m('open studyjoin @green @woods open studyjoin pagestock scarf2 pagelocal'),prove('tenon',{0:6,2:1},'0202'),m('@green @vine open'),prove('press',{0:3,2:8},'0202'),m('@green @market @quay @coast @rim open'),prove('cradle',{1:5,3:10},'131131')],check:c=>c.done('miller:join')&&c.f.laminated},
  {name:'Seven abandoned braces',steps:[mill,use('waste'),m('@green @market open studywaste'),prove('brasspin',{0:9,1:2},'0101'),m('@quay @coast open'),prove('oldship',{0:3,3:8},'0303'),m('@sun @high @sky @clock @brass open'),prove('heap',{1:6,2:9},'121121')],check:c=>c.done('miller:waste')&&c.has('millerwire',2)},
  {name:'Hold the empty time',steps:[mill,use('clock'),m('@green open studyclock'),prove('slot',{1:8,2:4},'1212'),m('@vine @free open'),prove('race',{0:6,1:9},'010010'),m('@vine @green @market @pass @high @sky @clock open'),prove('pendulum',{1:7,3:8},'131131')],check:c=>c.done('miller:clock')},
]
