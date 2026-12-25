import {appearance,nickname,seat} from './street.mjs'

// Each sitting puts three plates between the contestants. Sib eats after
// the player and takes the highest scoring plate she can still stomach.
// Weight, applause and flavour. The order of the courses matters.
const dishes=[
  ['A collar of pork',4,6,'fat','The skin snaps like a shutter in a high wind. Hot juice down the chin.'],
  ['An apple in a pickle',1,2,'acid','There is garlic in the very core of it. A shout goes up from the picklers.'],
  ['Half a treacle loaf',3,4,'sweet','The treacle takes one boot clean off under the table.'],
  ['A pot of sour cherries',2,4,'acid','Cherry stones rattle off the brass lampshade.'],
  ['An almond ram',3,6,'sweet','The horns are made of stiff sugar. It is necessary to get a fist round one and pull.'],
  ['Oysters off a spade',2,3,'salt','The man with the spade wipes a blade as broad as a shield on the tail of his shirt.'],
  ['A pie full of little pies',4,7,'fat','An enormous peppery sigh comes out of the middle.'],
  ['A salt goose leg',3,5,'salt','All the tendons come away at once like the strings of a burst fiddle.'],
  ['A tower of yellow cream',2,4,'sweet','The tower holds its shape until the last moment. Then somebody has to catch it in a hat.'],
  ['A jar of pickled eggs',2,4,'acid','The whole room smells of sharp onions. Somebody calls for a kiss. Somebody else screams.'],
  ['A board of black cheese',4,7,'fat','It takes both hands and the help of a stout knife to get the stuff off the board.'],
  ['The king’s third pudding',3,5,'sweet','The kitchen has sent out an invoice rolled up inside the pudding. A long wet strip of it hangs over the edge.'],
  ['A whole honeycomb',2,5,'sweet','There is so much honey in the dish that the spoon stands in it.'],
  ['The butt of a ham',4,8,'salt','The bone is polished to an ivory shine and thrown to the winner of a wrestling bout under the bench.'],
  ['A bucket of tiny lemons',1,3,'acid','The last one bursts across the table and somebody sees God for a moment.'],
]
const scores=(q,n)=>{
  const [,weight,cheers,taste]=dishes[n]
  const bonus=q.last==='sweet'&&taste==='salt'?3:0
  const adjust=q.last==='fat'&&taste==='acid'?-4:q.last===taste?2:0
  return {weight:Math.max(0,q.load+weight+adjust),cheers:cheers+bonus,taste}
}
function choice(q,plates) {
  return plates.map(n=>({n,...scores(q,n)})).filter(o=>o.weight<=q.limit)
    .sort((a,b)=>b.cheers-a.cheers||a.weight-b.weight)[0]
}
const guest=limit=>({limit,load:0,points:0,last:''})
export const course=q=>q.order[q.turn]
const watch=(f,n)=>choice(f.rival,course(f).filter(x=>x!==n))
export function match(c,again=false) {
  const bonus=Number(c.past==='field'||c.job==='bear')*2+Math.min(2,Math.floor(c.trait('might')/2))
  const q={turn:0,you:guest(12+bonus),rival:guest(again?16:13),drink:false,trick:false,
    order:[0,1,2,3,4].map(i=>[i*3,i*3+1,i*3+2])}
  if (again) {
    const i=1+c.rand(3)
    q.order.push(...q.order.splice(0,i))
  }
  c.f.supper.contest=q
  c.log((c.past==='siege'?'“If it isn’t the other side,” says Sib. The room roars.':c.past==='field'?'The old arithmetic of a bad year tells you exactly how much room there is. You will make use of every inch.':'Sib slips the top button of her breeches and lays a knife on either side of the plate.')+
    ' “Five courses, no dogs under the table, no passing food up your sleeve. If you want me to go easy on you, ask me afterwards.”')
}
export function table(c) {
  const q=c.f.supper.contest
  if (!q) return 'Old Sib is sitting in the middle of a bench built for six. To either side of her is a little pile of worn-out belts. A baker is climbing on a stool to announce the weight of the pie.'
  const show=g=>g.points+' cheers · '+g.load+'/'+g.limit+' full'+(g.last?' · last '+g.last:'')
  return ['Course '+(q.turn+1)+'/5. Beat Sib on cheers. She takes the best remaining plate that fits.',
    'You · '+show(q.you),'Sib · '+show(q.rival),
    'Fat then acid removes 4 fullness. Sweet then salt earns 3 extra cheers. Repeating a flavour adds 2 fullness.'].join('\n')
}
function eat(q,o) {
  q.load=o.weight
  q.points+=o.cheers
  q.last=o.taste
}
function turn(c,n,win) {
  const f=c.f.supper,q=f.contest,o=watch(q,n)
  if (n>=0) {
    const r=scores(q.you,n)
    eat(q.you,r)
    c.log(dishes[n][3]+' '+r.cheers+' cheers for '+nickname(c)+'.')
  } else c.log('You lift the edge of your napkin. Everything goes to the other end of the board.')
  if (o) {
    eat(q.rival,o)
    c.log('Sib takes '+dishes[o.n][0].toLowerCase()+'. '+o.cheers+' cheers.')
  } else c.log('Sib pushes the plate away with the very tip of one finger.')
  q.turn++
  if (q.turn<5) return
  f.contest=null
  const you=q.you.points,her=q.rival.points
  c.log('They count out the cheers. '+you+' to '+her+'.')
  c.heal(6)
  if (you>her) {
    c.log('Sib climbs on the table and sets both greasy hands round your face. “Look at this magnificent hole!” She hurls her own belt into the rafters. Half the room is undoing buttons in your honour.')
    if (!f.won) win(c)
    else {
      c.give('coin',9)
      c.give('coreHare')
      c.log('The rematch pays nine coin. You take a loaf for the walk home.')
    }
  } else {
    c.give('coreRusk')
    c.log('Sib puts her belt back on and has the fiendish nerve to ask what there is for supper. A ship’s biscuit is your share for coming second. Try again whenever you like.')
  }
}
export function eating(c,add,win) {
  const f=c.f.supper,q=f.contest,group='The long board'
  if (!q) {
    add('boar:match',f.won?'Challenge Sib again':'Sit down opposite Sib',{group,hours:1,
      hint:f.won?'The courses turn. Sib has room for 16. Win 9 coin and a hare loaf.':'Five courses. A tie goes to Sib. You can try again if you lose.'},()=>match(c,f.won))
    return
  }
  for (const n of course(q)) {
    const o=scores(q.you,n),r=watch(q,n)
    add('boar:eat'+n,dishes[n][0],{group,hours:0,disabled:o.weight>q.you.limit?'Too full for this.':'',
      hint:o.taste+' · +'+o.cheers+' cheers · reach '+o.weight+' full. Sib '+(r?'takes '+dishes[r.n][0].toLowerCase()+' for '+r.cheers+'.':'passes.')},()=>turn(c,n,win))
  }
  add('boar:pass','Pass this course',{group,hours:0,hint:'Sib can choose any dish.'},()=>turn(c,-1,win))
  if (!q.drink) add('boar:drink','Drink the little red cider',{group:'Between plates',hours:0,hint:'Lose 3 fullness. Keep the last flavour. Once per match.'},()=>{
    q.drink=true
    q.you.load=Math.max(0,q.you.load-3)
    c.log('There is a sound from the pit of your stomach like a horse breaking wind. Sib appreciates it so much she has to set down her fork.')
  })
  if (!q.trick) {
    const drum=c.past==='siege'||c.job==='ward'||c.job==='edge'||appearance(c)==='hard'
    const palm=c.job==='palm'||c.job==='waste'
    if (drum) add('boar:drum','Beat the winter tattoo',{group:'Between plates',hours:0,hint:'Set the pace yourself. Sib gains 3 fullness. Once.'},()=>{
      q.trick=true
      q.rival.load=Math.min(q.rival.limit,q.rival.load+3)
      c.log('One two three and DOWN. Sib, eating to the old beat, is a third of the way through a loaf before she spots the trick. She throws the rest of it at you.')
    })
    if (palm) add('boar:hide','Palm half the last serving',{group:'Between plates',hours:0,hint:'Lose 4 fullness. Once.'},()=>{
      q.trick=true
      q.you.load=Math.max(0,q.you.load-4)
      c.log('Two knuckles against a cup. A fold in the napkin. An extremely grateful potboy.')
    })
    if (c.fame>=8||c.rank('heart')>=3) add('boar:clap','Get the room to chant your name',{group:'Between plates',hours:0,hint:'Earn 3 cheers. Uses your one trick.'},()=>{
      q.trick=true
      q.you.points+=3
      c.log('“'+nickname(c)+'! '+nickname(c)+'!” One of the little round windows breaks. They go on chanting through the hole.')
    })
  }
}
