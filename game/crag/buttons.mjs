/* Buttons walks a country of smells under the avalanche. Each visit resets
 * only air, position, mouth and the two layers on his coat. Permanent vents
 * and individual paper dogs survive. No passive pressure on the climbers. */
export const den='cragDark'
export const dogRoom={name:'The dark under the snow',links:[],desc:'Light has gone out of the world. There is still the shape of the world, written in smells. You stand with the right hind foot well forward under your stomach. You have no left hind foot.'}
// name, odour, passages, detail
const rooms=[
  ['Stove','smoke',[1,2],'Your own old blanket, every hole exactly where it should be. A live coal sits in a green stick.'],
  ['Hive','honey',[0,3,4],'The smell of thousands of sisters, cold and silent in a knot. There is room for you in the hollow around them.'],
  ['Boot rack','leather',[0,4,5],'Boots in rows. No people inside them. In the toe of a boot, a little brass whistle.'],
  ['Roof space','wool',[1,6],'Long skirts hanging the wrong way up. A little dog made of paper holds a corner of a skirt in her teeth.'],
  ['Drain','water',[1,2,6,7],'Water up to your ears. A shutter at one end lets the warmth of summer through in short, sweet puffs.'],
  ['Post office','ink',[2,7,8],'Mouths level with the floor spit out rows of letters. Many are still wet. A heavy strap and a hook lie in the corner.'],
  ['Smokehouse','fish',[3,4,9],'A ceiling of fish skins. You brush the end of your nose against the lowest one and it sings.'],
  ['The well','clay',[4,5,9,10],'The bricks show in your nose like the teeth of a comb. A heavy bucket ticks against the far wall.'],
  ['The green room','fern',[5,10],'A patch of green deep under the snow. Each time you put down a foot a new little leaf unfolds behind you.'],
  ['The ink ice','iron',[6,7,11],'Something thin and stiff lies under the skin of the water. It is a paper dog, folded nose to tail.'],
  ['Barracks','soap',[7,8,11],'A little dog walks up and down in a line of deep boot prints. Every time she reaches the end of the line she salutes.'],
  ['Dead letters','salt',[9,10],'All the smells of the world laid out flat. At the far end, under his own curled tail, the very first dog Musk ever drew.']
]
const dogNames=['Patch','Scissors','Captain']
const dogs=[3,9,10]
const idOf=i=>rooms[i][0]
const scent=i=>rooms[i][1]
const pinned=(x,i)=>x.open.includes(i)
const inked=(x,n)=>x.found.includes(n)
const desc=x=>'Air '+x.air+'/'+x.max+' · coat '+(x.coat.join(' + ')||'clean')+' · mouth '+(x.mouth||'empty')+'.'
const saw=(x,i)=>x.seen.includes(i)
const addOnce=(list,i)=>{if(!list.includes(i))list.push(i)}
const homes=x=>x.found.map(i=>dogNames[i]).join(', ')
const nose=c=>c.f.dogs.nose
function start(c,i){
  const f=c.f,y=f.dogs
  y.nose??={found:[],open:[0],seen:[0],trails:[]}
  const x=nose(c)
  x.max=9+Number(!!f.spawn)+Number(!!c.state.bag.plateauComb)+Number(c.rank('heart')>=4)
  x.at=i;x.air=x.max;x.coat=[];x.mouth='';x.echo=''
  c.move(den)
  c.log('Week puts one hand on the dog’s head, one on yours. “You’ll come out in his dream. There are three little dogs under there. He can smell them, but he has no idea what they’re made of. Help him.”\n\nCarry one thing in your mouth. Rub up to two smells into your coat, newest last. Water washes the coat and douses a coal. Moving spends air. Actions in a room are free. Bark through the thin roofs to cut new entrances and refill.')
}
function wake(c){
  c.move('cragKennel')
  c.log('Fourteen toes twitch. You both wake in the same instant. A little of the snow is still on your eyelashes.')
}
function rescue(c,n,text){
  const x=nose(c)
  addOnce(x.found,n);addOnce(x.open,x.at);x.air=x.max
  c.xp('heart',2)
  c.log(text+' '+dogNames[n]+' runs up the new vent. Fresh air pours in.')
  if(x.found.length===3)c.log('Behind the last little dog there is a fourth smell. Follow the salt past the barracks or the iron.')
}
export function underScene(c){
  if(c.at!==den)return
  const x=nose(c),n=dogs.indexOf(x.at)
  return idOf(x.at)+' · '+desc(x)+'\n'+(n>=0&&inked(x,n)?'The last little scraps of paper rise and fall in the air from the open vent.':rooms[x.at][3])+'\nDogs home '+x.found.length+'/3'+(x.found.length?' · '+homes(x):'')+'.'
}
export function dreams(c,add){
  const y=c.f.dogs,x=y.nose
  if(!y.started||y.stage<5)return
  if(!x?.end){
    for(const i of x?.open||[0])add('under'+i,'Dream from the '+idOf(i),{group:'Buttons’ country',hours:2,hint:'Wear the body of a dog. Open vents and rescues last between dreams.'},()=>start(c,i))
  }else if(x.end==='post'&&x.postDay!==c.day){
    add('mailDogs','Open the mouths of the paper dogs',{hours:1,hint:'Take the morning parcel once a day.'},()=>{
      x.postDay=c.day;c.give('ink');c.give('bread');c.log('The papers open flat in your hand. A little bread in a bottle and a great deal of ink in a substantial loaf tin.')
    })
  }
}
export function noseActions(c,add){
  const x=nose(c),i=x.at,group='In the dark'
  for(const j of rooms[i][2]){
    let block=''
    if(j===11&&x.found.length<3)block='Three dogs must be home.'
    if(i===3&&j===6&&!inked(x,0))block='Patch holds the curtain.'
    if(j===7&&!x.rope)block='Hang the strap from the post office here first.'
    if(j===7&&!x.rope&&x.mouth==='strap')block=''
    const wet=j===4||j===7&&!x.rope
    const name=saw(x,j)?idOf(j):'Follow '+scent(j)
    add('sniff'+j,name,{group:'Smell a way through',hours:0,disabled:block,hint:'1 air · '+scent(j)+(wet?' · Wash your coat and quench fire.':'')+(j===7&&!x.rope?' · Use the strap.':'')},()=>{
      x.at=j;x.air--;addOnce(x.seen,j)
      if(wet){x.coat=[];if(x.mouth==='coal')x.mouth=''}
      if(j===7&&!x.rope){x.rope=true;x.mouth='';c.log('The hook goes over a brick. You scramble up onto the stranded bucket. The well is now a dry crossing.')}
      if(!x.air){
        if(pinned(x,j)){x.air=x.max;c.log('You reach the vent just as your chest gives out.')}
        else{c.log('Your nose fills with snow. The dog jerks awake.');wake(c)}
      }else c.log('The '+scent(j)+' comes up strong in your nose. '+x.air+' air.')
    })
  }
  if(i!==4&&x.coat.at(-1)!==scent(i))add('roll','Roll in '+scent(i),{hours:0,group,hint:'Keep the last two different smells.'},()=>{
    x.coat=x.coat.filter(v=>v!==scent(i)).concat(scent(i)).slice(-2)
    c.log('Back and forth on your back until you smell just right. '+desc(x))
  })
  const supplies={0:'coal',2:'whistle',5:'strap',6:'fish'}
  const held=supplies[i]
  if(held&&held!==x.mouth)add('jaw','Pick up the '+held,{group,hours:0,hint:held==='fish'?'Bait a tunnel through the drain or well.':'Leave anything else you are carrying.'},()=>{
    x.mouth=held;c.log('You close your good teeth round the '+held+'.')
  })
  if(x.mouth==='fish'&&[4,7].includes(i)&&!pinned(x,i))add('digDog','Bait a tunnel with the dried fish',{group,hours:0,hint:'Mice open a vent here. You can start from this room next time.'},()=>{
    x.mouth='';addOnce(x.open,i);x.air=x.max
    c.log('A needle nose appears below the floorboards. A second one follows through the first hole. In a minute there is a chimney of mice, nose to tail, all the way to daylight.')
  })
  if([5,6,8].includes(i)&&!pinned(x,i))add('bark','Bark through the roof',{group,hours:0,hint:'Open a permanent vent and take a full breath.'},()=>{
    addOnce(x.open,i);x.air=x.max;c.log('Two heavy boots come down hard on the roof. Then a hole, and air, and Yole laughing to hear you.')
  })
  if(pinned(x,i)&&x.air<x.max)add('draw','Breathe through the vent',{group,hours:0},()=>{x.air=x.max;c.log('The evening air is full of news.')})
  if(i===3&&!inked(x,0))add('patch','Persuade Patch to let go',{group,hours:0,disabled:x.coat.includes('honey')&&x.coat.includes('smoke')?'':'She wants the smell of honey and smoke.'},()=>{
    rescue(c,0,'The smell of the old kettle sweetening on the stove. Patch drops the cloth and dances round you on her thin white feet.')
  })
  if(i===9&&!inked(x,1))add('scissors','Melt the ice round Scissors',{group,hours:0,disabled:x.mouth==='coal'?'':'Carry a coal from the stove. The drain is wet.'},()=>{
    x.mouth='';rescue(c,1,'One little hole is enough. A nose breaks the surface. The paper opens out into a very wet dog.')
  })
  if(i===10&&!inked(x,2)){
    const valid=x.mouth==='whistle'&&x.coat.includes('ink')&&x.coat.includes('leather')
    add('captain','Whistle Captain off duty',{group,hours:0,disabled:valid?'':'Carry a whistle. Smell of new boots and writing ink.'},()=>{
      x.mouth='';rescue(c,2,'You blow very softly. Captain draws herself up, salutes you once and bounds away.')
    })
  }
  if(i===11){
    add('return','Carry the first dog back unopened',{group:'Dead letters',hours:1,hint:'Permanent. Run a daily dog post for bread and ink. The first letter stays sealed.'},()=>{
      x.end='post';c.mark('postDogs','Returned an undelivered letter to the post')
      c.log('The first dog trembles between your teeth. Under the stove, Musk looks at the address. “I wrote that to myself the night before we came up. Better give it another seven years.” He sets it down and the dog stands up. In the morning a line of little paper dogs is waiting outside with letters in their mouths.')
      wake(c)
    })
    add('openDog','Unfold the first dog',{group:'Dead letters',hours:1,hint:'Permanent. Read the letter. Buttons keeps the scent of the road and can find buried supplies on a climb.'},()=>{
      x.end='open';c.mark('inkDog','Read the first letter of the snow patrol')
      c.log('WEEK SAYS HE CANNOT MANAGE ON THREE LEGS. IF YOU HAVE TO DO IT, FINISH IT QUICKLY. The line is crossed out. Below it in a very shaky hand, A BETTER IDEA.\n\nThere is a little drawing of a harness. You fit your nose into the place that smells of him. In the dream your missing paw goes down on the ink and leaves a print.')
      wake(c)
    })
  }
  add('wakeDog','Wake at the patrol house',{group:'Wake',hours:0,hint:'Keep vents and rescued dogs. Leave your coat and cargo behind.'},()=>wake(c))
}
export function stash(c,add,h){
  const x=c.f.dogs.nose
  if(x?.end!=='open'||h<1||h>7||x.trails.includes(h))return
  add('findDog','Let Buttons search the ledge',{group:'Snow patrol',hint:'Find a hidden supply cache. Once per ledge.'},()=>{
    x.trails.push(h)
    const k=h%2?'iron':'food'
    c.f.cache[k+h]=(c.f.cache[k+h]||0)+2
    c.log('Buttons goes round the ledge three times, lies down and puts his chin on a flat stone. Underneath, two '+(h%2?'irons':'suppers')+' for the ledge cache.')
  })
}

