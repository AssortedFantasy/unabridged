import {leader,houses,clans,publicWork,progress} from './guilds.mjs'
import {selected,release,summary} from './forge.mjs'
import {pickPiece,packed} from './rack.mjs'

// The district graph is a ring. Growth is submitted deliberately at the
// council table. No fires, tax loss or unrest while the player travels.
export const cityDefaults=()=>({
  begun:false,stock:8,people:2,ring:Array(8).fill(''),site:-1,month:0,
  law:'',favor:'',case:'',solutions:{},flames:[],meet:0,streak:0,great:false,
})
const wards=[
  ['Furnace Bank',2,'A red-hot beach where good iron sand sticks to the soles of your boots.'],
  ['Chandlers',1,'One long trench lined with little pots of fat. Harmless enough until you strike a light.'],
  ['North Gate',0,'The old turnpike ran right through this gate on its way to the sea.'],
  ['Choir Loft',0,'A shelf of rock twenty feet above the singing gorge of the Kettle.'],
  ['The Narrow',1,'A little dogleg alley. If you stretch you can touch both walls.'],
  ['Bread Oven',2,'Half a day after the city died the bakers sent up four hundred golden loaves in a basket.'],
  ['Ash Walk',1,'A broad promenade. Scores of little shoe prints in the clinker, without a grown foot among them.'],
  ['Wool Pool',0,'A lovely deep pool the colour of skimmed milk. The sheep that used to drink here had to be shorn four times a year.'],
]
// cost, homes, jobs, fresh water, heat
const plans={
  court:['Tenements',2,5,0,0,0,'Room for five families. Two more by a bath. Keep clear of hot works.','The first tenant comes up the stairs with a mattress rolled under each arm. By dusk twelve names have been scratched through the new whitewash.'],
  shop:['Steel mill',2,0,5,0,2,'Five jobs. Two extra on a hot site. Pays for works and produces ore.','A long trip hammer lifts its head. The houses behind it lift a little in sympathy.'],
  bath:['Washhouse',2,1,1,6,0,'Water for six. Cools each neighbour by two. Extra housing beside it.','The deep voices of the bathers come booming back through the new sewers. For two days nobody can have a private conversation in Stoke.'],
  pump:['Well tower',2,0,1,10,0,'Water for ten. Cools each neighbour by one.','The wheel turns once by itself. Chan slaps the axle with the flat of her hand. “Old girl. Good to have you back.”'],
  school:['Night school',2,1,2,0,0,'Two jobs. Teaches a neighbouring works to use less heat. Attracts families.','A room of black glass. When the fire outside is hot enough it reveals yesterday’s lesson beneath today’s.'],
  market:['Barter hall',1,1,3,0,0,'Three jobs. Two more by a tenement. Traders bring wood and salt.','The magistrate drives a fresh brass nail into the door post to fix the length of the local foot. A disappointed giant limps away.'],
  song:['Bell foundry',3,0,4,0,1,'Four jobs. Produce Tongue. A school next door unlocks song quenching.','A round quiet space in the middle of the noise. On the lip of the mould somebody has written WAIT FOR IT.'],
  orchard:['Lime grove',1,1,0,3,0,'Water for three. Cools neighbours by one. Feeds the city.','The whips you plant are white and slippery, like fish spines. The first leaf comes out in the time it takes to put the spade away.'],
}
const next=i=>[(i+7)%8,(i+1)%8]
const title=i=>(i+1)+' '+wards[i][0]
const label=k=>k?plans[k][0]:'open'
const contains=(a,k)=>a.includes(k)
const count=(a,k)=>a.filter(s=>s===k).length
const policies={
  knives:['The Knives’ measure','Each mill gets two extra jobs and an extra works point. Mills run one hotter.'],
  water:['Chan’s charter','Add four water. Both towers and washhouses cool neighbours by an extra degree.'],
  singers:['The late shift','Every school and foundry houses two extra families. One extra arrival a month.'],
  common:['Household vote','Add one home per public pattern, up to four. Equal votes for a foundry and a single forge.'],
}
// An empty burned site keeps its old plan. Rebuilding it with the crew
// leaves a fire lane until a different building replaces it.
export function metrics(f,ring=f.city.ring,replace=-1){
  const town=f.city,law=town.law
  let homes=2,jobs=2,water=2,income=2
  if(law==='common') homes+=Math.min(4,publicWork(f))
  if(law==='water') water+=4
  if(f.brigade?.verdict==='main')water+=2
  if(town.solutions.barge==='drink') water+=3
  if(town.solutions.barge==='rent') income++
  if(town.solutions.apron==='young') homes+=2
  if(town.solutions.apron==='old') jobs+=2
  if(town.solutions.fire==='ward') water+=2
  if(town.solutions.fire==='work') income++
  let song=false
  const heat=ring.map((k,i)=>{
    if(!k) return 0
    const [, ,h,j,w,temp]=plans[k]
    const near=next(i).map(n=>ring[n])
    const has=t=>contains(near,t)
    const mill=k==='shop', hot=wards[i][1]
    homes+=h+2*Number(k==='court'&&has('bath'))+2*Number(law==='singers'&&['school','song'].includes(k))
    jobs+=j+2*Number(k==='market'&&has('court'))+2*Number(mill&&hot===2)+2*Number(law==='knives'&&mill)
    water+=w
    if(k==='song'&&has('school')) song=true
    if(mill) income+=law==='knives'?2:1
    if(k==='market'&&has('court')) income++
    const transfer=near.reduce((sum,b)=>{
      if(b==='shop') return sum+2
      if(b==='song') return sum+1
      if(b==='school'&&temp>0||b==='orchard') return sum-1
      if(b==='bath'||b==='pump') return sum-(b==='bath'?2:1)-Number(law==='water')
      return sum
    },0)
    const lane=i!==replace&&town.flames.some(r=>r.site===i&&r.plan===k)
    return Math.max(0,hot+temp+transfer+Number(law==='knives'&&mill)-Number(town.solutions.vote==='pails')-Number(lane))
  })
  const watch=f.brigade?.watch
  const fires=heat.flatMap((n,i)=>n>=4&&!(watch?.i===i&&watch.plan===ring[i]&&i!==replace)?[i]:[])
  const max=Math.min(homes,jobs,water)
  const growth=2+Number(law==='singers')+Number(ring.includes('school'))+Math.min(3,publicWork(f))
  const change=Math.max(2,Math.min(max,town.people+growth)-fires.length)-town.people
  return {homes,jobs,water,heat,fires,max,change,income,song}
}
function outlook(f,a=metrics(f)){
  return 'Homes '+a.homes+' · jobs '+a.jobs+' · water '+a.water+'. Next month '+(f.city.people+a.change)+' families, +'+a.income+' works. '+(a.fires.length?'Fire risk · '+a.fires.map(title).join(', ')+'.':'No fire risk.')
}
function siteLine(town,h,i){
  const scar=town.flames.find(r=>r.site===i)
  const note=scar?(town.ring[i]?' · fire lane':' · burned '+label(scar.plan)):''
  return title(i)+' · '+label(town.ring[i])+' · '+(town.ring[i]?'heat '+h[i]:'site heat '+wards[i][1])+note
}
const cases={
  barge:{
    title:'Water in the hold',
    intro:'A low black barge has come up the old river road. Its hold is full of cold drinking water from the first winter of the world. The owner of the boat is a head on a stick. It would like the boat back, if you wouldn’t mind.',
    drink:['Empty the barge',0,'Add three water permanently.','The whole city passes buckets hand to hand. By midnight the water is in the sealed cistern under the beach. The head shuts its eyes and allows itself to be carried home.'],
    rent:['Hire out the barge',0,'One more works point each month.','You hang a brass sign round the owner’s neck. WITH CREW. He grows very talkative in the afternoons and has an endless supply of stories about the founding of the city.'],
  },
  apron:{
    title:'At the end of a long table',
    intro:'The children of the seventh shift want the smallest apron at the mill as a prize for good work. The old folk say there was a promise to cut it up for pockets when the last child had come off the shift. Nobody agrees on what a child is.',
    young:['Send the children home',1,'Two new households.', 'The old folk sit down to cut out the pockets. No two come out quite alike. The children have put up a line of hammocks in the drying yard.'],
    old:['Teach the last shift',0,'Two new jobs.', 'The old people take over the shift and the children sit beside them on the bench, passing the tongs and the interesting bits of news.'],
  },
  fire:{
    title:'A blue hand at the window',
    intro:'A woman walks all the way from Wool Pool with one hand on fire. “Just this,” she says, “just this one hand.” More blue hands wave from the windows of the mill. They seem to be pointing down.',
    ward:['Dig a cold ward',2,'Two water for the city.', 'The women dip their hands in the cold well and keep them there until midnight. The water glows blue from then on.'],
    work:['Give the fire a job',0,'Add a works point each month.', 'They put their hands through thick leather sleeves into an iron box. Soon the hands are at work on things no living person has ever made. Little blue keys, hundreds of them.'],
  },
  vote:{
    title:'The last empty stool',
    intro:'One question remains before the city can have a charter. The old law says a stool at the table must always be left for the watch below. You hear a creak as if a man had just sat down.',
    pails:['Swear in the bucket watch',2,'All districts run one cooler.', 'An old man in red oilskins stands up where nobody was before. “Barely got time to sit down.” He tucks the stool under his arm and heads for the door.'],
    lower:['Save it for Stoke Lower',0,'The lower city lends three workers.', 'You put a cloth across the stool to keep the dust away. Three silver fingerprints come up on the edge of the cloth.'],
  },
}

export function cityScene(f){
  const t=f.city
  if(!t.begun) return 'Su wants to put a new town on the rim of the old kettle. Sink one piece of finished work into the foundations. Eight points of public works are promised. Each guild commission earns two more.\n\n'+(selected(f)?'Selected · '+summary(selected(f))+'.':'Bring a piece from the smithy.')
  const watch=f.brigade?.watch
  const head='Stoke · month '+t.month+' · '+t.people+' families · '+t.stock+' works. '+(t.law?policies[t.law][0]+'.':'No charter yet.')+'\n'+outlook(f)+
    (watch?' Volunteers protect '+title(watch.i)+' this month unless replaced.':metrics(f).fires.length?' The volunteer pump house can protect one site.':'')
  if(t.case) return head+'\n\n'+cases[t.case].title+'. '+cases[t.case].intro
  const i=t.site,h=metrics(f).heat
  if(i>=0){
    const [a,b]=next(i)
    return head+'\n\n'+siteLine(t,h,i)+'. '+wards[i][2]+'\nNeighbours · '+siteLine(t,h,a)+' / '+siteLine(t,h,b)+'.\n\nThe first unprotected building at heat 4 or higher burns next month. Replacing a building returns one works point.'
  }
  if(t.meet){
    const k=leader(f)
    return head+'\n\n'+(k?houses[k].name+' command the table.':'The seats are split.')+' A guild with a majority or four deliveries can propose its own charter. Two published patterns allow a household vote. You can change the charter again for two works.'
  }
  return head+'\n\n'+wards.map((w,n)=>siteLine(t,h,n)).join('\n')+'\n\nFirst and last are neighbours. Heat 4 burns. Growth stops at the lowest of homes, jobs and water. '+(t.great?'The old lift is open.':'Reach 12 families with six buildings, a charter and two safe months in succession ('+t.streak+'/2). Hear all four cases.')
}
function recognise(c){
  const f=c.f,t=f.city
  if(!t.great&&t.people>=12&&t.ring.filter(Boolean).length>=6&&t.streak>=2&&t.law&&t.solutions.vote&&!metrics(f).fires.length){
    t.great=true
    c.mark('city','Founded the great smith city of Stoke')
    c.give('fireSeal')
    c.give('coin',18)
    c.log('The city gets its name back on a cold morning in the middle of a working week. A painted board on a post, a little bunting, two kinds of beer. One small girl walks gravely along the line of smiths, shaking hands. Over at the old lift a brass door slides open.')
  }
}
function month(c,ring=c.f.city.ring.slice()){
  const f=c.f,t=f.city,a=metrics(f,ring)
  if(f.brigade?.watch){
    c.log('The volunteers finish their month on watch at '+title(f.brigade.watch.i)+'.')
    f.brigade.watch=null
  }
  t.month++
  t.stock+=a.income
  t.people+=a.change
  t.streak=a.fires.length?0:Math.min(2,t.streak+1)
  c.log('Month '+t.month+'. The clerk signs for '+a.income+' works. '+t.people+' families draw on the town well.')
  if(a.fires.length){
    const i=a.fires[0]
    c.log('Fire crosses '+wards[i][0]+' in one long lick. You lose the '+label(t.ring[i]).toLowerCase()+'. The bucket line holds the rest. Bring wood to the burned site to rebuild with a fire lane.')
    t.flames=t.flames.filter(r=>r.site!==i)
    t.flames.push({site:i,plan:t.ring[i]})
    t.ring[i]=''
    ring[i]=''
  }
  const output={shop:'ore',market:'salt',song:'fireTongue',orchard:'herb'}
  const news=[]
  for(const [k,item] of Object.entries(output)) if(ring.includes(k)){
    const n=count(ring,k)
    c.give(item,n)
    news.push(n+' '+c.item(item).name)
    if(k==='market'){c.give('wood',n);news.push(n+' '+c.item('wood').name)}
  }
  if(news.length) c.log('The works dividend · '+news.join(', ')+'.')
  if(a.song&&!f.unlocked.song&&!a.fires.length){
    f.unlocked.song=true
    c.log('A group of children bring you a lump of frozen fire. They show you the trick of holding the last note on the inhale. You can now quench in song.')
  }
  if(t.people>=6&&!c.done('fire:town')){
    c.mark('town','Raised the first streets of Stoke')
    c.log('The town has its first public house. Someone has put up your portrait for a sign. Su says the likeness to a wild boar is entirely in the mind.')
  }
  const thresholds=[2,5,8,10]
  t.case=Object.keys(cases).find((k,i)=>!t.solutions[k]&&t.people>=thresholds[i])||''
  recognise(c)
}
function buildActions(c,add){
  const t=c.f.city,i=t.site,old=t.ring[i]
  const scar=t.flames.find(r=>r.site===i)
  const clear=()=>{
    t.flames=t.flames.filter(r=>r.site!==i)
    if(c.f.brigade?.watch?.i===i)c.f.brigade.watch=null
  }
  if((old==='shop'||old==='song')&&c.f.lane.mended&&metrics(c.f).fires.length){
    // A stopped works stays on the plan. Model the whole month, including
    // the effects on neighbours, jobs and output, without its production.
    const ring=t.ring.slice(),publicKey=c.f.lane.claim==='inspect'
    ring[i]=''
    const trial=metrics(c.f,ring)
    add('halt','Stop the '+label(old).toLowerCase()+' for a month',{group:'Ada’s bridge',hours:8,
      disabled:publicKey?'':!c.has('fireKey')?'Bring Ada’s stop key.':t.stock<1?'Need one works point for the lost shift.':'',
      hint:(publicKey?'The elected deputy holds the key.':'Use Ada’s stop key and spend one works point on wages.')+' Open the month without this site’s heat, jobs or goods. It reopens automatically. '+outlook(c.f,trial)},()=>{
        t.site=-1
        if(!publicKey)t.stock--
        c.log(publicKey?'The deputy pulls a key from under his shirt. The men walk out in pairs, counting each other through the gate.':'Ada puts your hand on the brake. The works turn over once, twice, then stand still. You can hear the stream under the floor.')
        month(c,ring)
        c.log('A whistle at '+title(i)+'. The '+label(old).toLowerCase()+' starts up again. Check the heat before the next month.')
      })
  }
  if(!old&&scar){
    const k=scar.plan,trial=t.ring.slice(),due=plans[k][1]-1
    trial[i]=k
    add('rebuild','Rebuild '+label(k)+' with a fire lane · '+due,{group:'Bucket crew',hours:6,cost:{wood:1},disabled:t.stock<due?'Need '+due+' works.':'',hint:'Reuse the footings. One less heat until replaced. '+outlook(c.f,metrics(c.f,trial))},()=>{
      t.stock-=due;t.ring[i]=k;t.site=-1
      c.log('A woman takes you to the spot where the buckets had to go over a wall. “Through here,” she says. This time the two halves of the '+label(k).toLowerCase()+' stand a cart’s width apart. The crew takes the first walk through.')
    })
  }
  for(const [k,[name,cost,,,,,desc,story]] of Object.entries(plans)) if(old!==k){
    const due=cost-Number(!!old)
    const trial=t.ring.slice()
    trial[i]=k
    const a=metrics(c.f,trial,i)
    add('build'+k,name+' · '+due,{group:old?'Replace '+label(old):'Build',hours:3,hint:desc+(scar?' Clear the old footings.':'')+' '+outlook(c.f,a),disabled:t.stock<due?'Need '+due+' works.':''},()=>{
      clear()
      t.stock-=due
      t.ring[i]=k
      t.site=-1
      c.log(story)
    })
  }
  if(old) add('demolish','Take down '+label(old),{group:'Planning',hint:'Clear this site. Recover 1 works.'},()=>{
    clear()
    t.stock++
    t.ring[i]=''
    t.site=-1
    c.log('The timbers are stacked carefully in order. One of the doors has a child’s height marked on it up to the handle.')
  })
}
export function city(c,add){
  const f=c.f,t=f.city
  if(!t.begun){
    pickPiece(c,add)
    const p=selected(f)
    if(p) add('found','Lay '+tagOrName(p)+' in the foundation',{group:'Founding',hours:3,disabled:packed(f,p)?'Unequip on Nail Row.':'',hint:'Give up the piece. Earn an extra works point for each quality of six or better.'},()=>{
      t.stock+=p.v.filter(v=>v>=6).length
      t.begun=true
      release(f,p.id)
      c.mark('hearth','Laid the first stone of Stoke')
      c.log('You put the iron into the first course. Su sprinkles brick dust over it. At once there is an argument over where the road should go. “There,” she says with satisfaction. “That’s a town.”')
    })
    return
  }
  if(t.case){
    const issue=cases[t.case]
    for(const k of Object.keys(issue).slice(2)){
      const [label,cost,hint,story]=issue[k]
      add('rule'+k,label,{group:issue.title,hint:hint+(cost?' Spend '+cost+' works.':''),disabled:t.stock<cost?'Need '+cost+' works.':''},()=>{
        t.solutions[t.case]=k
        t.stock-=cost
        if(k==='lower') t.stock+=3
        t.case=''
        c.xp('heart',2)
        c.log(story)
        recognise(c)
      })
    }
    return
  }
  if(t.site>=0||t.meet){
    add('cancel','Back to the street plan',{group:'Planning',hours:0},()=>{
      t.site=-1
      t.meet=0
      c.log('A gust of steam curls up the edges of the plan.')
    })
    if(t.site>=0) {buildActions(c,add);return}
    for(const [k,[label,desc]] of Object.entries(policies)) if(k!==t.law){
      const due=t.law?2:0
      const blocked=k==='common'?publicWork(f)<2:leader(f)!==k&&f.houses[k].done<4
      add('law'+k,label,{group:'Charter',hint:desc+(due?' Costs two works.':''),disabled:blocked?k==='common'?'Publish two patterns.':'Win the most seats or fill this guild’s book.':t.stock<due?'Need two works.':''},()=>{
        t.law=k
        t.stock-=due
        t.meet=0
        c.log('Each councillor takes a little iron key and gouges a cross in the table. '+label+' carries the day.')
        recognise(c)
      })
    }
    return
  }
  add('month','Open the next month',{group:'Government',hours:8,hint:outlook(f)+' First overheated site burns. The town waits when you leave.'},()=>month(c))
  add('council','Call the council',{group:'Government',hours:0,hint:'Pass or replace a charter. Requires guild support.'},()=>{
    t.meet=1
    c.log('You put three wooden cups on the table. Somebody pushes in a fourth.')
  })
  add('works','Fund three works',{group:'Government',cost:{coin:6}},()=>{
    t.stock+=3
    c.log('A pair of labourers stop trying to mend their handcart with a leather strap and go out to buy a real axle.')
  })
  for(let i=0;i<8;i++) add('site'+i,title(i)+' · '+label(t.ring[i]),{group:'Street plan',hours:0,hint:wards[i][2]},()=>{
    t.site=i
    c.log(wards[i][2])
  })
}
function tagOrName(p){return summary(p).split(' · ')[0]}
