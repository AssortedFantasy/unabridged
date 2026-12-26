import {seats,flag,ring,claim,town,home,choose,near,townsOf,phrase,writ,paragraphs,list,dot} from './dominions.mjs'
import {neighbour} from './supper.mjs'

// Each pair of blows visits fresh ground on the first circuit. The second
// circuit can finish a town. Orders are provisional until the player resolves.
const beats=[
  [0,3,3,3,'One hand closes round the bit. The other comes down, searching for a tail to pull.'],
  [1,4,4,3,'A golden heel strikes the lake. Out in the mane the sky fills up with comb teeth.'],
  [2,3,5,4,'A weight settles over the high shipyards. Under her neck someone tests the bell.'],
  [0,4,2,4,'A rider swings into the saddle. Her armour is made of all the little gold plates that grateful towns have nailed to her shrines.'],
  [5,4,3,3,'The child inside the armour is standing on tiptoe. Her feet reach about halfway to the stirrups. She has no idea how to get down.'],
  [4,5,1,4,'The great god of cavalry lifts her spear for a last effort. Her sleeves are wet to the shoulder where she has wiped her eyes.']
]
const voice=[
  '“Aunt?”',
  '“I dropped my spear in the sea. The sea dried up. They were so pleased.”',
  '“At my consecration we had a cake with a little horse on it.”',
  '“I picked the bay because she put her nose in my hand.”',
  '“You have to stay the same age. Otherwise you won’t fit the gold.”',
  '“They made me the god when my aunt got tall. My name is Ivet. Will you say it?”'
]
const blow=(f,side)=>{
  const b=beats[f.round]
  return [b[side*2],b[side*2+1]]
}
const next=r=>beats[r]?town[beats[r][0]]+' '+beats[r][1]+' and '+town[beats[r][2]]+' '+beats[r][3]:''
const reset=()=>({order:[-1,-1,-1],lantern:-1,call:-1,reserve:-1})
export const muster=()=>({...reset(),round:0,station:[-1,-1,-1],hits:ring.map(()=>0),spent:[],calls:[],held:0,heard:0,cut:0,stores:0,shortcut:false,exile:-1,trainAt:-1,trainTo:-1,watch:[]})
// One pair of neighbours can share the white switch. They remember each
// other on a retry and as companions in the household vote. Amending releases it.
const watchText=f=>f.watch?.length?'Shared watch · '+f.watch.map(i=>town[i]).join(' and ')+(f.watch.every(i=>f.hits[i])?' · both guards down.':' · one guard covers both.'):''
const guarded=(f,i)=>!f.hits[i]||!!(f.watch?.includes(i)&&f.watch.some(j=>!f.hits[j]))
const broken=[
  'A farrier comes round the corner of the ring with a face full of white crystals. He has just finished hammering the alarm on the last whole anvil.',
  'People from the upper flats are carrying their elders downstairs. Someone stationed at every ninth step tells them how far they have to go.',
  'The dry docks have parted company with the saddle. The night shift is still out there on the end of a single chain.',
  'The crossing has gone. Two girls on opposite banks are trying to catch one another’s fishhooks.',
  'The hospital is breathing through the one air hose left in the lake. At the pump the men change places every thirty strokes.',
  'A fresh crack in the bronze admits a thin line of daylight. Everyone is talking very loud in the sudden quiet.'
]
export function fieldScene(f,i){
  if(!f.marching||f.end)return ''
  return paragraphs([f.hits[i]===2?'The houses are gone. The people of '+town[i]+' sleep in the streets they remember.':f.hits[i]?broken[i]:'',
    f.watch?.includes(i)?watchText(f):''])
}
export function watch(c,add,i){
  const f=c.f
  if(!f.marching||f.victory||!f.hits[i]||f.watch?.length)return
  // No use promising a guard after this town's last blow, except in a rout.
  if(!f.failed&&!beats.slice(f.round).some(b=>b[0]===i||b[2]===i))return
  const a=choose(add,'The white switch')
  for(const j of ring)if(near(i,j)&&(f.failed||!f.hits[j]))
    a('watch'+j,'Share the watch with '+town[j],
      'Both towns guard for 1 until both are breached. They become preferred companions. One pair until you reopen the draft.'+(f.failed?' Takes effect on the next ride.':''),()=>{
        f.watch=[i,j]
        c.log('You split the switch down the middle. Half goes up the road to '+town[j]+'. The other half stays here. A woman tests it against her palm. From up the road, quite distinctly, comes the sound of the slap.\n\n'+(f.failed?'They will stand watch together when you overtake the mare.':watchText(f)))
      },'',1)
}
const exodus=[
  'Siv has taken her tent down. With the great canvas spread across their shoulders the nine squadrons look like one enormous white bird, climbing out of the grass.',
  'No ship of the line answers the signal. Then the washing starts to come down. A hundred thousand little sails on ropes across the sky. The people have kept their own navy.',
  'Three notes on a hunting horn and the divers are coming up. The last man through the hatch is Dal with both arms full of boots.'
]
function caravan(c,add){
  const f=c.f
  if(f.signed.length===3)return
  const k=seats.find(j=>!f.signed.includes(j)),a=choose(add,flag[k]+' in exile')
  const origins=ring.filter(i=>home[i]===k)
  if(f.exile===-1){
    for(const i of origins)a('shelter'+i,'Offer asylum at '+town[i],
      'Escort the civilian train. Adds 2 where it stops. Moves one step per beat. Promise to keep '+origins.map(j=>town[j]).join(' and ')+' together after the war.',()=>{
        f.exile=k;f.trainAt=i
        c.log(exodus[k]+'\n\n“Promise us one thing,” asks the youngest. “If we have to leave, let us stay together.” You give your word. The train will shelter no one until you order a stop.')
      },'',1)
    return
  }
  for(const delta of [-1,0,1]){
    const i=(f.trainAt+delta+6)%6
    if(f.trainTo!==i)a('convoy'+i,(delta?'Bring the train to ':'Dig in at ')+town[i],
      outlook({...f,trainTo:i})+'. Next beat it starts at '+town[i]+'.',()=>{f.trainTo=i;c.log('The drivers lay out the route. '+outlook(f))})
  }
  if(f.trainTo!==-1)a('standDown','Hold the train in reserve','No defence. Stay at '+town[f.trainAt]+'.',()=>{
    f.trainTo=-1;c.log('You send them under cover. '+outlook(f))
  })
}
const own=(f,k)=>townsOf(f.d,k)
const interest=(f,k)=>f.d.pass[k]||f.d.map[claim[k]]===k
const power=(f,k,i)=>1+Number(own(f,k).length>=2)+Number(f.d.marshal===k)+Number(interest(f,k)&&claim[k]===i)
const reaches=(f,k,i)=>{
  const bases=ring.filter(j=>{
    const owner=f.d.map[j]===3?home[j]:f.d.map[j]
    return owner===k||f.signed.includes(owner)&&neighbour(f,k,owner)
  })
  return bases.some(j=>j===i||near(i,j))||(interest(f,k)&&claim[k]===i)
}
export function forceReview(f,signed){
  const ready={...f,signed}
  const muster=seats.map(k=>{
    if(!signed.includes(k))return flag[k]+' · no company'
    const sites=ring.filter(i=>reaches(ready,k,i)).map(i=>town[i])
    return flag[k]+' · '+power(f,k,-1)+(interest(f,k)?' (+1 at '+town[claim[k]]+')':'')+' · supplied at '+(sites.length===6?'every town':list(sites))
  })
  return 'If summoned to defend the mare, each company can cover one town. Holding two or more flags adds one strength. A passage or outright claim adds one there. Only one forced march normally reaches beyond supply.\n'+muster.join('\n')
}
const long=(f,k,i)=>i>=0&&(!reaches(f,k,i)||(f.station[k]>=0&&f.station[k]!==i&&!near(f.station[k],i)))
const forced=(f,orders=f.order)=>seats.filter(k=>long(f,k,orders[k]))
const limit=f=>f.stories.length===6&&!f.shortcut?2:1
const strength=(f,i,orders=f.order)=>{
  const garrison=Number(guarded(f,i))
  const guard=seats.reduce((n,k)=>n+(orders[k]===i?power(f,k,i):0),0)
  return garrison+guard+Number(f.lantern===i)+Number(f.call===i)+Number(f.reserve===i)+2*Number(f.trainTo===i)
}
const prediction=(f,s,orders=f.order)=>{
  const [i,n]=blow(f,s),p=strength(f,i,orders)
  return town[i]+' '+p+'/'+n+' '+(p>n?'cut':p===n?'voice':f.hits[i]?'falls':'breach')
}
const outlook=(f,o=f.order)=>dot([prediction(f,0,o),prediction(f,1,o)])
const status=f=>dot([f.held+'/8 held',f.heard+'/6 voices',f.cut+'/5 cuts','Wounded '+list(ring.filter(i=>f.hits[i]===1).map(i=>town[i])),'Lost '+list(ring.filter(i=>f.hits[i]===2).map(i=>town[i]))])
const tell=(f,k)=>flag[k]+' '+power(f,k,-1)+(interest(f,k)?' (+1 at '+town[claim[k]]+')':'')+' · '+(f.station[k]<0?'rested':'from '+town[f.station[k]])
export function warScene(f){
  if(f.failed)return paragraphs([status(f),'The mare has bolted. Your couriers can take a short cut across the turns of the mane. Reform the line or reopen the conference. Each attempt starts with fresh forces.',
    f.watch?.length?'Shared watch · '+f.watch.map(i=>town[i]).join(' and ')+'. Overtake the mare to keep it.':'Before you ride again, visit a wounded or lost town to share its watch with a neighbour.'])
  if(!f.marching)return paragraphs([phrase(f),writ(f.d),'A gold hand bigger than the moon comes out of the sky to take the reins. It is the returning god of cavalry. The people under her hand have asked you to stop her.','Rally the signatories against six pairs of blows. Hold at least eight of twelve. You can travel and return between blows.'])
  if(f.help)return paragraphs([
    'Towns guard themselves for 1 until breached. Visit a wounded town before its second blow to share the watch of an intact neighbour. One pair can guard both towns until both are wounded. A second breach costs the town. Hold eight blows to keep the god out of the saddle. A lost campaign lets you redraft from scratch.',
    'Each signatory may reinforce one target. Strength 1 + 1 with two or more towns + 1 as marshal + 1 at its special interest if held or granted passage. Exact defence lets you hear the rider’s voice. Excess defence cuts her tack.',
    'A company marches one town either way around the ring or stays put. Let it rest for one beat to regain full range. It also needs a supply base at or next to its target (a holding or a free home town), or an interest there with access.',
    'One forced march per beat ignores both restrictions. Signatories who shared a dish also share bases. Each chartered or free town can light a beacon once per ride for 1. Each embassy can lend one courier for 1 anywhere. Bring bread to train reserves. All orders can be changed before the blow.',
    'The first six voices may let you reach the child in the armour. Five cuts let you take the reins. You can earn both.'
  ])
  return paragraphs([
    'Beat '+(f.round+1)+'/6 · '+beats[f.round][4],
    outlook(f)+'\n'+dot([next(f.round+1)&&'Next · '+next(f.round+1),'Forced '+forced(f).length+'/'+limit(f)+(limit(f)>1?' (second march once)':''),f.stores+' reserves']),
    phrase(f)+'\n'+status(f),
    watchText(f),
    f.exile>=0?flag[f.exile]+' train · '+town[f.trainAt]+' → '+(town[f.trainTo]||'reserve')+'. Choose a stop each beat to add 2.':'',
    f.round===0?'Match the blow to hear a voice, exceed it to cut tack. A breach silences the town’s guard. Hold eight of twelve blows. Read field orders for movement.':''
  ])
}
function resolve(c){
  const f=c.f,events=[]
  for(const s of [0,1]){
    const [i,n]=blow(f,s),p=strength(f,i)
    if(p<n){
      f.hits[i]++
      events.push(town[i]+(f.hits[i]===2?' falls. In the dust you can see the white rectangles where the houses stood.':
        guarded(f,i)?' loses its own guard. The other half of the watch answers.':' loses its guard. Fire buckets begin to go up the stairs.'))
      if(f.round===0&&s===0&&!f.watch?.length)events.push('The printer offers you his knife. “Take it up there and split the switch. They can share a neighbour’s guard.”')
    }else{
      f.held++
      if(p===n){events.push(town[i]+' holds. '+(voice[f.heard]||'You call back to Ivet and she answers.'));f.heard++}
      else{events.push(town[i]+' drives a blade between the layers of rawhide.');f.cut++}
    }
  }
  if(f.lantern>=0)f.spent.push(f.lantern)
  if(f.call>=0)f.calls.push(seats.find(k=>f.favour[k]&&!f.calls.includes(k)))
  if(f.reserve>=0)f.stores--
  if(forced(f).length>1)f.shortcut=true
  if(f.trainTo>=0)f.trainAt=f.trainTo
  f.trainTo=-1
  f.station=f.order;Object.assign(f,reset());f.round++
  if(f.held+2*(6-f.round)<8){
    f.failed=true
    events.push('A terrible fanfare. Under a child’s knees the mare breaks into a canter. Siv has kept the other half of her horses back. There is still time to overtake them on the turn.')
  }else if(f.round===6){
    f.victory=true;c.mark('stand','Kept the god of cavalry from her saddle');c.xp('blade',3)
    events.push('The rider hangs under the horse by one heel. Around her the gold comes apart at the seams. A small hand reaches for yours.')
  }
  c.log(events.join('\n\n'))
}
export function ride(c,add){
  const f=c.f
  const war=choose(add,'The returning rider')
  if(f.failed){
    war('retry','Overtake the mare','Reset the campaign, including wounds and spent beacons. Keep unspent reserves.',()=>{
      Object.assign(f,muster(),{failed:false,stores:f.stores,exile:f.exile,trainAt:f.trainAt,watch:f.watch||[]});c.log('The road doubles back. The tents are standing again. You ride in ahead of the whistle.')
    },'',3)
    war('amend','Call the powers back','Reopen the draft with all embassy work and unspent reserves intact. Releases the train from its bargain.',()=>{
      Object.assign(f,muster(),{failed:false,signed:null,marching:false,page:0,stores:f.stores})
      c.log('Her stride is so long that when you get to the place where her second forefoot should fall, they are still setting up the tent.')
    },'',3)
    return
  }
  if(!f.marching){
    war('muster','Raise the allied armies','First blows · '+next(0)+'.',()=>{
      f.marching=true;c.log('For one breath the hills are still. Then all the riders of the world feel a little pressure on the palms of their hands.')
    })
    return
  }
  war('manual',f.help?'Back to the field':'Read field orders','Strength, movement and the conditions of victory.',()=>{
    f.help=!f.help;c.log(f.help?'You spread out the book on a saddle blanket.':'You fold the book into your coat.')
  })
  if(f.help)return
  caravan(c,add)
  const army=choose(add,'Allied companies')
  for(const k of f.signed){
    for(const side of [0,1]){
      const [i]=blow(f,side),o=f.order.slice(),cancel=o[k]===i
      o[k]=cancel?-1:i
      army('march'+k+side,(cancel?'Recall ':'Send ')+flag[k]+(cancel?' from ':' to ')+town[i]+' · '+power(f,k,i)+(!cancel&&long(f,k,i)?' forced':''),
        tell(f,k)+'. '+outlook(f,o),()=>{f.order=o;c.log(outlook(f))},forced(f,o).length>limit(f)?'Recall a forced march first.':'')
    }
  }
  const aid=choose(add,'Reinforcements')
  for(const side of [0,1]){
    const [i]=blow(f,side)
    const post=(key,title,hint)=>{
      const value=f[key]===i?-1:i
      aid(key+side,(value<0?'Recall ':'Post ')+title+' · '+town[i],hint+' '+outlook({...f,[key]:value}),()=>{
        f[key]=value;c.log(outlook(f))
      })
    }
    if((f.charter[i]||f.d.map[i]===3)&&!f.spent.includes(i))post('lantern','beacon','+1 once here. One beacon per beat.')
    const left=seats.filter(k=>f.favour[k]&&!f.calls.includes(k)).length
    if(left)post('call','courier','+1. '+left+' remaining. One per beat.')
    if(f.stores)post('reserve','reserve','+1. One reserve per beat.')
  }
  aid('train','Train a reserve','Up to two in hand. A reserve adds 1 to any defence.',()=>{
    f.stores++;c.log('One loaf between four. You find four people willing.')
  },f.stores>=2?'Both reserve tents full.':'',3,{bread:1})
  war('cancel','Recall all orders','Clear provisional orders for this beat.',()=>{Object.assign(f,reset(),{trainTo:-1});c.log('The trumpeter sounds the recall.')})
  war('meet','Meet the blows',outlook(f)+'. Unassigned companies rest.',()=>resolve(c),'',1)
}
