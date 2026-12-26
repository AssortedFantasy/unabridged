import {contacts,fold,show,name,pairName} from './faces.mjs'

// Every fully closed street up to rotation and reflection. Read B, G, R
// alphabetically within each colour, then take the first pair’s last digit.
// Each city has a shortage, a surplus and a different way to live without help.
const cities={
  236:[[1,2,3,4,5,6],'The first horizon','ink','bread',
    'Hum goes blind at ninety and takes up cartography. He has mapped everything except the three feet of his own body that he cannot see.',
    'Gill tattoos the missing three feet on him. Even after his death those three feet are considered holy ground.',
    'The first map has a blank. A school of explorers springs up to fill it.'],
  234:[[1,2,3,-6,-5,-4],'The double bakery','bread','ink',
    'Two bakers awake at the appointed hour. Each intends to bakе the other baker. You have until the ovens are hot.',
    'Between them a starter rises. It is eight hundred years old when it learns to say no.',
    'They start at opposite ends. A day later each has eaten exactly half the other. They are very much in love.'],
  256:[[1,2,-5,-4,-3,6],'Hush','cloth','salt',
    'The choir cannot bear another year of absolute pitch. They want curtains over all the ears in the kingdom.',
    'For the first time people get to sing alone. The most popular song has no audible verses.',
    'A choir girl invents whispering. The conductor dies of a broken heart.'],
  253:[[1,2,-5,-4,-6,3],'The eye of the eel','salt','cloth',
    'The only thing in the sea is a blind fish. The last of the sea is draining. Nobody saw where it went.',
    'In your little sea of brine the fish grows an eyelid. When she closes it, out come the stars.',
    'The fish swallows what is left and goes on her way. A far inland town now has tides.'],
  264:[[1,2,6,-3,-5,-4],'Black noon','oil','iron',
    'They have learnt to cut holes in the sun. A miner in a black hat comes out of the first shaft with the last of the light.',
    'A lit wick is lowered into the hole. You watch as the shadow of the ladder goes down and down.',
    'The last ray of sun is rolled flat. A suit of armour shines long after each man wearing it is dead.'],
  263:[[1,2,6,4,5,3],'The tin infant','iron','oil',
    'A mechanical child is coming to term. There is a shortage of screws in the ward and the heart is loose in its stays.',
    'The child has a perfectly regular pulse. They give her the job of being Tuesday.',
    'They set her heart beside her. The hardest thing she will ever do is pick it up.'],
  436:[[1,-4,-3,-2,5,6],'Rye upon Rye','rope','herb',
    'News of the king’s death has run ahead of itself and become king. The first order is to halt the messenger.',
    'The arrest is made. After a short regency the king dies at the appointed hour.',
    'The messenger gets away. Half the population go with him, calling out for the other half to follow.'],
  466:[[1,-4,-3,-5,2,6],'The waters at Rye','herb','rope',
    'The water goes on making people younger. The ferryman is already too small to see over the side of his own boat.',
    'The cure tastes strongly of boiled hay. The ferryman’s first new wrinkle makes the papers.',
    'The oldest creature left is a ferryboat which refuses to say exactly how old it is.'],
  463:[[1,-4,-6,-2,5,3],'The green cathedral','wood','fish',
    'Along the entire length of his body the abbot has sprouted boughs. He wants a crutch to take their weight.',
    'It takes two hundred years for the crutch to flower and another two hundred for him to let it go.',
    'The abbot bows his head. All the fruit rolls in the same direction.'],
  433:[[1,-4,-6,-5,2,3],'The empty creel','fish','wood',
    'The heron has stood on one leg so long that its other foot is now a tourist attraction. It would like to retire.',
    'The heron swallows once and sits down on the sea. The tour boats go home.',
    'An ingenious fisherman attaches a windmill to the raised foot. The bird takes off, very slowly.'],
  556:[[1,5,-2,-4,-3,6],'Candle college','oil','ink',
    'Undergraduates have gone on strike against sleep. The fellow in charge of dreams is going round blowing out all the lamps.',
    'The first class to graduate without dreaming turns out to be entirely fictional.',
    'In a mass sleep they agree to swap bodies. Morning is a shambles.'],
  553:[[1,5,-2,-4,-6,3],'The fourteen names','ink','oil',
    'The official historian has just discovered that seven of the founders had identical twins. The genealogies need doing all over.',
    'The new genealogies credit the birth of the same woman to two different pairs of twins. She has the only four seats in parliament.',
    'The historian cuts the register in two lengthwise. The twins are delighted.'],
  566:[[1,5,3,4,2,6],'The worm war','salt','bread',
    'The enemy is tunnelling along the inside of a very long worm. The general has heard that salt makes it turn about.',
    'The worm turns. Both armies are on the wrong side of the border. The war is called off.',
    'The two armies meet underground. Behind them the worm is healing. It becomes a very peaceful worm.'],
  564:[[1,5,3,-6,-2,-4],'A short history of salt','bread','salt',
    'In the beginning was a pinch of salt. What they need now, says the lecturer, is something to put it on.',
    'The lesson ends with a picnic lasting all the way down to the present day.',
    'They put it in the lecturer’s eye. That is the end of the history lesson and the beginning of the sea.'],
  534:[[1,5,6,-3,-2,-4],'Iron harvest','iron','cloth',
    'A mile of flax has taken root in the comatose king. The royal barber is the last man allowed to use a knife.',
    'You furnish a scythe. They make the king a suit of his own hair to be buried in. He wakes at the fitting.',
    'They weave on the stalk. Weavers sit up at night oiling the king.'],
  533:[[1,5,6,4,2,3],'The bride of cold','cloth','iron',
    'At her wedding to the winter the bride gets cold feet. Three turns of something warm might change her mind.',
    'They exchange vows through chattering teeth. For a dowry the bride takes back the shortest day of the year.',
    'She walks out in her bare feet and keeps walking until spring.']
}
const key=L=>contacts(L).sort().filter((v,i)=>i%2===0).map(v=>v[2]).join('')
const city=L=>contacts(L).length===6?key(L):''
const title=k=>cities[k][1]
const ids=Object.keys(cities)
// Freeze a correct suffix, move the next citizen up, turn if necessary, seat.
// Players can stop early as soon as the ring has the right contacts.
function next(L,T){
  let i=L.length-1
  while(i>=0&&L[i]===T[i])i--
  if(i<0)return 0
  const j=L.findIndex(x=>Math.abs(x)===Math.abs(T[i]))
  return j?j+1:L[0]===T[i]?1:i+1
}
export const bottleInit=()=>({bottles:{},histories:{},plans:'',aim:'',trade:0})
const opened=f=>Object.keys(f.histories)
const full=f=>Object.keys(f.bottles)
const newCity=(f,k)=>!f.histories[k]&&!f.bottles[k]
const grown=(c,k)=>c.hour>=c.f.bottles[k]
const timing=(c,k)=>grown(c,k)?'ripe':c.f.bottles[k]-c.hour+'h'
export function bottleScene(c){
  const f=c.f,k=city(f.line)
  if(f.plans==='shelf')return 'Two bottles share the shelf. A city lives a century in six hours. Help it from your pack, grow a trading partner with the opposite needs or watch life take its own course.\n\n'+(full(f).map(id=>title(id)+' · '+timing(c,id)+'. Wants '+cities[id][2]+', sends '+cities[id][3]+'. '+cities[id][4]).join('\n\n')||'Both bottles are empty.')+'\n\n'+opened(f).length+'/16 histories. '+f.trade+' trading pairs.'
  if(f.plans)return 'Choose Bit’s blue neighbour, then a possible history. Every pair of mouths must match, including the ends. Follow the suggested curls or find a shorter way. After your first harvest the six can follow any plan themselves.'
  if(f.aim&&k!==f.aim)return 'Plan — '+title(f.aim)+'. '+(f.side===1?'Curl '+next(f.line,cities[f.aim][0])+' from the left.':'Work from the left for guidance.')+'\n'+show(cities[f.aim][0])
  return (k?'The whole street can grow “'+title(k)+'”. ':'')+(full(f).length?'On the shelf — '+full(f).map(id=>title(id)+' · '+timing(c,id)).join(', ')+'.':'')
}
function resolve(c,k,how){
  const f=c.f,a=cities[k]
  f.histories[k]=how;delete f.bottles[k]
  c.log(title(k)+' — '+a[how==='wild'?6:5])
  if(how!=='trade'){const n=how==='wild'?1:2;c.give(a[3],n);c.log('From the bottle you take '+n+' '+a[3]+'.')}
  if(opened(f).length===16){
    c.mark('all','Kept every possible history of the street')
    c.give('continuumBottle');c.xp('lore',3)
    c.log('After the last harvest you find a bottle on the shelf with your exact face pressed against the inside. Neither of you has the nerve to break it.')
  }
}
function shelf(c,add){
  const f=c.f,[x,y]=full(f)
  if(y&&grown(c,x)&&grown(c,y)&&cities[x][2]===cities[y][3]&&cities[x][3]===cities[y][2])
    add('trade','Join the necks of the bottles',{hint:'Both cities trade. Keep 12 coin and sky silk instead of local produce.'},()=>{
      f.trade++;resolve(c,x,'trade');resolve(c,y,'trade')
      c.mark('trade','Joined two incompatible histories by sea');c.give('coin',12);c.give('continuumFloss',1)
      c.log('Each city draws a ship on its horizon. The two drawings meet under your thumb.')
    })
  for(const k of full(f)){
    const a=cities[k],group=title(k)
    if(!grown(c,k))continue
    add('supply'+k,'Send '+a[2]+' to '+group,{group,cost:{[a[2]]:1},hint:'Receive 2 '+a[3]+'. One history only.'},()=>resolve(c,k,'sent'))
    add('wild'+k,'Leave '+group+' alone',{group,hint:'Keep 1 '+a[3]+'. Let the history run to its end.'},()=>resolve(c,k,'wild'))
  }
  if(opened(f).length)add('archive','Read the finished histories',{hours:0},()=>{
    c.log(opened(f).map(k=>title(k)+' — '+cities[k][f.histories[k]==='wild'?6:5]).join('\n\n'))
  })
}
export function bottles(c,add){
  const f=c.f,k=city(f.line),group='Bottled histories'
  if(f.plans){
    if(f.plans==='shelf')shelf(c,add)
    else if(f.plans==='choose')for(const v of [2,4,5]){
      const n=ids.filter(id=>+id[0]===v&&newCity(f,id)).length
      add('blue'+v,'Bit with '+name(v)+' · '+n+' unmade',{hours:0},()=>{
        f.plans=String(v);c.log('On the blue side Bit takes '+name(v)+' into her confidence.')
      })
    }
    else for(const id of ids.filter(id=>id[0]===f.plans)){
      const a=cities[id]
      add('aim'+id,a[1],{hours:0,hint:'Wants '+a[2]+', sends '+a[3]+'. '+a[4],disabled:f.histories[id]?'History finished.':f.bottles[id]?'Already on the shelf.':''},()=>{
        f.aim=id;f.plans='';f.side=1;c.log('The six crowd round the drawing of '+title(id)+'.')
      })
    }
    add('backStreet','Back to the street',{hours:0},()=>{f.plans='';c.log('You cover the bottles.')})
    return
  }
  if(k&&newCity(f,k))add('bottle','Grow “'+title(k)+'”',{group,hint:'Ready on the shelf in six hours. You can refold immediately.',disabled:full(f).length===2?'Harvest a bottle to make room.':''},()=>{
    f.bottles[k]=c.hour+6;if(f.aim===k)f.aim=''
    c.log('You plant a reflection in a bottle of water. '+cities[k][4])
  })
  if(f.aim&&k!==f.aim&&opened(f).length)add('seat','Let the six follow the plan',{group,hours:2,hint:'Arrange '+title(f.aim)+'.'},()=>{
    f.line=cities[f.aim][0].slice();c.log('They do it so much faster without the pincers.')
  })
  if(f.aim)add('clearPlan','Set aside this plan',{group,hours:0},()=>{f.aim='';c.log('You roll up the drawing.')})
  if(opened(f).length<16)add('plan','Plan a matching ring',{group,hours:0,hint:'Six matching seams grow a possible world. Pick a layout for guidance.'},()=>{
    f.plans='choose';c.log('You put a piece of paper over the lens and mark out six spaces.')
  })
  if(full(f).length||opened(f).length)add('shelf','Look on the shelf',{group,hours:0,hint:opened(f).length+'/16 histories. Harvest ripe bottles here.'},()=>{
    f.plans='shelf';c.log('Beyond the curve of the glass it is always very early in the morning.')
  })
}
