import {bar,clanNames,clans,favor,gift,has,neighbours,needs,open,panel,pay,phase,plot,politics,rowNames,stock,tile,tides,totem,weather} from './common.mjs'
import {rates,levyTick,evict} from './banner.mjs'

const types={
  hall:['Longhouse',{},'The old seat. Holds at any depth. A stone staircase goes straight into the mud.'],
  hut:['Stilt house',{wood:2},'Depth 0–2. A family eats one rice per tide and provides one crew, two beside a yard.'],
  tree:['Mangrove',{rice:1},'Any depth. One wood per tide, plus one beside open water. Shelters neighbours in black wind.'],
  pen:['Fish fence',{wood:2},'Depth 1–2. Two rice, plus one beside a tree.'],
  yard:['Boat yard',{wood:3,pitch:1},'Depth 0–1. One pitch near a tree. Outfits pirate vessels. Doubles adjacent house crews.'],
  kiln:['Shell kiln',{wood:3},'Dry only. Two pitch plus one beside a fish fence. A useful landmark to smugglers.'],
  horn:['Horn tower',{wood:3,pitch:1},'Depth 0–2. Covers all four plots in its row. Sounds for every ship.'],
  shrine:['Guest shrine',{wood:3,rice:2},'Depth 0–1. One renown beside an active house. An extra candidate can claim sanctuary.'],
  pontoon:['Ferry market',{wood:2,pitch:2},'Depth 2–3. One coin per adjacent working building. Needs an empty neighbour to unload.'],
  hive:['Lamp hive',{wood:2,rice:2},'Any depth. One rice per adjacent tree, one jar of garden dew at flower rain.'],
  college:['Chart school',{wood:4,pitch:2},'Depth 0–1. Better pirate charts. Raises the limit on inherited trades. One renown beside a yard.']
}
const range={hall:[0,3],hut:[0,2],tree:[0,3],pen:[1,2],yard:[0,1],kiln:[0,0],horn:[0,2],shrine:[0,1],pontoon:[2,3],hive:[0,3],college:[0,1]}
const level=(f,i)=>Math.max(0,Math.floor(i/4)+phase(f)%2-Number(f.map[i].up))
const works=(f,i)=>{
  const x=f.map[i]
  if(!x.kind||x.hurt)return false
  const [a,b]=range[x.kind],d=level(f,i)
  return d>=a&&d<=b
}
export const active=(f,k)=>f.map.some((x,i)=>x.kind===k&&works(f,i))
const beside=(f,i,k)=>neighbours(i).filter(n=>k?f.map[n].kind===k&&works(f,n):!f.map[n].kind).length
const inrow=(f,i,k)=>f.map.some((x,j)=>Math.floor(i/4)===Math.floor(j/4)&&x.kind===k&&works(f,j))
const costOf=(f,k)=>{
  const cost={...types[k][1]}
  if(has(f,'carver')&&cost.wood>1)cost.wood--
  return cost
}
function project(f) {
  const storm=phase(f)===3,ill=[],sound=[],hit=[]
  const gain={rice:0,wood:0,honor:0,pitch:0}
  let eat=0,crew=1,coin=0,dew=0
  for(const [i,x] of f.map.entries()) {
    if(!x.kind||x.hurt) continue
    const k=x.kind
    if(storm && i>=4 && !['tree','hall','horn'].includes(k)&&!beside(f,i,'tree')&&!inrow(f,i,'horn')&&
      !(f.founded==='lee'&&i<8)&&!(f.grace||f.breakwater||has(f,'pilot')))hit.push(i)
    if(!works(f,i)) {ill.push(i); continue}
    sound.push(i)
    switch(k) {
      case 'hut': eat++;crew+=beside(f,i,'yard')?2:1;break
      case 'tree':gain.wood+=beside(f,i,'')?2:1;break
      case 'pen':gain.rice+=2+Number(!!beside(f,i,'tree'));break
      case 'yard':gain.pitch+=Number(!!beside(f,i,'tree'));break
      case 'kiln':gain.pitch+=2+Number(!!beside(f,i,'pen'));break
      case 'shrine':gain.honor+=Number(!!beside(f,i,'hut'));break
      case 'pontoon':if(beside(f,i,'')) coin+=neighbours(i).filter(j=>works(f,j)).length;break
      case 'hive':gain.rice+=beside(f,i,'tree');if(phase(f)===2)dew++;break
      case 'college':gain.honor+=Number(!!beside(f,i,'yard'));break
    }
  }
  if(has(f,'grower'))gain.rice+=2
  if(has(f,'factor'))coin+=2
  if(has(f,'gunner'))crew+=2
  if(f.founded==='deep') gain.pitch++
  if(f.founded==='port') coin++
  if(f.canal)gain.rice+=2
  if(f.glass) gain.honor++
  if(totem(0,f))gain.rice++
  const levies=rates(f)
  coin+=levies.coin;eat+=levies.extra;crew+=levies.crew
  const hunger=Math.max(0,eat-gain.rice-f.rice)
  crew=Math.max(1,crew-hunger)
  const enemy=f.rep.indexOf(Math.min(...f.rep))
  const raid=storm&&!f.truce&&!f.grace&&f.rep[enemy]<3
  const navy=crew+sound.filter(i=>f.map[i].kind==='horn').length*2+(totem(1,f)?2:0)+f.drum+levies.army
  const foe=5-f.rep[enemy]+f.feud.length+levies.trouble
  return {gain,eat,crew,hunger,coin,dew,hit,ill,sound,raid,enemy,navy,foe}
}
const plots=list=>list.map(plot).join(', ')
export function forecast(f) {
  const p=project(f)
  const main=[tides[phase(f)]+' · '+weather[phase(f)],bar(f)+'.',
    'Next yield — '+(stock(p.gain)||'none')+(p.coin?', '+p.coin+' coins':'')+'. Families eat '+p.eat+' rice. Muster '+p.crew+' crew.']
  if(p.ill.length)main.push('Wrong depth — '+plots(p.ill)+'.')
  if(p.hunger)main.push('Short '+p.hunger+' rice. Each costs one crew and one renown.')
  if(p.hit.length)main.push('Wind will damage '+plots(p.hit)+' after harvest.')
  if(p.raid)main.push(clans[p.enemy]+' attack at '+p.foe+' against your '+p.navy+'. '+(p.navy>=p.foe?'Repel for two renown.':'They’ll take up to four rice and two pitch.'))
  return main.join('\n\n')
}
export function gather(c) {
  const f=c.f,p=project(f)
  const log=[]
  gift(f,p.gain)
  f.rice=Math.max(0,f.rice-p.eat)
  f.honor=Math.max(0,f.honor-p.hunger)
  f.crew=p.crew
  if(p.coin)c.give('coin',p.coin)
  if(p.dew)f.dew=(f.dew||0)+p.dew
  // Count the families whose labour and tax we just collected, before
  // storm damage makes their homes idle for the next muster.
  const roll=levyTick(c,p.hunger)
  if(p.hunger)log.push('The families that go without hang their paddles over the door until the next tide.')
  if(p.hit.length) {
    p.hit.forEach(i=>{f.map[i].hurt=true})
    log.push('Wind splits the lashings at '+plots(p.hit)+'. Refit them on the survey walk.')
  }
  if(p.raid) {
    if(p.navy>=p.foe) {
      f.honor+=2;f.victories=(f.victories||0)+1
      c.mark('defence','Drove a pirate fleet off the Bar')
      log.push('The last of the raiders cuts away its own mast to get out from under the horn stones. They leave two lengths of wet rope.')
      c.give('rope',2)
    } else {
      f.rice=Math.max(0,f.rice-4)
      f.pitch=Math.max(0,f.pitch-2)
      favor(f,p.enemy,1)
      log.push('Oars in the dark like the footsteps of some enormous centipede. The '+clans[p.enemy]+' take their due and call it a peace offering. Relations improve by one.')
    }
  }
  if(p.sound.length>=10&&p.crew>=5&&!p.hunger&&!p.hit.length)c.mark('city','Raised a city on twelve moorings')
  if(roll)log.push(roll)
  f.drum=0
  if(f.grace)f.grace--
  log.push(bar(f)+'.'+(p.coin?' Customs pay '+p.coin+' coins.':''))
  return log.join(' ')
}

function grid(f) {
  return rowNames.map((name,r)=>name+' · '+f.map.slice(r*4,r*4+4).map((x,j)=>{
    const i=r*4+j
    return (j+1)+' '+(!x.kind?'water':types[x.kind][0]+(x.up?' ↑':'')+(x.hurt?' broken':works(f,i)?'':' idle'))
  }).join(' / ')).join('\n\n')
}
export function workScene(f) {
  if(!f.founded)return 'The survey roll is blank. Claim a landing at the royal steps.'
  const i=f.site,x=f.map[i]
  return grid(f)+'\n\n'+bar(f)+'. Tide depths '+[0,4,8].map(n=>Math.floor(n/4)+phase(f)%2).join(' / ')+'. Raised plots (↑) are one shallower.'+
    (x?'\n\n'+plot(i)+' · depth '+level(f,i)+' · '+(x.kind?types[x.kind][2]:'Ready to build.'):'')+
    (f.swap>=0?'\n\nMoving '+plot(f.swap)+'. Choose another plot.':'')
}
function walk(c,add) {
  const f=c.f,i=f.site,x=f.map[i],select=panel(add,'Survey walk')
  if(f.row<0) {
    rowNames.forEach((name,r)=>select('row'+r,'Inspect '+name,'Depth '+(r+phase(f)%2)+' before raising.',()=>{
      f.row=r
      c.log(['A line of ripe fruit splits open in the hot mud.','The creek runs so fast here that a fallen leaf will beat a sail.','There is a pale seam on the horizon where the sky meets the shoal.'][r])
    },'',0))
    select('works','Read the survey notes','Depth, neighbours, wind and repairs.',()=>{
      c.log('Each row has four places, numbered from the red wall. Neighbours share a side. At high water (Blue flood and Black wind) every depth rises by one. You can raise any building by one. There is no limit on moves.\n\nAt Black wind shelter each working or idle site on Creek and Bar beside a mangrove or put a working horn tower anywhere in that row. Trees and towers shelter themselves. Damage stops production until mended. Use the bell at the royal steps to see the full forecast.')
    },'',0)
    if(f.swap>=0) select('cancel','Leave it where it stands','Cancel move.',()=>{f.swap=-1;c.log('The hauling crew slacken their ropes.')},'',0)
    return
  }
  if(i<0) for(let n=f.row*4;n<f.row*4+4;n++) {
    const y=f.map[n]
    select('plot'+n,plot(n)+' · '+(y.kind?types[y.kind][0]:'Water'),f.swap>=0?'Exchange the two plots.':'Inspect this plot.',()=>{
      if(f.swap>=0) {
        f.map[n]=f.map[f.swap]
        f.map[f.swap]=y
        f.swap=-1;f.row=-1
        c.log('The blocks turn. A line of people on the bridge passes sleeping infants from hand to hand while the ground moves beneath them.')
      } else {
        f.site=n
        c.log(y.kind?types[y.kind][2]:'A long pole finds hard shell just under the mud. There is room to build here.')
      }
    },f.swap===n?'Already there.':'',f.swap>=0?1:0)
  }
  select('back','View all rows','',()=>{
    f.site=f.row=-1
    c.log('You climb the watch ladder to get your bearings.')
  },'',0)
  if(!x)return
  if(!x.kind) {
    for(const [key,[name,,desc]] of Object.entries(types).slice(1)) {
      const cost=costOf(f,key)
      panel(add,['tree','pen','hut','kiln','hive'].includes(key)?'Houses and harvest':'Harbour')('make'+key,'Build '+name.toLowerCase(),stock(cost)+'. '+desc,()=>{
        pay(f,cost)
        f.map[i]=tile(key)
        f.site=f.row=-1
        c.xp('craft',2)
        c.log('The youngest carpenter sets the first pin at '+plot(i)+'. '+{
          hut:'By evening someone has strung washing between the struts.',
          pen:'The fish pass easily between the first stakes. By the last turn they are swimming in circles.',
          tree:'A wet stone holds the seedling down until it gets its toes in.',
          yard:'Three ribs for a fast boat. Four for one you expect to come home.',
          kiln:'A line of white shell dust follows the masons all the way to the bath.',
          horn:'An old woman climbs the ladder with a heavy bronze disc tied to her back.',
          shrine:'The door is hung without a latch. A guest should never have to ask.',
          pontoon:'Half a dozen fruit boats are waiting before the first plank goes down.',
          hive:'Little spots of cold yellow light begin to appear in the reed comb.',
          college:'An old pirate writes three numbers in the sand. “Depth, speed, distance. Everything else comes later.”'
        }[key])
      },needs(f,cost),2)
    }
    return
  }
  if(x.hurt) select('repair','Mend the lashings','Restore this building at no material cost.',()=>{
    x.hurt=false
    c.xp('craft')
    c.log('You work little slips of cane under each torn piece. An apprentice goes down to check your work from underneath.')
  },'',2)
  if(x.kind!=='hall') {
    select('lift',x.up?'Lower the platform':'Raise the platform',x.up?'Remove the extra struts.':'One wood. Reduce depth by one.',()=>{
      if(!x.up)f.wood--
      x.up=!x.up
      c.log('Four jacks, four men with strong backs. The new depth is '+level(f,i)+'.')
    },!x.up&&!f.wood?'Need one wood.':'')
    select('remove','Dismantle the '+types[x.kind][0].toLowerCase(),(x.family?'Expel the family. Lose two clan regard. ':'')+'Clear the plot. Salvage '+(costOf(f,x.kind).wood>1?'one wood.':'nothing.'),()=>{
      evict(c,i)
      if(costOf(f,x.kind).wood>1)f.wood++
      f.map[i]=tile()
      c.log('The last peg comes out with a sharp report. Eels slip into the holes.')
    })
  }
  select('haul','Move or exchange','Carry the foundations to another plot.',()=>{
    f.swap=i
    f.site=f.row=-1
    c.log('Two long teams take the strain. Choose the destination row.')
  },'',0)
}
const bridges=[
  ['canal','Sweetwater cut',{wood:6,pitch:3},'Two extra rice per tide. Requires a working fish fence.'],
  ['breakwater','The living breakwater',{wood:10,pitch:5},'Protect all plots in black wind. Requires two working mangroves.'],
  ['glass','Hall of coloured glass',{pitch:4,rice:4},'One renown per tide. Requires a working shrine.'],
  ['slip','Long slip',{wood:8,honor:3},'One more hold space at sea. Requires a working boat yard.']
]
export function settlement(c,add) {
  const f=c.f
  if(!f.founded)return
  if(c.at==='reefWalk')walk(c,add)
  if(c.at==='reefBridge') {
    const publicWorks=panel(add,'Public works')
    for(const [key,title,cost,hint] of bridges) if(!f[key]) {
      const count=k=>f.map.filter((x,i)=>x.kind===k&&works(f,i)).length
      const possible={canal:count('pen'),breakwater:count('tree')>=2,glass:count('shrine'),slip:count('yard')}[key]
      publicWorks(key,title,stock(cost)+'. '+hint,()=>{
        pay(f,cost)
        f[key]=true
        c.xp('craft',3)
        c.log({
          canal:'Creek water at one end, sweet spring water at the other. Little glass prawns set up house on the exact line between them.',
          breakwater:'Two trees take root in the same length of rope. As they grow apart they draw the net tight across the inlet. There will be no more lost roofs.',
          glass:'The glass came from a wreck. Blue for those still at sea, green for those ashore. A plain clear pane to look through if you have been waiting a long time.',
          slip:'The launching song is seventeen verses long. The first boat goes into the water at the end of verse two. Everyone stays to sing the rest.'
        }[key])
        if(bridges.every(([k])=>f[k]))c.mark('works','Linked the harbour with four public works')
      },!possible?'The supporting site is missing or idle.':needs(f,cost),4)
    }
    const depot=panel(add,'Landing stores')
    for(const [id,price,goods] of [['wood',2,{wood:4}],['fish',1,{rice:3}],['bread',1,{rice:c.done('cloth:ban')?4:2}],['oil',1,{pitch:2}]]) {
      if(c.has(id,price))depot('give'+id,'Land '+c.item(id).name.toLowerCase(),'Add '+stock(goods)+'.',()=>{
        gift(f,goods)
        c.log('The purser scratches a line across the head of a nail. Your landing takes '+stock(goods)+'.')
      },'',1,{[id]:price})
    }
    depot('log','Cut driftwood','Two wood in harbour stores.',()=>{
      f.wood+=2;c.xp('wild')
      c.log('The axe bites through a yellow rind and discovers a heart of perfectly dry timber.')
    },'',2)
    depot('boil','Render two wood for pitch','Spend two wood for one pitch.',()=>{
      f.wood-=2;f.pitch++
      c.log('You seal the pot with clay. The first dark trickle runs down the groove to a waiting shell.')
    },needs(f,{wood:2}))
    depot('dig','Dig the mud banks','Two rice in harbour stores.',()=>{
      f.rice+=2;c.xp('wild')
      c.log('You give the clams to an old woman keeping a pot on the bank. She agrees to feed two households tonight.')
    },'',2)
    if(phase(f)===3)depot('watch','Hire a shore patrol','Two rice. Add two defence for this tide.',()=>{
      f.rice-=2;f.drum+=2
      c.log('The men go out in pairs, tapers burning under their hats to keep the midges off.')
    },needs(f,{rice:2}))
  }
}
