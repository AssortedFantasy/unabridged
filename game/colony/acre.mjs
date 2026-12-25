// The four trails lead to another economy. A living herd supplies the
// chandlers, hulls compete on the rain, and the red ants arbitrate trade.
import {buy,need,collect,unlock,trace} from './common.mjs'
const pasture=['rose','sorrel','mint','rose','mint','sorrel']
const herdNames=['Mutton','Bun','Little Ewe','Bellwether','Sago','Our Vicar']
const blends=[
  ['rose mint','An invalid’s breakfast','The box is almost too small to see. Inside the box is a cup. The woman who drinks from it is too weak to lift it herself.',{cap:2},'Ailing silkworms need rose followed by mint.'],
  ['mint sorrel rose','A wedding drink','The bride takes a sip, turns bright pink and flies out of the window. An elderly uncle looks at you with deep approval. “Just like her mother.”',{silk:4},'Something green, something sour, something pink.'],
  ['sorrel sorrel mint','Polish for a bell','You flinch when the bell is struck. The clapper leaves a crescent on the inside. Under the old polish a much smaller crescent has appeared.',{grit:5},'The bellfounder needs sorrel twice, then mint.'],
  ['rose sorrel mint rose','The long return','They send the drink to the buck on a goose feather. The tip disappears into a nostril. The old drover takes off his hat.',{pearl:2},'The buck likes a sour mouthful and a cool one between two roses.']
]
const nameOf=v=>herdNames[v.id]
const pastureOf=v=>pasture[v.pos]
const flockScene=f=> f.herd.length?
  'Paddocks · '+pasture.map((k,i)=>(i+1)+' '+k).join(' → ')+' → 1\n\n'+f.herd.map(v=>nameOf(v)+' at '+(v.pos+1)+(v.rest?' asleep':' ready')).join(' · ')+
  '\n\nIn the jar · '+(f.jar.join(' → ')||'empty')+'. Milking moves that aphid one paddock and wakes the others. Only the last four drops keep. Match the end of the jar to a request.':
  'An ant with only one antenna leans on a crook. “They are mine down to the third bend. Then they belong to themselves.”'
function ranch(c,add){
  const f=c.f, pay=buy(c,add), group='The hillside dairy'
  if(!f.herd.length){
    add('flock','Take the crook',{group},()=>{
      f.herd=[0,1,2].map(id=>({id,pos:id})); f.jar=[]
      c.log('“These are my mother, my sister and my brother-in-law,” says the drover, nodding at three aphids. “We were short of real family so we drew lots.” Mutton gives you an experimental lick.')
    })
    return
  }
  for(const v of f.herd){
    add('milk'+v.id,'Milk '+nameOf(v)+' · '+pastureOf(v),{group,disabled:need(v.rest,'Milk another or move the flock.'),
      hint:'Add a drop of '+pastureOf(v)+' and one dew. Move to '+pasture[(v.pos+1)%6]+'.'},()=>{
      const flavour=pastureOf(v)
      f.jar=[...f.jar,flavour].slice(-4); f.bin.dew++
      for(const animal of f.herd)animal.rest=animal===v
      v.pos=(v.pos+1)%6
      c.log(nameOf(v)+' walks under the arch, leaving a bead of '+flavour+' trembling on the rim of your jar.')
    })
  }
  if(f.herd.length<6)pay('calve','Foster a calf',{leaf:2},{group,hint:'She starts one paddock ahead of the last aphid.'},()=>{
    const a={id:f.herd.length,pos:(f.herd.at(-1).pos+1)%6}
    f.herd.push(a); c.log('The calf is born carrying her own daughter. The drover puts aside two places at the table for '+nameOf(a)+'.')
  })
  add('moveflock','Move the flock uphill',{group,hint:'Advance every aphid one paddock and wake the sleepers.'},()=>{
    for(const v of f.herd){v.pos=(v.pos+1)%6; v.rest=false}
    c.log('A sound like many small people folding their laundry. The aphids open their skirts and walk.')
  })
  for(const [i,[mix,label,msg,reward,hint]] of blends.entries())if(!f.deals.includes(i)){
    add('blend'+i,label,{group:'Orders',hint:hint+' '+Object.entries(reward).map(([k,n])=>n+' '+k).join(' ')+'.',disabled:need(!f.jar.join(' ').endsWith(mix),'Finish with '+mix+'.')},()=>{
      f.jar=[]; f.deals.push(i); c.xp('wild',2); collect(f,reward); c.log(msg)
      if(i===2)trace(c,'bell','You make a rubbing of the little crescent inside the bell.')
      if(i===3)f.buckTea=true
      if(f.deals.length===4){
        c.mark('herd','Won the drover’s crook'); f.rose=true; c.give('colonyCrook')
        c.log('“One drop in every jar is yours for life.” The crook fits the palm of your hand. Dew columns can bring home one more drop.')
      }
    })
  }
  if(f.rose)pay('syrup','Boil down the harvest',{dew:6},{group:'Orders',hint:'Bottle a draught of rose dew.'},()=>{
    c.give('colonyDrop'); c.log('A whole evening’s work in a tiny blue bottle. Held against your tongue it is cool even in summer.')
  })
}

// Races use the same rules for challenge courses and the seeded open sea.
// Course cells 1..3 select a lane, + means gust, - means obstruction.
const courses=[
  ['Novices’ ribbon',['1+3-','3+1-','2+','1+3-','2+1-'],13,
    'The finishing silk parts across your chest. A roar goes up from the floating stands. The club secretary falls into the water and walks out again without getting wet.'],
  ['The Wreck Cup',['2-3+','1+2-','2+3-','1+','3+2-','2+1-'],16,
    'You leave the half-submerged pear to port. The cup is a little gold cap punched from a coin. A sailor in black asks if you recognise the date.'],
  ['The Long Rain',['2+','3+1-','2-1+','3+2-','1-2+','1+3-','2+1-','3+2-'],23,
    'When the rain comes down the whole sea rears up into little mountains. You ride down the back of the last wave and come sliding into the bar of the club, still strapped to your boat.']
]
const lanes=['port','centre','starboard']
function sea(r){
  const tile=r.chart[r.turn]
  return lanes.map((k,i)=>k+(tile.includes((i+1)+'+')?' gust +2':tile.includes((i+1)+'-')?' thorn −3':'')).join(' / ')
}
function raceScene(f){
  const r=f.race
  if(!r)return 'One hull per race. A reed hull starts with four energy. A seed hull gains one on every change of lane. A racing shell adds one length on a straight run.'
  return r.name+' · leg '+(r.turn+1)+'/'+r.chart.length+' · '+r.dist+'/'+r.goal+' lengths · '+lanes[r.lane-1]+' · energy '+r.power+'/5\n\n'+sea(r)+
    (r.turn+1<r.chart.length?'\n\nNext · '+sea({...r,turn:r.turn+1}):'\n\nThe finish is ahead.')
}
function pond(c,add){
  const f=c.f, pay=buy(c,add), r=f.race, group='The Rain Yacht Club'
  if(!r){
    for(const [i,[name,chart,goal]] of courses.entries())if(i<=(f.cups||0))add('cup'+i,'Enter '+name,{group,
      hint:chart.length+' legs. Make '+goal+' lengths. '+(i<(f.cups||0)?'Practice run.':'Win a trophy.')},()=>{
      f.race={i,name,chart,goal,turn:0,lane:2,power:f.hull?2:4,dist:0}
      c.log('Two water striders squat on either side of your boat. The senior one waves a match at the starting gun. “Nobody smoke.”')
    })
    if(f.cups===3)add('ocean','Race beyond the hoofprint',{group,hint:'Eight new legs. Reach 24 lengths for a gem.'},()=>{
      const chart=Array.from({length:8},()=>{
        const n=c.rand(3)
        return (n+1)+'+'+((n+1+c.rand(2))%3+1)+'-'
      })
      f.race={i:3,name:'Offshore',chart,goal:24,turn:0,lane:2,power:f.hull?2:4,dist:0}
      c.log('The lip of the hoofprint drops away astern. Ahead of you, miles of wet grass.')
    })
    for(const [k,label,price] of [['seed','seed hull',{leaf:2}],['shell','racing shell',{silk:2,grit:1}],['','reed hull',{}]])if(k!==(f.hull||'')){
      pay('hull'+k,'Fit a '+label,price,{group:'Slipway',hint:'Replaces your current hull.'},()=>{
        f.hull=k; c.log('You caulk the new '+label+' with a strand of pondweed. The striders inspect it for leaks from below.')
      })
    }
    if(f.cups>=1&&!f.ferry)pay('ferry','Open the silk ferry',{grit:3,leaf:2},{group:'Slipway',hint:'Silk columns complete a trip in one watch.'},()=>{
      f.ferry=true; c.log('A rope above the sea, a basket on the rope. The first voyage takes less time than the speech at the launch.')
    })
    return
  }
  const card=r.chart[r.turn]
  for(let lane=Math.max(1,r.lane-1);lane<=Math.min(3,r.lane+1);lane++){
    for(const sprint of [false,true]){
      const straight=lane===r.lane
      const speed=Math.max(0,1+(sprint?2:0)+(card.includes(lane+'+')?2:card.includes(lane+'-')?-3:0)+Number(straight&&f.hull==='shell'))
      const power=Math.min(5,r.power+(sprint?-2:1)+Number(!straight&&f.hull==='seed'))
      add('sail'+lane+Number(sprint),(sprint?'Pull':'Glide')+' · '+lanes[lane-1]+' +'+speed,{group,disabled:need(sprint&&r.power<2,'Need two energy.'),hint:'Finish leg with '+power+' energy.'},()=>{
        r.dist+=speed; r.power=power; r.lane=lane; r.turn++
        if(r.turn<r.chart.length){ c.log(speed?'The banks slip back '+speed+' lengths.':'You spend the whole leg disentangling the oar.'); return }
        f.race=null
        if(r.dist<r.goal){ c.log('The bell beats you by '+(r.goal-r.dist)+' lengths. Your crew gives its traditional three cheers for a dry landing.'); return }
        c.xp('wild',2)
        if(r.i===3){
          c.give('gem'); c.log('You find your way back by the setting sun. In the bilge there is a blue stone worth more than the ship.')
        }else{
          c.log(courses[r.i][3])
          if((f.cups||0)===r.i){
            f.cups=r.i+1
            if(r.i===0)collect(f,{silk:3})
            if(r.i===1)trace(c,'cup','The date on the underside has been struck out twice.')
            if(r.i===2){ c.mark('sail','Won every race on the Rain Sea'); c.give('colonyKeel'); unlock(c,'drill') }
          }
        }
      })
    }
  }
  add('dock','Put in to shore',{group,hours:0},()=>{f.race=null;c.log('You coast in among the moored hulls.')})
}

// Red law recognises four smells, two orders of bargaining and a nose count.
// A literal interpreter, border disputes and a route to a permanent union.
const words=['ash','pear','smoke','thyme']
const terms=[
  ['ash','We leave the boundary'],
  ['pear','You may cross our land'],
  ['smoke','Mark it common ground'],
  ['thyme','Count the young first']
]
const hearings=[
  ['Masons’ appeal','Three households have lost their cellars to a pit. They want the new road open to all, with the nursery surveyed before anything else.','thyme smoke',
    'Every child in the gallery puts one foot on the map. The new road will have a long bend in it.',{grit:4}],
  ['The travelling choir','A choir of tiny beetles wants to cross your city. When they have gone you must take your own guards off the boundary.','pear ash',
    'A line of beetles files into the witness box, sings a complete mass in the interval between two coughs and files out.',{dew:4}],
  ['Year of two winters','Two colonies share the hollow of a twig. Make the twig common, count the children, then let the refugees through.','smoke thyme pear',
    'The red queen listens to you pronounce the order. On the back of her chair somebody has scratched the number of hungry mouths. She changes it by one.',{leaf:5}],
  ['The old guard','The veterans have nowhere to live. Withdraw, count their young, make the barracks common property, then let them in.','ash thyme smoke pear',
    'The guards at the door take off their helmets. They have been following the case in perfect silence all these years. The youngest is trembling.',{pearl:1}]
]
function hallScene(f){
  if(!f.envoy)return 'A secretary washes the air with crushed mint before the next audience.'
  if(f.treaty)return 'The orange seal hangs from a tack. Red ants pass freely through both doors.'
  const [name,msg]=hearings[f.case]
  return name+'\n\n'+msg+'\n\nDraft · '+(f.phrase.join(' → ')||'blank')
}
function hall(c,add){
  const f=c.f, group='The council of doors'
  if(!f.envoy){
    add('envoy','Offer to interpret',{group},()=>{
      f.envoy=true; f.phrase=[]; f.case=0
      c.log('The secretary holds a desk out to you. It is his own back. “The smells go left to right. Do not hesitate in the middle of a sentence. Last time we lost three villages.”')
    })
    return
  }
  if(!f.treaty){
    const [, ,right,msg,loot]=hearings[f.case]
    for(const [i,[word,gloss]] of terms.entries())if(f.phrase.length<4)add('word'+i,'Lay '+word,{group,hours:0,hint:gloss},()=>{
      f.phrase.push(word); c.log(gloss+'.')
    })
    if(f.phrase.length){
      add('wipe','Erase last word',{group,hours:0},()=>{f.phrase.pop();c.log('A stroke of wet mint.')})
      add('sign','Submit the ruling',{group,hint:'A rejected ruling clears the draft.'},()=>{
        const ok=f.phrase.join(' ')===right; f.phrase=[]
        if(!ok){c.log('The clerk waves a sprig of mint at you. “Perhaps you had better try that again.”');return}
        f.case++; c.log(msg); c.xp('lore'); collect(f,loot)
        if(f.case===2){f.bridge=true;c.log('The new road is open. Grit columns carry one extra.') }
        if(f.case===4){
          f.treaty=true;c.mark('council','Sat in judgement in the house of doors')
          c.log('The guard opens the old cellar entrance. A joint watch will stand at Sixpence from now on. One more shield against every raid. In the skylight you see the flash of gold.')
        }
      })
    }
    return
  }
  add('deepdoor','Descend the veterans’ stair',{group:'Travel'},()=>{
    c.move('colonyDeep'); c.log('Your guide fits his head through the lock and turns it a quarter turn to the left.')
  })
  if(f.beasts.crown!=='friend')for(const k of ['dew','grit','silk','leaf'])if(f.tribute!==k)add('tithe'+k,'Request '+k+' from the caravan',{group,hint:'One each dusk, replacing the previous request.'},()=>{
    f.tribute=k; c.log('The red queen stamps the new order with her heel.')
  })
}
const handlers={colonyHall:hall,colonyDew:ranch,colonyPond:pond}
export const acreScene=c=>({colonyHall:hallScene,colonyDew:flockScene,colonyPond:raceScene})[c.at]?.(c.f)
export const acre=(c,add)=>handlers[c.at]?.(c,add)
