// A cam repeats four strokes. A punch overrides a single stroke for one lap.
// Work only on small local copies. Trial runs and the real run share the same interpreter.
const strokes={
  p:['Pump','Add air before the stroke.'],
  d:['Drain','Clear two marks of water, up to six.'],
  r:['Ring','Put the call through on a knock, with at least two marks clear.'],
  w:['Write','Copy a word into wax with at least two marks clear.'],
  b:['Bottle','Store a breath for Ames with at least two marks clear.'],
  h:['Hush','Turn off the monitor and save the cost of this stroke.']
}
const word=k=>strokes[k]?.[0]||'—'
const targets=[[0,0,0],[2,4,3],[4,3,2]]
const needs=[6,4,6]
const headings=['Obtain a connection','Answer from the tank','Take out the minute']
const captions=['“Can you hear me?”','“May I have somebody other than the usual person?”','“My sister has had enough, I think.”']
const clear=f=>{f.cam='';f.holes={};f.edit=0;f.select=0;f.cutting=false}
const caps=(f,c)=>({
  air:4+(f.sentence==='shift'?2:0)+(f.glass?1:0),
  pump:4+(f.order==='hands'||f.aid==='m'?1:0),
  dry:f.order==='safe'?2:0,
  punches:1+(f.order==='house'||f.aid==='s'?1:0)+(f.rogue?1:0),
  brake:f.sentence==='life'||f.aid==='n',
  cap:f.sentence==='shift'?9:7,
  stop:f.order==='shut',
  ear:c.trait('focus')+c.rank('craft')>=4
})
const row=(f,i)=>[...f.cam].map((k,j)=>f.holes[i*4+j]||k).join('')
const inrow=(f,i)=>[0,1,2,3].filter(j=>f.holes[i*4+j]).length
const mod=(k,i,s)=>[...s.slice(0,i),k,...s.slice(i+1)].join('')
const code=s=>[...s].map(word).join(' · ')
const symbols='①②③④'
export function run(f,opts){
  const {air,pump,dry,brake,cap,stop}=opts
  const n=f.visit
  let a=air,d=dry,w=0,b=0,h=0,err='',saved=false
  const reports=[]
  for(let i=0;i<3;i++){
    if(i&&n===1)d=Math.max(0,d-2)
    let hit=false,trace=[]
    const goal=targets[n][i]
    for(const [j,k] of [...row(f,i)].entries()){
      let good=false
      if(k==='p')a=Math.min(cap,a+pump)
      if(k!=='h'){
        if(a)a--
        else if(brake&&!saved)saved=true
        else err||='Out of air on lap '+(i+1)+', stroke '+(j+1)+'. Pump sooner or use Hush.'
      }
      if(k==='d')d=Math.min(6,d+2)
      if(k==='h')h++
      if(k==='w'&&d>=2){w++;good=true}
      if(k==='b'&&d>=2){b++;good=true}
      if(k==='r'&&d>=2&&(!goal||goal===j+1)){hit=true;good=true}
      trace.push((f.holes[i*4+j]?'*':'')+word(k)+('rwb'.includes(k)?good?' ✓':' ×':'')+' '+a+'/'+d)
      // With the master's stop, a completed third call can end the run early.
      if(stop&&i===2&&hit&&d>=needs[n]&&(n!==2||Math.max(w,b,h)>=3)&&a===0)break
    }
    if(!hit)err||='No answer on lap '+(i+1)+'. Ring '+(goal?'on stroke '+goal:'once')+' with at least two marks clear.'
    reports.push((i+1)+'. '+trace.join(' → ')+(hit?'':' · missed'))
  }
  if(d<needs[n])err||='Clear '+needs[n]+' marks by the end. You have '+d+'.'
  if(n===2&&Math.max(w,b,h)<3)err||='For an ending, collect three breaths, three words or three silences.'
  return {w,b,h,err,reports,saved}
}
const count=r=>'Breaths '+r.b+' · words '+r.w+' · silences '+r.h
const orders={
  same:'The live tap relays unguarded conversation into the theatre. Two silences in a visit foil it.',
  safe:'The new drain starts at two clear.',
  house:'The seized pedal gives a second punch on every lap.',
  shut:'At zero air after the last goal, the master stop can skip the remaining strokes.',
  hands:'Canary and one of the hands operate the big pump for you.'
}
const bonus={
  n:'One automatic brake catches the first stroke without air.',
  m:'Em lends a pump with an extra point of air.',
  s:'Sid works a second punch on each lap.'
}
const help={
  n:'“Once I’ve got my hand on it I shan’t be able to talk. So that’s all right.”',
  m:'You hear the pump start. Like any piece of work she has done all her life this appears to require no effort at all on Em’s part.',
  s:'“The right foot this time,” Sid says. He sets the pedal on a strip of the prison carpet so it won’t creep.'
}
const names={n:'Nell',m:'Em',s:'Sid'}
const free={hours:0,group:'Cam wheel'}
const rowhint=(f,n)=>'Lap '+(n+1)+' · '+code(row(f,n))
function goals(f,o){
  const n=f.visit
  return 'Air '+o.air+'/'+o.cap+' · Pump +'+o.pump+' · '+o.dry+' clear · '+o.punches+' punch'+(o.punches===1?'':'es')+' per lap'+(o.brake?' · one free brake':'')+'.\n\n'+
    'Repeat four strokes three times. Every stroke except Hush costs one air. Pump fills first. Drain clears two. Ring, Write and Bottle need two clear. '+
    (n?'Ring on stroke '+targets[n].join(', then ')+' in successive laps. ':'Ring at least once each lap. ')+
    (n===1?'Two marks flood back between laps. ':'')+'Finish with '+needs[n]+' clear. '+
    (n===2?'Three breaths to go on living, three words for sworn evidence or three silences to let him go.':
      'Optional pairs — two words save evidence, two breaths save a gift, two silences let Ames speak privately.')
}
function wheel(c,add){
  const f=c.f,o=caps(f,c),n=f.visit
  if(f.cam.length<4||f.edit){
    for(const [k,[label,hint]] of Object.entries(strokes)){
      const j=f.edit-1
      const patch=j>=0&&f.select
      add('stroke'+k,label,{...free,hint:k==='p'?'Add '+o.pump+' air before paying one. Cap '+o.cap+'.':hint},()=>{
        if(patch){
          const slot=(f.select-1)*4+j
          if(k===f.cam[j])delete f.holes[slot]
          else f.holes[slot]=k
          c.log('Lap '+f.select+', stroke '+(j+1)+' · '+label+'.')
        }else{
          if(j>=0)f.cam=mod(k,j,f.cam)
          else f.cam+=k
          c.log('Wheel · '+code(f.cam)+'.')
        }
        f.edit=0
      })
    }
    if(f.edit)add('cancel','Leave the stroke as it was',free,()=>{f.edit=0;c.log('The chisel stays in its loop.')})
    else if(f.cam)add('back','Remove last stroke',free,()=>{f.cam=f.cam.slice(0,-1);c.log('One notch back.')})
  }else{
    const i=f.select-1
    const test=run(f,o)
    for(let j=0;j<4;j++){
      const here=f.holes[i*4+j]
      add('edit'+(j+1),symbols[j]+' '+word(here||f.cam[j])+(here?' *':''),{hours:0,group:i>=0?'Punch lap '+f.select:'Change every lap',
        hint:i<0?'Replace the base stroke. Punches stay fixed.':'Select “'+word(f.cam[j])+'” to use the base stroke.',
        disabled:i>=0&&!here&&inrow(f,i)>=o.punches?'No more punches on this lap. Restore another stroke first.':''},()=>{
        f.edit=j+1;c.log('Set stroke '+(j+1)+(i<0?' on the cam.':' on lap '+f.select+' only.'))
      })
    }
    for(let j=0;j<3;j++)if(j!==i)add('lap'+(j+1),'Punch lap '+(j+1),{...free,hint:rowhint(f,j)+'. Change one stroke here only.'},()=>{
      f.select=j+1;c.log('Lap '+(j+1)+'. Punches here leave the cam intact.')
    })
    if(i>=0)add('base','Change the base cam',free,()=>{f.select=0;c.log('You swing the chisel round to the cam.')})
    add('roll','Run the minute',{group:'Live connection',hours:1,disabled:test.err,
      hint:n===2?'Lock this run and choose the outcome.':'Lock this run and open the line. '+count(test)+'.'},()=>commit(c,test))
    if(n>0&&f.jig&&targets[n].some((at,i)=>row(f,i)[at-1]!=='r'))add('auto','Punch all three knocks',{...free,
      hint:'Use Nell’s jig. Removes earlier punches, then sets Ring on every knock.'},()=>{
      f.holes={}
      targets[n].forEach((at,i)=>{if(f.cam[at-1]!=='r')f.holes[i*4+at-1]='r'})
      c.log('Nell tips the jig one way to listen, the other way to strike. Three small curls of metal collect on her thumb.')
    })
    if(!test.err&&n===2)add('sample','Read the possible endings',{...free,hint:'No commitment.'},()=>{
      const preview={...f,gift:f.gift+(test.b>=2),proof:f.proof+(test.w>=2),quiet:f.quiet+(test.h>=2)}
      c.log(choices(preview,test).map(x=>x[1]+'. '+x[2]).join('\n\n'))
    })
  }
  if(!f.edit){
    if(!f.cam||f.cam.length===4&&run(f,o).err){
      add('advice','Ask the old operator for a starting pattern',{hours:0,group:'Cam tools',hint:'A worked hint for this visit. Leave your wheel intact.'},()=>{
        c.log([
          '“I give him a lungful, then I let a little water out. He’ll be able to hear you now, so ring. You could use the last stroke to write something down. Or put a bit of his breath away for later.”',
          '“Water keeps coming in. Drain twice, pump, do what you like with the last stroke. Then punch the knocks over the top. Ring in the second place on the first lap, the fourth on the second and the third on the last.”',
          '“Start with Drain and Pump and give the rest to what you want for him. Two Bottles, for instance, to carry him about. Then punch a Ring on each lap, moving left. Fourth place first, third place second, second place last.”'
        ][n])
      })
    }
    if(f.cam)add('wipe','Clear the wheel and punches',{hours:0,group:'Cam tools'},()=>{clear(f);f.cutting=true;c.log('The soft brass takes the flat of your thumb.')})
    add('stop','Step away from the wheel',{hours:0,group:'Cam tools',hint:'Keep the wheel and punches.'},()=>{f.cutting=false;c.log('The needle rides the smooth edge, going round without entering the groove.')})
  }
}
function allies(c,add){
  const f=c.f,o=caps(f,c)
  if(!f.jig){
    const bench=f.sentence==='free'||f.sentence==='owner'||c.done('disgrace:choir')
    add('jig','Make a jig for the knocks',{group:'Workshop',hours:bench?1:3,cost:bench?{}:{iron:1},
      hint:'Automatically punch the three Ring strokes on visits two and three. Free with Nell’s cutting bench, the inheritance or a rogues’ choir.'},()=>{
      f.jig=true;c.log(bench?'A strip of soft brass, a steady hand and a bench of your very own. The jig walks round the edge of a record, tapping whenever the speaker knocks.':'A bent strip of iron to carry the rhythm of the knock from the pipe to the wheel.')
    })
  }
  for(const p of Object.keys(help)){
    if(f.aid===p||f.lost.includes(p)||f.order==='house'&&p==='s'||f.order==='hands'&&p==='m'||f.order==='shut'&&p==='m'||f.sentence==='life'&&p==='n')continue
    add('help'+p,'Ask '+names[p]+' for a hand',{group:'One assistant',hours:0,
      hint:bonus[p]+(f.aid?' Replaces '+names[f.aid]+'.':''),
      disabled:Object.keys(f.holes).length&&f.aid==='s'?'Clear the punched wheel before changing the pianist.':''},()=>{
      f.aid=p;c.log(help[p])
    })
  }
  if(!f.glass){
    const lung=c.state.bag.afterLung,abridge=c.state.bag.afterMinute
    const pro=o.ear||lung||abridge
    add('air','Fit a starter lung',{group:'Workshop',hours:pro?1:3,cost:pro?{}:{cloth:1,oil:1},
      hint:'Permanent +1 starting air. Free with craft + focus 4 or either a Spare breath or a Minute in a bottle from Aul. Keep your goods.'},()=>{
      f.glass=true;c.log(lung||abridge?'The little device from Cough Market reminds the lungs to breathe.':'The first thing you discover about making a lung is how very small one is when the wind goes out of it.')
    })
  }
  if(!f.rogue&&(c.done('disgrace:choir')||c.state.bag.disTail||c.state.bag.disVole)){
    add('rogue','Give the fourth pedal a false name',{group:'Workshop',hours:1,
      hint:'The rogues’ choir, Wagtail or the heart under the coat lends an extra punch every lap.'},()=>{
      f.rogue=true;c.log('It was connected to the timekeeper’s office. You send an excellent impression of the timekeeper home with a cold.')
    })
  }
}
function commit(c,r){
  const f=c.f,n=f.visit
  f.proof+=r.w>=2?1:0;f.gift+=r.b>=2?1:0;f.quiet+=r.h>=2?1:0
  // The tap records the opening of the call. The operator can still
  // shield the reply, even if the first half is already in circulation.
  f.live=f.order==='same'&&!f.silence&&r.h<2
  if(f.live)f.leaks++
  clear(f)
  f.answer=true
  c.xp('craft',2)
  if(n===0){
    c.mark('inside','Found a man inside a minute')
    c.log('“Who’s there? Have I got the office?”\n\nThere’s a man standing in water to the waist in a tank that was broken up for scrap six years ago. You can hear him searching his pockets.\n\n“Now this is a complaint concerning the use of my voice without my consent. I appreciate the irony. Could you tell me why I must say STOP for an hour every morning?”')
  }else if(n===1){
    c.log('“Who’s the woman on the other end? For seven years I’ve heard her breathe in. That’s all. I thought she might have something to say if only I’d give her the chance.”\n\nThen he calls her by the name he used when they were very little, a name you have not heard on a single one of the records.')
    if(f.proof)c.log('In the soft wax of the machine you find a word a little way below the sound of the chairs. Please. He said it straight away.')
  }else{
    f.run={b:r.b,w:r.w,h:r.h}
    c.log('“I should tell you I’ve had quite a good life in here since you came. There’s no time to think about the weather or what one ought to have been. I’d sooner have a miserable old life with all that in it, though.”\n\nThe water parts. You can take him out through any of the open mouths of the machine.')
  }
  if(r.h>=2)c.log(['Off the monitor he asks if Sid has anybody to eat with.','Off the monitor he tells you that when he was twelve he wanted to be a man who came to mend clocks.','Off the monitor he asks you to keep an ear out for somebody else in the line. “Sounds like a lot of feet.”'][n])
  else if(f.order==='same'&&!f.silence)c.log('From the theatre a small, delighted rustling of programmes.')
}
const answers = [
  [
    ['truth','Tell him about Nell’s sentence','One visit with evidence will suffice to prosecute the borough.',
      'A long effort at swallowing. “I’m being used as a stick. The curious thing is that I’d rather it was me than another stick.”'],
    ['lie','Say the house is full','Let him believe he still has an audience. Preserve a marketable copy of the performance.',
      '“How many left standing? I could tell from the way they breathed, sometimes. How much room they had to expand.” He begins to make the little preparatory movements of the face.'],
    ['work','Ask him about the work','Learn how to stop the machine. +1 starting air on later visits, as for fitting a lung.',
      '“Wait till you hear me taking a breath. Pinch the thin pipe then. Sometimes when I was washing my hair under the tap on the landing I’d do that just to hear them complain downstairs.”']
  ],[
    ['nell','Connect him to Nell','Let her choose whether to speak. Repairs a broken confidence with her.',
      'The two needles go round and round together. At last she says, “I’ve got a scar on my knee you don’t know about.” He asks how. She says she fell over in the yard. He says, “Oh.”'],
    ['sid','Give Sid the mouthpiece','A visit for his husband. Repairs a broken confidence with him.',
      '“Someone keeps stealing the door knocker,” Sid says. “The first time I put it straight back and this time I thought I’d leave it off.” Ames wants to know how he got it back. The conversation lasts the better part of their minute.'],
    ['em','Find their mother','Give Em a chance to answer him. Repairs a broken confidence with her.',
      'She asks, “I didn’t come and see you, did I? When you were out on the yard.” He says he couldn’t have told her then and couldn’t tell her now. It is the first question you have heard Em ask to which she hasn’t known the answer.'],
    ['none','Cover the mouthpiece','Keep this part of his life his own. Counts as a private conversation.',
      'You slide the cover across. Once a finger catches the wire by accident and you hear the sound of an unselfconscious human yawn.']
  ]
]
function choices(f,r){
  const menu=[]
  if(r.b>=3)menu.push(['walk','Offer him a travelling lung','Let him see the country. A permanent companion with his own itinerary.',
    'You unclip a long dark flask. It weighs as much as a very small dog. “That’s it then,” Ames says. “Have you got anything in particular that you’d like to do today?”'])
  if(r.w>=3)menu.push(['witness','Seat him in the Court of Appeal','He stays on the exchange as a witness. Open a public inquiry and secure the right to reply.',
    'You put a new ribbon in the typewriter in the hearing room. A little hand on a spring writes the words I OBJECT. It backs up with difficulty and puts a great many lines under the second word.'])
  if(r.h>=3)menu.push(['let','Give him back the end of the minute','Let his voice die with him. The household will have a funeral.'+(f.leaks?' Earlier broadcasts are still in circulation.':''),
    'You promise nobody will ever make him do anything again. He says he’d like to have heard a little music going out. You offer to fetch Sid but he has already gone.'])
  if(f.gift>=2&&f.quiet>=1&&f.proof>=1&&r.b>=1)menu.push(['own','Put the switch in his hands','He goes into business on his own in the vacant hour. Private calls and the right to reply.',
    'A small exploratory pressure against your hand. Then he has the lever. He rings off without saying a word and five minutes later, when everybody’s back is turned, calls up to say he’s forgotten the number of the office.'])
  return menu
}
function answer(c,add){
  const f=c.f,n=f.visit
  const menu=n===2?choices(f,f.run):answers[n]
  for(const [id,label,hint,reply] of menu){
    const warning=n===1&&f.live&&id!=='none'?' The theatre will hear both sides.':''
    add('reply'+id,label,{group:n===2?'Last words':'Speak to Ames',hint:hint+warning,hours:0},()=>{
      c.log(reply)
      f.answer=false
      if(!n){f.told=id;if(id==='work')f.glass=true;if(id==='lie')c.give('confessionBootleg')}
      if(n===1){
        f.friend=id
        if(id==='none')f.quiet++
        else if(f.live){
          f.onAir=id
          c.log(({nell:'Someone in the second row asks to see the scar.',sid:'They get the sound of the knocker by hitting the back of a seat with a shoe.',em:'Em hears the applause. “Did you get that all right up the back?”'})[id])
        }
        const p=id[0]==='e'?'m':id[0]
        if(id!=='none'&&f.lost.includes(p)){
          f.lost=f.lost.filter(k=>k!==p); f.leave.push(p)
          c.log('They agree you can use the private records. Whatever else happens, they owe you that.')
        }
      }
      f.visit++
      if(n===2){
        f.end=id;c.mark(id,label);c.give('confessionEar')
        if(id==='walk')c.give('confessionLung')
        if(f.proof>=2)c.give('confessionPlease')
        c.xp('heart',3)
        c.log('The clerk gives you the operator’s earpiece. He’s got his coat on and holds an umbrella, but for a long time he makes no move towards the door. There is an awful lot of space in the building without the sound of Ames going round and round.\n\nOn the roof of the laundry a table is being laid.')
        c.move('confessionRoof')
      }
    })
  }
}
export function pipe(c,add){
  const f=c.f
  if(f.end){
    add('roof','Go up to the roof',{hours:0},()=>{c.move('confessionRoof');c.log('You take the stairs two at a time.')})
  }else if(f.answer)answer(c,add)
  else if(f.cutting)wheel(c,add)
  else{
    add('cam',f.cam?'Resume the cam':'Cut a four-stroke cam',{...free,hint:'Dry runs are free. Nothing changes until you run the minute.'},()=>{
      f.cutting=true;c.log('You can see the whole of the minute reflected in a curved strip of brass. Three turns round the wheel.')
    })
    allies(c,add)
  }
  if(!f.cutting)add('up','Climb to the exchange',{hours:0,group:'Leave'},()=>{c.move('confessionRoom');c.log('On the landing you can hear the birds disputing possession of a single length of gutter.')})
}
export function pipeScene(c){
  const f=c.f,n=f.visit
  if(f.end)return 'The great cam is at rest. Above you somebody drags a chair over the tiles.'
  const o=caps(f,c)
  if(f.answer)return ['“Why do you make me say STOP?”','“Can you put me through?”','“It’s a funny thing wanting to be old.”'][n]+(n===2?' '+count(f.run)+'. Any choice here is final.':'')
  const state=headings[n]+' · '+captions[n]
  if(!f.cutting)return state+'\n\nThe court can keep a moment of your life in brass and use it to punish somebody. It can’t tell whether you’re still in it. Three connections will let you speak to Ames, pass on a message, then decide his future. '+(f.silence&&f.order==='same'?'The workers have stopped the monitor.':orders[f.order])+
    (f.aid?' '+bonus[f.aid]:'')+'\n\n'+goals(f,o)+(n?'\n\nSaved visits · evidence '+f.proof+', gifts '+f.gift+', private '+f.quiet+'. A business of his own needs two gifts, one evidence, one private talk and a last breath.':'')
  const base=goals(f,o)+'\n\n'+(f.edit?'Replace stroke '+f.edit+(f.select?' on lap '+f.select:' everywhere')+' · ':f.cam.length<4?'Set stroke '+(f.cam.length+1)+' · ':'Wheel · ')+code(f.cam)
  if(f.cam.length<4)return base
  const r=run(f,o)
  return base+'\n\nDry run · air/clear after each stroke. * marks a punch.\n'+r.reports.join('\n')+'\n'+count(r)+(r.saved?' · brake used':'')+'. '+(r.err||'Ready to run.')
}
