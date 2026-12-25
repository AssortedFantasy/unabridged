// The smith's rack is private. Transfer a piece only through release(), which
// also clears equipment. Permanent medals and the six raw ores are public items.
// E/G/V = bite (edge and hardness), give (toughness), voice (resonance).
export const ores={
  ore:['Iron sand',[1,1,0],5,'Plain iron. Cheap, friendly to the hammer. Find it in the scree.'],
  fireRime:['Rime',[2,0,0],3,'Hard frost from the old roofs, smelted cold. In the first seam on the left.'],
  fireRose:['Rose',[0,2,0],4,'Copious red veins under the eastern bank. Folds like the skin of a plum.'],
  fireTongue:['Tongue',[0,0,2],5,'Long bright needles that will sing when you file them. Follow the middle seam.'],
  fireTide:['Tide',[0,1,2],6,'Washed blue by a buried sea. In the lower seams or at the salt house.'],
  fireSun:['Noon',[2,0,2],7,'The miners call it Noon. A new nugget casts no shadow. Cut the third seam.'],
}
export const keys=Object.keys(ores)
export const patterns={
  sword:['Sabre',[2,0,0],'Bite pays coin for finishing bouts on the six boards or battles with the king’s host. Give extends wear.'],
  plate:['Cuirass',[0,2,0],'Give reduces nonlethal harm. Voice extends wear. Lethal wounds still defeat you.'],
  bell:['Bell',[0,0,2],'Ring at old sites to hear what their iron remembers. High voice carries farther.'],
  hammer:['Sledge',[1,1,0],'Extra material on Brackenford work orders for timber or ore and when smelting or forging at Copper Delve. Bite raises the yield.'],
  chain:['Hauling chain',[0,1,1],'Replaces a rope on jobs outside Stoke. Give extends wear.'],
  light:['Iron candle',[1,0,1],'Saves one oil on jobs outside Stoke and lights a longer shift below the Kettle. Voice extends wear.'],
}
export const stats=a=>'bite '+a[0]+', give '+a[1]+', voice '+a[2]
const plus=(a,b)=>a.map((v,i)=>Math.max(0,v+b[i]))
export const total=a=>a.reduce((s,v)=>s+v,0)
export const alloyKey=pair=>pair.map(k=>keys.indexOf(k)).sort().join('')
// Reactions follow the two ores. The hints here are also the in-world assay book.
export const alloys={
  '00':['Cart iron','Holds its shape through a rough quench. +2 strain allowance.',[0,0,0],2],
  '01':['Pale steel','Hammer at the low end of the range for +1 bite per blow.'],
  '02':['Damask','Change the blow each time for +1 give per change.'],
  '03':['Vesper','Strike three different blows to gain +3 voice.'],
  '04':['Boiler blue','Water trapped in the grain. Every blow cools by one less.'],
  '05':['Long summer','Gain +2 bite before shaping. The high end of the range costs no strain.',[2,0,0]],
  '11':['White frost','Frozen crystals. +3 bite, but start with 2 strain.',[3,0,0],-2],
  '12':['Bramble','Set or draw after the other for +1 bite and +1 give.'],
  '13':['Glasswater','A final ring doubles its usual gain in voice.'],
  '14':['Grey glass','Oil quench gives an extra +2 voice.'],
  '15':['Eclipse','Rime silences Noon. At ideal heat, add one to all three qualities on each blow.'],
  '22':['Silk rose','Twisted red strands. +2 give and +1 strain allowance.',[0,2,0],1],
  '23':['Heartstring','Hammer hot, at the top of the range, to raise voice and give together.'],
  '24':['River reed','On air cooling, gain one bite per point of spare strain allowance.'],
  '25':['Lion red','Every draw gains an extra bite but heats the blank by one instead of cooling.'],
  '33':['Common bronze','+2 voice. Ringing a second or third time in succession costs no strain.',[0,0,2]],
  '34':['Singing rain','A ring after a different blow raises all three qualities by one.'],
  '35':['Thunderclap','Every blow at ideal heat adds one voice. Oil adds two more.'],
  '44':['Kingfisher','A salt quench gives +4 give.'],
  '45':['Steam','Add one of every quality before shaping. Each blow cools by two extra.',[1,1,1]],
  '55':['High noon','+2 bite, +2 voice. Every blow heats instead of cooling.',[2,0,2]],
}
export const strokes={
  draw:['Draw out',[2,0,0],2,'Pull a ridge with the peen. +2 bite. Lose 2 heat.'],
  set:['Set down',[0,2,0],1,'Close the grain with the flat. +2 give. Lose 1 heat.'],
  ring:['Ring',[0,0,2],1,'Tuck the folds around a pocket of air. +2 voice. Lose 1 heat.'],
  fold:['Fold',[1,1,1],3,'Weld two faces. +1 to all. Lose 3 heat and take 1 extra strain.'],
  fuller:['Cut a fuller',[3,1,0],3,'Blade 3. Draw a groove leaving a springy spine. Lose 3 heat, 1 extra strain.'],
  twin:['Opposed hammers',[1,2,1],2,'Craft 5. Chase both faces at once. Lose 2 heat.'],
}
const fluxes={
  sand:['River sand',{salt:1},[0,0,1],2,'The new glass flux carries off little scales of black iron.'],
  soot:['Bone charcoal',{wood:1},[2,0,0],-1,'A bed of white feathers turns black and sinks slowly into the skin of the metal.'],
  lime:['Shell lime',{fish:1},[0,2,0],1,'You brush a white paste along the hot seam and tie the bones shut.'],
}
const baths={
  air:['Hang in air',{},[0,2,0],0,'An hour of quiet ticking. At the last tick the shape sets.'],
  oil:['Quench in oil',{oil:1},[2,1,0],1,'An amber skin runs over the piece. It comes away in your hand like a cast-off glove.'],
  salt:['Quench in brine',{salt:1},[4,0,0],3,'The tank kicks like a mule. Salt lies in a thin white line along the rim.'],
  song:['Drown in song',{},[0,0,3],1,'The choir holds one note, each singer standing down for breath in turn. A fourth voice joins in from the trough.'],
  deep:['Reverse the fire',{},[1,1,2],0,'You let the iron fall up into the fire. In the last cold inch it remembers your hand.'],
}
const name=p=>alloys[alloyKey(p.pair)][0]+' '+patterns[p.kind][0].toLowerCase()
export const tag=p=>'№'+p.id+' '+name(p)
export const summary=p=>tag(p)+' · '+stats(p.v)
export const active=f=>f.rack.find(p=>p.id===f.worn)
export const selected=f=>f.rack.find(p=>p.id===f.sel)||f.rack.at(-1)
export function release(f,id){
  f.rack=f.rack.filter(x=>x.id!==id)
  if(f.worn===id) f.worn=0
  if(f.sel===id) f.sel=f.rack.at(-1)?.id||0
}
const ideal=p=>Math.round(total(p.pair.map(k=>ores[k][2]))/2)
const heat=h=>['black','dull','cherry','red','orange','sunset','yellow','lemon','white','sparking'][h]
const degrees=h=>Math.max(0,Math.min(9,h))
function charge(p){
  const info=alloys[alloyKey(p.pair)]
  let v=patterns[p.kind][1]
  for(const k of p.pair) v=plus(v,ores[k][1])
  p.v=plus(v,info[2]||[0,0,0])
  p.room=2+(info[3]||0)
  p.heat=ideal(p)
  p.fuel=5
  p.seq=[]
  p.flux=''
}
function blow(p,key){
  const [,gain,drop]=strokes[key],code=alloyKey(p.pair),offset=p.heat-ideal(p)
  const last=p.seq.at(-1)
  let delta=-drop, v=plus(p.v,gain)
  let strain=(offset>0?1:0)+Number(key==='fold'||key==='fuller')
  if(!offset&&['draw','set','ring'].includes(key)) v=plus(v,gain.map(n=>n?1:0))
  if(code==='01'&&offset<0) v[0]++
  if(code==='02'&&last&&last!==key) v[1]++
  if(code==='03'&&new Set([...p.seq,key]).size===3) v[2]+=3
  if(code==='04') delta++
  if(code==='05'&&offset>0) strain--
  if(code==='12'&&((last==='draw'&&key==='set')||(last==='set'&&key==='draw'))) v=plus(v,[1,1,0])
  if(code==='13'&&p.seq.length===2&&key==='ring') v[2]+=2
  if(code==='15'&&!offset) v=plus(v,[1,1,1])
  if(code==='23'&&offset>0) v=plus(v,[0,1,1])
  if(code==='25'&&key==='draw'){v[0]++;delta=1}
  if(code==='33'&&last===key&&key==='ring') strain=0
  if(code==='34'&&last&&last!==key&&key==='ring') v=plus(v,[1,1,1])
  if(code==='35'&&!offset) v[2]++
  if(code==='45') delta-=2
  if(code==='55') delta=drop
  return {...p,v,room:p.room-strain,heat:degrees(p.heat+delta),seq:[...p.seq,key]}
}
function finish(p,bath){
  const code=alloyKey(p.pair),[,fees,gain,risk]=baths[bath]
  let v=plus(p.v,gain)
  const cracks=Math.max(0,risk-p.room)
  if((code==='14'||code==='35')&&bath==='oil') v[2]+=2
  if(code==='24'&&bath==='air') v[0]+=Math.max(0,p.room)
  if(code==='44'&&bath==='salt') v[1]+=4
  if(cracks) v=v.map(n=>Math.max(0,n-cracks))
  const cost={...fees}
  for(const k of p.pair) cost[k]=(cost[k]||0)+1
  if(p.flux) for(const [k,n] of Object.entries(fluxes[p.flux][1])) cost[k]=(cost[k]||0)+n
  const max=2+Math.floor(v[['plate','light','bell'].includes(p.kind)?2:1]/2)
  return {kind:p.kind,pair:p.pair,v,cracks,bath,cost,max,wear:max,seq:p.seq}
}
function stow(c,p,repeated=false){
  const f=c.f,key=alloyKey(p.pair)
  f.sel=++f.made
  f.rack.push({...p,id:f.sel})
  f.draft=null
  f.page=''
  if(!repeated){
    f.book[p.kind]=p
    if(!f.metals.includes(key)) f.metals.push(key)
    if(f.metals.length===21 && c.mark('assayer','Worked every alloy of Kettle Country')){
      c.give('fireMedal')
      c.log('All twenty-one samples fit at last. Su cuts the witness strip off the last and bends it into the eye of a medal made of all the others.')
    }
    if(!p.cracks&&total(p.v)>=22&&c.mark('master','Forged a masterwork at Stoke')){
      c.give('fireBrand')
      c.log('Old Su scores a line through your stamp and cuts you a new one. “One day I’ll see this under a bridge in a country I’ve never visited.”')
    }
  }
  c.mark('smith','Made a first piece at the Kettle')
  c.xp('craft',repeated?1:2)
  c.log(summary(selected(f))+'. '+(p.cracks?'Hairline cracks cross the grain.':'The grain holds.')+(repeated?'':' You keep a pattern for the next '+patterns[p.kind][0].toLowerCase()+'.'))
}

const guidance='Aim for the middle heat for an extra point on a draw, set or ring. Upper heat costs 1 strain. Excess strain at quench subtracts one of each quality per point. Each blank gets five charges of charcoal.'
export function forgeScene(f){
  const p=f.draft
  if(!p){
    if(f.page==='copy') return 'The last hand-forged pattern for each shape. The pantograph copies it exactly and uses the original materials.'
    if(f.page==='assay') return 'Your samples · '+f.metals.length+'/21. Choose a first ore to compare it with all six metals.'+(f.sample?'\n\n'+keys.map(k=>{const code=alloyKey([f.sample,k]),[n,tip]=alloys[code];return ores[k][0]+' → '+n+(f.metals.includes(code)?' ✓':'')+'. '+tip}).join('\n'):'')
    return 'Choose a pattern and two measures of ore. Shape in three blows, then quench. Work stays hot in the brick jacket while you travel.\n\nRack '+f.rack.length+'/8. '+(selected(f)?summary(selected(f))+'. ':'')+'Find ore and supplies in the cut. The buyers are on Nail Row.'
  }
  if(p.pair.length<2) return patterns[p.kind][0]+' · '+stats(patterns[p.kind][1])+'. Add two measures of ore. Repeating an ore makes a pure metal. '+(p.pair.length?'First measure · '+ores[p.pair[0]][0]+'.':'')
  const n=ideal(p)
  return name(p)+' · '+stats(p.v)+' · '+(p.room>=0?p.room+' strain left':-p.room+' excess strain')+'.\n'+alloys[alloyKey(p.pair)][1]+'\n\n'+(p.seq.length===3?'Choose a bath. Final qualities shown after cracking.':
    'Heat '+p.heat+' ('+heat(p.heat)+') · work at '+(n-1)+'–'+(n+1)+' · ideal '+n+' · '+p.fuel+' charcoal.\n'+p.seq.length+'/3 blows. '+p.seq.map(k=>strokes[k][0]).join(' → ')+'\n'+guidance)
}
export function forge(c,add){
  const f=c.f,p=f.draft
  if(!p){
    if(f.page){
      add('bench','Return to patterns',{hours:0},()=>{f.page='';c.log('The iron candles along the bench are burning low.')})
      if(f.page==='copy') for(const [k,piece] of Object.entries(f.book)){
        add('copy'+k,'Repeat '+name(piece),{group:'Pantograph',cost:piece.cost,hours:3,hint:stats(piece.v),disabled:f.rack.length>=8?'Rack full.':''},()=>{
          c.log('You trace the pattern with a bone stylus. On the other end of the long brass arm a hammer rises and falls.')
          stow(c,piece,true)
        })
      }
      if(f.page==='assay') for(const k of keys) add('read'+k,ores[k][0],{hours:0,group:'First ore',hint:ores[k][3]},()=>{
        f.sample=k
        c.log('You lift out the strip of '+ores[k][0].toLowerCase()+' and hold it across the page.')
      })
      return
    }
    for(const [k,[label,v,hint]] of Object.entries(patterns)){
      add('make'+k,'Lay out a '+label.toLowerCase(),{hours:0,group:'Patterns',hint:'Starts at '+stats(v)+'. '+hint,disabled:f.rack.length>=8?'Free space on the rack at Nail Row.':''},()=>{
        f.draft={kind:k,pair:[]}
        c.log('Su draws the shape in a thin layer of ash on the floor.')
      })
    }
    if(f.made) add('copies','Repeat a design',{group:'Bench',hours:0,hint:'Spend the same materials to reproduce one of your last designs.'},()=>{
      f.page='copy'
      c.log('The pantograph has a little seat for a child to ride on. It takes Su some time to find the key.')
    })
    add('assay','Read the assay book',{hours:0,group:'Bench',hint:'Look up the properties of any alloy.'},()=>{f.page='assay';c.log('An iron leaf is sewn to the edge of each page.')})
    return
  }
  add('scrap','Empty the hearth',{hours:0,group:'Bench',hint:'Recover both measures. Flux and extra fuel are lost.'},()=>{
    for(const k of p.pair) c.give(k)
    f.draft=null
    c.log('You split the cold blank along its original seam.')
  })
  if(p.pair.length<2){
    for(const [k,[label,v,,desc]] of Object.entries(ores)){
      const info=p.pair.length?alloys[alloyKey([p.pair[0],k])]:null
      add('charge'+k,label+' · '+c.count(k)+' left',{group:'Charge',cost:{[k]:1},hours:0,hint:stats(v)+'. '+(info?info[0]+'. '+info[1]:desc)},()=>{
        p.pair.push(k)
        if(p.pair.length===2) {
          charge(p)
          if(f.lane.workshop==='brace') p.room++
          c.log('Su rakes down the clinker. In the heart of the fire you see '+name(p)+' begin to take shape.')
        } else c.log('The first measure settles in the crucible.')
      })
    }
    return
  }
  if(p.seq.length===3){
    for(const [k,[label,cost,,,text]] of Object.entries(baths)){
      if(k==='song'&&!f.unlocked.song) continue
      if(k==='deep'&&!f.resolution) continue
      const piece=finish(p,k)
      add('bath'+k,label,{group:'Finish',cost,hours:1,hint:stats(piece.v)+'. '+(piece.cracks?piece.cracks+' cracks.':'Sound.')+' '+piece.max+' uses before repair.'},()=>{
        c.log(text)
        stow(c,piece)
      })
    }
    return
  }
  const n=ideal(p)
  for(const [k,[label,,,hint]] of Object.entries(strokes)){
    if(k==='fuller'&&(p.kind!=='sword'||c.rank('blade')<3)) continue
    if(k==='twin'&&c.rank('craft')<5) continue
    const after=blow(p,k)
    add(k,label,{group:'Shape',hours:1,disabled:Math.abs(p.heat-n)>1?'Bring the heat to '+(n-1)+'–'+(n+1)+'.':'',hint:hint+' Result · '+stats(after.v)+', heat '+after.heat+', strain left '+after.room+'.'},()=>{
      f.draft=after
      c.log(['A thin black flake leaps off the anvil.','The hammer kicks back in your palm.','The last stroke leaves a bright stripe all along the anvil.'][p.seq.length]+' '+stats(after.v)+'.')
    })
  }
  if(c.rank('craft')>=3&&p.heat!==n&&p.fuel>=1) add('balance','Trim to ideal heat',{hours:0,group:'Fire',hint:'Craft 3. Use one charcoal to reach '+n+'.'},()=>{
    p.heat=n
    p.fuel--
    c.log('You close the damper with the side of a thumb and stop the colour on the turn.')
  })
  for(const [k,label,amt,cost] of [['pump','Pump once',1,1],['blast','Open the blast',3,2],['cool','Lay on copper',-1,0],['mist','Mist with water',-3,0]]){
    const h=degrees(p.heat+amt)
    if(h===p.heat) continue
    add(k,label+' → '+h,{hours:0,group:'Fire',hint:heat(h)+'. '+(cost?cost+' charcoal.':'Cool without using charcoal.'),disabled:p.fuel<cost?'Refill the brazier.':''},()=>{
      p.fuel-=cost
      p.heat=h
      c.log('The colour settles to '+heat(h)+'.')
    })
  }
  if(p.fuel<=2) add('fuel','Rake up charcoal',{hours:1,group:'Fire',hint:'Refill from the public fire.'},()=>{p.fuel=5;c.log('You rake a panful from the bed of the great fire.')})
  if(!p.flux) for(const [k,[label,cost,v,room,text]] of Object.entries(fluxes)){
    add('flux'+k,label,{group:'One flux',cost,hours:0,hint:stats(v)+'. Strain allowance '+(room>0?'+':'')+room+'.'},()=>{
      p.flux=k
      p.room+=room
      p.v=plus(p.v,v)
      c.log(text)
    })
  }
}
