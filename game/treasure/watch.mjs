import {code,home,move,roomName,paginate,ui} from './common.mjs'
import {cases,finds,stolen} from './catalogue.mjs'
import {capacity,roomView} from './floor.mjs'
import {acts,crossings,clock,conservable,newCast} from './nightbook.mjs'
import {cells,breeds,tracks,layout,possible,describe,delivery,knock,outcomes} from './knocks.mjs'
import {stitch,fitting,thirteenth,model} from './lining.mjs'

const index=f=>f.nightAct||0
const sceneOf=(f,w)=>w.job==='act'?acts[index(f)]:w.job==='ship'?crossings[w.cross]:w.extra
const loud=w=>w.live.some(n=>n>=18)
const outline=w=>w.route.map((s,i)=>breeds[i]+' → '+s.split('').join(' → ')).join(' · ')
const summary=w=>w.pool?(w.pool.length===1?'Located · ':'Possibilities · '+w.pool.length+' · ')+possible(w):describe(w.live)+'\n'+outline(w)
const trickNames={
  still:['Take the shape of a door','Hear the echo but hold everyone in place. The tide still turns.'],
  reverse:['Turn your coat inside out','Everybody reverses instinct for the next knock.'],
  stay0:['Keep Pup at heel','Pup stays where it is for one knock.'],
  stay1:['Lay the veil over Hare','Hare stays where it is for one knock.'],
  stay2:['Catch Tide by the tail','Tide stays where it is for one knock.']
}
function tricks(c,w){
  return [c.done('mimic:foot')&&'still',c.done('mimic:lot2')&&'stay1',
    c.done('mimic:debut')&&'stay2',c.done('treasure:buttons')&&'stay0',
    (c.done('treasure:receipt')||c.done('mimic:whole'))&&'reverse']
    .filter(k=>k&&!w.spent.includes(k)&&(!k.startsWith('stay')||(w.pool||[w.live]).some(x=>x.some(v=>Math.floor(v/9)===Number(k.at(-1))))))
}
function map(w){
  return [0,3,6].map(r=>[r,r+1,r+2].map(i=>code(i)+' '+roomName(i)+(w.lure[i]?' +'+w.lure[i]:'')+(w.lamps.includes(i)?' lit':'')+' → '+(w.doors[i].map(code).join('')||'shut')).join(' / ')).join('\n')
}
function clockScene(c){
  const f=c.f,w=f.watch
  if(!w){
    if(f.menu==='lining')return 'Study an attributed, undisputed piece of equipment on display. A facsimile works. The living lining borrows the traits as long as you leave a model in the museum.\n'+(f.pattern?'Current model · '+c.item(f.pattern).name+(model(f,f.pattern)?'':' (missing or disputed)'):'No model set.')
    if(f.menu==='exchange')return (f.firstHall===-1?'Which exhibits should move?':roomView(c,f.firstHall)+'\nExchange with which room?')+' Furniture stays in place.'
    if(f.menu==='proof')return 'The school wants attributed originals in your pack without a maker on the books.'
    if(f.menu==='casting')return 'The night porters can work from an undamaged, attributed record. Pick a set to reproduce.'
    return (index(f)<acts.length?'Next watch · '+acts[index(f)].title+'.':'The night articles hang by the window, signed with many small dents.')+
      '\n'+(f.nightPlain?'Rehearsal plan. All doors open, no objects or lights.':'Live galleries. Your arrangements affect the walk.')+'\n'+map(layout(f,f.nightPlain))+
      '\nPup walks closer to a knock. Hare walks away. Tide alternates, starting closer. A tie goes to the bigger display, then the earlier letter.'
  }
  const s=sceneOf(f,w)
  const tide=(w.pool?w.pool.some(x=>x.some(n=>n>=18)):loud(w))?' · Tide '+(w.t%2?'away':'closer'):''
  return s.title+' · '+w.left+' knocks'+tide+(w.trick?' · '+trickNames[w.trick][0]:'')+'\n'+summary(w)+(w.note?'\n'+w.note:'')+
    '\n\n'+map(w)+'\n'+(w.struck?'One knock per room. '+(w.clear?'Clear echo ready.':'Echo adds all three distances before movement.'):w.pool?'Echo gives distance before movement. Solve the room and instinct of every voice.':'Knock to move everyone. Visit stops in order. All must end on their last stops together.')+
    '\nPup closer · Hare away. Count across and down through walls, walk through one open door. Ties by display, then letter.'
}
function start(c,job,extra=null,cross=0,seed=null){
  const f=c.f,w={job,cross,extra,t:0,spent:[],trick:'',note:'',...layout(f,f.nightPlain)}
  const s=sceneOf(f,w)
  w.left=s.turns
  if(s.types){
    if(job==='lining')w.struck=[]
    w.pool=tracks(s.types)
    w.live=(seed||c.pick(w.pool)).slice()
    w.seed=w.live.slice()
  }else{
    w.live=s.loc.split('').map((v,i)=>v.charCodeAt(0)-65+9*i)
    w.route=s.route.slice()
  }
  f.watch=w;f.menu=''
  c.log(s.opening)
}
function complete(c,w){
  const f=c.f,s=sceneOf(f,w)
  f.watch=null
  c.log(s.end)
  if(w.job==='act'){
    s.finish(c,w)
    f.nightAct=index(f)+1
    c.xp('heart',2)
  }else if(w.job==='lining'){
    stitch(c,s.pattern)
    if(!w.broken){c.give('coin',8);c.log('Eight coin, inside the unbroken seam.')}
  }else if(w.job==='ship'){
    c.mark('voyage'+w.cross,w.cross?'Fitted castors to a house at sea':'Measured a country in a box')
    c.give(w.cross?'iron':'wood',2)
  }else if(w.job==='cast'){
    f.files[s.cast].copies=true;c.xp('craft',2)
  }else{
    const pay=4+w.left
    c.give('coin',pay);c.xp('lore')
    f.shows=(f.shows||0)+1
    c.log('Tonight’s receipts come to '+pay+' coin.')
  }
}
function desk(c,add){
  const f=c.f,a=ui(add,'Night desk')
  a('clockOut','Return to the entrance','Keep your progress.',()=>move(c,home,'The morning papers have come.'),0,'Travel')
  if(f.menu){
    if(f.menu==='lining')fitting(c,add,id=>start(c,'lining',thirteenth(id)))
    a('clockBack','Back to the night desk','',()=>{f.menu='';c.log('The big hand is getting close to the little one.')})
    if(f.menu==='casting')paginate(c,a,conservable(f),k=>a('castNight'+k,cases[k].name,'Guide two things to make the four facsimiles.',()=>start(c,'cast',newCast(c,k)),1))
    if(f.menu==='proof')paginate(c,a,Object.keys(c.state.bag).filter(id=>{
      const file=f.files[finds[id]?.site]
      return finds[id]&&file?.read&&!file.proofs?.includes(id)&&!stolen(f,id)
    }),id=>a('art'+id,c.item(id).name,'Have the pupils prove the maker. Keep the piece.',()=>{
      const file=f.files[finds[id].site]
      ;(file.proofs??=[]).push(id)
      c.log('You feel a tiny pressure against your hand. The maker’s stamp presses itself into the soft paper.')
    },1))
    if(f.menu==='exchange')for(const j of cells)if(f.firstHall!==j){
      const i=f.firstHall,r=f.rooms[j],p=f.rooms[i]
      a('exchange'+code(j),code(j)+' '+roomName(j)+' · '+r.objects.length+' exhibits',roomView(c,j),()=>{
        if(i===-1){f.firstHall=j;c.log(roomView(c,j));return}
        const temp=p.objects;p.objects=r.objects;r.objects=temp
        f.menu='';c.log('Nine pairs of tiny legs work the straps of the little sling. Two galleries change places without a sound.')
      },i===-1?0:1,'Porters',p&&(p.objects.length>capacity(r)||r.objects.length>capacity(p))?'Not enough display space':'')
    }
    return
  }
  const act=acts[index(f)]
  if(act)a('wind',act.title,act.types?'Find the living doubles by sound.':'Direct the little ones with knocks.',()=>start(c,'act'),1)
  else a('show','Conduct a paid rehearsal','A fresh route for three performers. Earn 4 coin plus an extra coin per unused knock.',()=>start(c,'show',newCast(c)),2)
  a('plain',f.nightPlain?'Use the real galleries':'Use the rehearsal plan',f.nightPlain?'Restore your arrangements.':'Ignore closed doors, lamps and display weights. Does not change the real museum.',()=>{
    f.nightPlain=!f.nightPlain;c.log('The porter turns the plan over.')
  })
  if(index(f)>=3){
    a('casting','Make casts from field notes','Run a pair of night porters instead of returning to the site.',()=>{f.menu='casting';f.page=0;c.log('The moulds are laid out.')},0,'Night work',conservable(f).length?'':'Need an attributed, conserved deposit without copies')
  }
  if(index(f)>=4)a('lining','Study the thirteenth hour','Track three doubles. Learn to wear the traits of a displayed find.',()=>{f.menu='lining';f.page=0;c.log('The porter takes off his big coat.')})
  if(f.articles==='school')a('proveNight','Bring work to the school','Verify the maker of an attributed, undisputed original in your pack.',()=>{f.menu='proof';f.page=0;c.log('Inga brings out a little table.')})
  if(f.articles==='guild')a('exchange','Exchange two galleries','Trade all their objects. Fittings stay put.',()=>{f.menu='exchange';f.firstHall=-1;c.log('The porters gather on the counter.')})
  if(index(f)&&c.done('mimic:foot')){
    for(const i of [0,1])if(!c.done('treasure:voyage'+i)&&(i===0?c.done('mimic:debut')||c.done('mimic:land'):c.done('mimic:lot8'))){
      a('voyage'+i,crossings[i].title,i?'Add a separate free roll to each house dream.':'Give Buttons a second pocket on the auction ship.',()=>start(c,'ship',null,i),1,'Furniture Beach')
    }
  }
}
function clockActions(c,add){
  const f=c.f,w=f.watch
  if(!w)return desk(c,add)
  const s=sceneOf(f,w)
  const free=(id,name,hint,run,group='Night watch')=>add(id,name,{hours:0,hint,group},run)
  if(w.pool?.length===1){
    free('offer','Invite '+describe(w.live)+' to dinner','Finish this watch.',()=>complete(c,w))
  }else if(w.left){
    if(s===acts[5]&&!w.t)free('articles',w.school?'Leave by the Wharf · guild':'Leave by the Gate · school','Changes the destination of Pup. Final on completing this route.',()=>{
      w.school=!w.school;w.route[0]=w.school?'DEG':'DEI';c.log(w.school?'The school at G.':'The guild at I.')
    })
    if(w.struck&&!w.broken)free('unpick',w.clear?'Sew it up again':'Unpick the seam','Hear individual distances on your next knock. Forfeit the 8 coin bonus once used.',()=>{
      w.clear=!w.clear;c.log(w.clear?'Three threads stand out in the moonlight.':'The threads twist back together.')
    })
    for(const i of cells){
      if(w.struck?.includes(i))continue
      const group=i<6?'Knock · north and centre':'Knock · south'
      const label=code(i)+' '+roomName(i)
      if(w.pool){
        const sounds=outcomes(w,i)
        const count=Array.from(sounds.values(),x=>x.size)
        free('tap'+code(i),label,sounds.size+' possible echoes. At most '+Math.max(...count)+' tracks left.',()=>{
          const answer=knock(w,i)
          w.note=label+' echoed '+answer+'.'
          c.log(w.note+' '+summary(w))
        },group)
      }else{
        const n=delivery(w,i)
        free('tap'+code(i),label,describe(n.live)+(n.win?' · Complete':'. Then '+n.route.join(' / ')),()=>{
          if(w.trick){w.spent.push(w.trick);w.trick=''}
          Object.assign(w,n);w.left--
          c.log(label+'. '+describe(w.live)+'.')
          if(n.win)complete(c,w)
        },group)
      }
    }
    if(w.pool&&new Set(w.pool.map(x=>x.map(n=>Math.floor(n/9)).join())).size>1){
      free('listen','Listen for the breathing','One knock. Identify the instincts without moving the creatures or turning the tide.',()=>{
        w.note='Voices · '+knock(w,-1)+'.';c.log(w.note)
      })
    }
    for(const k of tricks(c,w)){
      const [name,hint]=trickNames[k]
      free('cue'+k,w.trick===k?'Cancel · '+name:name,hint+' Once per watch. Select again to cancel.',()=>{
        w.trick=w.trick===k?'':k;c.log(w.trick?hint:'You lower your hand.')
      },'Stage business')
    }
  }
  if(w.t||!w.left)free('retryNight','Rewind the clock','Replay the same problem, including your tricks.',()=>{
    start(c,w.job,w.extra,w.cross,w.seed)
    if(w.school){f.watch.school=true;f.watch.route[0]='DEG'}
  })
  free('nightRules','Read Inga’s notes','Repeat the commission and rules.',()=>c.log(s.opening+'\n\nThe echoes are distances before walking, in no particular order. Lamps show the landing after movement. Count two for an original find and one for each other exhibit. A creature stays if no open door helps. Night ends only when you leave the watch.'))
  free('clockPause','Keep your place','Resume later. The watch keeps its original plan.',()=>move(c,home,'Inga puts a finger between the pages.'))
  free('nightEnd','Abandon this watch','Return to the desk without this result.',()=>{f.watch=null;c.log('The little ones go back to bed.')})
}
export function nightDoor(c,add){
  if(!c.f.menu)add('clock',c.f.watch?'Resume the night watch':'Take the night keys',{hours:0,hint:'Find living exhibits by echo. Direct them with knocks.'},()=>move(c,clock,'Inga gives you the key with the ivory tooth.'))
}
export const nightRoom=[clockActions,clockScene]
