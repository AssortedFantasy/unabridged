// The city has no world tick. Read whole days lazily at its own gate. A single
// counter per district stores the length of its story, never a day-by-day log.
const districts={
  R:{name:'The railway',flight:'shift',ask:'A train in every four consecutive hours.',yield:'one coin per train, up to six',
    story:[
      'A single lamp comes swinging along the viaduct. Nap is in the cab. Nine sits on the cowcatcher, solemnly beating the drum to warn the cattle off the line.',
      'For forty years the little shops at the stations sold nothing but newspapers announcing the end of the world. This morning there are peaches on the counter.',
      'They put a sleeper car on the last train of the day for people who like to fall asleep on the way home. It goes round all night.',
    ],off:'A woman sits watching a signal at the end of an empty line. Her lunch has gone cold in its tin.'},
  L:{name:'The post',flight:'letter',ask:'Two different Ls, one just before a train, one just after.',yield:'one ink per pair of Ls',
    story:[
      'The bride gets a letter from herself at eight years old. After some thought she encloses the wedding photograph and a stamp for a second reply.',
      'The groom asks for a little house at the other end of the line. It gives the postman something to do.',
      'A flood of invitations. They have decided to go through the whole ceremony again. This time everybody will be there in person.',
    ],off:'There are bags piled against the sorting office windows. Dark hands feel along the seams.'},
  S:{name:'The schools',flight:'milk',ask:'An S right after a train and an S right after a letter.',yield:'two Heart experience',
    story:[
      'Classes begin on the platform. Children sit in a row with their heels going back and forth over the edge. Their first task is to finish a sentence begun before the fall.',
      'The children are all taller than their teachers. To keep some of the old order they have taken to wearing their hats on their knees.',
      'One of the old bus songs is now the national anthem. The minister for schools gets as far as the verse about the driver’s liver and has to sit down.',
    ],off:'Children follow the train on foot as far as the iron bridge. Beyond it the streets have no names yet.'},
  W:{name:'An ocean',flight:'split',ask:'Three Ws in a row.',yield:'two fish and one salt',
    story:[
      'On the ground floor of a tenement on Pig Lane a tap begins to run. It runs for three hundred years. By the time the water reaches the attics it has learned to break into surf.',
      'The whale has found the deep channel between the warehouses. From the bridge you can see the white scars on her back. They spell out the words of a song you know.',
      'She has a calf. They follow the lighted windows up the coast. In every one a lamp goes out, then comes on again behind them.',
    ],off:'Three separate sounds, knocking about in a dry place. A wet mark under the door.'},
  '.':{name:'Night',flight:'town',ask:'Two dark hours together.',yield:'six health',
    story:[
      'Someone in the city has a dream. Nobody remembers how to do it. A reporter sits on the edge of the bed until daylight asking what the man saw.',
      'The sleeping sickness has reached the port. They have appointed a deputy mayor to govern in dreams. It is the same person, lying down.',
      'The first entirely new street appears. It has no foundations and hangs on into the day by the tips of its chimneys. People are already moving in.',
    ],off:'Nobody sleeps. In every house the same hand turns down the same corner of the sheet and the bed stays empty.'},
}
const cycle='RLSW.'
const clock=(i)=>((i+12)%12)
const ready=(f,k)=>!!f.landed[districts[k].flight]
const list=f=>[...cycle].filter(k=>ready(f,k))
const numbered=Array.from({length:12},(_,i)=>i)
const format=(s)=>[s.slice(0,4),s.slice(4,8),s.slice(8)].join(' ')
const days=(c,t)=>Math.min(3,Math.floor((c.hour-t.since)/24))
function read(s){
  const at=i=>s[clock(i)]
  const before=numbered.filter(i=>at(i)==='L'&&at(i+1)==='R')
  const after=numbered.filter(i=>at(i)==='L'&&at(i-1)==='R')
  const both=s+s
  return {
    R:numbered.every(i=>both.slice(i,i+4).includes('R')),
    L:before.some(i=>after.some(j=>i!==j)),
    S:both.includes('RS')&&both.includes('LS'),
    W:both.includes('WWW'),
    '.':both.includes('..'),
  }
}
const total=(p,k)=>[...p].filter(ch=>ch===k).length
function award(c,k,n,s){
  if(k==='R')c.give('coin',n*Math.min(6,total(s,k)))
  if(k==='L')c.give('ink',n*Math.floor(total(s,k)/2))
  if(k==='S')c.xp('heart',n*2)
  if(k==='W'){c.give('salt',n);c.give('fish',2*n)}
  if(k==='.')c.heal(n*6)
}
const harmony=[
  'The station clock has stopped at noon. For the first time everyone in Ingot is the same age as their reflection.',
  'A new frame develops on the strip. In it a figure is sitting with its back to the audience, waiting for someone else to begin.',
  'The figure turns round. There is a gap between its teeth where Tip used to have a gap. It says your name in the voice of a child just learning to read. Someone in the back row answers.',
]
function collect(c,t){
  const n=days(c,t),live=read(t.line)
  if(!n)return
  const visited=[]
  for(const k of list(c.f)){
    const b=districts[k]
    if(!live[k])continue
    award(c,k,n,t.line)
    visited.push(b.name)
    const depth=t.growth[k]||0
    if(depth<b.story.length)c.log(b.story[depth])
    t.growth[k]=Math.min(3,depth+1)
  }
  const off=list(c.f).find(k=>!live[k])
  if(off)c.log(districts[off].off)
  else if(list(c.f).length===5&&t.years<3){
    c.log(harmony[t.years++])
    if(t.years===3)c.mark('tomorrow','Lived past the last frame')
  }
  c.log(n+' day'+(n>1?'s':'')+' in the light. '+(visited.join(' · ')||'The houses stand empty.'))
  t.since=c.hour-(c.hour-t.since)%24
}
export function ingotScene(c){
  const f=c.f,t=f.city,live=read(t.draft)
  return [
    f.shadow+' has found twelve clear frames on the tail of the film. Whatever you print there happens every half day. Ingot lives for centuries between changes.',
    'Running · '+format(t.line)+' · '+days(c,t)+'/3 days ready. '+(24-(c.hour-t.since)%24)+'h to next day.',
    'Draft · '+format(t.draft)+' · editing hour '+(t.pointer+1)+'. The last hour touches the first.',
    [...cycle].map(k=>{
      const b=districts[k]
      return ready(f,k)?k+' '+b.name+' · '+(live[k]?'yes':'no')+' · '+b.ask+' Earn '+b.yield+' per day.':
        k+' '+b.name+' · land '+({milk:'The school run',letter:'A letter to the dead',split:'Fission'})[b.flight]+' at the lift.'
    }).join('\n'),
    t.years>=3?t.heir?'The new street is named after '+t.heir+'.':'There is someone at the window.':
      'Days witnessed with all five requests met · '+t.years+'/3. Visit on three different days to see the city grow.',
  ].join('\n\n')
}
export function lobby(c,add){
  if(!c.f.landed.town)return
  add('city','Step between the titles',{group:'The night shift',hours:0,hint:'Give the rescued city a daily life.'},()=>{
    c.f.city??={line:'R...R...R...',draft:'R...R...R...',pointer:0,since:c.hour,growth:{},years:0}
    c.move('singularCity')
    c.log('You squeeze between the A and the S in CAST. They have set up a little table under the crossbar. On it an ink pad, a rubber stamp and a cup of very strong tea.')
  })
}
export function ingotActions(c,add){
  const f=c.f,t=f.city,group='Twelve hours'
  const stamp=k=>{
    const i=t.pointer
    t.draft=t.draft.slice(0,i)+k+t.draft.slice(i+1)
    t.pointer=clock(i+1)
    c.log('Hour '+(i+1)+' · '+districts[k].name+'.')
  }
  for(const k of list(f))add('hour'+(k==='.'?'Dark':k),k+' · '+districts[k].name,{group,hours:0,hint:'Stamp hour '+(t.pointer+1)+' and move on.'},()=>stamp(k))
  add('skipHour','Skip an hour',{group,hours:0},()=>{t.pointer=clock(t.pointer+1);c.log('The stamp passes over the page.')})
  add('twelve','Draft all twelve hours',{group,hours:0,input:{label:'Twelve marks · '+list(f).join(' '),initial:format(t.draft),limit:30},hint:'Use a dot for night. Spaces are ignored.'},answer=>{
    const line=answer.toUpperCase().replace(/\s/g,'')
    if(line.length!==12||[...line].some(k=>!list(f).includes(k))){
      c.log('Use twelve marks from '+list(f).join(' ')+'. The draft is unchanged.');return
    }
    t.draft=line;t.pointer=0;c.log('A test strip · '+format(line))
  })
  if(t.draft!==t.line)add('enact','Print the new day',{hours:0,hint:'Collect any full days under the old pattern first. Starts a fresh 24 hours.'},()=>{
    collect(c,t)
    t.line=t.draft;t.since=c.hour
    c.log('The new hours go up on the board. A queue forms at once.')
  })
  if(days(c,t))add('harvest','Visit the city at noon',{hours:0,hint:'Take up to three days of earnings. Each visit advances the stories once.'},()=>collect(c,t))
  else add('noon','Wait for the city to turn',{scheduled:true,hours:24-(c.hour-t.since)%24,hint:'Advance the world clock to the next full day.'},()=>c.log('Steam rises from the streets. You can smell the first pot of coffee boiling over.'))
  if(t.years===3&&!t.heir)add('heir','Answer the child',{hours:0,input:{label:'What will the city call its first child?',initial:'June',limit:22}},name=>{
    t.heir=name||'June'
    c.log('“'+t.heir+'.” The child nods. There is a long business with the stamp and the pad. Then you all go outside, into a morning no one has ever seen before.')
    c.give('singularDawn')
    c.mark('dawn','Named the first child born in the picture')
  })
  add('outsideTitle','Climb out through the credits',{hours:0},()=>{c.move('singularHouse');c.log('The letters close up behind you.')})
}
