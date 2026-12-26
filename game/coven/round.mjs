// The order of this list is also the seat numbering on old saves.
// A round fires from after(), once at most. No cast can feed another cast.
export const crew=[
  {name:'Tilda',trade:'the driver',gift:'Seven-league boots',help:'Bank 2 free walks between open-air stations, up to 6. Free walks never ring the road bell.',
    skin:'Hare',traits:{wild:3,speed:3,sight:2,stealth:2},voice:'The ruts roll together like the lips of a purse.'},
  {name:'Yarrow',trade:'the sexton',gift:'Wake the blood',help:'Heal 7 if alive. Set aside a further 7 healing for your next nonfatal injury, up to 14.',
    skin:'Boar',traits:{blade:3,might:3,guard:2,fire:2},voice:'An old scar flushes the colour of new skin.'},
  {name:'Bess',trade:'the cream thief',gift:'The second pail',help:'Copy one ordinary good just gained, then one on your next haul. Unused copies wait, up to 4.',
    skin:'Seal',traits:{sail:4,rain:3,warmth:3,haul:3},voice:'Somewhere a cow is milked into two pails at once.'},
  {name:'Jo',trade:'the smith',gift:'A third hand',help:'Borrow the traits of a piece of unworn gear for 8 timed turns, up to +3 each. Choose it here. No added health.',
    skin:'Beaver',traits:{craft:3,focus:3,dig:3,haul:2},voice:'A weight settles in the empty space above your left shoulder.'},
  {name:'Gant',trade:'the chorus boy',gift:'Second voice',help:'Double the first skill gain this turn and next time, up to 3 extra each. Unused lessons wait, up to 4.',
    skin:'Fox',traits:{heart:3,guile:2,speech:3,luck:2},voice:'Gant sings your part an octave below you.'},
  {name:'Kiel',trade:'the ferryman',gift:'Home by water',help:'Catch 2 tides, up to 6. Spend them at outdoor stations to fly to roosts, send for supplies or call the pool.',
    skin:'Heron',traits:{lore:3,spirit:3,sight:2,focus:2},voice:'Water slaps against the soles of your shoes.'},
  {name:'Mally',trade:'physician to countries',gift:'Little river',help:'Give one garden reagent and follow its pipe in Blue Pottle’s map room. Change the starting sign here.',
    skin:'Dragonfly',traits:{assay:3,focus:2,sight:3,luck:1},voice:'A thimbleful of floodwater vanishes into your pocket.'}
]
const garden=['brewKnot','brewMolar','brewFly','brewDown','brewLens','brewShuck']
export const stations='woods fen pass mine ruin quay coast free vine high sun fell under court sky still clock rim jade steppe frost red glass spire ink bone orchard veil brass'.split(' ')
export const stock='iron ink oil cloth rope ore fish bread salt herb wood'.split(' ')
const signs={
  road:'walk a timed road',sleep:'rest',skill:'earn skill experience',gain:'gain ordinary goods',spend:'pay coin',
  cut:'suffer an injury',job:'spend 2+ hours without resting',use:'use ordinary goods',night:'act at night',day:'act by day',
  deed:'make a recorded deed',any:'spend any 3 timed turns',print:'repeat the marked action'
}
const printed=f=>f.rubbing?.label||'no action marked'
const sign=(f,k)=>k==='print'?'repeat “'+printed(f)+'”':signs[k]
const current=f=>f.chairs[f.pointer]
const timed=a=>a.hours>0
const outdoor=(at,a)=>stations.includes(at)&&a.id.startsWith('go:')&&stations.includes(a.id.slice(3))
const isGear=(c,k)=>c.has(k)&&!c.wears(k)&&c.item(k).slot&&Object.keys(imprint(c,k)).length
function imprint(c,k){
  return Object.fromEntries(Object.entries(c.item(k).traits||{}).filter(([t,n])=>t!=='vigor'&&n>0).map(([t,n])=>[t,Math.min(n,3)]))
}
const traits=t=>Object.entries(t).map(([k,n])=>'+'+n+' '+k).join(', ')
const isOpen=f=>f.chairs.some(x=>!x.off)
const mode=chair=>crew[chair.who]
const gift=chair=>chair.skin?mode(chair).skin:mode(chair).gift
const stronger=(f,x)=>f.bound===x.who||f.legacy[x.who]===Number(x.skin)
const effect=(f,x)=>{
  const strong=stronger(f,x)
  if(x.skin)return traits(mode(x).traits)+' for '+(strong?9:6)+' timed turns. Replaces any other animal.'
  const help=mode(x).help
  if(!strong)return help
  return [
    help.replace('Bank 2','Bank 3'),help.replace('further 7','further 10'),
    'Make three copies of ordinary goods, one per timed haul including this one. Store up to 4.',
    help.replace('8 timed','12 timed'),'Up to three lessons, one per skill gain including this one. Double the first skill gain, up to 3 extra each. Store up to 4.',
    help.replace('Catch 2','Catch 3'),help.replace('one garden reagent','two garden reagents')
  ][x.who]
}
const describe=(f,i)=>{
  const x=f.chairs[i]
  return (x.off?'Sleeping · ':f.pointer===i?'Next · ':'')+mode(x).name+' · '+sign(f,x.when)+' → '+gift(x)
}
export function roundNote(c){
  const f=c.f
  if(!isOpen(f))return 'All chairs asleep.'
  const x=current(f)
  return (c.wears('covenPin')?'':'Equip the Goose pin. ')+mode(x).name+' waits for you to '+sign(f,x.when)+(x.when==='any'?' ('+f.beats+'/3)':'')+' → '+gift(x)+'.'
}
export function stores(c){
  const f=c.f
  return [
    f.leaps&&f.leaps+' free walks',f.blood&&f.blood+' healing',f.milk&&f.milk+' copies',f.lessons&&f.lessons+' lessons',f.tides&&f.tides+' tides',
    f.skin&&crew[f.skin.who].skin+' ('+f.skin.left+')', f.hand&&c.item(f.hand.item).name+' ('+f.hand.left+(isGear(c,f.hand.item)?'':', unavailable')+')'
  ].filter(Boolean).join(' · ')
}
export function bonuses(c){
  const f=c.f
  if(!f.circle||!c.wears('covenPin'))return
  const t=f.skin?{...crew[f.skin.who].traits}:{}
  if(f.hand&&isGear(c,f.hand.item)) for(const [k,n] of Object.entries(imprint(c,f.hand.item)))t[k]=(t[k]||0)+n
  return t
}
export function modify(c){
  if(c.f.leaps&&c.wears('covenPin')&&stations.includes(c.at))return a=>{
    if(outdoor(c.at,a)&&a.hours===1){
      a.hours=0;a.hint=(a.hint?a.hint+' ':'')+'Tilda spends one free walk.'
      a.covenLeap=true
    }
  }
}
function advance(f){
  f.beats=0
  for(let i=0;i<f.chairs.length;i++){
    f.pointer=(f.pointer+1)%f.chairs.length
    if(!current(f).off)return
  }
}
function fire(c,x){
  const f=c.f
  const n=stronger(f,x)?3:2
  if(x.skin)f.skin={who:x.who,left:n*3}
  else switch(x.who){
    case 0:f.leaps=Math.min(6,f.leaps+n);break
    case 1:if(c.hp)c.heal(7);f.blood=Math.min(14,f.blood+(n===3?10:7));break
    case 2:f.milk=Math.min(4,f.milk+n);break
    case 3:f.hand={item:f.model,left:n*4};break
    case 4:f.lessons=Math.min(4,f.lessons+n);break
    case 5:f.tides=Math.min(6,f.tides+n);break
    case 6:{
      const kit=c.state.flags.brew?.country?.kit
      if(kit&&c.items[garden[f.source]]){
        const key=garden[f.source];c.give(key,n-1);f.source=kit[f.source]
        c.log('Mally puts aside '+(n-1)+' '+c.item(key).name+'. Next · '+c.item(garden[f.source]).name+'.')
      }
      break
    }
  }
  const first=!f.casts
  f.casts=Math.min(999,f.casts+1)
  advance(f)
  c.log(mode(x).name+' · '+gift(x)+'. '+mode(x).voice+(first?' Your shadow pulls a goose feather out of its mouth. On the quill, directions to a street under Gander Pool.':''))
}
export function after(c,a,s){
  const f=c.f
  if(!f.circle||a.module==='coven'||!c.wears('covenPin')||a.id.startsWith('wear:')||a.id.startsWith('remove:'))return
  if(a.covenLeap)f.leaps--
  if(timed(a))for(const k of ['hand','skin'])if(f[k]&&!--f[k].left){
    c.log((k==='hand'?'The third hand':crew[f[k].who].skin+' skin')+' slips away.');f[k]=null
  }
  if(f.listen&&timed(a)&&!a.id.startsWith('go:')&&!['rest','wait'].includes(a.id)){
    f.rubbing={id:a.id,label:a.label.slice(0,80)};f.listen=false
    c.log('The goose learns “'+f.rubbing.label+'”. Use its mark as a signal at Gander Pool.')
  }
  const gained=stock.find(k=>c.count(k)>(s.bag[k]||0))
  const skill=Object.keys(s.xp).find(k=>c.state.xp[k]>s.xp[k])
  const hit=c.hp<s.hp
  if(hit&&f.blood&&c.hp){
    const n=Math.min(s.hp-c.hp,f.blood);c.heal(n);f.blood-=n
    c.log('Yarrow puts back '+n+' health.')
  }
  if(isOpen(f)){
    const x=current(f),k=x.when
    const match= k==='road'?timed(a)&&a.id.startsWith('go:'):
      k==='skill'?skill:k==='gain'?gained:k==='cut'?hit:k==='sleep'?a.id==='rest':
      k==='spend'?a.cost.coin>0:k==='use'?stock.some(i=>a.cost[i]>0):
      k==='job'?a.hours>=2&&a.id!=='rest':k==='deed'?c.fame>Object.keys(s.marks).length:
      k==='print'?a.id===f.rubbing?.id:k==='any'?timed(a)&&++f.beats>=3:
      timed(a)&&((s.hour%24>=6&&s.hour%24<18)===(k==='day'))
    if(match)fire(c,x)
  }
  if(gained&&f.milk&&a.hours>0){
    c.give(gained);f.milk--;c.log('Bess tips out an extra '+c.item(gained).name.toLowerCase()+'.')
  }
  if(skill&&f.lessons){
    const n=Math.min(3,c.state.xp[skill]-s.xp[skill]);c.xp(skill,n);f.lessons--
    c.log('Gant · '+n+' extra '+skill+' experience.')
  }
}
export function chairs(f){
  return f.chairs.map((x,i)=>describe(f,i)).join('\n')
}
// Score pages are values. A singer or traced tool on one page must not
// become a reference into the working round before a save/reload.
function copyRound(f){
  return {
    chairs:f.chairs.map(x=>({...x})),pointer:f.pointer,source:f.source,
    model:f.model,rubbing:f.rubbing?{...f.rubbing}:null
  }
}
function restore(c,sheet){
  const f=c.f,part=copyRound(sheet)
  if(f.chairs.length>part.chairs.length){
    const who=f.members.find(k=>!part.chairs.some(x=>x.who===k))
    part.chairs.push({who,skin:true,when:'road',off:true})
  }
  Object.assign(f,part)
  f.beats=0;f.listen=false
  c.log(sheet.title+' · '+roundNote(c))
}
export function scores(c,add,local=false){
  const f=c.f
  const group=local?'Rolls of music':'Pocket rounds'
  f.scores.forEach((sheet,i)=>{
    if(sheet)add('sing'+i,'Sing '+sheet.title,{group,hours:0,hint:chairs(sheet)+'. Restore these singers, their signals, Jo’s model and Mally’s source.'},()=>restore(c,sheet))
    if(local)add('write'+i,sheet?'Write over '+sheet.title:'Write roll '+(i+1),{
      group,hours:0,input:{label:'Name this round',initial:sheet?.title||'Round '+(i+1),limit:30},
      hint:'Keep the current chairs, next singer, marked action and models. Sing again from an open pin.'
    },title=>{
      f.scores[i]={...copyRound(f),title:title||'Round '+(i+1)}
      c.log('You tuck the paper under the goose’s wing. You can sing this round at any outdoor station.')
    })
  })
}
export function firstChairs(found){
  return (found?[3,4,5]:[0,1,2]).map((who,i)=>({who,skin:who===3,when:['road','skill','sleep'][i],off:false}))
}
export function editRound(c,add){
  const f=c.f, i=f.edit, x=f.chairs[i]
  const menu=(id,label,act,hint,group='Write a round',disabled='')=>add(id,label,{hours:0,hint,group,disabled},act)
  if(f.menu==='pattern'){
    for(const [k,v] of Object.entries(signs))menu('when'+k,sign(f,k),()=>{
      x.when=k;f.menu='chair';f.beats=0;c.log(describe(f,i))
    },k==='gain'?'Gain by any means. Copies only pay on timed actions.':k==='night'||k==='day'?'Start a timed action. Day runs from 06 to 18.':k==='use'?'Listed costs only.':'',
    ['road','sleep','skill','gain','spend','cut','job'].includes(k)?'Signals':'More signals',k==='print'&&!f.rubbing?'Mark a task first.':'')
    menu('back','Keep the old signal',()=>{f.menu='chair';c.log('Nothing erased.')})
    return
  }
  if(f.menu==='gear'){
    const goods=Object.keys(c.state.bag).filter(k=>isGear(c,k))
    const p=f.page*6
    for(const k of goods.slice(p,p+6))menu('model'+k,'Trace '+c.item(k).name,()=>{
      f.model=k;x.skin=false;f.menu='chair';c.log('Jo rubs soot into the outline. '+traits(imprint(c,k))+'.')
    },traits(imprint(c,k)))
    if(goods.length>6)menu('more','Other gear',()=>{f.page=p+6>=goods.length?0:f.page+1;c.log('Jo turns the paper over.')})
    menu('back','Leave the tracing table',()=>{f.menu='chair';c.log('Jo shuts the case.')})
    return
  }
  if(f.menu==='chair'){
    menu('signal','Change signal · '+sign(f,x.when),()=>{f.menu='pattern';c.log('Pick a signal. Only the next chair is listening.')})
    menu('flip',x.skin?'Cast '+mode(x).gift:'Wear '+mode(x).skin,()=>{
      if(x.skin&&x.who===3){f.menu='gear';f.page=0;c.log('Choose unworn gear. Keep it in your bag to receive its traits.')}
      else{x.skin=!x.skin;c.log(describe(f,i))}
    },effect(f,{...x,skin:!x.skin}))
    if(x.who===3&&!x.skin)menu('trace','Change model · '+c.item(f.model).name,()=>{f.menu='gear';f.page=0;c.log('Jo spreads a sheet of paper under your bag.')})
    if(x.who===6&&!x.skin&&c.items.brewDown)menu('source','Change source · '+c.item(garden[f.source]).name,()=>{
      f.source=(f.source+1)%6;c.log('The river now begins with '+c.item(garden[f.source]).name+'.')
    },'Cycle through the six garden reagents.')
    menu('off',x.off?'Wake this chair':'Skip this chair',()=>{
      x.off=!x.off;if(current(f).off)advance(f);c.log(describe(f,i))
    },'Sleeping chairs take no turns.')
    if(!x.off&&f.pointer!==i)menu('first','Start here next',()=>{f.pointer=i;f.beats=0;c.log(roundNote(c))})
    if(f.fate==='join'&&f.bound!==x.who)menu('harmony','Sing harmony with '+mode(x).name,()=>{
      f.bound=x.who;c.log('Together you can strengthen either of '+mode(x).name+'’s spells.')
    },'Strengthen this witch’s gifts and animal in place of '+crew[f.bound].name+'’s.')
    for(const id of f.members)if(!f.chairs.some(y=>y.who===id))menu('elect'+id,'Seat '+crew[id].name+' here',()=>{
      x.who=id;x.skin=id===3&&!f.model;c.log(describe(f,i))
    },effect(f,{who:id,skin:id===3&&!f.model}),'Exchange seats')
    menu('back','Return to all chairs',()=>{f.menu='round';c.log('You put the chalk down.')})
    return
  }
  if(f.bird)scores(c,add,true)
  f.chairs.forEach((y,j)=>menu('edit'+j,describe(f,j),()=>{f.edit=j;f.menu='chair';c.log(mode(y).name+' offers the chalk.')},effect(f,y)))
  menu('listen',f.listen?'Stop listening':'Mark my next task',()=>{
    f.listen=!f.listen;c.log(f.listen?'Wear the pin. The next timed task except travel, wait, rest or witchcraft becomes your mark.':'The goose tucks its head under its wing.')
  },'Record an exact action to use as a signal. Replaces any earlier mark.')
  menu('finish','Finish writing',()=>{f.menu='';c.log(roundNote(c))})
}
