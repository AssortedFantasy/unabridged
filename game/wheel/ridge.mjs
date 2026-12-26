// Atop a house sturgeon caught by a pair of net boats. Positions are
// row-major on a 5 × 4 floor. Move the leading objects first on each tilt.
const cabin=(name,p,w,target,items,open,end)=>({name,p,w,target,items:items.split('|'),open,end})
const cabins=[
  cabin('The jammed door',[16,3],[7,12],[18,19],'Shoe chest|Hat stand',
    'An elderly man speaks through the letter slot. “Would you be so good as to tread on one end of the house? Both ends by turns if you have to.”',
    'A man with a comb in his beard opens the door. Leda shouts “Father!” across the considerable distance between the two of them. He puts on the nearest hat.'),
  cabin('A plate on the ceiling',[11,1],[8,13,16],[19,12],'Soup tureen|Bread bin',
    'Mr Loft has set the table on the ceiling. “She rolls over for her dinner. You get used to it.” Bring supper to the hatch and put the bread beside his chair.',
    'The sea rolls by overhead. A long scar down its middle marks the harbour wall. Mr Loft explains that his landlady is about to have young. “Anyone got a bedroom going spare?”'),
  cabin('The missing dog',[4,7,16],[6,8,12],[14,4,3],'Hound|Sausage|Basket',
    'A dog sent by post has climbed out of the packaging. The more the fish turns to see what is going on behind her, the more the dog runs. Get her to the mat by the back door.',
    'The dog’s tag says PETTY CASH. There is still some of the sausage left. Leda wraps it in a napkin and puts it in her pocket to be found later on.'),
  cabin('The comb works',[0,5,10],[3,6,13,16],[7,2,0],'Saw|Ivory|Bench',
    'Mr Loft used to keep the workshop low down on the fish. But now there is somebody on the other side of the floor knocking. Make space about the middle of the room.',
    'It happens as you move the bench. A small door that was never there before. On the other side, a little house complete with a table and a lamp and a watch ticking in the pocket of a coat.'),
  cabin('The sheet anchor',[1,7,15],[3,6,11,18],[19,10,17],'Chain|Hook|Float',
    'The anchor is out through the dining-room window. Two fishing boats are fast to it. One has a man on the roof demanding to know which way Rimhaven is.',
    'The two boats come free. One goes to Rimhaven and one goes the other way. The men shout invitations back and forth until the curvature of the world comes between them.'),
  cabin('Room for another',[0,4,14,11],[2,7,13,15],[10,3,16,8],'Cradle|Chest|Lamp|Chair',
    'The little room is full of daylight through all four walls. Leda touches the sill. “It’s getting further away.” Give it a cradle, a dowry and a light to go by.',
    'The gap between the houses widens. For a moment all you see is blue. Then the baby sturgeon surfaces beside her mother with a one-room cottage growing on her head. There is a woman on the step putting up a number.'),
  cabin('Post for the young one',[1,9,17,12],[6,8,11,13],[15,0,1,5],'Letter|Parcel|Sack|Clerk',
    'A house that can’t keep a fixed address has to apply to the moving branch. They send you a man from the office. He insists on coming in his own sorting trunk.',
    'The postman falls into the small house just in time to collect the outgoing mail. Three letters addressed to Mr Loft ask whether he has quite enough to eat.'),
  cabin('The teeth of a comb',[2,14,9,18],[3,5,11,17],[9,1,2,8],'Clamp|Horn|File|Vise',
    'One last set of combs to deliver to the girl next door. Each tooth must have its own polished channel. “It will be such a long time before she has any hair.”',
    'The new mother takes the combs in both hands. “I live in a house on a fish,” she says very quietly, “and you were thinking about her hair.”')
]
const at=v=>'ABCDE'[v%5]+(1+Math.floor(v/5))
const dirs=['North','East','South','West']
function move(p,w,dir,hold=-1){
  const d=[-5,1,5,-1][dir],a=p.slice(),occ=[...w]
  if(hold!==-1)occ.push(a[hold])
  const order=p.map((v,i)=>i).sort((i,j)=>d*(p[j]-p[i]))
  for(const i of order){
    if(i===hold)continue
    let t=a[i]
    while(t+d>=0&&t+d<20&&!(d===1&&t%5===4)&&!(d===-1&&t%5===0)&&!occ.includes(t+d))t+=d
    a[i]=t
    occ.push(t)
  }
  return a
}
const equal=(p,q)=>p.every((v,i)=>q[i]===v)
const newRoom=id=>({id,p:cabins[id].p.slice(),undo:[],count:0,fixed:-1,spent:false})
const done=(f,id)=>f.rooms.includes(id)
const available=(f,id)=>id===0||id===1&&done(f,0)||id>=2&&id<=4&&done(f,1)||id===5&&[2,3,4].every(j=>done(f,j))||id>5&&done(f,5)
function grid(l,p){
  const row=v=>l.w.includes(v)?'＃':p.includes(v)?'１２３４'[p.indexOf(v)]:l.target.includes(v)?'○':'・'
  return '　 Ａ Ｂ Ｃ Ｄ Ｅ\n'+[0,1,2,3].map(y=>'１２３４'[y]+' '+[0,1,2,3,4].map(x=>row(y*5+x)).join(' ')).join('\n')
}
function describe(l,p){
  return l.items.map((item,i)=>(i+1)+' '+item+' '+at(p[i])+(p[i]===l.target[i]?' ✓':' → '+at(l.target[i]))).join(' · ')
}
const picture=(l,p)=>p.map((v,i)=>(i+1)+' '+at(v)+(v===l.target[i]?' ✓':'')).join(' · ')
function prize(c,id){
  const f=c.f,r=f.room,l=cabins[id]
  const last=f.bestTilts[id]
  f.room=null
  if(!last||r.count<last)f.bestTilts[id]=r.count
  c.log(l.end+' '+r.count+' tilts.')
  if(done(f,id))return
  f.rooms.push(id)
  c.xp(id===5?'heart':'craft',2)
  if(id===0)c.mark('threshold','Entered the house on the sturgeon')
  if(id===2){
    c.give('wheelDog')
    c.log('Petty Cash follows you to the landing. A dog with a good nose for a number.')
  }
  if(id===3)c.log('The comb maker can now make a soft ivory wedge for every room. Brace one piece for one tilt.')
  if(id===4)c.log('The anchor is clear. The ship can put you ashore at the Lantern Sea and the Glass Marches.')
  if(id===5){
    c.mark('cottage','Made room for a cottage on the next fish')
    c.give('wheelHouseKey')
    c.log('Leda strikes her new door key against the rail. Down by the net boats a length of towline winds itself up.')
  }
  if(id===6)c.log('The moving branch opens a post stop at the Pale Reach.')
  if(id===7){
    c.give('wheelTeeth')
    c.log('The comb maker tucks a second pair into your breast pocket.')
  }
  if(f.rooms.length===8){
    c.mark('household','Made a home on the migrating shoal')
    c.log('The two of them spend half an hour getting their calendars straight. Mr Loft will take the little house out of an evening. Leda has the use of the big one on market days.')
    c.give('coin',15)
  }
}
const post={under:'Lamp shoal',glass:'Narrow Water',frost:'White post'}
export function houseText(c){
  const f=c.f,r=f.room
  if(!r){
    if(!f.rooms.length)return 'A sloping green roof. Chimney smoke goes up when the fish swims down. The door opens about the width of a letter. Leda is standing on the ridge waving at a window.'
    return 'Mr Loft’s house · '+f.rooms.length+' of 8 rooms put to rights. '+(done(f,5)?'Two wakes, one behind the other.':'Somewhere down below the smallest door is trying to open.')+'\n\n'+f.rooms.map(id=>cabins[id].name+' · best '+f.bestTilts[id]).join('\n')
  }
  const l=cabins[r.id]
  return l.name+' · '+r.count+' tilts'+(r.fixed>=0?' · braced '+l.items[r.fixed]:'')+'\n'+l.open+'\n\n'+describe(l,r.p)+'\n'+grid(l,r.p)+'\n\nEach tilt slides everything as far as it goes. Numbered pieces stop at walls, pillars (#) and one another. Park each on its own square (○). No time limit.'
}
function puzzle(c,add,r){
  const f=c.f,l=cabins[r.id]
  for(const [i,name] of dirs.entries()){
    const next=move(r.p,l.w,i,r.fixed)
    if(equal(next,r.p))continue
    add('tilt'+name,'Tilt '+name.toLowerCase(),{hours:0,hint:picture(l,next)},()=>{
      if(r.undo.length===24)r.undo.shift()
      r.undo.push({p:r.p,fixed:r.fixed,spent:r.spent})
      r.spent||=r.fixed!==-1
      r.p=next;r.fixed=-1;r.count++
      if(equal(next,l.target))prize(c,r.id)
      else c.log('The floor dips to the '+name.toLowerCase()+'. '+picture(l,next)+'.')
    })
  }
  if(!r.spent&&(done(f,3)||c.state.bag.wheelhouseLead||c.rank('craft')>=5)){
    if(r.fixed===-1)for(const [i,name] of l.items.entries())add('brace'+i,'Brace '+name,{hours:0,group:'Wedge',hint:'Keep this piece still on the next tilt. Once per attempt.'},()=>{
      r.fixed=i;c.log('One thin wedge and the '+name.toLowerCase()+' is fast.')
    })
    else add('unbrace','Remove the wedge',{hours:0},()=>{r.fixed=-1;c.log('You catch the wedge as it drops.')})
  }
  if(r.undo.length)add('untilt','Undo the last tilt',{hours:0},()=>{
    Object.assign(r,r.undo.pop());r.count--
    c.log('The big fish swings round and swallows her own wake.')
  })
  if(r.count)add('level','Restart the room',{hours:0},()=>{
    f.room=newRoom(r.id)
    c.log('A long, slow roll. All the furniture is where it was when you arrived.')
  })
  add('roof','Leave the room',{hours:0,hint:'Reset this attempt.'},()=>{f.room=null;c.log('You climb out through a skylight.')})
}
export function house(c,add){
  const f=c.f
  if(f.room)return puzzle(c,add,f.room)
  for(const [id,l] of cabins.entries())if(available(f,id)){
    add('cabin'+id,l.name+(done(f,id)?' · replay':''),{group:done(f,id)?'Practice':'The household',hint:l.open},()=>{
      f.room=newRoom(id)
      c.log(l.open+(id===2&&c.done('wheelhouse:save5')?' Ginger scents the missing dog and begins to bark.':''))
    })
  }
  if(done(f,4))for(const [k,n] of Object.entries(post))if(k!=='frost'||done(f,6)){
    add('swim'+k,'Ride to '+c.place(k).name,{group:'Fish post',hours:2,hint:'Return on the same fish from '+n+'. Only the latest stop has a return.'},()=>{
      f.shore=k;c.move(k);c.log('You stand in the open doorway as the world goes by. A moment on the ground and you’re still rolling.')
    })
  }
  add('toNets','Descend to the Net Loft',{},()=>{c.move('wheelNets');c.log('The last step swings on a ring of wet brass.')})
}
export function returnFish(c,add){
  if(c.at!==c.f.shore)return
  add('fishPost','Ride the sturgeon back to Mr Loft',{group:'Fish post',hours:2},()=>{
    c.f.shore='';c.move('wheelRoof');c.log('A kitchen window glides to a stop beside you. Leda lifts the sash.')
  })
}
export const householdGoods={
  wheelDog:{name:'Petty Cash',desc:'A little dog with an interest in numbered things. Helps at the Loose Axle.',slot:'offhand',traits:{luck:2,sight:1},tags:'dog pet',value:16},
  wheelHouseKey:{name:'The cottage key',desc:'Tap a towline to pull the boats level once per fishing run.',slot:'charm',traits:{heart:2,sail:1},tags:'key brass',value:18},
  wheelTeeth:{name:'Mr Loft’s combs',desc:'The inside pair unfolds into a tiny set of gauges.',slot:'tool',traits:{craft:2,focus:2},tags:'bone tool',value:20}
}
