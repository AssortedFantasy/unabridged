const entry=['go:green','go:woods','go:fell','go:hearthEnd','hearth:name']
const route=s=>s.trim().split(' ').map(id=>id.startsWith('@')?'go:'+id.slice(1):'hearth:'+id)
const run=(name,s,check)=>({name,steps:[entry,route(s)],check})
const grow=(...a)=>a.map(([root,top,n])=>'stock'+root+' scion'+top+' cut'+n+' force pick').join(' ')
const desk=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):'deeds:'+k)
const stairs=['112','322111010','030010121','03303232','03203301','30301111232030'].map(s=>route('cross '+[...s].map(k=>'knock'+k).join(' ')))
const full='people seet seem seef seec home rooms rt rT rm rM rf rF home day '
const sleepNext=k=>['hearth:rooms','hearth:ryou',c=>{
  const s=c.f.map,i=s.indexOf(k),j=i%5===0?i+1:i-1
  return 'hearth:r'+s[j].replace('@','you')
},'hearth:home','hearth:day']
export const tests=[
  {name:'Letter from home',steps:[entry,route('rooms ryou rT pin rh ryou home day day day day day keybox keyh'),'rest','rest','rest',route('@hearthEnd keybox'),{id:'hearth:returnKey',answer:'Save the corner for me.'},route('home day day day keybox keyh'),'rest','rest','rest',route('@hearthEnd keybox returnKey')],check:c=>c.has('hearthNoteh')&&c.f.reply.h==='Save the corner for me.'},
  run('house on good terms',full+'doors pairht trade pairct care pairfm care home below listen cross',c=>c.done('hearth:whole')&&c.f.max===4&&c.f.step.n===0),
  {name:'Visit of Patience',steps:[entry,route(full),sleepNext('h'),sleepNext('h'),route('guests guesth home'),sleepNext('h'),route('guests intent1 home'),sleepNext('W'),sleepNext('n'),route('guests ruleh1 home day')],check:c=>c.f.rule==='h1'&&c.f.hosts===1},
  {name:'Two arrivals, estate street',steps:[
    desk('@green office lift job0 load0 turn lane0 load1 lane1 load2 lane0 load3 lane2 away @woods drop @fell drop @woods @green office lift giftpin out'),
    route('@woods @fell @hearthEnd name rooms pin skate0 home below listen'),stairs,route('room @fell @woods @green'),
    desk('office lift job5 load2 lane0 load0 turn lane2 load3 lane2 load4 lane0 load1 lane0 away @woods @fen drop @woods @fell drop @woods @green office lift giftdoor back view cash out'),
    route('@woods @fell @hearthEnd double passgreen'),desk('yard otherStair')
  ],check:c=>c.at==='hearthEnd'&&c.done('hearth:twice')&&c.has('hearthDoor')&&c.has('hearthCandle')},
  run('the open belt','people seef home day people seef bill fight0 wheel hook low toss fight1 push low hook toss lesson fight2 low toss fight3 push hook wheel fight4 push wheel fight5 low hook toss',c=>c.done('hearth:ear')&&c.has('hearthBelt')),
  run('dog court','people seem home rooms rm rM home day people seem writ sniff0 sniff1 bowl1 bowl2 judge sniff2 sniff3 sniff4 sniff5 bowl0 bowl4 judge kennel '+['13','25','34','02'].map(s=>'sniff1 sniff3 bowl'+s[0]+' bowl'+s[1]+' judge').join(' '),c=>c.has('hearthNose')&&c.done('hearth:court')),
  run('surgeon’s orchard','people seec home rooms pin rc rC home day day day day people seec buds '+grow([0,1,2],[3,0,3],[4,1,4],[5,0,5])+' teach '+grow([0,1,5],[1,7,2],[0,6,3],[2,9,2])+' forget1 '+grow([1,3,1],[10,6,4]),c=>c.done('hearth:orchard')&&c.has('hearthHook')&&c.has('hearthSpur')),
  run('horse through the wall','people seet home rooms ryou rH pin rt ryou home day day day day people seet whistle '+['bso','lor','rol','sra','aos'].map(s=>[...s].map(k=>'drop'+k).join(' ')+' breathe').join(' ')+' ride hat @hearthEnd send dropa drops dropr daboil',c=>c.has('hearthHair')&&c.trait('sight')&&c.trait('speed')&&c.f.until===c.hour+48),
  run('funeral tour','people seem home day day day people seen portrait title act0 act1 act5 act3 show troupe act0 act1 act7 act4 show tour2 show tour5 rolem show cut cut cut cut tour3 act2 act6 act0 act1 show cut cut cut cut tour4 act1 act7 act4 act2 show',c=>c.done('hearth:tour')&&c.has('hearthPlay')),
  run('neighbours','rooms rh rK home day doors pairhn trade',c=>c.f.pairs.hn==='trade'&&c.has('ink')),
  run('a canter with two good beds',full+'doors pairht care home day',c=>c.f.used.includes('ht')),
  run('spruce even with his own shed',full+'doors pairht trade home rooms rT rK home day',c=>c.f.used.includes('ht')),
  run('walking song','day rooms rn rN ryou rH home people seeh askH walkN walkW walkH walkT walkh wall lane @hearthEnd home rooms ryou rH pin rh rH home day day people seeh learn plan0 home day people seeh recall0',c=>c.has('hearthCrook')&&c.f.walks[0].map===c.f.map)
]
