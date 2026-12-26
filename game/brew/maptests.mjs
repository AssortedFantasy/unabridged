import {b,home,start,pair} from './tests.mjs'
const arrive=[home,'go:brewMapRoom','brew:maps']
const route=['023102','502s3541','3542352','02354543','54154154','35s410235','03201241','3510235101']
const play=(i,j=0,seq=route[i])=>b('model'+i,...Array.from(seq,k=>k==='s'?'accentstrain':'pipe'+k),'settle'+j)
const full=[arrive,...[0,1,2,3,4,5].map(i=>play(i))]
export const mapTests=[
  {name:'six cool margins',steps:[arrive,...[0,1,2,3,4,5].map(i=>play(i,1)),b('boiler','pan3','pan1','heatblue','boilwait','boilwait','drawmap')],
    check:c=>c.has('brewSwift')&&c.f.country.best.slice(0,6).every(x=>x>=3)},
  {name:'A country in each sleeve',steps:[full,play(7,0),b('boiler','pan1','pan0','heatblue','boilwait','drawmap')],
    check:c=>c.has('brewLeech',2)&&c.has('brewSurge')&&c.done('brew:inside')},
  {name:'the little door',steps:[full,play(7,1),b('boiler','pan2','pan2','heatfree','boilwait','wearmap','lid'),'wear:brewChart'],
    check:c=>c.trait('fire')===6&&c.done('brew:door')},
  {name:'a house call in the wood',steps:[arrive,play(0,1),'wear:brewChart','go:brewHouse','go:fen','go:woods','brew:rounds01'],
    check:c=>c.at==='brewMapRoom'&&c.has('herb',2)},
  {name:'a real prescription',steps:[start,pair(0,0),'go:brewHouse','go:brewMapRoom',b('maps','cabinet','inlet0','outlet0','pipesDone','model0','accentreverse','pipe0','unpour','pipe0')],
    check:c=>c.f.country.game.ink===2&&c.f.country.game.q[0]===2}
]
