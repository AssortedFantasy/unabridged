// A four-by-four lake under the desert. IDs are row-major, starting at A1.
// The quarry mouth (C2) is a wall until cut. Fields in lakeInit stay flat
// so old saves can acquire new branches of the flooded country.
export const lakeInit=()=>({
  dive:null, calves:[4,2,15], saw:7, fate:'', echo:0,
  grate:false, archive:false, tame:false, city:false
})
export const lake={name:'Under the salt',links:[],desc:'Pigeon brings you into a lake without a sky. Through your teeth you feel the shape of the country she is singing.'}
export const underwaterItems={
  monsoonJaw:{name:'Sawbone knife',slot:'hand',traits:{blade:2,dig:2},tags:'knife bone tooth',value:21,desc:'A hundred tiny grey teeth that will cut waxed cord under water.'},
  monsoonPith:{name:'Sliver of singing pith',slot:'charm',traits:{focus:2,spirit:2},tags:'shell music',value:23,desc:'The pattern of a family greeting held in the bone of a river. Carry it to the Little Knife at Rimhaven.'}
}
const rooms=[
  ['Iron Weir','A cage the size of a city gate with the bars bent inward. Behind it pale blind shrimp with exceptionally long feelers are playing in the current.'],
  ['Fever Beds','Above you, on the salt, lies a sanatorium. Water seeping between the pillars smells of mint. Patients hang damp white socks down here to keep them cool.'],
  ['The Bellows','The roof rises and falls with a long slow intake of breath. Grey pebbles drop off the ceiling. One has an eye and opens it as it passes.'],
  ['Sand Glass','A very thin stream of white sand falls from so far up that the grains go sideways for some years, it seems, before falling again.'],
  ['Rose Bower','The ends of millions of roots, red and pointed as the ends of new antlers. A large silver fish darts from root to root licking each one.'],
  ['Mother Lake','A dozen pale heads rise into the air beside you. One has a narrow white scar exactly where Pigeon has hers.'],
  ['The Long Pen','The gates are up. A tunnel lined with hoops leads miles into the rock. Faint in the distance, the blue lustre of open sea.'],
  ['Crow’s Nest','The top of a mast, with a single empty boot still roped to it. The sole is punched with three holes in a line.'],
  ['Printing Works','Fresh water cuts the reverse of a pattern through the salt. One day the sun will print on the floor of the lake in a hundred colours.'],
  ['Pillar','Solid limestone.'],
  ['Dead Air','You lift your head into an air pocket so still that your breathing will set the wind here for hours.'],
  ['The Far Orchard','Palm nuts roll along a ledge and drop off the edge, quite regularly, by twos. Trying to grow a forest over the abyss.'],
  ['Blue Sink','The shadow of the laundry cart goes over the water. A few flakes of soap drift down into the dark.'],
  ['Old Scales','Stone weights with holes in them. For a full-grown dolphin you would need three. The strings lie very white on the bottom.'],
  ['Under the Mill','Through a pinhole the millstones overhead send down a flat thrumming note. It sets the blue moss waving in long, slow combs.'],
  ['Clay Room','A soft country, steep enough to make you dizzy. Green outlines of flood after flood run round the walls like rings on the leg of a bird.']
]
const springs={8:'0-2',14:'0-5',3:'1-4',11:'1-5',0:'2-1',2:'2-6'}
const home=5,start=12,puppies=['Pip','Dash','Spoon'],birth=[4,2,15]
const code=n=>'ABCD'[n%4]+(1+Math.floor(n/4))
const label=n=>code(n)+' '+rooms[n][0]
const wall=(f,n)=>n===9||(n===6&&!f.grate)
const vent=(f,n)=>n===home||n===10||n===start||f.bores.includes(springs[n])||n===6&&f.fate==='sea'||f.ruling==='release'&&n in springs
const maxAir=c=>6+Number(c.f.talk||c.rank('wild')>=4)+Number(c.state.bag.reefLamp>0)
const adj=n=>[n-4,n+1,n+4,n-1].filter(i=>i>=0&&i<16&&(Math.abs(i-n)===4||Math.floor(i/4)===Math.floor(n/4)))
const saved=f=>f.calves.filter(n=>n===home).length
const kinds=['comes one','comes up to two','deaf · adjacent only']
function status(f){
  return puppies.map((name,i)=>name+' '+(f.calves[i]===home?'home':code(f.calves[i])+' ('+kinds[i]+')')).join(' · ')+(f.saw>=0?' · Saw '+code(f.saw):'')
}
export function sinkStatus(f){
  if(f.tame)return 'Pip, Dash and Spoon are home.'+(f.saw>=0?' Saw '+code(f.saw)+'.':'')
  return saved(f)+'/3 calves in Mother Lake. '+status(f)+'.'
}
const calling=f=>!f.tame||f.saw>=0
export function wetScene(c){
  const f=c.f,n=f.dive.n
  const air=rooms.map((_,i)=>vent(f,i)?code(i):'').filter(Boolean).join(', ')
  return label(n)+' · air '+f.dive.air+'/'+maxAir(c)+'. '+rooms[n][1]+
    '\n\n'+sinkStatus(f)+(calling(f)?' Pull or push down clear rows and columns.':'')+
    (!f.tame?' Bring calves to B2.'+(f.saw>=0?' The sawfish follows the same signals and scares calves back to their nurseries.':''):'')+
    '\n\nA–D west to east, 1–4 north to south. Stone at B3'+(!f.grate?' and C2':'')+'. Air at '+air+'.'+
    (f.saw>=0?' Lead the sawfish into A1 to trap it'+(f.grate?' or C2 to send it out to sea.':'.'):'')+
    (f.echo?' Sound from '+code(f.echo-1)+'.':'')
}
function go(c,n){
  c.f.dive={n,air:maxAir(c)}
  c.move('monsoonLake')
  c.log('Pigeon takes the strap in her teeth. You pass through a cloud of loose salt into very clear, bitterly cold water. '+rooms[n][1])
}
export function diveIn(c,add){
  const f=c.f
  add('dive','Dive with Pigeon',{group:'Lake under the salt',hint:'Enter at A4.'+(f.tame?'':' Call the lost calves home to B2.')},()=>go(c,start))
  for(const [index,k] of Object.entries(springs)){
    const i=Number(index)
    if(vent(f,i))add('spring'+i,'Descend by '+label(i),{group:'Lake under the salt',hint:'Start here with full air.'},()=>go(c,i))
  }
  add('tune','Listen with your chin in the water',{hours:0,group:'Lake under the salt',hint:sinkStatus(f)},()=>{
    const note=calling(f)?'Low note pulls, sharp note pushes. Sound travels along clear rows and columns.'+
      (!f.tame?' Pip moves one space, Dash up to two. Spoon only feels a sound in the next chamber. Lead the calves to B2.':'')+
      (f.saw>=0?' The sawfish moves one space. Contact outside an air pocket costs two extra air.'+(!f.tame?' It scares away calves.':''):''):
      'Three replies come out of Mother Lake. Two high notes, and a tap on the sole of your foot.'
    c.log(note+'\n\nYou have '+maxAir(c)+' air. Swimming and sounding cost one. Air holes refill on arrival. Run out and Pigeon takes you back up. All animal positions hold. '+sinkStatus(f))
  })
}
function direction(n,source){
  if(n===source)return 0
  if(n%4===source%4)return n<source?4:-4
  if(Math.floor(n/4)===Math.floor(source/4))return n<source?1:-1
  return 0
}
function note(f,source,push,n,kind){
  const sign=direction(n,source)
  if(!sign||kind===2&&!adj(n).includes(source))return n
  for(let i=n+sign;i!==source;i+=sign)if(wall(f,i))return n
  let result=n
  for(let i=0;i<(kind===1?2:1);i++){
    const y=result+(push?-sign:sign)
    if(!adj(result).includes(y)||wall(f,y))break
    result=y
    if(y===source||kind>=0&&y===home)break
  }
  return result
}
function sound(f,push){
  const source=f.echo?f.echo-1:f.dive.n
  const saw=f.saw<0?-1:note(f,source,push,f.saw,-1)
  const result=[],changes=[]
  let newHome=0
  for(let i=0;i<3;i++){
    const n=f.calves[i]
    let e=n===home?home:note(f,source,push,n,i)
    if(e===saw&&e!==home&&saw!==0&&saw!==6){
      e=birth[i];changes.push(puppies[i]+' flees to '+code(e))
    }else if(e!==n){
      changes.push(puppies[i]+' → '+(e===home?'home':code(e)))
      if(e===home)newHome++
    }
    result.push(e)
  }
  if(saw!==f.saw)changes.push(saw===0?'trap Saw':saw===6?'free Saw':'Saw → '+code(saw))
  return {saw,result,newHome,changes}
}
function leave(c,text){
  c.f.dive=null;c.f.echo=0;c.move('monsoonSink')
  c.log(text)
}
function swim(c,n){
  const f=c.f,d=f.dive
  d.n=n;f.echo=0
  if(vent(f,n))d.air=maxAir(c)
  else{
    d.air--
    if(n===f.saw){d.air-=2;c.log('That pale flank is moving! Your chin catches the edge of a fin. Two extra air lost.')}
    if(d.air<=0)leave(c,'The dim light closes to a point. Pigeon jams her nose into your armpit and swims you up the nearest crack. The animals hold their places while you get your breath.')
  }
}
function airNote(f,n,saw=f.saw){
  if(vent(f,n))return 'Full air.'
  const left=f.dive.air-1-(n===saw?2:0)
  return left<=0?'Out of air. Surface at the Sink.':left+' air left.'
}
function family(c,total){
  const f=c.f
  if(total>=2&&!f.pod){
    f.pod=true;c.mark('pod','Sang the river family back together')
    c.log('The grey elder backs out of the pool and strikes the rock with the full length of her body. Every animal in the lake joins her. The roof begins to fill with white light. The Standing Fall is running uphill! Ride it from the Sink. Pigeon has learned to hold one more breath.')
  }
  if(total===3&&!f.tame){
    f.tame=true;c.mark('three','Guided all three calves to Mother Lake')
    c.give('monsoonPith');c.xp('heart',3)
    c.log('The family dives. For a moment Pigeon hangs back, the strap still in her teeth. You unbuckle it. She goes down with them.\n\nWhen you next see her she has a little sliver of singing pith to give you. The wild calves have learned your call. You will have company on the river as long as you want it.')
  }
}
export function lakeActions(c,add){
  const f=c.f,n=f.dive.n
  for(const k of adj(n)){
    if(wall(f,k))continue
    const dir=k===n+1?'East':k===n-1?'West':k<n?'North':'South'
    add('swim'+k,dir+' · '+label(k),{group:'Swim',hint:airNote(f,k)},()=>{
      c.log(rooms[k][1]);swim(c,k)
    })
  }
  if(calling(f))for(const push of [false,true]){
    const plan=sound(f,push)
    const report=plan.changes.join(' · ')
    add(push?'push':'pull',(push?'Sharp · push':'Low · pull')+' from '+code(f.echo?f.echo-1:n),{
      group:'Sound',disabled:report?'':'No one moves',hint:report+' '+airNote(f,n,plan.saw)
    },()=>{
      f.saw=plan.saw;f.calves=plan.result
      c.log((push?'A single crack like an oar breaking. ':'You feel the low note in your jaw. ')+report+'.')
      if(f.saw===0){
        f.fate='trap';f.saw=-1;c.give('monsoonJaw');c.mark('trap','Brought down the saw at the Iron Weir')
        c.log('The saw runs right into the teeth of the grate. In its stomach a piece of blue china, a bare white stick and a little purse of sovereigns. The iron takes the spine. You take the jaw and eight coins.')
        c.give('coin',8)
      }
      if(f.saw===6){
        f.fate='sea';f.saw=-1;c.mark('sea','Let the saw go out to sea')
        c.log('The big animal is gone in a single rush. As the water falls back you see the small ones racing after it. Air blows into the Long Pen all the way from the salt sea. A new breathing place.')
      }
      if(plan.newHome){
        c.xp('wild',2);c.log('An old female rolls over and offers a fin. The young one holds fast to it.');family(c,saved(f))
      }
      swim(c,n)
    })
  }
  if(calling(f)&&(c.state.bag.tideSounder||f.archive)){
    for(const k of [n,...adj(n)]){
      if(wall(f,k)||k===(f.echo?f.echo-1:n))continue
      add('echo'+k,'Throw your voice to '+code(k),{group:'Speaking tube',hours:0,hint:'Sound once from this chamber. Swimming resets the tube.'},()=>{
        f.echo=k===n?0:k+1;c.log('The sound of your own pulse comes back from '+label(k)+'.')
      })
    }
  }
  if(!f.grate&&adj(n).includes(6)){
    add('gate','Raise the net in C2',{group:'The Long Pen',hours:2,hint:'Open a shortcut and a way out for the saw. '+airNote(f,n),disabled:f.talk||c.rank('blade')>=3||c.state.bag.tideSounder?'':'Speak to Ber from the White Run, carry a ship’s sounding pipe or learn Blade 3.'},()=>{
      f.grate=true;c.log('There is no need to cut the net. You turn the hidden wheel. A thing left here by the sea lords rolls up neatly for the first time in seven years.');swim(c,n)
    })
  }
  if(n===6&&!f.city)add('city','Slip into the hoops',{group:'The Long Pen',hint:'Find the makers of the net. '+airNote(f,n)},()=>{
    f.city=true;c.mark('pen','Found a naval prison in the salt')
    c.log('The rings once held up a false roof. On the wall are scratches made by hundreds of blunt instruments working against the iron. You put your hand on one. The last dolphin to leave this room was quite small. A handbill gives the rate for delivery of live animals to the Navy. The corners have been eaten off.');swim(c,n)
  })
  add('rise','Surface at the Blue Sink',{group:'Swim',hours:0,hint:'Keep all changes and animal positions.'},()=>leave(c,'You come up through the bright blue water with your hair very stiff from the salt.'))
}
