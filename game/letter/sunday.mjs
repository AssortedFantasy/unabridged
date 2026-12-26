// The Sunday coach uses the actual graded road graph and current
// dispatch forecast without changing the carrier clock or archived years.
import {people,ports,towns,road,lines,forecast,lanes,mapNote} from './lines.mjs'
import {titles,requests,replies,houseCalls,morning,pockets} from './sundayhouses.mjs'
import {guests,travelNote} from './sundayfriends.mjs'
export const sundayState=()=>({
  sunday:null,sundayPics:[0,0,0,0,0,0],sentSunday:[],sundayRoad:-1,sundaySeen:[],
  sundayWith:[],sundaySign:'',sundayLinks:[],sundayGuests:[],sundaySeats:[]
})
export const sundayThings={
  letterCarriage:{name:'Private paper coach',tags:'paper travel mount',slot:'mount',traits:{speed:3,haul:2,mail:2},value:40,desc:'A holiday for fifteen pairs of islanders. Fold it over once to keep the rain off.'},
  letterSun:{name:'Long Sunday ticket',tags:'paper pass travel',slot:'charm',traits:{speed:1,sail:1},value:20,desc:'Three island replies. Change a copy’s directions in the middle of a room at the Hotel Kiss.'},
  letterFold:{name:'Folding promenade',tags:'art paper map',slot:'back',traits:{heart:2,speed:2},value:32,desc:'A whole island road. Open it and you can hear the creak of the excursion coach.'}
}
const views=[
  'A horse has been folded from the back of a rent demand. Orla doubles the flap under its chin and the beast breaks into a trot.',
  'A cast-iron bathing hut on a long chain. In a high sea the ladies stay warm but the little spout at the top whistles furiously.',
  'The boats are all standing on end to save space. A very young shipwright is up a ladder putting the name on upside down.',
  'The strait is so narrow here that the fisherman on one side can turn the page for the reader on the other.',
  'The little houses have red shutters at the back so the night boats can tell them from Don’s lamp.',
  'Two boys are having a competition at spitting into a bottle from a moving barge. Orla takes a turn. The boys get out their purses.',
  'In the square, an open-air library. A woman is reading a book through the legs of a man reading the same book.',
  'Behind the lock, a long white handle sticks up in a patch of mint. The back door of the pub floats level with the tide.',
  'The windmill sails go by the upstairs windows like a series of great slow blinks. In the yard a square loaf is cooling on a chair.',
  'A wide road of oyster shells. People are picking their way along it in shoes made of bundles of old love letters.',
  'A pretty inn, with ivy painted on in the spots that don’t get enough rain. They have a company in every spring for the plays.',
  'Orla points to a streak of red on the clouds. The mountain postman is coming down on a sledge with a tail of undelivered bills.',
  'An inch of soft ground underfoot, then a mile of brown water. The peat cutters have painted little flowers on the handles of their spades.'
]
const sea=c=>c.state.flags.seaside
const ribbon=c=>sea(c)?.ribbon||''
const booked=f=>f.sundayPics.filter(Boolean).length
const side=j=>Math.floor((j-1)/4)
const dir={U:'Up',D:'Down',R:'Right',L:'Left',H:'Hold'}
function leap(j,k){
  if(k==='U'&&j>4)return j-4
  if(k==='D'&&j<9)return j+4
  if(k==='L')return j%4===1?0:j-1
  if(k==='R'&&j%4)return j+1
  return j
}
function cross(c,j,dt,caption){
  const f=c.f,v=f.sunday
  v.at=j;v.bell+=dt
  if(j&&!f.sundaySeen.includes(j))f.sundaySeen.push(j)
  c.log(caption+' '+ports[j]+' · bell '+v.bell+'. '+views[j])
  if(v.wet&&j&&!f.sundayWith.includes(j)){
    f.sundayWith.push(j)
    if(f.sundayWith.length===3){
      c.mark('sundayTrip','Showed the honeymooners three island stops')
      c.log('“That’s three places we’ve been that neither of the originals ever went,” says Nip. Lolo gives you an experimental wink. On Sugar Sand they can now take a gesture in your place.')
    }
  }
  if(f.sundaySeen.length===12&&!c.done('letter:everySunday')){
    c.mark('everySunday','Rode to every island stop on the excursion coach')
    c.give('letterFold')
    c.log('All twelve scenes line up in the window of the coach. Orla takes the picture out of its frame, folds it up and hangs the strap over your shoulder.')
  }
}
const jobs=f=>requests.map((t,i)=>f.sundayPics[i]?'':people[i]+' · '+t).filter(Boolean).join('\n')
export function sunScene(c) {
  const f=c.f,v=f.sunday
  if(c.at==='letterSunday'&&v){
    const pocket=pockets(v)
    return ports[v.at]+' · bell '+v.bell+'/'+v.max+' · quarter '+v.bell%4+' · '+forecast(f)+'. '+(pocket?'\n\n'+pocket+'.':'')+
      (v.trace?'\n\nSalt steps · '+[...v.trace].map(k=>dir[k]).join(' · ')+'. Up towards Salt road, Down towards Ridge. Left towards Desk. Right away.':'')+
      '\n\n'+mapNote+'\n\nPictures '+booked(f)+'/6. '+(v.scene?jobs(f):'Go home from any stop. Completed pictures stay.')+
      (f.sundayLinks.length?'\n\nDinner stops · '+f.sundayLinks.map(i=>ports[i]).join(', ')+'. One bell between them.':
        v.driver?' Dinner stops · '+v.seat.map(i=>ports[i]).join(', ')+' · one per road.':'')+
      (f.sentSunday.length>1&&f.sundayGuests.length<15?'\n\n'+travelNote(f):'')
  }
  if(f.page==='sunday')return 'Take the excursion coach into a picture of the Banks. '+forecast(f)+'. Use the roads and runners arranged for the next dispatch. You have 24 bells, with 3 more carrying a honeymoon album. Wait one bell to change the quarter.\n\n'+
    (jobs(f)||'All six pictures taken.')+'\n\n'+f.sundaySeen.length+'/12 stops visited · '+booked(f)+'/6 pictures · '+f.sentSunday.length+' posted. '+(ribbon(c)?'Your Sugar Sand ribbon can cross roads for a bell a step.':'')+(sea(c)?.trip&&f.sundayWith.length<3?' Show Lolo and Nip three stops · '+f.sundayWith.length+'/3.':'')+
    (f.sundaySign?' Your inscription · '+f.sundaySign:'')
  if(f.page==='pictures')return 'Post your pictures with the regular mail. Each takes one space. After a reply you can use its road for the Sunday cart.\n\n'+
    titles.map((t,i)=>t+' · '+(f.sentSunday.includes(i)?'delivered to '+people[i]:f.bags.some(b=>b.key==='sun'+i)?'in the tray':f.sundayPics[i]?'ready for '+people[i]:'still to take')).join('\n')+
    '\n\nSunday cart · '+(f.sundayRoad<0?'off':lanes[f.sundayRoad])+'. One extra space on each main link of one road, until switched off.'
}
export function sendPicture(c,b){
  const f=c.f,i=b.photo
  f.sentSunday.push(i)
  c.log('A Sunday card from '+people[i]+' · '+replies[i][f.sundayPics[i]-1])
  if(f.sentSunday.length===1){
    c.mark('replySummer','Received an answer to a Sunday picture')
    c.log('Orla pins the reply to the mantelpiece. “I like a letter that expects me to have a good time.” Put a cart on this road at the Sunday album. On Sugar Sand you have news enough to make plans for winter.')
  }
  if(f.sentSunday.length===3){
    c.mark('sundayAlbum','Filled the Sunday album with three replies')
    c.give('letterSun')
    c.log('They’ve made you a long Sunday ticket. Down in the Hotel Kiss you can use it to reverse the rest of a salt ribbon mid-room.')
  }
  if(f.sentSunday.length===6){
    c.mark('sundays','Posted all six island pictures')
    c.log('There’s a seventh picture in the packet. A woman, turning her head away. On the back, in the hand of a schoolgirl, ONE FOR THE DRIVER. Orla slips it into her pocket. Ask about it on the Sunday coach.')
  }
}
function album(c,add){
  const f=c.f
  titles.forEach((title,i)=>{
    if(f.sentSunday.includes(i))add('readSun'+i,'From '+people[i]+' · '+title,{hours:0,group:'Replies'},()=>c.log(replies[i][f.sundayPics[i]-1]))
    else if(f.sundayPics[i]&&!f.bags.some(b=>b.key==='sun'+i))add('mailSun'+i,'Post '+title,{hours:0,group:'Sunday cards',hint:'One space to '+ports[towns[i]]+'. Dispatch at the sorting tray.'},()=>{
      f.bags.push({kind:'sunday',key:'sun'+i,title:'Picture · '+title,text:'For '+people[i]+'. A day out of the calendar.',a:0,b:towns[i],w:1,photo:i})
      c.log('Orla puts the card at the back of the pile. “Dispatch it with the others.”')
    })
  })
  for(const k of [-1,0,1,2])if(k!==f.sundayRoad&&(k<0||f.sentSunday.some(i=>Math.floor(i/2)===k)))
    add(k<0?'cartOff':'cartSun'+k,k<0?'Take the Sunday cart off duty':'Run the cart on '+lanes[k],{hours:0,group:'Sunday cart'},()=>{
      f.sundayRoad=k
      c.log(k<0?'The paper horse goes back into its envelope.':'The paper horse sets off. Four links on '+lanes[k]+' gain a space until you move the cart.')
    })
}
export function sunTabs(c,add,show){
  const f=c.f
  if(f.page==='desk'&&c.done('seaside:poster')&&sea(c))add('beach','Ride the poster to Sugar Sand',{group:'Travel',hours:1},()=>{
    c.move('seasideSand')
    c.log('Orla folds down the corner of the card. For a few steps you have dry sand underfoot and most of a blue sky on your shoulders.')
  })
  if(f.page==='desk'||f.page==='pictures')add('sunday','Ride the Sunday post',{hours:0,group:'Excursion',hint:'Visit twelve island stops in person between the years. Free.'},()=>show('sunday','Orla lifts a very long card from the back of the clock. There are thirteen little views on it, joined by strips of linen.'))
  if(f.page==='sunday')add('coach','Take the Sunday coach',{group:'Excursion',hours:1,hint:'Visit the islands yourself. No advance of island years or tide. Return anytime.'},()=>{
    f.sunday={...morning(),at:0,bell:0,max:c.state.bag.seasideAlbum?27:24,scene:false,trace:ribbon(c),wet:!!sea(c)?.trip,driver:false,seat:[]}
    f.sunday.base=f.sunday.max
    f.sundaySeats=[]
    c.move('letterSunday')
    c.log('“One day we don’t travel for anybody but ourselves.” Orla turns a panoramic postcard over in her hands. The little carriage painted on the front draws up at the bottom of the office steps. '+views[0])
    if(ribbon(c))c.log('Your kelp ribbon uncurls on the driver’s knee. After leaving the Desk you can use each step for one bell, even across a missing road.')
  })
  if(f.page==='pictures')album(c,add)
  if(f.page==='sunday'||f.page==='desk'&&booked(f))add('pictures','Sunday album',{hours:0,group:'Excursion',hint:'Put your pictures into the post. Run the Sunday cart.'},()=>show('pictures','In each picture the sky is a different shade of Sunday blue.'))
}
export function sundayRide(c,add) {
  const f=c.f,v=f.sunday
  add('sunEnd','Ride back to the post office',{hours:0,group:'Excursion',hint:'Finish this outing. Keep completed pictures. Unfinished errands reset.'},()=>{
    f.sunday=null;f.sundaySeats=[];f.page='sunday';c.move('letterHall')
    c.log('The horse puts a foot on the very edge of the card. You land in your chair to the sound of the latch clicking shut.')
  })
  if(!v)return
  houseCalls(c,add)
  driver(c,add)
  guests(c,add,cross)
  lines.forEach(([a,b],i)=>{
    if(!f.grade[i]||f.ban.includes(i)||(a!==v.at&&b!==v.at))return
    const j=v.at===a?b:a,dt=road(f,i).dt
    add('toSun'+j,'Ride to '+ports[j],{group:'Coach',hours:0,hint:dt+' bells · arrive '+(v.bell+dt)+' · quarter '+(v.bell+dt)%4+(f.sundaySeen.includes(j)||!j?'':' · new stop'),disabled:v.bell+dt>v.max?'Out of time.':''},()=>cross(c,j,dt,'The wheels turn.'))
  })
  if(v.at&&v.trace&&v.bell<v.max){
    const k=v.trace[0],to=leap(v.at,k)
    add('sunSalt','Salt step '+dir[k]+' · '+(to===v.at?'wait here':ports[to]),{hours:0,group:'Surf ribbon',hint:'One bell. Consume the first gesture of this outing.'},()=>{
      v.trace=v.trace.slice(1)
      cross(c,to,1,'A second coach made of salt passes through a fold in the paper.')
    })
    add('sunSkip','Skip '+dir[k],{hours:0,group:'Surf ribbon',hint:'Lose this gesture. No bells.'},()=>{v.trace=v.trace.slice(1);c.log('A little wave washes one step off the card.')})
  }
  if(v.bell<v.max)add('sunWait','Wait one bell',{hours:0,group:'Excursion',hint:'Next quarter '+(v.bell+1)%4+'.'},()=>{v.bell++;c.log('Orla shares out the mint drops. Bell '+v.bell+'.')})
  if(booked(f)<6)add('sunList',v.scene?'Fold the outing list':'Open the outing list',{hours:0,group:'Excursion'},()=>{
    v.scene=!v.scene;c.log('The card folds like a concertina.')
  })
}
function driver(c,add){
  const f=c.f,v=f.sunday
  if(f.sentSunday.length!==6)return
  if(f.sundayLinks.length){
    if(f.sundayLinks.includes(v.at)&&v.bell<v.max)for(const j of f.sundayLinks)if(j!==v.at)
      add('fold'+j,'Fold across to '+ports[j],{hours:0,hint:'One bell, on Orla’s table.'},()=>cross(c,j,1,'Orla lifts a corner of the tablecloth.'))
    return
  }
  if(!v.driver)add('seventh','Ask for the seventh picture',{hours:0,group:'Orla',hint:'A last stop for the driver.'},()=>{
    v.driver=true
    c.log('“Me on my first Sunday off,” says Orla. “I’d a ticket to go anywhere and I rode round the circuit twice trying to decide where to have my dinner. Then went home and had a bit of bread.”\n\nShe turns the picture over. On the back are three empty seats. “If you could choose three stops for me, one on each road, I could sit up here and do absolutely nothing for once.”')
  })
  if(v.driver&&v.at&&!v.seat.some(k=>side(k)===side(v.at)))add('sunSeat','Set the table at '+ports[v.at],{hours:0,group:'Orla',hint:'Seat '+(v.seat.length+1)+'/3 · one stop per road. Keep all three on this outing.'},()=>{
    v.seat.push(v.at)
    c.log(['You set out the linen and the little silver salt.','The second course is a pie with a tiny railway of blackbirds’ feet along the crust.','Orla pulls the three sections of the card together. The table runs the length of the Banks.'][v.seat.length-1])
  })
  if(v.seat.length===3)add('sunDinner','Have dinner with Orla',{group:'Orla',hours:0,input:{label:'A line for the seventh picture',initial:'One for the driver',limit:50}},text=>{
    f.sundaySign=text||'One for the driver';f.sundayLinks=v.seat.slice()
    c.log('In the foreground, a woman eating with her fingers and looking straight at the camera. Behind her, all the way from '+ports[v.seat[0]]+' to '+ports[v.seat[2]]+', a scatter of little white flowers. The artist has caught her with the corner of her mouth just about to turn up.\n\n“'+f.sundaySign+'.”')
    c.log('“Keep it there,” she says. “So that when I start thinking I was foolish at thirteen, you can show me how I turned out.” The three stops now share a fold. On future outings, cross between them in one bell.')
    c.xp('heart',3)
    c.mark('driver','Kept a holiday for Orla')
  })
}

