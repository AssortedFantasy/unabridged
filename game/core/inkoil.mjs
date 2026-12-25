import {active,begin,cancel,feeds,finish,hasTool,known,pack,rank,trained,weatherFor} from './bench.mjs'

// On the floating mat there is no diagonal step. The first cuts close
// behind you. A found path is worth recording in its own right.
const names=['Reed','Berry','Rush']
const kinds=['corePaper','coreDye','coreWax']
const positions=Array.from({length:9},(_,i)=>i)
const col=i=>i%3,row=i=>Math.floor(i/3)
const neighbours=(i,j)=>Math.abs(col(i)-col(j))+Math.abs(row(i)-row(j))===1
const square=i=>['A','B','C'][row(i)]+(1+col(i))
const field=(q,i)=>q.tiles[i]
function summary(q) {
  const lines=[]
  for (const r of [0,1,2]) lines.push(positions.slice(r*3,r*3+3).map(i=>
    square(i)+' '+(q.route.at(-1)===i?'here':q.route.includes(i)?'cut':names[field(q,i)])).join('  ·  '))
  return lines.join('\n')
}
function trail(c,k) {
  const w=weatherFor(c,'herb')
  const t=c.rand(3),s=c.rand(2)?1:2
  const tiles=positions.map(i=>(t+row(i)+s*col(i))%3)
  const gap=c.rand(9)
  tiles[gap]=(1+tiles[gap])%3
  const dry=c.trait('rain')>0||!w.wet
  const extra=(rank(c,'herb')>=4||hasTool(c,'herb')||c.trait('sight')>1)&&dry
  begin(c,'herb',{tiles,route:[],jump:false,limit:extra?5:4,tint:k!=='herb'},
    'Nine islands of floating turf press up against the shed. You tie a white rag on the nearest stake. '+(dry?'A narrow dry seam runs from tussock to tussock.':'The rain has softened the long cut. Even the best readers of the bog would want a hood today.'))
}
const counts=q=>kinds.map((_,n)=>q.route.filter(i=>field(q,i)===n).length)
function settle(q) {
  const list=counts(q)
  const out={}
  for (const [i,n] of list.entries()) if (n) out[kinds[i]]=Math.floor(n/2)+Number(i===1&&q.tint)
  for (const k of Object.keys(out)) if (!out[k]) delete out[k]
  const map=list.every(n=>n>0)
  if (map) out.coreMap=1
  const prime=map||Math.max(...list)>=3
  if (prime&&!map) out[kinds[list.indexOf(Math.max(...list))]]++
  if (!Object.keys(out).length) out.herb=1
  return {out,prime}
}
const canCross=c=>trained(c,'herb')||c.trait('haul')>=2
export function shedScene(c) {
  const q=active(c,'herb')
  if (!q) return 'The floating cut · spend one bundle of bog mint or a natural pigment. Gather two reeds for a sheet of paper, two berries for dye or two rushes for wax. Gathering all three kinds yields a chart. A pigment gives extra dye if you find a berry.'
  const {out,prime}=settle(q)
  return summary(q)+'\n'+(q.route.length?
    q.route.length+'/'+q.limit+' cuts · '+counts(q).map((n,i)=>names[i]+' '+n).join(', ')+'. '+pack(c,out)+(prime?' · first quality.':'.'):
    'Start on any edge. Take '+q.limit+' cuts going up, down or across. Collect all three kinds or three matching cuts for first quality.')+
    (canCross(c)&&!q.jump?' One diagonal crossing available.':'')
}
export function shedActions(c,add) {
  const q=active(c,'herb'),group='Floating cut'
  if (!q) {
    for (const k of feeds(c,add,'herb',['dye','pigment','flower','berry'],3,['coreDye'])) add('rush:start'+k,'Mark a trail with '+c.item(k).name.toLowerCase(),{
      group,cost:{[k]:1},hint:'Plan a route through nine islands. Lore 4 or a water reader gives a fifth cut when dry or wearing rain gear.'},()=>trail(c,k))
    if (c.has('corePaper')) add('rush:print','Print a river chart',{group,cost:{corePaper:1,coreWax:1,coreDye:1},
      hint:'A chart shows next hour’s fishing. Two copies with Lore 4.'},()=>{
      const n=rank(c,'herb')>=4?2:1
      c.give('coreMap',n)
      c.xp('lore',2)
      c.log('You work the wax into the fold and hold the finished sheet over the water. The blocks are still good for another season. '+n+' chart'+(n===1?'':'s')+'.')
    })
    return
  }
  if (q.route.length<q.limit) {
    const end=q.route.at(-1)
    for (const i of positions) {
      if (q.route.includes(i)) continue
      const step=end==null?i!==4:neighbours(end,i)
      const leap=!step&&end!=null&&canCross(c)&&!q.jump&&Math.abs(col(end)-col(i))===1&&Math.abs(row(end)-row(i))===1
      if (!step&&!leap) continue
      add('rush:cut'+i,square(i)+' · '+names[field(q,i)],{group,hours:0,hint:leap?'Use your diagonal crossing.':'Cut this tussock. No return.'},()=>{
        q.route.push(i)
        if (leap) q.jump=true
        c.log([
          'The reed splits lengthwise and the pith comes free like the white of a quill.',
          'The leather bag is stained purple from the last load. The berries leave small dark pocks on it.',
          'A waxy bloom comes off on your knuckles. You tie the rushes by their feet.',
        ][field(q,i)])
      })
    }
  }
  if (q.route.length) {
    const {out,prime}=settle(q)
    if (prime&&known(c,'herb')==='right') out.ink=1
    add('rush:finish','Put the sheets to dry',{group:'Rush shed',hint:pack(c,out)+(prime?' · first quality.':'.')},()=>{
      finish(c,'herb',out,'Until the last moment you can see the print of the screen through the wet sheet. Then the fibres close together and it takes the light.',prime)
    })
  }
  cancel(c,add,'herb','Pole back empty')
}

// A sack on one pan, three loose weights that can go on either side.
// Each carrier wants something different from their share of the press.
const carriers=[
  ['Nin','My mule has eaten the leather off the shaft. I’ll take my money in cake today.','cake'],
  ['Old Raddle','Mother keeps the lamp in the window all winter for my brother. Put something in my flask.','lamp'],
  ['Eb','The rent is due in coin. Not even a whole barn of goods is the same thing.','coin'],
]
const weights=[1,3,9]
const weigh=q=>q.slots.reduce((n,v,i)=>n+weights[i]*v,0)
const marked=q=>q.slots.map((x,i)=>weights[i]+' '+['on sack','off','on pan'][x+1]).join(', ')
const comparison=q=>{
  const diff=q.mass-weigh(q)
  if (!diff) return 'Level.'
  return (diff>0?'Sack heavier':'Sack lighter')+(Math.abs(diff)<=2?' by a little.':' by a long way.')
}
const balance=q=>q.mass===weigh(q)
const factor=c=>hasTool(c,'oil')||rank(c,'oil')>=4||c.trait('speech')>=2
function press(c,seed) {
  const w=weatherFor(c,'oil'),who=c.rand(3),mass=4+c.rand(10)
  begin(c,'oil',{who,mass,slots:[0,0,0],moves:0,moist:w.wet&&!c.trait('rain'),seed,deal:'',counted:false},
    carriers[who][0]+' sets down a sack, tight to the tie. “'+carriers[who][1]+'” You have a share of your own in the press. The rest depends on the weight and what you agree to take for labour.')
}
function terms(c,q) {
  const paid=carriers[q.who][2]===q.deal
  // A wrong weight means you can still use the house rate.
  const n=1+Number(q.counted)+Number(q.mass>=9&&q.counted)+Number(paid)
  const yieldCount=n+Number(q.seed)
  const premium=q.counted&&paid&&(q.moves<=5||factor(c))&&!q.moist
  const fresh={oil:yieldCount,coreCake:1}
  const fine={coreLamp:Math.max(1,yieldCount-1)}
  if (q.deal==='coin') fresh.coreCake++
  if (q.deal==='cake') fine.oil=1
  if (q.deal==='lamp') fine.coreCake=2
  if (premium||known(c,'oil')==='right') fresh.coreHoney=1
  if (premium) fine.coreHoney=1
  return {fresh,fine,premium}
}
export function millScene(c) {
  const q=active(c,'oil')
  if (!q) return 'Take a share in a mule pressing. Weigh a carrier’s sack, agree their payment and choose your share of the oil. A sack weighs 4–13 lb. Press seed gives another measure of oil.'
  const [name,ask]=carriers[q.who]
  const beginning=name+' · “'+ask+'”'+(q.moist?' Damp seed.':'')
  if (q.deal) return beginning+'\n'+(terms(c,q).premium?'First quality. ':'')+'Choose ordinary oil or strain for lamps.'
  return beginning+'\n'+marked(q)+'. Against the sack · '+weigh(q)+' lb. '+comparison(q)+(factor(c)||trained(c,'oil')?' The stamped weight is '+q.mass+' lb.':'')+'\nPlace weights opposite the sack to add, or on the sack to subtract. Aim for balance in five moves. The seven-pound house rate is always available.'
}
export function millActions(c,add) {
  const q=active(c,'oil'),group='The press'
  if (!q) {
    add('mill:rent','Take a share for 3 coin',{group,cost:{coin:3},hint:'Borrow seed and press alongside a carrier.'},()=>press(c,false))
    for (const k of feeds(c,add,'coreSeed',['seed','nut'],2)) if (c.has(k)) {
      add('mill:start'+k,'Bring '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1},hint:'An extra measure for contributing the seed.'},()=>press(c,true))
    }
    add('mill:glean','Sweep the granary floor',{group,hours:2,hint:'Keep two sacks of press seed.'},()=>{
      c.give('coreSeed',2)
      c.xp('guile')
      c.log('A surprising weight of seed settles in the cracks between the boards. You keep two sacks. The miller has his floor back.')
    })
    return
  }
  if (!q.deal) {
    for (const [i,v] of q.slots.entries()) for (const n of [-1,0,1]) {
      if (v===n) continue
      const name=n===0?'Remove '+weights[i]+' lb':'Put '+weights[i]+' lb '+(n<0?'on sack':'on opposite pan')
      add('mill:w'+i+(n+1),name,{group:'Three weights',hours:0,hint:'Net weight · '+(weigh(q)+(n-v)*weights[i])+' lb.'},()=>{
        q.slots[i]=n
        q.moves++
        c.log(name+'. '+comparison(q))
      })
    }
    if (q.moist) add('mill:dry','Wait for the drying floor',{group,hours:2,hint:'Damp seed cannot earn first quality.'},()=>{
      q.moist=false
      c.log('You spread the sacks before the fire and stand them up by the corners until the cloth is dry.')
    })
    for (const [k,label,hint] of [
      ['cake','Set aside fodder','Receive one oil with strained stock.'],
      ['lamp','Fill the carrier’s flask','Receive two cakes with strained stock.'],
      ['coin','Pay a silver penny','Take an extra cake with ordinary oil.'],
    ]) {
      add('mill:terms'+k,label,{group:'Make the bargain',hours:0,cost:k==='coin'?{coin:1}:{},
        hint:(balance(q)?'Exact weight. ':'Accept the lower house rate. ')+hint+' Meeting their wish improves your return.'},()=>{
        q.deal=k
        q.counted=balance(q)
        c.log((q.counted?'The miller chalks up '+q.mass+' pounds.':'The miller clears the scales and writes you down for the house rate.')+
          (k===carriers[q.who][2]?' “You heard me, then.” The carrier gives you an extra measure.':' The carrier looks round for somebody to trade with.'))
      })
    }
  } else {
    const {fresh,fine,premium}=terms(c,q)
    for (const [id,label,pay,line] of [
      ['oil','Run off the ordinary oil',fresh,'The mule puts her shoulder into the last turn of the beam. The screw gives a little jump and the oil runs down your wrist.'],
      ['clear','Strain the lamp oil',fine,'You watch for the first clear drop against a piece of white paper. All down the pass people are trimming their wicks.'],
    ]) add('mill:'+id,label,{group,hint:pack(c,pay)},()=>finish(c,'oil',pay,line,premium))
  }
}
