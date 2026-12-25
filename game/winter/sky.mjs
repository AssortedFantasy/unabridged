// Bearings on a twelve-division ring. Take the short arc between
// derotated sightings. The two flanking worlds move at different rates.
import {clear,fronts,weather,addHeat,trust,friend,ready,cap,notice,win} from './base.mjs'
const stars={
  red:{name:'Red Ladle',centre:11,radius:2,speed:1,
    tooth:'It has a red handle and a bowl of seven small coals. For one second there is an eighth and then you see it is an open door.',
    gulf:'A dark shape crosses the red star again and again. Each time it lifts a small round object out in front of it.',
    sight:'The darkness falls away. You are looking down into an enormous kitchen. The red star is a row of cooking fires on a hook of land between two black rivers. Somebody is making pancakes. Every time he holds up the pan to toss one the star goes out.\n\nA woman with her hair tied up in a rag is signalling with the oven door. “Seventeen safe. Has the baby come?”',
    need:'Send two lots of heat or one and the feast from the mess. Then open the letterbox.',
  },
  mill:{name:'The Mill',centre:4,radius:1,speed:-1,
    tooth:'A white point turning backwards against the procession of the other stars. With every turn there is a little jump.',
    gulf:'You can just divide the white light into four. Three of the lights are steady. The fourth is a quick flutter of wings.',
    sight:'Beyond the lens a thousand dark sails pass in front of a white fire. They are the wings of moths. Each moth carries a parcel of heat from the near side of a planet to the far side, which has no sun. A man no bigger than the end of a pin is trying to get a word in.\n\n“We have been going backwards for seven years,” he says at last. “On the whole we were better off going forwards.”',
    need:'Bring the mirror flywheel to rest. They pay in heat on every dark passage.',
  },
  seed:{name:'Buried Seed',centre:8,radius:2,speed:2,
    tooth:'The dark star is visible only because it has a perfectly round hole through it. Through the hole you can see an orange glint.',
    gulf:'A little tail of orange fire hangs from the lower rim. Every few moments it contracts like a pupil in a bright room.',
    sight:'It opens like a pine cone. You see the fires of a multitude of houses, running all the way up the inner walls of a hollow globe. One of them is your stove. You see your own eye at the glass.\n\nAn old man with a white fox asleep on his lap explains very slowly that the houses are a collection of last minutes. “You’ll have had a hand in sending people here. Amber, is it? We’ve had them in salt, and in cold butter.”',
    need:'Copy a pattern of shutters. Find the keeper’s last minute at the centre of the Seed.',
  },
}
const ids=Object.keys(stars)
const site=c=>c.at==='winterTooth'?'tooth':'gulf'
const ring=n=>((n%12)+12)%12
const rotate=(s,w)=>ring(s.speed*w)
const point=(s,w,p)=>ring(s.centre+rotate(s,w)+(p==='tooth'?s.radius:-s.radius))
const got=(f,k)=>f.sightings[k]||{}
const known=(f,k)=>got(f,k).tooth&&got(f,k).gulf
const field=c=>['winterTooth','winterGulf'].includes(c.at)
export function observe(c,add){
  if(!field(c))return
  const f=c.f,p=site(c)
  for(const [k,s] of Object.entries(stars)){
    if(got(f,k)[p])continue
    add('look'+k,'Sight '+s.name,{group:'Polar sights',disabled:!f.scope?'Build the horizon glass at camp':!clear(f)&&f.mate!=='rem'?'Wait for clear air or bring Rem':'',
      hint:'Record a bearing from '+(p==='tooth'?'the Tooth':'open water')+'. A pair will give the true direction.'},()=>{
      const data=f.sightings[k]??={}
      data[p]={point:point(s,f.watch,p),turn:rotate(s,f.watch)}
      c.xp('lore')
      c.log(s[p]+' Bearing '+data[p].point+', turn '+data[p].turn+'. '+(known(f,k)?'Solve the pair in the camp observatory.':'Take the second sight '+(p==='tooth'?'at the Gulf.':'on the Tooth.')))
    })
  }
}
function sheet(c,k) {
  const f=c.f, s=stars[k]
  const points=got(f,k)
  const decode=f.dial||c.done('crag:chart')||c.rank('lore')>=4
  const list=Object.keys(points).map(p=>{
    const t=points[p]
    return (p==='tooth'?'Tooth':'Gulf')+' '+t.point+' minus '+t.turn+(decode?' = '+ring(t.point-t.turn):'')
  })
  return s.name+' · '+(list.join(' · ')||'No sights.')+(known(f,k)&&decode?' · centre '+s.centre:'')
}
const bars=['shut','half','wide']
const connected=(f,k)=>f.tuned.includes(k)
const shifted=f=>f.turns.length===3
const canAim=f=>clear(f)||f.auto
export function skyText(c){
  const f=c.f,k=f.sky
  let text=''
  if(!k) text='Take one sight from Split Tooth and one from the Open Gulf for each star. Rem reads the dial if she trusts you.\n'+ids.map(x=>connected(f,x)?stars[x].name+' · aligned':sheet(c,x)).join('\n')
  else if(!connected(f,k))text=sheet(c,k)+'\nOn the ring from 0 to 11, subtract each turn from its bearing, adding 12 if negative. Aim halfway along the shorter arc between the answers. Wrong settings spend an hour.'
  else{
    text=stars[k].name+' · '+(canAim(f)?'visible':'clouded')+' · '+(f.signals[k]||0)+' sent. '+stars[k].need
    if(k==='mill')text+='\n'+(f.stillMill?'The mill turns with the sky.':'Vanes '+f.angles.join(' / ')+'. Bring all three to 0. Each gear adds 1 to its vane, 2 to the next, wrapping after 4.')
    if(k==='seed')text+='\n'+(f.sparkKey?'A minute is travelling.':'Memory: '+f.patterns.map(i=>bars[i]).join(' → ')+'. Your shutters: '+(f.turns.map(i=>bars[i]).join(' → ')||'none')+'.')
    if(k==='red'&&f.letter)text+='\n'+(f.people?'A landing party is home.':'The landing party needs the baby from the tower at the Gulf.')
  }
  if(f.mode!=='quiet')text+='\nRelay: '+stars[f.aim].name+' · '+(f.mode==='give'?'send 3 while heat ≥ 9':'collect 2')+' before stove duty.'
  return text
}
function align(c,add,k) {
  const f=c.f,s=stars[k]
  if(!known(f,k))return
  for(let i=0;i<12;i++){
    add('set'+i,'Aim at '+i,{group:i<6?'Dial 0–5':'Dial 6–11',disabled:canAim(f)?'':'Wait for clear air or fit tracking gear'},()=>{
      if(i!==s.centre){
        c.log('Only the hiss of empty air. You have the glass '+(ring(i-s.centre)<6?'clockwise':'counterclockwise')+' of the source.')
        return
      }
      f.tuned.push(k);c.xp('lore',2)
      c.log(s.sight)
      if(k==='mill')f.angles=[2,1,2]
      if(k==='seed')f.patterns=[c.rand(3),c.rand(3),c.rand(3)]
      if(f.tuned.length===3)c.mark('three','Measured the depth of three skies')
    })
  }
}
function send(f,k,n) {
  f.heat-=n
  f.signals[k]=(f.signals[k]||0)+1
  f.shone+=n
}
export function relay(c){
  const f=c.f
  if(f.mode==='give'&&f.heat>=9){
    send(f,f.aim,3)
    if(f.shone>=12&&!f.roof){f.roof=true;notice(c,'Something bright appears above the stove. A little round patch of your roof is becoming transparent. Look in the observatory.')}
  }
  if(f.mode==='draw')addHeat(f,2)
  if(f.stillMill&&!fronts[weather(f)][2])addHeat(f,2)
}
function link(c,add,k){
  const f=c.f,g='Heat exchange'
  add('send','Send a coal',{group:g,hint:'Send 3 heat to this world. Twelve in total can open a fourth line.',disabled:f.heat<3?'Need three heat':!canAim(f)?'Wait for clear air':''},()=>{
    send(f,k,3)
    c.log(({red:'You see the little red door open and shut. A child runs out into the dark with a bowl in both hands.',mill:'A dark sail lifts under the weight of your coal. The glint that goes round the far side is your fire, doing its bit.',seed:'You see a woman wake in a summerhouse and turn a page in her book. Somewhere three hours of darkness have passed.'})[k])
  })
  if(k==='mill'||k==='red'&&f.letter||k==='seed'&&f.sparkKey) {
    add('draw','Draw heat down',{group:g,hint:'Gain 5 heat. Star must be clear. Once per watch.',disabled:!canAim(f)?'Wait for clear air':f.withdraw===f.watch?'Lens cooling':f.heat===cap(f)?'Already full':''},()=>{
      f.withdraw=f.watch;addHeat(f,5)
      c.log('You put on a thick glove and open the little brass catch. A square of warm air slides out and sits like a cat in front of the stove.')
    })
  }
  if(f.auto) {
    for(const [id,label,hint] of [['give','Relay coals to this star','Send 3 per watch while at least 9 remain before sending.'],['draw','Run the mill backwards','Draw 2 per watch. The moths must be back on course.']]){
      if(id==='draw'&&(k!=='mill'||!f.stillMill)||f.aim===k&&f.mode===id)continue
      add('auto'+id,label,{group:g,hours:0,hint},()=>{
        f.mode=id;f.aim=k;c.log('You hook the gate to the clock wheel. '+hint)
      })
    }
  }
}
function red(c,add){
  const f=c.f
  if(!f.letter)add('letter','Open the letterbox',{disabled:(f.signals.red||0)+Number(f.rationsChoice==='feast')<2?'Send two coals, or one after the feast':'',hours:2},()=>{
    f.letter=true;trust(f,'noll',2);trust(f,'bell',2);c.mark('letter','Received a letter from the Saint Noon')
    c.log('“Dear Father. We are all quite safe. The wreck is on a tree. Walter is a partner in a good restaurant. I have a little boat and take the children across the river to school. Most of them can walk on the water but it wears out their shoes.\n\n“You will have guessed I showed the light on the wrong side. Our little ones’ right is your left. I am trying very hard to forgive myself for it. Bring the baby to the dark water. Say her name, or any name you’ve given her. Love, Leven.”')
  })
  if(f.letter&&!f.note)add('note','Write back to Leven',{hours:2},()=>{
    f.note=true;c.give('winterReceipt')
    c.log('Everyone gets three inches of paper. The captain uses his for a drawing of himself looking at a drawing of her looking at a drawing of him. It comes back with a bill for seventeen suppers stamped PAID IN FULL by Walter Bell.')
  })
}
function mill(c,add){
  const f=c.f
  if(f.stillMill){
    if(!f.school)add('teach','Put Rem in touch with the children',{hours:2,disabled:!ready(f,'rem')||!friend(f,'rem')?'Gain Rem’s trust and thaw her':''},()=>{
      f.school=true;c.mark('pupils','Taught a planet the winter names');c.give('winterWing')
      c.log('There are a great many children. You think perhaps she did not understand quite how many. Then you see who is coming down the aisles. Ten thousand teachers, every one in your little window the exact size of a pinhead. Rem takes a deep breath and calls the roll.')
    })
    return
  }
  for(let i=0;i<3;i++){
    const copy=f.angles.slice()
    copy[i]=(copy[i]+1)%5;copy[(i+1)%3]=(copy[(i+1)%3]+2)%5
    add('vane'+i,'Advance vane '+(i+1),{group:'Millwork',hint:'Vanes → '+copy.join(' / ')+'.',hours:0},()=>{
      f.angles=copy
      if(copy.some(Boolean)){c.log('A little click, a hesitation, a double click.');return}
      f.stillMill=true;c.mark('mill','Set the moths in motion');c.xp('craft',3)
      c.log('They stop. It is the first time anyone alive has seen them all at rest. Then one moth lifts a wing and the wind of it lifts another wing, and on like a fire taking in dry grass. The far side of the planet begins to thaw. They’ll give you two heat on each cloudy watch.')
    })
  }
  add('zero','Return to the witness marks',{group:'Millwork',hours:0},()=>{
    f.angles=[2,1,2];c.log('You take the pins out. The vanes fall back into their old position.')
  })
}
function seed(c,add){
  const f=c.f
  if(!f.sparkKey){
    for(const [i,label] of bars.entries())add('shutter'+i,'Set '+label,{group:'Copy the memory',hours:0},()=>{
      f.turns.push(i)
      if(!shifted(f)){c.log('The fox on the old man’s lap opens one eye.');return}
      if(f.turns.some((p,j)=>p!==f.patterns[j])){
        f.turns=[];f.patterns=f.patterns.slice(1).concat(c.rand(3));c.log('You have opened the wrong house. A little boy is fishing in a bath. Try the new pattern.');return
      }
      f.sparkKey=true;c.give('winterFlame')
      c.log('You see the keeper taking off her shawl. You see her stand on a stool and put her own face into the beam. You see, from the other end, the sudden fierce joy in her face at the sight of seventeen people alive and well and eating. The old man twists the whole minute up in a piece of paper for you. Take it to the tower.')
    })
  }
  if(f.woman&&!f.genesis)add('ages','Ask how many lamps there are',{hours:2},()=>{
    f.genesis=true;c.xp('lore',3)
    c.log('The old man closes the book. “How many? Oh. One.”\n\nHe points into the dark above him. You see a forest of ice, each tree a thousand million miles from its neighbour. At the root of the forest there is a very small room with a stove in it. The light travels up through every branch and out again through the tips. Each tip hangs over a house in a different winter.\n\n“Where the first fellow got the match I couldn’t tell you.”')
  })
}
function fourth(c,add) {
  const f=c.f
  if(!f.fourth){
    add('roof','Open the fourth line',{hours:2,hint:'Requires three aligned stars and twelve heat sent in total.',
      disabled:f.tuned.length<3?'Align all three stars':f.shone<12?'Sent '+f.shone+'/12':''},()=>{
      f.fourth=true
      c.log('You push a finger through the round hole in the roof and feel snow. Then you put your eye to it.\n\nThere you are, crawling away from the wreck of the Oatcake with snow in your mouth and the long night ahead of you. There is no light in the polar tower. The cold has got to you already. Somebody has to do something quite soon.')
    })
    return
  }
  if(!f.first){
    const n=f.nameChoice==='star'?6:12
    add('first','Light the beam over the wreck',{hours:2,hint:n+' heat. Send the first light back.',disabled:f.heat<n?'Need '+n+' heat':''},()=>{
      f.heat-=n;f.first=true;c.mark('first','Made a star out of a shipwreck');c.give('winterSun');c.xp('heart',3)
      c.log('You arrange the little cone over the hole in the roof. Hold it there with both hands while the heat goes out of the room. The first green things lift their heads on the ice. Somebody starts crawling towards them.\n\nAs you watch, the other you looks straight up. You have carried the memory of that face in the light ever since the wreck. You thought for a long time it was somebody you had lost.')
    })
    if(f.station&&!f.guest)add('guest','Slide your station register through',{hours:2},()=>{
      f.guest=true;c.give('winterPin')
      c.log('Your first guest signs with a shaking hand. The writing is a little different from yours. You have the same trouble with the downstrokes. You get your pin back from the other side of the paper.')
    })
  }
}
export function sky(c,add){
  const f=c.f,k=f.sky
  for(const id of ids)if(k!==id)add('star'+id,stars[id].name+(connected(f,id)?' · aligned':''),{group:'Sky',hours:0},()=>{
    f.sky=id;c.log(connected(f,id)?stars[id].sight:sheet(c,id))
  })
  if(f.mode!=='quiet')add('quiet','Stop the relay',{group:'Sky',hours:0},()=>{
    f.mode='quiet';f.aim='';c.log('You unhook the gate. The clock goes on counting.')
  })
  if(!f.first&&f.tuned.length)fourth(c,add)
  if(!k)return
  if(!connected(f,k))return align(c,add,k)
  link(c,add,k)
  ;({red,mill,seed})[k](c,add)
}
