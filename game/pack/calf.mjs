// The calf and the older hart keep separate clocks. Three nursery drives set
// the destination and native family of each room. Playing another drive later
// changes that coastline without evicting anyone. First drive = pack:escort.
export const hush='packHush'
export const rooms=['packWithers','packGill','packBrow']
export const quarters=['Withers','Throat','Brow']
export const pairs=[[0,4],[1,2],[3,5]]
export const landsOf=[
  {name:'Little Ladder',at:'high',kin:'hare',room:'Warren of small stairs',desc:'Chalk grassland. The earth has been laid in low, broad steps, each one just the height for a child to climb. On the highest tread a row of doors opens into the hillside.'},
  {name:'The Burn',at:'under',kin:'fish',room:'Spring in the throat',desc:'A throatful of cold, clear water. A herd of little springs runs down through the moss to join the main pool. Every time the country swallows there is a low tide.'},
  {name:'Bell Common',at:'vine',kin:'ram',room:'The low pastures',desc:'Green terraces, slate troughs full of rainwater. Far below you through a gap in the grass you can see another field passing by.'},
  {name:'The Lost Hunt',at:'still',kin:'ghost',room:'The tail of the procession',desc:'The avenue is straight, the poplars very tall. People who have stopped to tie a shoe or pick up a child can see the rest of the procession two miles ahead of them.'},
  {name:'Drum Hill',at:'red',kin:'sow',room:'Belly of the hill',desc:'Little black chimneys grow out of the warm ground. Over one of them a cooking pot hangs on a spit, slowly turning itself.'},
  {name:'The Nape',at:'sky',kin:'deer',room:'Antler wood',desc:'The tops of the trees brush high cloud. The low branches are clean of bark, swept by the slow passage of stars.'}
]
export const animals={
  hare:{name:'Hares',way:1,item:'herb',n:2,line:'A warm handful of green tops. The rabbits have eaten the roots.'},
  fish:{name:'Bank pike',way:0,item:'fish',n:2,line:'A shoal in the grass. A great many fewer mice.'},
  ram:{name:'Bell sheep',way:2,item:'cloth',n:1,line:'Wool thick with the winter oil. The first beam of sun through the weaving turns it gold.'},
  ghost:{name:'The late hunt',way:1,item:'ink',n:2,line:'A horn of ink for the letters you meant to write. And another.'},
  sow:{name:'Shield sows',way:0,item:'ore',n:2,line:'Uprooted stones. One young sow comes back with the hinge of a door.'},
  deer:{name:'Drumming bucks',way:2,item:'wood',n:3,line:'Half a dozen trees have come down in a bout of head butting.'},
  grouse:{name:'Red grouse',way:1,item:'packWing',n:3,line:'A dust bath and a broad red fan of cast-off feathers.'}
}
export const born=f=>f.calf?.map.length===3
export const district=(f,i)=>landsOf[f.calf?.map[i]]
export const valley=c=>rooms.indexOf(c.at)
export const island={
  [hush]:{name:'The second heartbeat',links:[],desc:'Water comes ticking through the ribs of the den into a little salt lake. Under the steady tap of drops on water a second, very much faster pulse.'},
  ...Object.fromEntries(rooms.map((id,i)=>[id,{name:'The calf’s '+quarters[i].toLowerCase(),links:[],desc:c=>district(c.f,i)?.desc||'A place on the young country.'}]))
}
export const fieldNotes=f=>f.still?'The parent lies still. Something small is getting to its feet between two ribs.':f.lift?'The country knows your smell. One ear turns to you. The other is listening to the hollow beneath its heart.':'The ribs are much farther apart today. In the white space between them something is trying out a set of legs.'
export function gate(c,add){
  const f=c.f
  add('listen',f.calf?'Go down to '+f.calf.name:'Listen to the second heartbeat',{group:'Under the ribs',hint:'Run a newborn country over the hills. Its clock is separate from the pack’s.'},()=>{
    c.move(hush);c.log(fieldNotes(f))
  })
}
export function outside(c,add){
  add('ribs','Return to the rib den',{group:'Travel',hours:0,hint:'Keep your drive, herds and routes.'},()=>{
    c.f.page='home';c.move('packDen');c.log('Up, nose first, through the warm dark.')
  })
}
export function birth(c,add){
  const f=c.f
  add('calve','Lick the new country clean',{input:{label:'Name the calf',initial:'Gorse',limit:24}},name=>{
    f.calf={name:name||'Gorse',map:[],herds:['','',''],sizes:{},round:0,port:'fell',marks:[],guest:'',shore:false,twin:['','',''],reverse:false,decree:false,lesson:-1,snow:5,hour:3,big:0,small:0,heat:0,stroke:0,swifts:[],course:null,stores:[0,0,0],tales:{},leader:'',led:0,paw:-1,sky:0}
    c.log('It has a hoof the size of your tongue. Whorls of tiny grass, each blade with its own drop of dew. The little thing blinks once and you see an entire day go by.\n\n“Up,” you say. “Up, '+f.calf.name+'.”')
    c.mark('calf','Found a country small enough to pick up')
  })
}
const paths=[
  {length:12,beats:7,lawn:[4,7],bog:[3,9],wire:[6],wind:[],intro:'The first run will settle the line of the little spine. In one hollow you can smell chalk. The other is warm with the breathing of a distant fire.'},
  {length:16,beats:8,lawn:[5,10],bog:[2,7,13],wire:[4,8,12],wind:[3,9],intro:'A mouthful of water settles the course of a thousand streams. The calf is looking longingly at the trough among the sheep.'},
  {length:21,beats:10,lawn:[8,15],bog:[3,7,12,17],wire:[5,9,13,19],wind:[4,10,14],intro:'The velvet itches. The calf rubs its forehead against you and leaves a tiny black twig sticking out of your fur. You have until the antlers break through to choose the shape of the sky.'}
]
export const routeName=i=>['Run along the spine','Lead to water','Grow the first antlers'][i]
const initial=(f,i)=>({i,at:0,speed:1,stress:0,left:paths[i].beats+Number(!!f.lift),meal:-1,used:[],back:null})
export function chooseDrive(c,add){
  const f=c.f,b=f.calf
  for(let i=0;i<3;i++){
    if(!born(f)&&b.map.length!==i)continue
    const [a,d]=pairs[i]
    add('drive'+i,(born(f)?'Retrace · ':'')+routeName(i),{group:'On the old hills',hint:'Choose '+landsOf[a].name+' for '+c.place(landsOf[a].at).name+' or '+landsOf[d].name+' for '+c.place(landsOf[d].at).name+'. '+(born(f)?'Change a route. Keep families and seals.':'Reach the end at an exact mile.')},()=>{
      b.course=initial(f,i);c.log(paths[i].intro+' Watch the ground. The chalk numbers mark the miles where your feet come down.')
    })
  }
}
function imprint(c,id,i){
  const f=c.f,b=f.calf,l=landsOf[id],first=b.map.length===i
  b.map[i]=id
  if(!b.sizes[l.kin])b.sizes[l.kin]=1
  if(!b.herds[i])b.herds[i]=l.kin
  b.course=null;c.xp('wild',2)
  c.log('The calf turns round twice and lies down in a patch of sun. On the '+quarters[i].toLowerCase()+' you can see '+l.room.toLowerCase()+'. '+animals[l.kin].name+' are part of your household. A road leads to '+c.place(l.at).name+'.')
  if(!first)return
  if(!i){c.mark('escort','Ran the first mile with a country');c.log('A thread of red wool is caught in your teeth. You can follow it into the nightshirt at the Water Spaniel as a fifth runner.')}
  if(i===2){
    c.mark('country','Brought a country to its feet')
    c.log('The next morning, the lake is empty. Then the horizon turns its head to look for you. Your country can walk. Take the three families out on its first crossing.')
  }
}
function runStep(f,r,order){
  const p=paths[r.i],d=order.speed,at=r.at+d
  const bog=p.bog.includes(at),fence=p.wire.includes(at),wind=p.wind.includes(at)
  const food=p.lawn.indexOf(at)
  const meal=food<0?r.meal:pairs[r.i][food]
  const marked=food>=0&&f.hills[meal].mark>0
  const roll=Math.max(0,r.stress+order.noise+(bog?1:0)+(fence&&!order.soft?3:0)-(food>=0?2:0))
  const speed=bog?1:wind?3:Math.min(3,d)
  const left=r.left-1+Number(marked)
  const ok=at===p.length&&meal>=0&&roll<6
  const fail=roll>=6?'The calf bolts.':at>p.length?'Past the finish.':at===p.length&&meal<0?'No pasture taken.':!left&&!ok?'Out of strides.':''
  const notes=[food>=0?'Grazes '+landsOf[meal].name+(marked?' · marked, free stride':''):'',bog?'Bog. Next pace 1.':'',wind?'Gust. Next pace 3.':'',fence&&!order.soft?'Wire. +3 fright.':'',ok?'Finish with '+landsOf[meal].name+'.':fail].filter(Boolean)
  return {at,stress:roll,speed,meal,left,ok,fail,line:'Mile '+at+' · fright '+roll+'/6. '+notes.join(' ')}
}
export function driveScene(c){
  const b=c.f.calf,r=b.course,p=paths[r.i]
  return b.name+' · mile '+r.at+'/'+p.length+' · pace '+r.speed+' · fright '+r.stress+'/6 · '+r.left+' strides. '+(r.meal<0?'No grazing yet.':'Grazed '+landsOf[r.meal].name+'.')+
    '\n\nLand on a pasture, then finish exactly. The last pasture you touch wins. Marked pastures cost no stride. Fright six means a fresh start. Only landings count.\n\n'+
    p.lawn.map((mile,j)=>mile+' · '+landsOf[pairs[r.i][j]].name+(c.f.hills[pairs[r.i][j]].mark?' (marked)':'')+' → '+c.place(landsOf[pairs[r.i][j]].at).name).join('\n')+
    '\n\nWire +3 fright at '+p.wire.join(', ')+'. Bog sets pace 1 and +1 fright at '+p.bog.join(', ')+'.'+(p.wind.length?' Gust sets pace 3 at '+p.wind.join(', ')+'.':'')+' Pasture soothes 2.'
}
export function drive(c,add){
  const f=c.f,b=f.calf,r=b.course
  const options=[
    ['easy','Ease up',r.speed-1,-1],['steady','Keep pace',r.speed,0],['push','Bark',r.speed+1,1],
    ['block','Cut across the nose',1,-3,true],['leap','Leap a fence',4,2,true],
    ...(c.done('familiars:hare')?[['bolt','Bound with the hare',5,0,true]]:[]),
    ...(c.done('familiars:bird')?[['soft','Borrow a quiet voice',2,-5,true]]:[]),
    ...(c.done('familiars:pike')?[['sluice','Ride a flood',3,-2,true]]:[]),
    ...(f.still?[['dead','Follow the still heartbeat',2,-2,true]]:[])]
  for(const [key,label,speed,noise,once]of options){
    if(speed<1||!once&&speed>3||once&&r.used.includes(key))continue
    const n=runStep(f,r,{speed,noise,soft:once})
    add(key,label+' · '+speed,{group:once?'Once per drive':'Drive the calf',hours:0,hint:n.line,disabled:n.at>paths[r.i].length?'Overshoots the finish.':''},()=>{
      c.log(n.line)
      if(n.ok){imprint(c,n.meal,r.i);return}
      if(n.fail){b.course=initial(f,r.i);c.log('You catch up at the beginning of the run. No harm done.');return}
      r.back={...r,used:r.used.slice(),back:null}
      for(const k of ['at','stress','speed','meal','left'])r[k]=n[k]
      if(once)r.used.push(key)
    })
  }
  if(r.back)add('heel','Recall the last stride',{hours:0,group:'Drive the calf'},()=>{b.course=r.back;c.log('Your whistle catches it in the air.')})
  add('again','Run from the start',{hours:0,group:'Drive the calf'},()=>{b.course=initial(f,r.i);c.log('Back to the beginning with the wind against you.')})
  add('unhook','Let the calf rest',{hours:0,group:'Drive the calf',hint:'Abandon this drive only.'},()=>{b.course=null;c.log('You let the calf tuck its nose under your tail.')})
}

