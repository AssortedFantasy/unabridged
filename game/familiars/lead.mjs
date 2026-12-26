import {inviteWolf,wolfMagic} from './grey.mjs'
import {lend,dayScene,recall} from './days.mjs'
import {loop} from './morning.mjs'
import {home,posts,ids,body,breeds,songs,count,capacity,breath,adults,skills,grown,memories,traits,teach} from './litter.mjs'
export const lead='familiarsLead'
export const places=[...posts,'rim','jade','steppe','frost','red','glass','spire','ink','bone','orchard','veil','brass']
const voices=[
  ['bette','Bette, before the bite',{heart:2,speech:1},'A small voice full of large teeth.'],
  ['magus','The rain doctor',{lore:1,spirit:2},'Words come with their own little fringe of cold rain.'],
  ['army','Five hundred in a bed',{blade:2,might:2},'A hundred voices try the note and four hundred take it up.','key:house','key:ride','key:wake'],
  ['hunter','The cradle song',{wild:2,stealth:3},'The first few notes quiet even your pulse.','hunt:cradle'],
  ['chain','The pole setter',{craft:2,focus:3},'A voice so precise that the day splits evenly round it.','atlas:finish'],
  ['dream','Mo’s good night',{guile:2,luck:3},'“Night, ducks.” A small burrow opens in the air and swallows the end of the word.','moth:friend'],
  ['glass','The woman pouring',{lore:2,sight:3},'The glass carries every note and reproduces it an octave higher.','brew:glass'],
  ['horn','The huntsman',{speed:3,guard:2},'You can hear yourself in the hills, answering.','familiars:loose']
]
export const initial=()=>({signed:false,skipWolf:false,loan:null,letters:{},night:0,run:null,undo:null,posts:false,pact:'',loop:'',errands:0,bette:false,meck:false,page:'',rider:'self',pack:{self:{at:home,name:'Your own body'}},egg:'',holes:[null,null],voice:'',until:0})
const echo=c=>c.f.until>c.hour&&voices.find(v=>v[0]===c.f.voice)
export function bonuses(c){
  if(!c.f.signed||!c.wears(lead))return
  const t=c.f.rider==='self'?{}:skills(c.f,c.f.rider),v=echo(c)
  if(c.f.loop&&c.f.loop!==c.f.rider)for(const [k,n]of Object.entries(skills(c.f,c.f.loop)))t[k]=(t[k]||0)+n
  if(v)for(const [k,n]of Object.entries(v[2]))t[k]=(t[k]||0)+n
  return t
}
const title=(f,k)=>k==='self'?'Your own body':body(f,k).name+' the '+(k==='wolf'?'wolf':breeds[k].kind)
const missing=(c,k)=>Object.keys(memories[k]).filter(at=>!Object.hasOwn(body(c.f,k).mem,at))
export function roster(c){
  const f=c.f
  return Object.keys(f.pack).map(k=>{
    const p=body(f,k)
    return title(f,k)+(k===f.rider?' (awake)':' at '+c.place(p.at).name)+(k==='self'?'':', '+(k==='wolf'?'generation '+(p.generation+1)+', ':count(p)+'/3 lessons, ')+breath(c,p)+'/'+capacity(p)+' breath')
  }).join('. ')+'.'
}
function menu(c,add,id,label,page,hint='',group='Bette’s lead'){
  add(id,label,{group,hint,hours:0},()=>{c.f.page=page;c.log(label+'.')})
}
function wake(c,k){
  const f=c.f,old=body(f),next=body(f,k)
  if(k==='self')recall(c)
  old.at=c.at
  if(f.rider!=='self')old.asleep=c.hour
  if(k!=='self'){next.stock=breath(c,next); next.asleep=null}
  if(next.at!==c.at)c.move(next.at)
  f.rider=k;f.page='lead'
  c.log(({
    wolf:'A mile of grass and sheep and the red hearts of birds, all of it inside your nose.',
    self:'For a moment you miss being small. Then you discover just how far your hand can reach.',
    hare:'You open your eyes and see behind you. Grass is a sort of writing.',
    bird:'The far side of a room has a taste. You flip a wing and the taste changes.',
    pike:'A long ripple, head to tail. You have no neck at all. You can hear the blood changing direction in people’s wrists.'
  })[k]+' '+title(f,k)+' wakes at '+c.place(c.at).name+'.')
}
export function nursery(c,add){
  const f=c.f
  if(!f.signed){
    add('sign','Become Bette’s familiar',{hours:0,hint:'Free. Learn to wake in three other bodies. Wear her lead as a charm to use it.'},()=>{
      f.signed=true;c.give(lead)
      c.log('Bette has a serious bite. It leaves a very neat signature. “Thirty-eight years I spent fetching wands and finding lost people. My turn now. I want my witch back. D’you see that nightshirt?”\n\nSomething in a high collar is trying to get down from the washing line. “Those are his last three spells. You’ll have to bring them up. I’ve no milk left.”')
      c.mark('signed','Hired by a spaniel')
    });return
  }
  if(!c.has(lead))add('mend','Knot a new lead',{hours:0},()=>{c.give(lead);c.log('A piece of your hair and a piece of hers.')})
  if(f.egg){
    const id=f.egg,b=breeds[id],p=body(f,id)
    for(const [k,s]of Object.entries(songs))if(p?.song!==k)add('song'+k,'Sing “'+s.name+'”',{group:'Bedtime',hint:traits(s.traits)+'. Night trick — '+s.trick+' You can change songs here.',...(!p?{input:{label:'What will you call the '+b.kind+'?',initial:b.name,limit:24}}:{})},name=>{
      if(!p){
        f.pack[id]={name:name||b.name,song:k,at:home,mem:{},stock:2,asleep:c.hour}
        c.log(b.birth+' “'+body(f,id).name+',” says Bette, trying it out. “Right. Wear the lead and take a turn inside. Leave your big body here for the trip home.”')
        c.xp('heart')
      }else{p.song=k;c.log('The old tune will still do for getting up. The new one is for sleep.')}
      f.egg='';f.page=''
    })
    add('cancel','Let the shirt hang',{hours:0},()=>{f.egg='';c.log('The linen stirs.')});return
  }
  for(const k of ids){
    const b=breeds[k],p=body(f,k)
    add('choose'+k,p?'Change '+p.name+'’s lullaby':'Raise the '+b.kind,{hours:0,group:'Under the washing line',hint:p?songs[p.song].name+' · '+traits(skills(f,k)):traits(b.base)+'. '+b.intro},()=>{f.egg=k;c.log('Bette taps the beat on the boards with her tail. “Every song has a trick to it.”')})
  }
  inviteWolf(c,add)
  if(Object.keys(f.pack).length>1){
    if(c.wears(lead))menu(c,add,'open','Take up the lead','lead','Step into any sleeper. '+roster(c))
    add('gather','Call the household to supper',{hours:2,hint:'Gather every sleeper, fill breath and pause any outing.'},()=>{
      recall(c)
      for(const [id,p]of Object.entries(f.pack)){p.at=home;if(id!=='self')p.stock=capacity(p)}
      c.log('There are teeth round every saucer. In the corner your long legs stick out from under a blanket. Bette keeps an eye on the door.')
    })
  }
}
export function fieldScene(c){
  const f=c.f,id=f.rider,p=body(f)
  if(f.page==='lead'||f.page==='magic'||f.page==='call'){
    const v=echo(c),m=memories[id]?.[c.at]
    const next=id==='self'||id==='wolf'?'':missing(c,id).map(k=>c.place(k).name).join(', ')
    return roster(c)+(v?' '+v[1]+' for '+(f.until-c.hour)+'h.':'')+
      (id==='wolf'?'\n\n'+traits(p.abilities)+'. Hunt once a day at old landmarks outside town or at Survey stations.':id==='self'?'\n\nYour body stays here when you change. The bag and your wounds go with you. Sleepers regain one breath every three hours.':
        '\n\n'+traits(skills(f,id))+'. '+songs[p.song].name+'. '+(next?'Lessons left at '+next+'.':f.letters[id]?.length===3?'A childhood and a day in your skin.':'All three lessons learnt. You can lend this animal your body.'))+
      (f.page==='lead'&&m&&!Object.hasOwn(p.mem,c.at)?'\n\n'+m.scene:'')+(f.page==='lead'?dayScene(c):'')
  }
  if(c.at===home){
    if(!f.signed)return 'A very old spaniel has tied a piece of red wool round your wrist. The other end is round her own. “You’ll do,” she says. “I want a familiar with thumbs.”'
    if(f.egg)return 'Let the first tune settle into the bones. '+breeds[f.egg].intro
    return (Object.keys(f.pack).length===1?'Free one of the spells in Meck’s shirt. You can raise all three.':roster(c))+
      (c.wears(lead)?' Take up the lead to change bodies. Follow a scent to a lesson. Two lessons make an adult.':' Wear Bette’s lead in the charm slot to wake in another body.')
  }
}
function call(c,add){
  const f=c.f
  for(const [k,p]of Object.entries(f.pack))if(k!==f.rider&&p.at!==c.at&&!(k==='self'&&f.loan))
    add('fetch'+k,'Call '+title(f,k)+' here',{hours:f.pact==='cut'?0:2,hint:'Move this sleeper from '+c.place(p.at).name+'.'},()=>{
      p.at=c.at;f.page='lead';c.log('Two tugs and a long wait. The red wool reels in. '+title(f,k)+' sleeps at your feet.')
    })
}
function jumps(c,add){
  const f=c.f,p=body(f)
  for(const at of Object.keys(memories[f.rider])){
    if(at===c.at||Object.hasOwn(p.mem,at)&&count(p)!==3)continue
    if(c.at!==home&&count(p)!==3)continue
    add('seek'+at,(count(p)===3?'Run home to ':'Follow a scent to ')+c.place(at).name,{group:'First journeys',hours:1,hint:memories[f.rider][at].title+'. Spend one breath.',disabled:p.stock?'':'Eat a loaf or sleep.'},()=>{
      p.stock--;c.move(at);c.log('There’s a kink in the lead. You put your nose to the place where the kink was. '+c.place(at).name+'.')
    })
  }
}
function refill(c,add){
  const f=c.f,p=body(f)
  if(p.stock===capacity(p))return
  add('eat','Share a loaf with '+p.name,{group:'Breath',hours:0,cost:{bread:1},hint:'Fill breath to '+capacity(p)+'.'},()=>{
    p.stock=capacity(p);c.log('You feel a portion settle in each of your stomachs.')
  })
  if(c.state.bag.huntMilk||c.state.bag.mothDust){
    for(const k of ['huntMilk','mothDust'])if(c.state.bag[k])add('give'+k,'Feed the family '+c.item(k).name.toLowerCase(),{group:'Breath',hours:0,cost:{[k]:1},hint:'Refill every body and recover 6 health.'},()=>{
      for(const k of [...ids,'wolf'])if(body(f,k))body(f,k).stock=capacity(body(f,k))
      c.heal(6);c.log('A sigh goes down the line from one chest to the next.')
    })
  }
}
function magic(c,add){
  const f=c.f,id=f.rider,p=body(f)
  const cast=(key,label,n,hint,effect,opts={})=>add(key,label,{group:'Waking magic',hint:n+' breath. '+hint,hours:0,disabled:p.stock<n?'Share a loaf or sleep.':'',...opts},()=>{p.stock-=n;effect()})
  if(id==='hare'){
    for(const [i,name]of ['Near','Far'].entries()){
      const at=f.holes[i]
      if(at===c.at)continue
      if(at)cast('jump'+i,'Jump to '+c.place(at).name,1,'No time passes.',()=>{c.move(at);f.page='lead';c.log('You pull your hindquarters through the last inch of the road.')})
      if(!f.holes.includes(c.at))cast('hole'+i,'Set the '+name.toLowerCase()+' bolt-hole here',1,at?'Replaces '+c.place(at).name+'.':'Remember this post.',()=>{
        f.holes[i]=c.at;c.log('You scratch until you can fit one ear in the new hole. '+name+' bolt-hole at '+c.place(c.at).name+'.')
      },{hours:1})
    }
  }
  if(id==='bird'){
    for(const [k,name,t,line,...marks]of voices)if(!marks.length||marks.some(c.done))
      cast('sing'+k,'Speak as '+name,2,traits(t)+' for 16 hours in any body with the lead. Replaces your last song.',()=>{
        f.voice=k;f.until=c.hour+16;f.page='lead';c.log(line)
      })
  }
  if(id==='pike'){
    for(const [from,to,n]of [['wood','ink',2],['salt','fish',3],['cloth','oil',3],['ore','iron',1],['iron','gem',1],['gem','coin',14],['brewDross','brewOil',1],['huntMilk','mothDust',4]]){
      if(!c.items[from]||!c.items[to]||!c.has(from))continue
      cast('gulp'+from,'Turn '+c.item(from).name.toLowerCase()+' into '+n+' '+c.item(to).name.toLowerCase(),from==='iron'?3:1,'Also heal 4.',()=>{
        c.give(to,n);c.heal(4);c.log('Down it goes. When you yawn, '+c.item(to).name.toLowerCase()+' comes tumbling out.')
      },{cost:{[from]:1},hours:1})
    }
    cast('water','Swallow the dew',2,'Heal 10.',()=>{c.heal(10);c.log('For a moment you remember every rainstorm that ever fell on this place.')})
  }
  refill(c,add)
}
export function field(c,add){
  const f=c.f,id=f.rider,p=body(f)
  if(f.page==='magic'||f.page==='call'){
    if(f.page==='magic')magic(c,add)
    else call(c,add)
    menu(c,add,'back','Back to the lead','lead')
    return
  }
  if(f.page!=='lead'){
    if(c.at!==home)menu(c,add,'open','Take up Bette’s lead','lead',title(f,id)+' awake. Change bodies or use magic.')
    return
  }
  if(id!=='self'){
    if(id==='wolf')wolfMagic(c,add)
    else {teach(c,add);jumps(c,add)}
    if(grown(p))menu(c,add,'magic',({hare:'Dig or jump to a bolt-hole',bird:'Borrow a voice',pike:'Swallow and transform'})[id],'magic',breeds[id].intro)
    refill(c,add)
  }
  for(const [k,q]of Object.entries(f.pack))if(k!==id){
    add('wake'+k,(k==='self'?'Wake in your own body':'Wake in '+title(f,k))+' at '+c.place(q.at).name,{group:'Change bodies',hours:q.at===c.at||f.pact==='cut'?0:1,hint:'Leave '+title(f,id)+' here.'+(k==='self'&&f.loan?' Pause the outing.':'')+(k==='self'?'':' '+traits(skills(f,k))+'.')},()=>wake(c,k))
  }
  if(Object.entries(f.pack).some(([k,q])=>q!==p&&q.at!==c.at&&!(k==='self'&&f.loan)))menu(c,add,'call','Bring a sleeper here','call',f.pact==='cut'?'Choose a body to call instantly.':'Choose a body to call. Two hours.')
  if(c.at!==home)add('wheel','Follow the lead to the Water Spaniel',{hours:2,group:'Bette’s lead',hint:'Travel in the current body. Leave sleepers where they are.'},()=>{
    f.page='';c.move(home);c.log('Bette takes the slack out of the line. The boards knock against your feet.')
  })
  lend(c,add)
  loop(c,add)
  menu(c,add,'close','Coil up the lead','','Keep traits. Take off the charm to pause them.')
}
export function fieldJournal(c){
  const f=c.f
  return roster(c)+' Wear Bette’s lead to switch at the Water Spaniel, any Survey station, the far crossroads or an old landmark outside town.'+
    (adults(f).length?f.pact?' Take more rescues inside the shirt at the Water Spaniel.':' Return to the Water Spaniel for the Hunt.':' Raise a spell from Meck’s nightshirt at the Water Spaniel off Houndfell. Follow two scents from there.')
}

