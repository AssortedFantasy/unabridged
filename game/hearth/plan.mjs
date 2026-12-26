// A room is a letter. A position is its index in the current 5 x 3 string.
// Lower case names are beds, upper case names the matching workplaces.
export const who={
  h:{name:'Hall',shop:'Shed',makes:'wood',need:'warm',job:'retired mason',
    arrives:'Hall is sitting out back sharpening his own gravestone. A whetstone, you discover. He has had APPROX. cut below the date.',
    good:'Hall turns the cold side of his pillow to the fire.',bad:'Hall has his hands inside his shirt at breakfast.',
    work:'Under the plane the old wood comes up the colour of marzipan.'},
  n:{name:'Nance',shop:'Press',makes:'ink',need:'light',job:'printer, formerly on the stage',
    arrives:'“Which room did you say was mine?” Nance brings a little composing stick everywhere with her. Down in the tray she has already set the word Yes.',
    good:'Nance can read all the way through milking time.',bad:'Nance lights her candle with an expensive sigh.',
    work:'The press goes off in a series of short, delighted sneezes.'},
  t:{name:'Tob',shop:'Still',makes:'oil',need:'company',job:'a cavalry orderly, invalided home',
    arrives:'Tob comes in the side gate, turning to help a horse over the sill. There is no horse. “Give it a bit,” he says, when you notice.',
    good:'Between the snores next door, Tob practises sleeping.',bad:'Tob keeps calling corrections to a rider in the dark.',
    work:'A little drop of thyme, fat as a tick, works its way down the worm.'},
  m:{name:'Midge',shop:'Forge',makes:'iron',need:'corner',job:'tinsmith to the road gangs',
    arrives:'You put the kettle on. “Bad leak at the spout,” says Midge. “Call it ninepence, less a penny for the tea.” A dog slips in under her skirt.',
    good:'Midge props both windows open. Her dog sweeps the two horizons.',bad:'A dog in need of a view has climbed on Midge’s face.',
    work:'Midge dunks a red fret of iron in yesterday’s dishwater.'},
  c:{name:'Cherry',shop:'Glass',makes:'herb',need:'quiet',job:'nurserywoman and sometime surgeon',
    arrives:'Cherry has laid out her tools on a square of white linen. She shows you which knives are for people. “Considerably easier,” she says. “They tell you when you’re getting near it.”',
    good:'Cherry hears the little cracks as the melons take up water.',bad:'Cherry sits up to every blow of the hammer.',
    work:'Cherry thins the feverfew with a surgeon’s touch.'},
  f:{name:'Fair',shop:'Oven',makes:'bread',need:'water',job:'wrestler, now raising dough',
    arrives:'“Ignore all that about the ear.” Fair sets a bushel of rye on his shoulder. “I gave it back.”',
    good:'Fair scrubs out the last white traces from the backs of his knuckles.',bad:'Fair is putting his hands to soak in a pie dish.',
    work:'You hear a thump, a count of three and a little grunt of satisfaction.'}
}
export const keys=Object.keys(who)
export const start='HhKnNtT@WmCcfFM'
export const names={'@':'Yours',K:'Kitchen',W:'Wash'}
for(const [k,p] of Object.entries(who)){names[k]=p.name;names[k.toUpperCase()]=p.shop}
export const pos=i=>'ABCDE'[i%5]+(1+Math.floor(i/5))
export const edges=i=>+(i<5||i>=10)+ +(i%5===0||i%5===4)
export const gap=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))
export const near=(map,a,b)=>gap(map.indexOf(a),map.indexOf(b))===1
export const beside=(map,k,s)=>[...s].filter(v=>near(map,k,v))
export function chart(map,pins=''){
  return [0,5,10].map(i=>[...map.slice(i,i+5)].map((k,j)=>pos(i+j)+' '+names[k]+(pins.includes(k)?'•':'')).join('  ·  ')).join('\n')
}
export const wants={warm:'beside Kitchen, Oven or Forge',light:'any outside wall',company:'beside you or another resident',corner:'two outside walls',quiet:'clear of Shed, Press and Forge',water:'beside Wash'}
export const drapes={
  warm:['box bed','bedding'],light:['light well','shade'],company:['talking tube','hanging'],
  corner:['dog lookout','curtain'],quiet:['padded floor','rug'],water:['washstand','tablecloth']
}
export function comforts(f,k,map=f.map){
  const p=who[k],i=map.indexOf(k)
  if(f.rule==='p1'&&i>=10||f.rule==='n1'&&near(map,k,'N')&&result(f,'n',map,true).work||
    f.rule==='m1'&&k==='h'&&beside(map,k,'@ntmcf').length||f.rule==='c1'&&k==='c')return true
  switch(p.need){
    case 'warm':return beside(map,k,'KFM').length>0
    case 'light':return edges(i)>0
    case 'corner':return edges(i)===2
    case 'quiet':return !beside(map,k,'HNM').length
    case 'water':return near(map,k,'W')
    case 'company':return beside(map,k,'@'+f.inn).length>0
  }
}
export function result(f,k,map=f.map,workOnly=false){
  const own=near(map,k,k.toUpperCase())||f.rule==='h0'&&k==='h'&&f.inn.includes('t')||f.rule==='h1'&&map.indexOf(k)<5
  const fit=!workOnly&&comforts(f,k,map)
  const friends=keys.filter(v=>f.inn.includes(v)&&v!==k&&f.pairs[[k,v].sort().join('')])
  const help=friends.find(v=>f.pairs[[k,v].sort().join('')]==='trade'&&near(map,k,v.toUpperCase()))
  const visit=friends.find(v=>f.pairs[[k,v].sort().join('')]==='care'&&near(map,k,v))
  return {fit,own,help,visit,easy:fit||!!f.trim[k]||!!visit,work:own||!!help,close:near(map,k,'@')}
}
export function forecast(f,map=f.map){
  return [...f.inn].map(k=>{
    const p=who[k],r=result(f,k,map)
    return p.name+' · '+(r.fit?'rested':f.trim[k]?drapes[p.need][0]:r.visit?'help from '+names[r.visit]:'for rest, place '+wants[p.need])+
      ' · '+(r.work?p.makes+(r.own?'':' via '+who[r.help].shop):'move by '+p.shop)+(r.close?' · talk':'')
  }).join('\n')
}
export function changes(f,map){
  const results=[]
  for(const k of f.inn){
    const a=result(f,k),b=result(f,k,map)
    const delta=[]
    if(!!a.easy!==!!b.easy)delta.push(b.easy?'+rest':'−rest')
    if(!!a.work!==!!b.work)delta.push((b.work?'+':'−')+who[k].makes)
    if(a.close!==b.close)delta.push(b.close?'+talk':'−talk')
    if(delta.length)results.push(names[k]+' '+delta.join(' '))
  }
  return results.join(' · ')||'Same rest, goods and talks.'
}
// The hillside slips through the house in a reproducible twelve-day cycle.
const rows=[[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13,14]]
const cols=rows[0].map(i=>[i,i+5,i+10])
const shifts=[rows[2],cols[3],rows[0],rows[1],cols[0],cols[2],rows[0],cols[4],cols[1],rows[2],rows[1],cols[3]]
export function slip(f,map=f.map){
  const n=f.day%12, way=shifts[n],dir=[2,3,5,7,9,11].includes(n)?-1:1
  const road=way.filter(i=>!f.pins.includes(map[i]))
  const next=[...map]
  road.forEach((i,j)=>{next[road[(j+road.length+dir)%road.length]]=map[i]})
  const row=way.length===5
  return {map:next.join(''),text:(row?'row '+pos(way[0])[1]+(dir===1?' east':' west'):'column '+pos(way[0])[0]+(dir===1?' south':' north'))}
}
export function swap(map,i,j){const a=[...map];[a[i],a[j]]=[a[j],a[i]];return a.join('')}
