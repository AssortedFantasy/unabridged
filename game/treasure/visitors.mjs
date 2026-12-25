import { chains,finds,cases,titles,stories,offended,cleared } from './catalogue.mjs'
import { code,ui,move,home,roomName } from './common.mjs'
import { hall,links,fit,subject,label,roomView,map } from './floor.mjs'

// A visitor is interested in their own file and in two kinds of everyday life.
// An exhibition can be built almost entirely from the player's other journeys.
const groups=[
  ['food','law','Milt and the flour porters',
    'Milt comes through the door holding a loaf wrapped in a clean napkin. “I always bring something with which to measure the things in the cases.”',
    '“What did it cost?” He means in work.',
    'Milt calculates a price in loaves. It would take ten thousand breakfasts to get the roof on this place.',
    'The porters make a table of their shoulders for Milt to slice the loaf on. He gives the end piece to your doorkeeper.'],
  ['work','kin','Dore and the widows',
    'There are four people at the gate. The last is much too young to be one of the widows, you think. You are wrong.',
    '“Is there anywhere to sit down if you get a bit overcome?”',
    'Someone passes a hat. What comes back in it is a little pile of buttons, one from each of the old work coats.',
    'Dore leaves a button at the gate. Everyone who comes after her makes a point of touching it.'],
  ['law','route','Fenil’s boundary committee',
    'Fenil has a stick marked in three different miles. Every time he lays it on the floor one of his neighbours shakes their head.',
    '“How many inches did you allow for the thickness of the glass?”',
    'Together you count ten inches of glass between this door and the last. A century from now this could be a very small kingdom.',
    'On the way out Fenil notices the threshold. “You know, if you turned it on its side there’s room here for a well.”'],
  ['body','work','The patients’ Sunday club',
    'The old patients arrive in ones and twos, holding on to one another. The first thing they do as a body is try all the windows.',
    '“Who cleaned the case? Have you asked how it’s done?”',
    'One of the cleaners comes up from the cellar to give a little talk about the dangerous job of collecting loose colours.',
    'A boy from the mill opens his hand. In his palm is a little red wafer. “Jam,” he says with deep satisfaction.'],
  ['art','work','The long line of porters',
    'The porters set down their buckets one by one. They have carried a quiet old man all the way here in the largest.',
    '“Did the maker have an apprentice?”',
    'The old man in the bucket points out a series of mistakes so small you can hardly see them. Each has a date and a name.',
    'At the door the youngest porter climbs into the bucket in the old man’s place. The others lift her up on their shoulders.'],
  ['wild','route','The Widow’s old hands',
    'The sailors come in without their boots. They keep very quiet until they are certain the floor will bear their weight.',
    '“If we found one washed up on the shore how would we know it?”',
    'Two members of the crew have a heated argument over the difference between a worm hole and a small knot.',
    'Someone pays in a currency the shape of a wedge of cheese. For the next month you can smell the sea from the road.'],
  ['kin','play','The other parents',
    'Sal makes a little face at her own reflection in the door glass. “So the boy will recognise me when he sees me coming.”',
    '“Where did people leave things they wanted found?”',
    'You tell them about the little hollow in a loose step. Until closing time there is a small queue at the stair.',
    'Sal writes out her address on eight pieces of paper and lets them go in the wind. For a moment each one is an open door.'],
  ['wild','war','The keeper’s children',
    'They are no higher than the table on which you keep the visitor book. One of them is making the tracks of a deer in the dust on the floor.',
    '“How close would you have to be to get a good shot?”',
    'You show them how to sight along a stick of charcoal, close one eye and bring a whole herd of deer down on paper.',
    'They make for the door with the quick, light movement of a herd breaking cover. You are left with an armful of excellent drawings.']
]
export const guests=Object.fromEntries(groups.map(([a,b,name,entry,ask,answer,good],i)=>{
  const id=chains[i].id
  return [id,{id,name,entry,ask,answer,good,wants:[a,b]}]
}))
export const boon={
  A:['Bread porter',{haul:2,vigor:3}], B:['Shaft watcher',{dig:2,sight:1}], C:['Land advocate',{speech:2,focus:1}],
  D:['Sickroom visitor',{heart:1,vigor:4}], E:['Porter of the third stair',{craft:1,might:2}],
  F:['Shore pilot',{sail:2,rain:2}], G:['Family historian',{lore:1,heart:1}], H:['Crown tracker',{wild:1,stealth:2}]
}

// A second visit is a commission for a particular exhibition. Each upgrade
// belongs to that family's appointment, including one already pinned on.
const requests={
  A:['craft','Visit a Law exhibit, then Food in a later room.',
    'Milt leaves a little paper bag at the exit. Inside is one of the weights from his own scales, baked in dough. “Try it again when it cools.”'],
  B:['focus','At a bench, show Work and Family together.',
    'Nobody gets up when the bell goes. Dore sits down among them and begins to name the men by the way they folded a sleeve.'],
  C:['stealth','Take a model bridge over an intervening room.',
    'Fenil lies on the bridge with his ear to the boards. Below him a whole roomful of people have succeeded in crossing the border without being counted.'],
  D:['guard','Use a reading light to show an attributed find with an intact record.',
    'In the light a woman traces the little circles left by a restorer’s brush. At the door she writes a name on the list for evening classes.'],
  E:['haul','Fill one high cabinet with originals of three different materials.',
    'The porters bring down the top shelf without disturbing so much as the dust. “See? We could lend the whole room to a school.”'],
  F:['speed','Show a guest object beside a Travel or Wild things find.',
    'They put down a length of twine to show where the waterline would come. Well up above the cases. This room, they agree, will float.'],
  G:['speech','Show one original and its facsimile in separate rooms.',
    'Sal stands in the doorway where she can just see both things at once. “Now I understand,” she says. “He kept the other half.”'],
  H:['sight','Walk through an empty room between Wild things and War, in that order.',
    'Halfway across the empty floor the youngest keeper holds up a hand. A file of invisible deer passes through the party. They wait for the last one.']
}
export const benefits=(f,id)=>f.commissions.includes(id)?{...boon[id][1],[requests[id][0]]:1}:boon[id][1]
const requested=(f,id)=>f.welcome.includes(id)&&!f.commissions.includes(id)
const brief=id=>requests[id][1]+' +1 '+requests[id][0]+' with this appointment.'
function fulfilled(c,t){
  const route=t.route,rooms=route.map(i=>c.f.rooms[i])
  const has=(r,key)=>r.objects.some(o=>subject(c,o.id)===key)
  return rooms.some((r,i)=>{
    switch(t.id){
      case 'A':return has(r,'food')&&rooms.slice(0,i).some(x=>has(x,'law'))
      case 'B':return r.fit==='bench'&&has(r,'work')&&has(r,'kin')
      case 'C':return i>0&&bridge(route[i-1],route[i])
      case 'D':return r.fit==='glass'&&r.objects.some(o=>{
        const file=c.f.files[finds[o.id]?.site]
        return file?.read&&!file.hurt
      })
      case 'E':return new Set(r.objects.map(o=>!o.copy&&finds[o.id]?.mat).filter(Boolean)).size===3
      case 'F':return r.objects.some(o=>!finds[o.id])&&r.objects.some(o=>['route','wild'].includes(finds[o.id]?.theme))
      case 'G':return r.objects.some(o=>o.copy&&rooms.some(x=>x!==r&&x.objects.some(y=>y.id===o.id&&!y.copy)))
      case 'H':return !r.objects.length&&i>0&&i+1<rooms.length&&has(rooms[i-1],'wild')&&has(rooms[i+1],'war')
    }
  })
}
const paid=(c,id)=>c.f.tickets[id]?.day===c.day?c.f.tickets[id].fee:0
const fee=t=>Math.min(14,Math.floor(t.score/2))

// A few objects tell quite a different story when seen together. Pair
// identities do not depend on the direction the party walked.
const notes=[
  ['A0c','B0b','A penny against a pound','The extra disc in the baker’s weight is a short length of a payroll stamp. Thumbprints in the lead match the operator’s on the school chit.'],
  ['A4c','G2c','Where the shoes went','Lis’s boot lining is a perfect match for the ankle stays in the nursery shoes. The last of the flour carriers kept their children in the nursery.'],
  ['A6d','B0d','The thirteenth place at table','The word PLEASE is punched with the same reversed hammer marks as the signatures of the men underground. The guard had turned his coat.'],
  ['A7a','F2c','The orchard at sea','The carter who signed the warrant also witnessed the marriage celebrated in silver on the branch. Some of his missing wagons ended up at sea.'],
  ['B2d','G1d','The smallest tips','The little pennies in the crane girls’ bank fit the buttonholes in the night shirt. They were given to the girls who helped the children into their new clothes.'],
  ['B5d','F0d','The broken second','The schoolmistress drew a lightning stroke over the sea in her trial notes. Laid against the Widow’s keel it shows itself for a drawing of the fracture.'],
  ['B7b','E2d','A brother in glass','In each globe a tiny flower has been made from a twist of blue smoke. Mouse’s mother was the last maker of these globes in Lorn.'],
  ['C0b','E0a','A house one inch too short','The false cornerstone has a second depth marked inside. The master mason used the long measure for payment and the short one for building.'],
  ['C2a','G6c','On the other shore','Look through the hole in the ticket and see the finger in the blue clay reflected in a nail. A boy touched down on the other side of the river and came back.'],
  ['C4b','G5a','The missing plum tree','The first approved mistake in the guard’s book concerns a plum tree cut down to make room for an extra bed. Both families described their sheet.'],
  ['C5d','F6c','The captain at home','Reflected on the back of the insurance medal is the same long window as on the plate. The captain kept a mother in the disputed houses.'],
  ['C7c','H7d','An elderly lion','The hinge on the count stamp fits the second royal seal. It was the dead father who kept the hunt alive all those years.'],
  ['D0d','G0b','A room outside the door','The cut cord reaches exactly from the first to the last height mark. Wren had a private arrangement with the train guard.'],
  ['D2b','H4c','Last winter on the wall','The shepherds’ ticket is printed on the back of the hunt order. The old huntsmen took a second job guarding the sick.'],
  ['D3a','E3b','Apprentice hands','The child’s handwriting on the hem is very old-fashioned. The school used scraps of Lye’s account books to teach writing for a hundred years.'],
  ['D6b','F3a','One public well','The mill bought the seed and the well water in one transaction. The judge who found the bird naturally red had paid the bill.'],
  ['E1d','H0c','Counting six legs','A stray cell in the clay fits the foundry tube. Once at least the old herd carried a travelling hive up to the pasture in its coat.'],
  ['E4d','G3c','A light on the fifth floor','Turn the plan round. The pinhole in the blocks sits exactly over the king’s secret barracks. The boy knew about the extra floor.'],
  ['F4b','H5b','Another sort of horse','The net carries a little straight patch of salt just the size of a horsewoman’s finger. The same hand led both migrations.'],
  ['F5c','G4d','A penny for buoyancy','The coral floats the loaded coin heads up. The children at the pier knew this trick and made more than a week’s money betting on it.'],
  ['G7d','H1a','One at a time','The children have copied out the trick of the hunt tally. A SCHOOL IS ONE CHILD, the teacher writes, until every child is safe.']
]
export const pairs=notes.map(([u,v,name,text],i)=>({u:'tr'+u,v:'tr'+v,name,text,i}))
const bridge=(i,j)=>Math.abs(i-j)===6||Math.floor(i/3)===Math.floor(j/3)&&Math.abs(i-j)===2
export function directions(f,t) {
  const i=t.route.at(-1),open=links(f,i)
  if(f.rooms[i].fit==='bridge')for(let k=0;k<9;k++)if(bridge(i,k)||links(f,i,true).includes(k))open.push(k)
  return [...new Set(open)].filter(k=>!t.route.includes(k))
}
const profile=(c,o)=>{
  const i=finds[o.id]
  return {id:o.id,track:i?.track,site:i?.site||o.id,mat:i?.mat,theme:subject(c,o.id),copy:o.copy}
}
function compare(x,y,desk){
  if(x.id===y.id)return
  const p=pairs.find(p=>(x.id===p.u&&y.id===p.v)||(x.id===p.v&&y.id===p.u))
  if(p)return {label:p.name,p}
  if(!desk&&x.site===y.site)return
  if(x.mat&&x.mat===y.mat)return {label:x.mat}
  if(x.theme===y.theme)return {label:titles[x.theme]}
}
function stop(c,i,t){
  const f=c.f,r=f.rooms[i],g=guests[t.id],profiles=r.objects.map(o=>profile(c,o))
  const prev=t.route.at(-1),previous=prev==null?[]:f.rooms[prev].objects.map(o=>profile(c,o))
  const relations=[]
  let points=0
  for(const [j,x] of profiles.entries()){
    points+=x.copy||!x.track?1:2
    if(g.wants.includes(x.theme))points++
    if(x.track===t.id)points++
    for(const y of [...profiles.slice(0,j),...previous]){
      const rel=compare(x,y,r.fit==='desk'&&profiles.includes(y))
      if(rel)relations.push(rel)
    }
  }
  if(r.fit==='glass'&&profiles.some(x=>x.track&&cleared(f,x.site)))points+=2
  if(r.fit==='table'&&profiles.some(x=>!x.copy))points++
  if(r.fit==='cushion')points+=profiles.filter(x=>['kin','play','food'].includes(x.theme)).length
  points+=Math.min(3,relations.length)*2
  return {profiles,points,relations}
}
function enter(c,i) {
  const f=c.f,t=f.tour,r=f.rooms[i],s=stop(c,i,t)
  if(t.route.length)t.left--
  if(r.fit==='bench')t.left+=2
  t.route.push(i);t.score+=s.points
  t.links+=s.relations.length
  t.askedHere=false
  for(const x of s.profiles){
    if(x.track===t.id&&!x.copy)t.local=true
    if(!t.seen.includes(x.theme))t.seen.push(x.theme)
  }
  c.log(hall(i)+' · +'+s.points+' interest. '+(s.relations.length?'Connections · '+s.relations.map(k=>k.label).join(', ')+'.':''))
  for(const {p} of s.relations)if(p&&!f.links.includes(p.i)){
    f.links.push(p.i)
    c.log(p.name+'\n'+p.text)
    c.xp('lore',2)
    if(f.links.length===3)c.mark('links','Found three unwritten connections')
    if(f.links.length===notes.length)c.mark('network','Traced all twenty-one connections')
  }
}
export const goal=g=>'Show an original from '+stories[g.id].name+' or show both '+g.wants.map(k=>titles[k]).join(' and ')+'. Make one link and score 8.'
export function invite(c,a,t){
  const f=c.f,g=guests[t]
  const debt=offended(f,t)
  const hint=[goal(g),requested(f,t)&&'Request · '+brief(t),paid(c,t)&&'Paid '+paid(c,t)+' coin today. Only a better visit pays the difference.'].filter(Boolean).join(' ')
  a('invite'+t,(f.welcome.includes(t)?'✓ ':'')+g.name,hint,()=>{
    f.tour={id:t,route:[],left:c.has('trChair')?4:3,score:0,links:0,seen:[],questions:0}
    move(c,'trVisit',requested(f,t)?g.name+' have asked for another visit. '+brief(t):g.entry)
    enter(c,6)
  },0,'Visitors',debt.length?'Resolve claims at '+debt[0].name:'')
}
function wants(t) {
  return t.local||guests[t.id].wants.every(k=>t.seen.includes(k))
}
const qualify=t=>wants(t)&&t.links>0&&t.score>=8
export function tourScene(c){
  const f=c.f,t=f.tour,g=guests[t.id],i=t.route.at(-1)
  return [g.name+' · '+t.route.map(code).join(' → ')+' · '+t.left+' steps left.',
    'Interest '+t.score+'/8 · links '+t.links+' · subjects '+(wants(t)?'met':'open')+'. '+goal(g),
    requested(f,t.id)?'Return visit · '+brief(t.id)+(fulfilled(c,t)?' Ready once the tour succeeds.':''):'',
    roomView(c,i),
    'Link matching materials or subjects from different sources in one room or on consecutive stops. No room repeats.',
    qualify(t)?'The delegation is ready to sign the visitor book.':''].filter(Boolean).join('\n')
}
export function tourActions(c,add){
  const a=ui(add,'Guided visit'),f=c.f,t=f.tour,g=guests[t.id],i=t.route.at(-1),r=f.rooms[i]
  if(t.left>0)for(const j of directions(f,t)) {
    const next=stop(c,j,t)
    a('to'+code(j),hall(j)+' · +'+next.points+' interest',roomView(c,j)+(next.relations.length?' · '+next.relations.length+' links':''),()=>enter(c,j),0,'Walk')
  }
  if(r.objects.length&&!t.askedHere&&(!t.questions||r.fit==='hood'||c.rank('heart')>=4))a('talk','Answer a personal question',g.ask+' +2 interest. A listening hood or heart 4 lets you answer in more rooms.',()=>{
    t.score+=2;t.questions++;t.askedHere=true
    c.log(t.questions===1?g.ask+' '+g.answer:'You stop and listen. The story the party tells this time takes in the journey here and the people they hoped would be able to come.')
  })
  if(!t.rest&&c.rank('heart')>=3)a('pause','Call a short interval','Heart 3 · two more steps.',()=>{
    t.rest=true;t.left+=2;c.log('A pot of tea and a few minutes talking about the weather. Even the oldest member of the party wants to see what’s next.')
  })
  if(!t.taught&&r.objects.length&&c.rank('lore')>=3)a('teach','Explain how this came to light','Lore 3 · extra interest equal to half your rank, rounded up.',()=>{
    t.taught=true;t.score+=Math.ceil(c.rank('lore')/2)
    c.log('With the help of a pencil and three slips of paper you show the party how the shape of a hole can tell you what used to lie in it.')
  })
  const admission=Math.max(0,fee(t)-paid(c,t.id))
  a('end','Close the tour',qualify(t)?(admission?'Collect '+admission+' coin.':'Admission already paid today.'):'Return without the favour. No penalty for trying again.',()=>{
    const ok=qualify(t)
    if(ok){
      if(admission){
        c.give('coin',admission)
        f.tickets[t.id]={day:c.day,fee:fee(t)}
      }
      if(requested(f,t.id)&&fulfilled(c,t)){
        const [trait,,story]=requests[t.id]
        f.commissions.push(t.id)
        c.log(story+' '+boon[t.id][0]+' now gives +1 '+trait+'.')
        if(f.commissions.length===8)c.mark('commissions','Mounted eight exhibitions by request')
      }else if(!f.welcome.includes(t.id))c.log(g.good+' Next visit · '+brief(t.id))
      c.log(admission?'Admission · '+admission+' coin.':'The porter punches a second hole in today’s ticket.')
      if(!f.welcome.includes(t.id)){
        f.welcome.push(t.id);c.xp('heart',2)
        c.log('New appointment available at the entrance · '+boon[t.id][0]+'.')
        if(f.welcome.length===1)c.mark('open','Welcomed a delegation to the House of Small Things')
        if(f.welcome.length===8)c.mark('house','Made a home for eight communities')
      }
      if(t.score>f.best){f.best=t.score;f.route=t.route.map(code).join(' → ')}
      if(t.route.length===9)c.mark('nine','Led a successful visit through all nine rooms')
    }else c.log('The visitors sign out quietly. '+(!wants(t)?'They could not find their own story here.':!t.links?'They liked the things but could not see the connections.':'They left too soon to get interested.'))
    f.tour=null;move(c,home,'You let the door fall shut.')
  },1)
}
