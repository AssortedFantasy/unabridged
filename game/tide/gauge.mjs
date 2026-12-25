import {weather} from '../weather/climate.mjs'
import {materials,choices} from '../void/stock.mjs'
import {fleet,place,walk,pay,repair,cheer,wanted,market,slip,t} from './sea.mjs'

const rig={
  strake:['Splice a fender','wood hardwood softwood bark',['wood'],'Stop up to 4 hull loss before the next enemy order.','Half the old landing stage goes over the side, strung on a cable. The great fish that lived under it all its life comes too.'],
  sailcloth:['Cut a studding sail','canvas textile linen silk cloth',['cloth'],'Gain two free helm shifts in a fight.','In the loft they lay the pattern over a piece of burial cloth. With the stripes this way round the lookout can tell which side is up.'],
  resin:['Prepare a smoke float','wax oil resin coal',['oil'],'Make the enemy miss one order.','The pot is marked in three languages. The last one, a picture of a man on fire, is by far the clearest.'],
  palms:['Sew a pair of storm palms','leather fur wool cloth',['cloth'],'Wear on the hand for Sail and Rain.','You punch the holes with a blunt awl to avoid cutting a single fibre. A little shield of horn covers each thumb.'],
  lead:['Cast a sounding lead','ore lead iron copper metal',['ore','iron'],'Wear as a tool for Sight and Sail.','It sticks to the floorboards so firmly the apprentice has to kneel on your shoulders to get a good pull.'],
  bag:['Pack the sick berth','herb medicine tea honey',['herb'],'Prepare for taking in a family from a wreck. The surgeon can also rally the crew in a fight.','You let the nurse choose what to take. She wants a sweet for a child, an old blanket and somebody who speaks the language.']
}
const map=c=>weather(c,'rim')
function sailing(c){
  const w=map(c)
  return {w,gain:Math.min(4,Math.floor((w.wind+c.trait('sail')+Math.floor(c.rank('wild')/2))/2)),blind:w.fog&&c.trait('sight')<2,wet:w.wet&&c.trait('rain')<2}
}
function weatherLine(c){
  const {w,gain,blind,wet}=sailing(c)
  return 'Rimhaven · '+w.kind+' · wind '+w.wind+' '+w.direction+' · '+gain+' free helm shifts'+(blind?' · fog conceals your first approach':'')+(wet?' · wet decks require a reload before firing':'')+'.'
}
export function windStart(c,s){
  const f=c.f
  if(!f.gauge)return
  const {w,gain,blind,wet}=sailing(c)
  s.helm=gain
  if(blind&&!s.fort)s.r=Math.max(0,s.r-1)
  if(wet)s.cool=1
  if(w.storm)s.frozen=1
  c.log(weatherLine(c)+(w.storm?' The enemy is pinned for one order.':''))
}
function room(c,add){
  const f=c.f
  if(f.plan){
    const [label,tags,base,hint,desc]=rig[f.plan]
    choices(c,add,{id:'work',label,group:'Chandler',options:materials(c,tags,base),hint:hint+' Use '+tags.split(' ').join(', ')+'.',hours:Math.max(1,4-c.rank('craft')),effect:(k)=>{
      const id=f.plan
      if(id==='palms')c.give('tidePalm')
      else if(id==='lead')c.give('tideLead')
      else f.stores[id]+=(c.rank('craft')>=4||c.item(k).tags.some(x=>['hardwood','canvas','resin','honey'].includes(x)))?2:1
      c.xp('craft');f.plan='';c.log(desc)
    }})
    market(c,add,'cancelJob','Put the tools away',()=>{f.plan='';c.log('The lid goes back on the chest.')})
  }else for(const [id,[label,tags,,hint]] of Object.entries(rig)){
    market(c,add,'job'+id,label,()=>{f.plan=id;c.log('You need one of the following. '+tags.split(' ').join(', ')+'.')},{group:'Chandler',hint})
  }
  add('gauge',f.gauge?'Stand down the weather watch':'Set the weather watch',{hours:0,hint:'Opt in to wind manoeuvres, fog and wet decks in all new fights.'},()=>{
    f.gauge=!f.gauge
    c.log(f.gauge?'The new watch takes up station by the glass. “Learn to watch the men’s hats,” says Ash. “They tell you before the little needle does.”':'You put the weather glass back in its box. From now on the captains choose their own angles.')
  })
  if(f.gauge)add('forecast','Read the next six coastal watches',{hours:0},()=>{
    c.log([0,3,6,9,12,15].map(i=>{
      const w=weather(c,'rim',c.hour+i)
      return (i?'In '+i+' hours':'Now')+' · '+w.kind+', '+w.wind+' '+w.direction
    }).join('\n'))
  })
  walk(c,add,'upStores','Back to the fleet yard','tideYard','The little raft under the floor is rocking in the swell.')
}
function battle(c,add){
  const f=c.f,s=f.sortie
  const use=(item,label,hint,desc,fn,disabled='')=>{
    const n=f.stores[item]
    if(n)market(c,add,'spend'+item,label+' · '+n,()=>{
      f.stores[item]--;fn();c.log(desc)
    },{group:'Stores',hint,disabled})
  }
  use('strake','Put out a fender','Block up to 4 damage from the next order.','A rough span of oak swings in front of the men at the guns.',()=>{s.pad=true},s.pad?'Already deployed':'')
  use('sailcloth','Hoist a studding sail','Two extra helm shifts now.','You put your weight into it. The whole ship leans with you.',()=>{s.helm=(s.helm||0)+2})
  use('resin','Light a smoke float','Enemy’s next order fails.','A black strip of sea unfolds between you and the guns.',()=>{s.blind=true},s.blind?'Already concealed':'')
  use('bag','Open the sick berth','Regain 2 spirit without an order.','A hand passes a cup down the line. One by one the hands get to their feet.',()=>cheer(f,2),f.spirit===6?'Full spirit':'')
  if(s.helm>0)for(const [i,k] of [[-1,'bow'],[1,'stern']]){
    if(s.r+i<0||s.r+i>3)continue
    market(c,add,k,(i<0?'Slip closer':'Fall back')+' · '+s.helm,()=>{
      s.r+=i;s.helm--;c.log(i<0?'You steal a length on the wind.':'The bows fall off. You have time for one more order.')
    },{group:'Helm',hint:'Change range without losing an order. Does not ram.'})
  }
  if(!s.parley&&c.rank('heart')+c.trait('speech')>=4&&!s.fort)market(c,add,'parley','Offer a safe landing',()=>{
    s.parley=true;s.hands=Math.max(0,s.hands-2)
    c.log('You give your word that a man who lays down his weapon can go home. Two of the men nearest you step back from their stations.')
  },{hint:'Heart + Speech 4. Reduce enemy hands by 2 once per fight.',group:'Stratagem'})
  if(!s.bell&&c.state.bag.voidPearl) add('buyOrder','Crack an hour pearl',{hours:0,cost:{voidPearl:1},hint:'Rewind up to three rounds of hostile orders. Reload. Once per fight.',group:'Stratagem'},()=>{
    s.bell=true;s.round=Math.max(0,s.round-3);s.cool=0
    c.log('You can hear yourself giving the orders again. This time you can warn the powder boy where the ball will come through.')
  })
  if(!s.listen&&c.trait('focus')+c.rank('lore')>=5)market(c,add,'echo','Decode their drum calls',()=>{
    s.listen=true
    const last=s.moves.shift();s.moves.push(last)
    c.log('The captain’s words are lost in the cannonade. Incredibly, you can hear his drummer counting. You raise a hand and your own drummer cuts him off before he finishes the signal.')
  },{group:'Stratagem',hint:'Focus + Lore 5. Skip one hostile order and reveal the next. Once per fight.'})
}
export default {
  init:()=>({stores:{strake:0,sailcloth:0,resin:0,bag:0}}),
  places:{tideStores:place('The sea chandler','Rolls of sailcloth, a blue chest with a cross on the lid and six different kinds of needle on a pad. The weather glass hangs in its gimbals from the hook where a parrot used to live.')},
  items:{
    tidePalm:{name:'Storm palms',desc:'Horn shields sewn into a pair of gloves to take a needle in heavy weather.',slot:'hand',traits:{sail:2,rain:2},tags:'tool garment',value:7},
    tideLead:{name:'Sounding lead',desc:'A weight on a graduated line. A little tallow in the base brings up a sample of the bottom.',slot:'tool',traits:{sight:2,sail:1},tags:'metal tool',value:6}
  },
  scene(c){
    const f=c.f
    if(c.at==='tideStores')return weatherLine(c)+' Watch '+(f.gauge?'on':'off')+'. Sail and Wild improve shifts. Rain 2 keeps the guns dry. Storms pin the enemy.\n\nFenders '+f.stores.strake+' · Sails '+f.stores.sailcloth+' · Smoke '+f.stores.resin+' · Sick berths '+f.stores.bag+'. Craft 4 or hardwood, canvas, resin and honey double consumables.'
    if(c.at==='tideFight'&&f.sortie&&(f.sortie.pad||f.sortie.blind||f.sortie.helm))return [f.sortie.pad?'Fender up':'',f.sortie.blind?'Enemy blind':'',f.sortie.helm?'Helm shifts '+f.sortie.helm:''].filter(Boolean).join(' · ')
    if(c.at==='tideCruise'&&f.gauge)return weatherLine(c)
  },
  actions(c,add){
    if(c.at==='tideYard')walk(c,add,'stores','Visit the sea chandler','tideStores','The chandler puts out the lamp with a pair of blackened fingers. “Oil costs money. When it gets dark, you go home.”')
    if(c.at==='tideStores')room(c,add)
    if(c.at==='tideFight')battle(c,add)
  },
  tests:[
    {name:'steal the weather gauge',steps:[t('go:green go:market buy:cloth buy:wood buy:oil buy:cloth go:quay go:coast go:rim go:tideSlip sign embark yard stores jobpalms workcloth wear:tidePalm jobstrake workwood jobsailcloth workcloth jobresin workoil gauge forecast upStores up cruise hunter spendsailcloth bow spendstrake spendresin chain retreat')],check:c=>c.f.gauge&&c.f.watch===1&&c.wears('tidePalm')}
  ]
}
