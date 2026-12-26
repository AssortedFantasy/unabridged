// The second bell. Any student may investigate, even after graduating.
// school:second, school:safe, school:open, school:compact, school:dean,
// school:wreck. Outcomes affect the annual service at the Last Court.
import {year,pupils,bond,slip} from './common.mjs'
export const bellDefaults=()=>({
  bell:0,cover:'',favour:'',list:[],dockets:['','',''],night:null,verdict:'',heard:[],courtPay:0
})
const evidence={
  laundry:'The gallows route sewn into a sock',
  pear:'The recipe for a false death',
  book:'Uncle Bell’s signed register',
  pupil0:'The shoes of a dead man',
  pupil1:'Ransom commissions',
  pupil2:'Hatches under the cells',
  pupil3:'The headsman’s testimony',
  potato:'A quote for a breakaway gallows',
  letter:'A letter from Sim, aged eleven',
  roof:'A sketch of the second wardrobes',
  key:'A passage key filed out of a fee token',
  seal:'The dean’s seal on a blank contract',
  wages:'A payslip for a dead teacher'
}
const titles=['The kitchen bell','The bone stair','Behind the laundry','The docket room','Three sentences','The last rehearsal','At the gallows','The hearing','Old business']
const cases=[
  {name:'Noll Grey',job:'Printer',trade:'wake',ally:0,charge:'Forging royal proclamations. The one announcing the abolition of winter was on every wall in the city.',
    line:'“I have a son. Sim. Eleven. It’ll hardly do for the father of a growing boy to come home dead.”',
    need:'Noll must speak in public to prove he is alive. Kit can slip him into the chorus. A good mourner can do it too.',
    skilled:'You give Noll a professional sob, with a catch in it where a name might go. “Noll,” he says. Someone at the back, a high uncertain treble, says “Dad?”',
    forged:'You fit Noll with a set of whiskers and a name three times as long as his own. He comes to the back door at midnight carrying a sheaf of letters for Sim.',
    duty:'Noll takes a post at the school press. Once a week a boy climbs the back wall with a fresh pot of ink.'},
  {name:'Thorn',job:'Cook',trade:'soup',ally:3,charge:'Poisoning a councillor. The councillor turned up alive and well a month later, which he maintains is beside the point.',
    line:'“Leave me out of the songs. I want a road and a sandwich. You can keep your portion of the reward.”',
    need:'Thorn needs an antidote she can drink on the road. Ask Odo or train in cookery.',
    skilled:'The stopper goes in with a little pop. Thorn tastes a drop off your thumb and suggests a bit more fennel. A moment later there is a sandwich-shaped hole in your things.',
    forged:'The papers say Thorn is a piece of stage furniture on loan from the east. She takes an entire ham with her on the journey.',
    duty:'Thorn stays on as a kitchen hand. The staff meals improve out of all recognition. In the evenings she keeps close to the outer door.'},
  {name:'The Ash Twins',job:'One registered citizen',trade:'gaol',ally:2,charge:'Being in two places at once, one of them the treasury. They draw one loaf and one death between them.',
    line:'“We’d split up,” says one, “only I’d miss her.” The other is under the table teaching a mouse to box.',
    need:'The hatch only takes one. Malva can fit a second trap. So can a student of Gaolbreaking.',
    skilled:'The second trap springs half a beat after the first. It looks for all the world like a curtsey. Two heads bob up at the gate.',
    forged:'One twin walks out under her own name, the other under yours. For the next week you receive a great many letters from the treasury.',
    duty:'The twins sign one contract between them. One lives in the walls. When negotiations break down, they swap places.'}
]
const first=[
  ['key','Follow the lamp into the passage','The porter holds his lamp low. The figures he leads are in nightshirts. One is picking a knot out of her hair with a fine silver fork. At the turn of the stair the porter drops his key. You press it into a pat of butter, then spend the night filing down your half sixpence to match.','A copy of the key to the prisoner passage.','Start with a free passage for one case.'],
  ['seal','Go straight to the dean','“It is difficult to run a sanctuary in a country with no right of sanctuary,” the dean says. He takes a contract out of the drawer. “And harder still to feed one.” There is a dry little sound as he leans on his seal. “Tell me what you’d do.”','A school contract, sealed in advance.','Start with an extra false identity.'],
  ['wages','Take a turn in the night laundry','Your neighbour at the wringer is missing one finger. Mr Five gives you a very slight smile. On the wall by the clock is a row of wage packets. Five’s is empty. “A certain sum deducted in consideration of the rope I didn’t need. On my account these nineteen years.”','An empty pay packet and a receipt for nineteen years of board.','Start with an extra minute before inspection.']
]
function grade(f,k){return f.grades[k]>0||f.qualified.includes(k)}
const allies=f=>pupils.map((p,i)=>f.bond[i]>=3?p:'').filter(Boolean)
function ready(f,i){
  const a=cases[i]
  return grade(f,a.trade)||f.bond[a.ally]>=3
}
const count=f=>f.dockets.filter(k=>k==='free'||k==='papers').length
const listeners=f=>f.leads.length+allies(f).length+(f.favour==='chorus'?2:0)
const stage=(f,n)=>{f.bell=n;f.focus=''}
const dossier=f=>'Evidence '+f.leads.length+' • '+(f.leads.map(k=>evidence[k]).join(', ')||'none yet')+'. Allies • '+(allies(f).join(', ')||'none yet')+'.'
const roster=f=>cases.map((a,i)=>a.name+' • '+({
  '':f.list.includes(i)?'in your charge':'waiting',free:'free',papers:'travelling under papers',duty:'bound to the school',released:'contract torn up'
})[f.dockets[i]]).join(' / ')
const resources=f=>'Minutes '+f.night.time+' • Blank papers '+f.night.papers+' • Passage keys '+f.night.keys+' • Alarm '+f.night.alarm+'/3'
const result={
  open:['Publish every name','Free the bound staff. The escape route closes and you print the old aliases.','You set the names in reverse order, so the most recent deaths are on the top of the pile when the crowd breaks down the door. There are so many people by the presses that you have to pass the printed sheets over your head.\n\nBy supper the dead are free. By breakfast the people who wanted them dead know where they live. The first stone comes through the window at six.','Opened the books of St Virga’s'],
  compact:['Charter a house of refuge','Keep the passage secret and tear up all contracts. A council of former prisoners will decide who gets through.','Five takes the dean’s chair and, for the first time since you’ve known him, uses his whole hand to make a fist. He stamps every contract CANCELLED.\n\nIn the first week the new house admits forty families. In the second it turns away one. You know the names of the people who made that decision. Your own is fourth.','Won a charter for the house of refuge'],
  dean:['Accept the keys','Take charge of the passage and collect the fees. Existing contracts remain in force.','The dean lays the keys on the little table between you. “I shall be in the garden for what remains of my life,” he says. “Please take me off the duty roster.”\n\nYour first petitioner is older than you and knows your name. You sign in the space above her thumbprint. She asks how long a year lasts here.','Took the keys to St Virga’s'],
  wreck:['Burn the debt book','Destroy all proof of service and shut the passage. The next sentence will be real.','It burns with a blue flame, like good brandy. The head of the watch sends for a bucket, and then, when no one moves, goes out to get one himself.\n\nOne by one the staff remove their aprons. Outside the gate Five stretches his fingers in the sunshine. Down the road, very faintly, comes the sound of a man testing a rope.','Burnt the college debt book']
}
function why(f,k){
  if(k==='open'&&f.leads.length<3)return 'Gather three pieces of evidence.'
  if(k==='compact'&&(listeners(f)<6||count(f)<2))return 'Need six voices and at least two independent escapes.'
  if(k==='dean'&&f.cover!=='seal'&&!f.cups&&!f.history.length)return 'Earn a thimble, seal or term record.'
  return ''
}
const canStart=f=>f.list.length===2
export function bellScene(c) {
  const f=c.f
  if(f.room!=='bell')return
  const intro=titles[f.bell]+'\n\n'
  switch(f.bell){
    case 0:return intro+'From the kitchen to the dormitories, through the chapel, the scullery, the old cloister. One length of greasy cord. In a school for professional delinquents nobody ever tugs it. Most curious of all, the bell has no clapper.'
    case 1:return intro+'At the second bell the cupboard behind the cooking range opens inwards. A flight of stairs descends into the earth. The night porter stands at the top with a lamp. The dean’s window alone is lighted. He has been standing at it since supper.'
    case 2:return intro+(year(f)<2?'Wait for the ice in term two.':'There are now three names on the execution board. A fourth space has been left blank. In each name you recognise the faintly back-sloping hand of the man who took down yours on your first day.')+'\n\n'+dossier(f)
    case 3:return intro+'Every public execution in the wine country for the last twenty years was a school exercise. The dead come through the laundry, sign on for life and work the cost of the rescue off at a penny a week. The dean says it is the only way it pays.\n\nCopy two cases out of the register. You can meet those people in advance. The last one will need a key or false papers.\n\n'+cases.map((a,i)=>(f.list.includes(i)?'✓ ':'')+a.name+' • '+a.job+'. '+a.charge+' '+a.need).join('\n\n')
    case 4:return intro+f.list.map(i=>cases[i].name+' • '+cases[i].line).join('\n\n')+'\n\nSedge offers to arrange a diversion. The printer can have a petition in ten markets by morning. You have time for one job together.'
    case 5:return intro+first.find(row=>row[0]===f.cover)[4]+' '+({divert:'Two extra minutes and a key.',chorus:'Two extra voices.',blank:'Two extra blank papers.'})[f.favour]+'\n\n'+(year(f)<3?'Wait for the thaw in term three.':'The magistrate normally comes to inspect after five minutes. A forged escape takes one minute and a blank paper. A planned rescue takes two minutes. A passage key works in one minute. Unrescued people survive but must sign a lifetime contract. Bring three pieces of evidence to publish or six voices to negotiate a charter. Each ally at friendship 3 and each piece of evidence counts once.')+'\n\n'+dossier(f)+'\n\n'+roster(f)
    case 6:return intro+resources(f)+'\n\n'+roster(f)+'\n\n'+cases.map((a,i)=>f.dockets[i]?'':a.name+' • '+(f.list.includes(i)?ready(f,i)?'Plan ready.':a.need:'No plan. Use papers or a key.')).filter(Boolean).join('\n')+'\n\nAt zero minutes or three alarms, all unfinished cases sign school contracts. You can still void these at the hearing.'
    case 7:return intro+'In the great hall a hundred people are sitting on their hands. The dean lays a bundle of contracts on the lectern. “Before you say anything you may regret,” he says, “remember that by the laws of this country every man and woman in these seats has had a perfectly fair trial.”\n\n'+roster(f)+'\n\n'+dossier(f)+' '+listeners(f)+' voices, including any petition. Seek more in class, the common room or the clubs, or choose now.'
    case 8:return intro+result[f.verdict][3]+'. Visit the Last Court to see what became of the school.\n\n'+roster(f)+'\n\n'+dossier(f)
  }
}
function check(c){
  const f=c.f,g=f.night
  if(g.time>0&&g.alarm<3&&f.dockets.includes(''))return
  c.log(f.dockets.includes('')?'The magistrate’s cane raps on the door. The rest are signed on at a desk in the corridor.':'The magistrate finds only a row of pegs, the hats still swinging on them.')
  f.dockets=f.dockets.map(k=>k||'duty')
  if(count(f)===3)c.mark('safe','Brought every prisoner through before inspection')
  stage(f,7)
}
function escape(c,add){
  const f=c.f,g=f.night
  cases.forEach((a,i)=>{
    if(f.dockets[i])return
    const action=(key,label,duration,disabled,hint,fn)=>add(key+i,label+' • '+a.name,{hours:0,group:a.name,disabled:disabled||(g.time<duration?'Not enough time.':''),hint:duration+' min. '+hint},()=>{
      g.time-=duration
      fn()
      check(c)
    })
    if(f.list.includes(i))action('plan','Rehearse the escape',2,ready(f,i)?'':a.need,'No alarm.',()=>{
      f.dockets[i]='free';c.log(a.skilled)
      if(f.bond[a.ally]>=3)bond(c,a.ally,1)
      c.xp('heart')
    })
    action('forge','Issue a new identity',1,!g.papers?'Need blank papers.':'','One alarm. Uses a blank paper.',()=>{
      g.papers--;g.alarm++;f.dockets[i]='papers';c.log(a.forged)
    })
    if(g.keys)action('passage','Unlock the side door',1,'','Quiet. The key stays in the lock.',()=>{
      g.keys--;f.dockets[i]='free'
      c.log(a.name+' goes down through the cellar. There is the sound of someone letting out a very long breath.')
    })
    action('sign','Witness the contract',0,'','Bind to the school. Obtain another blank paper and lose one alarm.',()=>{
      f.dockets[i]='duty';g.papers++;g.alarm=Math.max(0,g.alarm-1);c.log(a.duty)
    })
  })
  if(f.bond[1]>=3&&!g.post)add('mail','Send Sedge for a disguise',{hours:0,group:'Lookout',hint:'Gain a blank paper once. Costs one minute.'},()=>{
    g.time--;g.post=true;g.papers++;c.log('Sedge comes back wheeling a laundry basket. A complete change of identity lies folded inside on top of the socks.');check(c)
  })
  add('inspect','Let the magistrate in',{hours:0,hint:'End the escape. All unresolved cases sign on.'},()=>{
    g.time=0;check(c)
  })
}
function decision(c,add){
  const f=c.f
  for(const [k,[label,hint,text,mark]] of Object.entries(result))add(k,label,{hours:3,group:'A binding decision',hint,disabled:why(f,k)},()=>{
    f.verdict=k
    if(k!=='dean')f.dockets=f.dockets.map(x=>x==='duty'?'released':x)
    c.log(text)
    if(k==='dean'){c.give('coin',10);c.xp('guile',3)}
    if(k==='open'){c.give('ink',3);c.xp('lore',3)}
    if(k==='wreck'){c.give('scAsh');c.xp('wild',3)}
    if(k==='compact'){c.give('scDeed');c.xp('heart',3)}
    const reactions={
      open:['Kit looks for Ned’s name and tears the line out with her teeth.','Sedge commandeers a mail coach to get the names to the outlying villages.','Malva comes back from the window with a stone in her hand.','Odo finds his mother’s name, once under each year. He reads them all.'],
      compact:['Kit is first to volunteer to carry the messages.','Sedge is bent double over the charter, adding secret folds.','Malva has begun to draw a new gatehouse on the palm of her hand.','Odo takes his own name off the list.'],
      dean:['Kit looks at you for a long time, trying to put a name to a face.','Sedge slides a fresh contract under the sill and pushes it slowly out into the rain.','Malva unrolls her plans. “We could at least get them a proper yard.”','Odo leaves his lunch untouched.'],
      wreck:['Kit picks a piece of black paper out of your hair.','Sedge rescues a single address from the ashes.','“All that wood,” Malva says, “and nothing to build with.”','Odo offers you his mother’s urn to put the ashes in.']
    }
    pupils.forEach((p,i)=>{
      if(f.bond[i]<2)return
      c.log(reactions[k][i]);bond(c,i,({open:[-2,1,-1,1],compact:[1,1,1,1],dean:[-2,-2,0,-2],wreck:[0,-1,-2,1]})[k][i])
    })
    c.mark(k,mark);stage(f,8);c.log('At the Last Court, a clerk begins a new file.')
  })
}
export function bell(c,add){
  const f=c.f
  if(f.room!=='bell')return
  switch(f.bell){
    case 0:{
      const h=(23-c.time+24)%24
      add('ring','Tug the cord at eleven tonight',{hours:h,scheduled:true,hint:'Wait until 23:00. The photographs are all taken at night.'},()=>{
        stage(f,1);c.mark('second','Rang the second bell')
        c.log('No sound from the kitchen. Deep under the soles of your feet a little bell says ting. From the other side of the locked door behind you, something answers. Ting.\n\nAll the expelled students in the photographs have turned their backs.')
      })
      return
    }
    case 1:
      first.forEach(([k,label,line,clue,hint])=>add(k,label,{group:'The first night',hint,hours:3},()=>{
        f.cover=k;stage(f,2);c.log(line);slip(c,k,clue)
      }))
      return
    case 2:
      add('file','Read the execution docket',{disabled:year(f)<2?'From term two.':'',hours:1},()=>{
        stage(f,3);c.log('On the first page a schedule of funerals. On the facing page, in the same order, a schedule of appointments to the college staff.')
      })
      return
    case 3:
      cases.forEach((a,i)=>{
        const has=f.list.includes(i)
        add('copy'+i,(has?'Erase ':'Copy ')+a.name,{hours:0,group:'The register',disabled:!has&&canStart(f)?'Already have two. Erase one.':''},()=>{
          if(has)f.list.splice(f.list.indexOf(i),1);else f.list.push(i)
          c.log(has?'You clean the slate with your cuff.':a.name+'. '+a.line)
        })
      })
      add('cell','Visit the cells',{disabled:canStart(f)?'':'Copy two names first.',hours:2,hint:'Commit to your two plans.'},()=>{
        stage(f,4);c.log('The prison guard takes your name without asking. On the other side of the bars two voices take it up in perfect imitation of his accent.')
      })
      return
    case 4:
      for(const [k,label,hint,line] of [
        ['divert','Change the inspection hour','Two more minutes and one extra passage key.','The magistrate is directed to a room that has been bricked up since the reign of the late king.'],
        ['chorus','Circulate the petition','Two extra voices at the hearing.','Sedge squeezes the last signature in between two others. The paper feels heavy, like a fresh loaf.'],
        ['blank','Empty the stationery cupboard','Two more blank papers.','You unroll two sheets and lay them flat. In the watermark the saint has got both hands free.']
      ])add(k,label,{hint,hours:2},()=>{
        f.favour=k;stage(f,5);c.log(line)
      })
      return
    case 5:
      add('dawn','Attend the public execution',{disabled:year(f)<3?'From term three.':'',hours:(30-c.time)%24,scheduled:true,hint:'The scene unfolds in moves. You can leave and return.'},()=>{
        f.night={time:5+Number(f.cover==='wages')+2*Number(f.favour==='divert'),alarm:0,keys:Number(f.cover==='key')+Number(f.favour==='divert'),papers:1+Number(f.cover==='seal')+2*Number(f.favour==='blank'),post:false}
        stage(f,6);c.log('They all drop. You feel the crowd take one huge breath above you. The boards creak. A body falls into your arms, warm and desperately alive.')
      })
      return
    case 6:return escape(c,add)
    case 7:return decision(c,add)
  }
}
const later={
  open:['Staff the public register','The first name on the register is that of a child who has never been born. You rule it out. A long, angry deputation of grandparents is already on the stairs.','lore'],
  compact:['Hear an appeal for refuge','A woman with half a haircut comes in and lays her apron on the desk. You notice that the name of the judge who condemned her is embroidered very delicately on the collar. You keep the apron as evidence and open the back door.','heart'],
  dean:['Collect the service levy','Five’s wage packet is as light as ever. Yours is almost too heavy for an inside pocket.','guile'],
  wreck:['Stand watch at the old gallows','The watch has put up a notice inviting applications for a headsman. Each morning you take it down. Each evening someone comes to put it up again.','wild']
}
export const bellItems={
  scAsh:{name:'Debt ashes',desc:'Black ash in a square of linen. Show it at the Last Court to stand watch.'},
  scDeed:{name:'Charter of St Virga’s',desc:'Six signatures on a blue ribbon. You hold a seat on the appeals bench at the Last Court.'}
}
export function court(c,add){
  const f=c.f
  if(c.at!=='court'||!f.verdict)return
  const [label,line,k]=later[f.verdict]
  add('service',label,{group:'St Virga’s',hours:4,hint:'Once daily. '+(f.verdict==='dean'?8:4)+' coin.',disabled:f.courtPay===c.day?'Already served today.':''},()=>{
    f.courtPay=c.day;c.give('coin',f.verdict==='dean'?8:4);c.xp(k);c.log(line)
  })
  cases.forEach((a,i)=>{
    if(f.heard.includes(i))return
    const kind=f.dockets[i]
    add('call'+i,'Ask after '+a.name,{hours:1,group:'The former prisoners'},()=>{
      f.heard.push(i)
      c.log(kind==='duty'?a.duty:({
        free:[
          'On the door of the printer’s shop is a sign in big letters. GONE FISHING WITH MY BOY. The ink has faded all the way down to yellow.',
          'Thorn has a little stall on the frontier selling sandwiches to people who haven’t time to stop. She sends you one in a waxed envelope.',
          'The twins have turned their talent to the stage. At the curtain call they come on together. For a moment the audience can’t make a sound.'
        ],
        papers:[
          'Sim has found a new register entry he likes the look of. He is going to change his name to match.',
          'The chair that used to be a cook is now running an extremely successful inn at the top of the pass.',
          'An envelope in your own handwriting. “We have taken good care of your name. It now has two medals and a small pension.”'
        ],
        released:[
          'Noll spent his last wages on a set of wooden type for his son. The first thing Sim sets is a missing persons notice for everyone who never made it out.',
          'Thorn took over the school kitchens on her own terms. On her first day she cooked a councillor’s weight in turnips.',
          'The twins are living in adjoining rooms at a lodging house in Lorn. They have knocked a little hole in the wall at pillow height.'
        ]
      })[kind][i])
      if(i===1)c.give('bread',2)
      if(i===2&&kind==='papers')c.give('coin',5)
    })
  })
}
export function bellNote(f){
  if(!f.bell)return ''
  if(f.verdict)return f.heard.length<3?'Ask after the prisoners at the Last Court.':''
  return 'Second bell • '+titles[f.bell]+(f.bell===2&&year(f)<2?' in term two':f.bell===5&&year(f)<3?' in term three':'')+'.'
}
