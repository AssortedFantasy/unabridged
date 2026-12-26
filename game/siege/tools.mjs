import {here,inner,either,step,teeth,say,noise,zero,label,name,clamp} from './site.mjs'
import {hit,shorten,dress} from './hunt.mjs'
import {selected,tab,consumeRemedy} from './turn.mjs'
import {smother} from './air.mjs'

function recover(g,n) {
  g.bleed=0;g.life=Math.min(g.max,g.life+n)
  say(g,'You tie it tight.')
}
function flare(g,i) {
  const m=g.map[i]
  m.light=7
  for(const b of teeth(g,i)) if(b.type===2) hit(g,b,1,2)
  say(g,'Light on the walls.')
}
function feed(g,i) {
  g.map[i].scent=9
  noise(g,i,3)
  say(g,'A wet slap at '+label(i)+'.')
}
function shards(g,i) {
  g.map[i].shards=1
  noise(g,i,9)
  say(g,'Glass breaks. A dog answers.')
}
const uses={
  wrap:['Cover your mouth','cloth wool fiber textile garment','Six beats of clean air.',g=>{g.mask=7;say(g,'Your breath comes back warm.')}],
  dressing:['Bind your wound','medicine cloth linen herb','Stop bleeding. Regain 3 strength.',g=>recover(g,3)],
  feed:['Toss food','food meat fish grain bait','Lure the pack. The first beast to enter stops for two beats.',feed],
  glass:['Break glass','glass ceramic gem crystal','Loud. Hurt the first beast to enter.',shards],
  flash:['Raise a light','oil wax candle torch lamp','Seven beats of light. Slinks here recoil.',flare],
  spark:['Start a fire','oil fuel charcoal','Burn this room. Spreads heat and smoke. Permanent damage possible.',g=>{
    g.map[g.at].fire=2;g.map[g.at].fuel++;say(g,'The floor catches.')
  }],
  thump:['Drop something heavy','stone ore rock metal brick wood','Stagger all the beasts here for one beat.',g=>{
    for(const b of teeth(g,g.at)) hit(g,b,1,1)
    noise(g,g.at,7);say(g,'Dust fills your eyes.')
  }],
  scent:['Smother your scent','scent spice salt dye','Hide for one beat even while bleeding. Stops a finder tracking blood.',g=>{
    g.hidden=true;g.spotted=0;g.bleed=0;g.map[g.at].noise=0;say(g,'You can taste the dust.')
  }]
}
function candidates(c,key) {
  const tags=uses[key][1].split(' ')
  return Object.keys(c.state.bag).filter(k=>c.has(k)&&!c.wears(k)&&!['coin','key'].includes(k)&&c.item(k).tags.some(t=>tags.includes(t)))
}
// The old quick actions for common cloth and herbs stay on the person page.
// Other supplies use the same item picker and rehearsal costs as self-care.
const extraAid=c=>candidates(c,'dressing').filter(k=>k!=='herb'&&k!=='cloth')
export function medicine(c,add){
  const g=c.f.game,p=selected(g)
  if(p.at===g.at&&(p.hp<p.max||p.bleed)&&extraAid(c).length){
    tab(g,add,'treatpack','Treat '+p.name+' from your pack','spend','Help',
      'Choose another dressing or medicine. Stop bleeding and restore 3 strength.',{key:'dressing',patient:p.id})
  }
}
const ranged=['feed','glass','flash']
export function kit(c,add,play) {
  const g=c.f.game
  if(g.menu==='spend') {
    const key=g.focus.key||g.focus,at=g.focus.target??g.at
    const patient=g.folk.find(p=>p.id===g.focus.patient)
    const items=patient?extraAid(c):candidates(c,key)
    const aim=ranged.includes(key)
    if(aim){
      const targets=[g.at,...here(g,g.at).filter(e=>!e.hp).map(e=>either(e,g.at))]
      for(const i of targets)if(i!==at)tab(g,add,'aim'+i,'Aim at '+name(g,i),'spend','Change target',
        (i===g.at?'Here. ':'Through the opening. ')+uses[key][2],{key,target:i})
    }
    const start=Math.max(0,Math.min(g.page*6,Math.floor((items.length-1)/6)*6))
    for(const id of items.slice(start,start+6)) play('spend'+id,'Use '+c.item(id).name,{
      group:patient?'Treat '+patient.name:aim?'Target • '+name(g,at):'Choose one item',cost:{[id]:1},
      hint:(patient?'Restore 3 strength to '+patient.name+'.':(aim?label(at)+' • ':'')+uses[key][2])+(g.drill?'':' Uses this item permanently.')
    },()=>patient?dress(g,patient,3):uses[key][3](g,at))
    if(start>0) add('prev','Previous items',zero,()=>{g.page--})
    if(start+6<items.length) add('more','More items',zero,()=>{g.page++})
    return
  }
  for(const [key,[text,,hint]] of Object.entries(uses)) {
    if(key==='spark'&&!inner(g.at)) continue
    if(key==='dressing'&&!g.bleed&&g.life===g.max) continue
    if(candidates(c,key).length) tab(g,add,key,text,'spend','Pack',hint+(ranged.includes(key)?' Here or through an open gap.':''),key)
  }
  if(g.kit && (g.bleed||g.life<g.max)) play('tonic','Use a house remedy',{group:'Stores',hint:'Regain 4 strength.'},()=>{
    consumeRemedy(g);recover(g,4)
  })
  if(g.food) play('meat','Throw a stored meal',{group:'Stores',hint:'Spend 1 estate meal here. Strong scent.'},()=>{
    g.food--;g.used.food++;feed(g,g.at)
  })
}

export function tools(c,add,play) {
  const g=c.f.game,m=g.map[g.at]
  const group='At hand'
  if(m.rag||m.aid) {
    if(g.life<g.max||g.bleed) play('treat','Bind the cut',{group,hint:'Use cloth or a dressing here. Regain 2 strength.'},()=>{
      if(m.aid)m.aid--;else m.rag--
      recover(g,2)
    })
    if(m.rag) {
      play('wet','Cover your mouth',{group,hint:'Spend cloth from this room. Six beats of protection from smoke.'},()=>{
        m.rag--;g.mask=7;say(g,'You breathe through cloth.')
      })
      if(m.fire) play('smother','Smother the flames',{group,hint:'Use cloth here to take two levels off the fire.'},()=>{
        m.rag--;smother(g,m,2);say(g,'A hole opens in the middle of the cloth.')
      })
    }
  }
  if(m.loot) play('shards','Break something on the floor',{group,hint:'Make noise and leave sharp edges for the next beast. Uses loose crockery.'},()=>{
    m.loot--;shards(g,g.at)
  })
  if(m.water&&!g.pail) play('fill','Carry a pail of water',{group,hint:'Can douse flames here or through an open doorway.'},()=>{
    m.water--;g.pail=true;say(g,'Water over the rim.')
  })
  if(m.chairs&&!m.hide) play('cover','Tip the furniture over',{group,hint:'Make cover here. Use Hold still to hide.'},()=>{
    m.chairs--;m.hide=1;noise(g,g.at,5)
    say(g,'A hollow big enough for two.')
  })
  if(m.light) play('dark','Put out the light',{group,hint:'Put out a lamp. Flames still give light.'},()=>{m.light=0;say(g,'Dark.')})
  if(m.spare) play('stick','Take up a stave',{group,hint:'Hit every beast here for 2. Spend one piece of scrap.'},()=>{
    m.spare--;noise(g,g.at,6)
    for(const b of teeth(g,g.at)) hit(g,b,2)
    say(g,'The stave splits.')
  })
  if(g.past.includes('pack')&&!g.echo) play('echo','Answer the pack',{group,hint:'Once. Every beast inside stumbles for two beats.'},()=>{
    g.echo=true;noise(g,g.at,7)
    for(const b of g.pack) if(inner(b.at)) b.stun+=2
    say(g,'For a breath they think you are one of their own.')
  })
  if(g.past.includes('stage')||g.skills.guile>=3) {
    for(const i of step(g,g.at)) play('vent'+i,'Call from '+label(i),{group:'Throw a voice',hint:'Draw gaunts to the sound. You stay silent.'},()=>{
      g.hidden=true;noise(g,i,12);say(g,'Your voice comes from '+label(i)+'.')
    })
  }
}
export const signalPower=g=>clamp(5+g.neighbours+Number(g.past.includes('ally'))*4+Number(g.past.includes('guild'))*3,3,13)
export function signal(c,add,play) {
  const g=c.f.game,m=g.map[g.at]
  if(!g.alarm) {
    const loud=m.bell||Object.keys(c.state.bag).some(k=>c.has(k)&&
      (['maskBell','packBell','huntHorn'].includes(k)||c.item(k).tags.includes('bell')))
    const n=signalPower(g)+Number(!!loud)*5
    play('sound',loud?'Ring the alarm':'Shout for the watch',{group:'Alarm',
      hint:'Bring help '+n+' beats sooner. One call. Very loud.'},()=>{
      g.alarm=true;noise(g,g.at,14);shorten(g,n)
      say(g,g.neighbours<0?'A shutter slams. Further down the street somebody runs.':'A lamp goes on across the street.')
    })
  }
  for(const i of step(g,g.at)) {
    if(g.food) play('bait'+i,'Lob food into '+label(i),{group:'Draw them away',hint:'Spend one meal from stores. Draws beasts, then stuns one for two beats.'},()=>{
      g.food--;g.used.food++;feed(g,i)
    })
  }
  play('bang','Beat the wall',{group:'Alarm',hint:'Draw the pack to you.'},()=>{
    noise(g,g.at,14);say(g,'You can hear them turning.')
  })
  if(g.map[g.at].bell && !g.flash) play('clang','Strike metal at their ears',{group:'Alarm',hint:'Once. Stun every gaunt here or in an adjoining room for two beats.'},()=>{
    g.flash=true;noise(g,g.at,11)
    for(const i of [g.at,...step(g,g.at)]) for(const b of teeth(g,i)) if(b.type===0)b.stun+=2
    say(g,'The sound stays with you.')
  })
}
