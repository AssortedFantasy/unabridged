// Only the three eras that happened in this seed have surviving rights.
// Each action below is local. The survey lists the actual witnesses counted,
// so borders can move without the player losing track of a half-proved case.
import { world,wet,you,road,name,code,plus,tab,spend,give,house,sides,balance,mode,loyal,record,hand,net,local } from './basin.mjs'

const laws={
  'Year of the Sisters':{
    title:'The right to a mouthful',key:'eel',count:3,
    cond:'Take three samples at different flooded acres or canal heads.',
    testimony:'“My grandmother gave her first eel back to the lake. She got into trouble for it once at the eastern dock. The owner said he had paid already for all the eels there would ever be.”',
    proof:'A curved black hook comes out of the silt. Under the rust the tip has been deliberately snapped off. There are people still observing the custom.',
    remedies:[
      ['Recognise common fishing','net','A submerged acre gives you two extra grain on gathering.',
        'The fishers take out the length of net which closed the mouth of the river. For the rest of the afternoon you watch the water trying out its extra space.'],
      ['Confirm a licence','fish','One silver comes to your pay chest per open spring each roll.',
        'The collector stands barefoot on the sill of the lock until all the boats have passed through. Two or three families go through twice, the second time with the children holding the oars.']
    ]
  },
  'Century of Salt':{
    title:'An inconvenient penny',key:'salt',count:2,
    cond:'At two different ruins compare a square salt brick or two local salt against the surviving stonework.',
    testimony:'“We drew wages in bricks and paid rents in bricks. All the length of a plank between pay day and rent day the rain had a little of our money.”',
    proof:'The socket for the corner joint comes up exactly a quarter of a brick short. Between the two piers they have pocketed the price of a calf.',
    remedies:[
      ['Mint the short measure','mint','Mint one Square salt from two salt and gain a silver each roll if there is stock.',
        'The mould is a good deal lighter after the alteration. The women at the pay table know what you have done before you turn the first brick out on the board.'],
      ['Order full restitution','paid','All holdings gain two trust now. Foreign trust up one.',
        'They cart the shortfall round the lake in three borrowed sleighs and a pram. By the time they finish people are grinding up the little white pennies for soup.']
    ]
  },
  'Summer without Noon':{
    title:'The fire walkers',key:'fire',count:3,
    cond:'Light an ember at a settlement you hold. Carry it down two consecutive roads to other occupied holdings of yours.',
    testimony:'“My brother walked to market holding the fire in his hands. To warm him, the women in the crowd opened their coats one at a time and let him stand inside. He was eight.”',
    proof:'You rub the seam of a black brick until a little red shows under the dust. Someone has kept the old fire in the kiln all these years.',
    remedies:[
      ['Connect the hearths','warm','Extra grain in every winter settlement you own. No cold damage while travelling in the basin.',
        'The hosts light a little lamp outside their houses. With the lake full of reflections at night it is hard to see where the land ends.'],
      ['Pay the hereditary tithe','fire','The Diet receives three reserves. Your council receives one extra order each roll.',
        'The hearth keepers bring in their annual accounts. With four clerks jealously checking the work of each other there is time for the assembly to sit again before nightfall.']
    ]
  },
  'Red Calving':{
    title:'What the ice brought down',key:'ice',count:2,
    cond:'Take testimony in two different places with old works, battle scars or a torn embankment.',
    testimony:'“After the flood the children knew the way over the roofs. My father took years to stop trying to get home through the front door.”',
    proof:'An old woman draws the roof line with a fingertip. She extends it with her other hand to take in the place where the men used to haul their boats up in winter.',
    remedies:[
      ['Restore drowned boundaries','flood','Restore two trust with each court. The lake drops one step.',
        'They drive the new posts in as far down as the water will let them. There is a loud prolonged sucking sound from the lower field.'],
      ['Set aside the old claims','quiet','Erase three infamy and raise a bank at every existing holding of yours.',
        'The map is brought to the meeting in a glass case. The figure in the middle might be a woman holding a loaf or the outline of a village seen from above. Nobody there can say which.']
    ]
  },
  'Seven Famines':{
    title:'A household in chattels',key:'bread',count:3,
    cond:'Visit three settlements with at least two families, regardless of flag. Endow a common bowl at each.',
    testimony:'“They counted the sheep before the people on my father’s deed. When there was no more grass they let the sheep out through the gap. We had to wait for a man with keys.”',
    proof:'The bowl stays at the middle of the table until the small hours. When at last a person takes the first spoonful all the others stand and turn their backs so as not to see who it is.',
    remedies:[
      ['Strike out the sale clause','freedom','Three refugee families arrive. A free ration for each newly welcomed family.',
        'The seven long columns are crossed through. At the foot of each one a thumb mark in blue. The school mistress says it will take half a winter to teach everyone to sign.'],
      ['Guarantee a common kitchen','soup','Receive two grain each roll. A free croft for the old people restores three trust in the capital now.',
        'The shutters come off the public kitchen and go across the stones for benches. In the afternoon everyone is surprised to find how little it costs to feed the infirm.']
    ]
  },
  'Peace of Plates':{
    title:'The chairs on the sand',key:'chair',count:3,
    cond:'Take a dish to holdings of three different nations, including your own. A seated delegate speaks for each flag.',
    testimony:'“It was my husband got up in the end, when the water was nearly over his belt. He was still paying when the old king died. I have brought the receipts.”',
    proof:'The witness sets a little bit of broken blue glaze beside your plate. Three such pieces together would give the entire inscription.',
    remedies:[
      ['Cancel the debt','debt','All foreign trust up two. Two local voice each roll.',
        'The receipt book goes through the hands of every delegate. A little shred from the back of it has your signature on by the time it reaches the last place.'],
      ['Share the charge','table','Three silver per friendly or associated nation every other roll.',
        'You put the bill down by the wine and go out for a breath of cool air. When you come back it has been paid. A row of clay buttons and two coppers are left for the girl who waited on the table.']
    ]
  }
}
const listLaws=f=>f.eras.map(([title])=>laws[title])
const witnesses=(f,l)=>f.testimony[l.key]||[]
const active=(f,l)=>!f.acts['case'+l.key]
const proved=(f,l)=>witnesses(f,l).length>=l.count
export function rightText(f) {
  const p=listLaws(f)
  if(f.page==='claim') {
    const l=p[f.actionAt]
    const held=witnesses(f,l)
    const progress=held.map(({tile,flag})=>code(tile)+(l.key==='chair'?' '+house(f,flag):'')).join(', ')
    return [l.title+'. '+l.testimony,l.cond,'Witnesses '+held.length+'/'+l.count+' · '+(progress||'none')+'.',
      active(f,l)?'Record evidence through Inspect acre, then decide here.':l.remedies.find(r=>f.acts[r[1]])?.[2]].join('\n\n')
  }
  return 'Three customary rights survive from this country’s past. Each can be proved in the field and judged just once in council.'
}
export function rightActions(c,add) {
  const f=c.f
  if(f.page==='claims') {
    for(const [j,l] of listLaws(f).entries())add('inquest'+j,l.title+' · '+witnesses(f,l).length+'/'+l.count,
      {hours:0,group:'Old rights',hint:active(f,l)?l.cond:'Settled.'},()=>{f.actionAt=j;f.page='claim'})
    tab(add,f,'assembly','Council')
    return
  }
  const l=listLaws(f)[f.actionAt]
  tab(add,f,'claims','Other hearings')
  if(l.key==='fire'&&witnesses(f,l).length&&!proved(f,l))add('extinguish','Put out the ember',{hours:0,group:'Fire walk',hint:'Start the chain again on another holding.'},()=>{
    f.testimony.fire=[];c.log('The last spark goes out under your thumb.')
  })
  if(active(f,l))for(const [title,key,hint,line] of l.remedies)
    spend(c,add,'enact'+key,title,'Decide once',{voice:1},hint,()=>{
      f.acts['case'+l.key]=key;f.acts[key]=true
      if(key==='flood'){f.sluice=-1}
      if(key==='freedom')f.refugees+=3
      if(key==='paid')for(const h of f.land)if(h.flag===you)loyal(h,2)
      if(key==='fire')f.regimes[3].stock=Math.min(9,f.regimes[3].stock+3)
      if(key==='quiet') {
        f.infamy=Math.max(0,f.infamy-3)
        for(const h of f.land)if(h.flag===you)h.banks=true
      }
      if(key==='soup')loyal(f.land[f.home],3)
      if(['flood','paid','debt'].includes(key))for(const id of sides)balance(f,id,key==='paid'?1:2)
      record(f,l.title+' · '+title+'.')
      c.log(line+' '+hint);c.xp('lore',2)
      if(listLaws(f).every(v=>!active(f,v))) {
        c.mark('jury','Settled the three ancient claims of Plover Basin')
        c.give('frontJudge')
        c.log('A seat at the long table. The court ring goes on your hand still warm from the press.')
      }
    },{disabled:!proved(f,l)?'Take all the testimony first':f.home<0?'Hold at least one settlement':''})
}
export function testimony(c,add) {
  const f=c.f,i=f.i,h=world(c)
  for(const l of listLaws(f)) {
    if(!active(f,l)||proved(f,l))continue
    const heard=witnesses(f,l),last=heard.at(-1)
    if(heard.some(v=>v.tile===i))continue
    let bill={},cost={}
    if(l.key==='eel'&&!wet(f,i)&&!f.cuts[i]?.draw)continue
    if(l.key==='salt') {
      if(!h.old)continue
      if(c.has('frontBrick'))cost={frontBrick:1};else bill={salt:2}
    }
    if(l.key==='fire') {
      if(h.flag!==you||last&&!road(f,last.tile,i))continue
      bill={cane:1}
      // A route ending in a cul-de-sac may always be restarted in council.
    }
    if(l.key==='ice'&&!(h.scar||h.old))continue
    if(l.key==='bread') {
      if(h.pop<2)continue
      bill={grain:2}
    }
    if(l.key==='chair') {
      if(!h.flag||heard.some(v=>v.flag===h.flag))continue
      bill={grain:1}
    }
    spend(c,add,'evidence'+l.key,l.title,'Take testimony',bill,l.cond,()=>{
      f.testimony[l.key]??=[]
      f.testimony[l.key].push({tile:i,flag:h.flag})
      if(l.key==='bread'){h.stock+=2;loyal(h,1)}
      if(l.key==='chair')balance(f,h.flag,1)
      record(f,'Witnesses at '+h.name+' · '+l.title+'.',i)
      c.log(l.proof+(proved(f,l)?' All the witnesses are in. Council can now decide.':''))
    },{cost})
  }
}
export function precedent(c) {
  const f=c.f
  if(f.acts.fish)plus(f.bag,'silver',Object.entries(f.cuts).filter(([i,r])=>r.draw).length)
  if(f.acts.mint&&f.bag.salt>=2) {
    f.bag.salt-=2;c.give('frontBrick');plus(f.bag,'silver')
  }
  if(f.acts.soup)plus(f.bag,'grain',2)
  if(f.acts.debt)plus(f.bag,'voice',2)
  if(f.acts.table&&f.turn%2===0)plus(f.bag,'silver',3*sides.filter(id=>['friend','union'].includes(mode(f,id))).length)
}
