// Word travels along the river faster than on land. The world learns
// single deeds, not the complete contents of the player's journal.
const distance={inn:0,green:0,market:1,quay:2,woods:4,fen:12,coast:5,ruin:11,pass:6,mine:9,free:4,
 vine:7,court:12,high:18,sky:64,still:22,fell:18,under:30,sun:37,clock:100,rim:12,jade:29,
 steppe:26,frost:72,red:28,glass:16,spire:9,ink:17,bone:52,orchard:14,veil:96,brass:22}
// Families that have already moved a house come looking for a kitchen.
const houses=['nomad:saga','truce:move','banner:fall','glacier:lift','forest:rescue','summer:quarter','plateau:charter','river:boat','tenement:three']
const factions={
 warrior:['lists:champion','host:victory','monk:fifth','lists:warden','fire:master','hunt:crownFold','arena:champion','hero:slayer','truce:stand','banner:masters'],
 rogue:['heist:sold0','heist:sold1','heist:sold2','heist:crown','gaol:escape','tide:admiral','kite:pirate','bar:won6','glacier:fraud'],
 dead:['after:raised','after:warden','marrow:whole','dream:owner','hall:ash','key:ride','loop:mercy','hero:eclipse','nomad:dead','necro:country','river:mother'],
 maker:['plot:book','tower:city','logic:designer','core:home','silk:master','vault:hearth','engineer:act','school:graduate','foundry:master','canal:fifth','tenement:steam'],
 loved:['heist:mercy','lists:commons','core:home','crag:home','guild:family','key:wake','grief:morning','fen:afloat','deep:choir','hero:dawn','hostages:free','last:whole','canal:clear',...houses],
 traveller:['atlas:finish','sail:pilot','road:merchant','crag:gate','sail:charted','kite:round','void:flight','hound:twelve','wheel:locate','far:home','nomad:plain','ball:charter','plateau:compass','derby:whiteflight']
}
const culture={
 inn:['dead','loved','rogue'],green:['loved','warrior','maker'],quay:['traveller','dead','rogue'],free:['maker','rogue','warrior'],market:['rogue','maker','traveller'],woods:['warrior','loved','dead'],
 court:['rogue','warrior','loved'],still:['dead','loved'],mine:['maker','dead'],coast:['traveller','rogue'],ruin:['dead','warrior'],sky:['traveller','dead'],brass:['maker','rogue'],pass:['warrior','traveller']
}
const areas={
 warrior:['pass','green','court','ruin','fell','red','steppe','mine','market','free'],
 rogue:['market','court','quay','inn','coast','free','rim','brass','spire','jade'],
 dead:['still','under','clock','woods','ruin','inn','glass','bone','veil'],
 maker:['vine','mine','market','free','green','brass','sun','spire','orchard','red','fen'],
 loved:['green','inn','market','vine','woods','quay','still','fen','high','orchard'],
 traveller:['quay','pass','coast','sky','sun','rim','jade','ink','high','frost','steppe','brass']
}
function recognitions(c){
  if(c.state.identity?.anon||distance[c.at]===undefined)return []
  const now=c.hour-distance[c.at],marks=c.state.marks,options=[]
  const seen=new Set()
  for(const key of [...(culture[c.at]||[]),...Object.keys(factions)]){
    if(seen.has(key)||!areas[key].includes(c.at))continue
    seen.add(key)
    const mark=factions[key].find(m=>marks[m]?.hour<=now)
    if(mark)options.push({key,mark,title:marks[mark].title})
  }
  return options
}
const other={
 warrior:['A heavy-set man lifts his chin. The talk at his shoulder stops at once.','Someone wants the bragging rights. He pushes his way out and throws down his belt.'],
 rogue:['The nearest purse has just disappeared inside a coat.','The one person who has kept her money where you can see it meets your gaze.'],
 dead:['Somebody whispers your name backwards to keep you away.','You catch sight of a spade dug into the ground, handle down.'],
 maker:['There’s a queue for you. Everyone in it has brought something broken.','Two boys follow you at a distance. Their hands repeat every movement of yours.'],
 loved:['A seat comes free without a word. Someone takes your things.','You hear the rumour of your own death being indignantly denied.'],
 traveller:['You’re being asked for a word in a language none of them can speak.','A traveller takes off her hat and there is the road itself in the set of her shoulders.']
}
const keyOf=(c,k)=>k+'-'+c.at
const memory=(c,k)=>c.f.responses[keyOf(c,k)]
const speakers={warrior:'the challenger',rogue:'the woman with the purse',dead:'the mourners',maker:'the people with broken tools',loved:'your friends',traveller:'the travellers'}
function invitations(c){
  const options=recognitions(c).filter(({key})=>!memory(c,key)&&!(key==='loved'&&c.f.closed[c.at]))
  const n=options.findIndex(({key})=>c.f.speaking===keyOf(c,key))
  if(n>0)options.unshift(...options.splice(n,1))
  return options
}
export function scene(c){
  const [r]=invitations(c)
  if(!r)return
  const person=[c.name,c.state.identity?.title].filter(Boolean).join(', ')
  return other[r.key][(distance[c.at]+c.day)%2]+' They’ve heard of '+person+'. “'+r.title+'.”'
}
function react(c,k,story){
  c.f.responses[keyOf(c,k)]=c.hour+1
  c.f.speaking=''
  c.log(story)
}
export function actions(c,add){
  const [r,...waiting]=invitations(c)
  if(!r)return
  const group='Your reputation'
  const cost=(cost,hint)=>({group,cost,hint})
  const k=r.key
  for(const {key,title} of waiting){
    add('first'+key,'Hear '+speakers[key]+' first',{group,hours:0,hint:'They know this story · '+title+'. Keep the other invitations.'},()=>{
      c.f.speaking=keyOf(c,key)
      c.log('You make room for '+speakers[key]+'.')
    })
  }
  if(k==='warrior'){
    const risk=Math.max(1,12-c.rank('blade')-c.trait('might'))
    add('meet','Accept a challenge to first blood',{group,hint:'The challenger pays '+(risk<6?'20':'9')+' coin. Risk '+risk+' damage.'},()=>{
      c.hurt(risk); c.give('coin',risk<6?20:9); c.xp('blade',3)
      react(c,k,risk<6?'It takes him two whole breaths to notice the blood under his arm. You make him sit down before he falls.':'His point goes in at the joint of your shoulder. He’d thought you were invincible. He pays you what he has by way of apology.')
      if(c.hp>0&&Object.keys(c.f.responses).filter(x=>x.startsWith('warrior-')).length>=4)c.mark('ring','The fighter to beat')
    })
    add('turn','Have them carry your baggage',{group,hours:0,hint:'Save time on your next two ordinary roads.'},()=>{
      c.f.porters+=2;react(c,k,'Every man who wanted to try his strength gets to try it. You walk out of town without a single thing in your hands.')
    })
  }
  if(k==='rogue'){
    add('take','Sell protection',{group,hint:'Take 35 coin. Lose household hospitality here for good.'+(c.f.doors?.includes(c.at)?' The cook will take down her door. You can hang it elsewhere.':'')},()=>{
      c.give('coin',35); c.f.closed[c.at]=1
      if(c.f.doors?.includes(c.at)){
        c.f.doors=c.f.doors.filter(at=>at!==c.at)
        c.log('The cook takes her door off its hinges. “I’ve got a brother in the business,” she says. “You might have asked.” You can hang it somewhere else.')
      }
      react(c,k,'They are clever enough to understand what it would cost not to pay. They hand it over without counting it. Three doors are shut in your face on the way out.')
      c.mark('money','Protection money')
    })
    add('settle','Pay for the losses yourself',cost({coin:18},'Make amends. A local safe house will open.'),()=>{
      c.f.shelter[c.at]='safe'
      react(c,k,'The woman finishes adding up the loss and slides your coins off the counter into her apron. “Back entrance,” she says. “If they come for you.”')
    })
    const yard=c.f.yards[c.at]
    if(yard!=null){
      const resume=Math.max(yard,c.day-1)+7
      add('surety','Sign over six days of timber',{group,hint:'Make amends and open a safe house. Your pupils keep your share until day '+resume+'.'},()=>{
        c.f.yards[c.at]=resume-1
        c.f.shelter[c.at]='safe'
        react(c,k,'Your youngest pupil asks for the list of losses. At each name she makes a little drawing. A table. A cupboard. A child’s bed with a ship for a headboard. “Six mornings,” she says. The woman with the purse gives you a key to her back door.')
      })
    }
  }
  if(k==='dead'){
    add('hear','Speak for the unquiet dead',{group,hint:'An hour lost and a voice gained. Carry an echo for the next time you fall.'},()=>{
      c.f.echo++
      react(c,k,'You breathe into the earth. It answers in an accent no one has heard here for five hundred years. Tongue numb, you chew a clove to get the feeling back.')
    })
    if(c.job==='oracle'||c.rank('lore')>=5)add('dissect','Name the man in the grave',{group,hours:3,hint:'Cut the connection. Gain a relic.'},()=>{
      c.give('prBone');react(c,k,'You strip away dates and battle honours until you have a kitchen name. He leaves you one of his knucklebones to pay for the work.')
    })
  }
  if(k==='maker'){
    const pay=3+c.rank('craft')*2+c.trait('focus')
    add('fix','Mend whatever they bring',cost({wood:1},'Earn '+pay+' coin and hear a local trade secret.'),()=>{
      c.give('coin',pay);c.xp('craft',3);c.give('prPattern')
      react(c,k,'A splitting wedge, a carved nutcracker, a running wheel for a dormouse, the false jaw of a mean old gelding. You remember the shape of the joint on the last one.')
    })
    add('teach','Teach them to do it themselves',{group,hours:4,hint:'They will keep a stock of timber here for you.'},()=>{
      c.f.yards[c.at]=c.day-1
      react(c,k,'By the end of the day you have hardly touched a tool. The queue has become a workshop. They offer you first cut of their timber.')
    })
  }
  if(k==='loved'&&!c.f.closed[c.at]){
    add('stay','Stay with old friends',{group,hours:3,hint:'Full health and food for the road. Leave a door open to you.'},()=>{
      c.heal(c.maxHp);c.give('bread',3);c.f.shelter[c.at]??=true
      react(c,k,'Somebody got the story wrong. By the time you’ve straightened it out the sun has moved the width of a door across the yard.')
    })
    add('ask','Call in the debt',{group,hours:0,hint:'A gift worth '+(10+3*c.rank('heart'))+' coin. You can never visit this household again.'},()=>{
      c.give('coin',10+3*c.rank('heart'));c.f.closed[c.at]=1
      react(c,k,'Your host goes out, comes back with a bag tied at the neck with string and watches while you count out the money. The food’s gone cold.')
    })
  }
  if(k==='traveller'){
    add('teachway','Draw the coast from memory',cost({ink:1},'Sell the map. Its value grows with the places you have visited.'),()=>{
      const n=Object.keys(c.state.seen).length
      c.give('coin',Math.min(80,Math.floor(n/2)+4));c.xp('lore',2)
      react(c,k,'You find yourself drawing in the bad parts first. Where the ship went down. Where you ran. The rest is filling in the distances between them.')
    })
    add('swap','Trade news of the roads',{group,hours:0,hint:'A guide for the next four public roads.'},()=>{
      c.f.porters+=4;react(c,k,'In exchange for telling the true depth of the fords you get an introduction to a company of runners.')
    })
  }
}
export function services(c,add){
  const safe=c.f.shelter[c.at]==='safe'
  const open=safe||c.f.shelter[c.at]&&!c.f.closed[c.at]
  if(open)kitchen(c,add)
  if(open&&c.hp<c.maxHp)add('house',safe?'Slip into the safe house':'Slip into a friendly house',{group:'Essentials',hint:'Full recovery.'},()=>{
    c.heal(c.maxHp);c.log(safe?'You let yourself in by the back. A bolster under the covers fills the bed in the front room. You sleep upstairs.':'Your friends keep watch while you sleep.')
  })
  if(c.f.yards[c.at]!=null&&c.f.yards[c.at]<c.day)add('timber','Collect the first cut',{group:'Essentials',hint:'Three wood from your pupils.'},()=>{
    c.f.yards[c.at]=c.day;c.give('wood',3);c.log('Good straight grain from the very heart of the tree.')
  })
}

// One pair of doors for the entire world. Friends know you in disguise,
// but the cook needs a public introduction before she'll trust you.
function kitchen(c,add){
  const doors=c.f.doors||[],group='The long kitchen'
  if(doors.length===2){
    if(!doors.includes(c.at))return
    const at=doors.find(k=>k!==c.at)
    add('passage','Step through to '+c.place(at).name,{group,cost:{bread:1},hint:'Leave a loaf for the children. The other door stays open.'},()=>{
      c.move(at)
      c.log('You cut the loaf as you go down the table. By the time you reach the heel, the air coming in at the far door smells of '+c.place(at).name+'.')
    })
    return
  }
  if(doors.includes(c.at))return
  const deed=houses.find(k=>c.state.marks[k]?.hour<=c.hour-distance[c.at])
  if(!doors.length&&(!deed||c.state.identity?.anon))return
  const other=doors.length?c.place(doors[0]).name:''
  const hint=other?'Finish the passage to '+other+'. A loaf buys the crossing either way. Choose this house for good.':
    'The cook heard your story · '+c.state.marks[deed].title+'. Link this house to one other friendly house or safe house. A loaf buys the crossing. Choose carefully.'
  add('hinge',other?'Hang the other kitchen door':'Make room for a kitchen door',{group,cost:{wood:1},hint},()=>{
    c.f.doors=[...doors,c.at]
    if(!other)c.log('“We lost the house in a move,” says the woman with the floury arms. “Got the whole kitchen away, though.” You fit her door to the wall. A table stretches as far as you can see, with children on benches down both sides.\n\n“Now find us somewhere for the other door. I like a draught when I bake.”')
    else{
      c.mark('kitchen','Gave the long kitchen a through draught')
      c.log('The draught takes every hat off the pegs in '+other+'. The children come spilling out here with the hats on. A small one, visible only from the nose down, asks if you’d mind bringing bread next time.')
    }
  })
}
