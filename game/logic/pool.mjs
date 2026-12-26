// The lower bell, reached through lgHouse. logic:seventeen restores all
// volunteers, :light brings up the lost kitchen. f.echoTape is the last
// punched dialogue, optional in the clockworks picking hand.
import {flags,hands,verbs,spot,run} from './divers.mjs'
import {groups,wrecks} from './water.mjs'
import {drawLots,interested,lineup,lineupButtons} from './screen.mjs'
import {school} from './poolSchool.mjs'
import {listing} from './wheel.mjs'
import {begin,names,recordStrip} from './editor.mjs'
const manual='Read columns A–G from left to right and rows 1–5 from the surface down. A hook lifts one passenger (*) or lands them anywhere on row 1. All suits see the same signal. Each translates it before moving. They can share water. The first listed takes a passenger if two hook together.\n\nRock # blocks movement. A bell toggles every gate | after movement, once even if two ring. A current pushes one cell after any action. End a beat on ! or a shut gate and the safety line snaps. A sweep crushes anyone left in its row on that beat. You can always undo.\n\nR right · B left · Y up · P down · G hook · O bell. W holds still. The map shows permanent features. Read the suit positions and passengers below it.'
const program='Strip A sends flags. It watches only the first diver. Step + and − send Right and Left. Leap + and − send Up and Down every beat without a spring. Collect, Deliver and Fit send Hook. Ring sends Bell. Other commands hold.\n\nStop numbers are columns 1–7. The dock is the whole top row. Can collect, can deliver and carrying work as usual. Can fit means either hook would work here. Unsafe ± sees walls and spikes. Call means up is blocked or spiked, Stop means down is. Blue mark means on a gate. The lamp, shutter, error, bell and beat tests work as on rails. The diver still interprets your signal.'
const blank=()=>({page:'hall',read:[],wins:{},i:0,test:'',order:[],job:0,sig:'',ids:[],pageNo:0,ghost:false,self:{}})
const crew=p=>p.ids.map(i=>hands[i][0]).join(' / ')
const nextGroup=p=>groups.findIndex((g,i)=>!p.read[i])
const open=(p,i)=>!i||p.wins[i*2-1]
const available=(p,i)=>i===10?!!p.wins[9]:!!p.read[Math.floor(i/2)]&&(i%2===0||!!p.wins[i-1])
const chart=p=>({...wrecks[p.job],aid:p.aid||''})
const dive=(f,p)=>run(chart(p),p.ids,p.sig,p.teaching||(p.ghost?f.racks[f.a]:null))
function map(g){
  const key={'#':'Rock','!':'Spikes','|':'Gate','<':'Flow left','>':'Flow right','^':'Flow up','v':'Flow down'}
  const cells=Object.entries(key).flatMap(([glyph,name])=>{
    const coords=[...g.map].flatMap((x,i)=>x===glyph?[spot(i)]:[])
    return coords.length?[name+' '+coords.join(' ')]:[]
  })
  return 'A–G across, 1–5 down · '+(cells.join(' · ')||'clear water')
}
function overview(c,p){
  const i=nextGroup(p),k=wrecks.findIndex((g,index)=>available(p,index)&&!p.wins[index])
  return ['The lower bell · '+p.read.reduce((n,_,j)=>n+groups[j].ids.length,0)+'/17 hands · '+Object.keys(p.wins).length+'/11 dives · '+Object.keys(p.self).length+' on strips',
    k>=0?'Next dive · '+wrecks[k].name:i>=0?'Next fitting · '+groups[i].name:'Dorr sits on a collapsible stool, drying potatoes on his knees. Up on the landing he keeps a second stool for anyone who feels like a talk.',
    c.f.testimony?'The House recognises every voice in the diving bell. Each rescue brings a second purse.':'Every return earns wages for its divers. After testimony in the House you receive a share of their supplement.'
  ].join('\n')
}
export function lakeView(c){
  const f=c.f,p=f.pool
  if(!p)return 'The bottom of the bell is open. On the water, far below your feet, a rectangle of light. Seven columns of little brass buoys descend into it.'
  if(p.page==='hall'||p.page==='shelf'||p.page==='names')return overview(c,p)
  if(p.page==='lineup')return lineup(p)
  if(p.page==='rules')return manual
  if(p.page==='roster')return groups[p.pageNo].ids.map(i=>hands[i][0]+' · '+hands[i][1]+'\n'+hands[i][3]).join('\n\n')
  const g=chart(p),s=dive(f,p)
  if(p.page==='lesson'){
    const {strip,conflict}=school(g,p.ids,s.tape)
    const trial=run(g,p.ids,'',strip)
    return 'What Wool learned · '+(trial.pass?'a safe landing':'needs correction')+'\n'+listing(strip)+'\n\nFlags · '+trial.tape+'\nExamples · '+s.tape+'\n'+conflict+' contradictory examples. A later move wins when the first diver sees the same things twice. Try the lesson without replacing a strip.'
  }
  if(p.page==='trace')return g.name+' · * carrying · × blocked or empty hook\n'+(s.trace.join('\n')||'No orders yet.')
  if(p.page==='strip')return program+'\n\n'+names[f.a]+'\n'+listing(f.racks[f.a])+'\n\nForecast · '+run(g,p.ids,'',f.racks[f.a]).tape
  if(p.page==='help')return g.tip+'\n\n'+manual
  if(p.page==='crew')return 'Current team · '+crew(p)+'\nChoose a replacement for suit '+(p.seat+1)+'. Each wearer has one body. Changing the team rewinds.'
  const danger=g.tide?.map((v,i)=>v?'beat '+(i+1)+' row '+v:'').filter(Boolean).join(' · ')
  const status=s.pass?'Ready to surface':s.lost?'Line snapped. Undo or start again.':s.tape.length>=g.n?'Out of time. Undo or start again.':'Next beat '+(1+s.tape.length)+'/'+g.n
  return [g.name+' · '+status,
    'Lift at '+(s.left.map(spot).join(', ')||'no more stops')+' · ashore '+s.saved+'/'+g.bells.length+' · gates '+(s.open?'open':'shut'),
    map(g),p.aid&&'Second suit follows '+p.aid+' on repeat.',danger&&'Sweep · '+danger,
    s.boats.map(b=>hands[b.id][0]+' '+spot(b.p)+(b.load?' carrying':'')+' · '+hands[b.id][1]).join('\n'),
    (p.teaching?'Learned strip':p.ghost?'On '+names[f.a]:'Flags')+' · '+(s.tape||'none')+'\n'+(s.trace.slice(-2).join('\n')||'Hook a passenger, climb to row 1 and hook again.'),
    p.page==='write'?'Enter R right, B left, Y up, P down, G hook, O bell or W hold. The new flags replace the whole run.':''
  ].filter(Boolean).join('\n')
}
function enter(c,p,i){
  p.job=i;p.teaching=null;p.aid='';p.page='dive';p.ids=wrecks[i].team.slice();p.sig='';p.ghost=false
  c.log(wrecks[i].intro)
}
function finish(c,p,s){
  const i=p.job,g=wrecks[i],win=p.wins[i]
  if(!win||win.tape.length>=s.tape.length)p.wins[i]={ids:p.ids.slice(),tape:s.tape,aid:p.aid}
  if(!win){
    c.give('coin',c.f.testimony?8:5);c.xp('heart',2)
    c.log(g.finish)
    if(i===0)c.mark('lung','Found the lamp under the Lantern Sea')
    if(i===10){c.mark('light','Brought Dorr home to Tay');c.give('logicLung')}
  }else c.log('A clean landing. Best so far · '+p.wins[i].tape.length+' beats.')
  if((p.ghost||p.teaching)&&!p.self[i]){
    p.self[i]=p.teaching||c.f.racks[c.f.a].slice();c.give('lgReed')
    c.log('A dry run without a human flagman. Tay cuts you a blank reed.')
    if(Object.keys(p.self).length===3){c.mark('masterdiver','Saved three crews on reed strips');c.give('lgHeart')}
  }
  p.page='hall'
}
export function poolActions(c,add){
  const f=c.f,p=f.pool
  const act=(id,label,fn,hint='',disabled='',hours=0,group='Diving bell',cost)=>add('pool'+id,label,{group,hours,cost,hint,disabled},fn)
  if(!p){
    act('start','Lower the bell into the light',()=>{f.pool=blank();c.log((f.lake?'Wool’s pupil has brought you a sketch of the light it saw in the lake. ':'')+'Tay has put a small stove in one corner. “You know they took seventeen copies of my father? Well, the seventeen copies would like to know what happened to the original.”')},'Signal to the old hands beneath the Lantern Sea. No charge.','',1)
    return
  }
  const page=(id,label,hint,key=id,group)=>act(id,label,()=>{p.page=key;c.log(label+'.')},hint,'',0,group)
  const hall=()=>page('hall','Back to the landing','Keep your awards. Leave the rehearsal.')
  if(p.page==='hall'){
    const i=nextGroup(p),k=wrecks.findIndex((g,index)=>available(p,index)&&!p.wins[index])
    if(k>=0)act('next','Dive · '+wrecks[k].name,()=>enter(c,p,k),wrecks[k].intro)
    else if(i>=0&&open(p,i))act('screen','Fit the suits · '+groups[i].name,()=>drawLots(c,p,i),'Work out who is wearing which suit.')
    if(p.read.length)page('shelf','Choose a dive','Each rehearsal starts with its original crew.')
    page('names','Read the fitting roll','Try a shorter test or ask about the volunteers.')
    page('rules','How to dive')
    return
  }
  if(p.page==='rules'){hall();return}
  if(p.page==='lineup'){hall();lineupButtons(c,p,act);return}
  if(p.page==='names'||p.page==='roster'){
    hall()
    for(const [i,g] of groups.entries())if(open(p,i)){
      act('repeat'+i,g.name+' · '+(p.read[i]||'–')+' / par '+g.best,()=>drawLots(c,p,i),interested(i))
      if(p.read[i])act('stories'+i,'Meet '+interested(i),()=>{p.page='roster';p.pageNo=i;c.log('The hands make room on the plank.')},'','',0,'Volunteers')
    }
    return
  }
  if(p.page==='shelf'){
    hall()
    for(const [i,g] of wrecks.entries())if(available(p,i)){
      act('map'+i,g.name+(p.wins[i]?' · best '+p.wins[i].tape.length:'')+(p.self[i]?' · automatic':''),()=>enter(c,p,i),g.intro,'',0,i<6?'Upper water':'Deep water')
    }
    return
  }
  const g=chart(p),s=dive(f,p)
  const back=()=>page('back','Return to the bell','','dive')
  if(p.page!=='dive')back()
  function spool(str){
    p.ghost=false;p.teaching=null;p.sig=run(chart(p),p.ids,str).tape;p.page='dive'
    c.log(run(chart(p),p.ids,p.sig).trace.at(-1)||'Buoys at zero. A little puff of air comes from each helmet.')
  }
  if(p.page==='dive'){
    if(s.pass)act('land','Bring the passengers ashore',()=>finish(c,p,s),'Record this safe course. First landing pays '+(f.testimony?8:5)+' coin.','',1)
    if(!p.ghost&&!p.teaching&&!s.pass&&!s.lost&&s.tape.length<g.n){
      for(const k of flags+'W'){
        const forecast=run(g,p.ids,s.tape+k)
        act('send'+k,k+' · '+verbs[k],()=>spool(s.tape+k),forecast.trace.at(-1),'',0,'Signals')
      }
    }
    if(s.tape){
      act('undo','Undo one beat',()=>spool(s.tape.slice(0,-1)),'Keep earlier flags in hand.')
      act('zero','Rewind to the surface',()=>spool(''))
      page('trace','Read every beat')
      page('lesson','Let Wool study these flags','See a proposed strip. Keeps your current program.','lesson','Records')
      act('punch','Punch '+hands[p.ids[0]][0]+'’s replies',()=>{
        f.echoTape=s.echo.slice(0,24).replaceAll('W','O');c.log('Tay punches '+f.echoTape+'. Use this response in another dive or at the Six Trees in the Yearwood. Holds print as bells.')
      },'Copy up to 24 responses, converting holds to bells. Replaces your pocket copy.','',0,'Records')
    }
    if(p.ids.length>1){
      const bees=c.state.flags.clockworks?.ribbon
      if(p.aid)act('unhook','Return the second suit to your flags',()=>{p.aid='';spool('')},'Rewind both suits.','',0,'Records')
      else if(bees)act('split','Send '+hands[p.ids[1]][0]+' the apiary strip',()=>{p.aid=bees;spool('')},'Second diver obeys '+bees+' on repeat. Everyone else obeys your flags. Rewinds.','',0,'Records')
    }
    page('write','Send a string of flags','Enter a whole run or use a printed strip.','write','Records')
    page('strip','Try a reed strip','Use rail rules to steer automatically.','strip','Records')
    if(p.wins[p.job])for(const [i,id] of p.ids.entries())act('swap'+i,'Replace '+hands[id][0],()=>{p.page='crew';p.seat=i;c.log('Which volunteer should take over?')},'Try another team on a cleared dive.','',0,'Volunteers')
    page('help','Ask Tay about this dive')
    hall()
  }
  if(p.page==='write'){
    add('poolink','Set the signals',{hours:0,input:{label:'Flags, up to '+g.n,initial:s.tape,limit:g.n*2}},answer=>{
      const v=answer.toUpperCase().replaceAll(' ','')
      if(v.length>g.n||!/^[RBYPGOW]*$/.test(v)){c.log('That line won’t fit. Use only R B Y P G O W.');return}
      spool(v)
    })
    const strip=c.state.flags.clockworks?.ribbon
    if(strip)act('bee','Fly apiary colours · '+strip.slice(0,g.n),()=>spool(strip))
    if(f.echoTape)act('echo','Fly punched reply · '+f.echoTape.slice(0,g.n),()=>spool(f.echoTape))
    if(p.wins[p.job])act('best','Recall the fastest landing',()=>{p.ids=p.wins[p.job].ids.slice();p.aid=p.wins[p.job].aid||'';spool(p.wins[p.job].tape)},'Restore its crew too.')
  }
  if(p.page==='lesson'){
    const {strip}=school(g,p.ids,s.tape)
    act('try','Try Wool’s lesson',()=>{p.ghost=false;p.teaching=strip;p.page='dive';c.log('Wool climbs onto the flag box. A full landing on these rules counts for automatic service.')},'Run from the surface. Leaves strip A alone.')
    act('save','Replace '+names[f.a]+' with this lesson',()=>{recordStrip(f,f.a,strip);p.teaching=null;p.ghost=true;p.page='strip';c.log('The lesson is on strip A. You can undo it in the editor.')},'Overwrites the current working strip in the Wheel Shed.')
  }
  if(p.page==='strip'){
    act('auto','Run strip A · '+names[f.a],()=>{p.ghost=true;p.teaching=null;p.page='dive';c.log('Tay leaves the machine in charge of the flags.')},'Replace your current run with the strip’s directions.')
    const lessons=c.state.flags.clockworks?.hen?.lessons
    if(lessons?.length){
      act('guest','Ask the seventh guest to signal',()=>{
        p.ghost=false;p.teaching=lessons.slice();p.page='dive';c.log('The hand takes its place between the flags. The lamp goes dark.')
      },listing(lessons))
      act('copyguest','Copy the seventh guest to '+names[f.a],()=>{
        recordStrip(f,f.a,lessons);p.teaching=null;p.ghost=true;c.log('Your table lessons are ready for any Short Line reader.')
      },'Replace strip A. Undo in the editor. '+listing(lessons))
    }
    act('edit','Edit strip A',()=>{begin(f,'a');c.log('These are the same strips as at the Wheel Shed.')})
  }
  if(p.page==='crew'){
    for(let i=0;i<p.read.length;i++)for(const id of groups[i].ids)act('seat'+id,hands[id][0],()=>{
      p.ids[p.seat]=id;spool('')
    },hands[id][1],p.ids.includes(id)?'Already aboard':'',0,groups[i].name)
  }
}
