// In the Yacht playhouse (playhouseShip off free). playhouse:farce and :roar
// record a complete run and all extra gags respectively. playhouseBell adds voice
// to stage and song. The Borrowed Ladder's stage:house gives the glue cue.
import {cast,props,rooms,name,gait,run,play,clears,good,perfect,status} from './playhouse/blocking.mjs'
import {acts,crib} from './playhouse/acts.mjs'
import {business,wings} from './playhouse/business.mjs'
import {waterInit,waterScene,waterActions,down,through} from './playhouse/prompt.mjs'
import {nightInit,nightScene,nightActions,nightDoor} from './playhouse/night.mjs'
import {luggage,roadState,ready,record,face,travelNote,appoint,edit,invite} from './playhouse/study.mjs'

const extras = ['Bolt Bed','Bolt Bath','Bolt Bar','Glue every prop','Roll the ship','Reverse all doors']
const label = i=>i===0?'Let them go':i<=6?'Hold '+cast[i-1]:extras[i-7]
const row = (s,i) => cast[i]+' ('+props[s.hand[i]]+')'
const board = s=> rooms.map((r,n)=>r+' · '+s.room.flatMap((x,i)=>x===n?[row(s,i)]:[]).join(', ')).filter(x=>!x.endsWith('· ')).join(' / ')
const list = (a,s,from,to)=>a.aim.slice(from,to).map((code,j)=>status(a,s,j+from)+' '+name(code)).join(' · ')
function score(a,s){
  return 'Must · '+list(a,s,0,a.need)+'\n\nExtra laugh · '+list(a,s,a.need)
}
function stage(c){
  const f=c.f,a=acts[f.act],s=play(a,f.order)
  const header=(f.act+1)+'. '+a.title+' · '+s.beat+'/'+a.len+' beats'
  if(s.beat===a.len) return [header, board(s),score(a,s),clears(a,s)?perfect(a,s)?'All gags landed. Take the bow.':'Ready to bow, or rewind to try for the extra laugh.':'Missed the cue. Wind back as far as you like.'].join('\n\n')
  const next=s.room.map((x,i)=>row(s,i)+' · '+rooms[x]+' → '+rooms[(x+3+gait(a,s,i))%3]).join(' / ')
  return [header + (a.live?' · Props lead.':' · Actors lead.'),next,
    'Hold one or let them all move. After each beat, people in the same room pass their props to the next person in the order above, last to first.',
    score(a,s)].join('\n\n')
}
function bow(c,a,s){
  const f=c.f,i=f.act, fresh=!f.done[i], top=perfect(a,s), premium=top&&!f.top[i]
  c.log(a.fall+(top?' '+a.topper:''))
  if(fresh){
    f.done[i]=true;f.top[i]=false
    c.xp(i%2?'heart':'guile',2)
    c.give('coin',3)
    c.log(wings[i])
    if(i===3){
      c.give('playhouseBell')
      c.log('For half a show’s work, a little round bell with the clapper tied up in a silk handkerchief. Pull the corner out gently. People in the next street turn to listen.')
    }
    if(i===7) c.mark('farce','Sank the royal yacht in eight scenes')
  }
  if(premium){
    f.top[i]=true
    c.give('coin',4)
    if(f.top.filter(Boolean).length===8){
      c.mark('roar','Got eight laughs out of a drowning')
      c.give('playhousePelt')
      c.log('The bear gives you a coat made of the hair shed over eight very trying scenes. There is a little pocket in the cuff for the salmon.')
    }
  }
  c.log('Curtain. '+(fresh||premium?'Your share comes to '+((fresh?3:0)+(premium?4:0))+' coin.':'The company are waving from the wings.'))
  f.act=-1;f.order=[]
}
function cues(c,s){
  const f=c.f,choices=Array.from({length:s.hand.length+1},(_,i)=>i)
  if(s.used)return choices
  for(let r=0;r<3;r++)if(s.room.filter(x=>r===x).length>=2)choices.push(r+7)
  if(c.done('stage:house')||f.done[2])choices.push(10)
  if(c.rank('craft')>=4||f.done[3])choices.push(11)
  if(c.rank('guile')>=5||f.top.filter(Boolean).length>=2)choices.push(12)
  return choices
}
// Don't send a player back to the printed cues if their own ending works.
// Search only the last three beats, and only when asked.
function consult(c,a,s){
  const f=c.f,path=crib[f.act].split('').map(Number)
  if(s.beat===a.len&&perfect(a,s))return c.log('“I wouldn’t change a thing.” Nella holds out an arm to take the bow with you.')
  let k=0
  while(k<s.beat&&path[k]===f.order[k])k++
  function lands(t){
    if(t.beat===a.len)return perfect(a,t)
    return cues(c,t).some(i=>lands(run(a,t,i)))
  }
  for(let j=Math.min(s.beat,a.len-1);j>k&&a.len-j<=3;j--){
    const t=play(a,f.order.slice(0,j))
    const move=cues(c,t).find(i=>lands(run(a,t,i)))
    if(move!==undefined){
      const undo=s.beat-j
      return c.log((undo?'“Wind back '+undo+(undo===1?' beat.':' beats.')+' Then try this.”':'“Keep what you’ve got. Try this next.”')+' '+label(move)+'.')
    }
  }
  const back=s.beat-k
  c.log((back?'“I’d go back '+back+(back===1?' beat.” ':' beats.” '):'')+'From the start · '+path.slice(0,k+1).map(label).join(' → '))
}
function rehearse(c,add){
  const f=c.f,a=acts[f.act],s=play(a,f.order)
  if(s.beat<a.len){
    const cue=i=>{
      const t=run(a,s,i)
      const breaks=a.aim.filter((code,k)=>code[0]==='-'&&!good(a,t,k)&&good(a,s,k))
      const hint=board(t)+(breaks.length?' · Breaks '+breaks.map(name).join(', '):'')+
        (t.beat<a.len?'':perfect(a,t)?' · Extra laugh':clears(a,t)?' · Clear':' · Miss')
      add('cue'+i,label(i),{hours:0,group:i>6?'One trick per scene':'Beat '+(s.beat+1),hint},()=>{
        f.order.push(i)
        c.log(business(s,t,i))
      })
    }
    cues(c,s).forEach(cue)
  }else if(clears(a,s)) add('bow','Take the bow',{hours:1,hint:'Finish this scene. First clear pays 3 coin, first extra laugh adds 4.'},()=>bow(c,a,s))
  const backstage=(id,title,hint,fn)=>add(id,title,{hours:0,group:'Prompt box',hint},fn)
  if(s.beat) backstage('back','Wind back one beat','Includes any trick used on this beat.',()=>{f.order.pop();c.log('In a very high voice somebody says the last line backwards.')})
  if(s.beat>1)backstage('again','Restart scene','All cues restored.',()=>{f.order=[];c.log(a.line)})
  backstage('ask','Consult the carpenter','Get the next cue for an extra laugh. Nella can improvise over the last three beats.',()=>consult(c,a,s))
  backstage('bill','Read the playbill','See the premise, doors and tricks.',()=>{
    c.log(a.bill+'\n\n'+a.line)
    c.log('Bed → Bath → Bar → Bed. > goes forward, < goes back. '+a.legs.map((p,i)=>(a.live?props:cast)[i]+' '+p).join(' / ')+'. Repeat each pattern from beat one. All clocks advance even when held.\n\nBolt holds everyone in one room. Glue stops all handoffs. Roll sends everyone forward. Reverse flips every move. Count only after each beat.')
  })
  backstage('stop','Drop the curtain','End this attempt without pay.',()=>{f.act=-1;f.order=[];c.log('The ship is marched back into position on twenty pairs of feet.')})
}
function lobby(c,add){
  const f=c.f
  if(!f.tour&&ready(c))invite(c,add)
  if(f.ship)nightDoor(c,add)
  if(f.done[7])down(c,add)
  acts.forEach((a,i)=>{
    if(i&&!f.done[i-1])return
    const old=f.done[i],hint=a.bill+(f.top[i]?'':' '+(old?'Extra laugh still pays 4 coin.':'First clear pays 3 coin.'))
    add('act'+i,(i+1)+'. '+a.title+(f.top[i]?' ★':old?' ✓':''),{hours:0,hint,group:old?'Reprise':'On with the show'},()=>{
      f.act=i;f.order=[]
      c.log(a.bill+'\n\n'+a.line)
    })
  })
}
const path=['go:green','go:vine','go:free','go:playhouseShip']
const show = crib.map((steps,i)=>['playhouse:act'+i,...steps.split('').map(x=>'playhouse:cue'+x),'playhouse:bow'])
const walk=[path,show,'playhouse:wet',through,'playhouse:surface','playhouse:night','playhouse:guest0','playhouse:guest1','playhouse:map',...['04','03','11','10','14','13'].map(x=>'playhouse:walk'+x),'playhouse:photo']
export default {
  id:'playhouse',title:'Women and Furniture First',needs:['stage'],
  guide:{at:'free',text:'Catch the royal yacht at the Yacht playhouse. They need a stagehand with a feel for doors.'},
  places:{playhouseShip:{name:'The Yacht playhouse',links:['free'],desc:'An entire ship has been hauled up the fourth stair of Lorn and fitted out as a theatre. A brass plate on the rail reads MAXIMUM PERSONS 6. Someone has added IN A SPEAKING CAPACITY.'}},
  items:{
    ...luggage,
    playhouseLens:{name:'Night lens',slot:'head',tags:'glass tool',traits:{sight:2,focus:1},value:13,desc:'Turn it round for the other side of a photograph.'},
    playhouseAlbum:{name:'Family of fifteen',slot:'charm',tags:'paper art',traits:{heart:2,luck:2,voice:1},value:24,desc:'A little book tied up with the string that held the bear.'},
    playhouseHeel:{name:'Dry shoes',slot:'feet',tags:'leather',traits:{speed:2,rain:3},value:16,desc:'Six people and a ship have worn these home one at a time.'},
    playhouseHook:{name:'Nib of the sea',slot:'tool',tags:'art metal',traits:{lore:2,focus:2,spirit:1},value:24,desc:'Even when held under water you can read what it has written.'},
    playhouseBell:{name:'Prompter’s bell',slot:'offhand',tags:'brass metal art voice',traits:{voice:1,speech:1},value:8,desc:'Ring once to come in over a laugh.'},
    playhousePelt:{name:'Bear’s evening coat',slot:'body',tags:'fur garment',traits:{warmth:4,heart:2,guard:1},value:22,desc:'Pure bear, hand gathered and brushed the right way.'}
  },
  init:()=>({act:-1,order:[],done:[],top:[],...waterInit(),...nightInit(),...roadState()}),
  after:record,
  scene(c){
    if(c.f.tour?.open&&!['inn','green','market'].includes(c.at))return face(c)
    if(c.at!=='playhouseShip')return
    const f=c.f
    if(f.casting)return face(c)
    if(f.night)return nightScene(c)
    if(f.wet)return waterScene(c)
    if(f.act>=0)return stage(c)
    return (f.ship?'Six pairs of stockings are drying on the rail. The ship is learning to balance with nobody in it.':f.done[7]?'A small and ominous sound of dripping from the prompt box.':f.done.length?'Nella chalks the next title on the door. “'+acts[f.done.length].title+'.”':'“My name’s Nella. I built this thing.” The carpenter hands you six strings. “We’ll start you on three. Pull on one to hold a player back by the belt. Go wrong, turn the handle. The audience love to see a farce in reverse.”')+
      ' Scenes '+f.done.length+'/8 · extra laughs '+f.top.filter(Boolean).length+'/8. The carpenter can show you a cue at any time. ★ means both the scene and the extra laugh are paid.'
  },
  actions(c,add){
    if(c.f.tour&&!['inn','green','market'].includes(c.at)){
      edit(c,add)
      if(c.f.tour.open)return
    }
    if(c.at!=='playhouseShip')return
    if(c.f.casting)return appoint(c,add)
    if(c.f.night)return nightActions(c,add)
    if(c.f.wet)return waterActions(c,add)
    if(c.f.act>=0)rehearse(c,add)
    else lobby(c,add)
  },
  journal(c){
    const f=c.f
    if(f.tour)return travelNote(c)
    if(f.ship&&!f.photos)return 'Take two passengers out for a photograph at the Yacht playhouse in Lorn.'
    if(f.done[7]&&!f.ship)return 'Under the Yacht playhouse in Lorn, six passengers are waiting for you to read their parts.'
    if(f.act>=0)return 'At the Yacht playhouse in Lorn · '+acts[f.act].title+', '+f.order.length+'/'+acts[f.act].len+' beats. Free rewind.'
    if(f.done.length&&f.done.length<8)return 'Return to the Yacht playhouse in Lorn for '+acts[f.done.length].title+'.'
  },
  tests:[
    {name:'room for improvisation',steps:[path,'playhouse:act0','playhouse:cue2','playhouse:cue1','playhouse:ask'],
      check:c=>c.state.log.at(-1).text.endsWith('Hold Peal.')&&!c.state.log.at(-1).text.includes('back')},
    {name:'the two hands on the back',steps:[walk,'playhouse:in','playhouse:wet','playhouse:read','playhouse:talk0','playhouse:say1','playhouse:surface','playhouse:night','playhouse:album','playhouse:guest1','playhouse:guest0'],
      check:c=>c.f.answers[0]===1&&c.f.backs[0][0][1]===0&&c.f.backs[0][1][0]===1},
    {name:'an understudy',steps:[path,show,'playhouse:wet',through,'playhouse:surface','playhouse:casting','playhouse:learn5','playhouse:fold','go:free','wait','rest','playhouse:notebook','playhouse:take6','playhouse:take0','playhouse:take4','go:playhouseShip','playhouse:study','go:free','stage:found','stage:studies','stage:study5','stage:open','stage:play0'],check:c=>c.has('playhouseBarometer')&&c.state.flags.stage.live.play.study},
    {name:'night out',steps:[walk,'go:free','stage:found','stage:guests','stage:guest0','stage:lamp',
      ...['lampset','turn','pane3','turn','pane2','pane0','turn','pane5','pane1','turn','pane4','project','putaway','screens','glass0','open','guestboth','play2'].map(k=>'stage:'+k),
      'go:playhouseShip','playhouse:guest2','playhouse:guest4'],check:c=>c.f.double===1&&c.done('playhouse:photo0')&&c.f.walk.limit===9&&c.state.flags.stage.live.log[0].gain.every(Boolean)},
    {name:'the seventh person',steps:[path,show,'playhouse:wet',through,'playhouse:surface'],check:c=>c.done('playhouse:afloat')&&c.has('playhouseHook')},
    {name:'all the laughs',steps:[path,show],check:c=>c.done('playhouse:roar')&&c.has('playhouseBell')&&c.done('playhouse:farce')},
    {name:'misfire',steps:[path,'playhouse:act0','playhouse:cue0','playhouse:cue0','playhouse:ask','playhouse:back','playhouse:cue2','playhouse:cue1','playhouse:bow'],check:c=>c.f.done[0]&&!c.f.top[0]}
  ]
}

