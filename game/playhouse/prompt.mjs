import {cast} from './blocking.mjs'
import {pages} from './pages.mjs'
import {keys,unpack,stories} from './stories.mjs'
import {step,recall,key,words,verbs,subject,changes,fits,limits,waters} from './water.mjs'
const count=bits=>bits.toString(2).split('1').length-1
const linesFor=(p,lines)=>lines.map(([v,t])=>words(p,v,t)).join('. ')+'.'
const totals=f=>'Lives '+count(f.lives)+'/6 · margins '+count(f.edges)+'/7'
const rigged=c=>c.f.line||c.f.top.filter(Boolean).length>=3||c.done('stage:mine')
export const replies=f=>f.answers.map((a,i)=>a<0?'':stories[i].answers[a][2])
export const waterInit=()=>({wet:false,page:-1,water:[],verb:-1,edges:0,lives:0,answers:[-1,-1,-1,-1,-1,-1],asking:-1,line:false,ship:false,read:false})
export function waterScene(c){
  const f=c.f
  if(f.asking>=0){
    const i=f.asking
    return stories[i].ask+' You can change your answer in the prompt box.'
  }
  if(f.page<0)return 'Under the boards the company are hanging at different depths in a sea lit from above by footlights. Nella has found seven pages in an old sea chest. “Put them in the right places and see what else they have to say.” '+totals(f)+'.'+(rigged(c)?' Nella can haul on one line per page.':' Three extra laughs or a rope will get Nella a line.')
  const p=pages[f.page],{pos,said}=recall(p,f.water)
  const board=waters.map((r,i)=>r+' · '+pos.flatMap((z,j)=>z===i?[cast[j]||p.thing]:[]).join(', ')).join(' / ')
  const tip=f.verb<0?'Pick a speaker, then a target. Each speaker gets one line. Arrows run from Mud up to Air.':subject(f.verb)+' '+verbs[f.verb][0]+' … '+verbs[f.verb][1]
  return [p.title+' · '+said.length+(said.length===1?' line':' lines')+' so far. '+tip,
    board,'Page · '+limits(p,pos,p.need),'Margin · '+limits(p,pos,p.extra),
    fits(pos,p.need)?'You can read the page now or try for the margin too.':said.length?'Spoken · '+said.map(i=>cast[i]||'Nella').join(', '):stories[f.page].line].join('\n\n')
}
function end(c){
  const f=c.f,i=f.page,p=pages[i],s=stories[i],{pos}=recall(p,f.water)
  c.log(s.read)
  if(fits(pos,p.extra)){
    c.log(s.margin)
    if(!(f.edges&(1<<i))){
      f.edges|=1<<i
      c.give('ink')
      if(f.edges===127){
        c.mark('margin','Read all seven margins under water')
        c.give('playhouseHook')
        c.log('Nella fishes out the pen used to write the marginal directions. There is enough ink left in it to colour half the harbour.')
      }
    }
  }
  if(i<6){
    if(!(f.lives&(1<<i))){
      f.lives|=1<<i
      c.xp('lore',2)
      c.log(cast[i]+' takes hold of the pen. New line · '+cast[i]+' '+verbs[i+6][0]+' … '+verbs[i+6][1])
      f.asking=i
      if(f.lives===63)c.mark('lives','Found six parts that nobody had written')
    }
  }else if(!f.ship){
    c.mark('afloat','Rolled a theatre right side up')
    f.ship=true
    c.give('playhouseHeel')
    c.log('Six of them, blinking in the late light, in a little line outside the stage door. Six people with a whole night in front of them and only one pair of shoes. They give the shoes to you.')
  }
  f.page=-1;f.water=[];f.verb=-1
}
function answer(c,add,i){
  const f=c.f
  stories[i].answers.forEach(([label,text,mood],n)=>{
    add('say'+n,label,{hours:0,hint:'Drawn to '+mood+' on the night off.'},()=>{
      c.log(text)
      f.answers[i]=n
      f.asking=-1
    })
  })
}
function menu(c,add){
  const f=c.f
  if(f.read){
    stories.slice(0,6).forEach((s,i)=>{
      if(f.lives&(1<<i)) add('talk'+i,'Talk to '+cast[i],{group:'Another reading',hours:0,hint:s.ask},()=>{
        c.log(s.read+((f.edges&(1<<i))?'\n\n'+s.margin:''))
        f.asking=i;f.read=false
      })
    })
    add('leave','Back to the pages',{hours:0},()=>{f.read=false;c.log('You close the book.')})
    return
  }
  pages.forEach((p,i)=>{
    const done=i===6?f.ship:f.lives&(1<<i)
    add('page'+i,(i===6?'Yacht':cast[i])+' · '+p.title+(f.edges&(1<<i)?' ★':done?' ✓':''),{
      hours:0,group:'The unwritten parts',hint:stories[i].line,disabled:i===6&&f.lives!==63?'Read all six other pages first.':''
    },()=>{
      f.page=i
      c.log(stories[i].line)
    })
  })
  if(!rigged(c)){
    const rig=()=>{f.line=true;c.log('Nella hauls away on the rope until you can hear the hinges of the big door singing.')}
    add('line','Rig Nella a line',{cost:{rope:1},hint:'One extra move on each page forever. The Copper Delve company can also supply it.'},rig)
    if(c.state.bag.stageTicket)add('ticket','Exchange a wagon ticket for a line',{cost:{stageTicket:1}},rig)
  }
  if(f.lives)add('read','Talk to the company',{hours:0,hint:'Reread a memory or change an answer.'},()=>{f.read=true;c.log('You knock at the edge of the page.')})
  add('surface','Come up to the stage',{hours:0},()=>{f.wet=false;c.log('You put your head up in the middle of an empty stage. The carpenter offers you a towel.')})
}
export function waterActions(c,add){
  const f=c.f,i=f.page
  if(f.asking>=0)return answer(c,add,f.asking)
  if(i<0)return menu(c,add)
  const p=pages[i],{pos,said}=recall(p,f.water)
  const note=(id,label,hint,fn)=>add(id,label,{group:'Prompt copy',hours:0,hint},fn)
  if(fits(pos,p.need))add('finish','Read the page'+(fits(pos,p.extra)?' and margin':''),{hint:'End this reading. You can repeat for the margin later.'},()=>end(c))
  if(f.verb<0){
    verbs.forEach(([word,hint],v)=>{
      if(said.includes(key(v))||v>=12&&!rigged(c)||v>=6&&v<12&&!(f.lives&(1<<(v-6))))return
      const targets=pos.flatMap((_,j)=>step(pos,v,j)?[cast[j]||p.thing]:[])
      add('verb'+v,subject(v)+' '+word+' …',{hours:0,group:v<6?'Original lines':'Improvisations',hint:hint+' '+targets.join(', '),disabled:targets.length?'':'No one in reach.'},()=>{
        f.verb=v
        c.log(subject(v)+' '+word+' …')
      })
    })
  }else{
    const v=f.verb
    pos.forEach((_,t)=>{
      const out=step(pos,v,t)
      if(!out)return
      const score=fits(out,p.need)?(fits(out,p.extra)?' · Page and margin':' · Page'):''
      add('noun'+t,words(p,v,t),{hint:changes(p,pos,out)+score,hours:0},()=>{
        f.water.push([v,t]);f.verb=-1
        c.log(words(p,v,t)+'. '+changes(p,pos,out))
      })
    })
    note('cancel','Choose another speaker','Keep all completed lines.',()=>{f.verb=-1;c.log('A little bubble goes up and bursts.')})
  }
  if(f.water.length){
    note('erase','Cut last line','Restore the speaker and all positions.',()=>{f.water.pop();f.verb=-1;c.log('The ink comes clean away.')})
    note('blank','Start page over','Clear all lines.',()=>{f.water=[];f.verb=-1;c.log(stories[i].line)})
  }
  note('waterhint','Ask Nella for a line','Reveal the next line of a reading that includes the margin.',()=>{
    const path=unpack(keys[i])
    let n=0
    while(n<f.water.length&&String(path[n])===String(f.water[n]))n++
    const back=f.water.length-n
    c.log((back?'“Cut the last '+back+'.” ':'')+'From the start · '+linesFor(p,path.slice(0,n+1)))
  })
  note('review','Read the directions','Review the scene and lines so far.',()=>{
    c.log(stories[i].line+(f.water.length?'\n\n'+linesFor(p,f.water):''))
  })
  note('close','Put the page back','Discard this attempt.',()=>{f.page=-1;f.water=[];f.verb=-1;c.log('Nella waits with the others open.')})
}
export function down(c,add){
  add('wet','Open the prompt box',{hours:0,group:'After the applause',hint:'Reach into the sea under the stage. '+totals(c.f)},()=>{
    c.f.wet=true
    c.log('You go under on a creaking ladder. The sea turns out to be quite dry. At the bottom there are six people sitting in six little pools of light. “Try and say something,” says Nella to one of them. The man opens his mouth and an entire sentence comes out, all joined up, in ink.')
  })
}
export const through=keys.map((code,i)=>['playhouse:page'+i,...unpack(code).flatMap(([v,t])=>['playhouse:verb'+v,'playhouse:noun'+t]),'playhouse:finish',...(i<6?['playhouse:say0']:[])])
