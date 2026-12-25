// Each stock can be bred from any accepted material. Cross-pollination uses
// the neighbour before it in planting order. Root-passages only join public
// stations, never interiors or normally gated locations.
import {signs} from '../brew/signs.mjs'
import {assay,grade,tact} from '../brew/matter.mjs'
import {product} from '../brew/bench.mjs'
import {season} from '../weather/climate.mjs'
import {route,towns,outdoor,outsideWeather,travel,price,cash,bounded,diet,moment} from './body.mjs'
const available=k=>route.includes(k)&&outdoor(k)
const sources='wood leaf seed plant fruit herb food root pollen medicine bark grain fungus vegetable moss nut lichen berry'
const others=(b,site)=>Object.keys(b.trees).filter(k=>k!==site)
const details=(c,t)=>c.item(t.stock).name+' · '+signs[t.a]+' / '+signs[t.b]
function mating(b,id){
  const t=b.trees[id],ks=Object.keys(b.trees),other=t.partner||ks[(ks.indexOf(id)+ks.length-1)%ks.length]
  return {other,dose:product([t.a,b.trees[other].b])}
}
function growth(c,id,hour){
  const w=outsideWeather(c,id,hour)
  return (w.season==='winter'?0:1)+(w.wet||w.fog||w.season==='spring'?1:0)+(w.season==='summer'&&!w.heat?1:0)
}
function fruit(c,b,t,n){
  const x=mating(b,c.at),total=n+(c.rank('wild')>=5?1:0)
  t.sap-=n;b.picked++;t.picked++
  const paid=towns.includes(c.at)&&t.open
  const out={[x.dose.id]:1,formMilk:Math.floor(total/2),wood:1,coin:paid?2+tact(c):0}
  c.log('The tree lists towards '+c.place(x.other).name+'. You take the weight on your shoulder. For a minute you are both in the same skin, your fingers closing round a drop of your own blood. '+cash(c,out)+'.'+(paid?' The neighbours leave a handful of coppers on a stump.':''))
  if(new Set(Object.values(b.trees).filter(t=>t.picked).map(t=>t.stock)).size>=3)moment(c,'pollen','Took fruit from three stocks',
    'At the well in Brackenford the children have worked out that the shade under each of your trees is part of the same tree. They take it in turns to lie very still and listen for you. When you close your eyes you can see the sky over three towns.')
}
export default {
  title:'The walking orchard',short:'Orchard',
  offer:'Wild +2, Heart +1, Vigor +5, speed −1. Walk roads 1h slower except between your stocks. Grow trees, join distant roots and bear alchemical fruit. Winter and drought limit growth.',
  birth:'You are cold from the knees down. When Marta tries to lift you there is a long ripping sound. All morning she works with a spoon, loosening the white threads at the ends of your feet. A green smell rises every time you flex a finger. When she has finished you take your first step onto the windowsill to be closer to the sun.',
  init:()=>({trees:{},picked:0,buds:0,anchor:false}),
  stats(c,b){return {wild:2,heart:1,vigor:5,speed:-1,guard:b.trees[c.at]?2:0,warmth:season(c)==='winter'?-1:1}},
  view(c,b){
    const t=b.trees[c.at],n=Object.keys(b.trees).length
    let here=available(c.at)?'Plant a stock here with wood, seed, food or herb.':'Plant on an open public landmark, for example Candle Fen or the Green.'
    if(t){
      const {dose,other}=mating(b,c.at)
      const wait=6-c.hour%6
      here=details(c,t)+' · sap '+t.sap+'/8'+(t.sap<8?' · forecast +'+Math.min(8-t.sap,growth(c,c.at,c.hour+wait))+' sap in '+wait+'h':'')+'. '+c.place(other).name+' pollen gives '+dose.name+'.'
    }
    return n+' stocks · '+b.picked+' harvests. '+here+'\n\nTake fruit at 3 sap. Travel between mature stocks through the roots. Tended trees add 2 Guard here. The last stock planted before this one supplies its marrow unless you direct the pollen.'
  },
  change(c,b){
    return a=>{
      if(travel(a)&&!(b.trees[c.at]&&b.trees[a.id.slice(3)]))price(a,'Out of soil',1)
    }
  },
  tick(c,b,from,to){
    const next=(Math.floor(from/6)+1)*6
    if(next>to)return
    for(const [id,t]of Object.entries(b.trees)){
      for(let h=next;h<=to&&t.sap<8;h+=6)t.sap=bounded(t.sap+growth(c,id,h),8)
    }
  },
  after(c,b,a,p){
    const t=b.trees[c.at]
    if(a.id==='rest'&&t){
      t.sap=bounded(t.sap+2,8)
      if(t.open&&t.sap>=7){
        t.sap-=2;c.give('bread',2)
        c.log('You feel a ladder go up against your side. In exchange for two sap the neighbours leave two warm loaves under your coat.')
      }
    }
    if(a.id==='wait'&&t&&c.hp<c.maxHp){
      c.heal(2);c.log('Water comes up from the dark. You can taste where the roots have been.')
    }
  },
  act(c,b,add){
    const f=c.f,t=b.trees[c.at],n=Object.keys(b.trees).length
    if(f.where==='roots'||f.where==='pollen'){
      const walk=f.where==='roots'
      add('cancel','Leave the root system',{hours:0},()=>{f.where='';c.log('You come back into your own hair and hands.')})
      const destinations=others(b,c.at)
      for(const [i,k] of destinations.entries()){
        const s=b.trees[k]
        add('root'+k,(walk?'Tunnel to ':'Take pollen from ')+c.place(k).name,{group:'Branches '+(Math.floor(i/7)+1),hours:walk?1:0,
          hint:walk?'Uses one sap at each end. Current far end · '+s.sap:details(c,s)+' → '+product([t.a,s.b]).name,
          disabled:walk&&(!s.sap||!t.sap)?'Each tree needs one sap.':''},()=>{
            if(walk){
              t.sap--;s.sap--;c.move(k)
              c.log('First the taste of the soil changes, then the temperature. When the birds find you the web of your fingers is still full of earth.')
            }else{t.partner=k;c.log('A bee finds the pollen on your sleeve. This tree will bear '+product([t.a,s.b]).name+'.')}
            f.where=''
          })
      }
      return
    }
    if(available(c.at)&&diet(c,add,'plant',t?'Replace this stock':'Plant a stock',sources,
      t?'Replace the old tree and lose its stored sap.':'Give a piece of your body a place to live. Root roads become possible between two stocks.',
      k=>'Skin '+signs[assay(c,k)[0]]+', pollen '+signs[assay(c,k)[1]]+'. Start with '+grade(c,k)+' sap.',k=>{
        const [a,v]=assay(c,k)
        b.trees[c.at]={a,b:v,stock:k,sap:grade(c,k),open:false,partner:'',picked:0}
        c.xp('wild',2)
        c.log('You dig in the stock and let the little hook behind your ear lie against it till the two are joined. The hook comes away in a lump of warm wet fibre. You have to sit down for a moment.')
      },2))return
    if(t){
      add('water','Stand in the earth',{group:'Root work',hours:c.rank('wild')>=4?1:2,hint:'Force two sap in any weather, heal 4. Costs one hour with Wild 4.'},()=>{
        t.sap=bounded(t.sap+2,8);c.heal(4);c.log('You loosen your shoes. A few minutes later very fine green hairs appear in the soil between your feet.')
      })
      add('fruit','Bleed '+mating(b,c.at).dose.name,{group:'Root work',hint:'Spend three sap. Also gives walking milk and wood.',disabled:t.sap<3?'Wait for growth or stand in the earth.':''},()=>{
        fruit(c,b,t,3)
      })
      if(towns.includes(c.at))add('commons',t.open?'Withdraw the ladder':'Let the neighbours pick',{group:'Root work',hours:0,hint:'Open trees leave bread on resting for two sap at seven or more. Each harvest pays 2 + Heart + Speech coin.'},()=>{
        t.open=!t.open;c.log(t.open?'You leave the ladder at a low angle so the smaller ones can climb up by themselves.':'You put the ladder away in the undergrowth. The children leave little chalk marks on the trunk to record how tall they are.')
      })
      if(n>1)for(const [key,title]of [['roots','Follow the roots'],['pollen','Direct pollen']])add(key,title,{group:'Root work',hours:0},()=>{
        f.where=key;c.log('You put a hand to the bark. In the distance a hundred thousand small choices. Towards the trickle of water, away from the taste of iron.')
      })
    }
  }
}
