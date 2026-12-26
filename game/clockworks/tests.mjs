const move=id=>'clockworks:'+id
const draw=answer=>[move('write'),{id:move('ink'),answer}]
const begin=['go:green','go:vine','go:orchard','go:clockworksYard',move('start')]
const play=(i,code)=>[i?[move('menu'),move('open'+i)]:[],code?draw(code):[],move('launch')]
const first=[begin,play(0,'D3S')]
const glass=[first,move('menu'),move('open7')]
const stamps=['A3R B3B C3R D3Y','A3Y B3B C3Y D3. A1R B1B','A3R B3Y C3B D3R A1. B1.','A3B B3R C3B D3R E3B']
const order=(i,code)=>[move('orders'),move('pin'+i),draw(code),move('pay')]
export const tests=[
  {name:'flight school',steps:[begin,move('edit'),move('row3'),move('cellD3'),move('setS'),move('done'),move('launch'),
    play(1,'E2T E4T A4T A2E'),play(2,'E1W E5W'),play(3,'E2S E3W A3S A4E E4S E5W'),play(4),play(5,'E1S E4E'),play(6,'C2N C1E C4S C5E')],
    check:c=>c.done('clockworks:ladder')&&c.has('clockworksBee')},
  {name:'a letter home',steps:[first,move('work1'),'wait',move('work1'),'wait',move('press'),move('inkpot')],check:c=>c.has('ink')&&c.f.dye.P===0},
  {name:'wedding catches two bees',steps:[glass,draw('A3R B3B C3R D3Y'),move('file'),move('save0'),move('done'),draw('C3S B3E'),move('file'),move('load0'),move('orders'),move('pin0'),move('pay')],check:c=>c.f.paid.length===1},
  {name:'all the liveries',steps:[glass,order(0,stamps[0]),
    move('gates'),move('gate1'),move('done'),...stamps.slice(1).map((s,i)=>order(i+1,s)),order(4,'A3R B3R C3B D3. E3. A1R C1Y'),order(5,'A3R B3B C3Y A1R B1Y C1R')],check:c=>c.done('clockworks:master')},
]

