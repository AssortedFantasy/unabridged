// Distances measure poles passed. Gates = position, clear lanes,
// minimum and maximum speed, optional pickup, sideways kick AFTER crossing.
// The sled advances on strokes, never ticks. A run stores its own gates so
// drifting snow, course selection and save/load cannot move a pickup.
export const lanes='ABCDE'
export const routes=[
  {
    name:'The Honey Slide',length:16,time:9,
    lead:'A comb of tunnels under the Horse. The avalanche starts underfoot. Get through to the hive and collect the medicine case on D.',
    gates:[[3,'BCD',1,3],[7,'CDE',1,4],[10,'D',1,2,'medicine case'],[14,'BCD',2,4]],
    found:'A pair of brown mittens stitched together at the wrist. Between them a bottle marked H. YOLE.',
    win:'You shoot out into the red light of a fire. A woman in a long white shirt stands up to receive the medicine. “Very good, Buttons.” She scratches the dog behind the ears. Then she looks up and discovers you.',
  },
  {
    name:'The Upstream',length:23,time:11,
    lead:'The dog turns the sled over. From here the mountain goes down to the summit. Catch the line on B. The crosswind above it kicks right.',
    gates:[[4,'BCD',3,4],[8,'AB',1,4],[12,'B',1,2,'copper line',1],[17,'BCD',1,4],[21,'DE',2,4]],
    found:'The copper wire goes on and on. A little dog made of paper comes skating down it with an order for forty sheets of writing paper.',
    win:'A young man covered in ink comes out with a hook and catches the line. A hundred pictures of the same dog flutter on the wire like flags. “First stroke of luck we’ve had since we left the army.”',
  },
  {
    name:'The Kettle’s Spout',length:25,time:12,
    lead:'Go under the icefall to take on a passenger. Slow for the canvas chair at 13. The ice pitches left twice.',
    gates:[[3,'CDE',2,4,'',-1],[7,'AB',1,3],[10,'BC',1,4],[13,'C',1,2,'canvas chair',-1],[18,'AB',2,4],[22,'BCD',3,4]],
    found:'Three layers of blankets and a little pair of eyes just above the edge of the top one. The chair clicks into its sockets behind you.',
    win:'The blankets stir. A woman in a captain’s coat sits up and takes off her cap. Buttons leaps into her arms. “Look at you,” she says into his fur. “I saw you go down under it.”',
  },
  {
    name:'The Green Mile',length:29,time:14,
    lead:'Under the Standing Lake a whole line of huts has gone missing. Recover both floats so Week can find the line in the dark.',
    gates:[[4,'CD',2,4],[8,'DE',1,3,'green float',-1],[11,'BC',1,4],[16,'AB',3,4,'',1],[20,'CD',1,2,'red float'],[25,'CDE',2,4],[28,'ABCD',1,3]],
    found:'A fishing float the size of your head, buoyed up on a long silk thread. A little tug down the line. Somebody is still there.',
    win:'You tie the threads together. Against the dark surface of the lake a whole street appears in little moving points of light. There are people in every window.',
  },
  {
    name:'The Long Fall',length:38,time:17,
    lead:'The rescue teams have cut through. Carry two families out before the whole slope shears off.',
    gates:[[4,'ABCD',3,4],[8,'AB',1,3],[11,'B',1,2,'the Matts',1],[14,'CDE',1,3],[19,'DE',3,4,'',-1],[23,'BC',1,4],[26,'B',1,2,'the Swifts'],[30,'CD',2,4],[35,'DE',3,4]],
    found:'One tall person, one short person, two little ones in yellow capes. They fold together with the ease of long practice.',
    win:'A strip of blue slides between the mountain and its own shadow. The entire field of snow goes in one piece. Voices raised in a great shout behind you. You are over the lip. There is nothing on the runners but air.',
  },
  {
    name:'The Yellow Mile',length:32,time:13,
    lead:'A race on the abandoned army road. The pennants move between races. Miss a gate or scrape the wall and you lose the purse.',
    gates:[[3,'BCD',2,4],[7,'AB',1,4,'',1],[10,'BC',2,4],[13,'CDE',1,3],[18,'DE',2,4,'',-1],[22,'BC',2,4],[27,'AB',3,4],[31,'BCD',1,3]],
  },
  {
    name:'The Evensong Cut',length:18,time:9,
    lead:'A hidden line across three pitches. Everyone is clipped in. A crash brings you back to the starting ledge.',
    gates:[[4,'BCD',2,4],[7,'CD',1,3],[11,'CDE',2,4,'',-1],[15,'ABC',1,3]],
  },
  {
    name:'The Hound’s Back',length:22,time:10,
    lead:'Cornices facing both ways between the Kettle and Slippery Acre. Hold the middle through the narrows.',
    gates:[[4,'CD',2,4],[8,'DE',2,4,'',-1],[11,'C',1,3],[15,'AB',2,4,'',1],[19,'BCD',3,4]],
  },
  {
    name:'The Ash Road',length:30,time:14,
    lead:'A road of warm ash on the far side of the Hanging Rill. Carry the two fire cradles back before the wind changes.',
    gates:[[3,'BCD',2,3],[6,'CDE',1,4,'',-1],[9,'B',1,2,'ice cradle'],[12,'AB',1,4,'',1],[16,'CD',2,4],[20,'DE',2,3,'seed cradle',-1],[24,'ABC',1,4],[28,'BCD',2,4]],
    found:'A wicker cradle from the Table. The little occupant knits its feet through your sleeves and hangs on.',
    win:'The two strange young animals step down from their cradles. One sets a damp black nose against the mountain. The other stretches its broad slate antlers apart and catches the sun.',
  },
]
export const drivers=[
  ['run','Coast',0,0],
  ['left','Carve left',-1,0],
  ['right','Carve right',1,0],
  ['pull','Urge the dog on',0,1],
  ['stop','Brake',0,-1],
  ['cutL','Dog turn left',-1,-1,1],
  ['cutR','Dog turn right',1,-1,1],
  ['dashL','Drive left',-1,1,1],
  ['dashR','Drive right',1,1,1],
]
export const flipGates=gates=>gates.map(([d,s,a,b,k='',j=0])=>[d,Array.from(s,r=>lanes[4-lanes.indexOf(r)]).reverse().join(''),a,b,k,-j||0])
export function chart(x){
  return x.gates.filter(g=>g[0]>x.at).map(([d,s,a,b,k,j])=>d+' '+s+' '+a+'–'+b+(k?' ('+k+')':'')+(j?' push '+(j>0?'R':'L'):'')).join(' · ')
}
export const state=x=>'Pole '+x.at+'/'+routes[x.line].length+' · lane '+lanes[x.lane]+' · speed '+x.speed+' · '+(x.limit-x.used)+' strokes left · frame '+x.hp+' · dog '+x.dog
export function next(x,cmd){
  const [,verb,turn,acc,cost=0]=cmd
  const n={...x,dog:x.dog-cost,used:x.used+1}
  const hits=[]
  n.speed=Math.max(1,Math.min(4,n.speed+acc))
  n.at=Math.min(routes[n.line].length,x.at+n.speed)
  n.lane+=turn
  function rim(){
    if(n.lane<0||n.lane>4){n.hp--;hits.push('wall −1');n.lane=n.lane<0?0:4}
  }
  rim()
  for(const [d,s,a,b,k,j] of x.gates)if(d>x.at&&d<=n.at){
    const clear=s.includes(lanes[n.lane])&&n.speed>=a&&n.speed<=b
    if(!clear){
      n.hp--
      hits.push(k?'miss '+k:'gate '+d+' −1')
      if(k)n.missed=true
    }else if(k){
      n.picked++;hits.push('take '+k)
    }else hits.push(d+' clear')
    if(j){n.lane+=j;rim()}
  }
  if(n.hp<x.hp)n.speed=1
  n.fail=!n.hp||n.hp<0||n.at<routes[n.line].length&&n.used>=n.limit
  n.finish=!n.fail&&n.at===routes[n.line].length
  return {n,hint:(hits.length?hits.join(', ')+'. ':'')+(n.fail?'Lose the run.':n.finish?(n.missed?'Finish without the whole load.':'Finish.'):lanes[n.lane]+' at '+n.at+', speed '+n.speed+'.')}
}

