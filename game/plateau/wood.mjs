import {air,ground,site,above,letters,wingAt,settled,homeNames,people,around,wind} from './table.mjs'
import {map,pulse} from './burn.mjs'

const wings=[
  {
    lift:3,
    story:'Osto’s mill stands on three great fans. On calm days he sends the children out to sit on the blades for a little ride. “It was either that or let them put sticks in.” He wants a place to build ships. Beside a cliff if possible.',
    ground:'Any rim square. Launch a free glider from the mill.',
    eligible:(f,i)=>around(i).length<4,
    sky:'Bring two wood for blades. Permanent +1 launch lift.',
    cost:{wood:2},
    down:'The mill comes to rest with the sails half over the edge. Osto puts out a long plank and lays the keel of the first glider on it.',
    up:'Osto cuts the new blades thin as paper. A silk thread from each blade runs down to a cradle in the trees below. When a pine leaps the sails give it a push.',
    work:'Saw the bellies of the gliders',yield:'wood',
    workText:'The trick is to follow the knot with your wrist. By the end of the shift Osto lets you take the good offcuts.',
  },
  {
    lift:-3,
    story:'Catt is teaching the older children to walk without bending their knees. “Two things I can’t teach here. Solid ground and fire.” Her pupils are raising blue blisters on their fingers making model volcanoes.',
    ground:'Ash or a firebreak. Find seeds at school.',
    eligible:(f,i)=>f.black.includes(i)||f.breaks.includes(i),
    sky:'Walk at least six grounds. Leave harbours with at least 7 lift.',
    ok:f=>f.visited.length>=6,
    down:'Chalk dust falls out of the windows as the school lands. The children run out onto the black earth on all fours, mad with the stillness of it.',
    up:'You draw the twelve squares on the blackboard. Catt gives you twelve round pebbles to weigh them down. By the time the lesson ends you have learned more about navigation than any child.',
    work:'Take the children cone hunting',yield:'plateauSeed',
    workText:'A small girl asks whether pine cones are edible. You demonstrate the difference between seeds and scales.',
  },
  {
    lift:2,
    story:'Mena has six fingers on each hand and a collection of blue bubbles that will come when she calls. She asks whether there is room for a second spring below. “The whole village has been washing in the same water.”',
    ground:'Next to I, or on a cup fir. Refill on arrival and take healing baths.',
    eligible:(f,i)=>around(i).includes(8)||f.land[i]===1,
    sky:'Moor at the Rill. Rain from any tree. Resist one fire damage.',
    ok:f=>f.visits.includes(0),
    down:'The bubbles go down first to find a long wide crack in the rock. Mena pours herself after them and comes up ankle deep in running water.',
    up:'You point out the channel leading back to the Rill. Little blue bubbles crowd the buckets, impatient for fresh water.',
    work:'Lie in the running bath',yield:'herb',
    workText:'Mena hands you a bundle of leaves from the vent, still hot enough to warm your fingers.',
  },
  {
    lift:-2,
    story:'Boy makes cheese so dense he has to cut it with a saw. His cows live for the stalks of the tall grass the wind delivers every evening. He has painted a meadow on the wall opposite their stalls.',
    ground:'Grass, or under a doe. Keep bread for the roads.',
    eligible:(f,i)=>f.land[i]===4||f.antelope.includes(i),
    sky:'Feed the slate does two flowers in all. Collect bread at supper.',
    ok:f=>f.calves.reduce((a,b)=>a+b)>=2,
    down:'The cows are out before the wheels hit the ground. Boy lies on his back beside them, chewing on a stem of real grass.',
    up:'You show him how to gather the little airborne seeds ahead of the fire. The cows have eaten a whole flower bed before he gets the recipe written down.',
    work:'Bake the cheese crusts',yield:'bread',
    workText:'A small hard loaf full of rich holes. Boy instructs you to eat it held level.',
  },
  {
    lift:1,
    story:'Dapple grew up thinking the stars were the lights of hunting birds. She still counts them at night against the number of birds she has let out that day. “Somebody ought to be counting.”',
    ground:'Northern row or eastern edge. Catch nest down for cloth.',
    eligible:(f,i)=>i<4||i%4===3,
    sky:'Moor at Heron Ward. Fly a free step with the wind.',
    ok:f=>f.visits.includes(1),
    down:'The aviary descends on the backs of six thousand swifts. They shake the dew out of their wings and all go home together.',
    up:'Dapple cuts a white circle in the side of the tree. Out fly the first ten of a thousand small guides.',
    work:'Weave a bolt of nest down',yield:'cloth',
    workText:'Dapple frees a bird which has fallen asleep in the shuttle. The last turn goes through.',
  },
  {
    lift:-1,
    story:'Ferran keeps the bells upside down, full of molten iron. There are six of them. When a child is born or a life ends, one is poured into the next. The sound of it runs along the dinner bench and shakes the spoons.',
    ground:'A tar larch or either chimney C or F. Cast sleeping bolts.',
    eligible:(f,i)=>f.land[i]===2||[2,5].includes(i),
    sky:'Visit the Palace. Ring for two lift in flight.',
    ok:f=>f.visits.includes(3),
    down:'One at a time Ferran pours the bells into his new furnace. There is a long silence, broken by a whole octave of small animals answering from their holes.',
    up:'The tops of the bells take the first of the lightning. Now Ferran can ring them in flight, right side up at last.',
    work:'Catch a spark in the bell mould',yield:'plateauBolt',
    workText:'It is a particular colour of blue you want. The iron closes round the spark and burns away.',
  }
]
const present=(f,n)=>f.homes[n]<0
const signed=n=>n>0?'+'+n:String(n)
const balance=f=>3+f.trim+wings.reduce((a,w,n)=>a+(present(f,n)?w.lift:0),0)
const show=f=>homeNames.map((name,n)=>name+' '+(f.homes[n]===-2?'aloft':f.homes[n]>=0?letters[f.homes[n]]:signed(wings[n].lift))).join(' · ')
export function townScene(c){
  const f=c.f,n=f.house
  if(settled(f)===6)return 'Over '+site(above(f))+' · '+show(f)+'\n'+map(c,above(f))+'\n'+(f.reunion?'Tin has tied a second cord to the handle of the cup. You can feel her counting off the stops.':'A knife lies between two empty places. Tin is waiting at the ladder.')
  return 'Over '+site(above(f))+' · lift balance '+balance(f)+'/6 · ballast trim '+signed(f.trim)+'.\n'+show(f)+'\n'+map(c,above(f))+'\n'+(n!=null?wings[n].story:f.supper?'Pick a household to plan a permanent berth. Leave the balance between 0 and 6 as trees come down.':'Pen lays down six spoons. “Help us eat. There’s rather a lot left.”')
}
function decide(c,n,where){
  const f=c.f,w=wings[n]
  f.homes[n]=where
  f.house=null
  if(where>=0){
    f.land[where]=4;f.breaks=f.breaks.filter(x=>x!==where);f.black=f.black.filter(x=>x!==where);f.flowers=f.flowers.filter(x=>x!==where)
  }
  c.log(where<0?w.up:w.down)
  c.mark('wing'+n,homeNames[n]+(where<0?' took root in the air':' came down at '+site(where)))
  c.xp(where<0?'heart':'craft',2)
  if(settled(f)===6){
    c.mark('charter','Found a berth for all six houses of the Wandering Wood')
    c.give('coin',14)
    c.log('Pen drives a knife into the end of the table. The wood splits lengthwise into a pair of benches, one for each side of the cup line. She empties the common purse into your hands. Fourteen coin. “Tell my sister dinner’s ready.”')
  }
}
export function supper(c,add){
  const f=c.f,i=above(f),n=f.house
  if(!f.supper)add('supper','Eat the cold end of the pie',{hours:1},()=>{
    f.supper=true;c.give('bread')
    c.log('“There were seven houses. We were going to put down together, on the Table. Tin was to light the fires on the feast day. Give us hot air enough to steer.” Pen scrapes the plate. “Our orchard fell first. Missed her by a foot. Since then we haven’t had enough lift to split up safely.”\n\nEach house raises or weighs down the Wood. Cut it loose over suitable ground, or help the people make a permanent home in the sky. Shift ballast to keep the remaining balance within 0–6. You can leave and return.')
  })
  else if(n==null){
    wings.forEach((w,j)=>{
      if(f.homes[j]!==-1)return
      add('wing'+j,people[j]+' · '+homeNames[j]+' '+signed(w.lift),{group:'At supper',hours:0,hint:'On land · '+w.ground+' Aloft · '+w.sky},()=>{
        f.house=j;c.log(people[j]+' makes space for you on the bench.')
      })
    })
    if(f.homes[3]===-2&&f.baking!==f.year)add('cheese','Take Boy’s provisions',{hours:0,hint:'Three loaves per dry spell.'},()=>{
      f.baking=f.year;c.give('bread',3);c.log('Boy ties three small loaves into your handkerchief.')
    })
  }else{
    const w=wings[n],b=balance(f)-w.lift,obstruction=wingAt(f,i)>=0?'Site already occupied.':f.land[i]===5?'The spring belongs to everybody.':f.fire[i]?'Wait for the fire to pass.':!w.eligible(f,i)?w.ground:b<0||b>6?'Shift ballast first.':''
    add('put','Lower the '+homeNames[n]+' onto '+letters[i],{group:'Permanent berth',disabled:obstruction,hint:'Balance after release '+b+'. '+w.ground+' Replaces the grove.'},()=>decide(c,n,i))
    add('keep','Bind the '+homeNames[n]+' to the Wood',{group:'Permanent berth',disabled:w.ok&&!w.ok(f)?w.sky:'',cost:w.cost||{},hint:w.sky+' No balance change.'},()=>decide(c,n,-2))
    add('cancel','Return to supper',{group:'Permanent berth',hours:0},()=>{f.house=null;c.log('Pen tops up your cup.')})
  }
  if(settled(f)<6){
    const b=balance(f)
    for(const a of [-1,1])if(b+a>=0&&b+a<=6)add('trim'+(a===1?'Up':'Down'),a===1?'Tip out a barrel of water':'Catch a barrel of rain',{group:'Steer the Wood',hint:'Balance '+b+' → '+(b+a)+'. No drift.'},()=>{
      f.trim+=a;c.log('The smallest children are the first to notice the change in the angle of the floor.')
    })
    add('drift','Drift to '+site(above(f,1)),{group:'Steer the Wood',hint:'One watch of fire below. Your tree stays moored.'},()=>{pulse(c);c.log('The Table turns under the windows.')})
    if(n!=null){
      const steps=Array.from({length:11},(_,j)=>j+1).find(t=>{const p=above(f,t);return p!==8&&wingAt(f,p)<0&&wings[n].eligible(f,p)})
      if(steps>1)add('coast','Drift '+steps+' watches to '+site(above(f,steps)),{group:'Steer the Wood',hours:steps,hint:'Aim for a suitable site. Fire and the herd still move each watch.'},()=>{
        for(let j=0;j<steps;j++)pulse(c)
        c.log('The dinner things are cleared away. By the time the tea comes you are over '+site(above(f))+'.')
      })
    }
  }
  if(settled(f)===6){
    // The cup line calls at the spring and every household settled below.
    // Each stop still costs real watches, including every intervening burn.
    const stops=[8,...f.homes.filter(x=>x>=0)]
    const steps=Array.from({length:12},(_,j)=>j+1).find(j=>stops.includes(above(f,j)))
    const next=above(f,steps),where=next===8?'the spring':homeNames[wingAt(f,next)]
    add('drift','Ride to '+where+' · '+letters[next]+' in '+steps+'h',{group:'Cup line',hours:steps,hint:'Spend no lift. The fire and herd advance each watch.'},()=>{
      for(let j=0;j<steps;j++)pulse(c)
      c.log(next===8?'The rim of a tin cup taps on the rail. Somebody has left a rose in it.':'The cord twitches over the '+where+'. A hand waves from the roof.')
    })
  }
  add('unhook','Take your tree back over '+letters[i],{group:'Descent',hours:0},()=>{
    f.pos=i;f.house=null;c.move(air);c.log('The dinner table rises above you.')
  })
}
export function village(c,add,i){
  const f=c.f,n=wingAt(f,i)
  if(n<0)return
  const w=wings[n],group=homeNames[n]
  if(!f.watched.includes(i))add('work',w.work,{group,hours:2,hint:'Once per dry spell. Take '+c.item(w.yield).name+'.'},()=>{
    f.watched.push(i);c.give(w.yield);c.xp('craft')
    if(n===2)c.heal(c.maxHp)
    c.log(w.workText)
  })
  if(!f.dinner.includes(n))add('visit','Visit '+people[n]+' at home',{group,hours:0},()=>{
    f.dinner.push(n)
    c.log([
      'Osto has made a new game for the children, a ship that sails on the thin layer of air between a door and the floor.',
      'The children are learning to count backwards from the height of the Table. When they get to zero they are allowed outside.',
      'Mena stands up to her knees in the steaming water, a small glass bottle in each hand. “It’s different every hour. I shall run out of bottles.”',
      'The cows come when Boy calls out the name of any kind of cheese. Each has a favourite.',
      'In her new house Dapple counts the lights of the Sorrel Sea. She thinks several of the stars must have made their nests down there.',
      'Ferran has built a seventh bell. There is no iron in it. It is full to the brim of live coals, and people come to it in the evening with shovels.'
    ][n])
  })
}
