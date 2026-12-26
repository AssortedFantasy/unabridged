const move=id=>'clockworks:'+id
const draw=answer=>[move('write'),{id:move('ink'),answer}]
const begin=['go:green','go:vine','go:orchard','go:clockworksYard',move('start')]
const play=(i,code)=>[i?[move('menu'),move('open'+i)]:[],code?draw(code):[],move('launch')]
const first=[begin,play(0,'D3S')]
const glass=[first,move('menu'),move('open7')]
const stamps=['A3R B3B C3R D3Y','A3Y B3B C3Y D3. A1R B1B','A3R B3Y C3B D3R A1. B1.','A3B B3R C3B D3R E3B']
const order=(i,code)=>[move('orders'),move('pin'+i),draw(code),move('pay')]
const r=(...steps)=>steps.map(a=>'clockworks:round'+a)
const set=(k,t,n)=>r('channel'+k,'tool'+t,'step'+n)
const trial=i=>r('cases','case'+i)
const revive=[first,play(1,'E2T E4T A4T A2E'),play(2,'E1W E5W'),play(4),play(5,'E1S E4E'),play(6,'C2N C1E C4S C5E')]
const orchard=['go:clockworksRound',r('join')]
const pool=steps=>steps.split(' ').map(s=>'logic:pool'+s)
export const tests=[
  {name:'a second pawl',steps:[first,move('ribbon'),'go:orchard','go:vine','go:free','go:spire','go:brass','go:lgYard','logic:join','go:lgHouse','go:logicBath',
    pool('start screen cueR admit next sendO punch write bee zero sendP sendP sendP sendG sendY sendY sendY sendG land next split sendB'),
    'go:lgHouse','go:lgYard','go:brass','go:spire','go:free','go:vine','go:orchard','go:clockworksYard',orchard,
    r('tape','takeplain','bind'),set('G','T',1),r('hub','aux','ifripe','wind3')],check:c=>c.f.round.basket[0]===10&&c.state.flags.logic.pool.aid==='PG'},
  {name:'pick while away',steps:['go:green','go:market','buy:oil','go:green','go:vine','go:orchard','go:clockworksYard',orchard,r('auto'),'go:clockworksYard','rest','rest'],check:c=>c.f.round.b.day===12&&c.f.round.basket[0]===12},
  {name:'automatic harvest',steps:[begin,orchard,r('look','see3','hub','wind3','store','pack0','pack1')],check:c=>c.has('clockworksFruit0')&&c.has('clockworksFruit1')&&c.done('clockworks:picker')},
  {name:'the rat with a lease',steps:[revive,move('menu'),move('open0'),move('ribbon'),orchard,
    trial(0),r('tape','takeplain','bind'),set('G','T',1),r('hub','try'),
    trial(1),r('tape','takemine','bind'),set('P','T',0),set('G','P',1),r('hub','try'),
    'go:clockworksYard',move('menu'),move('open7'),draw('A3R B3B C3Y D3R'),move('ribbon'),'go:clockworksRound',
    trial(2),r('tape','takemine','bind'),set('P','P',0),set('G','C',1),set('O','C',1),r('hub','try'),
    trial(3),r('bind'),set('P','D',0),set('G','T',0),r('hub','try'),
    trial(4),r('bind'),set('P','S',0),set('O','P',1),r('hub','try','home')],
    check:c=>c.done('clockworks:ransom')&&c.has('clockworksRat')&&c.f.round.b.day===0},
  {name:'flight school',steps:[begin,move('edit'),move('row3'),move('cellD3'),move('setS'),move('done'),move('launch'),
    play(1,'E2T E4T A4T A2E'),play(2,'E1W E5W'),play(3,'E2S E3W A3S A4E E4S E5W'),play(4),play(5,'E1S E4E'),play(6,'C2N C1E C4S C5E')],
    check:c=>c.done('clockworks:ladder')&&c.has('clockworksBee')},
  {name:'a letter home',steps:[first,move('work1'),'wait',move('work1'),'wait',move('press'),move('inkpot')],check:c=>c.has('ink')&&c.f.dye.P===0},
  {name:'wedding catches two bees',steps:[glass,draw('A3R B3B C3R D3Y'),move('file'),move('save0'),move('done'),draw('C3S B3E'),move('file'),move('load0'),move('orders'),move('pin0'),move('pay')],check:c=>c.f.paid.length===1},
  {name:'all the liveries',steps:[glass,order(0,stamps[0]),
    move('gates'),move('gate1'),move('done'),...stamps.slice(1).map((s,i)=>order(i+1,s)),order(4,'A3R B3R C3B D3. E3. A1R C1Y'),order(5,'A3R B3B C3Y A1R B1Y C1R')],check:c=>c.done('clockworks:master')},
]






