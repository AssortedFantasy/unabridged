import {day,week,clock,equipped,water,dirs,compass,names,short,baits,stains,depth,food,field,change,haunt,hungry,personality,set,distance,circle,sky,topography,jump,rank,setLog,label} from './log.mjs'
import {loss,resources,outbound} from './hull.mjs'
import {start} from './fight.mjs'

function closeEnough(c){
  const f=c.f,b=f.boat
  return distance(b.i,haunt(c))===0&&hungry(c)
}
function stain(c,i){
  const f=c.f,x=f.sounded[i]
  if(!x)return 'No mark.'
  return stains[x.meal]+' · slack depth '+x.n+' hundred.'
}
function current(c){
  const b=c.f.boat
  const sense=c.job==='ford'||rank(c,'lore','sight')>=6||c.f.drops>0
  return 'Movement on the way down · '+change(set(c))+'. '+(sense?'Next watches · '+[6,12,18].map(n=>change(set(c,c.hour+n))).join(', ')+'.':'')
}
const shifts=['black water','the pale wedge of dawn','the hard light','the rub of dusk']
function life(c){
  const f=c.f,b=f.boat,target=haunt(c),d=distance(b.i,target)
  if(f.shy===week(c.hour))return 'A wide patch of still water. Since the last disturbance something has gone out of it. Wait for the week to turn.'
  if(closeEnough(c)){
    if(c.done('angle:alive'))return 'You have put your palm against every kind of living back in the Orr. You feel the same single movement now very far down, and for a second you can hardly bear to put your hand in the water.'
    if(f.sets)return 'Along the left side of your face the muscles go tight. You put your hand down on the boards. The old beat. It has come up to feed.'
    return 'The loose end of a rope starts to move under the seat. Each time it strikes a rib you feel the same little shock under your lungs.'
  }
  if(!d)return 'Tiny transparent animals are hanging quite still with their feet down. When the deep one rises they come boiling up to the top.'
  if(d===1&&hungry(c))return 'One ring of ripples comes through from over the rim. On your tilted nail a bead of water moves the wrong way.'
  return sky[clock(c.hour)]
}
export function surface(c){
  const f=c.f,b=f.boat,i=b.i
  if(f.tab==='drop')return 'Off '+compass(i)+' · '+stain(c,i)+' '+current(c)+'\n\n'+baits[b.lure]+' · '+b.bait[b.lure]+' left. Pay out '+b.mark+' hundreds of fathoms. It will fish at '+(b.mark+set(c))+' hundreds. '+life(c)
  return 'Off '+compass(i)+'. '+topography[i]+'\n\n'+life(c)+'\n\n'+resources(c)+' '+(f.anchor?'Last fix · '+compass(f.anchor.i)+' in week '+(f.anchor.w%8+1)+'. ':'')+(f.stride&&f.anchor?'Your prediction · '+compass(predict(c,week(c.hour)))+'.':'')
}
function remember(c,i){
  const f=c.f,w=week(c.hour)
  if(f.anchor?.w!==w)f.tracks.unshift({w,i})
  f.anchor={w,i};f.tracks=f.tracks.slice(0,12)
}
function predict(c,w){
  const f=c.f
  return circle(f.anchor.i+f.stride*(w-f.anchor.w))
}
export function diary(c,add){
  const f=c.f
  add('marks','Read the knife marks',{hours:0,hint:'Your fixes and the eight springs.'},()=>{
    c.log('The rim has eight breaks, counted clockwise from north. Every seven days, first instant of day one, it moves the same number of steps in the same direction. It rises for food on days three and four. There’s no reaching it the other days.\n\n'+names.map((n,i)=>compass(i)+' · '+stain(c,i)).join('\n')+'\n\n'+(f.tracks.map(t=>'Year '+(Math.floor(t.w/8)+1)+' week '+(t.w%8+1)+' · '+dirs[t.i]).join(' / ')||'No fixes yet. Lash your cheek to the keel and listen.'))
  })
  add('drops','Read the oilcloth',{hours:0,hint:'Stains, sinking and the take.'},()=>{
    c.log('A box of lead on the bottom traps whatever washed out of the hot spring. The first solid line on it gives the feeding depth in hundreds of fathoms at slack. The stain gives the food.\n\nBrick dust · liver. Green silk · silver. Tar · light. The moving water takes a bait one mark deeper, one shallower or holds it level. Set your length to make up for it before you drop.\n\nA hard take on the right length will pull your face down to the sea. Don’t strike on the weight alone. Wait for the beat to get through to your teeth.')
  })
  add('notch','Read the old cuts',{hours:0,hint:'Last eight losses. What you’ve learnt on the line.'},()=>{
    c.log(field(c)+'\n\n'+(f.pages.join('\n')||'No marks yet.')+'\n\n'+(Object.entries(f.read).map(([k,line])=>k+' · '+line).join('\n')||'There is no movement on the long line that you know by feel yet.'))
  })
  if(f.anchor){
    for(const k of [1,3,-1,-3])add('guess'+(k<0?'l':'r')+Math.abs(k),'Assume '+Math.abs(k)+' '+(k<0?'counterclockwise':'clockwise'),{hours:0,group:'Dead reckoning',hint:'From the last fix, mark the next eight weeks. The fish does not check your work.'},()=>{
      f.stride=k
      c.log('Your reckoning from '+compass(f.anchor.i)+'.\n\n'+Array.from({length:8},(_,j)=>{
        const w=week(c.hour)+j
        return 'Year '+(Math.floor(w/8)+1)+', week '+(w%8+1)+' · '+compass(predict(c,w))
      }).join('\n'))
    })
    if(f.tracks.length>=2&&(c.past==='chart'||c.job==='folio'||c.done('atlas:finish')))add('solve','Lay the charts edge to edge',{hours:0,hint:'Which strides still fit the marks?'},()=>{
      const tryIt=k=>f.tracks.every(({i,w})=>i===circle(f.anchor.i+k*(w-f.anchor.w)))
      c.log('You slide the two edges past one another, feeling for the little kick as each cut falls into the next. Strides that still fit, clockwise positive · '+[1,3,-1,-3].filter(tryIt).map(label).join(', ')+'.')
    })
  }
}
function hear(c){
  const b=c.f.boat,i=b.i,j=haunt(c),d=distance(i,j),sign=circle(j-i)
  const clear=rank(c,'wild','sight')>=5||c.job==='glass'||c.done('angle:source')||c.f.sets
  if(d===0){
    remember(c,i)
    c.log('You have to stop after a breath or two. The pulse comes straight up through the bottom of your teeth. It’s here. '+compass(i)+'. '+(hungry(c)?'A second small ripple after the beat. It’s feeding.':'Still too deep.'))
    return
  }
  const direction=d===4?'opposite':sign<4?'clockwise':'counterclockwise'
  if(clear||d===4||d===1||b.fix===week(c.hour)+1){
    remember(c,j)
    c.log('You keep your head there till you are sure which side of the bone the first little tremor comes up. '+d+' steps '+direction+' · '+compass(j)+'. You notch it into the thwart.')
  }else{
    b.fix=week(c.hour)+1
    c.log('The pulse takes too long coming round to get the length of it. Two or three steps '+direction+' from '+dirs[i]+'. Listen once more this week for a fix or get one step nearer.')
  }
}
function plumb(c){
  const f=c.f,b=f.boat,i=b.i,x=food(c,i),n=depth(c,i)
  f.sounded[i]={meal:x,n}
  c.log([
    'Red stuff in the corrugations. You touch it with your tongue. Blood and the sandy taste of the bottom. They tear at strips of liver down there.',
    'A bright green twist in the hollow. It unrolls against the light to the length and very shape of a small fish. A bright blade of silver should do it.',
    'It comes up black, no thicker than the film on a cook pot. As you shut the lid a light goes from one end of it to the other. The things down there signal in the dark.'
  ][x]+'\n\nYou can still feel the check that came on the weight at '+n+' hundred fathoms. The line that carries food. You draw a mark for it at '+names[i]+'.')
}
export function survey(c,add){
  const f=c.f,b=f.boat,w=water(c)
  add('hear','Put an ear to the keel',{hours:6,hint:'Fix the deep pulse on the rim. Marks the week at the start of the watch.'},()=>hear(c))
  add('sound','Sound this spring',{hours:equipped(c,'lead')?0:6,hint:stain(c,b.i)+' Test for depth and food. Marks stay good for life.'},()=>plumb(c))
  add('cast','Lay out the warp',{hours:0,hint:'Fish from this spring. One watch to drop. Feeds only on days 3 and 4.'},()=>jump(c,'drop','You set out the turns flat, without a single crossing, the way you would if you had to pass your hand through each. '+current(c)))
  add('hold','Stay on this mark',{hours:6,hint:'Pass a watch. '+current(c)},()=>c.log('You row a few strokes against the little drift and turn the boat still into '+shifts[(clock(c.hour)+1)%4]+'.'))
  const h=24*((2-day(c.hour)%7+7)%7)-c.hour%24
  const wait=h<=0||f.shy===week(c.hour)?(h>0?h:168+h):h
  const due=f.shy===week(c.hour)&&day(c.hour)%7<2?wait+168:wait
  add('rise','Wait for the next day three',{scheduled:true,hours:due,hint:'Pass '+spanText(due)+'. Stay at this spring. The fish changes springs on day one.',disabled:c.hour+due>=b.water?'Not enough fresh water.':''},()=>{
    c.log('You strike the sail and put it over the rope. You eat with the tin on your knee. You sleep until the same sound that woke you yesterday morning wakes you again.')
  })
  for(const k of [-2,-1,1,2]){
    const i=circle(b.i+k),rush=Math.abs(k)===2
    const n=(rush?1:0)+(w.storm?1:0)
    add('go'+(k<0?'l':'r')+Math.abs(k),(k<0?'↶ ':'↷ ')+compass(i),{hours:12,group:'Along the rim',hint:'Move '+Math.abs(k)+(k<0?' counterclockwise.':' clockwise.')+(n?' Lose '+n+' hull.':'')+(n>=b.hull?' This will wreck the boat.':'')},()=>{
      b.i=i;b.hull-=n
      c.log((rush?'You bend the sail under the first reef and hold it till the plank groans. ':'The oars hardly need to be lifted clear of the water. ')+topography[i])
    })
  }
  if(b.bait.some(n=>n===0))add('gather','Replenish the baits',{hours:12,hint:'Two of each.'},()=>{
    b.bait=[2,2,2];c.log('You trail a shirt in the water. Little clear things gather in the folds. In a warm palm they give up a fishy smell, blood, a little cold light.')
  })
  outbound(c,add)
}
const spanText=n=>Math.floor(n/24)+'d '+n%24+'h'
export function drop(c,add){
  const f=c.f,b=f.boat
  for(const [j,k] of short.entries())if(b.lure!==j)add('bait'+j,'Bait with '+k+' · '+b.bait[j],{hours:0,group:'Trace',disabled:b.bait[j]?'':'Gather baits first.'},()=>{
    b.lure=j;c.log('You thread '+baits[j]+' on the crook and bind it tight at the heel.')
  })
  for(let n=1;n<=5;n++)if(n!==b.mark)add('pay'+n,'Set '+n+' hundred',{hours:0,group:'Line out',hint:'With drift, fishes at '+(n+set(c))+' hundred fathoms.'},()=>{
    b.mark=n;c.log('The '+['','first','second','third','fourth','fifth'][n]+' twist of red thread lies between your knees.')
  })
  add('drop','Send it down',{hours:6,hint:'Use one '+short[b.lure]+'. Test the fish at the current date and depth.',disabled:b.bait[b.lure]?'':'No bait of this kind.'},()=>{
    f.tab='';f.drops++;b.bait[b.lure]--
    const at=b.mark+set(c),i=b.i
    if(!closeEnough(c)){
      const near=haunt(c)===i
      c.log(near?'A silence down the line. Then one slow pass underneath, like an oar in deep water, much too far down. You have come at the wrong time.':'The trace comes in a little quicker with each pull. You hear the hook scratch on the side a long time before you feel its weight. Nothing at this spring.')
      if(near)remember(c,i)
      return
    }
    remember(c,i)
    if(at!==depth(c,i)){
      const low=at>depth(c,i)
      c.log(low?'A single loud knock a long way up the warp. The thing was swimming above your bait. Shorten it, allowing for the new set of the current.':'You bring up a little round patch of warm water. Something huge went under it. Let it go deeper on the next watch.')
      return
    }
    if(food(c,i)!==b.lure){
      f.shy=week(c.hour)
      setLog(c,'Refused '+short[b.lure]+' at '+names[i]+'.')
      c.log('A thin trembling starts in the fingers of your right hand, passes across the sternum and comes out on the other side. Then it stops. It has tasted what you offered. The deep pulse falls steadily away. It won’t rise again this week.')
      return
    }
    f.takes++
    f.take={at:0,n:1+personality(c).bite+(f.clefts%2)}
    c.log('The coil under your foot slides. You lift your foot. For a while, for a minute, you feel the line standing up on its own. Then it touches the side of the boat with the sound of somebody tapping a glass.\n\nA weight comes on so gradually that by the time you know it you’re down on one knee.')
  })
}
export function takeScene(c){
  const f=c.f,t=f.take,k=t.n-t.at
  const exact=k===0
  const tell=exact?'You feel a second, much finer vibration in your back teeth. The warp has stopped going out.':k===1?'A tiny double touch, hard against the bone in your thumb. There’s a little more line going through.':'That same hard weight growing. A steady half inch of clean line slips through every time you breathe.'
  return 'The take · '+(t.at+1)+'. '+tell+(exact&&(c.job==='hand'||f.pricks||c.done('angle:sail'))?' You know this pause. The point is flat against the jaw.':'')+'\n\nDo not let another hour pass. If you pull on the wrong beat you’ll drive it down.'
}
export function take(c,add){
  const f=c.f,t=f.take
  add('slip','Let it take another inch',{hours:0,hint:'Wait a single breath.'},()=>{
    if(t.at>=t.n){
      loss(c,'The loop goes limp. An awful interval in which you can feel the line sliding back up through empty water. The beat against the teeth was the last chance.')
      f.pricks++
      return
    }
    t.at++;c.log(t.at===t.n?'One small shock goes through the floor. Your jaw closes on a note too high to hear.':'The coil narrows. A loose strand running through your fingers takes a little strip of skin with it.')
  })
  add('set','Drive the hook home',{hours:0,hint:'Pull across the shoulder in one stroke.'},()=>{
    if(t.at!==t.n){
      f.pricks++;loss(c,'A hard dry knock. A runaway rush of line as the bait tears off. You were early. Next time wait for the second vibration in the teeth.',1)
      return
    }
    start(c)
  })
  add('clear','Throw the end clear',{hours:0,hint:'Lose it for this week.'},()=>loss(c,'For an instant the great weight is supported by nothing but the film on top of the sea. Then the end goes through.'))
}


