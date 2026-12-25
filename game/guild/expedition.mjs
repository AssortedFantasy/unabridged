import {hall,field,bonus,skills,study,list,bond,bedrest,built,near,link,pause} from './common.mjs'
import {deep} from './deep.mjs'
import {locks} from './locks.mjs'
import {grade,manuals} from './kit.mjs'
import {weather} from '../weather/climate.mjs'
import {lands} from './countries.mjs'
const you='You'
const moves=['Strike','Feint','Brace','Sing']
const intent=['charges','hunts a flank','draws up a shield','starts a chant']
const trained=(c,k,i)=>k===you?Math.min(6,1+Math.floor(c.rank(study[i])/2)):bonus(c,k,i)
export const sitesFor=c=>c.f.keys.filter(k=>!c.f.ruins.includes(k)).concat(c.f.ruins.length>=3&&!c.f.end?['old']:[])
const owns=(c,id)=>c.f.ruins.includes(id)
const members=r=>[you,...r.ids]
function exit(c,injury=0){
  const f=c.f,r=f.run
  if(injury){
    for(const id of r.ids)bedrest(c,id,injury)
    f.walk=[];f.aid='';f.partner=''
  }
  f.run=null
  if(c.at===field){
    c.move(hall)
    if(owns(c,'mill'))c.heal(c.maxHp)
  }
  pause(c,'maps')
}
export function defeat(c){
  if(c.f.run){
    exit(c,12)
    c.log('Avice and the stretcher party fish the last adventurer from the rubble. Your companions will need up to twelve hours at home. The way is still open.')
  }
}
export function maps(c,add){
  const f=c.f
  for(const id of sitesFor(c)){
    const d=deep[id]
    add('enter'+id,'Descend into '+d.name,{group:'Unfinished expeditions',hours:2,
      hint:d.enemy+' · strength '+d.hp+', accord '+d.song+'. '+d.twist+' Bring travelling companions or risk it alone.'},()=>{
      const ids=[...f.walk]
      const rally=1+Number(owns(c,'bow'))+ids.filter(k=>f.people[k].office).length
      f.run={id,ids,who:you,phase:'entry',board:locks[id].start(),steps:0,
        turn:0,hp:d.hp,song:owns(c,'lace')?2:0,guard:owns(c,'bell')?2:0,open:0,rally,last:'',save:built(c,'chapel')}
      c.move(field);c.log(d.entry)
    })
  }
  for(const id of f.ruins)add('album'+id,deep[id].name,{hours:0,group:'Saved from the fire',hint:deep[id].benefit},()=>{
    c.log((f.truce.includes(id)?deep[id].spare:deep[id].kill)+'\n\n'+deep[id].memory+'\n\n'+deep[id].victory)
  })
  if(f.end)add('hearth','Look in on the old kitchen',{hours:0,group:'Saved from the fire',hint:endings[f.end].label},()=>{
    c.log((f.truce.includes('old')?deep.old.spare:deep.old.kill)+'\n\n'+endings[f.end].story+'\n\n'+
      (c.done('guild:stone')?'The old baking stone is in the oven. Two loaves to a shift. ':'')+
      (c.done('guild:shirt')?'Even now, when it rains, you can smell the starch on that blue shirt.':''))
  })
  link(c,add,'roll','Choose travelling companions','roll','On the roll, take up to two with you.')
  link(c,add,'board','Find a new way down','board','Settle a country’s second job to discover a ruin.')
  if(f.end==='refuge')add('charity','Take the relief cart around town',{group:'Open house',hours:2,disabled:f.relief===c.day?'Once a day':'',hint:'Receive three field doses and two loaves from the parish.'},()=>{
    f.relief=c.day;c.give('guildTea',3);c.give('bread',2);c.xp('heart',2)
    c.log('The first door on the route opens before you can knock. Three more streets have joined the round since last week.')
  })
}
export function mapText(c){
  const f=c.f
  return 'Travelling with you — '+list(f.walk)+'. Solve a lock and face a guardian yourself. Meet three witnesses to reach the old house. All five open a way to keep the family together.\n\n'+
    (f.end?endings[f.end].epilogue:f.ruins.length>=3?'The kitchen door is hot enough to burn your fingers.':f.ruins.length+' witnesses home. '+(f.keys.length?'':'Answer the letters on the board and finish the follow-up jobs.'))
}
function power(c,r,i){
  return Math.max(0,trained(c,r.who,i)-(r.who===r.last?2:0))
}
// Forecast and resolve through exactly the same pure operation. Opening is
// consumed on a strike or song. Stored guard lasts until used or burned.
function impact(c,r,i){
  const d=deep[r.id],s=d.pattern[r.turn%d.pattern.length],match=i===s,x=power(c,r,i)
  const third=(r.turn+1)%3===0
  let guard=r.guard,open=r.open,song=r.song,hp=r.hp
  let hit=d.force-Number(owns(c,'red'))+(s===0?1:0)
  if(r.id==='red'&&third){hit+=2;guard=0}
  if(r.id==='old'&&(hp<=d.hp/2||song>=d.song/2))hit+=2
  if(r.id==='mill'&&!match&&i!==0)hp=Math.min(d.hp,hp+2)
  if(r.id==='old'&&!match)hp=Math.min(d.hp,hp+1)
  if(i===0){hp=Math.max(0,hp-2-x-open);open=0}
  if(i===1){open=Math.min(8,open+2+x);hit-=2+Math.floor(x/2)}
  if(i===2){guard=Math.min(12,guard+4+x);hp=Math.max(0,hp-1)}
  if(i===3){song+=2+x+open;open=0}
  if(match)hit-=4
  if(r.id==='bell'&&third)open=Math.min(1,open)
  if(r.id==='bow'&&i!==2)guard=0
  const won=hp<=0||song>=d.song
  const hurt=won?0:Math.max(0,hit-guard)
  guard=Math.max(0,guard-Math.max(0,hit))
  // The shared engine subtracts the player's armour once, after guardian guard.
  const armour=Math.max(0,Math.min(5,Math.floor(c.trait('guard'))))
  const saved=r.save&&hurt-armour>=c.hp
  const raw=saved?Math.max(0,c.hp-1)+armour:hurt
  const damage=Math.max(0,raw-armour)
  if(damage&&r.id==='lace')song=Math.max(0,song-1)
  return {hp,song,guard,open,saved,damage,raw,won}
}
// The Reversal holds the kitchen as it was until the player chooses an
// ending. Rescue attempts live only in the current fight, never in the bag.
const keepsakes=[
  {key:'stone',name:'baking stone',first:0,next:2,
    hint:'Strike the oven door, then Brace to catch the stone. An extra loaf every kitchen shift.',
    line:'The latch gives. You catch the stone as the iron folds under it. In the flour is the print of a hand with a thumb missing.'},
  {key:'shirt',name:'blue shirt',first:1,next:3,
    hint:'Feint through the steam, then Sing the washing down. A shirt with +3 fire and +2 speech.',
    line:'You whistle the first notes and the line comes down. Three pairs of sleeves go up in sparks. The blue shirt flutters into your arms.'},
]
function salvage(r){
  return 'You can still save things from the kitchen. Make each pair of moves in order. You may switch leaders between them.\n'+
    keepsakes.map(k=>r[k.key]?'Saved the '+k.name+'.':(r.previous===k.first?moves[k.next]+' now. ':'')+k.hint).join('\n')
}
const resultText=o=>'Foe '+o.hp+' · accord '+o.song+' · guard '+o.guard+' · opening '+o.open+' · lose '+o.damage+' health'+(o.saved?' (chapel reprieve)':'')+(o.won?' · victory':'')
export function reachText(c){
  const r=c.f.run,d=deep[r.id],l=locks[r.id]
  if(r.phase==='entry')return d.name+'. '+d.tracks+'\nOutside — '+approach(c).hint
  if(r.phase==='lock')return l.name+'. '+l.desc(r.board)
  if(r.phase==='memory')return d.memory+(r.id==='old'?'\n\nTaking the door home ends the rescue. '+keepsakes.map(k=>k.name+' — '+(r[k.key]?'saved':'left behind')).join(' · ')+'. Withdraw to try again.':'')
  const s=d.pattern[r.turn%d.pattern.length]
  return combatText(r,d,s)+(r.id==='old'?'\n\n'+salvage(r):'')
}
function combatText(r,d,s){
  return d.enemy+' '+intent[s]+'. '+moves[s]+' cuts incoming force by 4. '+d.twist+
    '\n\nStrength '+r.hp+'/'+d.hp+' · accord '+r.song+'/'+d.song+' · guard '+r.guard+' · opening '+r.open+' · rallies '+r.rally+(r.save?' · chapel reprieve':'')+'.\n'+
    r.who+' acts.'+(r.who===r.last?' Tired (−2). Switch for free.':'')+' Break strength or fill accord. The last blow goes unanswered.'
}
function guardRoom(c){
  const r=c.f.run
  r.phase='fight';c.log(deep[r.id].gate)
}
function lock(c,add){
  const r=c.f.run,p=locks[r.id]
  p.actions(r.board,(id,label,action)=>{
    add(id,label,{hours:0,group:p.name},()=>{
      const line=action()
      r.steps++
      if(p.solved(r.board)){c.log('The mechanism runs smoothly to a stop.');guardRoom(c)}
      else if(typeof line==='string')c.log(line)
    })
  })
  add('reset','Set everything back',{hours:0,group:'Lock'},()=>{
    r.board=p.start();c.log('Back to the first position.')
  })
  add('help','Read Avice’s solution',{hours:0,group:'Lock',hint:'Shows how to solve it from the starting position.'},()=>c.log(p.hint))
}
function battle(c,add){
  const r=c.f.run,d=deep[r.id]
  for(const k of members(r)){
    add('actor'+k,k===you?'Take the lead yourself':'Give '+k+' the lead',{hours:0,group:'Relay',disabled:r.who===k?'Acting':'',
      hint:skills.map((s,i)=>s+' '+trained(c,k,i)).join(' · ')+(k===r.last?' · tired (−2)':'')},()=>{r.who=k})
  }
  for(const [i,m] of moves.entries()){
    const out=impact(c,r,i)
    const rescue=r.id==='old'&&keepsakes.find(k=>!r[k.key]&&r.previous===k.first&&i===k.next)
    add('move'+i,m+' · '+skills[i]+' '+power(c,r,i),{hours:1,group:r.who,hint:resultText(out)+(rescue?' · save '+rescue.name:'')},()=>{
      const actor=r.who
      r.turn++;r.last=actor;r.previous=i
      r.guard=out.guard;r.open=out.open;r.song=out.song;r.hp=out.hp
      if(out.saved)r.save=false
      c.hurt(out.raw)
      c.log(actor+' — '+m+'. '+resultText(out)+'.')
      if(rescue){r[rescue.key]=true;c.log(rescue.line)}
      if(out.won){
        r.phase='memory';c.log(r.hp?d.spare:d.kill)
        c.log(d.memory)
      }
    })
  }
  if(r.rally)add('rally','Rally the company',{hours:0,group:'Relay',hint:'Remove fatigue, add 4 guard and heal 4. No reply.'},()=>{
    r.last='';r.guard=Math.min(12,r.guard+4);r.rally--;c.heal(4);c.log('One clear whistle, hand to shoulder, a moment to breathe.')
  })
  if(!r.used)for(const [id,m] of Object.entries(manuals)){
    const tier=r.who===you?grade(c,m).tier:c.f.manuals[r.who]?.name===m.name?c.f.manuals[r.who].tier:0
    if(tier<2)continue
    const use={
      sling:['Rig a counterweight','Guard +'+tier+', opening +'+tier,()=>{r.guard=Math.min(12,r.guard+tier);r.open=Math.min(8,r.open+tier)}],
      track:['Lay a false trail','Opening +'+(2*tier),()=>{r.open=Math.min(8,r.open+tier*2)}],
      listen:['Call the next move','Skip this stance. Add one rally',()=>{r.turn++;r.rally++}],
      rear:['Close ranks','Guard +'+(2*tier),()=>{r.guard=Math.min(12,r.guard+2*tier)}],
      refuge:['Reassure the company','Heal '+(3*tier)+' and clear fatigue',()=>{c.heal(3*tier);r.last=''}],
      ledger:['Read the names','Accord +'+(tier+1)+', up to one short of peace',()=>{r.song=Math.min(d.song-1,r.song+tier+1)}],
    }[id]
    add('drill'+id,use[0],{hours:0,group:'Field drill',hint:use[1]+'. No reply. One drill per battle across all leaders.'},()=>{
      r.used=true;use[2]();c.log(r.who+' — '+m.name+'. '+m.line)
    })
  }
  add('book','Review tactics',{hours:0,group:'Relay'},()=>{
    c.log('Strike takes 2 + steel off strength. Sing adds 2 + tongue to accord. Both use up any opening for that much extra.\n\nFeint builds opening by 2 + trail (max 8) and dodges 2 + half trail. Brace chips 1 strength and adds 4 + tools to guard (max 12). Guard absorbs force point for point. Match the foe’s stance with any move to cancel 4 more force. Acting twice in a row costs 2 skill. Switch leaders freely. The forecast includes all of this.')
  })
}
function approach(c){
  const id=c.f.run.id,at=lands[id]?.at||'market',w=weather(c,at,c.hour+1)
  const protection=w.frost?'warmth':w.heat?'fire':w.wet?'rain':w.fog?'sight':'speed'
  const rank=c.rank('wild')+Math.floor(c.trait(protection))
  const need=w.storm?7:w.wet||w.fog||w.frost||w.heat?5:3
  return {ready:rank>=need,hint:c.place(at).name+', '+w.kind+' ('+w.temp+'°C) in 1h. Wild + '+protection+' '+rank+'/'+need+'.'}
}
const endings={
  refuge:{
    label:'Leave the door off its hinges',hint:'The guild becomes a refuge. A daily relief round pays field doses and bread.',
    story:'You carry the door to the green and lay it across two trestles. The first thing Avice puts on it is a tureen of hot soup. By morning you have a hundred people to feed, some of whom have come a long way for a second helping.',
    epilogue:'No latch on the house now. At night from your bed you can hear all the small sounds of people arriving. There’s a relief round in the map room.',
  },
  roads:{
    label:'Divide the wood among the offices',hint:'Branch offices waive their daily fee. Each pays 2 extra coin.',
    story:'You saw it in five, longways. Each piece goes to one of the countries, for a bench or a shelf or a shutter. Something happens to the grain when you put a warm hand on the wood. Wherever you do it people in five countries are aware of your presence and can lean back against you.',
    epilogue:'Branches of the guild send home a little money and supplies, free of charge. Avice has taken up carpentry.',
  },
  family:{
    label:'Make a table with all six leaves',hint:'Reunite Avice and her daughters. New parties have +1 in every field.',
    story:'The teacher and Aunt carry in the chairs. The little soldier plays for a procession of one clay widow, three small girls and a boy in his best shirt. The girls run straight up to the kitchen window. Each in turn takes a deep breath and climbs back in.\n\nYou go in last. Three grown women sit at the table with Avice between them, a hand apiece on her neck, her shoulder, her wrist. At the empty place, laid out in your honour, a hot dinner.',
    epilogue:'About this time every evening four women make bread. There’s flour on every handle in the house. Every party leaves with their blessing (+1 all fields).',
  },
}
function remember(c,add){
  const f=c.f,r=f.run,id=r.id,d=deep[id]
  function close(){
    for(const k of r.ids)bond(c,k,2)
    c.xp(r.hp?'heart':'blade',3);c.give('gem');c.give('coin',12)
    if(r.hp){c.give('guildTea',3);f.truce.push(id)}else c.give('iron',2)
    c.log('A gem and 12 coin from the parish, plus '+(r.hp?'three field doses.':'two iron bars.'))
    exit(c)
  }
  if(id==='old'){
    for(const [k,e] of Object.entries(endings)){
      add(k,e.label,{group:'The old door',hours:2,hint:'Permanent. '+e.hint,disabled:k==='family'&&f.ruins.length<5?'Bring back all five witnesses first':''},()=>{
        if(r.stone){
          c.mark('stone','Caught the baking stone in the house fire')
          c.log('The cook holds up his hand, four broad fingers. “My first day,” he says. “I came through the door still looking for my thumb.” From now on he puts in an extra loaf for you each shift.')
        }
        if(r.shirt){
          c.mark('shirt','Brought the blue shirt through the fire');c.give('guildBlue')
          c.log('The shirt fits. Looking down at the neat blue cuff, you know exactly how to make the town listen to you.')
        }
        f.end=k;c.log(e.story);c.mark(k,e.label);close()
      })
    }
  }else add('remember','Bring the witness home',{hint:d.benefit},()=>{
    f.ruins.push(id);c.mark('witness'+id,'Brought a witness home from '+d.name)
    c.log(d.victory+' '+d.benefit)
    if(f.ruins.length===3)c.log('Avice meets you in the kitchen. “Time,” she says. “Get the hammer.” A way into the Original Brewery is open in the map room. Two more witnesses may change what happens there.')
    close()
  })
}
export function expedition(c,add){
  const f=c.f,r=f.run
  if(r.phase==='entry'){
    const extra=near(c,'press','stage')||c.state.bag.atPass||c.state.bag.cragBook||c.state.bag.libFolio
    const route=approach(c)
    add('highline','Take the exposed path',{group:'Approach',hint:'One extra rally and +3 guard at the lock. '+route.hint,disabled:route.ready?'':'Not prepared for the forecast'},()=>{
      r.rally++;r.guard+=3;r.phase='lock';c.log('You cross the broken roofs and sling a line down inside the building. There’s no need to fight your way in.')
    })
    add('down','Trace the signs',{group:'Approach',hours:2,hint:'Reach the lock.'},()=>{r.phase='lock';c.log('A brass plate with diagrams is set into the floor.')})
    if(extra)add('skip','Follow the chart around the lock',{group:'Approach',hours:1,hint:'Straight to the guardian. Chart press by the theatre, surveyor’s chain, climbing book or travelling folio.'},()=>guardRoom(c))
    add('trap','Set a trip line on the way in',{group:'Approach',cost:{rope:1},hours:2,hint:'Reach the lock with 5 opening for a first strike or song.'},()=>{
      r.open=5;r.phase='lock';c.log('You fix a loop of rope just above the floor.')
    })
  }
  if(r.phase==='lock')lock(c,add)
  if(r.phase==='fight')battle(c,add)
  if(r.phase==='memory')remember(c,add)
  add('retreat','Withdraw to the brewery',{group:'Expedition',hint:'Abandon this attempt. No injuries or other penalty. You can start again.'},()=>{
    exit(c);c.log('Up into the familiar smell of malt and wet wool. The door will open again.')
  })
}
