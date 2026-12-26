export const bodies = {
  Cinder: [24, 15, 'voidRim', 'A burned pearl. From pole to pole a thread of red fire runs along the join.'],
  Lilt: [48, 150, 'voidChoir', 'A blue ball in a net of yellow string. When you run a finger over the glass it plays a scale.'],
  Arch: [72, 0, 'voidPort', 'The passage back to the Blue Stair looks the size and shape of a needle’s eye. A swift sails through it and banks hard against the sun.'],
  Quince: [96, 210, 'voidPith', 'A green planet with a deep dimple and a single, rather alarming leaf.'],
  Loom: [144, 40, 'voidSpoke', 'The striped giant wears a wedding ring. A stream of little green lights pours over its edge.'],
  Black: [-192, 86, 'voidTooth', 'Nothing at all. And then the window goes milk white as the bowsprit hits the shell.']
}
export const worlds = Object.keys(bodies)
export const port = w => bodies[w][2]
export const place = (name, desc, ...links) => ({ name, desc, links })
export const mod = (x, n) => (x % n + n) % n
export const angle = (w,t) => mod(bodies[w][1] + t % bodies[w][0] * 360 / bodies[w][0],360)
export const arc = x => mod(x+180,360)-180
const radius = w => (Math.abs(bodies[w][0])/24)**(2/3)
const deg = x => +x.toFixed(1) + '°'
const speed = w => 360/bodies[w][0]
export const cap = f => f.tank ? 14 : 9
const accessible = (f,w) => w!=='Black' || f.solved
const known = f => worlds.filter(w=>accessible(f,w))

// Circular coplanar reference orbits, r=1 on Cinder. Round the half-ellipse
// time to a playable hour, then aim at the moving destination. Weather magic
// buys a wider window, express transfers or a reversal of orbital motion.
export function plot(a,b,t) {
  const ra=radius(a), rb=radius(b), major=(ra+rb)/2
  const hours=Math.round(12*major**1.5)
  const opposed = speed(a)*speed(b)<0
  const kick = Math.abs(Math.sqrt(2/ra-1/major)-Math.sqrt(1/ra))
  const match = Math.abs(Math.sqrt(2/rb-1/major)-Math.sqrt(1/rb))
  const charge = 1 + Math.ceil(6*(kick+match)) + (opposed ? 3 : 0)
  const error = dt => arc(angle(b,t+dt+hours)-angle(a,t+dt)-180)
  const trimAt = dt => Math.ceil(Math.max(0,Math.abs(error(dt))-12)/36)
  const trim=trimAt(0), windows=[]
  // Keep the first departure at each better price. Direct flight already
  // beats every future arc needing four or more correction jars.
  let best=Math.min(4,trim)
  let delay=0
  // 12° sail can absorb half a step of the fastest relative motion.
  while (best>0 && delay<576) {
    const extra=trimAt(++delay)
    if(extra>=best)continue
    best=extra
    if(extra)windows.push({wait:delay,extra})
  }
  return {hours,charge,delay,miss:error(0),trim,windows}
}

export const shipPlaces = {
  voidArch: place('The moon’s back kitchen','The cook stands on a chair to beat the stars out of a doormat. She has a whole bucket of them, a tangle of tiny, wildly kicking legs. Behind her a scullery door opens into a little dark garden. The moonlight stops at its sill.', 'sky'),
  voidPort: place('March • The Arch','A line of cottages balanced on the wrong side of a stone arch. Through it you can see the cook in her kitchen and the floor rising up the wall to meet her feet. On this side the sun burns a deep violet. People here call it March, after the month the door appeared.'),
  voidShip: place('Aboard the Small Mercy','A cottage under full sail. The wind passes through a sheet of hammered silver, into the sitting room and out the chimney. In the cold ashes of the hearth the little planets roll on wire tracks.')
}
export function aboard(c) {
  const f=c.f, a=f.orbit
  const report = 'Orbit of '+a+' · '+deg(angle(a,c.hour))+' · Sun jars '+f.fuel+'/'+cap(f)+'.'
  const chart=known(f).map(w=>w+' '+deg(angle(w,c.hour))+' ('+bodies[w][0]+'h)').join(' · ')
  let line = f.dest ? course(c) : 'Choose a destination for flight times and costs. The sail refills anywhere. You can always call the cook for a lift.'
  return [report,line,chart].join('\n\n')
}
function course(c) {
  const {orbit:a,dest:b}=c.f
  const {hours,charge,delay,miss}=plot(a,b,c.hour)
  return b+' will be '+deg(angle(b,c.hour+hours))+' round the sun in '+hours+'h. Your free arc ends at '+deg(mod(angle(a,c.hour)+180,360))+'. Miss '+deg(miss)+'. A spread of 12° either way costs no extra. '+(delay?'Next window in '+delay+'h.':'In the window now.')+' Minimum '+charge+' jars.'
}
function arrive(c,w,mode,bill,elapsed) {
  const f=c.f, old=f.orbit
  f.orbit=w; f.dest=''; f.windows=''; f.fuel-=bill
  const log = {
    gustFly:'You give the wind its head. It scours the stove clean, whistles out of the roof and sends the house off sideways in an almighty hurry.',
    fly:'You open the stove. A single gold spark jumps the distance between two pins on the map. The house follows it.',
    coast:'You set the alarm. At the appointed hour the kettle starts to sing and the whole house swings out on a long, effortless curve. Halfway there the sun sets under the rug.',
    trim:'The kettle whistles before the planets line up. You tip a little sunlight into the spout. The whistle drops an octave and the house slips sideways into the departing stream.',
    run:'You break the seals and stand well back. Beds, dishes and anything else without a nail in it pile up in the scullery. When the rush ends you find an egg, intact, in your pocket.'
  }[mode]
  c.log(log+'\n\n'+bodies[w][3]+' '+w+', '+deg(angle(w,c.hour+elapsed))+'.')
  if (!f.flown.includes(w)) {
    f.flown.push(w)
    c.xp('lore',2)
  }
  c.mark('flight','Flew a house round the star March')
  if (mode==='fly' && !plot(old,w,c.hour).trim && !f.trick) {
    f.trick=true; c.give('gem')
    c.log('You caught the window on the wing. In the flue a perfect crystal has grown in the shape of the path you took.')
  }
}
export function lift(c) {
  c.move('sky')
  c.f.orbit='Arch'; c.f.dest=''
  c.log('The cook hooks her ladle through the chimney pot. By the time your feet find the ladder of birds she has the cottage back in its berth.')
}
export function flight(c,add) {
  const f=c.f
  if (c.at==='voidArch') {
    if (!f.lease) add('cook','Ask about the garden',{},()=>{
      f.lease=true
      c.log('“Through there? I mapped those islands when my knees were good.” The cook’s name is Tot. Her husband built the arch as a folly one wet March. On the night the roads came back, so did the far end.\n\n“Your knight rented number six. Paid up till the end of the world. That’s the place with the mast.” She smiles into her bucket. “You’ve got their walk.”')
    })
    else add('cross','Step into March',{},()=>{
      f.orbit='Arch'; f.dest=''
      c.move('voidPort')
      c.log('Through the scullery door. A different sun warms the back of your head.')
    })
    return
  }
  if (c.at==='voidPort') {
    add('back','Go back through the arch',{},()=>{
      c.move('voidArch'); c.log('You topple through the door into a soft heap of oven gloves.')
    })
    add('almanac','Read the knight’s flight book',{hours:0},()=>{
      f.book=true
      c.log('A year here lasts one circuit of your island. The nearest stone takes a day. The Arch takes three. On Loom the factories get six days off every hundred years.\n\nFour bearings in the knight’s cramped hand. Cinder, where they made the eggs. Lilt, where they named them. Quince, where they grew the feet. Loom, where they bought the time.\n\nA last line so heavily scored the pencil went through. “Find the one going the wrong way. Take two sightings of the missing stars from different islands. Watch what it does when it hears a key turn.”')
    })
  }
  if (c.at===port(f.orbit)) {
    add('board','Board the Small Mercy',{hours:0,group:'Small Mercy',hint:'Chart a course, recharge or look for a dark planet.'},()=>{
      c.move('voidShip')
      c.log('You untie the garden gate. The cottage rises until the ground is a little bowl behind you.')
    })
    return
  }
  if (c.at!=='voidShip') return
  const a=f.orbit
  add('land','Land at '+a,{group:'Small Mercy',hours:0},()=>{
    c.move(port(a)); f.dest=''
    c.log('The cottage settles on its foundations. A flowerpot wobbles on the sill.')
  })
  if (a!=='Arch') add('lift','Ring for home',{group:'Small Mercy',hint:'Free tow to the Blue Stair. Your cottage will wait at the Arch.'},()=>lift(c))
  const room=cap(f)-f.fuel
  if (room) {
    const hours=c.has('voidStar')?1:Math.ceil(room*radius(a)**2/(f.sail?6:2))
    add('fill','Fill '+room+' jars in sunlight',{group:'Small Mercy',hours,hint:'Faster near the sun.'},()=>{
      f.fuel=cap(f); c.log('You turn the jars twice to stop them browning on one side.')
    })
    add('burn','Burn lamp oil for up to 5 jars',{group:'Small Mercy',cost:{oil:1}},()=>{
      f.fuel=Math.min(cap(f),f.fuel+5); c.log('A wick trails its comet tail over the sink.')
    })
  }
  if (!f.tank) add('tank','Blow a second bank of jars',{group:'Refit',hint:'Increase capacity from 9 to 14.',cost:{voidGlass:1},hours:3},()=>{
    f.tank=true; c.log('The violet glass takes a signature from your breath. Five more bottles, each with your name down the side.'); c.xp('craft',2)
  })
  if (!f.sail) add('sail','Fit a living sail',{group:'Refit',hint:'Harvest sunlight three times as fast.',cost:{cloth:1,voidSpore:1},hours:3},()=>{
    f.sail=true; c.log('It grows up the mast as you watch, a vine whose single white flower turns from window to window tracking the sun.'); c.xp('wild',2)
  })
  if (f.dest) {
    const b=f.dest, g='Flight to '+b
    const {hours,charge,delay,trim,windows}=plot(a,b,c.hour)
    const fly=(id,label,cost,total,hint,mode=id) => add(id,label+' · '+cost+' jars',{group:g,hours:total,hint,disabled:cost>cap(f)?'Refit with pressure glass':f.fuel<cost?'Short '+(cost-f.fuel)+' jars':''},()=>arrive(c,b,mode,cost,total))
    if (delay) fly('coast','Wait '+delay+'h and coast',charge,hours+delay,'Wait aboard for alignment and make the transfer in '+hours+'h.')
    fly('fly',trim?'Correct course and go':'Coast now',charge+trim,hours,trim>=4?'Flying direct is faster and costs '+(trim>4?'one jar less.':'the same.'):'One extra jar per 36° beyond the sail.')
    fly('run','Fly direct',charge+4,Math.ceil(hours/3),'Fold the middle third of the arc over the other two.')
    if(windows.length){
      const open=f.windows===b
      add('windows',open?'Close the launch table':'Compare earlier departures',{group:g,hours:0,hint:'Trade a shorter wait for a few extra jars. No time passes until you choose a flight.'},()=>{
        f.windows=open?'':b
        c.log(open?'You put the dividers away.':'You mark the hour when each correction drops by one jar. Flight time after launch is '+hours+'h.')
      })
      if(open)for(const {wait,extra} of windows)fly('trim'+extra,'Wait '+wait+'h and correct',charge+extra,hours+wait,'Arrive '+(delay-wait)+'h before the uncorrected arc.','trim')
    }
    if(f.gust){
      const h=Math.ceil(hours/(1+f.gust/2)),bill=charge+Math.max(0,trim-f.gust)
      add('gustFly','Spend '+f.gust+' knots · '+bill+' jars',{hours:h,group:g,hint:'Each knot cancels one jar of correction. Refill above Tot’s range.',disabled:f.fuel<bill?'Short '+(bill-f.fuel)+' jars':''},()=>{
        f.gust=0;arrive(c,b,'gustFly',bill,h)
      })
    }
  }
  for (const w of known(f)) if(w!==a && w!==f.dest) {
    const p=plot(a,w,c.hour)
    add('plot'+w,'Plot for '+w,{hours:0,group:'Flight chart',hint:p.hours+'h in flight · '+p.charge+' jars '+(p.delay?'in '+p.delay+'h':'now')},()=>{
      f.dest=w; f.windows=''
      c.log(course(c))
    })
  }
  if (!f.solved && f.sights.length<2 && !f.sights.some(x=>x.site===a)) add('sight','Watch a star go out',{hours:3,group:'Occultations',hint:'Take two sightings from different orbits.'},()=>{
    const t=c.hour+3
    const x={site:a,h:t,lon:angle('Black',t)}
    f.sights.push(x)
    c.log('One pinprick in the background closes. You spin both mirrors until the images touch. Heliocentric longitude '+deg(x.lon)+' at hour '+t+'. It blocks the next three stars in descending order.')
    if(f.sights.length>=2) c.log('You have two fixes. The knight suggests trying the period of each dark orbit on the brass wheel. A minus sign means running backwards. The pointers must coincide.')
  })
  if (f.sights.length>=2 && !f.solved) {
    const [x,y]=f.sights
    for(const period of [-108,-192,192]) {
      const offset=arc(x.lon+(y.h-x.h)*360/period-y.lon)
      add('fit'+period,'Fit '+period+'h orbit',{hours:0,group:'Occultations',hint:'From '+x.site+' to '+y.site+' · residual '+deg(offset)+(period>0?' · ascending stars':' · descending stars')},()=>{
        if(period===-192){
          f.solved=true
          c.xp('lore',3)
          c.log('Both pointers slide down inside the same hole. A little ivory planet rolls out of the foot of the stove. It goes against the rest like a latecomer struggling to find a seat. Your chart now includes Black.')
        } else c.log(Math.abs(offset)<0.001?'The pointers agree over this interval, but the next star goes out too soon. Try another period.':'The second pointer scratches a line through the map well clear of the hole. Wrong orbit.')
      })
    }
  }
}
