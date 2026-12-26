// A thread is an orthogonal walk between letter-number points, stored as a
// short word. Only a simple closed walk may be pulled tight. Items and acid
// lie on points too, so a thread may never run directly over either.
const alphabet='ABCDEFGHI'
const row=x=>alphabet.indexOf(x[0]),col=x=>+x[1]-1
const place=(r,c)=>alphabet[r]+(c+1)
const dirs={N:[-1,0,'North'],E:[0,1,'East'],S:[1,0,'South'],W:[0,-1,'West']}
const opposite={N:'S',S:'N',E:'W',W:'E'}
const fields={
  lung:{
    name:'The folded lung',n:5,start:'B2',limit:10,
    lead:'The tiny black curl in the glass is trying to breathe. Draw a closed line round O. She’d like her second mouth too.',
    must:{C3:'O'},extra:{C4:'a spare mouth'},acid:[],via:[],
  },
  night:{
    name:'The jaws of day',n:7,start:'A1',limit:24,
    lead:'O shows you the source of the white light. Six square teeth set in the rim of a watch. Get both roots out without taking the nerve at D4. There’s a pearl in the gum below.',
    must:{C2:'first root',C6:'last root'},extra:{F2:'night pearl'},acid:['D4'],via:[],
  },
  rain:{
    name:'The rain indoors',n:7,start:'D1',limit:22,
    lead:'Packets of weather are sewn into the lining. Pip wants to know about rain. Follow the two brass hooks with your thread. The crackling smell is a live wire.',
    must:{D3:'rain'},extra:{F5:'hail'},acid:['C5','B5'],via:['A3','E6'],
  },
  museum:{
    name:'Museum of bad births',n:7,start:'G4',limit:20,
    lead:'Every child once placed between two people is here in wax. One figure is crying. The others must stay frozen. O asks for the little brass key to the lecture hall too.',
    must:{E4:'a live infant'},extra:{B4:'lecture key'},acid:['D2','D6','C2','C6'],via:['C3'],
  },
  hours:{
    name:'The Monday pocket',n:7,start:'A4',limit:20,
    lead:'A whole railway has been stitched into the hem of the field. Children behind the windows are writing backward. Catch the punch and the guard, leaving the loco between them.',
    must:{B2:'brass punch',B6:'a paper guard'},extra:{F6:'the last parcel'},acid:['D4'],via:['D1','D7'],
  },
  rail:{
    name:'Vera’s missing semaphore',n:7,start:'D1',limit:20,
    lead:'A letter from Vera. “Please thread both signal boxes onto this one line. I’m trying to teach them to read your handwriting.” Draw a new driver’s strip for Big Monday. North F, east P, west H, south blank.',
    must:{C2:'west box',E6:'east box'},extra:{D4:'a second chance'},acid:['C6','E2'],via:['B3','F5'],
  },
  ring:{
    name:'A place to live',n:7,start:'G4',limit:18,
    lead:'“I will keep whatever country you draw for me. So leave me a way out.” Bring the hinge, then enclose any homes you want for O. Each place you miss will be shut to her for good.',
    must:{E4:'hinge'},extra:{D2:'street',D6:'flat country',B4:'upper air'},acid:['B2','B6'],via:[],
  }
}
export const fieldInit=()=>({map:'',path:'',won:{},extras:{},found:false,rig:false,future:'',tutor:false,braid:''})
const print=word=>[...word.slice(0,12)].map(d=>({N:'F',E:'P',W:'H',S:'·'})[d]).join('')
const includes=(p,x)=>p.includes(x)
const moved=(k,d)=>{
  const [y,x]=dirs[d],r=row(k)+y,c=col(k)+x
  return r<0||c<0?'':place(r,c)
}
function trail(a,word){
  const route=[a.start]
  for(const d of word)route.push(moved(route.at(-1),d))
  return route
}
function inside(route,k){
  let cross=0
  for(let i=1;i<route.length;i++){
    const p=route[i-1],q=route[i]
    if(col(p)>col(k)&&(row(p)>row(k))!==(row(q)>row(k)))cross++
  }
  return cross%2===1
}
const sealed=p=>p.length>=5&&p[0]===p.at(-1)
function step(a,p,d){
  if(sealed(p))return 'The ring is closed.'
  const k=moved(p.at(-1),d)
  if(!k||row(k)>=a.n||col(k)>=a.n)return 'Outside the glass.'
  if(a.must[k]||a.extra[k]||includes(a.acid,k))return 'Can’t cross '+k+'.'
  if(includes(p,k)&&(p.length<4||k!==p[0]))return 'Would cross the thread.'
  p.push(k)
  return ''
}
const cargo=(a,p)=>Object.keys(a.extra).filter(k=>inside(p,k))
function trouble(a,p,key){
  if(!sealed(p))return 'Come back to '+p[0]+'.'
  const bad=a.acid.find(k=>inside(p,k))
  if(bad)return 'Danger at '+bad+' inside.'
  const hook=a.via.find(k=>!includes(p,k))
  if(hook)return 'Missed hook '+hook+'.'
  const lost=Object.keys(a.must).find(k=>!inside(p,k))
  if(lost)return a.must[lost]+' at '+lost+' still outside.'
  if(key==='ring'&&!cargo(a,p).length)return 'Include a home for O.'
  return ''
}
const amount=(f,id=f.map)=>fields[id].limit+(f.extras.lung&&id!=='lung'?2:0)+(f.rig?2:0)+(f.tutor?2:0)
const list=d=>Object.entries(d).map(([k,v])=>k+' '+v).join(', ')
const homes={D2:'street',D6:'flat',B4:'air'}
function legend(a){
  return 'Ｏ inside — '+list(a.must)+'. ＋ optional — '+list(a.extra)+'.'+
  (a.acid.length?' Ｘ outside — '+a.acid.join(', ')+'.':'')+(a.via.length?' Ｈ touch — '+a.via.join(', ')+'.':'')
}
function grid(a,p){
  const rows=['　'+'１２３４５６７８'.slice(0,a.n)]
  for(let r=0;r<a.n;r++){
    let s='ＡＢＣＤＥＦＧＨ'[r]
    for(let i=0;i<a.n;i++){
      const k=place(r,i)
      s+=p.at(-1)===k?'＠':a.start===k?'Ｓ':includes(p,k)?'＃':a.must[k]?'Ｏ':a.extra[k]?'＋':includes(a.acid,k)?'Ｘ':includes(a.via,k)?'Ｈ':'．'
    }
    rows.push(s)
  }
  return rows.join('\n')
}
export const homesText=f=>Object.keys(homes).filter(k=>f.future.includes(homes[k])).map(k=>fields.ring.extra[k]).join(', ')
export function fieldScene(c){
  const f=c.f,a=fields[f.map]
  if(!a)return 'In the flat country light can get round you. O hasn’t stopped looking behind herself since she discovered this.'+
    (f.future?' Her homes — '+homesText(f)+'.':f.won.night?' Choose a home when ready. The other expeditions stay open.':'')
  const p=trail(a,f.path),end=p.at(-1),back=Math.abs(row(end)-row(p[0]))+Math.abs(col(end)-col(p[0]))
  return a.name+'. '+a.lead+'\n\n'+grid(a,p)+'\n'+legend(a)+'\n\n＠ '+end+' · start '+a.start+' · '+f.path.length+'/'+amount(f)+' spans'+(f.path?' · '+f.path:'')+(f.map==='rail'?' · strip '+print(f.path):'')+'. '+
    (sealed(p)?trouble(a,p,f.map)||'Ready. Extras inside — '+(cargo(a,p).map(k=>a.extra[k]).join(', ')||'none')+'.':
      back+f.path.length>amount(f)?'Too far from home. Unpick a few stitches.':
      !f.found?'Step around the marks, never across them. Return to the start to close. Try east three, south twice, west three and north twice.':'Keep every mark clear except hooks. Come back to the start.')
}
const reward={
  lung:'With the second mouth O can sing across the width of her body. Every later thread stretches two spans further.',
  night:'You squeeze the pearl and the daylight goes black. You can wear the pearl against your skin.',
  rain:'On the palm of your hand you have a storm the size of a sugar lump. Pip says that on reflection she would like it to rain on somebody else.',
  museum:'The key melts into a blue stain in your hand. Inside, the lecture hall is full of empty cradles. One is still rocking. You find a pamphlet on speaking to an unborn child.',
  hours:'You ease a brown paper parcel out of its nest of shavings. It is addressed to the guard in a station that doesn’t exist yet.'
}
const stories={
  lung:'The thread closes. Inside the loop is a new thing, a room with no one for a wall. O takes three great gasps. “I didn’t mean to let the day in. I just wanted to see my mother’s other face.”',
  night:'The teeth drop. Behind the jaws there is a vast moving pupil. The woman on the other side says, quite clearly, “Oh. You can see me.” It is the optician’s apprentice. Every time she looked down at the street she held it up to the light.',
  rain:'Each little drop moves independently. For the first time in her life Pip has to give up counting something. She asks to have the empty cloud sent down as soon as possible. She will sleep in it.',
  museum:'Hum knows the baby by the note it strikes on waking. “My mother.” The baby recognises him too, by the vibration in his voice. Her first act is to tell him how to hold her.',
  hours:'The guard sticks to the underside of the lens. You turn her over. On the other side somebody has printed a timetable for the day after the end of the world. She leaves you a little corner of it.'
}
function pull(c,a,p){
  const f=c.f,id=f.map,first=!f.won[id],extra=cargo(a,p)
  if(id==='rail')f.braid=print(f.path)
  f.map='';f.path='';f.won[id]=true
  if(id==='rail'){
    c.log('One train shrinks to a dot. You bring the thread up close to your ear. The other train is coming out at Big Monday. You can ride between the two. Copy '+f.braid+' at the driver’s punch.')
    c.mark('dispatch','Signalled to Monday in a thread of sky')
    if(extra.length&&!f.extras.rail){
      f.extras.rail=true
      c.log('In the centre of the little figure is a clock going backwards. Even at high noon you can take back a safe turn.')
    }
    return
  }
  if(id==='ring'){
    f.future=extra.map(k=>homes[k]).join(' ')
    c.mark('country','Drew a country for O');c.xp('heart',3)
    c.log('You cut away the loose edges. O’s world now has a shape. She runs round it three times and comes to a stop on the one spot where you left a knot. “I’ll put the front door here.”')
    if(f.future.includes('street')){
      c.log('Bit turns so O can see her whole body, both ends in succession. “I know,” O says. “You’ve got old.” Bit dissolves in laughter. At last there is a word for it.')
      c.give('continuumDoor')
    }
    if(f.future.includes('flat'))c.log('The first house has a window which looks out at every possible angle except straight ahead. You see O through it, asleep. In the morning there will be a farm.')
    if(f.future.includes('air')){
      c.log('She tries the upper air by taking one turn round the bridge of your nose. A catch fastens at the nape of your neck. You need never be lost in a crowd again.')
      c.give('continuumOrbit')
    }
    if(extra.length===3)c.mark('three','Found room for every way home')
    return
  }
  if(first){
    c.log(stories[id]);c.xp('wild',2)
    if(id==='lung'){f.found=true;c.mark('breath','Met a straight line with a head for heights')}
    if(id==='night'){c.give('continuumFloss',2);c.mark('night','Pulled the teeth of the day')}
    if(id==='rain')c.give('continuumCloud')
    if(id==='museum'){c.mark('mother','Held Hum’s mother at her birth');c.give('ink',2)}
    if(id==='hours'){c.mark('monday','Heard the guard of Big Monday');c.give('continuumTicket')}
  }
  if(extra.length&&!f.extras[id]){
    f.extras[id]=true;c.log(reward[id])
    if(id==='night')c.give('continuumPearl')
    if(id==='rain')c.give('gem')
    if(id==='museum')c.give('continuumCradle')
    if(id==='hours')c.give('continuumParcel')
  }else if(!first)c.log('The same little loop comes away empty. Look for the extra mark next time.')
}
function embroider(c,add,a,p){
  const f=c.f,spare=amount(f)-f.path.length
  if(!sealed(p))for(const [d,[,,dir]] of Object.entries(dirs)){
    const q=p.slice(),why=spare?step(a,q,d):'Out of thread.'
    if(why)continue
    add('walk'+d,dir+' to '+q.at(-1),{group:'Stitch',hours:0,hint:sealed(q)?'Close the ring.':a.via.includes(q.at(-1))?'Touch a hook.':''},()=>{
      f.path+=d;c.log(dir+' to '+q[p.length]+'.')
    })
    let n=1
    while(n<spare&&!step(a,q,d))n++
    if(n>1)add('run'+d,dir+' ×'+n+' to '+q.at(-1),{hours:0,group:'Run to a stop',hint:sealed(q)?'Close the ring.':'Up to the next obstruction or the edge.'},()=>{
      f.path+=d.repeat(n);c.log('You draw a straight line to '+q.at(-1)+'.')
    })
  }
  if(sealed(p))add('draw',f.map==='ring'?'Fix O’s homes forever':'Pull the thread tight',{hours:2,hint:f.map==='ring'?'Permanent. Keep only the enclosed homes.':'Keep what’s inside.',disabled:trouble(a,p,f.map)},()=>pull(c,a,p))
  if(f.path)add('back','Unpick one step',{hours:0,hint:'Go '+dirs[opposite[f.path.at(-1)]][2].toLowerCase()+'.'},()=>{
    f.path=f.path.slice(0,-1);c.log('You go back to '+p.at(-2)+'.')
  })
  add('chart','Draw by compass letters',{group:'Needlework',hours:0,input:{label:'Replace whole path with N E S W',initial:f.path,limit:70},hint:'Enter the whole path from '+a.start+'. Spaces allowed. For example EESSWWNN.'},value=>{
    const code=value.toUpperCase().replace(/\s/g,''),q=[a.start]
    if(/[^NSEW]/.test(code)||code.length>amount(f))return c.log('Use up to '+amount(f)+' letters N, S, E or W. No change.')
    for(const d of code){
      const error=step(a,q,d)
      if(error)return c.log('At step '+q.length+' ('+d+' from '+q.at(-1)+') — '+error+' No change.')
    }
    f.path=code;c.log('Your needle comes to rest at '+q.at(-1)+'.')
  })
  if(f.path)add('erase','Clear the thread',{hours:0,group:'Needlework'},()=>{f.path='';c.log('The thread springs back to '+a.start+'.')})
  add('stop','Put this drawing away',{hours:0,group:'Needlework',hint:'Discard just this path. You can leave by the lens to keep it.'},()=>{
    f.path='';f.map='';c.log('A thin black line curls up against the glass.')
  })
}
export function field(c,add){
  const f=c.f
  if(f.map)return embroider(c,add,fields[f.map],trail(fields[f.map],f.path))
  for(const [id,a] of Object.entries(fields)){
    if(id==='rail'&&!c.done('loop:parcel'))continue
    if((id!=='lung'&&!f.found)||(id==='ring'&&!f.won.night)||(id!=='rail'&&f.extras[id])||id==='ring'&&f.future)continue
    add('enter'+id,a.name+(f.extras[id]?' · redraw strip':f.won[id]?' · extra left':''),{hours:0,hint:a.n+' × '+a.n+' · '+amount(f,id)+' spans. '+a.lead},()=>{
      f.path='';f.map=id;c.log('You set the point at '+a.start+'.')
    })
  }
  if(f.won.rail&&c.items.loopHat)add('toMonday','Ride the thread to Big Monday',{group:'Travel',hint:'Copy your strip at the driver’s punch.'},()=>{
    c.move('loopBoard');c.log('A conductor rolls you up in the timetable. You come out smelling of fresh ink.')
  })
  if(f.found&&!f.rig){
    const strong=c.state.bag.silkOrganzine
    add('rig','Splice in two more spans',{cost:strong?{silkOrganzine:1}:{rope:1,cloth:1},hint:'Permanent. Blue organzine from Ninth Daughter substitutes for rope and cloth.'},()=>{
      f.rig=true;c.log('With an extra turn round the frame you gain two spans on every field.')
    })
  }
  if(!f.tutor&&(c.done('loop:tomorrow')||c.done('loop:express')||f.met.length>=9))
    add('borrow','Borrow two spans of yesterday',{hours:0,hint:'Permanent. The line folds back through its old selves.'},()=>{
      f.tutor=true;c.log('One end of the thread comes away in your hand. It is still in its cocoon.')
    })
}
