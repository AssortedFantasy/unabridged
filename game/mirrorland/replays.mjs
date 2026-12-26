const r=s=>s.split(' ').map(k=>k.startsWith('@')?'go:'+k.slice(1):k.startsWith('!')?k.slice(1):'mirrorland:'+k)
const open=r('@green @market @pass @ruin @glass @mirrorlandShop found')
const league=[open,r('year year')]
const wear='wear:mirrorlandLens'
export const tests=[
  {name:'The mice get a crown',steps:[league,wear,r('roads giftbread back plans save0 pick4 turn1 back plans recall0')],
    check:c=>c.done('mirrorland:league')&&c.trait('craft')===1&&c.count('bread')===3&&c.f.board[4]===0},
  {name:'Ferry and swap',steps:[open,r('pick0 plates fitpot land back pick4 lift back year')],
    check:c=>c.f.tiles[0]==='pot'&&c.f.pop[0]===1&&c.f.pop[4]===0&&c.f.ark===1},
  {name:'A road to an image',steps:[league,wear,r('out @glass focus @ruin focus @pass focus @ruin @glass focus pick1 plates fitruin back year roads landruin')],
    check:c=>c.at==='ruin'&&c.f.council.includes('ruin')}
]
