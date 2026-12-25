// Bank completed four-hour shifts after timed actions. Keep the partial
// shift on the clock. A stopped drive may always be wound by hand.
// Ordinary carrier roads exclude private quest rooms even after a visit.
import {weather,region} from '../weather/climate.mjs'
import {works} from './local.mjs'
import {active,open,pages,turns} from './bench.mjs'
import {stations,title,prove,badge,details,forms} from './model.mjs'
import {basket} from './stock.mjs'
export const siteInit=()=>({yards:{},focus:'',remote:'',shift:false,power:0,patrons:{},dest:'',day:0,link:'',satchel:{}})
const publicStops=new Set(('inn green market quay coast woods pass fen mine ruin free vine high sun fell under court sky still clock rim jade steppe frost red glass spire ink bone orchard veil brass oxYard oxRift oxFens oxStep oxMill oxCouncil oxLine oxHorn wrBench wrWheel').split(' '))
const streams=new Set('quay coast fen mine free under still jade rim bone ink oxStep oxFens wrWheel'.split(' '))
const highGround=new Set('high pass sky steppe spire frost wind red oxHorn'.split(' '))
const foundry=new Set('mine red brass oxMill under'.split(' '))
export const list=(f,at)=>f.yards[at]||[]
export const yard=(f,at,kind)=>list(f,at).find(y=>y.kind===kind)
const capacity=y=>6+3*y.grade+(y.addon==='trim'?3:0)
const shiftRate=(c,y,at,hour)=>{
  const sky=weather(c,at,hour),day=hour%24>=6&&hour%24<18
  const n={
    crank:1,pedal:1,spring:1,drum:1,
    sail:Math.min(4,Math.floor((sky.wind+1)/2)+Number(highGround.has(at))),
    stream:streams.has(at)?3:sky.wet?2:0,
    sun:y.shine?2:day&&!sky.fog&&!sky.wet?3:0,
    pulse:sky.fog||hour%24<4?4:1
  }[y.drive]
  if(!n)return 0
  return Math.max(0,n+Number(hour>=c.f.workmates?.[at])+Number(y.grade===3)-Number(sky.storm&&y.skin<5))
}
export function energy(c,y,at=c.at){
  const shifts=Math.floor((c.hour-y.hour)/4)
  let n=y.bank
  // Deep air is always still and dry. Avoid walking a long winter with
  // a permanently idle drive, including when loading an old installation.
  if(region(at)==='deep'&&(y.drive==='sail'||y.drive==='stream'&&!streams.has(at)))return n
  for(let i=1;i<=shifts&&n<capacity(y);i++)n+=shiftRate(c,y,at,y.hour+4*i)
  return Math.min(capacity(y),n)
}
function change(c,y,delta,at=c.at){
  y.bank=Math.max(0,Math.min(capacity(y),energy(c,y,at)+delta))
  y.hour=c.hour-((c.hour-y.hour)%4)
}
export function use(c,kind,n,at=c.at){
  const y=yard(c.f,at,kind)
  if(!y||energy(c,y,at)<n)return false
  change(c,y,-n,at)
  return true
}
const display=(c,y,at=c.at)=>stations[y.kind][0]+' '+y.grade+' · '+energy(c,y,at)+'/'+capacity(y)
const desc=(c,y,at=c.at)=>{
  const next=y.hour+4*(1+Math.floor((c.hour-y.hour)/4))
  return display(c,y,at)+' turns · '+title(y.rig)+'. '+forms[y.drive][0]+' expects '+shiftRate(c,y,at,next)+' in '+(next-c.hour)+'h.'
}
const towns=f=>Object.keys(f.yards).filter(k=>f.yards[k].length)
const rigCount=f=>Object.values(f.yards).flat().length
export const worksPages=['install','site','plant','places','lines','shaft','run','dispatch','remote','charter']
export const byline={
  water:'A girl is learning to prime the pump. Each time it catches she gets a mouthful and a cheer from her brothers.',
  lift:'A chalk line on the upright marks the height at which the hook just clears the tallest man on the job.',
  forge:'The first apprentice is sorting the bent nails from the straight ones with a magnet tied to a length of string.',
  signal:'The watch gets a curious visitor in the early hours. A fat grey pigeon has learned to wait here for its replies.',
  garden:'The rush covers are folded over the northern rows. A muddy print like a flower shows where a fox came through.',
  shelter:'The trestles have been put away for the evening. Three old friends are playing a game with flat black stones on the floor.',
  road:'At the stop the men have made a seat from the timbers of a cart which never finished its first journey.',
  study:'On the sill are the shells of several common snails. Seen through the glass their stripes are a multitude of terraces.'
}
export const traitOf={
 water:['rain','wild'],lift:['haul','might'],forge:['fire','craft'],signal:['sight','speech'],
 garden:['wild','heart'],shelter:['warmth','rain'],road:['speed','haul'],study:['focus','lore']
}
export function benefits(c,out){
  for(const y of list(c.f,c.at)){
    const [a,b]=traitOf[y.kind]
    out[a]=(out[a]||0)+(y.grade>=2?2:1)
    if(y.grade===3)out[b]=(out[b]||0)+1
  }
}
const boon=y=>{
  const [a,b]=traitOf[y.kind]
  return '+'+(y.grade>=2?2:1)+' '+a+(y.grade===3?', +1 '+b:'')+' here.'
}
export function siteScene(c){
  const f=c.f,r=active(f),here=list(f,c.at),y=yard(f,c.at,f.focus)
  if(f.page==='install'&&r){
    const m=prove(r)
    return title(r)+' · '+badge(m)+'. '+stations[m.kind][1]+' '+boon(m)+'\n\n'+(m.kind==='road'&&!publicStops.has(c.at)?'This is a private road. Carriers cannot take passengers here. ':'')+'The crew supplies its own foundations. Recover the machine later at this spot. Unused turns are lost on removal.'
  }
  if(f.page==='places')return rigCount(f)+' installations in '+towns(f).length+' places. '+(works(c,'signal')?'The watch can call any other beacon.':'Install a beacon to call distant works.')+' Local benefits apply automatically. Faster shifts are optional.'
  if(f.page==='lines')return 'A coach runs between public carriage stops. A trip draws two turns from each end. A freight road covers the far end. Two grade 2 or better stops make a one-hour express.'
  if(f.page==='dispatch'||f.page==='remote')return 'Signal crews can divert stored turns at a distant site into a shipment to you. The home beacon spends 2 turns per shipment. Goods come from the far site, never from your own bag.'
  if(f.page==='charter')return 'Faster shifts '+(f.shift?'on':'off')+'. Local works offer help with named chores only. A fast shift uses one turn at its source. Other services stay available.'
  if(f.page==='shaft')return 'Join bearings on the common shaft. Move 3 turns from '+stations[f.focus][0]+' to another work here. A side pulley at either end transmits all 3. Plain belts lose 1.'
  if(y&&(f.page==='plant'||f.page==='run'))return desc(c,y)+' '+boon(y)+'\n\n'+byline[y.kind]
  return (here.map(y=>desc(c,y)).join('\n')||'No installations here yet.')+'\n\nSet up one of each kind per place. Local hands tend the machine in four-hour shifts. Winding by hand works even without wind, water or sunlight.'
}
const fastJobs={
  wood:'lift',ore:'lift',smelt:'forge',forge:'forge',wash:'water',
  spin:'study',salt:'water',oil:'forge',herb:'garden',bake:'shelter',fish:'signal',rest:'shelter'
}
export function speedy(c){
  if(!c.f.shift)return
  const local=list(c.f,c.at).filter(y=>energy(c,y)>0)
  if(!local.length)return
  return action=>{
    const supplier=local.find(y=>fastJobs[action.id]===y.kind)
    if(!supplier||action.hours<2)return
    const cut=action.id==='rest'?Math.min(supplier.grade,action.hours-1):1
    action.hours-=cut
    action.hint+=(action.hint?' ':'')+'Local crew −'+cut+'h for 1 turn.'
  }
}
export function account(c,a,prev){
  if(prev.hour===c.hour)return
  // An assisted job consumes its turn on departure. If it crosses a shift,
  // even a full bank should have space for that shift's new production.
  if(prev.flags.wright?.shift&&fastJobs[a.id]&&a.hint.includes('Local crew −')){
    use({state:prev,hour:prev.hour,at:prev.at,f:c.f},fastJobs[a.id],1)
  }
  for(const [at,works] of Object.entries(c.f.yards)){
    for(const y of works)if(c.hour>=y.hour+4)change(c,y,0,at)
  }
}
const shipments={
  water:[{fish:2},'A travelling fish tank under a damp blanket.'],
  lift:[{wood:3},'Three logs with their ends painted white so they can be found after dark.'],
  forge:[{wrSteel:1},'A narrow strip of steel packed in oily straw.'],
  signal:[{ink:2},'Two well-stoppered bottles of lampblack ink.'],
  garden:[{bread:3,herb:2},'Coarse loaves and a little bunch of bitter mint.'],
  shelter:[{cloth:2},'White linen, folded still warm.'],
  road:[{rope:2},'Two short coils from the baggage cart.'],
  study:[{wrVellum:2},'Some blank leaves from the register.']
}
function give(c,bill){for(const [k,n] of Object.entries(bill))c.give(k,n)}
function jobs(c,add,y){
  const f=c.f,at=c.at,g=y.grade,n=energy(c,y),wet=weather(c).wet,water=streams.has(at)||!!works(c,'water')
  function run(id,name,takes,time,cost,yielded,story,extra={}){
    const hint=[takes+' turns',yielded&&basket(c,yielded),extra.hint].filter(Boolean).join(' · ')
    add(id,name,{hours:time,cost,group:stations[y.kind][0],hint,disabled:extra.disabled||(n<takes?'Wind '+(takes-n)+' more turns.':'')},()=>{
      change(c,y,-takes);if(yielded)give(c,yielded)
      c.log(story)
      if(extra.after)extra.after()
      if(!f.patrons[y.kind]){
        f.patrons[y.kind]=true;c.xp('craft')
        if(Object.keys(f.patrons).length===8){c.give('wrChain');c.mark('district','Put eight different trades to work');c.log('A length of fine chain comes through the post. A different pair of hands has worked on each link.')}
      }
    })
  }
  switch(y.kind){
    case 'water':
      run('water','Wash a pan of ore',streams.has(at)?3:5,2,{ore:g>=2?2:3},{gem:1},'The current pushes the finer waste over the shallow lip. Two minutes later a sharp light is blinking through the sand.')
      run('cool','Fill travellers’ flasks',wet?1:2,1,{},null,'One of the carters drinks, swills it around his mouth and spits it on the hub. The dust has been eating his wheels.',{hint:'+6 health, 3 coin.',after:()=>{c.heal(6);c.give('coin',3)}})
      run('net','Tend a sluice net',streams.has(at)?2:5,2,{},{fish:g+1},'A fish goes on trying to swim in the air long after you have lifted the trap.')
      break
    case 'lift':
      run('haul','Stack timber',at==='woods'?1:3,2,{},{wood:g+2},'On the last lift a mouse leaps from one length to the next and disappears into a knothole.')
      run('dredge','Raise buried stone',foundry.has(at)?2:4,2,{},{ore:g+1},'The sun catches a scarlet seam. The men stop the tackle so that each can reach out and touch it.')
      run('coil','Lay a new hawser',2,1,{cloth:1},{rope:g>=2?2:1},'The strands turn in opposite directions. One joins another and the whole line shortens like a muscle.')
      break
    case 'forge':
      run('bloom','Work two blooms',foundry.has(at)?2:3,1,{ore:2,wood:1},{iron:2},'Black flakes jump under the hammer and the long bright faces of two bars emerge.')
      run('spring','Draw spring strip',3,1,{iron:1,oil:1},{wrSteel:g>=3?2:1},'You listen for the bright little ring that stays after the hammer has left the work.')
      run('shoe','Make shoes for the carrier',2,2,{iron:1},{coin:7+g},'The carrier’s horse leans its head against your shoulder, considerably heavier than you expected.')
      break
    case 'signal':
      run('sky','Take a weather line',1,0,{},null,'The watch crew uncovers the first lamp.',{hint:'Local readings at 4h intervals.',after:()=>c.log([4,8,12,16,20,24].map(n=>{
        const w=weather(c,c.at,c.hour+n);return '+'+n+'h '+w.kind+', '+w.temp+'°C, wind '+w.direction+' '+w.wind
      }).join(' · '))})
      run('post','Carry a family message',2,2,{},{coin:3+g},'An old man dictates the message in a succession of single words. At the very end he asks you to take out “always” and put in “still”.')
      run('light','Set a night glass',4,2,{salt:1,oil:1},{wrGlass:1},'You leave a disc under the shutter, turning it every few minutes. The light stays behind when you move it.')
      break
    case 'garden':
      run('rye','Cut and bake rye',water?2:4,2,{},{bread:2+g},'Your first bite has the sweet roughness of the field still in it.')
      run('tow','Strip flax',water?2:4,2,{},{cloth:g,oil:1},'The long fibres lie like wet hair on the boards. The seeds crack under a separate wheel.')
      run('roots','Lift a row of bitter roots',water?1:3,1,{},{herb:2+g},'A little dirt left on keeps them fresh for the road.')
      break
    case 'shelter':
      run('stew','Make broth for two',1,1,{herb:1},null,'A pair of walkers eat with you. When you go to wipe the pot somebody has done it already.',{hint:'Restore all health.',after:()=>c.heal(c.maxHp)})
      run('meal','Put on a public supper',3,2,{bread:2,fish:1},{coin:8+g},'Everybody cuts the bread a bit thinner than necessary until there is just enough left for breakfast.',{hint:'+2 heart XP.',after:()=>c.xp('heart',2)})
      run('felt','Make quilted packing',2,1,{cloth:1},{wrFelt:2},'The stuffing stays where you put it. Even in the corners you can feel no seam.')
      break
    case 'road':
      run('cart','Shift the morning parcels',2,2,{},{coin:4+g},'You find the next address written very small on the painted door of a toy house.')
      run('tyre','Band a new wheel',2,1,{wood:1,iron:1},{wrWheel:1},'A moment in the trough, a fierce hiss and the tyre locks tight against the wood.')
      run('news','Bring a reader to the stop',3,2,{ink:1},{coin:4+g},'The carter’s daughter reads aloud while she waits for her father. A small crowd has gathered by the third column.',{hint:'+2 lore XP.',after:()=>c.xp('lore',2)})
      break
    case 'study':
      run('vellum','Dress translucent sheets',2,1,{oil:1},{wrVellum:g+1},'The scraper takes off a pale curl thin enough to read through.')
      run('echo','Distil an echo of yesterday',y.shine?3:5,2,{wrVellum:1,ink:1},{wrEcho:g>=2?2:1},'You take a rubbing of the sun at the precise spot it occupied yesterday. An old shadow crumbles into the bottle.')
      run('teach','Open a night class',3,2,{},{ink:1},'None of your pupils have seen an afterwheel. One describes it perfectly after you show her the impression of a moving finger on the glass.',{hint:'Learn afterwheels and pendulums. +2 lore XP.',after:()=>{f.afterlight=true;c.xp('lore',2)}})
      break
  }
}
export function siteActions(c,add){
  const f=c.f,p=f.page,at=c.at,r=active(f),here=list(f,at),y=yard(f,at,f.focus)
  function a(id,label,hint,run,group='Installed works',extra={}){add(id,label,{group,hours:0,hint,...extra},run)}
  function go(id,label,hint,message='You unfold the works sheet.'){a(id,label,hint,()=>open(c,id,message))}
  if(p!=='site')go('site','Local installations','See machines here.')
  if(p==='install'&&r){
    const m=prove(r)
    a('anchor','Commission '+stations[m.kind][0],boon(m),()=>{
      const set=f.yards[at]??=[]
      const z={kind:m.kind,rig:f.pack.shift(),grade:m.grade,bank:3,hour:c.hour,skin:m.skin,drive:m.drive,addon:m.addon||null,shine:m.shine}
      set.push(z);f.focus=m.kind
      c.mark('install'+m.kind,'Built a '+stations[m.kind][0].toLowerCase())
      if(set.length===3)c.mark('shaft','Established a three-machine yard')
      if(towns(f).length>=5)c.mark('county','Installed works in five towns')
      c.xp('craft');open(c,'plant','The master drives the last iron dog and orders an hour’s pay for the youngest hand. '+byline[m.kind])
    },'Foundation',{hours:3,disabled:!m.grade?'Needs a service score of 10.':yard(f,at,m.kind)?'Recover the existing installation of this kind first.':''})
    return
  }
  if(p==='plant'&&y){
    const n=energy(c,y),how=Math.min(3+Math.floor((c.trait('might')+c.rank('craft'))/3),capacity(y)-n)
    a('wind','Wind by hand · +'+how,'Never consumes supplies.',()=>{
      change(c,y,how);c.log('The brake comes down with a click at '+energy(c,y)+' turns.')
    },'Crew',{hours:1,disabled:how?'':'Fully wound.'})
    if(here.length>1)go('shaft','Connect to a local line shaft','Turn this machine to wind another.')
    if(y.kind==='road'&&publicStops.has(at))go('lines','Read the carriage board','Only commissioned public stops.')
    if(y.kind==='signal')go('dispatch','Order a shipment','Call an outlying site with its own beacon.')
    a('inspect','Inspect the works',stations[y.kind][1],()=>c.log(details(prove(y.rig))))
    a('unbolt','Recover the machine','Lose all stored turns and local benefits. The frame goes back on the rack.',()=>{
      f.pack.unshift(y.rig);here.splice(here.indexOf(y),1);f.focus=''
      open(c,'site','The crew loads the last plank. There is a pale square in the grass and an iron dog to give away.')
    },'Installed works',{hours:2,disabled:f.pack.length>=4?'Clear a place in the travelling rack.':''})
    jobs(c,add,y)
    return
  }
  if(p==='shaft'&&y){
    for(const dest of here)if(dest!==y){
      const amount=Math.min(capacity(dest)-energy(c,dest),y.addon==='shunt'||dest.addon==='shunt'?3:2)
      a('drive'+dest.kind,'Wind '+stations[dest.kind][0]+' · +'+amount,display(c,dest),()=>{
        change(c,y,-3);change(c,dest,amount);c.log('The belt runs in a low curve between the buildings. '+display(c,dest)+'.')
      },'Shaft',{disabled:energy(c,y)<3?'Wind the source to 3.':amount?'':'Fully wound.'})
    }
    return
  }
  if(p==='charter'){
    a('help',f.shift?'Stand down local crews':'Accept shorter shifts','One hour off local wood, ore, forge, smelt, wash, salt, bake, herb, fish, oil and spin jobs when matched. Each quick rest saves the shelter grade in hours.',()=>{
      f.shift=!f.shift;c.log(f.shift?'One turn per accelerated job. You can stand down all crews on this sheet.':'You fold the new shift list and tuck it behind the door.')
    })
    a('roster','Read the duty roster','',()=>c.log('Tackle for timber and ore, power for smelting, forging and oil, water for gems and salt, watch for fish, garden for herbs, instruments for spinning, kitchen for baking and rest. Nothing is spent if the shift isn’t shortened.'))
    return
  }
  if(p==='lines'){
    const src=yard(f,at,'road')
    const others=towns(f).filter(k=>k!==at&&publicStops.has(k)&&yard(f,k,'road'))
    const view=pages(others,f)
    if(!view.list.length)a('notice','Where are the carriers?','',()=>c.log('Set up a road wheel or walking shoe on two public roads. Private halls do not take coaches.'))
    for(const k of view.list){
      const dest=yard(f,k,'road'),t=src.grade+dest.grade,far=c.done('fleet:road')?0:2
      a('coach'+k,'Coach to '+c.place(k).name,display(c,dest,k)+(far?' · 2 turns at each end.':' · 2 turns here, freight pays there.'),()=>{
        change(c,src,-2);change(c,dest,-far,k);f.openAt='';f.page='desk';c.move(k)
        c.log('The carrier hands you a blanket for your knees. At '+c.place(k).name+' you give it back, folded in four.')
      },'Carrier',{hours:Math.min(src.grade,dest.grade)>=2?1:region(at)===region(k)||t>=4?2:3,disabled:energy(c,src)<2||energy(c,dest,k)<far?'Insufficient turns at a stop.':''})
    }
    turns(c,add,view)
    return
  }
  if(p==='places'||p==='dispatch'){
    const call=p==='dispatch'
    const view=pages(towns(f).filter(k=>!call||k!==at&&yard(f,k,'signal')),f)
    for(const k of view.list)a('survey'+k,c.place(k).name,list(f,k).map(y=>display(c,y,k)).join(' · '),()=>{
      f.remote=k
      const notes=list(f,k).map(y=>desc(c,y,k)).join('\n')
      if(call)open(c,'remote',notes)
      else c.log(notes)
    },call?'Distant beacons':'County register')
    if(call&&!view.list.length)a('notice','Read the call list','',()=>c.log('No answer. Commission a second beacon somewhere else.'))
    turns(c,add,view)
    return
  }
  if(p==='remote'){
    const k=f.remote,source=yard(f,at,'signal')
    for(const there of list(f,k)){
      const [goods,line]=shipments[there.kind]
      a('call'+there.kind,'Send '+basket(c,goods),c.place(k).name+' · '+display(c,there,k)+'. Costs 4 there, 2 here.',()=>{
        change(c,there,-4,k);change(c,source,-2);give(c,goods);c.mark('dispatch','Exchanged goods between two beacons')
        c.log('After a delay the courier sets a parcel down at your feet. '+line)
      },'Shipment from '+c.place(k).name,{hours:3,disabled:energy(c,source)<2?'Wind this beacon to 2.':energy(c,there,k)<4?'Far works need 4 turns.':''})
    }
    return
  }
  if(r)go('install','Install '+title(r),badge(prove(r)))
  go('places','County register','See distant works and their reserves.')
  go('charter','Set shift policy · '+(f.shift?'fast':'ordinary'),'Choose shorter work and rest when equipped.')
  for(const z of here)a('work'+z.kind,display(c,z),boon(z)+' '+stations[z.kind][1],()=>{
    f.focus=z.kind;open(c,'plant','You step into the '+stations[z.kind][0].toLowerCase()+'.')
  },'Choose works')
}
