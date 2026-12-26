import {heat,sites,ring} from './world.mjs'

// Dispatches never expire. Roads read the live world, even mid-run.
const letters=[
  ['Proposal','I should like you to come here and take the other end of this log. I am tired of dragging it. We could build something together.'],
  ['Rent','You asked for three young goats. I have enclosed the goats. They chew so little a hole you have to hold it against the light.'],
  ['Denunciation','Our neighbour Salt has buried the polling place again. If her candidate cannot win without tunnelling the rest of us ought to be issued shovels.'],
  ['Reply','I dreamt last night of a room and a chair in it. I suppose there could just as easily be two chairs. I will start tomorrow.'],
  ['Receipt','Two goats came to the door this morning followed by a third who will not admit to being a goat. Paid in full.'],
  ['Results','The old woman in number seven has won by a landslide. The votes have been dug up and counted twice.']
]
const opposite=i=>ring(i+3)
export const post=()=>({run:null,delivery:'',record:0})
const docket=i=>letters[i][0]+' → '+sites[opposite(i)]
const capacity=c=>2+Number(c.trait('haul')>=2||!!c.state.bag.mothSilk||c.f.delivery==='saddle')
const used=(r,i)=>r.bag.includes(i)||r.sent.includes(i)
const home=f=>f.life.findIndex(row=>row[1]===3)
const dry=(c,i)=>c.f.sea[i]===0||c.trait('sail')>=2||c.f.thought==='reef'
function fare(c,i){
  return 1+Number(!dry(c,i))+Number(c.f.land[i]>0&&c.trait('might')<2)+Number(heat(c.f,i)>=3&&c.trait('fire')<1&&!c.f.urn)
}
export function roadScene(c){
  const f=c.f,r=f.run
  if(!r)return [
    'The Loam never stop running. One lies on its side to talk to you, small legs still going. “We invented the post here for the purpose of getting a rest. You have to stand still to read.”',
    'Pick up letters and carry them halfway round the ring. Four signatures and a return to your starting place earns a place at the stove. Earn 3 strides with each signature. Bag holds '+capacity(c)+'.',
    'Apron — Bell — Comb — Dimple — Elbow — Fin — Apron. Each step costs 1, plus 1 each for water, ridge and heat at the destination. You can change the landscape during a run.',
    f.record?'Best homecoming · '+f.record+' letters.':''
  ].filter(Boolean).join('\n\n')
  return [
    sites[r.pos]+' · home '+sites[r.home]+' · '+r.fuel+' strides · '+r.sent.length+' signed · bag '+r.bag.length+'/'+capacity(c)+'. '+(r.bag.map(docket).join(', ')||'Empty.'),
    sites.map((s,i)=>s+' ('+fare(c,i)+') '+(used(r,i)?'':docket(i))).join('\n'),
    'Fin links back to Apron. Hand over a letter for 3 strides. Finish with at least 4 signatures at '+sites[r.home]+'.'
  ].join('\n\n')
}
export function roads(c,add,bond){
  const f=c.f,r=f.run
  if(!r){
    add('post','Take a postbag',{disabled:home(f)<0?'Restore a strength 3 Loam village in mild dry country.':'',hint:'Start with 14 strides. Haul 2 or lunar silk gives an extra pocket.'},()=>{
      f.run={home:home(f),pos:home(f),bag:[],sent:[],fuel:14}
      c.log('The little runner climbs into your shirt to work the bell.')
    })
    if(f.record>=4&&!f.delivery){
      for(const [id,label,hint,line] of [
        ['saddle','Ride with the post','A mount with Speed and Haul. Extra pocket on future runs.','The runners weave their tails into a living saddle. “Come on then. I want you to meet my aunt in the big city. She’s never seen one of your kind on the move.”'],
        ['stove','Pay for public reading rooms','First meal on each future run is free.','You draw them a house with a chimney and a bed built over the stove. A sensible runner can lie down and read without ever catching cold. It is the beginning of the end for the old way of living.']
      ])add(id,label,{hint},()=>{
        f.delivery=id
        if(id==='saddle')c.give('planetPost')
        c.log(line);bond(1)
      })
    }
    return
  }
  const i=r.pos,sender=opposite(i)
  if(r.bag.includes(sender))add('hand','Deliver '+letters[sender][0],{hours:0,hint:'Read aloud and gain 3 strides.'},()=>{
    r.bag.splice(r.bag.indexOf(sender),1);r.sent.push(sender)
    r.fuel+=3
    c.log('“'+letters[sender][1]+'” The runner in your shirt stops moving its legs for the first time.')
  })
  if(!used(r,i))add('pick','Take '+docket(i),{hours:0,disabled:r.bag.length>=capacity(c)?'Bag full.':''},()=>{
    r.bag.push(i);c.log('A seal of dried mud, precisely stamped with a small foot.')
  })
  for(const d of [-1,1]){
    const j=ring(i+d),n=fare(c,j)
    add(d===1?'runE':'runW','Run to '+sites[j]+' · '+n+' strides',{disabled:r.fuel<n?'Not enough strides. Eat or alter the road.':'',hint:'Sail 2 ignores water, Might 2 ignores ridges, Fire 1 ignores heat.'},()=>{
      r.pos=j;r.fuel-=n
      c.log(sites[j]+'. '+[
        'Every other hole in the ground is a door. Every fourth door is a kitchen.',
        'A group of sand colts comes galloping up to chase your shadow.',
        'The slopes are lined with neat little terraces exactly one furrow wide.',
        'The footpath runs over a smooth half of a truly enormous egg.',
        'Flags cut out of old mailbags fly over the communal oven.',
        'Where the long road turns, two children are running in place, waiting to see you go by.'
      ][j])
    })
  }
  if(r.fuel<12)add('feed','Stop for a meal (+4 strides)',{cost:f.delivery==='stove'&&!r.meal?{}:{bread:1}},()=>{
    r.fuel+=4;r.meal=true;c.log('You can hear the tiny bell going in your shirt before you have finished chewing.')
  })
  if(i===r.home&&r.sent.length>=4)add('finish','Turn in the postbag',{hint:'Earn one coin per signature. All six gets a gem on the first full run.'},()=>{
    c.give('coin',r.sent.length)
    if(r.sent.length===6&&f.record<6){
      c.give('gem');c.mark('round','Delivered all six letters in one round of the world')
      c.log('The old woman in number seven pins a red stone to your coat. Still jogging, she kisses you on both cheeks.')
    }
    f.record=Math.max(f.record,r.sent.length);f.run=null;c.xp('wild',2)
    c.log('The bell rings once for every letter delivered. The runners have made room for you at the stove.')
  })
  add('quit','Send the letters back',{hours:0,hint:'Abandon this run without payment.'},()=>{
    f.run=null;c.log('The runner carries off the bell.')
  })
}
