// Optional practice runs in a loaned room or an actual managed room on jacks.
// Only explicit actions here move the tide. The wing is read, never consumed.
// deeds:pilot gives the keeper of the Crooked End a seventh house guest.
import {cell,hasAny,label,free,reputation} from './base.mjs'
const places=['Bell quay','Tannery','Dye vats','Lock hut','Low market','Laundry','Cattle stair','Turnbridge','Sailors’ home']
const graph=[[1,3],[0,2,4],[1,5],[0,4,6],[1,3,5,7],[2,4,8],[3,7],[4,6,8],[5,7]]
// Each manifest entry: party, pickup, destination, space, latest landing,
// boarding voice, arrival voice. An overdue passenger is never lost.
const trips=[
  ['The dry run',[
    ['Fanny',0,2,1,4,'A tall woman with a bucket of knives. The handles are the cleanest part of her.','She puts the knives to soak, then breaks the ice on a little pool of colour with the back of her hand.'],
    ['The widower',1,4,1,6,'“I’m waiting for my other half.” He shows you a photograph. A few doors up, a boy is running towards you with a folding chair.','He sets up the chair and sits down facing the spot where the water is coming over the sill.'],
    ['Mum and the twins',5,7,2,12,'One baby in a sling. The other a shape under the woman’s coat. Both looking very thoughtfully out at the world.','The waiting aunt takes one baby and holds out the other arm. “Oh, no,” says their mother. “I’d miss the weight.”'],
    ['Aunt Moss',7,0,1,18,'She has made a kind of headgear out of a baling tin, two fish and an old pair of socks.','“It was meant to be a surprise,” she says, giving the fish to a man who looks, in fact, remarkably surprised.']
  ],'The village women take down the blue ropes that marked the depth of last year’s flood. This year they need another yard.'],
  ['A night at the races',[
    ['Goose',3,6,1,5,'A boy named Goose. He is turning a wooden whistle over in his mouth without making a sound.','At the first step he blows it. Out of the dark come at least a hundred geese.'],
    ['The bookies',0,8,2,8,'Two identical women carrying little black bags. “We thought we’d go in the same boat. We never go anywhere together now.”','They settle their bags on a ledge and start taking bets on what time their own feet will get wet.'],
    ['A bay mare',6,2,2,13,'She puts one foot out, judges the floor, thinks better of it. It takes two old apples and your good nature.','A jockey puts his arms round her neck. Right up to the elbow his sleeves are dry.'],
    ['The starter',8,1,1,16,'A well dressed old man smells very strongly of the water. “I say. Would you happen to have a dry match?”','He stands on a barrel. The water is at his knees. He strikes a match. A whole field of lights goes on across the drowned pasture.'],
    ['Miss Hutt',5,0,1,21,'“There’s nothing wrong with the horse,” she says. “It’s me wants putting down.”','A strong girl puts her down on the step. Miss Hutt closes her eyes, smiles, asks to be put up again.']
  ],'One horse finishes the race. It is the little grey thing nobody saw leave the line. It has been swimming, quite contentedly, in the wrong direction.'],
  ['The house at the bottom',[
    ['Bo',0,4,1,4,'The carter is carrying his boots. He has threaded the laces through the buttonholes of his shirt.','“You’ll want the deep channel for the last leg.” He sketches it with a wet toe.'],
    ['The understudy',4,1,1,7,'A child in a very wet bear skin. A little hand pokes out at the neck.','For two steps she is a girl again. Then she goes down on all fours and pads away into the dark.'],
    ['A family of three',2,6,3,14,'A man and a woman carrying a whole bed with someone in it. You recognise the smell of the moving hill before you recognise the shoes.','The occupant of the bed waves, just a little. The water has left a fine blue edge along the sheet.'],
    ['The ferryman',7,5,1,17,'He is carrying a plate of food above his head. “My son. He’s been at the laundry since daybreak. I worry he won’t remember to eat.”','The two men sit together on the laundry roof. They eat in silence, dipping their bread in the same gravy.'],
    ['Two singers',8,3,2,21,'They keep a song going, in the round, so that nobody has to think about what is happening to the town.','One last bar to go, and the youngest singer has lost her voice. You take it up for her.'],
    ['The bottom tenant',3,0,1,24,'A woman named Hop. The cuffs of her black dress are embroidered with shoals of very small fish. She would like to see the hill when it is dry.','She puts her hands on the quay and presses. “That’s a house I could live in. The one you brought with you.”']
  ],'A building breaks the surface at the far end of the street. It stands there a long time, like a passenger hoping you will turn round and come back.']
]
export const riverInit=()=>({boat:null,crossings:[0,0,0],regatta:[]})
export const afloat='deedsFlood'
const today=f=>trips[f.boat.race][1]
const shore=(f,i)=>f.boat.aboard.includes(i)
const waiting=(f,i)=>!shore(f,i)&&!f.boat.done.includes(i)
const done=f=>f.boat.done.length===today(f).length
const seats=f=>f.boat.aboard.reduce((n,i)=>n+today(f)[i][3],0)
const current=b=>b.turn%6<3?1:-1
const pay=(b,i)=>b.turn<=(b.room.supper?2:0)+i[4]
const arrow=n=>n>0?'downriver':'upriver'
const ferry=c=>{
  const f=c.f,r=f.wing||cell('bed')
  const fits=tags=>r.things.some(id=>hasAny(c,id,tags))
  const supper=r.kind==='stove'||fits('food grain tea')||c.done('hearth:cherry')
  const cap=3+Number(['common','stable','shop'].includes(r.kind))+Number(fits('bedding cushion'))
  const oars=Number(['bench','cistern'].includes(r.kind))+Number(c.trait('sail')>0||fits('tool'))+Number(r.grade>=3)
  const hull=Number(c.state.flags.hearth?.rule==='p0')
  return {cap:cap+hull,supper,oars:oars+hull,name:f.wing?label(r):'Loaned bedroom'}
}
const boatDesc=r=>r.name+' · '+r.cap+' places · '+r.oars+' free strokes against the tide'+(r.supper?' · meals buy two extra bells':'')
export function dock(c,add){
  if(c.at!=='quay'||!c.f.stories.length)return
  add('flood','Ferry a room down Sump Street',{hint:'Pilot a borrowed bedroom or a room on jacks through the flooded quarter. No risk to property.'},()=>{
    c.move(afloat);c.log('Along the edge of Sump Street a great many people are standing at the ends of their gardens in boats. The gardens are six feet under the water.')
  })
}
export function riverScene(c){
  const f=c.f,b=f.boat
  if(!b)return '“We’ve enough rafts,” says Bo. “We just haven’t got any rooms.”\n\n'+boatDesc(ferry(c))+'\nA bigger room or bedding carries more people. A kitchen buys time. Strong walls, tools and a workshop help you fight the tide. No room on jacks? Borrow one.\n\nEach call earns an estate fee. Reach every destination to unlock the next run. Late arrivals are safe but don’t count for prizes.'
  if(done(f))return trips[b.race][2]+'\n\n'+b.score+'/'+today(f).length+' parties on time in '+b.turn+' bells.'
  return trips[b.race][0]+' · at '+places[b.at]+' · bell '+b.turn+' · '+arrow(current(b))+' for '+(3-b.turn%3)+' more bells.\n'+
    boatDesc(b.room)+' · '+seats(f)+' occupied · '+b.oars+' strokes left\n'+
    [0,3,6].map(i=>places.slice(i,i+3).map((t,k)=>b.at===i+k?'['+t+']':t).join(' — ')).join('\n')+
    '\n\nDownriver is east or south. Row against the tide for two bells or spend a stroke for one. Stops above and below line up in columns. Boarding and landing are free.\n'+
    today(f).map((p,i)=>b.done.includes(i)?'':p[0]+' ('+p[3]+') · '+(shore(f,i)?'aboard':places[p[1]])+' → '+places[p[2]]+' by '+(p[4]+(b.room.supper?2:0))).filter(Boolean).join('\n')
}
function finish(c,b){
  const f=c.f,n=b.race,perfect=b.score===today(f).length,first=!f.regatta.includes(n)
  const fee=b.score+(first?7:2)
  f.reserve+=fee
  if(first){f.regatta.push(n);reputation(f,1);f.relief+=2}
  if(perfect&&f.crossings[n]!==b.score){
    c.give('gem',2);c.log('The landing committee have set aside two stones from the old bridge for a perfect crossing.')
  }
  f.crossings[n]=Math.max(f.crossings[n],b.score)
  c.log('Bo sees the room safely hauled ashore. '+fee+' coin for the estate. Best on time · '+f.crossings[n]+'.')
  if(f.regatta.length===3&&c.mark('pilot','Brought Hop through the flood on Sump Street'))c.log('Hop would like to visit the Crooked End at Houndfell. Look for her in Guests.')
  if(f.crossings.every((v,i)=>v===trips[i][1].length))c.mark('lifeboat','Made every landing in time on Sump Street')
  f.boat=null
}
export function river(c,add){
  const f=c.f,b=f.boat
  add('bankSide','Walk back to Orr Ferry',{group:'Shore',hint:'Pause the current run. Returning picks up at the same bell.'},()=>{c.move('quay');c.log('You step on a door floating in the water and then another. The third is solid ground.')})
  if(!b){
    trips.forEach(([name,parties],race)=>{
      if(race>f.regatta.length)return
      add('launch'+race,name+' · best '+f.crossings[race]+'/'+parties.length,{hours:2,hint:boatDesc(ferry(c))},()=>{
        const room=ferry(c)
        f.boat={race,room,at:0,turn:0,done:[],aboard:[],score:0,oars:room.oars}
        c.log('The raft sinks a few inches and holds. A hand goes out from the first floor and catches the chimney.')
      })
    })
    return
  }
  if(done(f)){
    add('haulIn','Haul the room ashore',{hours:1,hint:'Earn '+(b.score+(f.regatta.includes(b.race)?2:7))+' estate coin. First perfect run per route adds two gems.'},()=>finish(c,b))
    return
  }
  today(f).forEach(([name,pick,put,size,limit,say,end],i)=>{
    if(waiting(f,i)&&pick===b.at)add('board'+i,'Board '+name+' · '+size,{...free,group:'Gangplank',
      disabled:size+seats(f)>b.room.cap?'Need more space':'',hint:'Bound for '+places[put]+'.'},()=>{
      b.aboard.push(i);c.log(say)
    })
    if(shore(f,i)&&put===b.at)add('landParty'+i,'Land '+name,{...free,group:'Gangplank',hint:pay(b,today(f)[i])?'On time.':'Late, but safe.'},()=>{
      b.done.push(i);b.aboard=b.aboard.filter(x=>x!==i)
      if(pay(b,today(f)[i]))b.score++
      c.log(end)
    })
  })
  for(const n of graph[b.at]){
    const against=(n-b.at)*current(b)<0
    const go=row=>add((row?'oar':'row')+n,(row?'Pull hard to ':'Float to ')+places[n],{
      hours:1,group:'Tide',hint:row?'Spend a stroke · one bell.':against?'Two bells against the tide.':'One bell with the tide.'},()=>{
      b.turn+=against&&!row?2:1;b.at=n;if(row)b.oars--
      c.log('Bell '+b.turn+' at '+places[n]+'. '+(b.turn%3===0?'The loose things in the water begin to drift the other way.':'A woman calls down the distance from the window.'))
    })
    go(false);if(against&&b.oars)go(true)
  }
  add('moor','Moor for one bell',{hint:'Recover one spent stroke. The tide turns every three bells.'},()=>{
    b.turn++;b.oars=Math.min(b.oars+1,b.room.oars);c.log('For a moment the house is still. You hear the cutlery settle.')
  })
  add('abandonBoat','Hand over to the relief crew',{group:'Shore',hint:'Abandon this attempt. No fee and no loss of goods.'},()=>{
    f.boat=null;c.log('Bo draws alongside with three beds lashed together. “Fancy a change of watch?”')
  })
}
