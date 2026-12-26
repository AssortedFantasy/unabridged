// dream/portrait reads f.diary only after waking:down. Integers 0..3 are
// the four hands, 4..7 the four voices in the order listed below.
// Opt-in diary. Event names and quantities come from play. A single sentence
// of each kind is enough. No log inspection, no calls into another adventure.
const kinds=[
  ['Take','Gain an item other than coin','haul','I try on the weight of everything.'],
  ['Hide','Wait one hour','stealth','So there’s a difference between keeping still and being made of stone.'],
  ['Give','Spend coin','luck','How light a pocket can become in the company of other pockets.'],
  ['Bite','Gain experience','focus','My jaw aches the way a hand aches after writing.'],
  ['Find','Change locations','sight','My first horizon! Much farther down than I thought.'],
  ['Name','Earn a deed','spirit','My first piece of the past with writing under it.'],
  ['Keep','Rest','warmth','Next time I want my own side of the pillow.'],
  ['Spit out','Use or sell a non-coin item','speed','I let a little of myself out and no one rushes to put it back.']
]
const held=c=>c.state.gear.head==='wakingHat'
const howMany=(f,side)=>kinds.filter((_,i)=>Math.floor(i/4)===side&&f.diary[i]).length
const complete=f=>howMany(f,0)>=2&&howMany(f,1)>=2
const trail=f=>Object.values(f.diary).join(' ')
export function status(f){
  if(!f.companion)return 'The knight wants to come down from the wall.'
  if(f.free)return f.companion+' has a life beyond the wall.'
  return f.companion+' · '+howMany(f,0)+' hand, '+howMany(f,1)+' mouth. '+(complete(f)?'Read the hat at the lemon stall.':'Wear the hat to collect two of each.')
}
export function observe(c,a,old){
  const f=c.f
  if(!f.companion||!f.listening||!held(c)||a.module==='waking'||a.id==='wear:wakingHat')return
  const s=c.state,d=f.diary
  function add(i,phrase){
    if(d[i])return
    d[i]=phrase
    c.log(f.companion+' · '+phrase+' '+kinds[i][3])
  }
  if(!d[0])for(const [id,n] of Object.entries(s.bag))if(id!=='coin'&&n>(old.bag[id]||0)){
    add(0,'I take '+c.item(id).name.toLowerCase()+' at '+c.place(c.at).name+'.');break
  }
  if(a.id==='wait')add(1,'I hide in an hour at '+c.place(c.at).name+'.')
  const paid=(old.bag.coin||0)-(s.bag.coin||0)
  if(paid>0)add(2,'I give '+paid+' coin at '+c.place(old.at).name+'.')
  if(!d[3])for(const key of Object.keys(s.xp))if(s.xp[key]>(old.xp[key]||0)){
    add(3,'I bite into the art of '+key+' at '+c.place(old.at).name+'.');break
  }
  if(old.at!==s.at)add(4,'I find '+c.place(s.at).name+' on the other side of '+c.place(old.at).name+'.')
  if(!d[5])for(const key of Object.keys(s.marks))if(!old.marks[key]){
    add(5,'I name this day “'+s.marks[key].title+'”.');break
  }
  if(a.id==='rest')add(6,'I keep a whole night of '+c.place(c.at).name+' folded under my tongue.')
  if(!d[7])for(const [id,n] of Object.entries(old.bag))if(id!=='coin'&&n>(s.bag[id]||0)){
    add(7,'I spit out '+c.item(id).name.toLowerCase()+' at '+c.place(old.at).name+'.');break
  }
  if(Object.keys(d).length===8){
    f.listening=false
    c.log('All eight lines are in the hat. Return to the lemon stall.')
  }
}
export function bonuses(c){
  const f=c.f
  if(!f.free||!held(c))return
  return Object.fromEntries(f.colour.map(i=>[kinds[i][2],1]))
}
export function brim(c,add){
  const f=c.f,opt={group:'A hat of his own',hours:0}
  if(f.archive||!c.done('waking:crowd'))return
  if(c.done('dream:playbill')&&c.items.dreamReed){
    add('readBook','Read the opera inside the hat',opt,()=>c.log(c.state.flags.dream.booklet))
    add('opera','Stage door to the theatre on the thumb',{group:opt.group,hint:'Go to the band inside Mrs Batt’s needle.'},()=>{
      c.move('dreamStage');c.log('Linnet folds the world into a little cone of yellow light. The band has been expecting you.')
    })
  }
  if(!c.has('wakingHat')){
    add('mendHat','Make another hat of a hundred heads',{...opt,hours:1,cost:{cloth:1}},()=>{
      c.give('wakingHat');c.log('Everyone tries it on. Now it will do.')
    })
    return
  }
  if(!f.companion){
    add('name','Help the knight into your hat',{...opt,
      hint:'Name him. While you wear the hat he remembers eight kinds of experience. Read them here.',
      input:{label:'What does he like to be called?',initial:'Pipkin',limit:24}},n=>{
      f.companion=n||'Pipkin';f.listening=true
      c.log('You hold the hat upside down. It takes him the best part of a minute to fall that far.\n\n“'+f.companion+',” he says, from just behind your ear. He’s small now. At the very top of the wall the empty knight is looking into his hand to see where he’s got to.\n\nWear the hat of a hundred heads. Teach him two things with your hands and two with your mouth. Wait, trade, travel or rest. Come back to the stall to read what he writes.')
    })
    return
  }
  add('diary','Read the lining',{...opt,hint:status(f)},()=>{
    c.log((trail(f)||'So far just the name.')+'\n\n'+kinds.map(([v,h,t],i)=>(f.diary[i]?'✓ ':'')+v+' · '+h+' · '+t).join('\n'))
  })
  if(Object.keys(f.diary).length<8)add('record',f.listening?'Pause the diary':'Resume the diary',opt,()=>{
    f.listening=!f.listening;c.log(f.listening?'He has found a bit of charcoal.':'He puts away the pencil and swings his legs.')
  })
  if(!f.free&&complete(f))add('freedom','Read his first four lines out loud',{...opt,hint:'Teach the hat two traits. You can change them at the stall.'},()=>{
    f.free=true;f.colour=[0,4].map(j=>kinds.findIndex((_,i)=>i>=j&&f.diary[i]))
    c.mark('down','Gave the thirteenth knight a life of his own');c.xp('heart',3)
    c.log(trail(f)+'\n\n“I,” he repeats a few times. And then, with a good deal of feeling, “You.”\n\nWhen he shakes your hand it feels like a fly landing, taking off and landing again. He tucks his little pencil up behind his ear and walks off on his own. The brim of your hat runs all the way round the world. He’ll be home by supper.')
    if(c.items.dreamReed)c.log('Mrs Batt takes bookings at the Sleepers’ Exchange by the Velvet Border. Conduct one concert inside her needle and you can put these lines on the stage.')
  })
  if(f.free){
    for(const [i,[v,,trait]] of kinds.entries())if(f.diary[i]){
      const side=i<4?0:1
      add('colour'+i,v+' · +1 '+trait,{hours:0,group:side?'Voice in the brim':'Hand in the brim',disabled:f.colour[side]===i?'Sewn in':'',hint:'Replace +1 '+kinds[f.colour[side]][2]+' while wearing the hat.'},()=>{
        f.colour[side]=i;c.log(f.diary[i]+' '+kinds[i][3])
      })
    }
    if(!f.all&&Object.keys(f.diary).length===8)add('full','Try the hat on the statue',opt,()=>{
      f.all=true;c.mark('portrait','Taught the stone eight ways to be alive');c.give('gem',2)
      c.log('It fits. For a moment all eight of your actions repeat themselves at forty times their proper size. One after the other, with a long breath between, like scenes on a frieze. In the crowd someone tugs at the hem of your coat.\n\n“Are you anybody famous?”\n\nYou say no. He takes your likeness in chalk anyway. For the use of your face, two hard bright stones.')
    })
  }
}
