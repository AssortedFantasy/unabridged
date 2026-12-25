// The bakehouse and loom. All decisions are made before the final yield.
// Oven bed and crown lose heat together. The loom keeps the last shed open.
import {active,begin,cancel,feeds,finish,hasTool,known,rank,trained,weatherFor,working} from './bench.mjs'

const loaves=[
  ['coreHare','Hare loaf',4,4,'A soft loaf with ears folded back to keep them from catching.'],
  ['coreRusk','Ship’s biscuit',6,3,'A twice-baked biscuit. Dry all the way to the middle, light on top.'],
  ['coreMalt','Roasted malt',2,5,'A shallow tray of malted grain. Colour the top quickly.'],
]
function oven(c) {
  const w=weatherFor(c,'bake')
  return w.frost?2:w.heat||w.wind>=4?4:3
}
function rack(q,id) {
  const a=q.heat
  switch(id) {
    case 'bed':return [a,1]
    case 'arch':return [1,a]
    case 'lip':return [1,1]
    case 'cloth':return [1,0]
    case 'face':return [0,1]
  }
}
const delta=(q,recipe)=>[q.crumb-recipe[2],q.crust-recipe[3]]
const heatLine=(q,a,b)=>'Centre '+a+' / top '+b
const trainedHand=c=>trained(c,'bake')||c.trait('fire')>0
const techniques=[
  ['bed','Set on the hot bricks','The wet cloth over the peel comes back bearing the exact outline of a brick.'],
  ['arch','Lift under the arch','The skin of the grain rises in small, quick blisters.'],
  ['lip','Finish at the mouth','You ease the batch towards you and nurse the last of the heat through it.'],
  ['cloth','Cover with a damp cloth','A hiss. When you lift the cloth the colour has hardly changed.'],
  ['face','Brown just the surface','You hold a little iron over the top and watch the colour creep under it.'],
]
function bakingResult(c,q) {
  const r=loaves[q.aim],d=delta(q,r)
  const reach=Number(hasTool(c,'bake')||rank(c,'bake')>=5)
  const right=d.every(n=>n>=0&&n<=1+reach)
  const exact=d.every(n=>n===0)
  const prime=right&&(exact||q.turns<=(q.aim===0?3:4)+reach)
  return {r,ready:d.every(n=>n>=0),right,prime}
}
export function ovenScene(c) {
  const q=active(c,'bake')
  if (!q) return 'Heat '+oven(c)+'/4. In frost the oven draws slowly. Heat or a strong wind makes a fierce fire. Bring grain or work yesterday’s bread into a dough. Two shifts, Heart 3 or a finished batch teach you to shield the crust.'
  if (q.aim<0) return 'Choose how to use the shared oven. The chamber is at heat '+q.heat+'.'
  const {r,right,prime}=bakingResult(c,q)
  const tol=1+Number(hasTool(c,'bake')||rank(c,'bake')>=5)
  return r[1]+' · heat '+q.heat+' · '+q.turns+' passes.\n'+heatLine(q,q.crumb,q.crust)+' · aim for '+r[2]+' / '+r[3]+'. '+(right?(prime?'First quality.':'Ready.'):'Allow up to '+tol+' above either target. Exact is always first quality. Each pass cools the chamber by one, down to 1.')
}
export function ovenActions(c,add) {
  const q=active(c,'bake'),group='Back oven'
  if (!q) {
    for (const k of feeds(c,add,'bread',['grain','flour'],3,['coreRusk','coreHare','coreMalt','coreCake'])) {
      add('oven:start'+k,'Prepare '+c.item(k).name.toLowerCase(),{group,cost:{[k]:1},hint:'Mix with the miller’s allowance of rye. Choose your bake next.'},()=>{
        begin(c,'bake',{heat:oven(c),crumb:0,crust:0,aim:-1,turns:0,rich:false,stoked:false},
          'You soak the grain, work in the allowance of rye and turn the whole mass over on the bench. In the next room Beck is trying to remember a name from an old order.')
      })
    }
    return
  }
  if (q.aim<0) {
    for (const [n,r] of loaves.entries()) add('oven:shape'+n,r[1],{group,hours:0,hint:r[4]+' Aim for '+r[2]+' / '+r[3]+'.'},()=>{
      q.aim=n
      c.log(r[4])
    })
    const extra=q.rich?[]:feeds(c,add,'coreHoney',['honey','sugar','fruit','berry'],2)
    if (!q.rich) for (const k of extra) if (c.has(k)) add('oven:fruit'+k,'Fold in '+c.item(k).name.toLowerCase(),{group,hours:0,cost:{[k]:1},hint:'One extra serving on a good bake.'},()=>{
      q.rich=true
      c.log('A little sweetness stays in the creases of your hand. It is a good smell to take home.')
    })
    return
  }
  const {prime,ready,right,r}=bakingResult(c,q)
  if (ready || Math.max(q.crumb,q.crust)>=8) {
    const n=1+Number(prime)+Number(q.rich)+Number(q.aim===2)+Number(known(c,'bake')==='right'&&q.aim===1)
    add('oven:out',right?'Draw '+n+' × '+r[1]:'Salvage the sound pieces',{group,hours:0,hint:right?'Pack the batch.':'Recover one ordinary bread and a handful of shavings from the woodbox.'},()=>{
      finish(c,'bake',right?{[r[0]]:n}:{bread:1,coreCurl:1},right?
        'The first crack as the batch cools is answered by a whole roomful of little noises.':'Beck shows you where to set the knife to trim the bitter edge away. There will be enough for the pudding.',prime)
    })
    if (ready||!right) return
  }
  for (const [id,label,line] of techniques) {
    if ((id==='cloth'||id==='face')&&!trainedHand(c)) continue
    const [a,b]=rack(q,id)
    add('oven:'+id,label,{group,hours:0,hint:'Next · '+heatLine(q,q.crumb+a,q.crust+b)},()=>{
      q.crumb+=a
      q.crust+=b
      q.turns++
      q.heat=Math.max(1,q.heat-1)
      c.log(line)
    })
  }
  if (q.heat<4 && !q.stoked) {
    const k=c.has('coreCurl')?'coreCurl':'wood'
    add('oven:stoke','Bring up the fire',{group,cost:{[k]:1},hours:0,hint:'Raise heat by 2, up to 4. Once per batch.'},()=>{
      q.heat=Math.min(4,q.heat+2)
      q.stoked=true
      c.log('The little door in the side of the oven glows red again.')
    })
  }
  if (q.heat>1) add('oven:cool','Open the draught',{group,hours:0,hint:'Lose one heat without baking.'},()=>{
    q.heat--
    c.log('A wave of hot air comes out at your knees.')
  })
  cancel(c,add,'bake')
}

// Bits are the four warp bundles, left to right. A pick crosses the
// current shed once. Reversing both pairs, rolling and exchanging the
// middle shafts generate every arrangement of two raised bundles.
const patterns=[
  ['coreSheet',[5,10,5,10],'Alternate warp threads. One treadle reverses every row.'],
  ['coreCanvas',[3,6,12,9],'A diagonal rib that throws the rain off a cart.'],
  ['coreNet',[9,5,10,6],'Two pairs crossing and opening again. The cast must keep its shape.'],
]
const treadles=[
  ['tip','Reverse high and low',v=>15-v],
  ['roll','Roll one shaft left',v=>((v<<1)&15)+(v>>3)],
  ['pair','Cross the middle shafts',v=>(v&9)|((v&2)<<1)|((v&4)>>1)],
  ['edge','Cross the right pair',v=>(v&12)|((v&2)>>1)|((v&1)<<1)],
]
const lift=v=>[8,4,2,1].map(mask=>(v&mask)?'↑':'·').join(' ')
const allowance=c=>6+Number(trained(c,'spin'))+Number(hasTool(c,'spin'))+Number(c.trait('focus')>=2)
export function loomScene(c) {
  const q=active(c,'spin')
  if (!q) return 'Use two lengths of thread, fibre or cloth. Each of four picks must pass under the raised threads. Two spinning shifts or Craft 3 teach the edge treadle. The first good cloth of each kind leaves a pattern for a quick repeat.'
  if (q.style<0) return 'There is still enough light for the fine work. Choose the draft for the loom.'
  const r=patterns[q.style],n=q.row
  return c.item(r[0]).name+' · pick '+(n+1)+'/4 · '+q.moves+' treadle moves.\nLift · '+lift(q.shed)+'     Aim · '+lift(r[1][n])+'\n'+
    (n<3?'Then · '+r[1].slice(n+1).map(lift).join('  /  ')+'. ':'')+
    'First quality within '+allowance(c)+' moves. Throwing the shuttle costs no move.'
}
function woven(c,q,repeat=false) {
  const r=patterns[q.style],prime=q.moves<=allowance(c)&&!repeat
  const pay={[r[0]]:prime?2:1}
  if (!repeat||known(c,'spin')==='left') pay.coreTow=1
  c.f.drafts[q.style]=true
  finish(c,'spin',pay,[
    'The open window makes the white linen swell in your hands. You and the woman on the other side of the bench fold it towards one another.',
    'You throw a dipper of water on the ribbed cloth. Round drops run off it and settle in the grooves of the bench.',
    'One of the ferry boys pulls on the opposite edge of the net. The mesh holds. The two of you pull a little harder.',
  ][q.style],prime)
}
export function loomActions(c,add) {
  const q=active(c,'spin'),group='Hand loom'
  if (!q) {
    for (const k of feeds(c,add,'cloth',['fiber','thread','yarn'],4,['coreTow','coreNet'])) {
      add('loom:warp'+k,'Warp with '+c.item(k).name.toLowerCase(),{group,cost:{[k]:2},
        hint:'Start linen, canvas or a net. Cross the treadles to form each row.'},()=>{
        begin(c,'spin',{style:-1,shed:5,moves:0,row:0,from:k},
          'You wind a measured length, passing the thread from hand to hand. Every third trip one of the children comes to slide the empty bobbin back down the wire.')
      })
    }
    return
  }
  if (q.style<0) {
    for (const [i,[k,,line]] of patterns.entries()) {
      add('loom:choose'+i,'Weave '+c.item(k).name.toLowerCase(),{group,hours:0,hint:line},()=>{
        q.style=i
        c.log(line)
      })
      if (c.f.drafts[i]) add('loom:copy'+i,'Repeat '+c.item(k).name.toLowerCase(),{group:'Saved drafts',hours:1,hint:'Weave one piece at ordinary quality.'},()=>{
        q.style=i
        woven(c,q,true)
      })
    }
    return
  }
  const want=patterns[q.style][1][q.row]
  if (q.shed===want) add('loom:throw','Throw the shuttle',{group,hours:0,hint:'Set pick '+(q.row+1)+' of 4.'},()=>{
    q.row++
    if (q.row===4) woven(c,q)
    else c.log('The shuttle runs free. You beat the thread home against the last row.')
  })
  else {
    for (const [id,name,fn] of treadles) {
      if (id==='edge'&&!trained(c,'spin')) continue
      const n=fn(q.shed)
      if (n===q.shed) continue
      add('loom:'+id,name,{group,hours:0,hint:lift(n)+(n===want?' · ready for the shuttle':'')},()=>{
        q.shed=n
        q.moves++
        c.log('The shafts lift. '+lift(n)+'.')
      })
    }
    add('loom:hand','Lift the threads by hand',{group,hours:0,hint:'Match this pick for three moves.'},()=>{
      q.shed=want
      q.moves+=3
      c.log('By running a finger along the crossing you can feel each thread that has to change places.')
    })
  }
  cancel(c,add,'spin')
}
