export const m=s=>s.split(' ').map(k=>'monk:'+k)
export const door=['go:green','go:woods','go:fell','go:red','go:mkHall','monk:join']
export const study=[
  [m('step0 even even right left left right'),m('step1 left right left right left right right right'),m('step2 left right right left left right right left left right')],
  [m('water0 run01 run12 run20 run12 run01 run12 run20'),m('water1 run01 run12 run20 run12 run20 run12 run01 run12 run20'),m('water2 run03 run32 run03 run21 run32 run03 run12')],
  [m('ring0 cw0 cw0 cc1 cw2 cw2'),m('ring1 cc1 cw2'),m('ring2 cw0 cw0 cw1 cw1 cw2 cw2')]
]
export const arts=(n=1)=>['mkSteps','mkBath','mkWheel'].map((k,i)=>['go:'+k,study[i].slice(0,n),'go:mkHall'])
export const all=[door,arts(3)]
export const tests=[
  {name:'the three teachers',steps:all,check:c=>c.done('monk:dark')&&c.f.texts.length===3&&c.has('mkPole')},
  {name:'walk away mid lesson',steps:[door,'go:mkSteps',m('step0 left right back back'),'go:mkHall','rest','go:mkSteps',study[0][0].slice(1)],check:c=>c.f.depth[0]===1&&!c.f.game}
]

export const ladder=[
  m('vow wearfew'),'go:mkYard',m('twig post draw ask'),'go:mkHall',
  m('vow wearopen'),'go:mkYard',m('boat draw ask post draw ask rightward'),'go:mkHall',
  m('vow wearstone'),'go:mkYard',m('skin word ask post'),'go:mkHall'
]
tests.push({name:'three vows and a place by the window',steps:[door,arts(2),ladder],check:c=>c.done('monk:vowed')&&c.done('monk:mirror')})
