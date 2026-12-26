import {blank,room,crew,paths,fire,start,shots,notes,planText,inFrame,score,out,damage} from './fire.mjs'
import {photos,count} from './lantern.mjs'
export const caseFile=()=>({retake:null,witness:0,lastFire:-1,document:null,revision:-1})
const available=(f,n)=>Boolean(f.lit&(3<<(2*n)))
function assessment(c){
  const f=c.f,r=f.retake.reels,seen=score(r),burn=r.map((_,i)=>damage(r,i))
  const guard=burn.map((_,i)=>Number(f.friends[i])+Number(Boolean(c.state.flags.playhouse?.double)))
  const exposed=seen.map((v,i)=>available(f,i)&&v)
  return {r,seen,burn,guard,exposed,win:out(r)&&burn.every((xs,i)=>xs.length<=guard[i])}
}
const back=(c,add)=>add('returndesk','Return to the booking desk',{hours:0,group:'Projection booth',hint:'Keep the three strips on file.'},()=>{c.f.menu='desk';c.log('You take down the white sheet. The theatre is still there in outline, a little cleaner than the rest of the wall.')})
const read=f=>f.retake.reels.map((r,i)=>crew[i]+' · '+[start[i],...r].map(v=>room[v]).join(' → ')).join('\n')
function progress(c){
  const f=c.f,{r,seen,burn,guard,win}=assessment(c),who=f.retake.who,j=r[who].length,here=inFrame(r,j)
  return [(win?'Ready to project. ':'')+'Get all three to the Roof by frame 9. A stopped actor holds position. Each keeps a separate strip. Switch freely.',
    crew[who]+' at '+room[here[who]]+' · '+j+'/9. '+(j<9?'Fire next in '+room[fire[j+1]]+'.':'Cut back or switch players.'),
    r.map((v,i)=>crew[i]+' '+v.length+'/9 · '+(v.length?v.map(x=>room[x]).join(' → '):'stays in '+room[start[i]])+(burn[i].length?' · fire on '+burn[i].join(', '):'')+(guard[i]?' · protected for '+guard[i]:'')).join('\n'),
    shots.map((s,i)=>(f.witness&(1<<i)?'★ ':'')+(!available(f,i)?'Unlit · ':seen[i]?'✓ '+seen[i]+' · ':'… ')+planText(s)).join('\n'),
    '✓ marks a shot in this take, ★ a witness already kept. Project to keep the lit shots.'].join('\n\n')
}
const paper=[
 ['Exhibit the whole strip','Name the owners. Your original plays can call the street into the house. Add fire once on any line.',
  'Dobbin carries the lamp to the top of the seventh stair and sets it on the sill of the Insurance Office. There is barely room for the name of her father on the wall beyond. The next morning somebody has written it again underneath, much smaller, with a date of birth and a date of resignation. At the bottom, where the signature of the witness ought to go, Dobbin has printed her whole hand.'],
 ['Keep the girl out of it','Give Dobbin the last scene. Your original plays can keep a line in reserve. Add grief once on any line.',
  'You sit side by side with your backs against the cellar door and scrape her off the glass. She asks to do the last one herself. After that the whole affair is an ordinary accident with some bad wiring and a very wet lamp. When she is ready you take her by the elbow and walk her up to daylight. There is nobody waiting to ask her what it was like.'],
 ['Teach the trick in public','Expose how to make a fire. Your original plays can show the strings. Add wit once on any line.',
  'Seven children with pieces of orange peel, a bowl of water and a cracked pane of glass. After an hour each has a working theatre. By nightfall every house in the city appears to be burning to the ground. The Insurance Office, having sent out a man to every one of these fires, is obliged to interview a great many children about their experience of incendiaries. Dobbin goes with them as interpreter.']
]
export const bias=i=>[2,1,0][i]
export function caseScene(c){
  if(c.f.menu==='inquest')return 'Dobbin would like you to cut the last scene with her. This decision will stay in the company books.'
  if(c.f.menu==='reels')return progress(c)
}
function uncover(c){
  c.f.menu='inquest'
  c.log('Dobbin hangs the six pictures one behind the next. Six girls, six different sizes, going through the same little door. “The Insurance Office paid for a demonstration once a year. They taught me to trip the catch and wait for the man with the hat. They hung up new curtains in the morning. I used to think my father owned the fire.”')
  c.log('The white sheet is buckling. You run to the lamp but the heat is coming from the screen.\n\n“The last time it got out. I can tell you now how far along the ladder ought to go. I can tell you the names of the men in the boxes. I can’t tell you who was on the end of the ladder that came through the door.”\n\nShe puts the two ladders up against the light. They fit. One was a reflection of the other. It was your hand on the other side of the glass, tripping the catch from outside. You were the fourth person.')
}
function project(c){
  const f=c.f,{exposed,r}=assessment(c),all=exposed.every(Boolean)
  c.log('The three of them lean over the parapet. This time you can see the shape of the black room inside the white smoke. '+exposed.filter(Boolean).length+' windows lit.')
  let fresh=0
  exposed.forEach((b,i)=>{
    if(!b||f.witness&(1<<i))return
    f.witness|=1<<i;fresh++
    c.log('Frame '+b+' · '+shots[i][3]+'\n\n'+shots[i][5])
  })
  if(fresh){c.xp('lore',fresh);c.give('coin',3*fresh)}
  if(c.mark('rescue','Got three players out of a burning picture')){
    c.give('stageSplice')
    c.log('“Seven pages,” Dobbin says, showing you a bundle of white paper. “One for the title and the rest for the play.” You can now write original work at the desk.')
  }
  if(all&&c.mark('single','Made the second rescue in a single take')){
    c.give('stageCarbon')
    c.log('One unbroken strip of warm, curling smoke. Keep it away from the face until it has cooled a little.')
  }
  if(f.witness===63&&f.lastFire<0)uncover(c)
}
function choose(c,add){
  paper.forEach(([label,hint,text],i)=>add('verdict'+i,label,{hint},()=>{
    const f=c.f
    f.lastFire=i;f.menu='desk';f.lecture=true
    c.mark('verdict'+i,label)
    c.log(text+'\n\nOne more name goes on the bill, written very slowly in a child’s first round hand. “I should like,” says Dobbin, “to play somebody my own age.”\n\nFind her play Eleven on Thursday at the writing table. She can take both parts in any original now.')
  }))
}
export function reboot(c){
  c.f.menu='reels'
  if(c.f.retake)return c.log('Three reels go onto the axle. “Take it from the top?”')
  c.f.retake=blank()
  c.log('There’s a little notch in the metal of the lamp, where it has been opened with a penknife. Dobbin fits three handles to it. “I’ve got the night of the fire on here three times. You’ll have to wind each of them on separately. Get them all to the roof. I want to see who else is inside.”')
  c.log('Light at least one screen in a town to see through its window. The numbers are frames, counted from one. Keep the named people in place for one frame in that range. Finish all three on the Roof. You can replay for the rest. No burn is safe unless a friend or a double photograph covers it.')
}
export function onFire(c,add){
  const f=c.f
  back(c,add)
  if(f.menu==='inquest')return choose(c,add)
  const {r,guard,win}=assessment(c),who=f.retake.who,j=r[who].length,here=inFrame(r,j)[who]
  const opt=(id,label,group,hint,fn)=>add(id,label,{hours:0,group,hint},fn)
  if(win)add('rescue','Run the three pictures',{group:'Projection booth',hint:'Bank every lit witness in position. Keep all three strips. 3 coin per new witness.'},()=>project(c))
  if(j<9){
    const moves=[...paths[here],here]
    if(photos(c)&&!r[who].some((x,n)=>x!==(r[who][n-1]??start[who])&&!paths[r[who][n-1]??start[who]].includes(x))){
      // A night photograph allows a single dissolve on each strip.
      room.forEach((_,i)=>{if(!moves.includes(i))moves.push(i)})
    }
    moves.forEach(t=>{
      const draft=r.map((v,i)=>i===who?[...v,t]:v)
      const active=score(draft).flatMap((frame,i)=>frame===j+1&&available(f,i)?[shots[i][3]]:[])
      const jump=here!==t&&!paths[here].includes(t)
      const hint=(fire[j+1]===t?'Fire! ':'')+(active.length?'In frame · '+active.join(', '):'Others · '+inFrame(r,j+1).flatMap((v,i)=>i===who?[]:[crew[i]+' in '+room[v]]).join(', '))
      opt('frame'+t,(here===t?'Stay in ':jump?'Dissolve to ':'To ')+room[t],crew[who]+' · frame '+(j+1),hint,()=>{
        r[who].push(t)
        c.log('Frame '+(j+1)+' · '+inFrame(r,j+1).map((v,i)=>crew[i]+' in '+room[v]).join(', ')+'. '+(fire[j+1]===t?'The edge of the picture curls.':''))
      })
    })
  }
  crew.forEach((name,k)=>{
    if(k===who)return
    opt('reel'+k,'Wind '+name,'Three strips',r[k].length+'/9 frames. Others keep their positions.',()=>{f.retake.who=k;c.log(read(f))})
  })
  if(j)opt('cutframe','Cut one frame','Three strips','Take back the last move for '+crew[who]+'.',()=>{r[who].pop();c.log(read(f))})
  if(j>1)opt('cutroll','Clear this strip','Three strips','Remove every move for '+crew[who]+'.',()=>{r[who]=[];c.log(read(f))})
  opt('watch','Read all three strips','Three strips','See paths, all fire rooms and safe crossings.',()=>{
    c.log(read(f)+'\n\nFire · '+fire.slice(1).map((x,i)=>(i+1)+' '+room[x]).join(', ')+'\n\nSafe crossings · '+crew.map((name,i)=>name+' '+guard[i]).join(', ')+'. Friendship gives that player one. A double exposure gives everyone one. A night photograph gives each one dissolve anywhere.')
  })
  opt('promptframe','Ask for a mark','Three strips','See another move of a complete take.',()=>{
    let k=0
    while(k<j&&+notes[who][k+1]===r[who][k])k++
    c.log(crew[who]+' from the first move · '+notes[who].slice(1,k+2).split('').map(x=>room[+x]).join(' → '))
  })
  if(f.witness)opt('evidence','See the evidence','Projection booth','Reread the recovered scenes.',()=>{
    shots.forEach((s,i)=>{if(f.witness&(1<<i))c.log(s[3]+'\n\n'+s[5])})
  })
  if(f.witness===63&&f.lastFire<0)opt('hear','See the last picture','Projection booth','Hear Dobbin out.',()=>uncover(c))
}
export const take=notes.map((s,i)=>[...(i?['stage:reel'+i]:[]),...s.slice(1).split('').map(x=>'stage:frame'+x)])
