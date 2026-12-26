import { lineGuard } from './politics.mjs'
import { dogGuard } from './dogwork.mjs'
import { bell } from './littleroads.mjs'
import { roads } from './rules.mjs'
import { bonus,skill } from './plant.mjs'
import { gate,around,active,route,pos,row,intact,workers,hurt,mood,list,buy,plus,addAll,records,height,spend,need } from './rules.mjs'
import { level,roadDuty } from './work.mjs'
import { display } from './kin.mjs'

// The Tow put an iron chain across the Lantern Sea. Their cutters enter on
// the lowest accessible landing. A flooded route stops soldiers, not eels.
const hosts={
  tow:['Chain gang','A boatload of bailiffs in long varnished coats. Between them a length of anchor chain with a seal affixed to every third link.','The Tow will seize half the iron, jewels and wares.'],
  eels:['Ribbon eels','A curtain of red ribbons trembles in a draft. On every ribbon, a line of very small black eyes.','They swim through floodwater. At the gate they eat meals and caps and poison the well.'],
  volley:['Glass fusiliers','You hear them whistling together like boys on a country road. A bullet sings past the lamp and lights up the passage like a meteor.','Keep behind stone. They shoot straight through sentries in unfortified rooms. Loot gears, arms and glass.']
}
const armed=(p)=>p.job==='guard'&&!p.hurt
const guards=f=>workers(f).filter(armed)
const scouts=f=>workers(f).filter(p=>!p.hurt&&p.job==='scout')
const road=f=>route(f.rooms,gate,f.invader?.kind==='eels'?intact:undefined)
function path(f) {
  const d=road(f),i=f.invader.at
  return roads(f.rooms,i).filter(j=>j in d).sort((a,b)=>d[a]-d[b])[0]
}
export function defences(c,next=true) {
  const f=c.f
  const b=f.invader,i=b.at,r=f.rooms[i],d=route(f.rooms),troop=guards(f)
  const far=bell(f,i)
  const fort=active(f,'keep',d).some(j=>j===i||around(j).includes(i)||j===far)
  const reach=f.stand===-1||f.stand===i||(around(i).includes(f.stand)||f.stand===far)&&f.stand in d
  const rifles=b.kind==='volley'&&!fort&&r.trim!=='scales'
  const swords=Math.min(troop.length,f.stock.arms)
  const trained=troop.reduce((n,p)=>n+1+Math.floor(level(p,'blade')/2),0)
  const strength=reach&&troop.length?bonus(c,'blade',3)+trained+swords*(f.tech.armour?2:1)+(display(f,5)?2*troop.length:0)+(f.stand===i?2:0):0
  const staticDef=lineGuard(f.line)+(f.charter==='mixed'?2:0)+Number(fort)*3+Number(r.trim==='scales')*2+Number(r.trap==='gong')*2+(i===gate?(display(f,3)?4:1):0)
  const trap=r.trap==='shears'?3:r.trap==='cask'&&!r.wet?6:0
  return {reach,rifles,fort,trap,damage:staticDef+trap+dogGuard(f,i,next)+(rifles?0:strength)}
}
export function threat(c) {
  const f=c.f
  const b=f.invader
  if(!b)return 'Next approach on watch '+f.next+'. Scouts weaken a new band. A Fighting step covers its own room and neighbours.'
  const [name,text,hint]=hosts[b.kind],{reach,rifles,damage}=defences(c),j=path(f)
  return name+' · '+b.n+' strength at '+pos(b.at)+'. '+text+' '+hint+
    '\n\n'+(!(b.at in road(f))?'Cut off. They retreat next watch.':
      'Defence here · '+damage+'. '+(rifles?'Guards exposed, no damage. ':!reach?'Out of guard range. ':'')+
      (b.stun?'Pinned. ':b.at===gate?'Survivors break through next watch. ':'Survivors advance to '+pos(j)+'. '))+
    (b.used?'Your sortie is spent.':'One sortie before the next watch.')
}
function endRaid(c,won,reason) {
  const f=c.f,b=f.invader
  f.next=f.watch+(f.truce?14:9)
  f.invader=null;f.stand=-1
  if(won) {
    f.wins++
    if(b.kind!=='eels')f.chain++
    c.mark('wall','Turned an attack on Smallbeer')
    addAll(f.stock,b.kind==='eels'?{meals:6,silk:2}:{iron:3,arms:1})
    const loot=b.kind==='eels'?'Six meals and two silk from the catch.':'Three iron and one armament salvaged.'
    reason+=' '+loot
    c.xp('blade',2)
    for(const p of guards(f))mood(p,2)
  }
  records(f,hosts[b.kind][0]+'. '+reason)
  return reason
}
export function fight(c) {
  const f=c.f,b=f.invader
  if(!b) {
    if(f.watch<f.next)return []
    const kind=f.truce?'eels':f.waves%3===0?'tow':f.waves%3===1?'eels':'volley'
    const dist=route(f.rooms,gate,kind==='eels'?intact:undefined)
    const at=Object.keys(dist).map(Number).sort((a,b)=>dist[b]-dist[a]||row(b)-row(a))[0]
    const n=Math.max(2,5+Math.floor(height(f)/4)+Math.min(f.waves,6)-2*scouts(f).length)
    f.invader={kind,n,at,used:false,stun:false,echo:false}
    f.waves++
    const s=hosts[kind][0]+' at '+pos(at)+' · '+n+' strong. To arms!'
    records(f,s)
    return [s]
  }
  const {reach,fort,damage}=defences(c,false),r=f.rooms[b.at]
  if(!(b.at in road(f)))return [endRaid(c,true,'No route in. The last fires go out and you hear the clatter of a hasty retreat.')]
  if(r.trap!=='gong')r.trap=''
  b.n-=damage
  if(b.n<=0)return [endRaid(c,true,'Held at '+pos(b.at)+'. They break and run.')]
  const notes=[]
  if(b.stun){b.stun=false;b.used=false;return ['The attackers are pinned with '+b.n+' strength left.']}
  if(reach&&!fort&&guards(f).length) {
    const p=c.pick(guards(f));hurt(p)
    notes.push(p.name+' carried out wounded.')
  }
  if(b.at===gate) {
    const lost={}
    for(const k of b.kind==='tow'?['iron','jewels','wares']:b.kind==='eels'?['meals','caps']:['arms','gears','glass']) {
      lost[k]=Math.ceil(f.stock[k]/2)
    }
    spend(f,lost)
    if(b.kind==='eels')for(const p of workers(f).slice(0,2))hurt(p)
    for(const p of workers(f))mood(p,-2)
    f.losses++
    notes.push(endRaid(c,false,'They take the hall. A night under the open sky. Lost · '+(list(lost)||'only pride')+'.'))
  } else {
    if(list(r.pile)){r.pile={};notes.push('Piles scattered at '+pos(b.at)+'.')}
    b.at=path(f);b.used=false
    notes.push('They advance to '+pos(b.at)+' · '+b.n+' strong.')
  }
  return notes
}
export function army(c,add) {
  const f=c.f,b=f.invader
  if(b) {
    const hit=(n,text)=>{
      b.n-=n;b.used=true
      c.log(text+(b.n<=0?' '+endRaid(c,true,'They leave their baggage in the road.'):' '+b.n+' left.'))
    }
    if(!b.used) {
      const cuts=2+Math.floor(c.rank('blade')/3)
      add('sally','Lead a sortie',{group:'Sortie',hours:1,hint:cuts+' damage. Risk 2–5 health.'},()=>{
        c.hurt(2+c.rand(4));c.xp('blade');hit(cuts,'Sparks fly off your knife and stick to your coat.')
      })
      buy(c,add,'net','Pin them with nets','Sortie',{silk:1},'No advance or retaliation this watch. One damage.',()=>{
        b.stun=true;hit(1,'The first rank goes down under a throw of weighted silk.')
      })
      buy(c,add,'bolt','Loose a windlass bolt','Sortie',{arms:1},'Five damage. Costs a weapon.',()=>{
        hit(5,'The bolt goes straight through, still humming as it leaves the light.')
      })
      if(c.has('vaultArt5')&&!b.echo)add('echo','Call the silver company',{group:'Sortie',hours:0,hint:'Six damage once this siege.'},()=>{
        b.echo=true;hit(6,'A second company comes through the wall a step behind your first.')
      })
      const bill=b.kind==='eels'?{caps:4}:b.kind==='tow'?{iron:2}:{glass:2}
      buy(c,add,'ransom',b.kind==='eels'?'Bait the shoal away':'Pay passage money','Sortie',bill,'End attack now. No salvage.',()=>{
        c.log(endRaid(c,false,b.kind==='eels'?'They go over the edge in a mass like dropped noodles.':'A short exchange through a grille. They put the money in a stocking.'))
      })
    }
    if(f.stand!==b.at)add('hold','Hold '+pos(b.at),{group:'Defence',hours:0,hint:'Two extra defence here. Guards fight only within one step.'},()=>{
      f.stand=b.at;c.log('The reserve uncases its shields and digs in.')
    })
    if(f.stand!==-1)add('roam','Follow the enemy',{group:'Defence',hours:0,hint:'Guard every room.'},()=>{f.stand=-1;c.log('Boots slap on stone. The patrol is out again.')})
  }
  for(const p of workers(f))if(!p.hurt)add('muster'+p.id,(armed(p)?'Stand down ':'Muster ')+p.name,
    {hours:0,group:'Watch bill',disabled:roadDuty(f,p),hint:'Guard '+level(p,'blade')+'. '+(armed(p)?'Return to relief.':'Leave current job.')},()=>{
      p.job=armed(p)?'free':'guard';c.log(p.name+' takes a place on the '+(armed(p)?'wall.':'relief list.'))
    })
  if(!b&&!f.truce) {
    if(f.chain>=2||f.credit>=4) {
      buy(c,add,'lease','Buy a link in the Tow','The chain',{wares:4},'Pact. No more human raids. Merchants pay an extra mark for every order.',()=>{
        f.truce='buy';f.credit++
        c.log('You pay for one link near the end. Every other boat coming up to the sea will now have to be on good terms with you.')
        c.mark('tow','Own a piece of the Lantern Sea boom')
      })
      buy(c,add,'sink','Cut the boom at low water','The chain',{pitch:3,gears:1},
        'Break the monopoly. No human raids. Gain two gears with each new caravan.',()=>{
          f.truce='sink';c.mark('free','Cut the chain across the Lantern Sea')
          c.log('You bore the barrel floats from underneath. The last one cracks and spits like a walnut. A hundred boats come through raw and unpainted, some of them hardly afloat. Someone has put a field gate up for a sail.')
        },{hours:4,disabled:guards(f).length<2?'Muster two guards':''})
    } else add('boom','Study the enemy chain',{group:'The chain',hours:0,hint:'Defeat two human bands or earn four trade marks to challenge it.'},()=>{
      c.log('A double chain across the Lantern Sea. The gang take their toll in metal. The Glass fusiliers keep it for them on the shore. To get near it you’ll need papers or a uniform. Human bands beaten · '+f.chain+'. Marks · '+f.credit+'.')
    })
    if(f.watch+1<f.next)add('dare','Send a challenge',{group:'The chain',hours:0,hint:'Bring the next attack forward to next watch.'},()=>{
      f.next=f.watch+1;c.log('The runner goes off with a fresh-cut strap for the enemy captain to bite.')
    })
  }
}
const caravans=[
  ['The black barge','Mistress Enna has brought a pump with no handle, a bear with no hair and a fistful of letters for people who died last winter.',
    {wood:4},{iron:2},{wares:2},{pitch:3,glass:2}],
  ['Goat Sunday','The brothers Moss trade on different sides of the mountain and quarrel politely through a common interpreter.',
    {ale:2},{meals:8,ore:3},{arms:2},{silk:2,jewels:1}],
  ['Candle train','Seven donkeys, each following the little moving flame carried on the tail of the one in front.',
    {blocks:4},{wood:4,salve:2},{gears:2},{jewels:2}],
  ['The suspended house','A balloon over the vent. The merchant lets down a basket first, then her long plait of yellow hair.',
    {caps:3},{glass:3},{silk:3},{iron:4,pitch:2}]
]
const orders=[
  ['Breakwater','Cold stone for a wall across the southern port. A whole town on the move during the work.',{blocks:8,gears:1},{iron:4,jewels:1}],
  ['Dress blues','The new mayor wants all the town criers dressed in one colour, right down to their teeth.',{silk:4,glass:2},{wares:4,pitch:2}],
  ['Landing party','The men of the Orchard plan to invade an island which appears for only one evening a year.',{arms:3,meals:6},{ore:8,wood:8}],
  ['Wedding of rain','The Glass Marches have found the right young man. He has agreed to dance until the drought breaks.',{wares:5,ale:3},{gears:4,jewels:2}]
]
// A part shipment leaves C1 immediately. The buyer holds it even on default.
const outstanding=k=>Object.fromEntries(Object.entries(orders[k.id][2]).filter(([key])=>key!==k.sent))
export function caravan(c) {
  const f=c.f,out=[]
  if(f.contract&&f.contract.due<f.watch) {
    const lost=f.contract.sent
    f.contract=null;f.credit=Math.max(0,f.credit-1)
    out.push('Order lapsed.'+(lost?' Forfeited the first shipment of '+lost+'.':'')+' Lost one trade mark if held.')
  }
  if(f.visitor&&f.visitor.until<f.watch)f.visitor=null
  if(f.watch===f.market) {
    const id=f.arrivals++%caravans.length
    f.visitor={id,until:f.watch+2+(display(f,6)?2:0),deals:[],asked:false}
    if(f.truce==='sink')plus(f.stock,'gears',2)
    f.market=f.watch+(active(f,'pub').length?4:6)
    out.push(caravans[id][0]+' arrives at the gate.')
  }
  return out
}
export function docks(f) {
  const v=f.visitor,k=f.contract
  return (v?caravans[v.id][0]+' · through watch '+v.until+' or until next arrival. '+caravans[v.id][1]:'The road is empty.')+
    ' Next caravan · watch '+f.market+'. Trade marks · '+f.credit+'.'+
    (k?'\n\n'+orders[k.id][0]+' · '+(k.sent?k.sent+' shipped · ':'')+list(outstanding(k))+' due by watch '+k.due+'.':'')
}
export function trade(c,add) {
  const f=c.f,v=f.visitor,k=f.contract
  if(v) {
    const [,,a,b,m,n]=caravans[v.id]
    for(const [id,bill,gift] of [['common',a,b],['special',m,n]])if(!v.deals.includes(id))
      buy(c,add,id,'Take '+list(gift),'Caravan',bill,'One trade mark.',()=>{
        addAll(f.stock,gift);f.credit++;v.deals.push(id)
        c.log('A palmful of little copper tickets perforated down the centre. You file away the counterfoils.')
      })
    if(!v.asked) {
      const guests=[
        ['Write back to the dead',{silk:1},'All mourners gain three spirits.',()=>{
          for(const p of f.people)mood(p,3)
          c.log('On a shred of silk each family writes a little household news. Enna says she knows someone going that way.')
        }],
        ['Settle the quarrel',{ale:1},'Two trade marks.',()=>{
          f.credit+=2;c.xp('heart',2)
          c.log('The young brother says he’s been called a fool and so he has. The elder says a fool isn’t so bad, their father was one. They drink to their father.')
        }],
        ['Buy a candle donkey',{meals:3},'A fresh delivery of three wood with each watch for four watches.',()=>{
          f.donkey=4;c.log('It walks by itself up to the woods and starts reducing a tree into planks with its teeth.')
        }],
        ['Haul down the house',{iron:1},'Take one of the merchant’s lift bags. Powers a wheel at any height.',()=>{
          f.bags++;c.log('Under the kitchen floor hang the smaller bags, beating gently together like the milk teeth of a cloud.')
        }]
      ]
      const [title,bill,hint,fn]=guests[v.id]
      buy(c,add,'guest',title,'Guest',bill,hint,()=>{v.asked=true;fn()})
    }
    if(!k&&!v.signed) {
      const id=v.id,[name,hint,bill]=orders[id]
      add('sign','Accept · '+name,{group:'Order',hours:0,hint:hint+' Deliver '+list(bill)+' within six watches. Lose one mark if late.'},()=>{
        f.contract={id,due:f.watch+6};v.signed=true;c.log('Two teeth on the wax. One yours and one theirs.')
      })
    }
  }
  if(k) {
    const [name,,,gift]=orders[k.id],bill=outstanding(k)
    if(!k.sent)for(const [key,n] of Object.entries(bill)){
      buy(c,add,'advance'+key,'Ship '+n+' '+key+' now','Order',{[key]:n},
        'Gain two watches. The buyer keeps this shipment if the order lapses.',()=>{
          k.sent=key;k.due+=2
          c.log('Two boys walk backwards down the road in front of the wagon. Each is holding up a lit candle. “As long as those burn,” says Bela. “I told them to take the long way.” Balance due by watch '+k.due+'.')
        })
    }
    buy(c,add,'fill','Fill · '+name,'Order',bill,list(gift)+' and eight coin.',()=>{
      addAll(f.stock,gift);f.credit+=(f.truce==='buy'?4:3)+(skill(c,'guile')>=5?1:0);f.contract=null
      c.give('coin',8);c.xp('guile',2)
      c.log('A cheering from the yard. On the return trip the wagons will carry letters free of charge.')
      if(!f.orders.includes(k.id))f.orders.push(k.id)
      if(f.orders.length===4&&!c.has('vaultScale')){c.mark('factor','Supplied four houses of the Lantern Sea');c.give('vaultScale');c.log('The houses send a silver steelyard, their guarantee of your measures.')}
    })
  }
  if(f.credit>=2)for(const [id,goods] of [['crates',{meals:12,wood:4}],['steel',{iron:3,ore:4}],['silks',{silk:2,glass:2}],['dies',{gears:2,pitch:2}]])
    add(id,'Redeem · '+list(goods),{group:'Warehouse',hint:'Spend two trade marks.'},()=>{
      f.credit-=2;addAll(f.stock,goods);c.log('The shutters rattle up and the clerk waves you through to the bonded stores.')
    })
}
