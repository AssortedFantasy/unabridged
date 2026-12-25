import {weather} from '../weather/climate.mjs'
import {full,nick,build,clubs,clubRoster,describe,guests} from './people.mjs'
import {back,pages,page,link} from './club.mjs'
import {skies,laws,box,merge,clamp} from './field.mjs'
import {winner} from './tactics.mjs'

export const grounds='arenaGround'
// A tour meets the real host, local weather, an exhibition rule, and one
// performance challenge. An earlier deed provides a second way into a town.
const visits={
  tea:['plain','passes',3,'nomad:garden','The travelling pasture feeds the people carrying the rail.',
    'The last note of the school song travels back across the grass. The piccolo has given up the hat. There are two children in it now.'],
  salt:['gale','long',1,'sail:accord','The calf passage lets the crews bring their families to the game.',
    'A line of blue barrels marks the path to the new school. On Sundays they float it out to the boats that can’t leave their lines.'],
  law:['plain','stops',2,'cards:public','The restored register lets the ushers issue tickets in the living names.',
    'Class meets between morning and afternoon hearings. The first thing the pupils learn is how to appeal a whistle.'],
  ice:['sparks','catches',4,'wheel:lamp','The spring light reaches the practice ground.',
    'The ice chapel lends two benches and a tiny brazier. Pupils are encouraged to draw the passes on the frost before they try them.'],
  post:['long','assists',1,'press:issue','A full column in the Little Gull makes a cheap ticket worth printing.',
    'The newspaper pays a penny per correct scoreline. The children all want to play in goal, where they can see right up the pitch.'],
  eels:['gale','boards',2,'angle:source','With a reliable head of water the ground can stay open later.',
    'Visitors pay to have the team spell out their names with the lamps. The takings buy letters for the school sign.'],
  bones:['sparks','runs',2,'nomad:peace','The three hosts have pooled their money for the long trip south.',
    'There is room for three practice grounds between the ribs. Each school day the children try to find a fourth.'],
  glass:['plain','passes',4,'arena:recognition','Two sets of ticket holders have been recognised at the glass.',
    'Some of the little pupils take their first steps outside the glass. They keep looking back to see who’s following them.'],
  brass:['gale','stops',2,'arena:witness','The longer lunch is enough to play a full training game.',
    'The bell at the end of class has exactly one mouth. It was cast from the old works clock.'],
  crown:['sparks','goals',2,'feast:first','All eight kitchen guilds recognise the Apron’s supper ticket.',
    'The school sits on the roof beside the cooling pies. The graduates all know how to peel an apple in one piece.'],
  night:['long','long',1,'cards:registry','A royal timetable puts the return crossing after the match.',
    'The senior team already know the names of their new schoolmates. Their little sisters have spent years waiting for them to turn up.']
}
const goals={goals:'goals',passes:'completed passes',catches:'catches',stops:'stops',long:'long goals',assists:'assists',boards:'rebounds',runs:'successful runs'}
const terms={
  family:['Family day','Three more supporters. No extra money.'],
  ticket:['Paid gate','Two extra coin. Lose one supporter from the gain.'],
  press:['Programme sale','Local ferry readers pay for a chant and distribute your team sheets. Extra coin per ten readers, up to four.'],
  school:['Junior places','Give the host a two-point start. Ties go to penalties. Gain six extra supporters and two drills.']
}
const plans={
  plain:['Box','Normal reach and accuracy.'],
  high:['Close press','Checks and marks cut 7 more, at a cost of one extra breath.'],
  run:['Loose forwards','Runs gain 9 accuracy. Blocks cut 7 less.'],
  pairs:['Passing pairs','Passes gain 7 accuracy. Long shots lose 10.'],
  park:['Hold the post','Blocks cut 10 more. Successful runs cost an extra breath.']
}
const keys=Object.keys(visits)
const site=(f,id)=>f.stands[id]||{n:0,w:0,crowd:0,school:false,challenge:false,best:0}
const audience=(c,id)=>c.state.flags.cards?.groups?.[clubs[id].at]?.readers||0
const forecast=(c,id)=>{
  const t=weather(c,clubs[id].at)
  return {sky:t.snow?'hail':t.wet?'rain':t.heat?'sun':t.fog?'dust':t.wind>=3?'high':'clear',t}
}
function challenge(k){
  const [,field,n]=visits[k]
  return n+' '+goals[field]
}
function currentCoach(f){
  return f.deputy&&f.roster.includes(f.deputy)&&![...f.line,...f.bench].includes(f.deputy)?f.deputy:''
}
function keeper(c,k){
  const f=c.f,id=currentCoach(f)
  const [,, ,deed]=visits[k]
  const readers=audience(c,k)
  const heat=Number(c.done(deed))
  const spirit=c.rank('heart')+c.trait('speech')
  const scout=c.rank('lore')+c.trait('sight')
  return {id,readers,heat,spirit,scout}
}
// Store the complete kit snapshot on the match. Subsequent gear changes
// are allowed by the wider game and must not change a declared wager.
export function gear(c){
  const f=c.f
  return [
    Math.min(4,f.fit[0]+Math.min(2,c.trait('speed'))),
    Math.min(4,f.fit[1]+Math.min(2,c.trait('might'))),
    Math.min(4,f.fit[2]+Math.min(2,c.trait('focus'))),
    Math.min(4,f.fit[3]+Math.min(2,Math.floor(c.trait('vigor')/2)))]
}
export function fitRoad(c,g){
  const f=c.f,k=g.ids[1],{id,readers,heat,spirit,scout}=keeper(c,k)
  const crew=g.teams[0],x=g.captain?crew.find(v=>v.id==='me'):crew[0]
  const [stride,grip,aim,lungs]=gear(c)
  const deal=f.gateChoice==='press'&&!readers?'family':f.gateChoice
  const plan=f.groundPlan
  g.road={k,deal,plan,readers,heat,id,spirit,scout,where:clubs[k].at,star:x.id,
    start:site(f,k).crowd}
  x.stride=stride;x.grip=grip;x.aim=aim;x.max=6+lungs
  if(x.breath===6)x.breath=x.max
  const shield=c.trait('rain')>0&&g.sky==='rain'||c.trait('warmth')>0&&g.sky==='hail'||c.trait('sight')>1&&g.sky==='dust'
  if(shield||c.trait('fire')>0&&g.sky==='sun')x.protected=true
  if(deal==='school'){g.score[1]=2;g.playoff=true}
  if(deal==='press')g.surge[0]++
  if(id==='ada'||scout>=5)g.read++
  if(spirit>=5)g.surge[0]++
  if(heat||site(f,k).school)g.crowd[0]+=3
  g.crowd[1]=Math.max(0,g.crowd[1]-Number(id==='hip')*6-Math.min(5,Math.floor(site(f,k).crowd/4)))
  if(id==='swift')g.subs[0]++
  for(const z of crew){
    z.staff=id;z.plan=plan
    if(id==='rue'&&['rain','hail'].includes(g.sky))z.protected=true
    if(id==='zet')z.breath=z.max||6
  }
}
export function tourResult(c,g){
  const f=c.f,r=g.road,{k,deal,readers,heat,id,spirit}=r
  const s=f.stands[k]??=site(f,k)
  s.n++
  f.screen=r.home?'final':'gate';f.aboard=k
  c.move(r.home?'arenaYard':grounds)
  if(g.forfeit){c.log('The stand empties before the vote on school places.');return}
  const won=winner(g)===0
  const b=box()
  for(const x of g.teams[0])merge(b,x.box)
  const [,metric,n]=visits[k],met=b[metric]>=n
  const clean=Number(!b.fouls&&!b.lost)
  const fans=Math.max(1,2+clean+2*heat+Number(won)*3+Number(met)*3+Math.min(2,Math.floor(spirit/3))+
    ({family:3,ticket:-1,press:Math.min(5,Math.ceil(readers/5)),school:6})[deal])
  const bonus=deal==='press'?Math.min(4,Math.floor(readers/10)):deal==='ticket'?2:0
  if(bonus)c.give('coin',bonus)
  if(deal==='school')f.drills+=2
  if(!s.w&&won)f.routeWins++
  s.w+=Number(won);s.crowd+=fans;s.best=Math.max(s.best,b[metric]);f.crowdTotal+=fans
  if(met&&!s.challenge){
    s.challenge=true;f.marks+=3
    c.log('The match steward signs off on the challenge. The local players send three marks for the away fund.')
  }
  c.log(clubs[k].name+' · '+b[metric]+'/'+n+' '+goals[metric]+'. '+fans+' supporters join. '+(bonus?'Extra gate '+bonus+' coin. ':'')+(id?full(id)+' signs the match report.':''))
  if(f.routeWins>=5&&c.mark('tour','Won in five different districts'))c.give('arenaPassport')
  if(f.routeWins===keys.length)c.mark('away','Won at all eleven away grounds')
}
function tourText(c,id){
  const f=c.f,{sky,t}=forecast(c,id),{readers,heat,spirit,scout}=keeper(c,id)
  const [law,,,,benefit]=visits[id],s=site(f,id)
  return clubs[id].name+' · '+c.place(clubs[id].at).name+' · '+t.kind+' '+t.temp+'° · '+skies[sky][1]+
    '\n'+laws[law][0]+' · '+laws[law][1]+'\n\n'+s.crowd+' supporters · '+s.w+'/'+s.n+' wins · '+challenge(id)+' (best '+s.best+')'+
    (s.school?' · school open':'')+(heat?'\n'+benefit:'')+'\n\n'+terms[f.gateChoice][0]+' · '+plans[f.groundPlan][0]+
    ' · '+readers+' ferry readers · '+(currentCoach(f)?full(currentCoach(f))+' on staff':'no deputy')+
    (spirit>=5?' · extra chant':'')+(scout>=5?' · extra read':'')+
    '\n'+(f.role==='player'?'Your':full(f.line[0])+'’s')+' stride / grip / aim / lungs · '+gear(c).join('/')
}
const joined=(f,id)=>f.roster.includes(id)
function wage(c,id){
  const f=c.f,r=f.rivals[id],s=site(f,id)
  return Math.max(1,8-Number(!!r?.bond)-2*Number(!!r?.crown)-2*Number(s.school)-Math.min(2,Math.floor(c.rank('heart')/3)))
}
function obstacle(c,id){
  const f=c.f,r=f.rivals[id],s=site(f,id)
  if(f.transfers[id])return 'Signed '+full(f.transfers[id])+'. One transfer per rival.'
  if(f.season&&!f.season.place||f.cup)return 'Finish the current season and cup before signing a rival.'
  if(!r?.crown&&!s.school&&!(r?.bond&&r.w))return 'Win their scarf, open a school or befriend the stand and win once.'
  if(f.marks<wage(c,id))return 'Need '+wage(c,id)+' marks.'
  return ''
}
function door(c,add,id){
  const f=c.f,d=clubs[id]
  add('stand'+id,'Visit '+d.name,{group:'On tour',hours:0,hint:'Travelling fixtures · '+site(f,id).crowd+' local supporters.'},()=>{
    f.previous=f.screen;f.aboard=id;f.screen='gate';c.move(grounds)
    c.log(d.ground)
  })
}
export function tourDoor(c,add){
  if(!c.f.roadside)return
  for(const id of keys)if(c.at===clubs[id].at)door(c,add,id)
}
export function roadScene(c){
  const f=c.f,id=f.aboard
  switch(f.screen){
    case 'tour':return 'On tour · '+f.routeWins+'/11 grounds won · '+f.crowdTotal+' supporters · '+f.schools+' schools\n\nOpen fixtures '+(f.roadside?'on':'off')+'. Travel to the host district. Your outside equipment, conditioning and deputy apply there. Ordinary league matches remain under league rules.\n\n'+
      'Current tour grades · stride / grip / aim / lungs '+gear(c).join('/')+'\n'+(currentCoach(f)?'Deputy · '+full(currentCoach(f)):f.deputy?'Deputy in the squad. Remove from the four and bench to serve.':'No deputy assigned.')
    case 'venues':return 'Find the ground, beat its side and meet its challenge. Each school needs 20 supporters, a win and a completed challenge, across any number of visits.\n\n'+
      keys.map(k=>clubs[k].name+' · '+c.place(clubs[k].at).name+' · '+site(f,k).crowd+' fans'+(site(f,k).school?' ★':'')).join('\n')
    case 'guests':return 'Offer a place to someone you know. A guest can play in regular fixtures or serve on tour staff from the reserves. The appearance fee is 3 marks, reduced to 2 with heart 3.'
    case 'staffer':return 'One deputy at a time. A guest named in your four or on the bench cannot also serve as deputy.\n\n'+(currentCoach(f)?full(f.deputy)+' · '+guests[f.deputy].part:'No active deputy.')
    case 'transfers':return 'One permanent recruit from each rival between seasons and cups. Their school fields an apprentice in their place. Scarf holders, club friends and school founders get lower rates.'
    case 'scouted':return clubs[f.transfer].name+' · '+wage(c,f.transfer)+' marks. '+(obstacle(c,f.transfer)||'Choose a permanent transfer. Their apprentice '+full('young'+f.transfer)+' will take the empty slot.')
    case 'gate':return tourText(c,id)
    case 'admit':return 'Choose a gate policy for this and future visits. Standard fixture rewards still apply. Programme sales require a Nine Crossings circle with readers in this town.'
    case 'formation':return 'These orders apply on tour only. Assistant and manual play use the same plan.'
    case 'how':return 'The active player, or the first starter for a coach, gets the outdoor grades below. They include the four physical circuits and equipment worn at kick-off. All grades cap at four.\n\nStride adds 4 points per grade to runs. At 2, carry three posts or reach one farther on defence. Grip adds 3 per grade to checks and reduces wrap fouls. Aim adds 3 per grade to long shots. At 2 set your feet for a shot. Each lung adds one to maximum breath.\n\nEach of speed, might and focus contributes up to two grades. Two vigor per lung, up to two. Rain gear stops sleet, warmth stops hail, sight 2 stops dust and fire resistance stops heat for that player. Heart plus speech at 5 adds a chant. Lore plus sight at 5 adds a read shared with Ada’s benefit.'
  }
}
export function roadActions(c,add,start){
  const f=c.f,id=f.aboard
  const open=(...a)=>link(c,add,...a)
  const onRoad=c.at===grounds
  function exit(){
    add('outgate','Leave the ground',{hours:0},()=>{
      f.screen=f.previous||'home';c.move(clubs[id].at);c.log('The signwriters start on the next fixture.')
    })
  }
  switch(f.screen){
    case 'tour':
      open('toggle',f.roadside?'Hide away grounds':'Open the travelling fixtures','tour','Show or hide eleven ground entrances across the map.','Tour',()=>{f.roadside=!f.roadside})
      open('venues','Ground directory')
      open('how','Outdoor rules and kit')
      open('guests','Invite guests','guests','Recruit characters from other adventures.')
      open('staffer','Assign a deputy')
      open('transfers','Sign rival athletes')
      open('gym','Training ground')
      break
    case 'venues':
      for(const k of pages(keys,f))open('track'+k,clubs[k].name,'tour',c.place(clubs[k].at).name+' · '+challenge(k)+'. Track in journal and enable entrances.','Track a ground',()=>{f.itinerary=k;f.roadside=true})
      page(add,c,keys)
      if(f.itinerary)open('untrack','Stop tracking','tour','','Navigation',()=>{f.itinerary=''})
      break
    case 'guests':{
      const ids=Object.keys(guests).filter(k=>!joined(f,k)).sort((a,b)=>Number(c.done(guests[b].mark))-Number(c.done(guests[a].mark)))
      const price=c.rank('heart')>=3?2:3
      for(const k of pages(ids,f)){
        const v=guests[k]
        add('invite'+k,'Invite '+full(k),{group:'Offer a place',hint:describe(build(f,k))+' Staff · '+v.part,
          disabled:!c.done(v.mark)?v.hint:f.marks<price?'Need '+price+' marks':''},()=>{
          f.marks-=price;f.roster.push(k);f.page=0;c.log(v.text);c.xp('heart')
          c.mark('guest','Brought a friend into the Sootwings')
        })
      }
      page(add,c,ids)
      open('staffer','Choose a deputy')
      open('squad','Pick players')
      break
    }
    case 'staffer':{
      const ids=f.roster.filter(k=>guests[k])
      for(const k of pages(ids,f))open('deputy'+k,full(k),'tour',guests[k].part,'Appoint deputy',()=>{f.deputy=k},[...f.line,...f.bench].includes(k)?'Currently named to the squad':'')
      page(add,c,ids)
      if(f.deputy)open('off','Dismiss deputy','tour','Keep as a player.','Navigation',()=>{f.deputy=''})
      open('guests','Invite guests')
      break
    }
    case 'transfers':
      for(const k of pages(keys,f))open('agent'+k,clubs[k].name,'scouted',obstacle(c,k)||wage(c,k)+' marks.','Agent',()=>{f.transfer=k})
      page(add,c,keys)
      break
    case 'scouted':{
      const k=f.transfer
      for(const player of clubRoster(f,k))add('buy'+player,'Sign '+full(player),{hint:describe(build(f,player)),disabled:obstacle(c,k)},()=>{
        f.marks-=wage(c,k);f.transfers[k]=player;f.roster.push(player);f.screen='tour'
        c.mark('transfer','Signed an opposing player')
        c.log(full(player)+' brings a box from the old dressing room. Boots, hair oil, a broken comb and one single drawing pin. The old number goes to '+full('young'+k)+'.')
      })
      open('transfers','Other teams')
      break
    }
    case 'gate':{
      const s=site(f,id),[law,,,,,text]=visits[id]
      add('away','Play the away match',{hint:challenge(id)+' · '+terms[f.gateChoice][0]+'.',hours:2,disabled:f.gateChoice==='press'&&!audience(c,id)?'No local readers. Change gate policy.':''},()=>{
        start(c,{id,type:'road',away:true,sky:forecast(c,id).sky,playoff:false,law})
      })
      open('admit','Set gate policy')
      open('formation','Set touring tactics')
      open('how','Outdoor rules')
      if(!s.school)add('school','Open a local school',{hours:3,hint:'One cloth for the banner. Gain a permanent away bonus here and open transfer talks.',cost:{cloth:1},
        disabled:!s.w?'Win here first.':!s.challenge?'Complete the host challenge.':s.crowd<20?'Need 20 supporters.':''},()=>{
        s.school=true;f.schools++;c.xp('heart',3);c.give('coin',4);c.log(text)
        if(f.schools===3)c.mark('nursery','Opened three Chimneyball schools')
        if(f.schools===11){c.mark('schools','Founded the travelling school league');c.give('arenaCoach')}
      })
      exit();return true
    }
    case 'admit':
      for(const [k,[label,hint]] of Object.entries(terms))open('deal'+k,label,'gate',hint,'Gate policy',()=>{f.gateChoice=k},k==='press'&&!audience(c,id)?'No local ferry readers':'')
      break
    case 'formation':
      for(const [k,[label,hint]] of Object.entries(plans))open('plan'+k,label,'gate',hint,'Plan',()=>{f.groundPlan=k})
      break
    case 'how':break
    default:return false
  }
  if(onRoad){open('gate','Return to stand');exit()}
  else{
    if(f.screen!=='tour')open('tour','Tour office')
    back(c,add)
  }
  return true
}
