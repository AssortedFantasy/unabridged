import {wield,detail,choose,techniques,feature,earnsCredit} from './schools.mjs'
import {schools,common,spells,supplies} from './arms.mjs'
import {beasts,anatomy,armour,wounds,speaking} from './beasts.mjs'
import {terrain,night,weatherAt} from './roads.mjs'
import {fighter,can,resolve,cost,phase} from './beat.mjs'
import {distance,plan,tell,clamp} from './mind.mjs'
import {calls,utter,remembered,memory} from './origins.mjs'
import {result,support,vowHint,vowName} from './saga.mjs'
import {forecast,options,patientScene,outcome as patientOutcome} from './stretcher.mjs'

const titles={dry:'road',thorn:'briars',wall:'cover',mud:'mud',pool:'water',fire:'fire',ward:'rune',frost:'ice'}
function map(b){
  return b.ground.map((t,i)=>i===b.you?'YOU ('+titles[t]+')':i===b.them?'FOE ('+titles[t]+')':titles[t]).join(' — ')
}
const effects=x=>Object.entries(x).map(([k,n])=>k+' '+n).join(', ')
export function make(c,o){
  const f=c.f,e=beasts[o.id],w=weatherAt(c),p=fighter(c)
  const iron=o.mod==='iron'?1:0,seed=(c.day+c.state.seed+f.wins)%127
  const echo=o.id==='revenant'&&f.grave?.at===c.at?f.grave.school:''
  const hp=e.hp+iron*4+(o.mod==='savage'?6:0)+(echo?Math.min(12,2*(f.grave.failures||0)):0)
  const gear=feature(c,'mount')
  const start=Math.min(p.lungs,4+Math.min(2,p.speed)+(remembered(f,'siege')?3:0))
  const b={...o,at:c.at,weather:w,night:night(c),seed,ground:terrain(w,e.id,seed),round:0,
    you:1,them:5,hp,max:hp,bonus:iron,nerve:Math.max(4,Math.floor(hp*.75)+2-(remembered(f,'cell')?3:0)),wind:6,
    parts:anatomy(e),shred:remembered(f,'mill')?1:0,target:-1,foe:{},self:{},grounded:false,
    energy:start,arrows:p.arrows,spark:Math.min(p.soul,2+p.mind+(remembered(f,'chart')?2:0)),fury:0,
    ambush:f.aid==='cinder'||c.trait('stealth')>=2&&night(c),aim:f.aid==='cinder'||remembered(f,'siege')||gear,
    startKind:p.k,used:'',weapon:p.weapon.id,tab:'',cast:0,armed:p.k!=='hand'||!!p.weapon.id,scores:{},feats:{},
    calling:c.job||'',called:false,aid:f.aid,intent:'',free:remembered(f,'field'),echo:echo||''}
  if(b.aid==='salt'){b.foe.pin=3;b.ground[b.them]='pool'}
  if(b.aid==='lamp'){b.foe.burn=3;b.spark=p.soul}
  if(remembered(f,'court')) b.foe.mute=1
  if(f.cart.ride&&!o.rescue)b.house=f.cart.base
  b.intent=plan(b)
  return b
}
export function inspection(c,o){
  const b=make(c,o),e=beasts[b.id],h=memory(c.f,b)
  const k=b.startKind
  const lesson=c.f.practised[k]<12&&!earnsCredit(c.f,k,b)?' No more '+schools[k].name+' credit for this foe. Try new prey or 18+ life.':''
  return e.name+' · '+b.hp+' life, armour '+armour(b)+', force '+e.force+'. Spoil · '+c.item(e.reward).name+'.\n'+e.text+'\n\n'+map(b)+'\nOpening intent · '+tell(b)+'.\n'+detail(wield(c))+'. '+(h?h.extra:'Defeat costs coins and creates a chance to avenge yourself. Withdraw at any time.')+lesson+(c.f.aid?' '+support[c.f.aid]:'')
}
export function enter(c,o,ambush=false){
  const f=c.f,b=make(c,o)
  if(ambush){
    b.you=4
    b.ambush=true
    b.intent=plan(b)
  }
  f.bout=b
  f.screen=''
  f.trail=null
  f.aid=''
  c.move('steelField')
  c.log(beasts[b.id].text+' '+(b.calling&&calls[b.calling]?'Calling · '+calls[b.calling].name+' once this fight.':''))
}
export function scene(c){
  const f=c.f,b=f.bout
  if(!b) return 'No sign of the fight.'
  const p=fighter(c),foe=beasts[b.id]
  if(b.result==='win'){
    if(b.id==='road') return 'The teeth are coming together. Between them hangs a cord thicker than a man’s thigh. Far down its length you can see the white faces of the swallowed. The road knows it is beaten. It waits for you to name its master.'
    return foe.name+' · '+(b.nerve<=0&&b.hp?'surrendered':'down')+'. '+(memory(f,b)?.extra||'Choose what becomes of the defeated.')+' '+vowName(f,b)+patientScene(b)
  }
  const part=b.parts[b.target]
  let line=foe.name+' · life '+b.hp+'/'+b.max+' · nerve '+b.nerve+' · armour '+armour(b)+' · '+(part?part.name+' '+part.hp:'body')+
    (effects(b.foe)?' · '+effects(b.foe):'')+'\nYou · '+c.hp+' HP · breath '+b.energy+'/'+p.lungs+' · spark '+b.spark+'/'+p.soul+' · '+b.arrows+' arrows · '+p.weapon.name+
    (b.aim?' · aimed':'')+(b.ambush?' · behind':'')+(b.riposte?' · counter ready':'')+(b.venom?' · coated '+b.venom:'')+(effects(b.self)?' · '+effects(b.self):'')
  line+='\n\n'+map(b)+'\nRange '+distance(b)+' · '+b.weather.kind+(b.night?' at night':'')+' · beat '+(b.round+1)+'/28. '+tell(b)+'.'
  if(phase(b)) line+='\n'+phase(b)
  if(f.oath) line+='\n'+vowName(f,b)
  if(b.watched) line+='\nThey know your '+b.watched+' timing. Change moves for one beat or their next close attack will bypass it.'
  if(b.echo) line+='\nYour double knows '+schools[b.echo].name+'. It absorbs five from that school until you break its face.'
  if(b.tab==='anatomy') line+='\n\nCalled shots lose 2 force, reduced by focus and aim. A disabled part changes the fight immediately. Shattering it costs three nerve.'
  else if(b.tab==='help') line+='\n\nYou act first. Hints show the projected result. Foil a blow by leaving its reach or breaking the right part. Every beat restores one breath. Reducing nerve to zero takes a prisoner.\n\nCover weakens shots. Water conducts lightning. Mud slows movement. Briars cut, runes feed spark. Driving a foe against a boundary deals three extra harm. Resting leaves the fight.'
  else if(b.tab==='gear') line+='\n\n'+detail(p.weapon)+'. Wear another weapon in Character to make it available. Spells ready · '+(f.book.map(k=>spells[k].name).join(', ')||'none')+'.'
  else if(b.tab==='bag') line+='\n\nMedicines, rope, salt, oil, stones and venoms from other trades can help here. You spend the ingredient shown.'
  return line+patientScene(b)
}
function tab(b,c,key){
  b.tab=key
  c.log(({anatomy:'You watch where the weight falls.',gear:'You feel for your other weapons.',bag:'You put a hand to the pouch on your belt.',help:'You remember the first lesson. Keep a road open behind you.'})[key]||'You turn back to face the enemy.')
}
function leave(c,b,draw=false){
  const f=c.f
  f.bout=null
  f.screen=''
  c.move(b.at)
  if(f.oath&&b.max>=18){
    f.oath=''
    f.honour-=2
    f.infamy++
    c.log('You cut the cord of your broken vow.')
  }
  c.log(draw?'The fight has gone on too long. Even blood enemies need to sleep. You part without a word.':'You pick your moment and break away. The enemy still owns the road.')
}
export function abandon(c){
  if(c.f.bout&&c.at==='steelField'&&!c.f.bout.result) leave(c,c.f.bout)
}
export function fell(c,at){
  const f=c.f,b=f.bout
  if(!b||at!=='steelField') return
  f.dead++
  const repeat=b.id==='revenant'
  f.grave={at:b.at,coins:(b.lost||0)+(repeat?f.grave?.coins||0:0),
    school:b.used||b.startKind,failures:repeat?(f.grave?.failures||0)+1:0}
  if(f.oath&&b.max>=18){f.oath='';f.honour-=2;f.infamy++}
  f.bout=null
  f.screen=''
  c.mark('fallen','Left a grave on the road')
  c.log('Your last sight is '+beasts[b.id].name+' standing over you. When the world lets you back in, somebody else is wearing your old face at '+c.place(b.at).name+'.')
}
function spoils(c,add,b){
  const e=beasts[b.id],f=c.f
  if(b.id==='road'){
    for(const [k,label,hint,disabled] of [
      ['raise','Pull the captives out','Free every lost soul. The road dies.',f.story.freed<2&&f.honour<6&&c.rank('heart')<5?'Spare two captors on this trail, earn honour 6 or reach heart 5.':''],
      ['ride','Take the road for a mount','Keep the beast and its prisoners. Ride from the post to distant places.',f.infamy<4&&c.rank('wild')<5?'Infamy 4 or wild 5.':''],
      ['sever','Strike the cord','Kill the beast where it stands. Take the Breed-ender axe.',''],
    ]) add('end'+k,label,{group:'Your last stroke',hours:1,hint:'Permanent. '+hint+vowHint(f,b,k),disabled},()=>result(c,b,k))
    return
  }
  const living=b.nerve<=0&&b.hp>0,prize=c.item(e.reward).name
  add('spare','Let them live',{group:'Victory',hint:(b.max>=18||!f.victories[b.id]?'Two honour.':'No honour for repeating this easy fight.')+(living?' Keep '+prize+'.':' Leave the spoil.')+(e.clan?' Gain two standing with their faction.':'')+vowHint(f,b,'spare')},()=>result(c,b,'spare'))
  add('kill','Finish the fight',{group:'Victory',hint:'Take '+prize+' and '+Math.floor(b.max/5)+' coin.'+(living||e.clan?' One honour lost. Two infamy gained.':'')+vowHint(f,b,'kill')},()=>result(c,b,'kill'))
  if(speaking.includes(e.form)) add('bind','Take a prisoner',{cost:c.rank('blade')>=4||c.trait('might')>=2?{}:{rope:1},group:'Victory',hint:'Take '+prize+', one honour and five coin.'+(e.clan?' Lose one standing.':'')+' Rope waived at blade 4 or might 2.'+vowHint(f,b,'take')},()=>result(c,b,'take'))
}
function play(c,b,r,mode,m,key){
  const f=c.f
  if(mode==='spell') r.cast++
  if(mode==='call'){r.called=true;c.log(utter[b.calling])}
  if(key==='herbFree') r.free=false
  if(wield(c).id) r.armed=true
  f.bout=r
  if(r.heal) c.heal(r.heal)
  if(r.harm) c.hurt(r.harm)
  const text=m.name+' against '+tell(b).split(',')[0]+'. Enemy '+b.hp+' → '+r.hp+'. You '+c.hp+' HP. '+r.notes.join(' ')
  c.log(text)
  if(r.result==='draw') leave(c,r,true)
  else if(r.result==='win') c.log(beasts[b.id].name+' falls. You have the field.')
}
function option(c,add,b,p,key,m,mode,group,fee={}){
  const disabled=can(b,p,m,mode,key)
  const r=disabled?null:resolve(b,p,key,m,mode)
  if(r&&(b.rescue||b.house))forecast(b,r,key)
  const ability=m.cost?' −'+m.cost:''
  const need=cost(p,m,mode)
  const outcome=r?' Enemy '+r.hp+' life, '+r.nerve+' nerve. You '+r.left+' HP, range '+distance(r)+'.'+(r.result==='down'?' Fatal.':r.result==='win'?' Victory.':r.result==='draw'?' Draw.':''):''
  const reach=(m.power?' Range '+m.min+(m.min===m.max?'':'–'+m.max)+'.':'')+
    (r?.notes.some(n=>n.startsWith('They read'))?' Repeated blow. Half base force.':'')+
    (r?.feint?' Read by foe. No guard or counter from this move.':'')
  add('act'+key,m.name+ability+(need?' · '+need+' spark':''),{hours:0,group,hint:m.text+reach+outcome+(r?patientOutcome(r):''),cost:fee,disabled},()=>play(c,b,r,mode,m,key))
}
function bag(c,add,b,p){
  if(b.free) option(c,add,b,p,'herbFree',{...supplies.remedy[0],name:'Field dressing'},'bag','Harvest')
  for(const [k,[m,base,tag]] of Object.entries(supplies)){
    const id=c.has(base)?base:c.tagged(tag).filter(a=>!c.item(a).slot&&!c.wears(a)).sort((a,d)=>(c.item(a).value||5)-(c.item(d).value||5))[0]
    if(!id) continue
    option(c,add,b,p,'bag'+k,m,'bag','Supplies',{[id]:1})
  }
}
export function actions(c,add){
  const b=c.f.bout
  if(!b){add('return','Return to the Road Ward',{},()=>{c.move('steelPost');c.log('You retrace your footsteps.')});return}
  if(b.result==='win'){spoils(c,add,b);return}
  const p=fighter(c)
  if(!b.tab){
    for(const i of techniques(c.f,p.k)) option(c,add,b,p,p.k+i,schools[p.k].moves[i],'weapon',schools[p.k].name)
    for(const [k,m] of Object.entries(common)) option(c,add,b,p,k,m,'common','Footwork')
    if(b.rescue||b.house)options(c,add,b,p,option,leave)
    if(!b.called&&calls[b.calling]) option(c,add,b,p,'vocation',calls[b.calling],'call','Calling · once')
    for(const [k,label] of [['anatomy','Target a part'],['gear','Spells and weapons'],['bag','Use supplies'],['help','Read the ground']]) add(k,label,{group:'Options',hours:0},()=>tab(b,c,k))
  }else{
    add('back','Back to the fight',{group:'Choices',hours:0},()=>tab(b,c,''))
    if(b.tab==='anatomy') for(const i of [-1,0,1,2]){
      const part=b.parts[i]
      add('target'+(i+1),part?part.name+' · '+part.hp+'/'+part.max:'Body',{group:'Target',hours:0,
        hint:part?wounds[part.type]+' Armour '+armour({...b,target:i})+'.':'No accuracy penalty.',disabled:i===b.target?'Current target.':part&&!part.hp?'Already disabled.':''},()=>{
        b.target=i;b.tab=''
        c.log('You watch the '+(part?part.name.toLowerCase():'body')+'.')
      })
    }
    if(b.tab==='gear'){
      choose(c,add,true)
      for(const k of c.f.book) option(c,add,b,p,k,spells[k],'spell','Prepared spells')
    }
    if(b.tab==='bag') bag(c,add,b,p)
  }
  add('flee','Withdraw',{hours:1,group:'Leave',hint:c.f.oath&&b.max>=18?'Lose your vow and two honour.':'Exit without spoils.'},()=>leave(c,b))
}
