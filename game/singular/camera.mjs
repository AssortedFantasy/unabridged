// A twelve-shot camera. Only equipped, explicitly issued cameras record.
// Keep only short labels, IDs and deltas, never whole inventory snapshots.
// Awards showbus/etc are named premiereBus/etc to avoid colliding with rescues.
import {films} from './films.mjs'
const house='singularHouse'
const seasons=['midnight','morning','afternoon','evening']
const band=s=>Math.floor((s.hour%24)/6)
const road=s=>s.to!==s.at
const unique=a=>new Set(a).size===a.length
const changed=s=>s.up.length||s.down.length||s.xp||s.mark||s.hp
const material=(a,b)=>a.up.find(id=>b.down.includes(id))
const title=k=>films[k].who
const parts={
  bus:{
    at:'clock',name:'The long way home',
    ask:'Three joined roads through four different places. Or go out on a road, spend time there without moving, then come back the same way.',
    score:([a,b,d])=>road(a)&&a.to===b.at&&b.to===d.at&&road(d)?unique([a.at,b.at,d.at,d.to])?1:!road(b)&&b.hours&&d.to===a.at?2:0:0,
    ending:[
      'The platform fills slowly. Some of these people have been waiting for centuries to go somewhere the train doesn’t. Dovey tears a ticket in half and hands a piece to each of two strangers. “Better get acquainted,” she says. “Long run.”',
      'Near the end of the film a man in the audience gets up and walks into the picture. When the bus comes back he is still on it. Dovey knows half a dozen people who have been trying to get back here in just that way.',
    ],
    modes:['Express · the cinema coach links every open theatre in one hour.','Return · the coach runs free of time, via the moon.'],
  },
  flood:{
    at:'under',name:'For the sake of one egg',
    ask:'Show a thing entering your bag, a journey, and the same kind of thing leaving. Or run that sequence backwards. Coin doesn’t count.',
    score:([a,b,d])=>road(b)?material(a,d)?1:material(d,a)?2:0:0,
    ending:[
      'Everyone waits to see what will come out of the little egg. Crick turns off the projector. In the reflection on the water the film continues for another forty years. The fish are enormous by the time they come up to the boats.',
      'When the egg closes over the fish there is a long disappointed sigh. A child goes down to the water and trails her fingers in it. The whole sea comes up to the surface to be stroked.',
    ],
    modes:['Run upstream · Crick raises silver fish on buried film.','Run downstream · Crick grows ink from the skins of fish.'],
  },
  weather:{
    at:'veil',name:'The terrible year',
    ask:'Three consecutive watches, forwards or backwards. Midnight, morning, afternoon, evening, then midnight again. Days may differ.',
    score:([a,b,d])=>{
      const first=(band(b)-band(a)+4)%4,last=(band(d)-band(b)+4)%4
      return first===last?(first===1?1:first===3?2:0):0
    },
    ending:[
      'The old people at the Border begin to clap at the end of the first shot. Everyone knows what’s coming. Marr gets up and talks them through it. The applause dies away. Anyone who wants to can go back to bed and lock the door.',
      'The film runs from the ruin of the houses back to the laying of the first stone. Several people write down the address. At the next screening they will come with wheelbarrows.',
    ],
    modes:['Forecast · wait at any theatre for the next watch.','Repair · sleep through one watch at any theatre and wake whole.'],
  },
  wood:{
    at:'orchard',name:'The wood gives evidence',
    ask:'Three shots in different places, each earning experience or a deed. Show one skill throughout for a second cut.',
    score:shots=>unique(shots.map(s=>s.at))&&shots.every(s=>s.xp||s.mark)?shots[0].xp&&shots.every(s=>s.xp===shots[0].xp)?2:1:0,
    ending:[
      'The trees call their witnesses. A stool stands empty under the lamp while a carpenter, a cook, a ditcher, one after the next, lay their hands on the seat. Each has been part of a forest at least once.',
      'The same figure in three different clearings. A hush among the leaves. The judge rises, removes his wig and puts it on a convenient branch. He leaves the courthouse walking on his hands.',
    ],
    modes:['Common ground · turn wood into cloth and rope at the Yearwood.','Grafted wood · turn herbs into timber and food at the Yearwood.'],
  },
  booth:{
    at:'glass',name:'Take two',
    ask:'Repeat the identical action at the same place in a different watch. Put a shot that changes health, goods, experience or deeds in between.',
    score:([a,b,d])=>a.at===d.at&&a.id===d.id&&a.hour!==d.hour&&band(a)!==band(d)&&changed(b)?(a.hour<d.hour?1:2):0,
    ending:[
      'The two old women sit down to watch. The one on the right takes off her glasses to clean them on her sleeve. The one on the left leaves hers on. It’s such a little difference. Afterwards everyone can tell them apart.',
      'They keep the house lights up for this one. In the bright glass of the Marches the two Tips see themselves growing young together. On the last frame they wave at the little girls sitting behind them. The little girls wave back.',
    ],
    modes:['Separate lives · get a free split print at the Glass Marches.','Shared childhood · take a little light home in a bottle.'],
  },
}
const atVenue=at=>Object.keys(parts).find(k=>parts[k].at===at)
const eligible=(f,k)=>f.reels[k]?.won
const mode=(f,k)=>f.posters[k]?.mode
const places=f=>[house,...Object.keys(parts).flatMap(k=>f.posters[k]?[parts[k].at]:[])]
const live=c=>c.f.camera&&c.wears('singularCamera')&&c.f.shots.length<12
const board=c=>c.f.desk===c.at
const stations=c=>Object.entries(parts).filter(([k])=>eligible(c.f,k)).map(([k,g])=>title(k)+' · '+c.place(g.at).name).join(' / ')
const canSee=c=>c.at===house||eligible(c.f,atVenue(c.at))
export const cameraItems={
  singularCamera:{name:'Twelve-shot camera',desc:'Wear to film actions on the road. Stops at twelve. Review at the Penny Cinema or a local theatre.',slot:'tool',traits:{sight:1},tags:'tool glass art',value:15},
  singularTwins:{name:'Split print',desc:'One picture for each eye. Turn your head slightly to bring them together.',slot:'head',traits:{sight:3,lore:2},tags:'art glass',value:25},
  singularLight:{name:'A little light',desc:'A single morning preserved in a bottle. An old woman is out in it picking mushrooms.',slot:'offhand',traits:{warmth:4,luck:2},tags:'light glass',value:22},
}
export function expose(c,a,prev){
  const f=c.f
  if(!f.camera||a.module==='singular'||a.id.startsWith('wear:')||a.id.startsWith('remove:'))return
  if(f.desk&&prev.at!==c.at)f.desk=''
  if(!live(c))return
  const old=prev.bag,now=c.state.bag
  const delta=(x,y)=>Object.keys(x).filter(id=>id!=='coin'&&x[id]>(y[id]||0)).slice(0,12)
  const shot={
    at:prev.at,to:c.at,hour:prev.hour,hours:a.hours,id:a.id.slice(0,90),label:a.label.slice(0,60),
    up:delta(now,old),down:delta(old,now),hp:c.hp-prev.hp,
    xp:Object.keys(c.state.xp).find(k=>c.state.xp[k]>(prev.xp[k]||0))||'',
    mark:Object.keys(c.state.marks).length>Object.keys(prev.marks).length,
  }
  if(!a.hours&&!road(shot)&&!changed(shot))return
  f.shots.push(shot)
  if(f.shots.length===12)c.log('The last sprocket clicks. Review your twelve shots at a theatre.')
}
function reel(c,s){
  const tags=[s.xp,s.mark?'deed':'',s.hp?'health':'',...s.up.slice(0,2).map(id=>'+'+c.item(id).name),...s.down.slice(0,2).map(id=>'−'+c.item(id).name)].filter(Boolean)
  return c.place(s.at).name+(road(s)?' → '+c.place(s.to).name:' · '+s.label)+' · '+seasons[band(s)]+(tags.length?' · '+tags.join(', '):'')
}
export function tourScene(c){
  const f=c.f
  if(!f.camera||!board(c))return ''
  const k=f.job,g=parts[k],local=atVenue(c.at)
  return [
    stations(c),
    title(k)+' · '+g.name+' · screen at '+c.place(g.at).name+'. '+g.ask,
    mode(f,k)?'Showing “'+f.posters[k].title+'”. '+g.modes[mode(f,k)-1]:'',
    (live(c)?'Rolling':f.shots.length===12?'Full':'Paused · equip the camera as your tool to shoot')+' · '+f.shots.length+'/12. Each watch is six hours, starting at midnight. The camera uses the starting time of a shot.',
    f.shots.map((s,i)=>(i+1)+'. '+reel(c,s)).join('\n'),
    local&&mode(f,local)&&local!==k?parts[local].modes[mode(f,local)-1]:'',
  ].filter(Boolean).join('\n\n')
}
function cut(f){
  const ids=f.edit||[]
  if(ids.length!==3)return 0
  return parts[f.job].score(ids.map(i=>f.shots[i]))
}
function screen(c,name){
  const f=c.f,k=f.job,g=parts[k],score=cut(f)
  const premiere=!mode(f,k)
  const line=f.edit.map(i=>reel(c,f.shots[i])).join('\n')
  f.posters[k]={title:name||g.name,mode:score}
  c.log('“'+f.posters[k].title+'”\n'+line)
  c.log(g.ending[score-1]+' '+g.modes[score-1])
  if(premiere){
    c.give('coin',9);c.xp('heart',2)
    c.mark('premiere'+k[0].toUpperCase()+k.slice(1),'Premiere · '+title(k))
    if(Object.keys(f.posters).length===5){
      c.mark('tour','Put Ingot back on the map')
      c.log('The five pinholes on the poster shine like stars. Under the names of the cast someone has written yours in a large childish hand. Tip sets it up outside the cinema and goes to join the queue.')
    }
  }
}
function benefits(c,add){
  const f=c.f,hall='Company nights'
  if(mode(f,'bus')&&places(f).includes(c.at)){
    const fast=mode(f,'bus')===2
    for(const at of places(f))if(at!==c.at&&(!fast||c.at===house||at===house)){
      add('coach'+at,'Coach to '+c.place(at).name,{group:'Dovey’s route',hours:fast?0:1},()=>{
        f.desk='';c.move(at);c.log('You get your ticket back warm from the punch. There is a seat for your shadow beside you.')
      })
    }
  }
  if(mode(f,'weather')===1)add('watch','Wait for the next watch',{group:hall,scheduled:true,hours:6-c.time%6},()=>c.log('Marr turns a page on the stand.'))
  if(mode(f,'weather')===2)add('sleep','Sleep through the next showing',{group:hall,hours:6,hint:'Heal fully.'},()=>{c.heal(c.maxHp);c.log('You wake to the sound of rain on a roof thousands of miles away.')})
  if(c.at==='under'){
    if(mode(f,'flood')===1)add('fish','Trawl for silver salmon',{group:hall,hours:2,hint:'Three fish.'},()=>{c.give('fish',3);c.log('A whole silver dollar of a moon in each eye.')})
    if(mode(f,'flood')===2)add('ink','Develop two horns of ink',{group:hall,cost:{fish:1}},()=>{c.give('ink',2);c.log('The scales darken and dissolve. The ink comes out quite cold.')})
  }
  if(c.at==='orchard'){
    if(mode(f,'wood')===1)add('bark','Spin bast cloth and rope',{group:hall,cost:{wood:1},hours:2},()=>{c.give('rope');c.give('cloth');c.log('A long piece of summer, still smelling of the tree.')})
    if(mode(f,'wood')===2)add('graft','Grow two wood and a loaf',{group:hall,cost:{herb:1},hours:2},()=>{c.give('wood',2);c.give('bread');c.log('The crust had to be sawn off with the rest of the bark.')})
  }
  if(c.at==='glass'&&mode(f,'booth')){
    const k=mode(f,'booth')===1?'singularTwins':'singularLight'
    if(!c.done('singular:'+k))add('souvenir','Take '+cameraItems[k].name,{group:hall,hours:0},()=>{
      c.give(k);c.mark(k,'A souvenir from Tip · '+cameraItems[k].name);c.log(cameraItems[k].desc)
    })
  }
}
export function tour(c,add){
  const f=c.f
  if(!f.camera){
    if(c.at===house&&f.landed.shift)add('camera','Take the company camera',{group:'On the road',hours:0,hint:'Make three-shot films out of your adventures. Equip the camera to start shooting.'},()=>{
      f.camera=true;f.shots=[];f.posters={};f.job='bus';f.desk=house
      c.give('singularCamera')
      c.log('Dovey has booked a string of little theatres. Nobody has ever been this far from the Sump. “Show us what it’s like out there.” Wear the camera as a tool to record twelve actions, then cut three together at a theatre.')
    })
    return
  }
  if(!canSee(c))return
  if(!board(c)){
    add('edit','Open the company camera',{group:'On the road',hours:0,hint:f.shots.length+'/12 shots. Read commissions, edit or take the coach.'},()=>{
      f.desk=c.at;if(atVenue(c.at))f.job=atVenue(c.at)
      c.log('Tip has set out a stool, a paste pot and two pairs of scissors.')
    })
    return
  }
  const group='Cutting table'
  if(!c.has('singularCamera')&&c.at===house)add('spare','Fit a replacement camera',{group,cost:{iron:1,oil:1}},()=>{
    c.give('singularCamera');c.log('A little less silver on the case. It takes the same size film.')
  })
  add('closeEdit','Close the case',{group,hours:0,hint:'Only unequipping or filling the camera stops it.'},()=>{f.desk='';c.log('Tip dusts the paste off her fingers.')})
  if(f.shots.length>=3)add('assemble','Cut three shots together',{group,hours:0,input:{label:'Three different shot numbers, in screening order',initial:f.edit?.map(i=>i+1).join(' ')||'1 2 3',limit:14},hint:'Any order. Keeps all footage.'},s=>{
    const ids=s.split(/[ ,]+/).map(n=>Number(n)-1)
    if(ids.length!==3||!unique(ids)||ids.some(i=>!Number.isInteger(i)||!f.shots[i])){
      c.log('Choose three different shot numbers.');return
    }
    f.edit=ids
    c.log(ids.map(i=>reel(c,f.shots[i])).join('\n')+'\n'+(cut(f)?'Ready for '+c.place(parts[f.job].at).name+'.':parts[f.job].ask))
  })
  if(f.edit){
    const ok=cut(f),g=parts[f.job]
    add('premiere','Screen shots '+f.edit.map(i=>i+1).join(' · '),{group,input:{label:'Title',initial:g.name,limit:36},disabled:!ok?g.ask:c.at!==g.at?'Premiere at '+c.place(g.at).name+'.':'',hint:ok?(mode(f,f.job)?'Replaces the current film. ':'First showing pays nine coins. ')+g.modes[ok-1]:''},s=>screen(c,s))
  }
  if(f.shots.length>1)add('keepStock','Keep selected shots',{group,hours:0,input:{label:'Numbers to keep in this order, separated by spaces',initial:f.edit?.map(i=>i+1).join(' ')||'',limit:42},hint:'Discard the rest to make room. Clears the current edit.'},s=>{
    const ids=s.split(/[ ,]+/).map(n=>Number(n)-1)
    if(!unique(ids)||ids.some(i=>!Number.isInteger(i)||!f.shots[i])){
      c.log('List each shot you want to keep once. The film is untouched.');return
    }
    f.shots=ids.map(i=>f.shots[i]);f.edit=null
    c.log('The shots you chose run first on the new roll. '+(12-f.shots.length)+' spaces left.')
  })
  if(f.shots.length)add('clearStock','Load fresh film',{group,hours:0,hint:'Discard these shots and the current edit. Finished films stay.'},()=>{
    f.shots=[];f.edit=null;c.log('A clean strip runs between the sprockets.')
  })
  for(const [k,g] of Object.entries(parts))if(eligible(f,k)&&f.job!==k){
    add('brief'+k,title(k)+' · '+c.place(g.at).name,{group:'Read a commission',hours:0,hint:g.ask},()=>{
      f.job=k;c.log(g.ask)
    })
  }
  benefits(c,add)
}
