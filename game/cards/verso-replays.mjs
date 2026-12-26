const pick=s=>s.split(' ').map(k=>'cards:'+k)
const enter=['go:green','go:cardsParlour',pick('join verso')]
const runs={
  pint:'20 01 02 20 11 02 00 31 02',
  lock:'10 01 10 10 11 31 30 31 32',
  finch:'00 30 02 20 02 20 21 10 12',
  cast:'30 00 02 00 01 00 11 11 02',
  debt:'10 11 21 30 32 31 30 22 30',
  helm:'00 10 02 01 12 12 10 21 32',
  knot:'10 11 30 00 21 01 10 02 00'
}
const route=k=>[pick('sail'+k),runs[k].split(' ').map(p=>pick('rvpair'+p[0]+' rvland'+p[1])),pick('rvsign')]
export const versoTests=[
  {name:'two sides, a cut, a replay and a new binding',steps:[
    enter,pick('sailpint rvrules rvreturn rvpair1 rvcut0 rvland2 rvout verso rvundo rvquit rvscrap'),
    route('pint'),route('lock'),route('finch'),route('knot'),pick('rvspine rvbindthread rvpeople rvseelock rvmate rvalley rvriver sailhelm rvpair1 rvpay0 rvpay1 rvland0 rvrestart')
  ],check:c=>c.done('cards:boundthread')&&c.has('cardsNeedle')&&c.f.verso.game.b.brass[1]===4&&c.f.verso.game.stay===1},
  {name:'the other shore',steps:[
    enter,route('cast'),route('debt'),route('helm'),pick('rvpeople rvseehelm rvescort rvout'),'go:green','go:vine','go:free','go:spire',pick('settlehelm helphelm')
  ],check:c=>c.f.verso.people.helm==='ashore'&&c.has('rope')},
]
