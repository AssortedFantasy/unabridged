// The underside has a private copy of the mirrors. Jobs are independent and
// can be combined in one voyage. Cargo is secured only on returning to B2.
import {cells,neighbors,light,hues,names} from './optics.mjs'
import {map,labels,title} from './year.mjs'
const jobs={
  0:{name:'The nursery',task:'Open in the dark. Then reach B2 in three beats.',weight:1,
    story:'The nursery comes off the die in one piece. A child in a bucket helmet sits by the hot stove, feeding it shavings of lead. “Two scoops and a half,” she says. “It’s all there is.”',
    home:'The children run a length of blue bunting out between the houses. That’s how they count themselves. One knot for each of them. For half the year the street is in shade.'},
  2:{name:'Nall’s cell',task:'Gold only, or write him a pass with ink.',weight:1,
    story:'Linnet’s husband comes up the ladder carrying a cage of yellow finches. “My apprentices,” says Nall. “Perfectly safe to come out by night. By day they’d be worth sixpence each.”',
    home:'Nall stands a long time looking at the youth who has his nose. At last he puts the cage down. “Son, I’d been rehearsing how to pick you up.” Ot, who has a pilot’s arms, picks him up.'},
  6:{name:'The wedding band',task:'Pull them free in blue light. They’ll fall asleep after each stamp unless you keep moving.',weight:1,
    story:'Fourteen drumsticks pop up out of the black water and start beating time on the hull. Seven drummers follow. “Once we stop playing we go back in,” shouts the nearest.',
    home:'Instead of docking, the drummers take the cutter right round the shore. You hear them coming back an hour before you see them. At every landing stage a new couple has got aboard.'},
  8:{name:'The mother die',task:'Stand under the hammer here. Both lights or a bar of iron will cushion the blow. Takes two berths.',weight:2,
    story:'The great steel mouth opens. In the soft negative of the king’s ear, in lettering too small for his own eyes, you find the name of every village the mint has swallowed.',
    home:'Ida has you hold the die edgeways in a flame until the tar burns off. “Look at that.” Under the king’s face a woman in a beaver hat has been minted over. “The first burnisher. That’s my mum.”'}
}
export const sites=Object.keys(jobs).map(Number)
const course=[
  [3,4,5],[2,5,8],[0,1,2],[0,3,6],[6,7,8],[1,4,7],
  [2,5,8],[6,7,8],[0,1,2],[1,4,7],[3,4,5],[0,3,6]
]
const hammer=(v,n=0)=>course[(v.beat+n)%course.length]
const danger=(v,i)=>hammer(v).includes(i)
const strain=v=>v.load.reduce((s,k)=>s+jobs[k].weight,0)
const held=(f,i)=>!f.voyage?.play&&f.saved.includes(i)||f.voyage?.load.includes(i)
const awake=v=>v.load.includes(6)
export function armory(c){
  const f=c.f
  return {
    hull:4+Number(f.busy)+Number(c.rank('craft')>=4||c.trait('guard')>0),
    time:11+Number(c.rank('wild')+c.trait('sail')>=3)+Number(f.council.length>=5)*2,
    belay:1+Number(!!c.state.bag.miDart||c.done('mirror:freight')),
    capacity:2+Number(f.busy)+Number(f.council.length>=6||!!c.state.bag.miSeal)
  }
}
function launch(c,play=false){
  const f=c.f,a=armory(c), ot=f.crew==='ot'
  f.voyage={...a,play,at:4,beat:0,board:f.board.slice(),load:[],shield:[],
    capacity:play?f.council.length>=4?5:Math.max(3,a.capacity):a.capacity,
    time:a.time+(ot?2:0)+(play?6:0),hull:a.hull+(ot?0:2),repair:!ot,belay:a.belay,
    towns:f.seats.slice(),
    spare:c.done('mirror:freight')||!!c.state.bag.miBell}
  f.menu='keel'
  if(play)c.log('Snap of a flag. A broadside of children’s voices from the quay. For the duration of the play Nall agrees to get back in jail and the king’s ear is a great painted pig’s bladder.')
  c.log(ot?'Ot takes the wheel between his great hands. When you look back, the sky is full of his mother’s face.':'Linnet fastens a length of anchor cable three times round the gunwale. “If you hear a bang, duck. It means something else is going to hit us.”')
}
function quit(c,bad){
  const f=c.f
  f.voyage=null;f.menu='council'
  c.log(bad?'The cork in the keel goes. You’re pulled straight up into the light. Everyone you hadn’t got home goes back into the press. The stinging in your hands fades. You can sail again.':'You pull the cork. Back at the anchorage, a gull is trying very hard to walk in your boots. You can sail again.')
}
function dock(c){
  const f=c.f,v=f.voyage
  if(!v.play)for(const i of v.load){
    f.saved.push(i)
    c.log(jobs[i].home)
    c.xp(i===8?'craft':'heart',2)
  }
  if(v.load.length>=3&&c.mark('fleet','Brought three prizes home on one keel')){
    c.give('mirrorlandKeel')
    c.log('From the roof of the wharf, Ida tosses down a little brass whistle. It will wake the ferrymen in any town, even where there is no blue light.')
  }
  if(v.play){
    c.log('The drummers come running round the back of the scenery to take their bows. In the front row of the audience a very large woman takes off her beaver hat. “I went in that boat,” you hear her say. “In a bucket. In my very best bucket.”')
    if(v.load.length===4&&c.mark('revival','Brought the whole company home in a single boat')){
      f.third=true
      c.log('The woman gives you her hat. In the lining, where she keeps her needles, you find a thread of gold bright enough to split the sunlight. You can now install three forks.')
    }
  }else if(f.saved.length===4){
    c.mark('rescue','Broke into the king’s small change')
    c.log('The press comes to a stop. In the silence you can hear the ticking of a smaller press far off in a wood. Linnet calls a meeting on the mother die.')
  }
  f.voyage=null;f.menu='council'
}
function impact(v,i){
  return !danger(v,i)?'clear':v.towns.includes(i)&&!v.shield.includes(i)?'use town shield':'−2 hull'
}
function beat(c,{move=false,cover=false,hammered=false}={}){
  const v=c.f.voyage
  if(!move&&awake(v)&&!hammered){
    v.load=v.load.filter(k=>k!==6)
    c.log('A rest in the music. All seven players go down together like a hand closing. You can find them again at A3.')
  }
  if(!cover&&danger(v,v.at)){
    if(v.towns.includes(v.at)&&!v.shield.includes(v.at)){
      v.shield.push(v.at)
      c.log('The town’s people catch the hammer on a great mattress of sheepskins. It will take all winter to card them out again.')
    }else{
      v.hull-=2
      c.log('The head comes down with a soft thud. Two ribs go in the hull.')
    }
  }
  v.beat++
  fizzle(c)
}
function fizzle(c){
  const v=c.f.voyage
  if(v.hull<=0||v.beat>v.time||v.beat===v.time&&v.at!==4)return quit(c,true)
  if(v.load.includes(0)&&v.beat>v.warm){
    v.load=v.load.filter(i=>i!==0)
    c.log('The stove goes cold. The nursery fades out and reappears on the first coin. Land at A1 to try again.')
  }
}
function voyageScene(c,v){
  const f=c.f,r=light(v.board)
  const state={...f,board:v.board}
  return (v.play?'The play · ':'')+'Cutter at '+cells[v.at]+' · '+v.hull+' hull · '+(v.time-v.beat)+' beats left · '+strain(v)+'/'+v.capacity+' berths · '+v.belay+' free turn'+(v.belay===1?'':'s')+
    '\nHammer now   '+labels(hammer(v))+'   /   next   '+labels(hammer(v,1))+'   /   then   '+labels(hammer(v,2))+
    '\nTown shields   '+(labels(v.towns.filter(i=>!v.shield.includes(i)))||'none')+
    '\n\n'+map(state,{r,pop:f.pop,fit:Array(9).fill(false)})+
    '\n\n'+sites.map(i=>cells[i]+' '+jobs[i].name+' · '+(!v.play&&f.saved.includes(i)?'home':v.load.includes(i)?'aboard'+(i===0?' · '+(v.warm-v.beat)+' warm beats left':i===6?' · keep moving':''):jobs[i].task)).join('\n')+
    '\n\nMove one square or follow the light downstream. Each move, pickup or paid turn takes one beat. The hammer falls after your order. Dock at B2 with hull left. You can come back for the others.'
}
function wake(v){
  const flow=light(v.board).flow,all=new Set([v.at])
  for(const i of all)for(const j of flow[i])all.add(j)
  all.delete(v.at)
  return all
}
function pickUp(c,i,cover=false){
  const v=c.f.voyage
  v.load.push(i)
  c.log(jobs[i].story)
  if(i===0)v.warm=v.beat+4
  beat(c,{cover,hammered:i===6})
}
function sail(c,add,v){
  const f=c.f,i=v.at,ton=light(v.board).tones[i],wakeSet=wake(v)
  if(i===4&&v.load.length)add('dock','Land the cutter',{hours:0,hint:'Keep everyone aboard. End this voyage.'},()=>dock(c))
  if(v.beat<v.time){
    if(jobs[i]&&!held(f,i)){
      const full=strain(v)+jobs[i].weight>v.capacity?'No room. Land your cargo at B2.':''
      const hint=impact(v,i)+(awake(v)?' · Drummers go back to A3.':'')
      if(i===0)add('stove','Lift the nursery',{hours:0,hint,disabled:full||(ton?'Turn both lights away.':'')},()=>pickUp(c,i))
      if(i===2)add('nall',ton===1?'Signal Nall with gold':'Forge a pass for Nall',{hours:0,hint,cost:ton===1?{}:{ink:1},disabled:full},()=>pickUp(c,i))
      if(i===6)add('band','Pull up the drummers',{hours:0,hint,disabled:full||(!(ton&2)?'Bring blue to A3.':'')},()=>pickUp(c,i))
      if(i===8){
        const wait=full||(!danger(v,i)?'Wait for the hammer at C3.':'')
        add('die','Catch the die as it falls',{hours:0,hint:ton===3?'Both lights hold the hammer off.':hint,disabled:wait},()=>pickUp(c,i,ton===3))
        if(ton!==3)add('prop','Brace the die with iron',{hours:0,hint:'Take it without damage to the hull.',cost:{iron:1},disabled:wait},()=>pickUp(c,i,true))
      }
    }
    for(const j of new Set([...neighbors[i],...wakeSet])){
      const byLight=!neighbors[i].includes(j)
      add('row'+j,(byLight?'Ride to ':'Row to ')+cells[j]+' · '+title(f,j),{hours:0,group:'At the oars',hint:impact(v,j)+(j===4?' · landing':'')},()=>{
        v.at=j
        c.log(byLight?'The river of light comes up under the keel. In the time it takes to lift an oar, you are at '+cells[j]+'.':'You ship the oars at '+cells[j]+'.')
        beat(c,{move:true})
      })
    }
    add('trim','Turn a mirror below deck',{hours:0,hint:v.belay?'Free turns left · '+v.belay:'One beat. The hammer will fall.'+(awake(v)?' The band will go back.':'')},()=>{f.menu='trim'})
    if(v.load.includes(0)&&!v.stoked)add('stoke','Feed the nursery stove',{hours:0,cost:{wood:1},hint:'Once per dive. Six more warm beats, no time cost.'},()=>{
      v.stoked=true;v.warm+=6
      c.log('The great log goes into the mouth of the stove in small splinters. Someone has carved tiny animals out of the bark.')
    })
    if(v.repair)add('oakum','Ask Linnet to mend the hull',{hours:0,hint:'Once. +3 hull and block this blow. Takes a beat.'},()=>{
      v.hull+=3;v.repair=false
      c.log('Linnet hammers the last seam shut with her good shoe.')
      beat(c,{cover:true})
    })
    if(v.spare)add('ring','Ring the bell underwater',{hours:0,hint:'Once. Send the hammer two beats ahead. No time passes.'},()=>{
      v.spare=false;v.beat+=2;v.time+=2
      if(v.load.includes(0))v.warm+=2
      c.log('Two blows fall somewhere in the distant woods. A pair of owls goes up.')
    })
    add('hold','Hold position',{hours:0,hint:'One beat · '+impact(v,i)+(awake(v)?' · lose the band':'')},()=>{
      c.log('The water slaps the side of the cutter.')
      beat(c)
    })
  }
  add('abort','Pull out of the press',{hours:0,hint:'Return without this load. Earlier rescues stand.'},()=>quit(c,false))
}
function trim(c,add,v){
  const f=c.f
  if(f.menu==='trim'){
    for(let j=0;j<9;j++)add('trim'+j,cells[j]+' · '+names[v.board[j]],{hours:0,group:'Ship’s mirror'},()=>{f.menu='angle';v.pick=j})
  }else{
    const j=v.pick
    for(let k=0;k<5;k++){
      if(k===v.board[j])continue
      const next=v.board.slice()
      next[j]=k
      const r=light(next)
      add('angle'+k,cells[j]+' · '+names[k],{hours:0,
        hint:sites.map(s=>cells[s]+' '+hues[r.tones[s]]).join(' · ')+(v.belay?' · free':' · one beat'),
        disabled:next.filter(m=>m>=3).length>(f.third?3:f.busy?2:1)?'Remove a fork first.':''},()=>{
        v.board=next;f.menu='keel'
        c.log('The image shifts under the boat. '+cells[j]+' is '+hues[r.tones[j]]+'.')
        if(v.belay)v.belay--
        else beat(c)
      })
    }
  }
  add('trimCancel','Back to the oars',{hours:0},()=>{f.menu='keel'})
}
export function keelScene(c){
  const f=c.f
  if(f.voyage)return voyageScene(c,f.voyage)
  const a=armory(c)
  if(f.menu==='council'&&f.saved.length<4)return 'The cut face of a penny fills one wall of the cabin. '+(f.saved.includes(2)?'A cage of finches hangs in front of it.':'In the negative of the king’s eye a man in a striped shirt waves both arms.')+'\n\n'+
    sites.map(i=>cells[i]+' '+jobs[i].name+' · '+(f.saved.includes(i)?'home':jobs[i].task)).join('\n')+
    '\n\nThe cutter dives from B2 with a copy of your mirrors. '+a.hull+' hull · '+a.time+' beats · '+a.capacity+' berths · free mirror turns '+a.belay+'. The hammer takes two hull per hit. Each town pane shields you once. More towns mean better fittings. Bring prizes home in any order.'
}
export function keelActions(c,add){
  const f=c.f
  if(f.menu==='map'&&f.welcome)add('council',f.heard?'Meet the cutter crew':'Sit in Linnet’s council',{hours:0},()=>{
    f.menu='council'
    if(!f.heard){
      f.heard=true
      c.log('“You’re going to hear some hard things about a man I married,” says Linnet. “And probably they’re all true. Nall cut the dies for the king’s mint. He put whole towns in there. But now he’s in there too.”')
      c.log('The boy from the boat sets a penny on its edge. “Look at the last thing he put on a coin,” he says. A wedding band. A long room full of cots. A mouth forming the word Ot. “That’s me, in case you wondered.”')
    }
  })
  if(f.voyage){
    if(f.menu==='keel')sail(c,add,f.voyage)
    else trim(c,add,f.voyage)
    return
  }
  if(f.menu!=='council')return
  if(f.saved.length===4){
    if(f.law)add('revival','Stage the rescue on the water',{hours:2,hint:'One trip with Linnet. Six extra beats. Three prizes earn the whistle. Four earn a third fork. '+(f.council.length>=4?'Five berths ready.':'Grow four towns for five berths.')},()=>{
      f.crew='linnet';launch(c,true)
    })
    return
  }
  for(const who of ['ot','linnet'])add('launch'+who,who==='ot'?'Dive with Ot':'Dive with Linnet',
    {hint:who==='ot'?'Extra two beats. A voyage takes one hour outside, however many beats.':'Extra two hull and one repair. No risk to your country.'},()=>{
      f.crew=who;launch(c)
    })
  if(!f.tale)add('tale','Ask how Ot grew up',{hours:0},()=>{
    f.tale=true
    c.log('“You do understand about the hours?” Linnet asks. “I measured that boy’s height every time you drew a breath. If you go in with him, please, ask before you decide what his father deserves.”')
  })
}
