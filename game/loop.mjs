// Little Sunday. Access lpStation from clock. Exports lpPunch.
// Marks loop:tomorrow, loop:reunion, loop:witness, loop:returned, loop:mercy,
// loop:voice (a recording left for a bereaved family or in the station).
// Local time is an explicit twelve-beat simulation. An actor's tape stores
// intentions. Rebuild its legal moves against the live world on every beat.
// Big Monday, available from clock after a station visit or with the
// continuumTicket. :express helps O, :parcel adds her last drawing.
import {mondayPlaces,mondayItems,monday,mondayScene,stampSunday} from './loop/monday.mjs'
import {intervene,staff} from './loop/staff.mjs'
import mondayTests from './loop/tests.mjs'
const rooms={
 p:['Platform','oybr','Two sets of lamps, one coming up the line and one going down. The enamel sign says LITTLE SUNDAY. On its back, in a child’s hand, is written BIG MONDAY.'],
 o:['Accounts','ph','Through the glass hatch you can see the back of the clerk’s skull. On inspection it is a wig drying on a melon. The clerk has been dead these three years.'],
 h:['Brake house','oy','A flywheel taller than a barn turns in a brick cradle. The instrument above it is graduated in fractions of a human lifetime.'],
 y:['Points','phm','West goes to yesterday. East goes to tomorrow. The short line into the gravel bed seems to go almost exactly to lunch.'],
 m:['Pump well','yb','Morning drips out of a cast iron spout. The waste water runs uphill through a pipe full of small, bewildered trout.'],
 b:['Signal box','pmr','The lamp faces down the white line. A telegraph key has polished a smooth little hollow in the shelf. Behind it are photographs of the last six men to use it. All identical.'],
 r:['Glass roof','pb','A wind that has blown over miles of snow touches your face. Through the panes you can see passengers reading tomorrow’s papers back to front.']
}
const room=id=>rooms[id][0]
const cast={
 V:['Inspector Venn','poooybbbyyop','He wipes his gloves with a cloth before putting the cloth away in his gloves.'],
 I:['Ivo the fitter','hyymmmbbbhhy','He is using an old soldier’s crutch as a pipe wrench.'],
 K:['Fig the runner','ppooooyrrppp','A child in a coal scuttle helmet practices catching a letter between two fingers.'],
 R:['Ro the cook','pphoyypprppp','Every time she reaches into her apron she pulls out another, smaller bun.'],
 P:['Pearl of the Watch','pooyhpyopppp','A red silk cord runs from her whistle to the mouth of the dog asleep in her satchel.']
}
const tools={line:'lifeline', fuse:'lamp fuse', die:'dispatch seal'}
const schedule={
  8:'Pit fills',9:'Accounts fire',10:'Intake opens',11:'Practice whistle',12:'Fuse inspection',
  13:'Roof gust',14:'Luggage gate',15:'Points inspection',16:'Both trains',17:'Last dispatch'
}
const facts={
  run:'At 16 hold white in the box with a working lamp or flag from the roof. Brake red with two hands in the brake house or divert it at Points. Stopping either prevents collision.',
  water:'Shut the intake at the pump by 08 to save the pit and Ivo. A lifeline in the well by 10 or a job elsewhere can also save Ivo. If the pit floods, close the intake by 10 and start the sump pump by 14.',
  fire:'Venn burns Accounts at 09, strips the lamp at 12 and resets the points at 15. Distract him from the platform for three beats, arrest him or bring news of Edie.',
  name:'Edie Venn was levied as a soldier. Show Venn the register or learn her hospital name from Ro at 11 or later.',
  ledger:'Copy the levy roll in Accounts before it burns. Show Pearl a copy and cite the oil trick for an arrest. File a copy in the box for a public inquiry.',
  oil:'Venn hides lamp oil in the melon under the clerk’s wig. Pearl needs a fresh copy of the roll as well as this tip.',
  brake:'Prime the brake before 16. Two people pull at 16. Ivo can supply one, so can another you. A third hand can prime it on the same beat.',
  flag:'Three shorts, a long and a flutter. At 16 you can signal white by hand on the roof.',
  gust:'Fig goes over the roof at 13. Rig the lifeline there, send Fig on an errand or ask Ro to fetch the child.',
  code:'The red cargo consists of hours docked from soldiers. With a roll, red held at the brake and a working lamp, key in NEST at 17 in the box.',
  drain:'The culvert joins Accounts to the pump and the brake house to the signal box. Walk either way in a single beat.',
  bell:'Two simultaneous blows at 11, roof and pump, during the practice whistle. The old service lift hears a third and opens its doors on the platform.',
  edie:'Edie rides the lift between the two oncoming trains. Tell her father Teacup. Call the lift at 11 and lead Edie out at 12–15. Win Venn over to bring them together.',
  ferries:'Ro can lead the passengers out if warned on the platform before 14. Rescuing the people alone leaves a choice about closing the line.'
}
const local=t=>String(t).padStart(2,'0')+':00'
const actor=(n)=>({n,pos:'p',bag:[]})
function dawn(f){
  f.day++
  f.live=actor(0)
  f.replay=f.tapes.filter(t=>!t.off).map(t=>actor(t.day))
  f.log=[]
  f.report=''
  f.panel=''
  f.s={t:6,delay:0,items:{line:'y',fuse:'h',die:'o'},lamp:true,aliveI:true,aliveK:true,hand:0}
}
function loc(s,k,t=s.t){
  if(k==='V'){
    if(s.caught) return 'o'
    if(s.ally) return 'p'
    if(t<s.delay) return 'p'
  }
  if(k==='I'){
    if(!s.aliveI) return ''
    if(s.helper) return 'h'
  }
  if(k==='K'){
    if(!s.aliveK) return ''
    if(s.sent) return 'b'
    if(s.fetch) return 'p'
  }
  if(k==='R'&&s.evac) return 'p'
  if(k==='P'&&s.caught) return 'o'
  return cast[k][1][t-6]
}
function learn(f,key){
  if(f.knows[key]) return ''
  f.knows[key]=true
  return ' Recorded in the timetable. '+facts[key]
}
const danger=s=>!s.caught&&!s.ally&&s.t>=s.delay
const holder=a=>a.n?'Day '+a.n:'You'
const title=t=>t.day+' · '+t.label
const tapeFor=(f,n)=>f.tapes.find(t=>t.day===n)
const plan=(f,a)=>tapeFor(f,a.n).moves[f.s.t-6]
const alive=(s,k)=>k==='K'?s.aliveK:k==='I'?s.aliveI:true
const canSee=(s,k,p)=>alive(s,k)&&loc(s,k)===p

// All costs belong to the actor, except station machinery and knowledge.
// The incoming traveler always acts first. Older reels then run in order.
// Expertise is checked at the time of recording. Playback inherits just
// that action's training, never ownership of a present-day inventory item.
function training(c){
  const list=[]
  if(c.done('study:survey')||c.rank('wild')>=4&&c.trait('sight')>=2)list.push('route')
  if(c.done('study:law')||c.rank('guile')>=4&&c.trait('speech')>=2)list.push('law')
  if(c.done('study:tide')||c.trait('sail')>=3)list.push('pipe')
  if(c.done('study:ward')||c.rank('heart')>=4&&c.trait('warmth')>=1)list.push('ward')
  if(c.done('study:assay')||c.rank('craft')>=4&&c.trait('might')>=2)list.push('smith')
  if(c.done('study:star')||c.rank('lore')>=5&&c.trait('focus')>=2)list.push('hour')
  return list
}
function options(f,a,trained=[]){
  const out=[], {s,knows:w}=f, {pos:p,bag}=a, {t}=s
  const now=(k)=>canSee(s,k,p)
  const add=(id,label,hint,run,why='',group='Intervene')=>out.push({id,label,hint,run,why,group})
  const know=(key,story)=>story+learn(f,key)
  const use=id=>bag.splice(bag.indexOf(id),1)
  const no=id=>!bag.includes(id)?'Carry the '+tools[id]+'.':''
  const at=(k)=>cast[k][0]
  const talk=(k,id,label,hint,run,why='')=>add(id,label,hint,run,why,at(k))
  const q=(k,key,text)=>{
    talk(k,'ask'+k,'Talk to '+at(k),cast[k][2],()=>know(key,text))
    if(k==='I'||k==='K')out.at(-1).voice=text.slice(0,text.lastIndexOf('”')+1)
  }
  const extra={o:'m',m:'o',b:'h',h:'b'}
  for(const dest of rooms[p][1]+(w.drain&&extra[p]||'')){
    const who=Object.keys(cast).filter(k=>t<17&&loc(s,k,t+1)===dest).map(at)
    add('walk'+dest,'Walk to '+room(dest),who.length?'Expected next beat · '+who.join(', '):rooms[dest][2],()=>{
      a.pos=dest; return 'Arrive at '+room(dest)+'.'
    },'','Station')
  }
  add('stay','Stay here for one beat','Let the other versions of you take their turns.',()=>({
    p:'A pair of swallows chases a crumb along the platform.',o:'The clock over the hatch ticks every other second.',h:'A copper tooth comes round again. Somebody has painted a smile on it.',y:'The ballast cracks and shifts under your feet.',m:'The trout look hopefully up the pipes.',b:'A scrap of news comes down the wire. Rain in the old capital.',r:'Below you, a lady turns a page. She has remarkably neat hair.'
  })[p],'','Station')
  if(s.lost) return [{id:'stay',label:'Wait in the shelter',hint:'See the day out.',group:'Station',run:()=>'Someone is counting the survivors again.'}]
  if(trained.includes('route')&&['y','r'].includes(p)){
    const dest=p==='y'?'r':'y'
    add('walk'+dest,'Cross the truss to '+room(dest),'Read the survey marks. One beat on the service truss.',()=>{
      a.pos=dest;return 'Old iron stairs lead down behind the semaphore. You reach '+room(dest)+' before the next change of shift.'
    },'','Station')
  }
  if(trained.includes('law')&&p==='o'&&!s.fire&&!s.roll) add('writ','Obtain a certified stay','Copy the roll and prevent the fire in one beat. Venn remains free.',()=>{
    s.roll=true;s.wet=true
    return know('oil','You apply the court seal across the drawer. Venn puts the bottle of red oil back under his coat and insists on witnessing the copy.')
  },'','Professional practice')
  if(trained.includes('pipe')&&p==='b'&&!s.closed&&t<=10) add('stopcock','Reverse the drain from the signal box','Shut the intake remotely. By 08 this also saves the siding.',()=>{
    s.closed=true;return know('water','The speaking tube carries a deep knock like a door going shut. Across the yard the waste wheel stops.')
  },'','Professional practice')
  if(trained.includes('ward')&&p==='p'&&t<=13&&!s.fetch&&!s.sent) add('runner','Put Fig on the relief list','Assign a reserved place with Ro on the platform.',()=>{
    s.fetch=true;return know('gust','The relief list is the only list from which management cannot take names for the roof. Ro folds it and puts it in the breast of her dress. Fig volunteers to run one parcel through the station tubes.')
  },'','Professional practice')
  if(trained.includes('smith')&&p==='h'&&t<16&&!s.ready) add('caliper','Fit an extension to the brake','Prime the brake. A single pull now suffices at 16.',()=>{
    s.lever=true;s.ready=true;return know('brake','You measure a spare axle and seat its tapered end in the yoke. Twice the arm, half the pull. There is barely room in the shed for the other end.')
  },'','Professional practice')
  if(trained.includes('hour')&&['m','r'].includes(p)&&t===10) add('timed','Set a timed service bell','Wind the local bell to ring by itself on beat 11. You still need a second bell.',()=>{
    s.timer=p;return know('bell','You set the striker a little early to allow for the length of the wire.')
  },'','Professional practice')
  for(const [id,label] of Object.entries(tools)){
    if(s.items[id]===p) add('take'+id,'Take the '+label,({line:'Secure the well or the roof.',fuse:'Repair the signal after sabotage.',die:'Authorize an evacuation or send a certified errand.'})[id],()=>{
      bag.push(id); s.items[id]=''; return 'The '+label+' goes into your coat.'
    },'','Station stores')
    if(bag.includes(id)) add('drop'+id,'Leave the '+label,'A later version of you can pick this up here.',()=>{
      use(id); s.items[id]=p; return 'The '+label+' waits at '+room(p)+'.'
    },'','Station stores')
  }
  if(now('V')){
    if(s.caught) q('V','code','“The key word was my idea. NEST. For the night nurse, who kept our girl in a drawer in the premature ward.” Pearl offers him a handkerchief.')
    else if(s.ally) q('V','bell','“They used to put sick children in a lift on the centre line. You could ring for it during whistle practice. From two floors at once.”')
    else {
      q('V','name',t<9?'“I have a daughter with the Twenty-Eighth. Her mother was a nurse. Edie did the same work without a wage until they gave her a rifle.”':'“If you find a young woman’s watch with a picture of a little black dog behind the lid, I should be grateful if you would turn it in.”')
      talk('V','appeal','Ask Venn to stand down','Stop his rounds for the rest of today. He will help anyone who turns up at the lift.',()=>{
        s.ally=true
        return know('bell','“Teacup?” A flush rises to the roots of his hair. “The paymaster swore there would be nobody alive on the line when we put the two engines through each other. He swore on my little girl’s grave.”')
      },!s.roll&&!w.edie?'Copy the roll today or learn Edie’s hospital name.':'')
    }
  }
  if(now('I')){
    q('I',p==='m'?'drain':'brake',p==='m'?'“Mind that grate. It goes straight to the office privy. The other pipe takes the wire into the brake house.”':'“Emergency brake takes two people. Mr Venn says we’ll have a second fitter as soon as the war’s over.” He shows you how to oil the jaws and set the pawl.')
    if(!s.helper&&t<=15) talk('I','helper','Assign Ivo to the brake','He stays in the brake house and supplies one pull at 16.',()=>{
      s.helper=true
      return know('water','Ivo stamps off. “You’ll have to mind the intake yourself, then. Very sharp, the edge on that paddle.”')
    },!w.brake&&!bag.includes('die')?'Learn the brake drill first, or carry the seal.':'')
  }
  if(now('K')){
    if(p==='r') q('K','bell','“Sometimes I get on the roof and ring the bell. I think somebody rings back. Listen at eleven.”')
    else if(s.sent) q('K','flag','“I copied the flag code off the back of the box door. Helps me with my spelling.”')
    else if(s.fetch) q('K','flag','“I’m staying down here. You can see the flags just as well in the puddles. Only you’ve got to read them upside down.”')
    else q('K','gust','“I’m going up on the roof after lunch. It’s the only place they can’t find me. Do you think the wind could take a whole person?”')
    // Move the object on the shared floor. An earlier self can pick it up
    // later in this same beat, or miss a planned pickup at the old location.
    if(s.fetch&&!s.parcel&&t<=16)for(const [id,label] of Object.entries(tools)){
      const src=s.items[id]
      if(!src||src===p)continue
      talk('K','tube'+id,'Have Fig call for the '+label,'From '+room(src)+' to the platform floor immediately. One parcel per day. Anyone here can take it.',()=>{
        s.parcel=id;s.items[id]=p
        return 'Fig whistles down a tube marked '+room(src)+'. A brass cylinder shoots into the basket and splits neatly in half. The '+label+' lands on the platform. “That was my last penny,” says Fig. “Mind you use it.”'
      })
    }
    if(!s.sent&&!s.fetch&&t<=13) talk('K','send','Give Fig a sealed telegram','Keep Fig in the box. At 16 the child can hold a working signal.',()=>{
      s.sent=true
      return know('flag','Fig runs off, counting the short and long strokes of the white train’s call on the buttons of a sleeve.')
    },f.pass?'':no('die'))
  }
  if(now('R')){
    q('R',t>=11?'edie':'ferries',t>=11?'“Did a stint in the field hospital. The little girl with the broken leg used to drink from the spout of the pot. We called her Teacup. Saw her go by in the lift just this morning.”':'“When there’s a fire we go out by the luggage road. I know the way. The guard ties the gates at two.”')
    if(!s.sent&&!s.fetch&&s.aliveK&&t<=13) talk('R','fetch','Ask Ro to bring Fig downstairs','Take Fig off the roof schedule. The child will stay on the platform.',()=>{
      s.fetch=true; return 'Ro cups her hands. The shout carries from one end of the station to the other. A small, indignant shout comes back. “Well, let me work the parcel tubes then!” Fig can call one loose supply to the platform.'
    },!w.gust?'Find out what Fig plans to do.':'')
    if(p==='p'&&!s.evac&&t<14) talk('R','evac','Lead the passengers out','Ro can clear the hall before the trains meet. Neither train has a crew.',()=>{
      s.evac=true; return 'Ro hands out buns. The last bun is for a man who wanted to go back for his dog. It turns out the dog was first in line.'
    },!w.run&&!bag.includes('die')&&!f.pass?'See the danger for yourself first or bring the seal.':'')
  }
  if(now('P')){
    if(s.caught) q('P','fire','Pearl empties the inspector’s pockets. Red lamp oil. A little pair of fuse pullers. A square key for the points.')
    else {
      q('P','ledger','“Not one widow’s had a letter from the Twenty-Eighth in two years. If you can show me they’ve been drawing pay and tell me how the books keep catching fire, I’ll take the man in myself.”')
      talk('P','arrest','Have Venn taken into custody','Pearl brings him to Accounts for the rest of the day. Prevents future sabotage.',()=>{
        s.caught=true; s.ally=false; return know('fire','Pearl blows her whistle. Long before the dog wakes, Venn comes along with his hands out. “You don’t suppose there’s a chance of seeing the little one?”')
      },!s.roll?'Copy the roll today.':!w.oil?'Learn how the fires start.':'')
    }
  }
  if(p==='o'){
    if(!s.fire){
      if(!s.roll) add('roll','Copy the levy roll','Keep a copy for this day, even if Accounts burns.',()=>{
        s.roll=true
        return know('edie','Every recruit in the Twenty-Eighth has signed for a full twenty-four hours a day. Every last one has received twenty. Under the column for arrears, a child’s nickname in a man’s unsteady hand. EDIE VENN, TEACUP. Passengers in medical lift, one.')
      })
      add('wig','Look under the clerk’s wig','Inspect the prop on the sill.',()=>know('oil','The melon is hollow. A wick stitched into the parting runs down to half a pint of red lamp oil.'))
      if(!s.wet&&t<=9) add('soak','Drench the account books','Stop the fire. The carbon sheet will stay legible.',()=>{
        s.wet=true; return 'The ink runs straight through the desk. The carbon letters on the press sheet come up dark and fine.'
      })
    }else add('ashes','Sift the wet ash','Look for the cause of the fire.',()=>know('oil','In the rubble lies a strand of false hair, a badly cooked melon and a little pool of red lamp oil.'))
    add('cable','Read the payroll cipher','Find the recall signal for a payroll in transit.',()=>know('code','A sheet of tin, nailed neatly to the back of the door. IN CASE OF ERRONEOUS DEDUCTION WIRE NEST. KEEP LINE CLEAR WHILE HOURS RETURN TO OWNERS.'))
  }
  if(p==='p'){
    if(!s.ally&&!s.caught&&t<=15) add('delay','Page Venn to lost property','Interrupt his round now and for the next two beats. Can be repeated.',()=>{
      s.delay=t+3; return '“A parcel for the inspector. Would the inspector please attend.” Venn will be here through '+local(t+2)+'.'
    })
    if(t<=16) add('chart','Study the train diagram','Read the approach times and ways of stopping the trains.',()=>know('run','The black lines on the diagram end in a small red star. Someone has sketched a smiling face on the star.'))
    if(s.lift&&!s.edie&&t<=15) add('rescue','Take the girl out of the lift','Get Edie off the line before the cables cross.',()=>{
      s.edie=true
      return know('edie','She is very much alive, very cross and very heavy. She is clutching a hospital teapot so firmly that you have to let her bring it.')
    })
  }
  if(p==='m'){
    if(!s.closed&&t<=10) add('close','Shut the intake','Protect the fitter. Do it by 08 to keep the gravel bed dry too.',()=>{
      s.closed=true
      return know('water',s.flood?'The last of the water backs up in the vent. The pit is still a lake.':'The handle makes one last turn. A thousand thirsty little mouths close in the iron.')
    })
    if(t<=10&&!s.well&&!s.closed) add('well','Rig the well lifeline','Save Ivo even if the sluice runs.',()=>{
      use('line'); s.well=true; return 'You tie the running end to a brass ring in the wall. The ring has nearly parted from long use.'
    },no('line'))
    if(s.flood&&!s.pumping&&t<15) add('drain','Run the sump pump','Dry gravel at '+local(t+2)+', before trains move. The intake must be closed.',()=>{
      s.pumping=t+2; return 'The pump strikes up a lively trot. The level will fall by the end of '+local(s.pumping)+'.'
    },s.closed?'':t<=10?'Close the intake first.':'The intake wheel is submerged after 10.')
    add('pipes','Explore the maintenance tunnels','Learn faster routes for this day and all the rest.',()=>know('drain','You emerge in a lavatory. There is a notice affixed to the door asking explorers to knock.'))
    if(f.school&&s.flood) add('light','Lift the water out by its weight','Use the School of Cases to empty the pit in one beat.',()=>{
      s.flood=false; s.pumping=0
      return 'Dun from water to bedrock, Um. The whole rectangular slab of water rises above the tracks and drifts off in the direction of the sea.'
    })
  }
  if(p==='r'){
    if(!s.net&&t<=13) add('net','String a line across the glass','Catch Fig in the gust at 13.',()=>{
      use('line'); s.net=true; return 'A barrier at child height. Hard to see against the sky until you festoon it with loose paper.'
    },no('line'))
    add('flags','Read the storm pennants','Memorize the emergency flag code.',()=>know('flag','Three short tails and one long. A shredded bit of muslin on the end. You practice with the cuffs of your coat.'))
    if(t===16) add('flag','Flag down the white train','Works even if the signal is dark.',()=>{
      s.flag=true; return 'Three short, one long, flutter. The dot of white fire at the end of the world winks at you.'
    },w.flag?'':'Read the storm pennants first.')
  }
  if(['r','m'].includes(p)&&t<=11) add('strike','Strike the service bell','At 11 ring both the roof and well bells together.',()=>{
    s['chime'+p]=t
    return know('bell','A stroke like the inside of an enormous spoon. The words WHISTLE ONLY are stamped into the handle.')
  })
  if(p==='y'){
    if(t<=16) add('divert','Set the points for the gravel bed','A dry bed will catch red at 16. A flooded bed will wreck red and wash out the line.',()=>{
      s.divert=true; return 'The rail slips neatly against its mate. The white pebbles alongside the track jump to attention.'
    },s.divert?'Already set for the pit.':'')
    if(s.divert&&!s.lock&&t<=15) add('lock','Jam the lever with the seal','Block Venn’s last inspection. The seal stays in the mechanism.',()=>{
      use('die'); s.lock=true; return 'You wedge the soft brass deep under the catch. No force short of a crowbar will get it out of there.'
    },no('die'))
    if(t<=16&&s.divert&&!s.lock) add('straight','Restore the main line','Avoid a flooded bed or let the trains meet on the platform.',()=>{
      s.divert=false; return 'The west road points dead ahead.'
    })
    add('survey','Trace the pipes to the gravel bed','Learn how the pit fills.',()=>know('water','Even the overflow pipe has an overflow pipe. The big one points straight at the end of the siding.'))
  }
  if(p==='h'){
    if(!s.ready&&t<=16) add('prime','Prime the flywheel brake','Ready it before the pull at 16. A second person can prime while others pull.',()=>{
      s.ready=true; return 'A bead of oil on each of the teeth. A twist to the ratchet. The jaws of the brake part expectantly.'
    },!w.brake?'Ask Ivo about the brake or read the brass plate.':'')
    add('plate','Read the brass plate','Learn the brake drill.',()=>know('brake','A pair of stick figures, both in top hats, operating the brake. Both hats fly off in the final illustration.'))
    if(t===16) add('pull','Haul on the emergency brake','Two people must pull at 16. Ivo counts if assigned. A primed brake takes precedence over diversion.',()=>{
      s.hand++; return 'You put your whole weight on the yoke. You can feel something massive on the far end.'
    })
    if(t===16&&f.graduate) add('heavy','Give the brake your weight twice','A graduate of the School of Cases can pull alone. Still needs priming.',()=>{
      s.hand+=2
      return 'Dun from flywheel to lever, Is. The lever leaps out of your hand, hits the floor and buries itself to the hilt.'
    })
  }
  if(p==='b'){
    if(!s.lamp&&t<=17) add('repair','Replace the stripped fuse','Relight the signal and restore the telegraph.',()=>{
      use('fuse'); s.lamp=true; return 'One by one the little bulbs wake up. There is a frantic gabbling from the telegraph.'
    },no('fuse'))
    if(!s.lamp&&f.school) add('magic','Move heat into the lamp','A School of Cases pupil can restore the signal and wire without a fuse.',()=>{
      s.lamp=true; return 'Ash from rails to lamp, Et. Light spills out of the empty socket. The wire starts talking.'
    })
    if(!s.filed&&s.roll) add('file','File the roll with the magistrate','Send a legible copy before the line closes. Enough to investigate the theft even if Venn escapes.',()=>{
      s.filed=true; return 'You send the roll by wire. The receipt comes in the hand of an overworked woman who has seen everything. Halfway down the list the hand begins to tremble.'
    },s.lamp?'':'Restore the signal circuit.')
    if(t===16) add('beam','Hold white at the signal','Requires a working lamp by the end of this beat.',()=>{
      s.beam=true; return 'You pull the white handle down until it bites. The lever tries to kick itself out of your hand.'
    })
    if(t===17&&s.red==='held') add('return','Wire NEST to the red payroll','Restore the soldiers’ stolen hours. This will empty the cargo.',()=>{
      s.cargo='home'
      return 'One tiny click for each hour. The key goes on for what feels like years. In one hundred and forty field hospitals an orderly sits down very suddenly.'
    },s.cargo?'The hours are spent.':!w.code?'Read the cipher in Accounts.':!s.roll?'Copy the roll in Accounts.':!s.lamp?'Restore the circuit first.':'')
    add('press','Read the discarded circulars','Learn of the scheduled inspections.',()=>know('fire','Hatch at nine. Lamps at noon. Points at three. A second slip reads DISPENSE WITH USUAL WITNESSES.'))
  }
  if(t===17&&p==='h'&&s.red==='held'&&!s.cargo) add('steal','Pocket the payroll vial','Keep the stolen hours if you accept this day. Soldiers lose their chance of repayment.',()=>{
    s.cargo='stolen'; return 'The cylinder fits in the palm of your hand. A voice on the other side of the glass is counting out loud in the dark.'
  })
  return out
}

function events(c){
  const f=c.f, s=f.s, t=s.t
  const news=(text,key)=>c.log(local(t)+' · '+text+(key?learn(f,key):''))
  // The last possible pump stroke and the arrival of red share a beat.
  if(s.pumping&&s.pumping<=t){
    s.flood=false; s.pumping=0
    news('The pump spits a last mouthful of pebbles. The gravel bed is dry.')
  }
  switch(t){
    case 6: news('Two engine whistles. One note rises into the morning and the other falls away into yesterday.');break
    case 7: news('A dog wakes up in Pearl’s bag and registers a formal objection to the state of the railways.');break
    case 8:
      s.flood=!s.closed
      news(s.flood?'A cold wave rolls down the gravel siding. The bed is under water.':'The intake wheel gives a dry little cough. The gravel bed stays dry.','water');break
    case 9:
      if(danger(s)){
        s.fire=!s.wet
        news(s.fire?'Accounts goes up in a quick, almost bashful flame. Every name in the register burns.':'Smoke rises from the clerk’s wig. A very wet book puts a stop to it.','fire')
      } else news('The inspector misses his round. In Accounts the melon continues to dry.')
      break
    case 10:
      s.aliveI=!!(s.closed||s.well||s.helper)
      if(!s.aliveI) news('The intake takes Ivo. A red wool hat turns slowly in the foam. The stationmaster’s dog howls until its voice breaks.','water')
      else news(s.helper?'From the safety of the brake house Ivo watches the sluice paddle fall.':s.closed?'In the dry well Ivo catches a trout and puts it in a jar for his son.':'The line snaps tight. Ivo climbs out of the well and lies still for a long time.')
      break
    case 11:
      s.lift=(s.chimer===11||s.timer==='r')&&(s.chimem===11||s.timer==='m')
      news(s.lift?'A glass lift pushed up on a pillar of steam. There is a girl inside in a hospital gown. Get her out on the platform by 15.':'The practice whistle rises. In the space between the trains a little glass box slides by, occupied by a single girl.',s.lift?'edie':'bell')
      break
    case 12:
      if(danger(s)){
        s.lamp=false; news('With the ease of daily practice Venn slips the fuse into a little leather pouch. The signal goes dark.','fire')
      }else news('No inspection. The white signal shines steadily.')
      break
    case 13:
      s.aliveK=!!(s.net||s.sent||s.fetch)
      if(!s.aliveK) news('A gust breaks over the roof and the child goes over the side. Somebody holds a coat up between the body and the waiting room.','gust')
      else news(s.net&&!s.fetch&&!s.sent?'Fig goes down like a ninepin on the taut rope. A very small voice from the roof calls for a ladder.':'The wind lifts six panes of glass. There is nobody up there to see it happen.')
      break
    case 14: news(s.evac?'The last of the passengers clears the luggage road before the gate swings shut.':'The luggage gate closes with forty passengers still inside.','ferries');break
    case 15:
      if(danger(s)&&s.divert&&!s.lock){
        s.divert=false; news('Venn straightens the points for the main line. His pocket watch clicks shut.','fire')
      }else news('The rails start to sing. Next beat, stop at least one train.','run')
      break
    case 16:{
      const hands=s.hand+(s.helper?1:0)+(s.lever?1:0)
      s.red=s.ready&&hands>=2?'held':s.divert?s.flood?'wreck':'pit':'through'
      s.white=s.flag||((s.sent||s.beam)&&s.lamp)?'held':'through'
      s.crash=s.white==='through'&&s.red==='through'
      s.lost=s.crash||s.red==='wreck'
      const red={
        held:'The flywheel glows orange. Red comes to rest six inches from the edge of the platform.',
        wreck:'Red drives straight into the flooded siding. A wave of broken stone takes out the station wall.',
        pit:'Red digs itself into the dry gravel like an old dog settling down for the night.',
        through:'Red tears through on the main line.'
      }
      news(red[s.red]+' '+(s.crash?'The white engine goes through the red one like a gloved hand through a cobweb. You have just enough time to see all forty windows go bright.':s.white==='held'?'On the far side of the signal white stops and lets out one long, soft sigh.':'White rushes east into tomorrow.')+(s.red==='held'?' One beat left to recall the payroll from the signal box.':''),'run')
      break
    }
    case 17: news('The hands catch on the stroke of six. All along the line the evening birds open their beaks and wait.');break
  }
}
function missed(f,ghost,m,alt){
  if(ghost.pos!==m.p)return 'Expected at '+room(m.p)+'.'
  if(alt?.why)return alt.why
  if(m.id.startsWith('take')){
    const tool=m.id.slice(4)
    const owner=[f.live,...f.replay].find(a=>a.bag.includes(tool))
    if(owner)return holder(owner)+(owner.n?' has':' have')+' the '+tools[tool]+'.'
    if(f.s.items[tool])return 'The '+tools[tool]+' is at '+room(f.s.items[tool])+'.'
    return 'The '+tools[tool]+' has been used.'
  }
  return 'Conditions have changed.'
}
function beat(c,id){
  const f=c.f, s=f.s, a=f.live
  const kit=training(c)
  const choice=options(f,a,kit).find(x=>x.id===id)
  f.log.push({id,p:a.pos,label:choice.label,...(choice.voice?{voice:choice.voice}:{}),...(kit.length?{kit}:{})})
  const before=Object.keys(f.knows).length
  c.log(local(s.t)+' · '+choice.run())
  const lines=[]
  for(const ghost of f.replay){
    const m=plan(f,ghost)
    if(!m) continue
    const alt=options(f,ghost,m.kit).find(x=>x.id===m.id)
    const prefix=holder(ghost)+' · '+room(ghost.pos)+' · '+m.label
    if(!alt||alt.why||ghost.pos!==m.p&&!m.id.startsWith('walk')){
      const reason=missed(f,ghost,m,alt)
      ;(ghost.failed??={})[s.t]=reason
      lines.push(prefix+' — missed. '+reason)
      f.misses++
    }else{
      alt.run()
      if(m.id!=='stay') lines.push(prefix+'.')
    }
  }
  if(lines.length) c.log(lines.join('\n'))
  intervene(c)
  events(c)
  if(Object.keys(f.knows).length>before) c.xp('lore')
  s.t++
  f.panel=''
  if(s.t===18){
    f.report=report(s)
    c.log(f.report)
  }
}
function report(s,payroll){
  const people=[
    s.aliveK?'Fig safe':'Fig lost on the roof',s.aliveI?'Ivo safe':'Ivo lost in the well',
    s.edie?(s.ally?'Edie reunited with Venn':'Edie safe in the shelter'):'Edie gone with the lift',
    s.filed?'roll filed':s.caught?'inspector detained':'no public evidence',
    s.cargo==='home'?'hours restored':s.cargo==='stolen'?payroll||'payroll in your pocket':'hours outstanding'
  ]
  const line=s.lost?(s.evac?'Forty people out by the luggage road. Station destroyed.':'Station destroyed with forty people inside.'):'Station intact. Forty people safe.'
  return line+' '+people.join(' · ')+'.'
}
function resume(c){
  const f=c.f
  f.school=c.done('words:student')
  f.graduate=c.done('words:graduate')
  if(!f.day) dawn(f)
  c.move('lpStation')
  c.log(f.day===1&&f.s.t===6?'An inspector punches a hole through your ticket and the palm of your hand. No blood. Through the hole you can see yourself buying a ticket. “It’s the last day on this line. If anything goes wrong, keep the counterfoil.”':'You put your palm up to the light. Little Sunday comes back into focus.')
}
function reset(c,record){
  const f=c.f
  if(record){
    const task=f.log.slice().reverse().find(m=>!m.id.startsWith('walk')&&m.id!=='stay')
    f.tapes.push({day:f.day,label:task?.label||'Walk the station',moves:f.log})
  }
  dawn(f)
  c.log((record?'A paper strip curls out of the ticket punch.':'Your last passage through the day dissolves.')+' Six in the morning. '+(f.replay.length?'At the gate, '+f.replay.length+' other ticket holders rub the palms of their hands.':'You are the only one at the gate.'))
}
function settle(c){
  const f=c.f,s=f.s
  stampSunday(f)
  f.end=s.lost?'mercy':'tomorrow'
  c.move('clock')
  c.mark(f.end,s.lost?'Closed Little Sunday after the last evacuation':'Gave Little Sunday a tomorrow')
  c.give('lpPunch'); c.xp('lore',3); c.give('coin',s.lost?6:14)
  c.log(s.lost?'You turn the brass sign face to the wall. The people on the luggage road begin a long walk home. They take it in turns to carry the dog. On the very last mile the dog walks.':'For the first time in living memory, the little hand moves beyond six. A confused station attendant comes out to light the lamps. Somebody applauds. He takes off his hat and does the next lamp with a flourish.')
  if(s.filed||s.caught){
    c.mark('witness','Brought the stolen payroll to inquiry')
    c.xp('guile',2)
    c.log(s.caught?'Venn testifies for nineteen days. On the twentieth, the paymaster fails to appear. Pearl’s dog has his scent.':'In the morning the magistrate takes delivery of a very large parcel of punched paper. By nightfall the pay office is surrounded.')
  }
  if(s.edie&&s.ally){
    c.mark('reunion','Brought Edie Venn out of the space between trains')
    c.xp('heart',3)
    c.log('“You got fat,” says Edie. Venn sits down on his case. He had thought he would immediately recognize her voice. Instead it takes him the best part of the evening.')
  }
  if(s.cargo==='home'){
    c.mark('returned','Gave the Twenty-Eighth their missing hours')
    c.xp('heart',3)
    c.log('All over the country children come downstairs in the small hours and find a parent who was too tired to play now quite willing to do so.')
  }
  if(s.cargo==='stolen'){ c.give('lpHours'); c.log('The vial ticks in your pocket. There is enough time in it to learn a trade.') }
  if(!s.aliveK||!s.aliveI) c.log('Ro brings a pot of paste and a black-edged card to the wall of the station at the Meridian. She writes '+[!s.aliveI&&'Ivo',!s.aliveK&&'Fig'].filter(Boolean).join(' and ')+' in her careful school hand.')
  c.log('The inspector’s punch comes away in your hand. You can travel between the Meridian and Saint Orra’s Keep.'+(s.aliveK&&s.aliveI?' Fig and Ivo have a proposal for you at the Meridian.':''))
  // The punch can recover speech from saved strips, including muted ones.
  // Keep exactly what was said on the recorded day, even if a ghost missed it.
  f.echoes={}
  for(const tape of f.tapes)for(const m of tape.moves){
    if(!m.voice)continue
    const k=m.id.slice(3)
    if(!alive(s,k))f.echoes[k]={day:tape.day,text:m.voice}
  }
  if(Object.keys(f.echoes).length)c.log('A strip catches in the punch. Under the rattle of the wheels you hear someone who didn’t come home. Ro can play it back at the Meridian.')
  f.tapes=[]; f.log=[]; f.replay=[]
}
function timeline(f){
  const s=f.s
  const line=(k)=>cast[k][0]+' · '+Array.from({length:18-s.t},(_,n)=>{
    const t=s.t+n,p=loc(s,k,t)
    return p&&(!n||p!==loc(s,k,t-1))?local(t)+' '+room(p):''
  }).filter(Boolean).join(' → ')
  return ['Current plans, before accidents and new orders.',...Object.keys(cast).filter(k=>alive(s,k)).map(line),Object.entries(schedule).filter(([h])=>Number(h)>=s.t).map(([h,e])=>local(h)+' '+e).join(' · ')].join('\n\n')
}
function status(f){
  const s=f.s,a=f.live,p=a.pos
  const here=Object.keys(cast).filter(k=>canSee(s,k,p)).map(k=>cast[k][0]+(k==='V'&&s.caught?' (in custody)':k==='V'&&s.ally?' (cooperating)':''))
  const items=Object.keys(tools).filter(k=>s.items[k]===p).map(k=>tools[k])
  const other=f.replay.map(g=>{
    const step=plan(f,g)
    return step?holder(g)+' at '+room(g.pos)+' → '+step.label:''
  }).filter(Boolean)
  const parts=[
    ['Ivo',s.aliveI?s.helper?'on brake':'on duty':'lost'],
    ['Fig',s.aliveK?s.sent?'on signal':s.fetch?'safe':'on duty':'lost'],
    ['Venn',s.caught?'detained':s.ally?'allied':s.delay>s.t?'paged':'on duty'],
    ['pit',s.pumping?'draining until '+local(s.pumping):s.flood?'wet':'dry'],['points',s.divert?'divert':'straight'],['lamp',s.lamp?'lit':'out'],
    ['brake',s.lever?'extended':s.ready?'primed':'unset']
  ]
  return [
    'Day '+f.day+' · '+local(s.t)+' · '+room(p)+(schedule[s.t]?' · '+schedule[s.t]:''),
    rooms[p][2],
    [here.length&&'Here · '+here.join(', '),items.length&&'Available · '+items.join(', '),a.bag.length&&'Carrying · '+a.bag.map(i=>tools[i]).join(', ')].filter(Boolean).join('\n'),
    parts.map(([k,v])=>k+' '+v).join(' · '),
    other.length?'Also acting now\n'+other.join('\n'):'',
    s.t===17?s.lost?'The station is lost. Your last beat is in the shelter.':s.red==='held'?'Red stopped. The payroll is within reach.':'One beat left to make changes.':''
  ].filter(Boolean).join('\n\n')
}
function playback(f){
  const reel=(label,steps,failed={})=>label+'\n'+steps.map((m,n)=>local(n+6)+' '+room(m.p)+' · '+m.label+(m.voice?' · voice kept':'')+
    (failed[n+6]?' — missed. '+failed[n+6]:'')).join('\n')
  return ['The present acts first, then the older days in order. Each tries the original action with its own tools. Missed actions cost a beat. Walking can put a lost self back on course. Set playback at 06:00.',...f.tapes.map(t=>reel('Day '+title(t)+(t.off?' (muted)':''),t.moves,f.replay.find(g=>g.n===t.day)?.failed)),f.log.length?reel('Today',f.log):''].filter(Boolean).join('\n\n')
}
function controls(c,add){
  const f=c.f,s=f.s
  const menu=(id,label,run,hint='',disabled='',group='Counterfoil')=>add(id,label,{hours:0,hint,disabled,group},run)
  const close=()=>{f.panel='';c.log('You fold the counterfoil along the dotted line.')}
  if(f.panel){
    menu('close','Fold the counterfoil',close)
    if(f.panel==='reels') for(const t of f.tapes){
      if(s.t===6) menu('toggle'+t.day,(t.off?'Play day ':'Mute day ')+title(t),()=>{
        t.off=!t.off; f.replay=f.tapes.filter(r=>!r.off).map(r=>actor(r.day))
        c.log('Day '+t.day+(t.off?' will sit this one out.':' takes its place by the gate.'))
      },'Keep the recording and change whether it plays today.','','Playback')
      if(s.t===6||s.t===18) menu('erase'+t.day,'Erase day '+title(t),()=>{
        f.tapes=f.tapes.filter(r=>r.day!==t.day)
        f.replay=f.replay.filter(a=>a.n!==t.day)
        c.log('One strip crumbles into specks of white paper.')
      },'Permanently remove this recording. Keep what you learned.','','Archive')
    }
    return
  }
  if(s.t<18){
    for(const m of options(f,f.live,training(c))) add(m.id,m.label,{hours:0,group:m.group,hint:m.hint,disabled:m.why},()=>beat(c,m.id))
    menu('skip','Wait until '+local(s.t<11?11:s.t<16?16:18),()=>{
      const stop=s.t<11?11:s.t<16?16:18
      while(s.t<stop) beat(c,'stay')
    },'Other people and recordings keep working. Wait on this spot.','','Station')
    menu('schedule','Check staff routes',()=>{f.panel='schedule';c.log('You trace the departures with a fingernail.')},'See where to intercept people and when events occur.')
  }else{
    menu('accept',s.lost?'Close the line for good':'Let tomorrow come',()=>settle(c),'Permanent. Keep this outcome and leave the loop.',s.lost&&!s.evac?'Save the station or evacuate the passengers before accepting a day.':'','Last departure')
  }
  if(f.log.length){
    menu('keep','Record today and return to dawn',()=>reset(c,true),'Keep up to four earlier days. Partial days are fine. Your earlier selves repeat only what you did.',f.tapes.length>=4?'Erase a day under Recordings at dawn or after 17:00.':'','Last departure')
    menu('reset','Discard today and return to dawn',()=>reset(c,false),'Keep your discoveries and all previously recorded days.','','Last departure')
  }
  const misses=f.replay.reduce((n,g)=>n+Object.keys(g.failed||{}).length,0)
  if(f.tapes.length||f.log.length) menu('reels','Recordings · '+f.tapes.length+'/4'+(misses?' · '+misses+' missed today':''),()=>{
    f.panel='reels';c.log('You unroll the narrow strips on the bench.')
  },'Review actions and missed beats. Mute or erase at dawn. Erase at dusk.')
  if(Object.keys(f.knows).length) menu('facts','Read your notes',()=>{
    f.panel='facts';c.log('Some of these are in a hand you have only just begun to recognize.')
  })
  menu('exit','Pause and leave for the Meridian',()=>{
    c.move('clock'); c.log('You look through the hole in your palm from the other side. The station waits.')
  },'Your exact place in this day is saved. Read the back of the sign at the Meridian to visit Big Monday.')
}

function voices(c,add){
  for(const [k,e] of Object.entries(c.f.echoes)){
    const ivo=k==='I', name=ivo?'Ivo':'Fig', kin=ivo?'Ivo’s son':'Fig’s sister'
    const group='Little Sunday · '+name
    if(!e.home)add('hear'+k,'Play '+name+'’s voice',{hours:0,group,hint:'Day '+e.day+' · '+(e.wall?'On the station wall.':'Ro holds the strip up to the punch.')},()=>{
      e.heard=true
      c.log('Day '+e.day+'. '+e.text)
    })
    if(e.heard&&!e.home&&!e.wall){
      add('wall'+k,'Put the strip behind the black card',{group,hours:0,hint:'Permanent. Anyone at the Meridian can hear this voice.'},()=>{
        e.wall=true;c.mark('voice','Saved a voice from Little Sunday')
        c.log(ivo?'A boy comes in at half past four, pulls the cord and sits very still until the voice stops. The next afternoon he brings a book.':'On the first morning every runner plays the strip before going out. By the end of the week the brass handle has been polished bright by small hands.')
      })
      add('send'+k,'Send the strip to '+kin,{group,hours:0,hint:'Give up the only copy. Come back a day later for an answer.'},()=>{
        e.home=c.hour+24;c.mark('voice','Saved a voice from Little Sunday')
        c.log('Ro wraps the strip round a little card with a pin through the middle. “A sewing needle will do it. Tell them to let it go round quite slowly.”')
      })
    }
    if(e.home&&!e.read&&c.hour>=e.home)add('reply'+k,'Read the answer from '+kin,{hours:0,group},()=>{
      e.read=true
      c.log(ivo?'The boy has made a drawing of a wheel with a dog running inside it. “We have to keep him at a walk or Dad sounds like a mouse. Thank you for leaving the bit at the end where he clears his throat.”':'“I used to get cross with Fig for talking all the way through the pictures. Took the little wheel along on Saturday. The man who plays the piano let us sit right up next to him.”')
    })
  }
}
function onward(c,add){
  const f=c.f,s=f.s, main=c.at==='clock'
  if(main)voices(c,add)
  if(main||c.at==='ruin') add('ride','Punch through to '+c.place(main?'ruin':'clock').name,{hours:0,hint:'Use the old ticket punch.'},()=>{
    c.move(main?'ruin':'clock'); c.log('A neat little disc of scenery falls out of the world. You step through the hole.')
  })
  if(main&&s.aliveI&&s.aliveK&&!f.post) add('post','Back Fig and Ivo’s night post',{cost:{iron:1,ink:1},hours:3,hint:'Open a parcel service between the Meridian and the School of Cases.'},()=>{
    f.post=true
    c.log('Ivo has found a pipe that runs right under the school. Fig has found a way of hitting the speed of sound in it. After one trial all three of you agree that the service will take letters and small parcels only.')
  })
  if(f.post){
    if(main&&!f.satchel) add('bag','Collect the night letters',{hint:'Carry them to the School of Cases beyond the Keep.'},()=>{
      f.satchel=true; c.log('The postmark bears tomorrow’s date. Inside the bag a little pulse tells you a letter is in love.')
    })
    if(c.at==='wdSchool'&&f.satchel) add('deliver','Deliver the night letters',{hours:2,hint:'Earn 5 coin and a pot of ink.'},()=>{
      f.satchel=false;c.give('coin',5);c.give('ink');c.xp('heart')
      c.log(c.pick(['Lark reads the same line three times. It seems the person on the other end of her lullaby has learned to sing back.','Sallow hands a letter to the fire unopened. The fire reads it aloud in the voice of an elderly man.','Mole puts a corner of the letter in his mouth. “Dad seals them with sugar.”']))
    })
  }
  if(main&&c.has('lpHours')) for(const skill of ['craft','blade','guile','lore']) add('time'+skill,'Spend the vial studying '+skill,{group:'Stolen time',hours:0,cost:{lpHours:1},hint:'Gain 9 experience. You will remember a whole winter of practice.'},()=>{
    f.studied=skill
    c.xp(skill,9); c.log('Every Thursday you do the same thing over and over again until you can do it blind. Then it is this morning again. A drop of winter rain falls off the end of your nose.')
  })
}
const loop=seq=>seq.split(' ').map(id=>'loop:'+id)
const route=['go:green','go:market','go:pass','go:high','go:sky','go:clock','loop:board']
const failed=loop('skip skip skip')
const accounts=loop('walko roll appeal takedie send cable walkp stay stay walkb beam stay')
const well=loop('walky walkm close pipes stay strike walkb file walkh plate prime stay')
const roof=loop('walky helper walkp walkr flags strike walkp rescue walko walkh pull stay')
const together=[route,accounts,'loop:keep',well,'loop:keep',roof,loop('keep walkb skip skip stay return')]
const voicesAtDawn=[route,loop('askK walky askI keep reels toggle1 close walkr flags skip skip flag stay accept')]
export default {
  id:'loop',title:'The last day of Little Sunday',needs:['words'],
  guide:{at:'clock',text:'Board the last train to Little Sunday and work beside your earlier selves to avert a collision.'},
  places:{...mondayPlaces,lpStation:{name:'Little Sunday',links:[],desc:'Only station actions move the local clock. Each takes one beat. Stop either train at 16:00 or get the passengers out. A recording can repeat your work tomorrow morning.'}},
  items:{
    ...mondayItems,
    lpPunch:{name:'Little Sunday ticket punch',slot:'tool',tags:'metal tool brass',traits:{speed:1,focus:1},value:15,desc:'Step between the Meridian and Saint Orra’s Keep.'},
    lpHours:{name:'Vial of levy hours',slot:'charm',tags:'glass charm',traits:{spirit:2},value:21,desc:'A whole winter of other people’s time. Spend at the Meridian.'}
  },
  init:()=>({day:0,knows:{},tapes:[],misses:0,echoes:{},monday:null,rail:null,bistro:{guests:[],direct:[],suppers:[],dining:false}}),
  scene(c){
    const f=c.f
    if(c.at.startsWith('loop'))return mondayScene(c)
    if(c.at==='lpStation'){
      if(f.panel==='facts') return Object.keys(f.knows).map(k=>facts[k]).join('\n\n')
      if(f.panel==='schedule') return timeline(f)
      if(f.panel==='reels') return playback(f)
      return f.report||status(f)
    }
    if(c.at==='clock'&&f.end) return report(f.s,f.studied?'hours spent studying '+f.studied:c.has('lpHours')?'':'payroll taken')
  },
  actions(c,add){
    const f=c.f
    if(f.monday||c.at==='clock')monday(c,add)
    if(f.end){onward(c,add);return}
    if(c.at==='clock'){
      if(!f.pass&&c.state.bag.stSheet) add('pass','Register a permanent traffic order',{cost:{stSheet:1},hint:'Replaces the seal for evacuations and Fig’s telegrams in all future attempts.'},()=>{
        f.pass=true;c.log('They nail your letter under the station clock. A narrow service order, good on the day specified. The date never changes.')
      })
      add('board',f.day?'Return to Little Sunday':'Board the last train to Little Sunday',{hint:'Live a station’s last day. You can pause or restart at any time.',hours:f.day?0:1},()=>resume(c))
    }
    if(c.at==='lpStation') controls(c,add)
  },
  journal(c){
    const f=c.f
    if(f.monday?.passenger){
      const a=staff[f.monday.passenger]
      return 'Big Monday · Take '+a.name+' to '+c.place(a.at).name+' to open a branch.'
    }
    if(f.rail&&c.at!=='lpStation')return 'Big Monday · Resume '+f.rail.job.name+' on the far side of the Meridian sign.'
    if(!f.day) return
    if(f.end){
      if(f.satchel)return 'The night letters are due at the School of Cases beyond the Keep.'
      const notes=Object.values(f.echoes).filter(e=>e.home&&!e.read)
      if(notes.length){
        const left=Math.min(...notes.map(e=>e.home))-c.hour
        return 'Little Sunday · A reply at the Meridian '+(left>0?'in '+left+'h.':'is ready.')
      }
      if(Object.values(f.echoes).some(e=>!e.heard))return 'Ro has a recording from Little Sunday at the Meridian.'
      return
    }
    return 'Little Sunday · day '+f.day+', '+local(f.s.t)+' · '+f.tapes.length+' recorded. '+(c.at!=='lpStation'?'Resume at the Meridian.':f.report?'Record or discard today to try again.':'Stop either train at 16:00. Record a partial day to get another pair of hands.')
  },
  tests:[
    ...mondayTests,
    {name:'A penny for the signal',steps:[route,loop('askK fetch tubefuse takefuse walkb stay stay repair skip beam stay keep skip skip skip accept')],
      check:c=>c.f.s.parcel==='fuse'&&c.f.s.aliveK&&c.f.s.white==='held'&&!c.f.misses},
    {name:'Someone on the platform takes the delivery first',steps:[route,loop('askK fetch tubefuse takefuse keep stay stay stay takefuse reels')],
      check:c=>c.f.replay[0].failed[9]==='You have the lamp fuse.'&&c.f.misses===1},
    {name:'A skipped shift remembers the missing line',steps:[route,loop('walky takeline walkm well keep walky takeline skip skip skip reels')],
      check:c=>c.f.replay[0].failed[7]==='You have the lifeline.'&&c.f.replay[0].failed[9]==='Carry the lifeline.'},
    {name:'The voices on a muted strip',steps:[voicesAtDawn,loop('hearK wallK hearI sendI ride ride'),'rest','rest','rest',loop('replyI hearK')],
      check:c=>c.done('loop:voice')&&c.f.echoes.K.wall&&c.f.echoes.I.read&&c.f.echoes.I.text.endsWith('over.”')&&!c.f.tapes.length},
    {name:'Erased voices stay erased',steps:[route,loop('askK keep reels erase1 close walkr flags skip skip flag stay accept')],
      check:c=>!c.f.s.aliveK&&!Object.keys(c.f.echoes).length},
    {name:'Night letters',steps:[...route.slice(0,2),'buy:ink','buy:iron',...route.slice(2),loop('schedule close walky walkm close walky takeline walkp walkr net flags facts close skip flag stay accept post bag ride'),'go:wdSchool','loop:deliver'],check:c=>c.f.post&&!c.f.satchel&&c.has('ink')},
    {name:'Four shifts, one tomorrow',steps:[together,'loop:accept'],check:c=>c.f.misses===0&&['tomorrow','reunion','witness','returned'].every(k=>c.done('loop:'+k))&&c.has('lpPunch')},
    {name:'Close the line',steps:[route,failed,loop('reset evac skip skip skip accept')],check:c=>c.done('loop:mercy')&&c.f.s.lost&&!c.f.s.aliveK},
    {name:'Solo diversion',steps:[route,loop('walky walkm close walky skip skip divert stay accept ride')],check:c=>c.at==='ruin'&&c.f.s.red==='pit'&&c.f.s.aliveI},
    {name:'Last stroke before red',steps:[route,loop('walky walkm stay stay close stay stay stay drain exit board walky divert stay accept')],check:c=>c.f.s.red==='pit'&&!c.f.s.flood&&!c.f.s.pumping&&c.done('loop:tomorrow')},
    {name:'A recorded pump runs unattended',steps:[route,loop('walky walkm stay close drain keep walky skip skip divert stay accept')],check:c=>c.f.s.red==='pit'&&c.f.misses===0},
    {name:'Change the past',steps:[route,loop('walky takeline walkm well keep walky takeline walkm stay exit board skip skip skip reels erase1 close reset')],check:c=>!c.f.tapes.length&&c.f.misses===2&&c.f.day===3},
    {name:'One day off',steps:[route,loop('walko wig keep reels toggle1 close walko roll arrest askV walkp walkr flags skip flag stay accept')],check:c=>c.done('loop:witness')&&c.f.s.white==='held'},
    {name:'Pocket a winter',steps:[route,loop('walky walkh plate prime keep walky helper walkh skip skip pull steal accept timeblade')],check:c=>c.rank('blade')>=3&&!c.has('lpHours')},
    {name:'Blackout',steps:[route,loop('walky walkh takefuse walko walkp walkb stay stay repair skip beam stay accept')],check:c=>c.done('loop:tomorrow')&&c.f.s.white==='held'},
    {name:'School of Cases field trip',steps:['go:green','go:market','go:pass','go:ruin','go:wdSchool','words:enter','go:ruin',...route.slice(2),loop('walkb skip stay stay magic skip beam stay accept')],check:c=>c.f.school&&c.done('loop:tomorrow')}
  ]
}
