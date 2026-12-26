// Two listeners to the same whistle. The first collar hears N E S W,
// the second reflects east and west by default. No timers outside a run.
export const breeds={
  tin:['Tin','gaunt','Rings the bell underfoot. Opens all barred doors.'],
  peg:['Peg','ram','Breaks a bar in passing.'],
  ash:['Ash','coalback','Swallows fire and leaves a safe path.'],
  rush:['Rush','slink','Goes two squares. Stops on a pickup or a delivery.'],
}
export const coords=p=>'ABCD'[p%4]+(Math.floor(p/4)+1)
export const directions=['north','east','south','west']
export const collars=['straight','quarter right','backwards','quarter left','mirror','mirror right','mirror back','mirror left']
export const heading=(d,k)=>((k>=4?-d:d)+k+4)%4
export const orders=k=>directions.map((_,i)=>directions[heading(i,k)][0].toUpperCase()).join(' ')
export const key='! person · + shelter · # wall · X bars · F fire · o bell · ^ turn collar right · ~ flood after the marked beat'
export const courses={
  straw:{
    title:'First carry',map:['!..!','.#..','....','+..+'],pair:['tin','peg'],n:6,
    brief:'“We need to know they’ll open their mouths again at the other end.” Mari stuffs straw down two pairs of trousers and knots off the ankles. The little ram fetches one before she has finished.',
    clear:'Tin drops the dummy on your boots and goes back for the hat. Somebody on the other side of the boards is applauding. It is the constable who brought the litter in to be drowned.',
  },
  latch:{
    title:'The turnkeys',map:['!.!.','X##X','..#o','+..+'],pair:['peg','tin'],n:9,
    brief:'The night watch use real doors. One bad hinge and a rescuer can go in through a gap they can’t get out of with a man in tow. Peg can knock a bar out. Tin knows the treadle on a door bell.',
    clear:'You have to give them boots to sleep with, Mari says. Otherwise they worry all night about who might be out there in stocking feet.',
  },
  mill:{
    title:'The meal fire',map:['!!F+','.###','F!F.','+..+'],pair:['ash','rush'],n:11,
    brief:'Flour dust in the rafters. One white sheet of fire. The miller and both her sisters are on the wrong side of it. Ash has a line of hot coals where a spine should be. Rush, the little slink, has hardly a bone in him at all.',
    clear:'It takes three pails to cool Ash enough for the women to hold her. Rush is in the middle of the road, carefully licking a little heap of flour.',
  },
  lock:{
    title:'Half tide',map:['.!X!','.#~.','!~#~','+..+'],pair:['peg','rush'],n:12,flood:5,
    brief:'Someone has wound the lock paddles right out of the water. A canal boat lies on its beam ends. People are trying to climb through the windows. Get past the low boards before they go under.',
    clear:'Old Liss, the lock keeper, has a story to tell between bouts of coughing. A man in a waxed coat drove out the pins. “He stood up there watching which of your beasts went in first.”',
  },
  bells:{
    title:'The blind school',map:['X!#!','.X.X','o^.^','+..+'],pair:['tin','ash'],n:9,
    brief:'Mari has taught the children to ring for Tin. Tonight an answering call goes up from the belfry. The very same notes, a quarter turn out. Someone is sounding a second whistle.',
    clear:'You get right up to the bell chamber in time to catch the constable coming down. He has a cheap little reed pipe under his tongue. Mari takes him by the collar.',
  },
  court:{
    title:'The proof',map:['!X^!','Xo#F','..!X','+..+'],pair:['tin','ash'],n:13,
    brief:'He admits to the pins and the pipe. He wanted the council to see an animal kill. He offers to stand in for a victim at the last trial and sign the little rescue house over if the teeth open again. Mari insists he goes first.',
    clear:'The watchman stands motionless while the little teeth come delicately away from his collar. He has wet his trousers. He signs standing up.',
  },
  house:{
    title:'The house in the mirror',map:['!#.X','.!#.','X#^!','+..+'],pair:['peg','rush'],n:12,
    brief:'In the Glass Marches, houses sometimes have a second night. Mari offers to let the pack carry sandbags for everyone who was there. “It helps some people. We can stop any time.”',
    clear:'When you come out, the glass is pale and still. A mason is waiting with a slate for you to write on.',
  },
  crown:{
    title:'The drowning kennels',map:['!F!+','X#^#','.~.!','+..+'],pair:['peg','ash'],n:14,flood:7,
    brief:'The water in the footprints is seeping through to the glass below. You can see the drowned kennels, right down to the little hinges on the hutches. Three handlers are still trying to get the doors open.',
    clear:'They come up with their arms full of blind pink pups. Something just below the water keeps swimming round and round until the last pup has been counted.',
  }
}

export function start(k,pair,collar,extra=0){
  const spec=courses[k]
  return {k,board:spec.map.join(''),dogs:pair.map((breed,i)=>({breed,p:i?15:12,cargo:false,ear:i?collar:0})),
    left:spec.n+extra,turn:0,out:0,total:spec.map.join('').split('!').length-1,leash:1}
}
function set(g,p,ch){
  g.board=g.board.slice(0,p)+ch+g.board.slice(p+1)
}
function stride(g,h,d,report){
  const a=h.p,b=a+[-4,1,4,-1][d],name=breeds[h.breed][0]
  if(b<0||b>15||Math.abs(a%4-b%4)>1)return false
  const ch=g.board[b]
  if(ch==='#'||ch==='X'&&h.breed!=='peg'||ch==='F'&&h.breed!=='ash')return false
  h.p=b
  if(ch==='X'||ch==='F'){
    set(g,b,'.')
    report.push(name+(ch==='X'?' breaks a door.':' eats the fire.'))
  }
  if(ch==='o'&&h.breed==='tin'){
    g.board=g.board.replaceAll('X','.').replaceAll('o','.')
    report.push('Tin rings once. All bars lift.')
  }
  if(ch==='^'){
    h.ear=h.ear>=4?4+(h.ear+1)%4:(h.ear+1)%4
    report.push(name+' turns a quarter right.')
  }
  if(ch==='!'&&!h.cargo){
    h.cargo=true;set(g,b,'.');report.push(name+' has a passenger.')
    return false
  }
  if(ch==='+'&&h.cargo){
    h.cargo=false;g.out++;report.push(name+' delivers to '+coords(b)+'.')
    return false
  }
  return true
}
// A forecast and a live call are made by the same function.
export function blow(prev,d,skip=-1){
  const g={...prev,dogs:prev.dogs.map(h=>({...h}))},report=[]
  g.turn++;g.left--
  if(skip>=0)g.leash--
  for(const [i,h] of g.dogs.entries()){
    if(i===skip)continue
    const bearing=heading(d,h.ear)
    if(stride(g,h,bearing,report)&&h.breed==='rush')stride(g,h,bearing,report)
  }
  if(courses[g.k].flood===g.turn){
    g.board=g.board.replaceAll('~','#')
    report.push('Water shuts the low boards. Anyone there can still leave.')
  }
  return {g,report}
}
export function position(g){
  return g.dogs.map(h=>breeds[h.breed][0]+' '+coords(h.p)+(h.cargo?' carrying':'')).join(' · ')
}
export function plan(g){
  const rows=g.board.split('').map((ch,p)=>coords(p)+' '+(ch==='.'?'·':ch)+g.dogs.map((h,i)=>p===h.p?(i?'²':'¹'):'').join(''))
  return Array.from({length:4},(_,i)=>rows.slice(4*i,4*i+4).join('    ')).join('\n')
}
