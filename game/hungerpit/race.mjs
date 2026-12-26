// A run belongs to one pasture. Rivals try to outbid the previous leader,
// move around the same visible course and can benefit from player help.
import {poolChoices} from './brood.mjs'
import {lanes,gain} from './field.mjs'

const names=['You','Tal','Oli']
const key=['stars','red','blue']
function board(r){
  const n=r.ring-12
  const a=(r.seed+Math.floor(n/3)*2+n)%3,b=(a+(n%2?1:2))%3
  const pots=[1,1,1]
  pots[a]=3
  pots[b]=2
  // Tal follows the densest shoal. Oli takes the inside line and follows
  // the last winning boat if she falls too far behind.
  const lead=Math.max(r.red,r.stars)
  const left=r.red<r.stars?3:2
  const other=r.blue+3<lead?a:b
  const right=r.blue+3<lead?4:1+(n%3)
  const where=[-1,r.decoy?2-a:a,other]
  if(r.pact&&r.room>=0){
    const a=(r.room+1)%3,b=(r.room+2)%3
    const rich=pots[a]>pots[b]?a:b,lean=rich===a?b:a
    where[1]=r.red<=r.blue?rich:lean
    where[2]=r.red<=r.blue?lean:rich
  }
  const speed=[1+r.sprint+(r.cats||r.drove&&r.herd>=4?1:0)+(r.light?1:0),left,right]
  return {pots,where,speed}
}
export function raceInfo(r){
  const {pots,where,speed}=board(r)
  return (r.pact?'Three nets '+r.nets+'/7 · need 14 stars apiece. ':'')+'Star run to 24 · you '+r.stars+' / Tal '+r.red+' / Oli '+r.blue+' · fed '+r.share+'/9. Supper at '+(Math.floor(r.ring/3)+1)*3+'.\n\nShoals '+pots.join(' / ')+' (Wall / Shaft / Plume). Your speed '+speed[0]+', Tal '+speed[1]+' in '+lanes[where[1]]+', Oli '+speed[2]+' in '+lanes[where[2]]+'. Ties go to you.'
}
export function raceStep(old,lane){
  const {pots,where,speed}=board(old)
  where[0]=lane
  return (r,hit,notes)=>{
    const out=[]
    for(let l=0;l<3;l++){
      let fast=-1
      for(let i=0;i<3;i++)if(where[i]===l&&(fast===-1||speed[i]>speed[fast]))fast=i
      if(fast!==-1){
        r[key[fast]]+=pots[l]
        out.push(names[fast]+' +'+pots[l])

      }
    }
    if(r.pact){
      if(out.length===3){r.nets++;out.push('three nets')}
      r.room=-1
    }
    r.report=out.join(', ')+'.'
    notes.push(r.report)
    r.decoy=false
  }
}
export function raceOptions(c,add,job){
  const r=c.f.r
  if(r.pact&&r.shell){
    for(let i=0;i<3;i++)job('room'+i,'Clear the '+lanes[i]+' lane','Spend one shell. Both crews leave this lane open for you. The crew behind takes the better of the other two.',()=>{
      r.shell--;r.room=i
      c.log('Two strokes on the rim of the shell and a third for the turn. They make room for you.')
    })
  }
  if(r.belly>=2)job('sprint','Pull for the shoal','−2 fullness. +3 speed, cross two lanes this ring.',()=>{r.belly-=2;r.sprint=3})
  if(r.shell)job('pole','Spring a shell','−1 shell. +2 speed, cross two lanes this ring.',()=>{r.shell--;r.sprint=2})
  if(r.gold&&!r.light)job('light','Burn a running light','−1 amber. +1 speed for the rest of this race.',()=>{r.gold--;r.light=true})
  if(r.grass&&board(r).where[1]!==1)job('decoy','Throw out a green sail','−1 clover. Tal chases it to the opposite bank this ring.',()=>{r.grass--;r.decoy=true})
  if(r.stars&&r.share<9)job('feed','Drop stars to Goodwife','Give up to 3 of your stars to the ray. She showers you with roots and food.',()=>{
    const n=Math.min(3,r.stars,9-r.share)
    r.stars-=n;r.share+=n;gain(r,'root',n);gain(r,'belly',n)
    c.log('Stars strike the lid of her eye like little lights on a black parade ground. The enormous lashes beat once.'+(r.share===9?' And once more, quite deliberately.':''))
  })
  add('standing','Read the rules of the star run',{hours:0},()=>c.log(rules))
}
const rules='Catch the live stars that rise each ring. Each shoal goes to the fastest boat in its lane. Ties favour you, then Tal. Your speed starts at one. A stoat or four trained snails add one, as does a burning light. You can sprint or spring a shell to change two lanes. Tal follows the biggest catch, pulling harder if behind you. Oli takes second pick until she falls at least four behind the leader. Then she charges for first.\n\nAt 24 the biggest haul gets to use the town’s one working press. Tal wants lamp oil. Oli wants varnish. Or give up your stars along the way. Feed nine to Goodwife and see if Pip is right about her.'
export function raceScene(c){
  const f=c.f,r=f.r
  if(r.ring===12)return (f.reunion==='son'?'Pip’s great-grandson has been given the key to the dairy. ':r.cow?'Half the quay is shouting Lark’s name. A man up a ladder, tears standing in his beard, is trying to milk her over the rail. ':f.dairy?'Lark and Pip stand in the open door of the dairy. ':'Pip has set out his old bucket at the quay. ')+'The race starts below the town. Twelve rings to catch the wild stars. You can rest here.'
  if(r.nurseryBoat&&r.ring===24)return 'The pilots have tied the young rays to their wrists with three-stranded cords. Each one has a place to take them. You can rest here.'
  if(r.pending)return r.child+' has come of age. Reeds '+r.rise+', shellfish '+r.sink+', flies '+r.level+', songs '+r.songs+'. Choose a home before leaving or let the nursery keep this calf.'
  if(r.ring===24)return (r.pact?'Three nets '+r.nets+'/7, need 14 stars each. ':'')+'Catch · you '+r.stars+' / Tal '+r.red+' / Oli '+r.blue+'. Goodwife ate '+r.share+' of nine. '+(r.judged?'The press has fallen silent.':'Weigh in before you leave to claim a result.')
  return 'New country. The town has kept up with you. A row of children line the edge, waving long white socks.'
}
function claim(c){
  const f=c.f,r=f.r
  r.judged=true
  f.runs++
  c.xp('wild',3)
  c.give('coin',4+Math.min(9,r.stars))
  c.mark('race','Ran the stars against Tal and Oli')
  if(r.share===9&&!f.awake){
    f.awake=true
    c.give('hungerpitVane')
    c.mark('eye','Woke the Goodwife')
    c.log('Your nine stars have found each other. They are swimming in a little group under the glass of the great eye. The pupil tracks them. Four black fins open out of the fields.\n\nThe dairyman kisses you on the mouth, too hard, and runs off to catch the milk cans. The town has taken its first turn in six hundred years. There is a whole weather vane in the pocket of your coat.')
  }
  if(r.pact){
    if(r.nets>=7&&Math.min(r.red,r.blue,r.stars)>=14){
      f.shared=true
      c.mark('nets','Made the star press common property')
      c.log('Nobody knows how to claim it. The three of you stand for a moment with your hands overlapping on the hook. Then Oli takes a cold chisel and cuts off three little lengths of the chain. “You won’t need to race me for it again.” From now on each of you has a turn at the press, even in defeat.')
    }else c.log('Tal unwraps her arithmetic slate. She has drawn a row of little boats for each run where all three crews got a share. “Show them this at the school,” she says. “Let them know we’ll try again.”')
  }
  const won=r.stars>=Math.max(r.red,r.blue)
  const tal=r.red>=r.blue
  if(won){
    f.wins++
    r.press=true
    c.mark('victor','Held the weight of the town in stars')
    c.log('Last to the scales, first to the press. They lend you the heavy hook for walking on the great screw.')
  }else{
    press(c,tal?'lamp':'wing')
    if(f.shared){
      r.press=true
      c.log((tal?'Tal':'Oli')+' took first turn. By the three-net rule you have the next.')
    }else c.log((tal?'Tal':'Oli')+' won the press. They pay your share in clipped pennies.')
  }
}
function press(c,k){
  const f=c.f,r=f.r
  r.press=false
  if(k==='lamp'){
    c.give('oil',3)
    c.mark('lamp','Lit the schools on Goodwife')
    f.school=true
    c.log('They burn oil in three hundred classroom lamps. From the edge of town it is like looking into a goldsmith’s box. The children have been learning their letters by touch for so long that at first they shut their eyes to read. Take three flasks. Your next herding raft starts with a spare shell.')
  }else if(k==='wing'){
    c.give('hungerpitSail')
    c.mark('wing','Opened the varnish works')
    f.wing=true
    c.log('Oli paints the wings on the floor in strips as thin as onionskin. When she can stand it no longer she buckles you into the first pair and boots you out through the open wall. With these on your back you can cross the shaft in one go.')
  }else{
    c.mark('kitchen','Put the stars up for winter')
    f.pantry=true
    c.give('hungerpitCake',3)
    c.log('The cakes come out glossy and black, studded with the small white bones of the stars. Three for you and a winter’s supply for the town. The cook sets aside a crate for your next visit.')
  }
}
export function shore(c,add){
  const f=c.f,r=f.r
  if(r.ring===12){
    if(!f.drove&&!r.chair&&r.herd>=4&&!r.kills&&!r.bites)add('drove','Show the drovers your unbroken herd',{hours:0,hint:'Learn to pull with four snails instead of a stoat. Keep your herd.'},()=>{
      r.drove=f.drove=true
      c.mark('drove','Brought a grazing team through on green food')
      c.xp('wild',2)
      c.log('They pick the four smallest and tie a little tuft of grass to the foremost horn of each one. “You have to let them catch it sometimes.” When you pull them up, the rope is humming. From now on four snails give the same speed as a stoat.')
    })
    if(!f.pip)add('pip','Ask Pip about the churn',{hours:0},()=>{
      f.pip=true
      c.log('“Gilly’s boy,” he says. You look again. He might be seventy. “I was wrapping the bell to keep it quiet. Only meant to bring Lark down to the lower field. The whole hill gave. Years I spent looking for her before I found a boat.”\n\nHe keeps testing the air over your head with his hand, as if a familiar face might press through. “How old is Mam now?” Six months older. You cannot bring yourself to say it.')
    })
    if(f.pip&&r.cow&&f.reunion!=='son')add('dairy','Leave Lark at Pip’s dairy',{hint:'Permanent. She stays below. A milk ration for every racing crew, including yours.'},()=>{
      f.dairy=true;r.cow=false
      c.mark('dairy','Opened Pip’s dairy on Goodwife')
      c.xp('heart',3)
      c.log('It takes him a long time to get the stool to the right height. Lark looks back at him once, with complete confidence that he will sort it out.')
    })
    add('why','Study the shoals',{hours:0},()=>{
      c.log('On Goodwife the sun rises in shoals. Countless little fires come up from below, each with a hard shining spine and the two blind white eyes of a fish. “She used to eat those till we came along,” Pip once said. “I wonder what she’d do if she had a proper breakfast.”\n\n'+rules)
    })
    const launch=()=>{
      if(f.dairy)r.belly=8
      if(f.reunion==='visit'){r.grass=10;gain(r,'root',2)}
      if(f.pantry){gain(r,'grass',3);gain(r,'root',2)}
      r.race=true
      c.move('hungerpitFall')
      c.log('A red sail and a blue. Tal’s schoolchildren are on the bank giving her advice at the tops of their voices. Oli takes her head in both hands for a moment and then plunges straight over the side.')
    }
    add('run','Enter the star run',{hint:'Twelve more rings. Weigh in at 24. Bring a stoat'+(f.drove?' or four snails':'')+' for speed.'},launch)
    if(f.runs&&!f.shared)add('pact','Propose the three-net rule',{hint:'Cooperative race. Spread out for seven rings and finish with at least 14 stars each. Win a turn at the press on every future run.'},()=>{
      r.pact=true;r.nets=0;r.room=-1
      launch()
      c.log('“Thirty years the red boats have raced the blue,” Tal says. “Think how many suppers we’ve tipped out in the rush.”\n\nEvery ring when all three take a different lane counts. Get seven and weigh in with fourteen stars each. Spend a shell to clear your lane and send the richer shoal to the crew behind.')
    })
  }else if(r.ring===24&&!r.judged){
    add('weigh','Weigh the catch',{hint:f.shared?'Your press turn is assured.':'Ties favour you. The winner gets the press. Everyone earns 4–13 coin.'},()=>claim(c))
  }else if(r.press){
    for(const [id,label,hint] of [
      ['lamp','Light the schools','Three oil. Herding rafts gain a shell.'],
      ['wing','Varnish silk wings','Wear to cross two lanes in one ring.'],
      ['cake','Bake star cakes','Three cakes. Future runs start the race with two extra roots and three clover.']
    ])add(id,label,{hint},()=>press(c,id))
  }else if(f.awake){
    poolChoices(c,add)
    if(!r.pending)add('beyond','Pioneer the deep stream',{hint:'Endless fall. Lift every six rings. Meet the town every twelve.'},()=>{
      r.race=false
      c.move('hungerpitFall')
      c.log('Goodwife parts her lips to let you through. Down there the stars are thick as hedges.')
    })
  }
}
