// One-dimensional slingshots. Radii 0 and 12 are absorbing. A ship in a
// slot keeps moving at its new velocity on every beat. Resolve simultaneously.
export const flights={
  shift:{
    title:'Night shift',crew:[['Nap',8,0],['Nine',8,0],['Tin',5,0]],steps:7,bolts:0,dead:2,
    rule:'Lift Nap and Nine to 12. Tin is an empty reel. Drop it to 0 for a rocket.',
    lead:'The two men who beat the big drum are both trying to squeeze into the same half of it. The other half has the hole in it. You get them into separate skiffs. A third skiff carries an empty film can.',
    hint:'Kick off Tin twice, once with each man. Their speeds will carry them on. Use the rocket to get the last one home.',
    win:'Nap sits on the drumskin and Nine holds his knees while he bounces. Above the balcony a fruit bat unfolds itself and begins to dance. They have a key to the freight lift. It goes down a good deal farther than you would expect.',
    gift:'singularKey',
  },
  letter:{
    title:'A letter to the dead',crew:[['Bride',9,-1],['Groom',6,1],['Cake',7,0]],steps:9,bolts:1,dead:2,safe:2,
    rule:'Lift the couple. The glass hatch bounces anyone going faster than +2 back to 11 at speed −2. Cake is ballast.',
    lead:'There was a wedding in the dining room of the last train out of Ingot. It was such a long train that by the time the people in front died the people at the back were still drawing their wages. The replies to the invitations are still arriving.',
    hint:'Let the Groom coast. Give the Bride a push. Save one kick for the last door.',
    win:'The two take a long look at one another, then at the pile of correspondence. They ask for separate rooms with a connecting door. The first letter goes under it before breakfast.',
    gift:'singularPost',
  },
  milk:{
    title:'The school run',crew:[['Fin',6,0],['Scale',9,1],['Ice',5,1]],steps:8,bolts:1,dead:2,stops:[4,9],
    rule:'Land a passenger skiff exactly on 4 and on 9 on any beats. Lift both skiffs. Ice is ballast. The opening positions don’t count.',
    lead:'Cries like gulls. The negative children have been put on two traffic islands to wait out the fall. They cling together in gangs, making up songs about all the ways a bus driver can die.',
    hint:'Move Fin down to 4 right away. Look for the landing squares in the previews. The same skiff can make both stops.',
    win:'Sixty little people shaped like holes in the air scatter into the cinema. Their song about brake failure is so catchy that Tip has to go outside and walk it off.',
    gift:'singularBell',
  },
  split:{
    title:'Fission',crew:[['Lo',5,1],['Be',8,0],['Bass',7,3]],steps:8,bolts:3,together:true,
    rule:'Lift all three voices on the same beat. No ballast. The leading voice can lend speed to the others.',
    lead:'Ingot had one whale. When all the seas were gone she learned to live in sound. Bass, Belief and Loneliness are the three notes of her name. They can travel separately for a little time.',
    hint:'The rocket pushes add together. Try to equalise heights early. You can push a fast ship backwards before it flies out.',
    win:'Water beads on the walls. The sound turns once, inspecting the size of the room, decides it will do and lies down on the floor. On the moon overhead a glacial lake cracks from shore to shore.',
    gift:'singularWhale',
  },
  town:{
    title:'People who live in the titles',crew:[['Square',5,0],['Docks',7,2],['Print',9,0]],steps:10,bolts:5,stops:[3,8],safe:3,
    rule:'Touch 3 and 8 for the prison vans. Lift all three districts at +3 or slower. Faster ships bounce to 11 at −2. No ballast.',
    lead:'For the first time you see all the names go past at reading speed. A million extras. Streets and houses set in eight point type. A man looking up from the middle of a sentence, his hand half raised for a taxi.',
    hint:'A kick from Square to Print starts the first pickup. Push the bottom district hard. Let the top ones wait if you can.',
    win:'A man steps out into the aisle. A black cab stops for him. Then another, another. Streets unwind across the wall like rivers in flood. People coming home late from a shift that has lasted most of the age of the world.',
    gift:'singularType',
  },
}
export const hands={
  bus:['Dovey','Brake one skiff in place for one beat. It starts the next at rest.'],
  flood:['Crick','Once, swap two skiffs’ speeds before the tide.'],
  weather:['Marr','Once, turn a −1 tide into a +1 updraft for every skiff.'],
  wood:['Pipkin Wood','Catch the first occupied skiff to hit 0. It starts again from rest at 1.'],
  booth:['The two Tips','One extra rocket.'],
  outside:['◐','Once, turn the flight inside out. Each flying skiff takes radius 12 minus its own and reverses speed before the tide.'],
  none:['No crew','Fly on your own for a silver print.'],
}
export const tide=s=>s.beat%2===0?0:-1
export const flying=a=>a.h>0&&a.h<12
export const signed=n=>n>0?'+'+n:String(n)
export function start(g,hand='none'){
  return {ships:g.crew.map(([,h,v])=>({h,v})),beat:0,used:false,stops:[...(g.stops||[])],bolts:g.bolts+(hand==='booth'?1:0),hand}
}
export function result(g,s){
  const live=s.ships.filter((a,i)=>i!==g.dead)
  if(live.some(a=>a.h<=0))return 'A skiff went under.'
  if(live.every(a=>a.h>=12))return s.stops.length?'Missed stop '+s.stops.join(' and ')+'.':'safe'
  if(g.together&&live.some(a=>a.h>=12))return 'The voices arrived apart.'
  if(s.beat>=g.steps)return 'Out of light.'
  return ''
}
export function orders(g,s){
  const list=[],name=i=>g.crew[i][0]
  const open=s.ships.flatMap((a,i)=>flying(a)?[i]:[])
  for(const a of open)for(const b of open)if(a!==b)
    list.push(['k'+a+b,name(a)+' → '+name(b)])
  list.push(['drift','Coast'])
  if(s.bolts)for(const a of open)list.push(['r'+a,'Rocket · '+name(a)])
  if(!s.used)switch(s.hand){
    case 'bus':for(const a of open)list.push(['b'+a,'Brake · '+name(a)]);break
    case 'flood':for(const a of open)for(const b of open)if(a<b)list.push(['s'+a+b,'Swap · '+name(a)+' & '+name(b)]);break
    case 'weather':if(tide(s))list.push(['lift','Updraft']);break
    case 'outside':list.push(['flip','Invert']);break
  }
  return list
}
export function fly(g,s,cmd){
  const ships=s.ships.map(a=>({...a}))
  const next={...s,beat:s.beat+1,stops:[...s.stops],ships}
  const notes=[]
  const a=ships[cmd[1]],b=ships[cmd[2]]
  if(cmd[0]==='k'){a.v-=2;b.v+=2}
  else if(cmd[0]==='r'){a.v+=2;next.bolts--}
  else if(cmd!=='drift'){
    next.used=true
    if(cmd[0]==='s')[a.v,b.v]=[b.v,a.v]
    if(cmd==='flip')for(const p of ships)if(flying(p)){p.h=12-p.h;p.v=-p.v}
  }
  for(const [i,p] of ships.entries()){
    if(!flying(p))continue
    const name=g.crew[i][0]
    if(cmd[0]==='b'&&p===a)p.v=0
    else p.v+=cmd==='lift'?1:tide(s)
    p.h+=p.v
    if(p.h<=0){
      p.v=0;p.h=0
      if(i===g.dead){
        next.bolts++;notes.push('rocket recovered')
      }else if(s.hand==='wood'&&!next.used){
        p.h=1;next.used=true;notes.push('caught '+name)
      }
    }else if(p.h>=12){
      if(g.safe&&p.v>g.safe){p.h=11;p.v=-2;notes.push(name+' bounced')}
      else{p.h=12;p.v=0}
    }else if(i!==g.dead&&next.stops.includes(p.h)){
      next.stops.splice(next.stops.indexOf(p.h),1)
      notes.push('boarded at '+p.h)
    }
  }
  return {next,notes}
}
