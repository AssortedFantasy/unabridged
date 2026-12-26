import {bank,bait,fish,water} from './river.mjs'
import {sky} from './creel.mjs'

// All patterns are reusable, including the worm (a strip of dyed hide).
export const rods={
  hazel:['Hazel switch','One correction. Flexible enough to light a pipe with the tip.',{},1,0,0],
  yew:['Yew bow','Short pulls bring in one extra pace. Narrower safe band.',{wood:2,rope:1},1,-1,1],
  cane:['Split cane','Two corrections. One broader safe band.',{wood:2,cloth:1,oil:1},2,1,0],
  staff:['Shepherd’s crook','Banks fish a pace sooner. Doubles as a landing net.',null,2,1,0],
  ferry:['Last Fare','Passes the pull of a hard run through to the opposite bank.',null,1,1,1],
  minute:['The Missing Minute','Put the fish back one beat, keeping progress.',null,2,0,0],
  dark:['Black Glass','Each perfectly balanced beat winds in two extra paces.',null,1,2,0],
  mother:['Mother of Rivers','The fish swims toward its birthplace whenever you give line.',null,3,2,1]
}
export const lines={
  twine:['Twine','Safe tension 1–6 before rod effects.',{},0],
  braid:['Three-ply','Two extra tension. Fish start one pace farther out.',{rope:1,cloth:1},2],
  silk:['Spider silk','One less tension. Close cast, +8% length.',{herb:2,oil:1},-1],
  wire:['Blue wire','One extra tension. Immune to teeth and snag damage.',{iron:1,salt:1},1],
  root:['Willow fibre','Two extra tension. Strain heals when you give line.',null,2]
}
export const reels={
  finger:['Hand spool','No drag. Put your thumb on the rim.',{}],
  tooth:['Jack reel','Recover one more pace on a hard wind.',{iron:1,wood:1}],
  ratchet:['Click wheel','When a fish strips line you lose one less pace.',{ore:1,wood:1}],
  drag:['Slip clutch','Once per cast automatically bleed off excess tension for two paces.',{iron:1,oil:1}],
  ear:['Shell phone','A fish that sounds or sulks hears the surf and gives up two vigour.',null]
}
export const lures={
  w:[bait.w,'A strip of chamois wound on a pin.',{}],
  d:[bait.d,'A pellet of rye baked onto a hair.',{bread:1}],
  f:[bait.f,'Stay high in the film even in white water.',{cloth:1}],
  p:[bait.p,'Pinch the bowl to make it wobble.',{ore:1}],
  l:[bait.l,'A bladder of luminous oil in an old eel skin.',{oil:1,fish:1}],
  b:[bait.b,'A hollow brass cup tuned to ring a fathom down.',{iron:1,ore:1}],
  s:[bait.s,'An empty hook blackened on the underside.',{ink:1,salt:1}]
}
const parts={rod:rods,line:lines,reel:reels,fly:lures}
export function stock(c){
  const f=c.f
  const style={shore:'bank',ford:'wading',kite:'kite',mirror:'reflection',bait:'decoy',tunnel:'under ice'}
  return [rods[f.rod][0],lines[f.line][0],reels[f.reel][0],bait[f.fly],style[f.cast]].join(' · ')
}
export const known=(f,id)=>f.made.includes(id)
export function award(c,id,text){
  if(known(c.f,id))return
  c.f.made.push(id)
  const k=Object.keys(parts).find(k=>Object.hasOwn(parts[k],id))
  c.log(text+' You fit '+parts[k][id][0]+'. '+parts[k][id][1])
  c.f[k]=id
  c.xp('craft',2)
}
export function tackle(c,add){
  const f=c.f
  if(f.tab==='box'){
    for(const [k,label] of Object.entries({fly:'Baits',rod:'Rods',line:'Lines',reel:'Reels'}))add('kit'+k,label+' · '+parts[k][f[k]][0],{hours:0,hint:parts[k][f[k]][1]},()=>{
      f.tab=k; c.log('You shake out the little pockets sewn into the lining of the box.')
    })
    add('plan','Read Ebi’s rod book',{hours:0,hint:'Find five handmade rods along the Orr.'},()=>{
      c.log([
        ['staff','Fold. Help usher four sheep over the falls.'],
        ['ferry','Hands. Follow the bride around the loop.'],
        ['minute','Eye. Match the passage of the Orr to a clock.'],
        ['dark','Tongue. Bring down the Mourning sail. Ask at the tide poles first.'],
        ['mother','Chair. Earn a ribbon in each of the four regattas.']
      ].map(([id,line])=>rods[id][0]+(known(f,id)?' ✓':'. '+line)).join('\n\n'))
    })
    for(let n=0;n<2;n++){
      const rig=f.rigs[n]
      add('record'+n,'Save outfit '+(n+1),{hours:0,group:'Outfits',hint:rig?'Replace '+rig.name:'Save current tackle and technique.'},()=>{
        f.rigs[n]={name:stock(c),rod:f.rod,line:f.line,reel:f.reel,fly:f.fly,cast:f.cast}
        c.log('You draw the arrangement in chalk on the lid.')
      })
      if(rig)add('recall'+n,'Fit outfit '+(n+1),{hours:0,group:'Outfits',hint:rig.name},()=>{
        for(const k of ['rod','line','reel','fly','cast'])if(rig[k])f[k]=rig[k]
        f.tab=''; c.log('You follow the chalk marks.')
      })
    }
  }
  if(!Object.hasOwn(parts,f.tab))return
  const k=f.tab
  const swaps={fly:{p:'metal',f:'feather',d:'grain',l:'bait',s:'dye',b:'brass'},line:{silk:'silk',braid:'fiber'},rod:{yew:'hardwood',cane:'reed'}}
  for(const [id,tag] of Object.entries(swaps[k]||{})){
    if(known(f,id))continue
    const item=c.tagged(tag).find(t=>!c.wears(t)&&!['fish','bread','iron','ore'].includes(t))
    if(!item)continue
    add('adopt'+id,'Adapt '+c.item(item).name+' to '+parts[k][id][0],{group:'Field materials',cost:{[item]:1},hint:parts[k][id][1]},()=>{
      award(c,id,'The maker’s stamp is different but the set is just the same.')
      f.tab=k==='fly'?'':'box'
    })
  }
  for(const [id,[name,hint,cost]] of Object.entries(parts[k])){
    const own=known(f,id)
    if(!own&&!cost)continue
    add('fit'+id,(own?'Fit ':'Make ')+name,{hours:own?0:1,cost:own?{}:cost,disabled:f[k]===id?'In use':'',hint},()=>{
      if(!own)award(c,id,'Ebi’s pattern leaves room to stamp your name.')
      else {f[k]=id;c.log('You fasten '+name+' in place.')}
      f.tab=k==='fly'?'':'box'
    })
  }
}
export const moves={
  s:['shakes',1,0,'A ripple reaches your knees.'],
  j:['leaps',-2,0,'White belly in the air.'],
  r:['runs',2,1,'It gets its head down and goes.'],
  t:['turns',-1,-1,'A dark shape getting bigger.'],
  d:['sounds',3,0,'A string of bubbles as it goes down.'],
  a:['charges',-3,-2,'You can see straight into its mouth.'],
  k:['snags',1,0,'It heads for cover. Steer, correct or lose one strength.'],
  o:['sulks',0,0,'It sticks to the bed. Lift to move it.'],
  e:['saws',2,0,'Teeth against line. Pay out, correct or lose one strength.'],
  x:['bolts',4,2,'A bow wave rolls out across the river.']
}
export function limits(f){
  return 6+lines[f.line][3]+rods[f.rod][4]
}
export const mid=b=>Math.ceil(b.max/2)
export const target=(f,b)=>b.range<=(f.rod==='staff'?1:0)&&b.vim===0
export function start(c,x,tag=false){
  const f=c.f, a=water(c),i=bank(c)
  const big=f.broth>c.hour||f.scent>c.hour&&f.scentAt===i
  const n=69+c.rand(32)+(f.fly===x.food[0]?5:0)+(f.line==='silk'?8:0)+(big?12:0)+
    (a.edge||a.rain?4:0)+(f.beds[i]?3:0)
  const length=tag?Math.min(Math.ceil(1.8*x.sz),f.tags[x.id].len+Math.ceil((c.hour-f.tags[x.id].at)/12)):Math.max(1,Math.round(n*x.sz/100))
  // The kite clears the current. The previous fish's depth never carries
  // over, including when the player changes outfits between casts.
  const depth=f.cast==='kite'?0:x.swim
  const fast=a.fast&&depth===1
  const max=limits(f)
  const b=f.battle={id:x.id,i,len:length,tag,beat:c.rand(x.moves.length),step:0,
    range:2+x.diff+depth+(f.line==='braid'?1:f.line==='silk'?-1:0)-(f.cast==='ford'?2:0),
    vim:x.diff*2+Number(length>x.sz)+Number(f.cast==='kite')-Number(c.rank('wild')>=5),
    max,t:Math.ceil(max/2),charges:rods[f.rod][3]+Number(f.cast==='mirror')+Number(c.rank('craft')>=6)+Number(c.trait('focus')>=2),
    drag:f.reel==='drag',fast,repeat:f.rod==='minute',cut:f.cast==='kite'}
  if(f.cast==='kite')b.len+=Math.ceil(x.sz*.1)
  if(sky(c).fog&&c.trait('sight')+c.rank('lore')>=4)b.range=Math.max(0,b.range-2)
  if(f.broth>c.hour)f.broth=0
  if(f.scentAt===i&&f.scent>c.hour)f.scent=0
  f.tab=''
  c.log((tag?'You see your copper ring before you feel the pull. ':'')+x.name+' takes! '+moves[x.moves[b.beat]][3]+' Tire it to 0 vigour and wind in the line. Keep tension from 1 to '+max+'. The previews include the fish’s move. Travel or passing another hour loses it.')
}
const play={
  wind:['Wind hard',3,-3,0],draw:['Short pull',1,-1,1],brace:['Brace',0,0,2],
  lift:['Lift across',2,-1,2],give:['Pay out',-3,1,2],low:['Steer low',-1,0,1],
  true:['Correct to centre',0,-2,2],back:['Borrow a minute',0,-1,1],soar:['Cut the kite loose',0,-3,3]
}
export function code(b,shift=0){
  if(!b.vim)return 't'
  const pat=fish[b.id].moves
  return pat[(b.beat+shift+pat.length)%pat.length]
}
// Both previews and resolution use this pure transition. A single catch
// never changes with the wall clock or reloading a mid-fight save.
export function project(f,b,id){
  const [,t,d,v]=play[id],m=code(b),[,pull,run]=moves[m]
  const free=['true','soar','back'].includes(id)
  const next={...b,beat:b.beat+1,step:b.step+1}
  const note=[]
  if(id==='true')next.charges--
  if(id==='back'){next.repeat=false;next.beat=b.beat-1}
  if(id==='soar')next.cut=false
  if(!free&&f.line!=='wire'&&(m==='k'&&id!=='low'||m==='e'&&id!=='give')){next.max--;note.push('fray')}
  if(id==='give'&&f.line==='root'&&next.max<limits(f)){next.max++;note.push('mend')}
  const stream=b.fast&&run>0?1:0
  next.t=free?mid(next):b.t+t+pull+stream
  let gap=d, drain=v
  if(!free){
    if(f.rod==='ferry'&&pull>1){next.t-=2;gap--}
    if(id==='draw')gap-=rods[f.rod][5]
    if(id==='wind'&&f.reel==='tooth')gap--
    if(id==='give'&&f.rod==='mother')gap=-2
    gap+=run+stream-(run>0&&f.reel==='ratchet'?1:0)
    if(m==='o'&&id!=='lift'){gap=Math.max(0,gap);drain=0}
    if(m==='k'&&id==='low'||m==='e'&&id==='give'||m==='j'&&id==='wind'||m==='o'&&id==='lift'){
      gap--;drain++;note.push('turned')
    }
    if(next.t>next.max&&next.drag){next.t=mid(next);next.drag=false;gap+=2;note.push('clutch slips')}
  }
  if(next.t===mid(next)){drain++;if(f.rod==='dark')gap-=2}
  if(f.reel==='ear'&&'od'.includes(m))drain+=2
  next.range=Math.max(0,b.range+gap)
  next.vim=Math.max(0,b.vim-drain)
  if(next.range===0&&next.vim>0&&gap<0){next.range=2;note.push('still lively')}
  if(next.t<1||next.t>next.max||next.range>15||next.step>=20&&!target(f,next)){
    next.lost=next.t<1?'The hook shakes free.':next.t>next.max?'The leader parts.':next.range>15?'The spool runs bare.':'It works the hook out on beat twenty.'
  }
  return {next,note}
}
export function fightScene(f){
  const b=f.battle,m=code(b)
  return fish[b.id].name+' · beat '+(b.step+1)+'/20 · tension '+b.t+' (safe 1–'+b.max+', centre '+mid(b)+') · '+b.range+'/15 paces out · '+b.vim+' vigour. Get both to zero.\n\nNow it '+moves[m][0]+'. '+moves[m][3]+(b.vim?' Unless tired, next it '+[1,2].map(n=>moves[code(b,n)][0]).join(', then ')+'. ':' Tired. Short pulls bring it straight in. ')+(b.fast?'Fast seam pushes running fish. ':'')+'Centred line drains one extra vigour.'
}
export function fight(c,add){
  const f=c.f,b=f.battle
  for(const [id,[label]] of Object.entries(play)){
    if(id==='back'&&!b.repeat||id==='true'&&!b.charges||id==='soar'&&!b.cut)continue
    const {next,note}=project(f,b,id)
    const group=id==='back'||id==='soar'?'Rod tricks':'Play the fish'
    const hint=next.lost||('Tension '+next.t+'/'+next.max+' · '+next.range+' out · '+next.vim+' vigour'+(note.length?' · '+note.join(', '):'')+(target(f,next)?' · Land!':''))
    add(id,label+(id==='true'?' ×'+b.charges:''),{hours:0,hint,group},()=>{
      if(next.lost){c.log(next.lost+' The water settles.');f.battle=null;return}
      f.battle=next
      if(target(f,next)){
        c.log('A wet weight comes into the net. '+fish[b.id].name+', '+b.len+' cm. '+fish[b.id].text)
        return
      }
      c.log((note.length?note.join(', ')+'. ':'')+moves[code(next)][3])
    })
  }
  add('cut','Shake it off',{hours:0,group:'Withdraw'},()=>{f.battle=null;c.log('You turn the rod over and let the fish go.')})
}
// Gather current weather, shelter and bait; no interaction locks.
export function method(c,add){
  const f=c.f,a=water(c)
  for(const [k,label,hint,need] of [
    ['shore','From the bank','Cast with the local conditions.',''],
    ['ford','Wade upstream','Start two paces closer. Costs 2 health unless wearing oilskin waders.',a.fast&&!f.stakes?'Lay a safety cable for fast water':''],
    ['kite','Fly a kite','Ignore lane in wind. +10% length, one life-saving cut. Fish starts stronger.',!f.kite?'Build a fishing kite':!a.wind&&sky(c).wind<3?'Wait for wind':''],
    ['mirror','Fish the reflection','Fish by night as if by day or by day as if by night. Extra correction.',!f.mirror?'Silver a bowl':''],
    ['bait','Walk a decoy','Use any fly. The decoy drinks one oil a cast.',!f.decoy?'Carve a swimming decoy':''],
    ['tunnel','Fish under the ice','Draw fish from other times of year through the cold.',!f.borer?'Buy an ice screw at the Eye':'']
  ])add('set'+k,label,{hours:0,hint,disabled:need|| (k===f.cast?'In use':'')},()=>{f.cast=k;f.tab='';c.log('You set up to fish. '+hint)})
  for(const [k,name,cost,text] of [
    ['stakes','Lay a safety cable',{rope:1},'You notch a set of pegs to carry along the river.'],
    ['kite','Build a fishing kite',{cloth:1,wood:1},'The tail is a long strip of linen with the price still on it.'],
    ['mirror','Silver a bowl',{gem:1},'At the bottom of the bowl the new day is already dawning.'],
    ['decoy','Carve a swimming decoy',{wood:2,ore:1},'It has a little bronze stomach full of wheels.']
  ])if(!f[k])add('build'+k,name,{group:'Tools',cost,hours:c.rank('craft')>2?1:2},()=>{f[k]=true;c.xp('craft',2);c.log(text)})
}
