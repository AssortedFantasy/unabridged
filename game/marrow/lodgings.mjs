// The smaller god. The sleepers live in the spaces BETWEEN your grafts.
// Keep both ratings for paid work on their behalf. No traps on changing body.
// The procession can be led to either bank of Ard independently of his ending.
import {stats,menu,list,warm} from './common.mjs'
import {partNames} from './body.mjs'
const tenants=[
  ['Glassblowers','armor',2,'song',2,'mrCataract','Their house is a blown egg. Inside it at a table, by a much smaller egg, a couple of pensioners are reading a newspaper. A grandson does the carrying.',
    'The glassblowers hang bells in your throat. You feel a minute breeze when they open their windows.',
    'The grandson climbs out on a strip of glass. From the clockmaker’s wheel he takes a shaving so thin that the old people can read through it again.'],
  ['Ladder guild','spring',3,'fang',2,'mrNest','The whole country is on the rungs of a long ladder. They’ve eaten the top four. Against the bottom somebody has leaned a wheel.',
    'They tend a little plot between your knuckles. Each new grain of wheat has to be hauled up on a winch.',
    'They cut a straight shaft from a moulted feather. For three days, they say, no one will have to descend the ladder for food.'],
  ['Deaf astronomer','sight',3,'song',3,'mrCellar','A brass capsule with a round window. The person inside walks the circumference with a piece of chalk, counting your footsteps.',
    'Where her chalk squeaks on your bones you see little stars.',
    'She instructs you by a series of very small kicks to turn toward a faint point of light. The Cistern bubbles. She has found an inhabited star in a drop of water.']
]
export const startTenants=()=>({cabin:-1,kin:[],history:[],ward:'',songDay:0,watch:'',walks:[]})
function open(f,i) {
  const t=tenants[i],s=stats(f)
  return s[t[1]]>=t[2] && s[t[3]]>=t[4]
}
const space=([,a,x,b,y])=>a+' '+x+' and '+b+' '+y
export function tenantsText(c) {
  const f=c.f
  if(c.at==='mrTongue' && f.kin.length<3) return 'A door in a tooth. An inn in the door. The keeper, small enough to climb your sleeve, needs reliable lodgings for her guests. Carry one party at a time. When a room closes for lack of a particular shape, the guests sleep until it opens again.'
  if(c.at==='mrRib' && f.kin.length===3 && !f.ward) return 'Rusk is looking at you very closely. The voices that were nearly inaudible when the first guests moved in are loud enough for him to make out whole sentences now.'
  if(f.cabin>=0 && tenants[f.cabin][5]===c.at) return 'Your guest has business here. '+(open(f,f.cabin)?'All the windows are open.':'Open their room with '+space(tenants[f.cabin])+'.')
}
export function lodgings(c,add) {
  const f=c.f
  if(c.at==='mrTongue' && f.cabin<0) {
    const a=menu(c,add,'The inn inside a door')
    tenants.forEach((t,i)=>{
      if(!f.kin.includes(i)) a('rent'+i,'House the '+t[0].toLowerCase(),space(t)+'. Carry to '+c.place(t[5]).name+'.',()=>{
        f.cabin=i
        c.log(t[6]+' '+t[7])
      },{disabled:open(f,i)?'':'Need '+space(t)})
    })
  }
  if(f.cabin>=0) {
    const i=f.cabin,t=tenants[i]
    if(c.at===t[5] && open(f,i)) {
      const stay=menu(c,add,'A request from inside')
      stay('share','Offer permanent citizenship','Gain a tiny resident workshop and a share of its work.',()=>{
        f.kin.push(i);f.history.push(i);f.cabin=-1
        c.log(t[8]+' Back in your bones, a work party begins to paint the shutters.')
        c.xp('heart',2)
      })
      stay('settle','Help the guests settle here','Receive a gem and leave their place empty.',()=>{
        f.kin.push(i);f.cabin=-1
        c.log(t[8]+' The last case goes out on a pole. They leave a stone too big for anyone in the house to lift.')
        c.give('gem');c.xp('craft',2)
      })
    }
    if(c.at==='mrTongue') add('quit','Return your guests to the inn',{group:'The inn inside a door'},()=>{
      f.cabin=-1
      c.log('You lower a bootlace down to the inn. The procession of cases takes most of the morning.')
    })
  }
  if(c.at==='mrRib' && !f.ward && f.kin.length===3) {
    const a=menu(c,add,'A smaller god')
    if(f.history.length) a('compact','Accept the office of shelter','Bind the workshops to your shape. Make goods at the landing every day.',()=>{
      f.ward='oath'
      c.log('Rusk sets out a spoon of water on the table. Very slowly a man in a small red hat sails across it in a boat made of folded paper. On the paper is a copy of the first prayer ever addressed to you. It says, When you are tired we can carry you a little way.\n\nWake your adaptations and ask for a carry on the Rib Roads or at a crossroads outside Ard. Leave the workshops idle that day. The residents know how to put you into a wax imprint while you sleep.')
      c.mark('small','Answered a prayer from inside your own body')
    })
    a('release','Give the houses to Rusk','Move everyone still aboard into the door. They will teach you to stitch.',()=>{
      f.ward='door'
      f.history=[]
      c.log('The tooth doors open inward. The terms of the leases are very clear. Every apartment has a small window looking out on the road, and an excellent view of you when you pass.')
      c.mark('teeth','Found a home for the people of the tooth inn')
    })
  }
  if(c.at==='mrRib' && f.ward==='door') add('stitch','Stitch a visiting skin',{cost:{cloth:1},hint:'Two silk and two sap.',hours:2},()=>{
    c.give('mrSilk',2);c.give('mrSap',2)
    c.log('The little people do the fine work around the eyes. Your job is to hold the head still.')
  })
  if(c.at==='mrRib' && f.ward==='oath' && c.day>f.songDay) {
    const ready=f.history.filter(i=>open(f,i))
    const items=['gem','wood','ink']
    const gift=ready.map(i=>c.item(items[i]).name+' × '+(i?3:1))
    add('workshops','Knock on your breastbone',{hint:'In place of a carry today · '+list(gift),disabled:ready.length?'':'Reopen a workshop with '+f.history.map(i=>space(tenants[i])).join(' or ')},()=>{
      f.songDay=c.day
      for(const i of ready) c.give(items[i],i?3:1)
      c.log('Cargo on little boats washes out onto the shore of your palm. '+list(gift)+'.')
      warm(c,-ready.length)
    })
  }
}
export function tenancy(c) {
  const f=c.f
  if(f.cabin>=0) {
    const t=tenants[f.cabin]
    return t[0]+' aboard. Take to '+c.place(t[5]).name+' with '+space(t)+'.'
  }
  if(f.kin.length===3 && !f.ward) return 'Return to Rusk with the news of your tenants.'
  if(f.ward==='oath')return 'Residents · '+f.history.map(i=>tenants[i][0]+(open(f,i)?' awake':' asleep')).join(', ')+'. '+(f.songDay===c.day?'Off duty today.':'Choose workshops at the landing or a carry outside with adaptations awake.')
}

// Each resident knows one half of a road. Order matters. Only public hubs
// allow a departure, never a sealed encounter or gated town.
const watches=[
  [
    ['market','cloth',2,'The old people take a stall and do a brisk trade in bottles that have trapped a little of your snoring. You wake to the sound of someone trying out a cork.'],
    ['pass','rope',2,'Across the high cut a bridge has lost its middle. They fill it with arches of blown glass, each rung in the guild ladder leaning against the next. The last man out kicks the first rung loose.'],
    ['quay','oil',3,'They grind a lamp for the quay and teach it to wink at the stars. The first answer is from a boat under the wharf. A pilot has been living there for eleven years.']
  ],[
    ['mine','iron',2,'The guild has let the glassblowers down among the copper. They come back up holding a hot green bubble, and inside it the air the miners lost on the day the roof fell.'],
    ['woods','wood',4,'Your feet stop. The guild goes on up. You wake in the fork of a beech with a sparrow’s egg balanced in your mouth. All the men come down backwards with little pots of honey.'],
    ['ruin','ink',3,'They aim your long bones through the holes in the roof. On the last rung of a ladder the astronomer marks the first place the stars will come through when the rest falls in.']
  ],[
    ['under','gem',1,'She signals with a looking glass. Deep down in the lake her little star signals back. The grandson goes out alone in his diving bell and comes back engaged.'],
    ['fen','herb',4,'Each light in the marsh has a different height. The astronomer measures them against your shadow. At the shortest one a man drops off a ladder into your outstretched hand. He is very cold.'],
    ['coast','salt',4,'The astronomer borrows your whole ear for a dish to catch the greetings of the sky. She writes out the reply for you on the flat side of a shell. It is a request to speak up.']
  ]
]
const hubs=new Set(['bone','inn','green','jade','parasiteAcre',...watches.flat().map(r=>r[0])])
const bodies=f=>[f.parts,...f.imprints]
const fits=(parts,i)=>parts&&open({parts},i)
export function carry(c,add){
  const f=c.f
  if(f.ward!=='oath'||!f.abroad||!hubs.has(c.at)||f.songDay===c.day)return
  const a=menu(c,add,'The people inside')
  if(!f.watch){
    a('carry','Ask the residents to carry you','Sleep on the road. Recover 10 health and choose your waking shape. Uses today’s workshop shift.',()=>{
      f.watch='roads'
      c.log('“We can do it in two watches,” says the little man. “At the change we can put you into one of the wax faces. Tell us where you want to wake.”\n\nThe first crew must be awake now. The second needs a room in your waking body. Reverse the order for another road. From the far end of any road the same crews can take you back to the Rib Roads.')
    },{hours:0})
    return
  }
  a('stay','Stay here','Leave the shift unused.',()=>{f.watch='';c.log('The watchmen go back to bed.')},{hours:0})
  for(const i of f.history)for(const j of f.history){
    const id='road'+i+j
    if(f.watch!=='roads'&&f.watch!==id)continue
    const [end,item,n,line]=watches[i][j],to=c.at===end?'bone':end
    const route=tenants[i][0]+' → '+tenants[j][0]
    if(f.watch==='roads'){
      a(id,'Wake at '+c.place(to).name,route+' · '+n+' × '+c.item(item).name+'. '+(f.walks.includes(id)?'Travelled before.':'New road.'),()=>{
        f.watch=id;c.log('“And what will you be in the morning?” The second watch needs '+space(tenants[j])+'.')
      },{hours:0,disabled:!open(f,i)?'Start with '+space(tenants[i]):!bodies(f).some(p=>fits(p,j))?'Keep or imprint '+space(tenants[j]):''})
      continue
    }
    bodies(f).forEach((parts,k)=>{
      if(!fits(parts,j))return
      a('wake'+k,(k?'Imprint '+k:'Current shape')+' · '+partNames(parts),c.place(to).name+' · '+route+'. Keep this shape, heal 10, gain '+n+' × '+c.item(item).name+'.',()=>{
        f.watch='';f.songDay=c.day;f.parts=[...parts]
        c.heal(10);c.give(item,n);c.move(to)
        c.log((k?'At the change of watch you feel a little hand, very hot, undoing the buttons down your spine. ':'')+
          (to==='bone'?'You wake with the imprint of hundreds of tiny hands on your soles. At the foot of the first rib someone has set a dish of cold water out for them.':line))
        if(!f.walks.includes(id)){
          f.walks.push(id)
          if(f.walks.length===1)c.mark('carried','Let the people inside carry you')
          if(f.walks.length===9){
            c.mark('atlas','Walked the nine roads in your sleep')
            c.give('mrAtlas')
            c.log('The first map of your body drawn from the inside. Someone has pricked a little hole where you are now. You can see daylight through it.')
          }
        }
      },{hours:4})
    })
    a('roads','Choose another road','',()=>{f.watch='roads';c.log('They unroll the little map again.')},{hours:0})
  }
}
