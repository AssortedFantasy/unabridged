// A call tilts the water for one stroke. Dead ends can hold one sleeper
// still while others move. The basin can be refrozen without undoing the
// previous chambers or any downstream work.
import {ids} from './river.mjs'
const beds=[
  {name:'The walrus girls',wall:[6,13,16],mouth:2,limit:8,
    crew:[[20,'left tusk'],[24,'right tusk']],
    entry:'Two little walruses in transparent blue. Their umbilical cords are still entwined. You tap a nail on the wall. Both turn towards it. One head rises in a square shaft of light and, where it breaks the surface, a new patch of whiskers grows in.',
    out:'A crack sounds as loud as a snapped mast. Out they come together, fat and furious. For a few moments they mouth your boots, then tumble down Milk Falls. A week later the fishermen find the little ones nursing at a great grey cow that had been swimming the coast alone for years.'},
  {name:'The hare with paddles',wall:[2,7,12,17,11,13],mouth:0,limit:12,
    crew:[[4,'kit'],[24,'buck','fast'],[20,'doe','back']],
    entry:'What you took for a great lobster opens a brown eye. Three hares, fitted with long translucent webs, sleeping in separate pockets of the cliff. The buck makes two strokes to the kit’s one. The doe is swimming from the other end of time.',
    out:'They hesitate on the lip of the shaft. The doe steps onto dry land tail first and vanishes into the willows. The younger hare stops to see if you are coming.'},
  {name:'The witness',wall:[1,3,6,8,11,13,16,18],mouth:22,limit:13,
    crew:[[0,'raft'],[2,'lamp','fast'],[4,'woman','back']],
    entry:'An oil lamp burning under the ice. A woman in a little willow boat, so bent over her work that she has yet to notice the river gone solid round her. On her left hand a ring of blue net twine. The lamp moves twice as fast as the boat. The woman herself moves away from the sound.',
    out:'A final stroke of the hammer. The boat puts its nose out. You catch the woman as she falls and she calls you by a stranger’s name. The wick in the lamp has burnt down less than a finger’s width in seven thousand years.'},
]
const compass={N:[0,-1,'North'],S:[0,1,'South'],W:[-1,0,'West'],E:[1,0,'East']}
const coord=p=>'ABCDE'[p%5]+(1+Math.floor(p/5))
export const iceState=()=>({shelf:0,pieces:[],moves:0,perfect:0,pin:-1,visit:false,kin:'',told:false,hand:false})
function advance(st,p,k,dir,pin){
  const [, ,type]=st.crew[k]
  if(p<0||pin===k)return p
  const [dx,dy]=compass[dir],s=type==='back'?-1:1
  for(let t=0;t<(type==='fast'?2:1);t++){
    const x=p%5+s*dx,y=Math.floor(p/5)+s*dy
    if(x<0||y<0||x>4||y>4||st.wall.includes(x+5*y))break
    p=x+5*y
    if(p===st.mouth)return -1
  }
  return p
}
function text(st,pieces){
  return pieces.map((p,k)=>st.crew[k][1]+' '+(p<0?'free':coord(p))).join(' · ')
}
export function iceScene(c,i){
  const f=c.f
  if(i===10&&f.visit&&!f.kin)return 'By the barrel a woman in a wet dress watches Ire mending the same knot over and over.'
  if(i!==2||!c.done('taiga:run')||f.shelf>=3)return ''
  if(!f.pieces.length)return 'The rock has split. Something in the Walking Ice is tapping for help.'
  const st=beds[f.shelf]
  return [st.name+' · '+f.moves+' calls · aim for '+st.limit,
    'West A–E east. Rows 1–5 from north. Shaft '+coord(st.mouth)+' · rock '+st.wall.map(coord).join(', '),
    text(st,f.pieces),f.shelf&&'Buck or lamp takes two steps. Doe or woman goes backwards.',f.pin>=0&&'Held still · '+st.crew[f.pin][1]].filter(Boolean).join('\n')
}
function complete(c){
  const f=c.f,st=beds[f.shelf]
  c.log(st.out)
  if(f.moves<=st.limit){
    f.perfect++;c.give('gem')
    c.log('You still have enough daylight to work a blue stone clear of the rock.')
  }
  f.pieces=[];f.pin=-1;f.shelf++
  if(f.shelf===1){
    f.founders=true
    c.log('Two ancient sunbacks escape into the river with the walruses. Future runs start with two more fish.')
  }else if(f.shelf===2){
    c.give('taigaPaddles');c.log('You find a pair of discarded webs. Wear them on your feet to make a sideways leap through a flood on a salmon run.')
  }else{
    f.visit=true;c.give('taigaShell');c.xp('lore',5);c.mark('witness','Rescued the last boat of the first river')
    c.log('You find a spiral ear bone in the bed of the last river. Still there is a faint call of water in it. The woman asks to be taken to the Net House.')
  }
}
function returnOld(c,add){
  const f=c.f,group='Two shorelines'
  if(!f.visit||f.kin)return
  if(!f.told)add('listenOld','Listen to the woman in the wet dress',{group},()=>{
    f.told=true
    c.log('“There’s a house under the island in the Ox Horn,” she says. “You can’t see it now. We left all our things there. My sister turned back with the children. Last I saw of them was a hand on the doorpost.”\n\nIre hands the woman her needle. The old woman ties the seventh knot in exactly the same way.\n\n“I want to go back to the hour I came from. Unless there’s somebody still here.”')
  })
  else{
    add('send','Send her back by the open shaft',{group,hint:'Close the shaft for good. Gain the boat and its upstream passage.'},()=>{
      f.kin='back';c.mark('back','Sent the witness home by lamplight')
      c.log('The lamp goes first into the dark. The hand stays in yours almost to the last. On your way home you pass the Ox Horn. For a moment the bank is crowded with people waving. The little willow boat catches on a root beside you.')
    })
    add('stay','Show her the handprint',{group,disabled:!f.hand?'Search the Ox Horn at depth zero or one.':'',hint:'She will stay. Gain a new crossing for the herd and a nursery at the island.'},()=>{
      f.kin='here';c.mark('here','Found a family at the far end of time')
      if(!f.pool.includes(7))f.pool.push(7)
      c.log('The print is in the pitch on the bottom of a surviving doorpost. The whorl of a child’s palm, with a new line cut into the wood for each year of growth. She runs her finger up the years until the post is taller than she is.\n\nIn the spring she builds the bridge exactly where the old one was. A line of stepping stones, wide enough to take a very large foot, from the Net House to Cradle Wood.')
    })
  }
}
export function iceActions(c,add,i,d){
  const f=c.f,group='The Walking Ice'
  if(i===10)returnOld(c,add)
  if(f.kin==='back'&&i<15&&i>=3)add('rowing','Take the willow boat upstream',{group,hours:0,hint:'Go one row north, even across dry ground.'},()=>{
    c.move(ids[i-3])
    c.log('The keel remembers the level of the old river.')
  })
  if(i===7&&f.told&&!f.kin&&!f.hand)add('post','Look under the moving island',{group,disabled:d>1?'Lower the depth to one or less.':''},()=>{
    f.hand=true;c.log('A stump under the turn of the island. You dig at it with your knife and turn up a small hand in the pitch. Above the print, a ladder of cuts. Take the post to the Net House.')
  })
  if(i!==2||!c.done('taiga:run')||f.shelf>=3)return
  const st=beds[f.shelf]
  const reset=()=>{f.moves=0;f.pieces=st.crew.map(s=>s[0]);f.pin=-1}
  if(!f.pieces.length){
    add('split','Open the ice · '+st.name,{group,hint:'Call sleepers into a shaft. Finish by daylight for a gem. After dark you can hold one still.'},()=>{
      reset();c.log(st.entry+'\n\nEach call moves everyone one square towards it unless the rock or a wall stops them. They can pass through each other. The shaft lifts them out on contact. They can survive the dark, but you have daylight for only '+st.limit+' calls to find the gem.')
    })
    return
  }
  for(const [dir,[,,label]] of Object.entries(compass)){
    const next=f.pieces.map((p,k)=>advance(st,p,k,dir,f.pin))
    add('tap'+dir,'Call from the '+label.toLowerCase(),{group,hours:0,hint:text(st,next),disabled:next.every((p,k)=>p===f.pieces[k])?'No movement.':''},()=>{
      f.pieces=next;f.moves++;f.pin=-1
      if(next.every(p=>p<0))complete(c)
      else c.log(text(st,next))
    })
  }
  if(c.state.bag.wildsDisc||c.state.bag.winterSun||f.moves>st.limit){
    for(const [k,p] of f.pieces.entries()){
      if(p<0||f.pin===k)continue
      add('hold'+k,'Hold the '+st.crew[k][1],{group,hours:0,hint:'Keep this one still for one call.'},()=>{f.pin=k})
    }
  }
  if(f.pin>=0)add('unpin','Release the hold',{group,hours:0},()=>{f.pin=-1})
  add('refreeze','Refreeze this chamber',{group,hint:'Start these sleepers over. Keep the other rescues.'},reset)
}
