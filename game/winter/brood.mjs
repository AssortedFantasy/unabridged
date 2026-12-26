import {airholes,row} from './sound.mjs'
import {thaw,keys,name} from './base.mjs'

// winter:float, :knife, :rag are individually trained juveniles. Once
// raised, they can still join a practice flight so :brood is never lost.
const chicks={
  float:{
    name:'Float',
    need:'Never climb two rows in a move.',
    gift:'Call a thermal on the sledge for 5 warmth once a watch.',
    start:'She comes about and waves a webbed foot. She’s been tethered to the side of the nest by a short length of chain. Somebody has tried this before. When you unstrap it she sits quite still for a long time, trying to decide if she liked it better on.',
    end:'A great ripple goes out. Float spreads herself flat over the sea. Three men in a boat sail over the top of her without noticing. When she shakes herself the steam goes up in a single column a mile high.',
  },
  knife:{
    name:'Knifebill',
    need:'Visit two different air holes together. G1, B2, E4 or G5.',
    gift:'Fetch a tagged sledge cache from camp.',
    start:'The biggest of them, a striped male with the eye of a loan shark, has been living out of other people’s mouths. Catch him at the right moment and you can see the little point on the end of his tongue that does the picking.',
    end:'Knifebill opens his mouth and lets go of the cable. Down come half a dozen pairs of spectacles, a spar, four otter skins, and Sidra’s father’s good hat.',
  },
  rag:{
    name:'Sunday Rag',
    need:'Feed at D3 and surface at A, B or C.',
    gift:'Thaw an amber sleeper at the price of two servings.',
    start:'The little one is a parcel of very sharp bones wrapped in a discoloured towel. “Oh,” says Sidra, so softly you think the tube has sprung a leak. “I used to have a thing like that.”',
    end:'The runt makes landfall, walks straight up the beach and puts his head in the cook’s lap. In the old towns they used to say that birds could hatch the sick out of a fever. Several people go for their sick.',
  }
}
const missing=(trail,k,p)=>{
  if(k==='float'&&trail.fast)return 'two-row climb'
  if(k==='knife'&&trail.holes.length<2)return 'air holes '+trail.holes.length+'/2'
  if(k==='rag'){
    if(!trail.fed)return 'visit D3'
    if(row(p)||p>2)return 'land at A0, B0 or C0'
  }
  return ''
}
const names=flock=>flock.map(k=>chicks[k].name).join(', ')
export function track(c,to){
  const d=c.f.deep,t=d.trail
  if(!t)return
  if(row(d.p)-row(to)>=2)t.fast=true
  if(airholes.includes(to)&&!t.holes.includes(to)){
    t.holes.push(to)
    if(t.list.includes('knife'))c.log('Knifebill dives into the hole head first and comes up with a full crop of air.')
  }
  if(to===24&&!t.fed){
    t.fed=true
    if(t.list.includes('rag'))c.log('The smallest chick goes through the herring ball like a needle through a bead.')
  }
  if(!row(to)){
    for(let k of t.list){
      const fail=missing(t,k,to)
      if(fail)c.log(chicks[k].name+' turns back to G6 — '+fail+'.')
      else if(c.mark(k,'Fledged '+chicks[k].name)){
        c.xp('wild',2);c.log(chicks[k].end+' '+chicks[k].gift)
      }else c.log(chicks[k].name+' settles back on the shore.')
    }
    if(t.list.length===3&&t.list.every(k=>!missing(t,k,to))&&c.mark('brood','Brought up a whole brood of continental terns together')){
      c.give('winterSash');c.log('For an hour the three chicks dry their backs in the sun. The shape of the coastline has changed. Sidra puts a silk sash round your waist and ties it so hard you have to sit down.')
    }
    d.trail=null
    if(Object.keys(chicks).every(k=>c.done('winter:'+k))&&c.mark('wings','Raised the first new land in a thousand years')){
      c.log('Three new islands. There is a man on the wharf selling maps of a country that came into the world this morning. Sidra has acquired one. Talk to her at the foot of the stairs.')
    }
  }
}
export function flightText(c){
  const d=c.f.deep,t=d.trail
  if(!t)return ''
  return 'Following · '+t.list.map(k=>chicks[k].name+' — '+(missing(t,k,d.p)||(k==='float'?'gentle climbs only':'ready'))).join(' / ')+'. First surface ends the flight. Course hints ignore the chicks.'
}
export function fledging(c,add){
  const d=c.f.deep,t=d.trail,group='First flight',z={group,hours:0}
  if(t)add('sendBack','Send the chicks back to G6',{...z,hint:'Try again from the window. Keep any trained birds.'},()=>{
    c.log(names(t.list)+' dive under the glass again.');d.trail=null
  })
  if(!d.nest||d.p!==48)return
  if(!d.meet){
    add('hatch','Put out a hand through the sky',{group,hint:'Meet the young birds. You can guide any or all of them to the surface.'},()=>{
      d.meet=true
      c.log('There’s a little white beach through the hole in the sky. Three black boulders on it, each with an open eye. Sidra asks you to look up. Over the beach, very faint in the blue, you can see somebody’s legs hanging down through a hole. One trouser leg is rolled to the knee like yours.\n\nGuide the chicks to the surface. Take more than one if you like. Each makes its own decision about coming ashore as soon as you break the surface. Bring all three up together for a sash. The disobedient will wait for you here.')
    })
    return
  }
  for(const [k,ch] of Object.entries(chicks))if(!t?.list.includes(k))add('train'+k,'Lead '+ch.name+(c.done('winter:'+k)?' again':''),{...z,hint:ch.need+' '+ch.gift},()=>{
    const flight=d.trail??={list:[],holes:[],fed:false,fast:false}
    flight.list.push(k)
    if(!d['met'+k]){c.log(ch.start);d['met'+k]=true}
    c.log(ch.name+' follows. '+ch.need)
  })
  if(!d.used.includes('wind'))add('wind','Breathe the wind through the window',{...z,hint:'Take 12 air, once per dive.'},()=>{
    d.used.push('wind');d.air=Math.max(d.air,12);c.log('The breath of the country comes through. A smell of pears and horse dung, strong enough to make your eyes water.')
  })
}
export function lineHelp(c,m){
  const t=c.f.deep.trail
  if(!t)return ''
  if(t.list.includes('float')&&!t.fast&&row(c.f.deep.p)-row(m.p)>=2)return ' Float cannot follow this climb to shore.'
  if(row(m.p)===0){
    const lose=t.list.filter(k=>missing(t,k,m.p))
    return lose.length?' Turns back — '+names(lose)+'.':' All your followers can land.'
  }
  return ''
}
export function hands(c,add){
  const f=c.f,group='Continental terns'
  if(c.at!=='winterCamp'){
    if(c.done('winter:float')&&f.updraft!==f.watch&&f.warmth<22)add('updraft','Call for a thermal',{group,hours:0,hint:'Float gives 5 warmth once a watch, up to 22.'},()=>{
      f.updraft=f.watch;f.warmth=Math.min(f.warmth+5,22)
      c.log('A whole white hill lifts itself up on its elbows. A thread of hot dry air peels off the side. You stand in it with your eyes closed.')
    })
    return
  }
  if(f.page==='hearth'&&c.state.bag.glacierTruck)add('cheese','Give the ice cheese to Bell',{group:'Stores',hours:0,cost:{glacierTruck:1},hint:'Add six servings.'},()=>{
    f.grub+=6;c.log('Six wedges. The cut faces give off a light so soft and green that the dinner plates look like little meadows.')
  })
  if(f.page==='crew'&&c.state.bag.glacierHorn)add('sing','Blow the bronze lung',{group,hours:0,hint:'Make this watch and the next clear. Four watches between calls.',disabled:f.skyUntil+2>f.watch?'Wait until watch '+(f.skyUntil+3):''},()=>{
    f.skyUntil=f.watch+2
    c.log('The birds strike the sky together. A blue hole widens in it. For two watches even the little stars are visible.')
  })
  if(f.page==='ice'&&c.done('winter:knife'))for(const [id,stash] of Object.entries(f.stashes)){
    if(!Object.values(stash).some(Boolean))continue
    add('haul'+id,'Fly in stores from '+c.place(id).name,{group,hours:1,hint:'Bring all tagged stores straight into camp.'},()=>{
      for(const [k,n] of Object.entries(stash))f[k]+=n
      delete f.stashes[id]
      c.log('Knifebill brings the bundle into camp without landing. A very long red welt appears on one wall of the pantry.')
    })
  }
  if(f.page==='crew'&&c.done('winter:rag'))for(const k of keys)if(f.crew[k].still)add('brood'+k,'Ask Rag to hatch '+name(k),{group,hours:0,hint:'Spend two servings instead of heat.',disabled:f.grub<2?'Need two servings':''},()=>{
    f.grub-=2;thaw(c,k);c.log('A long, solemn inspection of the new chick. The bird takes its breakfast and goes.')
  })
}
