import {hasSupport} from './letters.mjs'
// The shoreline is a count of submerged wards. All clocks advance on voluntary handovers.
export const water=[0,0,1,1,2,2,3,3,4,4,5,6,6,5,4,3,3,2,1,0,0]
export const wards=[
  ['Eelwick','smokehouse','Every chimney here has a white flag. Look close and the flags turn out to be little shirts drying in the smoke.',
   'Mrs Veal empties the live tank before she goes. The floor jumps for eleven minutes.',
   'A black stone, still smelling of beech smoke, with generations of knife marks on the top.',
   'The dam keepers have dug a channel through the old fishery to power their fans. Neither side can afford to move it.',
   'The morning catch pays for each night’s air. The first cool summer in Eelwick draws a crowd of old men in very thick coats.'],
  ['Pip Hill','press','Sixteen varieties on one apple tree. The green one with cheeks like a bruised thumb is perfect in September for about an hour.',
   'The last cider off the press takes three men to lift. They stay up until it is light enough to lift with one hand.',
   'The iron cheek of a cider press. In its long screw a little chain of pips has sprouted.',
   'The diggers planted potatoes where the winter apples grew. The orchard families will need years before the first crop.',
   'At the potato feast each child gets a slice of apple to eat and a small bad-tempered tree to take home.'],
  ['Tansy','loom','By daylight you can see right through a weaver’s house. They have sold the partition cloth again.',
   'A girl in a great blue apron walks backwards onto your deck, paying out the warp of a carpet as long as the street.',
   'A bronze shuttle. As you clean the eye a length of blue thread keeps coming and coming.',
   'A union of women who stitched the dam bags want an equal vote in a guild whose youngest master is sixty.',
   'The new qualifying piece is a sail. At the launching all the masters are obliged to spend a day under it.'],
  ['Yard','stage','On execution days the theatre lends the town its steps. The players used to keep a list of reprieves behind the scenery.',
   'The company seats the king on a coil of rope while they dismantle his throne. He is six and finds it a great improvement.',
   'A door painted with a prospect of the sea. The hinges still move freely.',
   'The public square has become a cemetery for the night shift. Most of the stones bear a number in place of a name.',
   'One by one the apprentices learn a difficult part. Every evening one of the dead gets up and walks the square again.'],
  ['White Cut','crane','At noon a row of men sit with their feet dangling over a hundred feet of falling chalk. Whenever one of them laughs you can hear it at the bottom.',
   'They lever up the iron foot. Under it a bricklayer has written, in the wet mortar, HOW ABOUT THAT THEN.',
   'The treadwheel, gone white all over. A hundred little fish run round and round inside it.',
   'Two surveys disagree by a foot. On that foot stand thirty cottages built for the blasters.',
   'There is a high porch on every cottage and a lane going under them. You can walk it in rain without getting wet.'],
  ['Last Lamp','school','In the upper classroom they teach you to tell the time by the length of the mountain’s shadow. The youngest children still think they can outrun it.',
   'Teacher writes HOME on the board and lets it stand while the men take away the wall behind it.',
   'A slate marked HOME in chalk, preserved beneath a sheet of clear ice.',
   'The children of both banks have a right to the school. Only the children born here may ever teach.',
   'They choose a head by lot from the first class to graduate. At the ceremony the new head sits on a dictionary.']
]
export const name=i=>wards[i][0]
export const states={bank:'on land',hold:'aboard',raft:'on raft',lost:'scattered',found:'keepsake raised',own:'old title',share:'shared title',away:'travelling'}
export const role={wright:'wright',sound:'diver',host:'host',scribe:'advocate'}
export const talent={
  wright:'Lift rooms and build rafts for one less timber.',
  sound:'Recover keepsakes at any depth. Families come too.',
  host:'Reunite families free. Outings earn double trust.',
  scribe:'Write shared titles without a partner ward.'
}
export const has=(f,k)=>f.trade===k||f.kin===k||f.oldTrade===k
export const held=(f,i)=>f.map[i]==='hold'
export const dry=(f,i)=>i>=water[f.t]
export const end=s=>['own','share','away'].includes(s)
export const names=a=>a.map(name).join(' → ')||'empty'
export const years=f=>f.t*8
export function clock(f){
  const now=water[f.t], next=water[f.t+1]
  const warning=next>now?name(now)+' floods next'+(f.map[now]==='bank'?' and will scatter':''):next<now?name(next)+' dries next':f.t===19?'the last summer':'water steady next'
  return 'Year '+years(f)+' · '+(now===0?'dry basin':now===6?'all underwater':name(now)+' at the water’s edge')+' · '+warning+'.'
}
export const cargo=f=>'Bow → '+names(f.line)+' · '+f.line.length+'/'+f.space+' rooms · '+f.wood+' timber · '+(f.t<20?f.work+' project'+(f.work===1?'':'s')+' left':'unlimited projects')+'.'
export const page=(c,key,text)=>{c.f.page=key;c.log(text)}
export const nav=(c,add,id,label,key,hint)=>add(id,label,{hours:0,hint},()=>page(c,key,label+'.'))
export function project(c,add,id,label,hint,go,wood=0,disabled='',work=1,group='Basin'){
  const f=c.f
  const cost=[work&&f.t<20?work+' project':'',wood?wood+' timber':''].filter(Boolean).join(', ')
  add(id,label,{group,hint:(cost?cost+'. ':'')+hint,disabled:disabled||(f.t<20&&f.work<work?'No projects left':f.wood<wood?'Need '+wood+' timber':'')},()=>{
    if(f.t<20)f.work-=work
    f.wood-=wood
    go()
  })
}
export function turn(c){
  const f=c.f,old=water[f.t],n=water[++f.t]
  if(n>old){
    if(f.map[old]==='bank'){
      f.map[old]='lost'
      c.log(name(old)+' scatters. The boatmen take everyone off the roofs. It will take the old '+wards[old][1]+' to bring them together again.')
    }else c.log('Water covers '+name(old)+'. The children have bets on which roof will go last.')
  }
  if(n<old)c.log(name(n)+' comes up out of the mud. Two families are standing on every plot, each with a grant of land. See the basin to settle titles.')
  if(f.t===11){
    c.log('At the height of the flood a boy surfaces in your pantry. He is a runner from the works. The dam is full. After two more summers they will cut it open and send a hundred years of water south to an empty sea.\n\nHis pay is a dry acre in Eelwick. His sister was paid in apple trees. They show you the grants. The ink is the right colour. Your own grandfather signed as witness on dozens of them.')
    c.mark('lake','Saw the last chimney go under')
  }
  f.work=2;f.shift=false;f.feast=false;f.incident=false;f.lesson=false;f.supply=false
  if(f.post)f.mail=true
  if(f.t%4===0&&f.t<20)f.wood+=2
  if(held(f,4))f.wood++
  if(held(f,0)&&n>0)f.wood++
  if(f.t<20)c.log(clock(f))
}
export const benefits=['Floated wood, +1 timber each wet turn.','Outings cost no project.','Dive two steps deeper.','Stand in for any partner on a shared title.','+1 timber each turn.','Start each life with one extra project.']
export const reach=c=>has(c.f,'sound')?6:1+(held(c.f,2)?2:0)+(c.trait('sight')>=2||c.done('kin:reading')?1:0)+(c.f.bell?2:0)+(c.f.eel?1:0)
export function mapText(c){
  const f=c.f
  return wards.map(([a,b],i)=>a+' · '+b+' · '+states[f.map[i]]+(dry(f,i)?' · dry':' · depth '+(water[f.t]-i))).join('\n')+'\n\nDive reach '+reach(c)+'. Lift rooms before the water arrives. Rafts keep a room safe but suspend its benefits. After the peak settle each dry ward. Scattered families can always come back.'
}
export function map(c,add){
  const f=c.f
  wards.forEach(([a,b],i)=>nav(c,add,'ward'+i,a+' · '+states[f.map[i]],'w'+i,benefits[i]))
}
export function detach(f,i){f.line=f.line.filter(j=>j!==i)}
function arrive(c,i){
  const f=c.f
  if(f.line.length<f.space){f.map[i]='hold';f.line.push(i)}
  else f.map[i]='raft'
  c.log('The families of '+name(i)+' meet again, '+(held(f,i)?'aboard the house.':'on a little raft of their own.'))
}
export function wardText(f,i){
  const [a,b,view,,,,...rest]=wards[i]
  return a+' · '+b+' · '+states[f.map[i]]+' · '+(dry(f,i)?'dry':'depth '+(water[f.t]-i))+'. Aboard · '+benefits[i]+'\n\n'+(f.t>=12&&dry(f,i)?wards[i][5]+(f.map[i]==='share'?' '+rest[0]:''):view)
}
export function ward(c,add,i){
  const f=c.f,s=f.map[i], [a,b,,lift,find,,shared]=wards[i],full=f.line.length>=f.space
  const saving=Number(has(f,'wright')||c.wears('coreAdze')||c.rank('craft')>=6)
  nav(c,add,'chart','Back to the basin','map')
  if(s==='bank')project(c,add,'lift'+i,'Lift the '+b,'Save '+a+' and add its room at the stern.',()=>{
    arrive(c,i);c.log(lift);f.saved++;f.carried.push(i);c.xp('craft',1)
    if(f.saved===6)c.mark('dry','Carried every ward above the water')
  },1-saving,full?'Deck full. Build a raft or extend the deck.':'')
  if(s==='hold')project(c,add,'raft'+i,'Launch a separate raft','Release the space. Room benefits stop until you tow it back.',()=>{
    detach(f,i);f.map[i]='raft';c.log('You knot the last rope to the rail. At dusk there are two houses trailing lamplight through the rushes.')
  },f.derrick?0:2-saving)
  if(s==='raft'){
    if(!full)add('tow'+i,'Tow the room aboard',{hours:0},()=>arrive(c,i))
    else f.line.forEach(j=>add('swap'+j,'Exchange for '+name(j),{hours:0,disabled:f.shift&&f.t<20?'One exchange or deck move per turn':''},()=>{
      f.line[f.line.indexOf(j)]=i;f.map[i]='hold';f.map[j]='raft';f.shift=true
      c.log('You catch the swinging end of the '+b+' with a boat hook. The room slides home.')
    }))
  }
  if(s==='lost')project(c,add,'find'+i,dry(f,i)?'Dig up the '+b:'Dive for the '+b,has(f,'sound')?'Bring the family back as well.':'Recover the keepsake first. Then invite the family back.',()=>{
    if(water[f.t]-i>reach(c))f.chain=false
    c.log(find);f.map[i]='found';c.xp('wild',2)
    if(has(f,'sound'))arrive(c,i)
  },0,!f.chain&&water[f.t]-i>reach(c)?'Beyond reach. Wait for the ebb or use Tansy, a bell or a diver.':'')
  if(s==='found')project(c,add,'gather'+i,'Call the families home','Use a spare berth or their own raft.',()=>arrive(c,i),0,'',has(f,'host')?0:1)
  if(f.t<12||!dry(f,i)||!['raft','hold'].includes(s))return
  const partner=(i+3)%6,partnerOK=['hold','raft','share','away'].includes(f.map[partner])
  function settle(out,text){
    detach(f,i);f.map[i]=out;c.log(text);c.xp(out==='share'?'heart':out==='own'?'guile':'wild',2)
    if(f.map.every(end)){
      c.mark('settled','Found a future for six wards')
      if(f.map.every(k=>k==='share')){c.mark('common','Gave two towns the same ground');c.give('legacyDeed');c.log('A roll of twelve signatures arrives, tied into the shape of a boat.')}
    }
  }
  project(c,add,'own'+i,'Enforce the older grant','Final. Evict the works families. Gain 6 coin and 2 timber.',()=>{
    f.wood+=2;c.give('coin',6)
    settle('own','The old tenants pass the hat for your fee. Beyond the fence the work crews are loading their possessions into wheelbarrows. They have left the washing lines tied between the trees.')
  },0,'',0)
  const sworn=f.witnesses.includes(i)
  project(c,add,'share'+i,'Negotiate a shared title',sworn?'Final. The old keeper already secured both titles.':'Final. Both communities stay. Requires an advocate, Yard aboard or support from '+name(partner)+' (rescued and without exclusive title).',()=>settle('share',shared),f.free||sworn?0:1,
    sworn||f.bar||hasSupport(c)||has(f,'scribe')||held(f,3)||partnerOK?'':'Need a partner or advocate',sworn||f.customs.includes('sprig')?0:1)
  project(c,add,'away'+i,'Give the families the road','Final. Workers keep the plots. Establish a travelling trade at the Yearwood.',()=>settle('away','You tar the wheels, fit the '+b+' with shafts and lead the team under the boughs. '+a+' goes abroad. At the first turning the children jump down and run back to see how far they have come.'),0,'',0)
}
