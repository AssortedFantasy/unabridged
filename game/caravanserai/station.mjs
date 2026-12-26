// A second origin for signals. A moving origin uses the carrier's position,
// never a copy. A travelling station and all its guests move with that animal.
const address=i=>'ABCD'[i%4]+(1+Math.floor(i/4))
const animals=['Turnstone','Button','Kettle']
export const stationInit=()=>({pier:-1,carrier:-1,remote:false,stationPage:false,guest:'',arrivals:[],callsigns:[]})
export const endpoint=f=>f.carrier>=0?f.animals[f.carrier]:f.pier
export const origin=f=>f.remote?endpoint(f):f.boat
const moving=c=>c.done('road:wireislands')||c.f.beasts.length===3
const wire=c=>c.state.bag.roadPlait||c.state.bag.roadHalter
const pier=f=>f.carrier>=0?animals[f.carrier]+' at '+address(endpoint(f)):address(f.pier)
export const note=f=>endpoint(f)<0?'':'Station · '+pier(f)+' · signalling from '+(f.remote?'the station':'your punt')+(f.guest?' · '+party[f.guest].name+' aboard':'')+'.'
const party={
  porter:{
    name:'The man with a wide door',
    task:'Put the station at A2, Kiln Rock. Reach it by the wire from D1. The door won’t go through a boat hatch.',
    begin:'A man has a door balanced on his head. It consists of a single limestone slab with two smaller slabs hanging loose on leather hinges. His wife lives in the flooded kiln. From above you notice he has worn a groove in his hair.',
    last:'For the last stretch of the journey you take one end. When the door goes up in its frame something quite remarkable happens. A moment before it was an empty cave. Now, when the woman pushes the door open, it is a house. She pays you in blue tiles.',
    prize:'Two lots of blue tile and 10 coins.'
  },
  mare:{
    name:'Hurdle, the retired patrol mare',
    task:'Let her see the whole lake. Move the station to B4, C2 and A1 in any order. Record each view at the station desk. You can take the station down between stops.',
    begin:'The mare stands fourteen hands at the shoulder. The hat she has been given for her retirement is for a man of about six feet. “Leave it on,” she says. “For the first time in my life I can see where I’m going.”',
    last:'Hurdle remembers every turn. “I can get them here,” she says. “Even the ones too old to carry a rider.” You see her lifting her knees high over the waves in the direction of the Pans. Her hat floats gently back to you.',
    prize:'A patrol hat. Open the night ferry to the horse kingdoms.'
  },
  school:{
    name:'The little school of moving houses',
    task:'Bring the three animals together under the station at C3. Use a moving station or fix the line there. The class will fit on the three backs together.',
    begin:'The children put their shoes in pairs against the rail. There are to be three classrooms, each no more than a plank’s length from the next, and no slates. In the middle of the lake the mud is deep enough for a whole alphabet.',
    last:'The three backs come together almost without a seam. At the centre a plank goes up, then another. A boy walks the full length of the classroom, which at any other time would have taken him half the day.\n\nAs the desks separate for the evening you hear a child ask where her school will be tomorrow. “Depends on what it wants for breakfast.”',
    prize:'The class knows how to signal three roads in a circle at the mane telegraph.'
  }
}
export function deskText(f){
  return (endpoint(f)<0?'The wire begins at D1, Blue Mouth. Fix its other end here on the lake.':note(f)+' A sling carries you and unanchored beasts between D1 and the station, crossing any rock or tide.')+
    '\nPunt '+address(f.boat)+' · '+f.animals.map((p,i)=>animals[i]+' '+address(p)).join(' · ')+'.'+
    (f.guest?'\n\n'+party[f.guest].task+(f.guest==='mare'?' Recorded · '+(f.callsigns.map(address).join(', ')||'none')+'.':''):
      '\n\nOpen one guest book at a time. You can move or refit the station without losing your place.')+
    (f.arrivals.length?'\nArrived · '+f.arrivals.map(k=>party[k].name).join(', ')+'.':'')
}
function arrive(c){
  const f=c.f,k=f.guest
  f.arrivals.push(k);f.guest=''
  c.log(party[k].last);c.mark('guest'+k,party[k].name);c.xp('heart',2)
  if(k==='porter'){c.give('caravanseraiTile',2);c.give('coin',10)}
  if(k==='mare')c.give('caravanseraiHat')
  if(k==='school')c.give('caravanseraiChalk')
  if(f.arrivals.length===3){
    c.mark('sixth','Kept a travelling inn on the Salt Sound');c.give('gem',2)
    c.log('The old woman on the shore insists on paying for the ground under the new inn. She counts out two rough stones from her pocket. “We don’t owe anybody rent on the rest of the lake.”')
  }
}
export function station(c,add,advance){
  const f=c.f,p=f.boat,e=endpoint(f),group='Sixth station'
  if(!f.stationPage){
    add('station',e<0?'Start a ferry from Blue Mouth':'Open the sixth station',{group,hours:0,hint:'Move the far end of the telegraph, take guests or ferry beasts between D1 and your station.'},()=>{
      f.stationPage=true;c.log('Five plaits come out of the dark. Into the sixth eye you thread a line of silk.')
    })
    if(e>=0){
      add('remote',f.remote?'Call from the punt':'Call from '+address(e),{group,hours:0,hint:'Switch the origin of whistles and knocks. No water change.'},()=>{
        f.remote=!f.remote;c.log('The little speaking cup opens to the air at '+address(origin(f))+'.')
      })
      if(e!==3&&(p===3||p===e)){
        const q=p===3?e:3
        add('fly','Ride the sling to '+address(q),{group,hint:'One beat. Take all animals here except a station carrier or one with a salt lick.'},()=>{
          f.boat=q;f.animals=f.animals.map((v,k)=>v===p&&k!==f.carrier&&k!==f.moor?q:v)
          c.log('The sling lifts clear of the water. Below you a silver ripple tries to keep up.');advance(c)
          if(f.guest==='porter'&&p===3&&q===4)arrive(c)
        })
      }
    }
    return
  }
  if(p!==e||f.carrier!==-1)add('plant','Fix the station at '+address(p),{group,hours:wire(c)?0:2,hint:'Replace the far end. The other end stays at D1. A Six-strand plait or Island halter saves two hours.'},()=>{
    f.pier=p;f.carrier=-1;c.log('You set the pole in a little iron socket between the stones. The incoming line swings round like the hand of a clock.')
  })
  if(moving(c)){
    for(let k=0;k<3;k++)if(k!==f.carrier&&f.animals[k]===p)
      add('aboard'+k,'Move the station onto '+animals[k],{group,hours:wire(c)?0:2,hint:'The far end travels on this beast. The carrier stays put during sling crossings.'},()=>{
        f.carrier=k;f.pier=-1;c.log('You cinch up the last strap. '+animals[k]+' gives a little shiver. The stones in the road a hundred miles away feel it.')
      })
  }else add('how','How to move the station',{group,hours:0,hint:'Carry it on a living island.'},()=>{
    c.log('Visit all three islands on foot by climbing on each animal, or finish the desert watch on the horse roads. Then pull alongside the animal you want and open the station.')
  })
  if(e>=0&&!f.guest){
    for(const [id,v] of Object.entries(party))if(!f.arrivals.includes(id))add('guest'+id,'Receive '+v.name,{hours:0,group:'Guests',hint:v.task+' '+v.prize},()=>{
      f.guest=id;c.log(v.begin)
    })
  }else if(f.guest){
    const g=f.guest
    if(g==='mare'&&[13,6,0].includes(e)&&!f.callsigns.includes(e))add('view','Record the view from '+address(e),{group,hours:1},()=>{
      f.callsigns.push(e)
      c.log(({13:'The ferryman straightens his coat for his portrait.',6:'The mare writes down the shape of the arches in dots. Each dot is a bird that did not make it through the winter.',0:'She sees the little sun painted on the lower inn. “I was born in a stable with one of those.”'})[e])
      if(f.callsigns.length===3)arrive(c)
    })
    if(g==='school')add('classroom','Join the three classrooms',{group,disabled:e===10&&f.animals.every(a=>a===10)?'':'Need station and three beasts at C3'},()=>arrive(c))
    add('later','Let this guest wait on shore',{group,hours:0,hint:'Keep any recorded views. Open a different guest book.'},()=>{
      f.guest='';c.log('The admission ticket goes back on the spike.')
    })
  }
  add('close','Return to the punt',{group,hours:0},()=>{f.stationPage=false;c.log('The desk folds down into a seat.')})
}
