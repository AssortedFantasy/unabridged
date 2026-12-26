import {outsideID,abroad} from './pack/day.mjs'
import {settlePup,tree,kinCalls,foster} from './pack/branches.mjs'
import {calfTests} from './pack/calf-tests.mjs'
// Beyond fell: packDen (wolf), packRun (wolf), packFold (human).
// Items packMeat, packPelt, packBell, packAntler, packBiltong, packBoots,
// packWing, packCord. Mark pack:ford joins Trout’s two households.
// Marks pack:hide, pack:claim, pack:kin, pack:heir, pack:winter, pack:war,
// pack:guest, pack:law / pack:toll / pack:cross, pack:hart / pack:spare.
// Houndfell time advances only on an explicit wheel turn. No global upkeep.
// pack:blood marks the first rider killed. pack:empty permanently empties
// the fold. pack:taste marks the first fixation on a prey species.
// pack:daylight is a wolf hunt from an open familiars lead, once per day.
// pack:branch opens seasonal visits at the family rib. Each hill can host one.
// pack:escort adds a wolf at the Water Spaniel. :country enables live capture,
// :charter emigrant trails, :twin mirrored harbours, :harbours packMantle.
import {island,gate} from './pack/calf.mjs'
import {invite,trailFromCalf} from './pack/ballot.mjs'
import {calfChoices,calfScene,calfJournal,dogs} from './pack/second.mjs'
import {opening,remember,instinct,denSmell,hillSmell,grudge,human,diet,pressure,forgotten,readKill,shift,guide,callings,butcher} from './pack/body.mjs'
const year = ['Kidfall','Long Light','Blackberry','Deep Snow']
const weather = ['nose to wind','crosswind','wind at your back']
const lands = [
  ['Little Ladder','The rock has the colour and the loose, dry texture of a broken tooth. In the cracks, hundreds of small hearts.', 'hare','deer'],
  ['The Burn','Three white stones make stepping stones for two different streams. A water rat washes his face in both.', 'fish','sow'],
  ['Bell Common','The ewes all turn at once. For a moment the pasture is a single animal with two hundred eyes.', 'ram','hare'],
  ['The Lost Hunt','A black carriage has come to grief among the firs. Its passengers have continued on foot for a hundred years.', 'ghost','deer'],
  ['Drum Hill','Smoke rising from a hole in a snow bank. Somewhere under your paws the beat of a stick on a shield.', 'sow','ram'],
  ['The Nape','You climb out on a bare promontory. Beneath your pads the soft skin twitches at a fly.', 'deer','ghost']
]
// Name, gap, alert threshold, hold, meat, clue, close, special.
const prey = {
  grouse:['red grouse',4,4,6,3,'Tiny hollows of warm air among the roots. A bird calls once and waits to hear who answers.','You take her as she rises, wings beating against your cheeks. A cloud of rust-red down hangs where she stood.','Rush and the whole covey flies. Stalk or flank instead.'],
  hare:['red hare',3,4,4,2,'Two commas punched close together in the leaf mould. Further on, a dot.','The small hot life kicks once in your mouth. You lie in the grass and stop for breath.','Doubles back on a noisy rush.'],
  fish:['bank pike',2,3,5,2,'A silver line moves through the grass. The pike is hunting mice again.','You set your foot behind the gills and pull. The tail slaps the mud like a wet shirt on a rock.','A quiet step costs no breath.'],
  deer:['drumming buck',5,5,7,5,'His forefoot comes down on hard ground. An answering stamp in the cover. A third. Somewhere among the hazels a dozen sets of legs have come to a dead stop.','His weight comes on you sideways. A tine breaks off in the root of a tree. When you lift your head out of the steam, the does have started browsing again.','Loses two hold when alone. Separate him by baying.'],
  ram:['bell ram',3,6,6,4,'A bronze clapper matted with grease. The shepherd has tied this one on with a slip knot.','You eat the liver first, standing in a circle of staring sheep. There will be torches tonight.','Livestock. +2 feud. You can turn him home instead.'],
  ghost:['the late marquis',4,4,8,0,'Snuff, laudanum, a man’s bowels emptying. No weight on the snow.','Cold as a stone in winter. The fine hairs in your nostrils freeze together. A brief impression of a room with tall windows. The last of him goes down like a mouthful of air.','Passes straight through a rush. Carries memories and a gem.'],
  sow:['shield sow',4,7,10,7,'A black tear in the turf. Hair on a thorn. The two little holes behind each print tell you how heavy she is.','She pushes you up against the tree and dies standing. For a long time you cannot get out from under her weight. The scratching at the base of the thorns is your own foot.','Rush into her tusks and lose 2 health.'],
  rider:['wolf catcher',4,6,8,0,'The pony is sweating iron. Its rider has a little box of ears tied under the saddle.','The horse goes free. You leave the body where the other riders will find it. It takes a long time to wash your muzzle.','Human. +3 feud and break a stockade. You may spare the rider.'],
  hart:['the walking country',6,8,13,15,'At first it is like tracking your own tail. Then the whole fell swings its ears round to listen. Far below, a place where the pulse comes close to the surface.','The sky goes over. Six hills lie in the snow with their legs folded under them. For a very long time nobody moves.','The hills themselves. Kill to still the wheel or let it carry you.']
}
const gifts={
  ear:'Catch the wind at every start and cross it for free.',
  jaw:'Add two hold.',
  lungs:'Two more breath.',
  soft:'One less alarm per approach.',
  throat:'Bay for free. Double the strength of your marks.',
  shoe:'Pay no health to cross traps. Start one length nearer.'
}
const giftName={ear:'Fan ears',jaw:'Split jaw',lungs:'Big heart',soft:'Snow paws',throat:'Twin voice',shoe:'Iron heel'}
const companions=[
  ['Trout','soft','A bitch the colour of milky water. She sits on your tail so that you will attend to her.', 'fish',2,
    'Trout carries the fish to a little grave and waits. When you leave, she comes with you.'],
  ['Gall','jaw','A wolf as broad as a door. He speaks only when he has a mouthful of something, and his diction is exquisite.', 'packMeat',3,
    '“I deserted,” Gall tells you distinctly through the ribs. “Next time I intend to stay.”'],
  ['Mother Latch','throat','A rangy old dog in a stole of rotted silk. She has been taking confessions on both sides of the wall.', 'packBell',1,
    'Mother Latch takes the clapper out with her tongue. “We shall have quiet in the nursery.”']
]
const children=['Whistle','Wool','Milk Tooth','Linden','Riddle','The Little Mayor','Catkin','Sharp End','Puddle','Bracken','Short Mile','Butter']
const size = f=>f.hills.filter(h=>h.mark>0).length
const help = f=>f.side===null?null:f.kin[f.side]
const has = (f,k)=> (f.track?.wolfGifts??f.gifts).includes(k) ||
  (help(f)?.bond>0 && help(f).gift===k) || (f.visit?.turn===f.turn&&f.visit.gifts?.includes(k)===true)
const shod = c=>has(c.f,'shoe')||c.wears('packBoots')
const ready = f=>f.kin.filter(v=>v.bond>0).length
const title = f=>year[f.turn%4]+' · year '+(1+Math.floor(f.turn/4))
const load = f=>Math.max(0,1+ready(f)+Number(!!f.cub)-Math.floor(size(f)/2)-(f.end==='law'?1:0))
const score = (f,i)=>f.hills[i].mark+(f.guard===i?3:0)+(f.end==='cross'?1:0)+(f.hills[i].pitch?2:0)+(f.shield?1:0)
const reason = (b,t)=>b?t:undefined
const threat = f=> f.end ? 0 : f.feud>=5 ? 4 : f.feud>=3 ? 3 : 0
const target = f=> {
  let t=null
  for(let i=0;i<lands.length;i++) {
    const j=(f.turn+i+2)%lands.length
    if(f.hills[j].mark>0 && (t===null || f.hills[j].mark<f.hills[t].mark)) t=j
  }
  return t
}
function feud(c,n) {
  const f=c.f
  if(f.end) return
  f.feud=Math.min(6,Math.max(0,f.feud+n))
  if(f.feud>=3) {
    c.mark('war','Brought the wolf spears over the wall')
    if(n>0)c.log('At the fold a second rope goes up the flagpole. The riders are out.')
  }
}
function sign(f,i,n=1){
  const h=f.hills[i]
  h.mark=Math.min(3,h.mark+n*(has(f,'throat')?2:1))
}
function flag(c) {
  if(size(c.f)>=3)c.mark('claim','Signed three hills in wolf script')
}
function seal(c,text) {
  const f=c.f
  f.memory.unshift(title(f)+' · '+text)
  f.memory=f.memory.slice(0,10)
}
function standing(c){
  const f=c.f
  if(f.end) return {law:'Truce at the folds',toll:'The tribute road',cross:'A common skin',empty:'No one left at the fold'}[f.end]
  const t=target(f)
  return 'Feud '+f.feud+'/6 · '+f.forts+' stockade'+(f.forts===1?'':'s')+' · '+f.favour+' favour'+(f.favour===1?'':'s')+
    (threat(f)&&t!==null?' · riders next turn at '+lands[t][0]+' ('+score(f,t)+' defence against '+threat(f)+')':'')
}
const bill=(c)=>Math.max(0,load(c.f)-c.f.fat-Number(c.job==='house'))
function returns(c) {
  const f=c.f
  const loss=bill(c)>c.count('packMeat')
  return 'Next turn consumes '+bill(c)+' meat ('+c.count('packMeat')+' stored) after fat and hospitality. '+(loss?'Short rations cost each friend one bond. Pups stop growing. ':'')+
    (f.still?'The land is still. Marks hold. Only one trail returns per hill.':'One point fades from every unguarded mark. Game moves across the hills.')
}
function advance(c) {
  const f=c.f, t=target(f), need=bill(c), fed=need<=c.count('packMeat')
  let raid=''
  f.fat=Math.max(0,f.fat-Math.max(0,load(f)-Number(c.job==='house')))
  c.take('packMeat',Math.min(need,c.count('packMeat')))
  if(t!==null && threat(f)){
    if(score(f,t)>=threat(f)){
      raid=' · held '+lands[t][0]
      f.forts=Math.max(0,f.forts-1)
      c.give('iron')
      c.log('Your line holds at '+lands[t][0]+'. The spears break against the rocks. You find iron and follow the retreating men to pull a stockade down.')
    }else{
      raid=' · lost '+lands[t][0]
      f.hills[t].mark=0; f.forts=Math.min(3,f.forts+1)
      c.log('A dry rattle of boards. By morning '+lands[t][0]+' is fenced off. The pack loses the hill.')
    }
  }
  for(const v of f.kin){
    if(!fed && v.bond) {
      v.bond--
      if(v.bond===0)c.log(v.name+' takes a last look over one shoulder. You can still mend this with food.')
    }
    v.tired=false
  }
  if(!fed)c.log('You gnaw at old skins in the dark. Nobody grows this season.')
  if(f.cub && fed && f.cub.age<2) {
    f.cub.age++
    c.log(f.cub.name+(f.cub.age===1?' opens both eyes. One is the colour of yours.':' catches a crow out of the air. It is time to decide who will carry your name.'))
  }
  f.hills.forEach((h,i)=>{
    if(f.guard!==i && !f.still) h.mark=Math.max(0,h.mark-1)
    h.stock=Math.min(f.end==='empty'&&i===2?1:3,h.stock+(f.still||f.turn%4===2?1:2))
    h.helped=false; h.pitch=false; h.birds=false;h.picked=false
  })
  f.guard=null; f.shield=false; f.side=null; f.fair=false; f.mud=false; f.coat=false
  f.turn++
  if(!f.still)f.drift=(f.drift+1)%lands.length
  if(f.end==='toll'){c.give('coin',5); c.give('packMeat',2)}
  if(f.turn%4===0) c.mark('winter','Lived a year in the moving country')
  c.log(title(f)+'. '+[
    'The first of the wild kids tries its legs on a patch of ice. You have lived to smell the thaw.',
    'Grasshoppers ticking in the long white evening. It takes half an hour to lick the burrs out of your coat.',
    'Fat under the hair. You put on the weight of half your body and scarcely trouble to lift your feet over the heather.',
    'Snow has filled each footprint, even the long ones made by the houses when they move.'
  ][f.turn%4])
  seal(c,(fed?'Fed':'Hungry')+' · '+size(f)+' hill'+(size(f)===1?'':'s')+' under '+f.name+raid)
  f.page='home'
}

// Once a trail is open the wind veers one step after each approach.
// The actor can read the entire cost before committing, including a miss.
function tracks(f,i) {
  const a=lands[i][2], b=lands[(i+f.drift)%lands.length][3]
  const herd=[a,b,...(!f.end && f.feud>=3?['rider']:[])]
  return [...new Set(herd.map(id=>id==='ram'&&f.end&&f.end!=='toll'?'hare':id))]
}
function begin(c,id) {
  const f=c.f, p=prey[id]
  const h=f.track={id,noise:0,cry:false,hidden:!!f.mud}
  // A daylight wolf can predate the current heir. Use that body through signing.
  if(c.at===outsideID)h.wolfGifts=c.state.flags.familiars.pack.wolf.gifts
  h.gap=Math.max(1,p[1]-Number(has(f,'shoe'))-Number(f.hills[f.i].mark>0))
  h.wind=has(f,'ear')?0:c.rand(3)
  h.air=7+2*Number(has(f,'lungs'))+Number(!!f.coat)
  if(c.trait('stealth')>=2)h.hidden=true
  if(c.trait('sight')>=2){h.wind=0;h.watch=true}
  if(c.trait('speed')>=2)h.air++
  if(f.scent)h.scent=f.scent
  f.scent=0
  f.mud=false; f.coat=false
  c.log(p[5]+' '+p[7])
  shift(c,id)
}
function result(c,spared){
  const f=c.f, h=f.track, id=h.id, p=prey[id], hill=f.hills[f.i]
  if(!h.exile&&!h.stray)hill.stock=Math.max(0,hill.stock-1)
  if(help(f)){
    const v=help(f)
    v.bond=Math.min(3,v.bond+1); v.tired=true
    c.log(v.name+' touches a nose to yours and drops back to sleep. Bond '+v.bond+'/3.')
  }
  if(spared==='live'){
    c.xp('heart',2);c.log('A cold nose against the neck. You run together the last half mile, through a gap in the heather that only opens from this side.')
  }else if(spared){
    c.log({
      ram:'You nose the ram through a gap in the dyke. A girl in a yellow scarf counts to twenty very fast and gives a sob.',
      rider:'You put your paw against the buckle of the ear box and wait. The woman cuts it free. The first voice out is a howl of pure disgust.',
      hart:'You put your ear to its pulse and keep it there. A slow, vast contentment rises through six hills to meet you. A new trail unwinds between the stars.'
    }[id])
    if(id==='hart'){
      f.lift=true; c.mark('spare','Rode between the ears of the country')
      seal(c,'The hart walks free.')
    }else if(!f.end){
      f.favour++; feud(c,-1)
      if(id==='rider')c.give('packBell')
    }else c.give('coin',3)
    c.xp('heart',2)
  }else{
    c.log(p[6])
    if(p[4])c.give('packMeat',p[4])
    if(!['ghost','rider','fish','grouse'].includes(id))c.give('packPelt')
    if(id==='grouse')c.give('packWing',c.rank('wild')>=3?3:2)
    if(id==='fish') c.give('fish',2)
    if(id==='ram'){ c.give('packBell'); feud(c,2) }
    if(id==='rider'){ c.give('iron'); c.give('coin',4); f.forts=Math.max(0,f.forts-1); feud(c,3) }
    if(id==='ghost'){ f.echo++; c.give('gem') }
    if(id==='hart'){
      f.still=true; c.give('packAntler')
      c.mark('hart','Brought down a country with your teeth')
      seal(c,'The wheel stands still.')
    }
    readKill(c,h,p[4])
    if(!f.taken.includes(id))f.taken.push(id)
    c.xp('wild',2)
  }
  sign(f,f.i); flag(c)
  if(c.past==='chart'&&!hill.traced){
    hill.traced=true;sign(f,(f.i+1)%6);flag(c)
    c.log('The line of the chase carries your scent over the next ridge. You have signed '+lands[(f.i+1)%6][0]+'.')
  }
  // Mother Latch signs the kill with you, including a surveyor's second hill.
  f.track=null
  f.side=null
  if(f.cub && !f.cub.lesson && f.cub.age>=1){
    f.cub.lesson=({hare:'soft',fish:'ear',deer:'lungs',ram:'throat',rider:'shoe',ghost:'ear',sow:'jaw',hart:'jaw',grouse:'soft'})[id]
    c.log(f.cub.name+' has been watching from a rock. First lesson · '+giftName[f.cub.lesson]+'.')
  }
}
function contact(f){
  const h=f.track, p=prey[h.id]
  const need=p[3]+Number(h.noise>=3)-(h.cry&&h.id==='deer'?2:0)
  const power=h.air+2*Number(!h.gap)+2*Number(has(f,'jaw'))+Number(help(f)!==null)+2*Number(h.cry)+Number(f.hills[f.i].mark===3)+pressure(f,h.id)+(h.duet?2:0)
  const miss=Math.max(0,need-power)
  return {need,power,miss,hurt:miss>2?4:miss*3}
}
function chasing(c,add){
  const f=c.f, h=f.track, p=prey[h.id], group='On the scent'
  guide(c,add)
  invite(c,add,result,contact)
  function close(id,label,air,dist,noise,msg){
    const risk=id==='rush'&&h.id==='sow'?2:0
    const n=h.scent?0:Math.max(0,noise-Number(has(f,'soft'))-Number(h.hidden))
    const scare=n+h.noise>=p[2],blind=scare&&c.past==='cell'&&!h.blind
    add(id,label,{group,hint:'Close '+dist+' · spend '+air+' breath · +'+n+' alarm'+(risk?' · lose 2 health before guard':'')+(blind?' · vanish and reset alarm':scare?' · prey escapes':''),
      disabled:reason(h.air<air,'Out of breath.')},()=>{
      h.air-=air; h.noise+=n; h.gap=Math.max(0,h.gap-dist)
      if(id==='pad'&&c.past==='mill')h.primed=true
      if(id==='rush')h.primed=false
      if(h.fixed||h.watch)h.watch=false
      else h.wind=(h.wind+1)%3
      if(h.scent)h.scent--
      if(id==='bay'){h.cry=true;h.duet=!!help(f)&&c.past==='court'}
      c.log(msg)
      if(risk)c.hurt(risk)
      if(blind){h.noise=0;h.blind=true;c.log('You flatten yourself in the blind interval. The great eye passes over you. Alarm falls to zero.')}
      else if(scare){ f.track=null; c.log('The white underside of a tail. Hot scent in a hollow. Gone.') }
    })
  }
  if(h.gap){
    close('pad','Creep downwind',h.id==='fish'?0:1,1,h.wind,'You set each hind foot in the print of the forefoot.')
    if(!['ghost','grouse'].includes(h.id))close('rush','Break into a run',h.primed?1:3,h.id==='hare'?2:3,3,'The line from your jaw to the tip of your tail goes tight. The ground leaves you.')
    if(h.wind!==0)add('cast','Swing into the wind',{group,hint:'Set wind in your face. '+(has(f,'ear')?'Free.':'Spend one breath.'),
      disabled:reason(!h.air&&!has(f,'ear'),'Out of breath.')},()=>{
      h.wind=0
      if(!has(f,'ear'))h.air--
      c.log('You go the long way round. Now the wind is full of the taste of it.')
    })
    if(help(f)&&!h.flank)add('flank','Send '+help(f).name+' round',{group,hint:'Close two without spending breath or raising alarm. Once per hunt.'},()=>{
      h.gap=Math.max(0,h.gap-2); h.flank=true
      c.log('Two ears flicker across the skyline. The quarry edges towards you.')
    })
  }
  const duet=!!help(f)&&c.past==='court'
  if(!h.cry)close('bay',duet?'Bay together for four hold':'Bay for two more hold',has(f,'throat')?0:1,0,duet?0:2,duet?'The lower note is coming through the ground into your feet. The prey cannot tell which way to turn.':'The cry goes out of you and for a moment the animal holds still.')
  if(h.gap<=1){
    const {miss,hurt}=contact(f)
    const hint=miss>2?'Miss. Lose 4 health before guard.':(hurt?'Lose '+hurt+' health before guard. ':'Clean catch. ')
    const change=h.id==='hart'?' Permanent. Marks hold but growth falls to one trail per season.':f.lastKill===h.id?' Fixes your taste on this prey.':''
    add('bite','Go for the throat',{group,hint:hint+(prey[h.id][4]?'Meat ×'+(p[4]+Number(c.job==='field'))+'. ':'')+p[7]+change},()=>{
      if(miss>2){ f.track=null; c.log('Your teeth come together hard on nothing. You go headlong into the rocks.') }
      else result(c,false)
      if(hurt)c.hurt(hurt)
    })
    if(['rider','ram','hart'].includes(h.id))add('spare',h.id==='ram'?'Drive it back to the fold':h.id==='rider'?'Take the ear box and let her go':'Lie against the great pulse',
      {group,disabled:reason(miss>2,'Get a firmer hold.'),hint:hint+(h.id==='hart'?'Open a road to the sky.':f.end?'Earn 3 coin.':'Gain a favour and reduce feud by one.')},()=>{
        result(c,true)
        if(hurt)c.hurt(hurt)
      })
  }
  add('off','Break off the hunt',{group,hours:0},()=>{
    f.track=null; c.log('Your tongue hangs long and flat in the grass. Another day.')
  })
}

const fieldGift=(c,tag)=>c.tagged(tag).filter(k=>!c.item(k).slot&&!c.item(k).tags.includes('poison')).sort((a,b)=>(c.item(a).value||10)-(c.item(b).value||10))[0]
function run(c,add){
  const f=c.f, i=f.i, h=f.hills[i], name=lands[i][0], group='Boundary stones'
  if(f.track)return chasing(c,add)
  add('home','Run back to the ribs',{group:'Travel'},()=>{
    c.move('packDen'); f.page='home'; c.log('You follow the prints of your own going out. Where the earth has shifted they wander a little apart.')
  })
  trailFromCalf(c,add,begin)
  if(h.stock)for(const id of tracks(f,i)){
    const p=prey[id]
    add('trail'+id,'Trail '+p[0],{group:'Spoor',hint:p[7]+' '+p[4]+' meat.'},()=>begin(c,id))
  }
  const bait=fieldGift(c,'bait'), aroma=fieldGift(c,'scent'), pitch=fieldGift(c,'resin')
  if(h.stock&&!h.birds&&bait)add('grouse','Draw grouse with '+c.item(bait).name,{group:'Spoor',cost:{[bait]:1},hint:'Once a season on this hill. Catch a bird for meat and feathers. No rushing.'},()=>{
    h.birds=true;begin(c,'grouse')
  })
  if(!f.scent&&aroma)add('mask','Mask your trail with '+c.item(aroma).name,{group:'Trail work',cost:{[aroma]:1},hint:'No alarm on your first approach. Two quiet moves with Wild 3 or Guile 3.'},()=>{
    f.scent=c.rank('wild')>=3||c.rank('guile')>=3?2:1
    c.log('You backtrack along the windward lip of the hill, laying a high sharp scent across your own. A ewe sniffs, then drops her head and goes on feeding.')
  })
  if(!h.pitch&&h.mark&&pitch&&!f.end)add('pitch','Hang a resin warning line',{group:'Trail work',cost:{[pitch]:1},hint:'Double back with resin on your feet. +2 defence here until next season.'},()=>{
    h.pitch=true;c.log('The scent carries up the exact line the riders have to take. A hoof breaks the crust and the whole den will know.')
  })
  if(i===5&&!f.still&&!f.lift){
    add('great','Follow the heartbeat',{group:'Spoor',disabled:reason(!f.taken.includes('ghost')&&!f.heard,'Catch the late marquis for a memory, or hear Mother Latch’s confession.')||
      reason(size(f)<5,'Sign at least five hills.')||reason(f.taken.length<4,'Kill four kinds of prey.'),
      hint:'One last hunt for the animal beneath the hills.'},()=>begin(c,'hart'))
  }
  if(h.mark<3) add('mark','Score the turf',{group,hours:2,cost:{packMeat:1},hint:'Claim this ground. Three marks give +1 hold.'},()=>{
    sign(f,i); flag(c); c.log('You scratch a long message in the earth at '+name+'. Age, temper, friends, what you had for breakfast. Strength '+h.mark+'/3.')
  })
  if(h.mark>0&&f.guard!==i) add('guard','Set the den here',{group,hours:2,hint:'Defend this hill at +3 and preserve its marks next season. Replaces the previous guard.'+(c.job==='ward'?' The shield line adds one defence everywhere.':'')},()=>{
    f.guard=i; f.shield=c.job==='ward'; c.log('First you carry the sleeping skins. Then the bones. Finally you bury a cracked cup where you will know to find it in the dark.')
  })
  const trapDamage=shod(c)?0:Math.max(0,3-Math.max(0,Math.floor(c.trait('guard'))))
  if(!h.helped&&f.end!=='empty') add('help','Spring the iron jaws',{group, hint:'Recover iron. '+(trapDamage?'Lose '+trapDamage+' health. ':'')+(!f.end?'Gain a favour at the fold. ':'')+'Once here each season.',
    disabled:reason(c.hp<=trapDamage,'Recover health or wear hill boots.')},()=>{
    h.helped=true; c.give('iron')
    if(trapDamage){ c.hurt(3); c.log('The teeth close early, costing '+trapDamage+' health.') }
    if(!f.end)f.favour++
    c.log('There is a sheepdog in the trap. The moment he is free he tries to round you up. He will be home by dusk.')
  })
  if(!f.mud)add('mud','Roll in wet peat',{group,hint:'One less alarm per approach on the next trail.'},()=>{
    f.mud=true; c.log('You get your shoulder well into it. All the sharp edges go out of your scent.')
  })
  if(!f.coat&&c.has('plotEgg'))add('egg','Swallow a farm egg',{group,cost:{plotEgg:1},hint:'One extra breath on the next trail.'},()=>{
    f.coat=true; c.log('A pop and a slide, then the exquisite pleasure of licking your whiskers clean.')
  })
  if(f.lift&&i===5)add('sky','Walk out along the antler',{group:'Travel'},()=>{
    c.move('sky'); c.log('For one long stride all your feet are off the ground. You come down on two.')
  })
  if(f.end==='cross')add('change','Stand up and walk to the fold',{group:'Travel',hint:'Pick up an armful of wood on your way down.'},()=>{
    c.give('wood'); c.move('packFold')
    c.log('Someone has left you a coat at the boundary stone. In the pockets, a bundle of dry sticks and a note asking after the weather.')
  })
}

function hills(c,add){
  const f=c.f
  lands.forEach(([name],i)=>{
    const h=f.hills[i]
    add('hill'+i,name+' · '+h.mark+'/3'+(f.guard===i?' guarded':''),{
      group:'Hunting grounds',hint:(h.stock?h.stock+' trails left · '+tracks(f,i).map(k=>prey[k][0]).join(', '):'No trails until next season.')+(h.helped||f.end==='empty'?'':' Sheepdog trapped.' )},()=>{
      f.i=i; c.move('packRun'); c.log(hillSmell(c,lands[i]))
    })
  })
}

function circle(c,add){
  const f=c.f, group='At the fire'
  if(f.who===null){
    f.kin.forEach((v,i)=>add('kin'+i,v.name+' · '+v.bond+'/3'+(v.tired?' resting':''),{
      group,hours:0,hint:giftName[v.gift]+' · '+gifts[v.gift]},()=>{
      f.who=i; c.log(companions[i][2])
    }))
    if(f.side!==null)add('solo','Hunt alone',{group,hours:0},()=>{
      c.log(help(f).name+' yawns and lies down.'); f.side=null
    })
    if(f.bond!==null&&!f.cub){
      const parent=f.kin[f.bond]
      add('pup','Call a pup out of the wind',{group,cost:{packMeat:3},hours:4,
        disabled:reason(parent.bond<2,'Restore '+parent.name+'’s bond to two.'),
        hint:'Raise a pup with '+parent.name+'. Two well-fed seasons to grow.'},()=>{
        f.cub={name:children[f.births%children.length],age:0,lesson:null,parent:f.bond}
        f.births++
        seal(c,f.cub.name+' born to '+f.name+' and '+parent.name+'.')
        c.log('You and '+parent.name+' dig a hollow just deep enough to hide a name. All evening you sing into it. On the last note a shivering little brute comes up out of the ground. '+f.cub.name+' has brought a worm for supper.')
      })
    }
    if(f.cub){
      const cub=f.cub, v=f.kin[cub.parent]
      if(cub.age>0){
      foster(c,add,giftName,seal)
      if(!cub.lesson)add('teach','Teach '+cub.name+' the wall game',{group,hint:'Learn Iron heel instead of a hunting lesson.'},()=>{
          cub.lesson='shoe'; c.log('You build a little wall of loose bones. Each time the pup scrambles over it you add one bone. At dusk you have to go looking for more bones.')
        })
        if(cub.lesson)add('unlearn','Howl yesterday backwards',{group,cost:{packBell:1},hint:'Forget the lesson. The next catch will teach another.'},()=>{
          cub.lesson=null; c.log('You swallow a whole bell, sing the day from end to beginning and cough up a small white flower. The pup is ready for another lesson.')
        })
      }
      const inherited=[...new Set([v.gift,cub.lesson].filter(Boolean))]
      const choices=f.gifts.filter(k=>!inherited.includes(k))
      const keep=choices.includes(cub.keep)?cub.keep:choices[0]
      if(cub.age===2&&cub.lesson&&choices.length>1)for(const k of choices)if(k!==keep){
        add('keep'+k,'Pass on '+giftName[k]+' instead',{group,hours:0,hint:gifts[k]},()=>{
          cub.keep=k
          c.log('You take '+cub.name+' out alone. For a little while you run so closely together there is only one set of tracks. Your gift will be '+giftName[k]+'.')
        })
      }
      const next=keep?[...inherited,keep]:inherited,lost=choices.filter(k=>k!==keep)
      add('heir','Give '+cub.name+' the human name',{group,
        disabled:reason(cub.age<2,'Raise the pup through two fed seasons.')||reason(!cub.lesson,'Give the pup a lesson.'),
        hint:'Keep possessions, kin and land. Play with '+next.map(k=>giftName[k]).join(', ')+'.'+(lost.length?' Lose '+lost.map(k=>giftName[k]).join(', ')+'. A memory can restore '+giftName[lost[0]]+'.':'')},()=>{
        const old=f.name
        f.generation++
        f.gifts=next
        f.lost=lost[0]||null; f.voice=false
        forgotten(f);f.fat=0
        f.name=cub.name; f.cub=null; f.bond=null; f.side=null; f.page='home'
        c.mark('heir','Passed the two-legged name to a second life')
        c.log('You go out at the hour when the small birds start to feed. The path you choose is steep enough to keep the young one from following. By the time your foreleg gives out there is no scent left from the den.\n\nYou are '+f.name+'. A great deal of fresh ground to cover. In the space where '+old+' slept there is already a patch of new grass.')
        seal(c,old+' gave the name to '+f.name+'.')
      })
      if(cub.age===2)settlePup(c,add,lands,giftName,flag,seal)
    }
    return
  }
  const i=f.who, v=f.kin[i], [name,,,item,n,msg]=companions[i]
  add('leave','Return to the fire',{group,hours:0},()=>{
    f.who=null; c.log('There is a place between the embers and the dark, just the right shape for you.')
  })
  if(!v.met)add('gift','Bring '+name+' a gift',{group,cost:{[item]:n},hint:'Win a companion. Heart 3 starts at bond two.'},()=>{
    v.met=true; v.bond=c.rank('heart')>=3?2:1; c.log(msg)
  })
  if(!v.met)return
  if(v.tired||v.bond<3)add('share','Share a haunch',{group,cost:{packMeat:1},hint:'Lift fatigue and gain one bond.'},()=>{
    v.tired=false; v.bond=Math.min(3,v.bond+1)
    c.log(['Trout chews a strip for you, offers it, takes it back, and thinks better of the whole thing.','Gall gives you the bone with great ceremony.','Mother Latch keeps the fat for a candle.'][i])
  })
  if(f.side!==i)add('pair','Run with '+name,{group,
    disabled:reason(!v.bond||v.tired,'Share a haunch first.'),
    hint:'Borrow '+giftName[v.gift]+', flank and gain one hold. Rests after one catch.'},()=>{
    f.side=i; f.page='home'; f.who=null
    c.log(name+' falls in beside you. '+gifts[v.gift])
  })
  if(v.bond>=2&&!v.story&&!(i===0&&f.end==='empty'))add('secret','Trade a secret',{group},()=>{
    v.story=true; c.xp('heart',2)
    if(i===0){ c.give('packBell'); f.favour++ }
    if(i===1){ f.forts=Math.max(0,f.forts-1); c.give('iron',2) }
    if(i===2)f.heard=true
    c.log([
      '“I used to be the girl at the fold. The one they call Trout now is a fish I taught to wear my dress. I thought it would be for the afternoon.” She shows you a bell with two names on it. You have a friend at the fold.',
      'Gall had the job of pounding the fence posts in. He only did the first six inches. The two of you go out after dark and lean against a stockade until it falls.',
      '“I had the hills in here once,” says Mother Latch, nodding to the confessional. “Terrible business getting them out. They confessed to being a stag.” She tells you where the pulse comes up at the Nape. Sign five hills and kill four kinds before you try.'
    ][i])
  })
  if(!f.cub&&f.bond!==i)add('bond','Braid shadows with '+name,{group,
    disabled:reason(v.bond<3,'Reach bond three. Share food or hunt together.'),
    hint:'Choose a co-parent for wind pups. Replaces any earlier braid.'},()=>{
    f.bond=i; f.who=null; c.mark('kin','Braided shadows under the ribs')
    c.log('You step through each other’s shadows three times. '+name+' makes a point of getting the last step wrong. Old custom. It leaves you both a way out.')
  })
}

// The fold is the one part of the fell where the player wears hands.
// Stockades can be broken in battle or quietly dismantled from within.
function settle(c,end){
  const f=c.f
  f.end=end; f.feud=0; f.forts=0
  const [head,story]={
    law:['Drew up the law of the low wall',
      'You draw the line below the lambing folds. A dead ewe goes out to the wolves for every full moon of peace. The men bring in the iron. A narrow girl in a yellow scarf signs first, making a wet, wriggly cross.'],
    toll:['Took tribute from the six folds',
      'The head shepherd cuts a notch in the lintel for every mouth you claim. Each turn of the year will buy another season of quiet. In the folds they teach the children to count quickly.'],
    cross:['Gave every hearth a second hide',
      'Mother Latch reads out the names in pairs. Each wolf will keep one human coat. Each household will take one turn in the snow. Halfway through, the girl called Trout asks if water counts. There is a long discussion. At last she puts her hands to her face and the scales come shining through.']
  }[end]
  seal(c,head); c.mark(end,head); c.log(story)
}
function fold(c,add){
  const f=c.f, group='The shepherds'
  add('climb','Climb back into your pelt',{group:'Travel'},()=>{
    c.move('packDen'); c.log('By the time you reach the last stile the weight comes down on all fours.')
  })
  if(!f.gifts.includes('shoe'))add('boots','Lace on hill boots',{group,cost:{packBoots:1},hint:'Add Iron heel for this lifetime. Traps no longer bite. Start one length closer.'},()=>{
    f.gifts.push('shoe'); c.log('The leather moulds to the shape of all four feet. You can hear the traps complaining outside.')
  })
  if(f.ford)add('woods','Take the ford to Hartwood',{group:'Travel'},()=>{
    c.move('woods'); c.log('Water closes round your ankles. The trees of Hartwood appear one branch at a time in the reflection.')
  })
  if(f.end==='empty'){
    if(f.ash!==f.turn)add('pick','Dig through the ash',{group,hint:'A bell and iron once a season.'},()=>{
      f.ash=f.turn;c.give('packBell');c.give('iron')
      c.log('The old nails are red with rust. Something rings under your heel, just once. You have been missing that sound.')
    })
    return
  }
  if(!f.visit)add('eve','Ask Eve about the spears',{group},()=>{
    f.visit=true
    if(c.done('flora:common')||c.done('plot:fair')||c.job==='house'){
      f.favour+=2
      c.log('Eve has heard of you. “Two favours,” she says, and makes two cuts in the shaft of her spear. “That’s all a name’s worth up here.”')
    }else if(grudge(c)){
      c.log('She tells you the rider’s name. Then the horse’s name. She stands over you until you can repeat both. “If we are going to keep accounts we shall do it properly.”')
    }else c.log('“I used to know what field the sheep would be in when I got up.” Eve shows you a map with the names of her neighbours written on little loose squares of hide.')
    c.log('“Bring a dog out of the jaws. Drive me a ram back alive. Enough of those and there’s a law I can make.”')
  })
  if(f.kin[0].story&&!f.ford){
    const thread=fieldGift(c,'fiber')
    if(!f.bank)add('bank','Bring Trout to the sheep wash',{group:'The two Trouts',disabled:reason(f.side!==0,'Run with Trout first.')},()=>{
      f.bank=true
      c.log('The girl in the yellow scarf turns round. The wolf turns round. For a second it is like looking at the same gesture reflected in a window.\n\n“I left you for one afternoon,” the wolf says. “They were my years,” says the girl. “I had them.”\n\nYou sit between them on the bank until almost dark. Neither one particularly wants the old arrangement back.')
    })
    else add('ford','Tie two names to the fingerpost',{group:'The two Trouts',
      cost:thread?{[thread]:1,packBell:1}:{packBell:1},disabled:reason(!thread,'Bring some fibre for the knot.')||
        reason(c.rank('heart')+c.trait('speech')<3&&!c.has('plotPie'),'Bring a Raised pie to share or reach Heart plus Speech 3.'),
      hint:'Link the fold to the ford in Hartwood. Earn a cord for tracking. A pie is eaten if needed.'},()=>{
      if(c.rank('heart')+c.trait('speech')<3)c.take('plotPie')
      f.ford=true; c.give('packCord'); c.xp('heart',2);c.mark('ford','Made a crossing for both Trouts')
      c.log('The bell on the post has two names. The cord round your wrist has two ends. When the dog at the gate hears you coming he puts one paw on each side of the ford, very deliberate, so that you can see he understands the arrangement.')
    })
  }
  if(!f.end){
    if(!f.fair)add('pay','Put food out for the night watch',{group,cost:{packMeat:2},hint:'One favour, −2 feud. Once each season.'},()=>{
      f.fair=true; f.favour++; feud(c,-2)
      c.log('At dawn a pair of boots stand outside your door. They have been polished with sheep fat and stuffed with warm straw.')
    })
    if(f.forts)add('pull','Saw through the palisade',{group,hours:c.job==='join'?1:3,
      hint:c.job==='join'?'Lift out two stockades without injury. +2 feud.':'Destroy one stockade. +2 feud. Lose 4 health unless guile 3 or wearing hill boots.'},()=>{
      const n=Math.min(f.forts,c.job==='join'?2:1)
      f.forts-=n; feud(c,2); c.give('wood',2*n)
      if(c.job!=='join'&&!shod(c)&&c.rank('guile')<3){ c.hurt(4); c.log('A quarrel catches you in the heel.') }
      c.log('The sound of the last post splitting wakes every dog on the hillside.')
    })
    if(f.feud>=3)add('ransom','Buy back the ear box',{group,cost:{coin:c.job==='barter'?2:6},hint:'Reduce feud by two and recover a memory.'},()=>{
      feud(c,-2); f.echo++
      c.log('A dozen wolf ears rise like moths from the little box. One brushes you and you remember running on the bottom of the sea.')
    })
    const price=grudge(c)?5:3
    add('law','Write the low wall law',{group:'End the feud',hint:'Permanent. Reduce meat upkeep by one.',
      disabled:reason(f.favour<price,'Earn '+price+' favours.'+(grudge(c)?' They know who killed the rider.':''))||reason(f.feud>=3,'Reduce feud below three.')},()=>settle(c,'law'))
    if(f.feud>=3||!f.forts)add('empty','Run the flock over the edge',{group:'End the feud',hours:4,
      disabled:reason(f.forts,'Break every stockade.')||reason(f.feud<5,'Feud must reach five.')||reason(f.hills[2].mark<2,'Put two marks on Bell Common.'),
      hint:'Permanently destroy the fold. Take 18 meat and 6 pelts. Lose sheep, riders, dogs, Eve and any unfinished ford. Bell Common falls to one trail.'},()=>{
      f.end='empty'; f.feud=0;f.hills[2].stock=Math.min(1,f.hills[2].stock)
      c.give('packMeat',18);c.give('packPelt',6);c.give('packBell',3)
      c.mark('empty','Ran a whole flock into the ravine')
      c.log('First a few yards. A standstill. A cough somewhere at the front. Then the old ewe takes a step and a hundred ewes behind her take the same step.\n\nAt the lip, suddenly, there is nothing to run against. You stand with your tongue out and your tail high. Far below, the noise of bells goes on for an astonishing length of time.\n\nIn the morning the first cart leaves. By evening the doors of all six houses are open to the weather.')
      seal(c,'No sheep left. The people have gone.')
    })
    add('toll','Demand a tribute',{group:'End the feud',hint:'Permanent. Receive 5 coin and 2 meat each season.',
      disabled:reason(f.forts>0,'Break all stockades.')||reason(size(f)<3,'Mark at least three hills.')||reason(f.feud<3,'Provoke open war. Feud must reach three.')},()=>settle(c,'toll'))
    add('cross','Exchange the winter coats',{group:'End the feud',cost:{packBell:1,packPelt:2},
      hint:'Permanent. Learn to take human shape on any hill and gather supplies.',
      disabled:reason(!f.heard,'Trade secrets with Mother Latch.')||reason(!f.generation,'Pass your human name to an heir.')||reason(f.favour<2,'Earn two favours.')},()=>settle(c,'cross'))
  }else if(f.end==='cross')add('school','Teach children to track',{group,hours:3,hint:'Earn 5 coin and a bundle of herbs.'},()=>{
    c.give('coin',5); c.give('herb'); c.xp('heart',1)
    c.log('One small boy tracks a sausage all the way home. His sister follows a grandmother who died before she was born.')
  })
  if(c.has('plotPie')&&!f.pie)add('pie','Open a Mallow End pie',{group,cost:{plotPie:1},hint:'Feed both sides. All known wolves gain one bond and you earn two favours.'},()=>{
    f.pie=true; f.favour+=2
    for(const v of f.kin)if(v.met)v.bond=Math.min(3,v.bond+1)
    c.log('Word gets around. At the end of the meal Eve is spooning gravy into Gall’s mouth. Finally someone has found out how to keep him talking.')
  })
}

function den(c,add){
  const f=c.f
  if(f.page!=='home'){
    add('back','Back to the den',{group:'Den',hours:0},()=>{
      f.page='home'; f.who=null; c.log('You settle with a grunt among the great white bones.')
    })
    if(f.page==='circle')circle(c,add)
    if(f.page==='history')kinCalls(c,add,lands,giftName)
    if(f.page==='hills')hills(c,add)
    if(f.page==='wheel')add('turn','Run into '+year[(f.turn+1)%4],{group:'The wheel',hours:6,hint:returns(c)},()=>advance(c))
    return
  }
  butcher(c,add)
  gate(c,add);dogs(c,add)
  add('out','Return to Houndfell',{group:'Travel'},()=>{
    c.move('fell'); c.log('You step through the stone wall buttoning a shirt you had forgotten you owned.')
  })
  add('fold','Walk upright to the fold',{group:'Travel'},()=>{
    c.move('packFold'); c.log('For the first few yards you keep putting your hands down. Nobody here remarks on it.')
  })
  for(const [page,label,hint] of [
    ['hills','Choose a hunting ground','Read the trails, make a kill, mark ground or guard against the riders.'],
    ['circle','Visit the pack','Find a hunting partner, braid shadows, raise a pup or name an heir.'],
    ['wheel','Read the season ahead','Inspect the next raid and rations. Advance the pack calendar when ready.'],
    ['history','Smell the family tree',f.hills.some(h=>h.branch)?'Call on a related pack once per season.':'The last ten great occasions etched into a rib.']
  ])add(page,label,{group:'Under the ribs',hours:0,hint},()=>{
    f.page=page; c.log({
      hills:'You lift your nose to six winds.',
      circle:'The pack closes around the fire. In the centre a single flame stands upright on a bone.',
      wheel:'Here you can run with the moving hills. A quarter of a year will go by in six hours outside the wall.',
      history:'You put your muzzle to the oldest bone. Cedar for a birth. Hot iron for a fight. A rich, ripe apple smell for a life given up.'
    }[page])
  })
  if(f.echo)add('recall','Spend a dead man’s memory',{group:'Under the ribs',hint:'Gain Big heart for this life, or fully heal if already known.'},()=>{
    f.echo--
    if(!f.gifts.includes('lungs')){f.gifts.push('lungs'); c.log('The marquis had a heart like a bellows. For this life so do you. You can hold two more breath.')}
    else { c.heal(c.maxHp); c.log('You remember being whole so vividly that for a moment you are. The moment lasts.') }
  })
  add('dry','Smoke two strips of meat',{group:'Curing rack',hours:2,cost:{packMeat:2,salt:1},hint:'Make two travel rations. Each heals 7.'},()=>{
    c.give('packBiltong',2); c.xp('craft',1); c.log('You stretch thin strips over the smoke hole. By morning they are as hard and dark as saddle leather.')
  })
  add('sew','Make hill boots',{group:'Curing rack',cost:{packPelt:2,iron:1},hint:'Wear at the fold for Iron heel.'},()=>{
    c.give('packBoots'); c.xp('craft',2); c.log('Trout holds the needle. You hold the leather taut with your front teeth. Only one of you bleeds.')
  })
  if(c.has('fish'))add('cache','Bury two fish',{group:'Curing rack',cost:{fish:2},hint:'Add three meat to the cache.'},()=>{
    c.give('packMeat',3); c.log('You cover the fish with a little earth and mark the spot with your chin.')
  })
}

function status(c) {
  const f=c.f, side=help(f), pup=f.cub
  const who=f.name+' · generation '+(1+f.generation)+' · '+f.gifts.map(k=>giftName[k]).join(', ')+(side?' · with '+side.name+' ('+giftName[side.gift]+')':'')+
    (f.visit?.turn===f.turn&&f.visit.name?'\n'+f.visit.text:'')
  const young=pup?'\n\n'+pup.name+' · '+['newborn','watching your next catch','grown'][pup.age]+' · '+(pup.lesson?giftName[pup.lesson]:'no lesson yet'):f.bond!==null?'\n\nShadow braided with '+f.kin[f.bond].name+'.':''
  if(c.at==='packFold')return 'Two legs · '+standing(c)
  if(c.at==='packDen'){
    const base=who+'\n\n'+title(f)+' · '+size(f)+'/6 hills · '+c.count('packMeat')+' meat · '+f.fat+' fat · '+standing(c)+young
    if(f.page==='wheel')return base+'\n\n'+returns(c)+' A successful defence removes one stockade. Defeat costs the hill. Defend a hill by setting the den there. Every two claimed hills save one meat.'
    if(f.page==='history')return tree(f)
    if(f.page==='circle'&&f.who!==null){
      const v=f.kin[f.who]
      return v.name+' · bond '+v.bond+'/3 · '+giftName[v.gift]+' · '+gifts[v.gift]+young
    }
    return [base,[instinct(c),callings(c),diet(f)].filter(Boolean).join(' ')].filter(Boolean).join('\n\n')
  }
  const h=f.track, hill=f.hills[f.i]
  if(h){
    const p=prey[h.id], hold=contact(f)
    return p[0]+' · '+h.gap+' lengths · '+weather[h.wind]+' · '+h.air+' breath · '+h.noise+'/'+p[2]+' alarm · '+hold.power+'/'+hold.need+' hold'+(h.scent?' · silent moves '+h.scent:'')+
      (h.hidden?' · peat scent':'')+'\n\nLeap within one length. Close fully for +2 hold. Breath adds to hold. Alarm at three adds one to the target. At full alarm the quarry runs. Wind turns with each approach. '+p[7]
  }
  return who+'\n\n'+lands[f.i][0]+' · '+hill.stock+' trails · '+hill.mark+'/3 marks'+(f.guard===f.i?' · guarded':'')+(f.mud?' · peat scent':'')+(f.coat?' · egg fed':'')+' · '+standing(c)+' '+diet(f)
}

const path=s=>s.split(' ').map(k=>k.startsWith('@')?k.slice(1):'pack:'+k)
const start=path('@go:green @go:woods @go:fell hide')
const fish=path('hills hill1 trailfish pad bite home')
const ram=path('hills hill2 trailram pad pad bite trailram pad bite home')
const parenthood=path('circle kin2 gift share secret share bond pup back wheel turn circle teach back wheel turn circle')
const heir=[start,fish,ram,parenthood,path('heir')]
const branch=[start,fish,path('cache'),ram,parenthood,path('scatter back history')]
const legacy=[start,fish,ram,path('hills hill3 mark mud trailghost pad pad pad bay bite home recall'),parenthood,path('keeplungs heir')]
const great=[start,fish,ram,path('hills hill0 trailhare pad pad bite home hills hill3 mark mud trailghost pad pad pad bay bite home recall circle kin1 gift pair hills hill5 mark mark mark mud great flank pad pad cast pad bay')]

export default {
  id:'pack',title:'Under the ribs',
  needs:['plot','path'],
  guide:{at:'fell',text:'Crawl through the wall to hunt on six moving hills, raise an heir or bring up a country.'},
  places:{
    ...island,
    [outsideID]:{name:'The grass in the wall',links:[],desc:'In the space between the two faces of the wall there is a strip of ground a mile wide.'},
    packDen:{name:'The rib den',links:[],desc:denSmell},
    packRun:{name:'The moving hills',links:[],desc:c=>hillSmell(c,lands[c.f.i])},
    packFold:{name:'The long sheepfold',links:[],desc:human}
  },
  items:{
    packMantle:{name:'Six-harbour mantle',slot:'back',tags:'wool garment',traits:{sail:3,haul:3,speech:2,heart:1},desc:'Six harbours recognised the bearer. There is a hole for the north star.'},
    packMeat:{name:'Cached meat',tags:'meat food',value:2,desc:'A wolf’s rations. Feed the pack or cure with salt at Houndfell.'},
    packBell:{name:'Ewe bell',tags:'metal bronze bell',value:4,desc:'A loose bronze tongue. Mother Latch at Houndfell collects them.'},
    packAntler:{name:'Antler of Houndfell',tags:'bone antler relic',value:30,slot:'hand',traits:{might:3,spirit:2},desc:'A walking stick a mile long. Plant it on Houndfell to reach the Blue Stair.'},
    packPelt:{name:'Fell hide',tags:'leather fur hide',value:4,desc:'Makes hill boots at the rib den. Trade at Mallow End.'},
    packBoots:{name:'Hill boots',tags:'leather garment',value:8,slot:'feet',traits:{speed:2,warmth:1},desc:'Wear to protect your heels from traps and palisades. Bind to a wolf at the fold for the same protection and a shorter chase.'},
    packWing:{name:'Grouse quill',tags:'feather quill',value:2,desc:'A brown flight feather striped at the tip. Useful in the garden.'},
    packCord:{name:'Trout’s wrist cord',tags:'charm',slot:'charm',traits:{sight:2,speech:1},value:10,desc:'One strand for each way through the water.'},
    packBiltong:{name:'Smoked venison',tags:'food meat',value:4,desc:'Chew on the road for 7 health.'}
  },
  init:()=>({
    calf:null,name:'Rush',generation:0,gifts:['ear'],taken:[],echo:0,kin:companions.map(([name,gift])=>({name,gift,bond:0})),
    side:null,who:null,bond:null,cub:null,births:0,hills:lands.map(()=>({stock:3,mark:0})),guard:null,turn:0,drift:0,
    feud:0,forts:3,favour:0,page:'home',memory:[],i:0,fat:0,killers:0
  }),
  after(c){
    const b=c.f.calf
    if(b?.shore&&c.at!==b.port)b.shore=false
  },
  scene(c){
    if(c.at===outsideID&&!c.f.track)return 'The tracks peter out. You can feel the other side of the wall with the tip of your tail.'
    if(['packDen','packRun','packFold',outsideID].includes(c.at))return status(c)
    if(c.at==='fell'&&!c.f.hide)return opening(c)
    if(island[c.at]||c.f.calf?.port===c.at)return calfScene(c)
  },
  journal(c){
    const f=c.f
    if(!f.hide)return
    if(f.end&&(f.still||f.lift)&&!f.cub)return calfJournal(c)||undefined
    return 'Houndfell · '+f.name+' · '+title(f)+' · '+size(f)+'/6 hills. '+(f.cub?f.cub.name+' needs '+(f.cub.age===2?'a future.':'food and another turn of the wheel.'):!f.end?standing(c)+'. Visit the fold to end the feud.':'Follow the heartbeat at the Nape.')+calfJournal(c)
  },
  defeat(c,where){
    if(['packRun','packFold',outsideID].includes(where)){ c.f.track=null; c.f.page='home'; c.f.who=null }
  },
  actions(c,add) {
    const f=c.f
    if(c.at===outsideID||c.state.flags.familiars?.rider==='wolf')abroad(c,add,begin,chasing,prey)
    if(c.hp<c.maxHp&&c.has('packBiltong'))add('eat','Chew smoked meat (+7 health)',{group:'Essentials',hours:0,cost:{packBiltong:1}},()=>{
      c.heal(7); c.log('For a second you smell woodsmoke and feel the tickle of a whisker.')
    })
    if(c.at==='fell'){
      add('hide',f.hide?'Return to the wolf pack':'Crawl through the wall',{hint:'Live as a wolf on the far side. You can leave at any time.'},()=>{
        c.move('packDen'); f.page='home'; f.who=null; f.track=null
        if(!f.hide){
          f.hide=true; c.give('packMeat',2)
          c.mark('hide','Found a second skin at Houndfell')
          seal(c,'Rush came through the wall.')
          if(c.past==='siege')f.forts=2
          c.log(remember(c)+'\n\nA flat stab of the muzzle towards the earth. Your head goes down. The old one has given you meat and the sound you will come to when she calls. Rush.')
        }else c.log('You leave two footprints on this side and four on the other.')
      })
      if(c.has('packAntler'))add('stick','Plant the antler',{hours:0,hint:'Cross to the Blue Stair.'},()=>{
        c.move('sky'); c.log('The stick grows straight up out of the ground and takes you with it.')
      })
    }
    if(c.at==='plotYard'&&c.done('plot:first')&&c.has('packPelt'))add('guest','Line Maud’s henhouse',{cost:{packPelt:1},hint:'Trade a hide for two eggs.'},()=>{
      c.give('plotEgg',2); c.mark('guest','Brought a wolf’s work to Mallow End')
      c.log('Maud is very quiet as you cut the lining to size. “How is it you know to leave room for a nose?” She slips you a couple of eggs.')
    })
    if(f.ford&&c.at==='woods')add('fordback','Cross to the sheepfold',{},()=>{
      c.move('packFold');c.log('The bell at the ford swings twice. On the other bank a yellow scarf is tied to a tree.')
    })
    if(island[c.at]||c.f.calf?.port===c.at)calfChoices(c,add)
    if(c.at==='packDen')den(c,add)
    if(c.at==='packRun')run(c,add)
    if(c.at==='packFold')fold(c,add)
  },
  tests:[
    ...calfTests,
    {name:'A hunting lesson at the fire',steps:[branch,path('cede0 back circle pup back wheel turn history visit0 back circle fostershoe back hills hill0 trailhare bay')],
      check:c=>c.done('pack:branch')&&c.f.track.air===7&&c.f.track.gap===2&&c.f.cub.lesson==='shoe'&&c.f.memory.some(m=>m.includes('Whistle born'))},
    {name:'One takes the name and one returns',steps:[branch,path('cede0 back circle pup back wheel turn circle teach back wheel turn circle heir hills hill0 trailhare pad bite home history visit0')],
      check:c=>c.f.generation===1&&c.f.visit.name==='Whistle'&&c.f.name==='Wool'},
    {name:'Two voices across the ridge',steps:['path:past','path:pastchart',start,path('hills hill2 trailram pad pad bite home circle kin2 gift pair hills hill0 trailhare flank bite')],
      check:c=>c.f.hills[0].mark===2&&c.f.hills[1].mark===2&&c.f.side===null&&c.f.kin[2].tired},
    {name:'Boots before binding',steps:[start,ram,path('hills hill2 help home sew @wear:packBoots @rest hills hill3 help home fold pull')],
      check:c=>c.hp===c.maxHp&&c.wears('packBoots')&&!c.f.gifts.includes('shoe')},
    {name:'The last ewe',steps:['path:past','path:pastsiege','path:trainblade','path:takeward',start,ram,path('fold pull pull empty pick climb fast wheel turn')],check:c=>c.done('pack:empty')&&c.f.hills[2].stock===1&&!c.f.taste},
    {name:'Stored on the bone',steps:['path:past','path:pastfield','path:trainwild','path:takebear',start,fish,path('wheel turn')],check:c=>c.f.fat===2&&c.count('packMeat')===4},
    {name:'A repeated angle',steps:['path:past','path:pastchart',start,path('hills hill0 trailhare contour bite')],check:c=>c.f.hills[1].mark===1},
    {name:'The bird dog',steps:['go:green','flora:look','flora:pickMint','flora:groups','flora:groupanimal','flora:pickCricket','go:woods','go:fell','pack:hide',path('hills hill0 mask mud grouse pad pad cast pad pad bay bite')],check:c=>c.has('packWing',2)},
    {name:'Two crossings',steps:['go:green','flora:look','flora:pickFlax','go:woods','go:fell','pack:hide',fish,path('hills hill2 trailram pad pad spare trailram pad spare trailram pad spare home hills hill4 trailram pad pad spare home circle kin0 gift share secret pair fold bank ford woods fordback')],check:c=>c.has('packCord')&&c.at==='packFold'},
    {name:'At the palisade',steps:[start,ram,path('hills hill2 guard home wheel turn hills hill2 help home sew fold boots climb circle kin1 gift pair hills hill4 mud trailsow rush bay bite home history')],
      check:c=>c.f.forts===2&&c.f.hills[2].mark===2&&c.f.gifts.includes('shoe')&&c.f.taken.includes('sow')},
    {name:'Dog rescuer',steps:[start,path('hills hill0 help home hills hill2 help trailram pad pad spare home fold eve law')],check:c=>c.done('pack:law')},
    {name:'Tribute',steps:[start,ram,fish,path('hills hill0 trailhare pad pad bite home fold pull pull @rest pull toll climb wheel turn')],check:c=>c.done('pack:toll')&&c.count('coin')===17},
    {name:'A heart from the marquis',steps:[legacy,path('hills hill0 trailhare')],
      check:c=>c.f.generation===1&&c.f.track.air===9&&c.f.lost==='ear'&&!c.f.gifts.includes('ear')},
    {name:'The vanished wolf answers',steps:[legacy,path('hills hill3 mark mud trailghost pad pad bay bite home echo')],
      check:c=>c.f.voice&&c.f.gifts.includes('ear')&&c.f.gifts.includes('lungs')&&!c.f.echo},
    {name:'Shared coats',steps:[heir,path('hills hill0 help home hills hill4 help home fold cross climb hills hill5 change')],check:c=>c.done('pack:cross')&&c.done('pack:heir')&&c.at==='packFold'},
    {name:'Walk the tine',steps:[great,path('spare sky')],check:c=>c.at==='sky'&&c.done('pack:spare')},
    {name:'Still the hills',steps:[great,path('bite home wheel turn')],check:c=>c.has('packAntler')&&c.f.still&&size(c.f)>=4},
    {name:'A farm visit',steps:[start,ram,path('out @go:woods @go:plotYard @plot:claim @plot:bed0 @plot:sow000 @rest @plot:bed0 @plot:cut guest @go:woods @go:fell hide hills hill3 egg')],check:c=>c.done('pack:guest')&&c.f.coat}
  ]
}
