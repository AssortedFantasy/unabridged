export const start=['go:green','go:vine','go:steppe','go:sun','go:jade','go:forestRoot']
export const route=str=>str.split(' ').map(id=>id.includes(':')?id:'forest:'+id)
export const bell=[start,route('tag up1 pipes fork1 set1x2 up3 knock')]
const ask=[bell,route('news home prints')]
export default [
  {name:'six-stream car',steps:[ask,route('pipes fork0 set0x6 pipes fork1 set1x6 lift supper')],check:c=>c.at==='forestBell'&&c.f.family==='lift'&&c.has('forestComb')},
  {name:'glass car',steps:[ask,route('up2 beds skim close home basket')],check:c=>c.f.family==='box'},
  {name:'single-stream scent',steps:[start,route('fish up1 lure3 up3 knock')],check:c=>c.f.open},
  {name:'cross to Ink',steps:[start,route('up1 up4 ink down2 sleep up5')],check:c=>c.has('forestLung')&&c.has('forestSeed')},
  {name:'five singers',steps:[start,route('hold pipes fork2 set2x1 pulse')],check:c=>c.f.choir}
]
