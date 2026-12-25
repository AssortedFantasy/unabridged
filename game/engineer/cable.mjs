import {works} from '../wright/local.mjs'
// At oxHorn the lens and witness both open sight, but the assembly must
// still pass the Act. Each successful cable route supplies a deed tow0..3.
// engineer:walk / launch / winter name the final fate of the wax city.
export const tows=[
  {name:'Glacier fire',cap:4,wind:[0,2,-2],goods:[['hose',3,1],['axe',1,1],['water',4,2],['crew',2,3]],
   lead:'The last fire runs through grass like a dog after a rabbit. Water and hose must reach different stations. Rook wants the first sling to carry an axe. “If you see a man on fire with his arms stretched out like that, you cut him down whatever he says.”',
   end:'The first man you cut down weighs no more than a child. There is a ridge of cold wax up his back where the halves of the mould came together. Rook lays him in the grass. By degrees his arms come down and he begins to talk.\n\n“I was only hanging up the washing.”'},
  {name:'The parlour under the tongue',cap:3,wind:[-2,2,3],goods:[['diver',2,1],['bell',4,2],['hoist',3,3],['oil',1,2]],
   lead:'They have a listening room under the beast’s tongue. A torrent has come down off the glacier straight into it. There are still people in there, tapping messages on a brass bell. The sound comes out very small, like a teaspoon against the rim of a glass.',
   end:'When the bell comes up, Etta’s little friend is sitting on the clapper with her shoes around her neck. She holds up ten fingers. Etta holds up ten. They do it again and again. “I’m telling her how many days,” says Etta, “since we went fishing.”'},
  {name:'Red pasture',cap:3,wind:[3,-4,-2],goods:[['hearth',4,3],['hide',3,2],['seeds',1,1],['soil',2,3]],
   lead:'The thaw uncovers a dark scar along the shoulder. Underneath it is green. A meadow under glass. Rook presses his forehead to the surface. “The old summer. I knew they’d put it by somewhere.”',
   end:'A little heat opens the case. The lawn comes out in one continuous strip, complete with a picnic and an unstruck tent. You shake it out over the scorched ground. A child runs across it, out of the last summer of the old world and into this one, chasing a red ball.'},
  {name:'The valve house',cap:2,wind:[-3,4,0],goods:[['flywheel',5,2],['wax',1,3],['jack',3,1],['tools',2,2]],
   lead:'Halfway down a bad air shaft an enormous bronze flower opens and shuts. It is beating, slowly, on the last coals of the old fire. Vel takes you by the wrist. The flutter beneath your own skin falls into step.',
   end:'With the new wheel in place the valve runs easily. You watch a little river of white wax ascend through pipes as clear as your mother’s best glass. High above, in a back yard in the workers’ quarter, a pair of hands begins pegging wet sheets to a line.'}
]
export const cableInit=()=>({route:-1,hooks:[0,1,2,3],trim:0,hauls:tows.map(()=>false)})
const arms=[-2,-1,1,2]
const bonus=f=>Number(f.services[2]||f.bridges.filter(k=>k===2).length>=2)+Number(!!f.melt||!!f.ships[4]||f.motors.filter(Boolean).length>=4)
const reach=f=>2+Number(f.proposals[0]===0)+Number(f.proposals[1]===1)+Number(!!f.ropes)+Number(f.services[4])
export function lift(f,j=f.route){
  const o=tows[j]
  const moments=o.wind.map((air,k)=>f.hooks.reduce((n,g,i)=>{
    const [,weight,dest]=o.goods[g]
    return n+(dest>k?arms[i]*weight:0)
  },air+f.trim))
  const cap=o.cap+bonus(f)
  const failed=moments.findIndex(t=>Math.abs(t)>cap)
  return {moments,cap,failed}
}
const result=r=>r.moments.join(' / ')+(r.failed<0?' · balanced':' · tips on leg '+(r.failed+1))
export function hornScene(c){
  const f=c.f
  if(f.contact)return 'A long grey line sags across the gulf. As you watch, something about the size of a flea sets out along it from the other horn. Halfway over it resolves into a two-storey house.'
  if(f.eye)return 'The other ox is so close you can see a sailor’s trousers drying from a spar high above its eye. No breath comes out of the beast. You watch for a very long time.'
  return 'A pair of horns curve towards the sun. One is built over with villas. On the other you make out fields of snow, and much further away, a thread of black smoke.'
}
export function hornActions(c,add){
  const f=c.f,g='Horizon glass'
  if(!f.eye){
    add('watch','Look across the gap',{group:g,hours:f.motors[4]||works(c,'study')?0:2,hint:'Use the Quiet or an instrument room for an instant sight.'},()=>{
      f.eye=true;c.xp('lore')
      c.log(f.motors[4]?'Through the glass you see every hair on the back of a hand pressed flat against the sky. Then the hand turns palm upwards and you notice the sixth finger.':'At the top of a breath you catch sight of a face like a yellow moon. The eye is rimmed with frost. Far up in the lashes somebody has built a little red fire.')
      c.log('You set a marker on the nearer horn and wait for it to move out of line. It never does. The far horn belongs to another ox altogether.')
    })
  }else if(!f.contact){
    add('cable','Throw the first line to Bow',{group:g,hours:2,disabled:!f.act?'Pass the three orders at the Comb assembly.':'',hint:'The keeper has a rocket and a ball of silk.'},()=>{
      f.contact=true;c.mark('contact','Made fast to a second country')
      c.log('At the apogee of its flight the rocket turns and shows you its bright face. You hear a little cry beside you. The keeper has burnt her hand right through. She holds it up to the light with a queer, satisfied smile.\n\n“Look,” she says. “Just as I thought.” Around the edges of the hole the wax has begun to set.')
      c.log('On the far horn a customs man named Rook winds in the silk line. He has six fingers and a list of missing towns.')
    })
  }
  if(f.contact)add('bow','Cross to Bow’s customs post',{group:g},()=>{c.move('oxBow');c.log('The line sings a very deep note. Out in the middle you feel the air getting colder between your fingers.')})
}
export function cableScene(c){
  const f=c.f,o=tows[f.route]
  if(!o)return 'Beyond the post a city is coming to pieces. In the cold streets people are bandaging one another with strips of warm cloth. '+f.hauls.filter(Boolean).length+' of four stations supplied. '+(f.ending?'Rook’s last sheet is pinned to the shutter.':'Rook needs two deliveries before he can open the hall of bodies.')
  const r=lift(f)
  return o.name+' · Trim '+f.trim+' (±'+reach(f)+'). Gusts '+o.wind.join(' / ')+'. Keep each leg within ±'+r.cap+'.\n\n'+f.hooks.map((x,i)=>{
    const [name,w,s]=o.goods[x]
    return arms[i]+' · '+name+' ×'+w+' to stop '+s
  }).join('\n')+'\n\nTurns before each stop: '+result(r)+'. Multiply each weight still aboard by its hook number. Add gust and trim. Dropped loads stay off.'
}
export function cableActions(c,add){
  const f=c.f,g='Bow cable',o=tows[f.route]
  function a(id,label,hint,effect,opt={}){add(id,label,{hours:0,hint,group:g,...opt},effect)}
  a('back','Cross back to Clover','Keep the current loads.',()=>{c.move('oxHorn');c.log('You pass two birds flying in formation and a baker taking his oven home.')},{hours:1})
  if(o){
    a('cradle','Back to the freight list','Clear all four hooks.',()=>{f.route=-1;c.log('Rook checks the pins and stows the gear.')})
    const r=lift(f)
    a('haul','Send the cradle',result(r),()=>{
      if(r.failed>=0){
        c.log('On leg '+(r.failed+1)+' the load swings hard to the '+(r.moments[r.failed]>0?'right':'left')+'. Rook slips the catch and reels in the safety line. You can rearrange the same load.');return
      }
      if(!f.hauls[f.route]){
        f.hauls[f.route]=true;c.mark('tow'+f.route,'Supplied Bow · '+o.name);c.xp('craft',2);c.give('coin',6)
      }
      f.route=-1;c.log(o.end)
    },{hours:r.failed>=0?1:3})
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
      const hooks=[...f.hooks]
      ;[hooks[i],hooks[j]]=[hooks[j],hooks[i]]
      a('swap'+i+j,'Trade '+o.goods[hooks[j]][0]+' and '+o.goods[hooks[i]][0],result(lift({...f,hooks})),()=>{
        f.hooks=hooks;c.log('One sling passes over another. The scale reads '+result(lift(f))+'.')
      },{group:'Exchange hooks'})
    }
    for(const n of [-1,1])if(Math.abs(f.trim+n)<=reach(f))a(n>0?'right':'left','Set trim to '+(f.trim+n),result(lift({...f,trim:f.trim+n})),()=>{
      f.trim+=n;c.log('Rook shifts his seat a single notch.')
    })
    return
  }
  tows.forEach((s,i)=>a('tow'+i,s.name+(f.hauls[i]?' · supplied':''),'Balance within ±'+(s.cap+bonus(f))+'.',()=>{
    f.route=i;f.hooks=[0,1,2,3];f.trim=0;c.log(s.lead)
  },{group:'Dispatches'}))
  if(!f.ropes)a('rig','Rig extra stays','Trim range +1. Free with a district medal rule or a heavy certificate.',()=>{
    f.ropes=true;c.log('Rook rigs a second line for the moving seat. The knots are arranged in sets of six.')
  },{cost:c.has('oxRule')||f.bridges.some(k=>k===2)?{}:{rope:1},hours:1})
  a('rigbook','Compare the two countries','Projects that help and the story of the yoke.',()=>{
    c.log('“This is Bow. That’s Clover. When we were young you could cross over through the buckle. Did you never wonder why the buckle was so big?” Rook rolls his sleeve up. Underneath the shirt his arm is all drips and candle ends.\n\nTwo heavy bridges or the fire train add 1 tolerance. Four engines, the melt harvest or the three widows add another. Winter, settlement on the plain and six alarm trains each give 1 extra trim.')
  })
  a('bodies','Go into the hall of bodies','Meet the sculptors.',()=>{
    c.move('oxHall');c.log('The room is hot and smells of honey. The sculptors work behind screens. You see the shadow of an arm taking the measure of an arm.')
  },{hours:1,disabled:f.hauls.filter(Boolean).length<2?'Supply two stations.':''})
}
const endings=[
 ['winter','Set the valley in ice','Preserve the models until the original families come back. Requires water from the glacier or a dew elevator.',
  f=>f.hauls[0]||f.motors[1],
  'The first frost rises in branches from the floor. The sculptors retire behind glass. Rook is last to go, turning the key a fraction at a time, until the lock shines out of his palm like a ring. In the new cold the wax is good for a thousand years. You carry the key out in a mitten.',
  'On clear nights you can look right down through two hundred feet of ice to where a plump woman with a needle is still considering how best to mend a certain coat.'],
 ['launch','Launch the city on the warm river','Put the moulds on barges and let each passenger choose a new shape. Needs the parlour, the famine packet or a divided lease.',
  f=>f.hauls[1]||f.ships[3]||f.proposals[2]===1,
  'They cast off one street at a time. Under the awnings people are trying on new fingers, new noses, one or two ambitious arrangements of the ears. Etta’s friend elects to keep her face as it is. She is having a pocket made behind each knee to keep her fishing line dry.',
  'The city sends postcards. On each card a message in a different hand, signed, with great ceremony, Rook.'],
 ['walk','Give Bow a heart of hot wax','Raise a walking image of Bow to carry them. Restore the pasture and the valve house, or commission all five engines.',
  f=>f.hauls[2]&&f.hauls[3]||f.motors.every(Boolean),
  'The first foot comes out of the snow like a hill turning over. Then a whole side of the mountain falls away and out he comes, shining pale and gold as a wedding candle. The image puts its nose to the nose of the dead ox. Clover blows gently out through his nostrils and every light in the city goes out.',
  'For miles along the old road beekeepers are putting up a new sort of hive, with a little glass door to sell the wax through. Bow leaves coins in the long grass where he has grazed.']
]
export function hallScene(c){
  const f=c.f
  return f.ending?endings.find(e=>e[0]===f.ending)[5]:f.secret?'The Six-Fingered College has enough wax left for one final commission. Rook has asked the model citizens to stand in the gallery so that you can see their faces.':'One sculptor looks up. You know her. You have seen that hand lose a little of itself in a rocket fire.'
}
export function hallActions(c,add){
  const f=c.f,g='College of bodies'
  add('post','Back to the customs post',{group:g},()=>{c.move('oxBow');c.log('At each turn in the passage the little wax masks look a little more like you.')})
  if(!f.secret)add('truth','Ask the keeper where the people went',{group:g,hours:0},()=>{
    f.secret=true;c.xp('lore',2)
    c.log('“Away with the rest of you. Clover took the living when the snow came and Bow lay down. He never got up. We were the little people you used to put in the window when you went away to sea. Fetch me back, that was what they used to say when they lit the wick.”\n\n“Every year somebody had to come over and make new ones for the newborns. Me, mostly. My sister the year I had the baby.”')
    c.log('She shows you the inside of her hand. The six-fingered palm has healed over. There is a thumbprint in the middle of it. You put your own thumb there and it fits exactly.\n\n“Don’t trouble yourself about which of us was made first,” she says. “You have a country to get home to. We’d like one too.”')
  })
  else if(!f.ending)for(const [id,label,hint,ok,scene] of endings)add(id,label,{group:g,hours:5,hint:hint+' Permanent.',disabled:ok(f)?'':'Still needs support.'},()=>{
    f.ending=id;c.mark(id,label);c.give('oxTwin');c.xp('heart',3);c.log(scene)
    c.log('On the sill of the last window you find a small yellow figure, well wrapped for travelling. Its back is to you. You can tell from the set of its shoulders that it is listening.')
  })
  if(f.ending&&f.hauls.every(Boolean)&&!f.reunion)add('reunion','Go fishing with the two girls',{group:g,hours:3},()=>{
    f.reunion=true;c.mark('reunion','Counted every day on two hands');c.give('fish',3)
    c.log('On the other side of the sluice the mud is quite soft. Etta and her friend take it in turns to press their hands into it, putting down days, weeks, whole years. You lend them your hands too. By nightfall the bank looks as though all the birds in the world have been here.')
  })
}
