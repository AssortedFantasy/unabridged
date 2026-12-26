// The leader runs around eight thole pins, independent of compass course.
// At the surface the boat is the pivot. Take the two breast ropes to
// opposite sides, then get the head on the stem within eight swings.
import {equipped,personality,circle,distance,span,setLog,home,label} from './log.mjs'
import {loss,resources} from './hull.mjs'
const pin=['the stem','right bow','starboard beam','right quarter','the stern','left quarter','port beam','left bow']
const pace=[
 [2,2,1,-1,-2,-2,1,2],
 [-1,2,2,-2,-1,-2,2,1],
 [1,2,-2,-1,2,2,-1,-2],
 [2,-1,-1,2,1,-2,1,1],
 [-2,2,-1,-2,1,2,2,-1]
]
export function leader(c){
  const f=c.f,b=f.boat,r=f.fight,p=personality(c)
  const first=(b.i+f.cut)%2?6:2
  f.fight=null
  f.landing={step:0,angle:0,clips:0,targets:[first,8-first,0],rolls:pace[(p.temper+f.cut)%pace.length],reach:equipped(c,'gaff'),stage:'rope'}
  f.closest=0
  setLog(c,'Got a hand to the leader after '+r.turn+' hauls.')
  c.mark('touch','Got the bare leader into your hand')
  c.log('And all of a sudden the rope stops.\n\nThe last foot of the leader is wire. At the knot is a short length of clean red cloth that you put there with your own hands, one evening on land. You can remember the smell of the hot grass and the angle you held the two ends at, to get them to go through.\n\nA boil of water as high as your head hides everything else. One side of the boat climbs up it. Behind you a piece of black rock is showing through the foam, a long bare sill exposed on the ebb.\n\nEight turns before the tide covers it. Catch the leader first on pin '+first+', then on '+(8-first)+', then on 0. The fish swings the leader round the boat. Use the steering oar to add to the movement or take it off.')
}
function target(r){return r.targets[r.clips]}
const final=[
  'The two parts of the rope are drawn tight as wire. Everything in the boat that was loose has gone over the side. Between your knees a rod as thick as your wrist has passed through both loops. The free end of the rod rests on the edge of the boat.',
  'The body has rolled a little towards you. You see the old white opening in the underside of the head where the water has to go in. Two enormous plates of bone are opening and closing together just inside it.',
  'A wave picks up the whole fish. For the time it takes to say your own name you can see right under it to the sharp edge of the rock.'
]
export function finishScene(c){
  const f=c.f,r=f.landing
  if(r.stage!=='rope')return final[Number(r.stage)]+'\n\n'+resources(c)
  return 'Leader · pin '+r.angle+' ('+pin[r.angle]+'). Need '+r.targets.slice(r.clips).join(' → ')+'. After 7 comes 0. Swing '+(r.step+1)+'/8.\n\nFish now '+label(r.rolls[r.step])+'. After that '+(r.rolls.slice(r.step+1).map(label).join(', ')||'the sea comes in')+'. Add your oar to its movement. Landing on a needed pin ties off that rope.'+(r.reach?' Gaff can reach across one gap.':'')+'\n\n'+resources(c)
}
function hook(c,r){
  r.clips++
  if(r.clips===1)c.log('You whip the first turn over the pin and get your hand out. The free end goes humming off the bottom of the boat. The pin begins to lean inwards.')
  if(r.clips===2)c.log('All the slack goes out of the second rope at once. You have it across the breast now. The gills come out like a pair of great red fans, both on the same side.')
  if(r.clips===3){
    r.stage='0'
    c.log('The head comes to rest against the stem. The rest of the fish goes round a long way in the shallow water before it stops. Then you see it drawing up again. There is still some movement left at the extreme end of the tail.')
  }
}
function blow(c,r,n,reach){
  const b=c.f.boat,i=circle(r.angle+r.rolls[r.step]+n)
  r.angle=reach?target(r):i
  r.step++
  if(reach)r.reach=false
  if(Math.abs(n)===2)b.hull--
  if(r.angle===target(r))hook(c,r)
  else if(r.angle===4){
    c.hurt(3)
    c.log('You get the late end of the sweep. The wire knocks your feet out and your mouth comes down on the tiller. Three health.')
  }else c.log(r.rolls[r.step-1]>0?'To the right now. A green forearm of water comes over the edge and slaps down flat in the boat.':'A warm shiver under you. Over your left shoulder you see a white patch of rock, very near the surface.')
  if(r.step===8&&r.clips<3){
    loss(c,'The last black point of the sill submerges. A thin net of breakers crosses it, curling out of the deep. When it reaches you there is a moment in which the fish and the boat are exactly level and you can see how large a thing you have tried to hold with two hands. Then one of the pins comes away.',2)
  }
}
function hand(c,add,r){
  const b=c.f.boat
  if(r.stage==='0'){
    add('bar','Bear down on the rod',{hours:0,hint:'Use the last of the timber. One hull.'+(b.hull===1?' This will wreck the boat.':'')},()=>{
      b.hull--;r.stage='1';c.log('Little white splinters start up in a line along the curve of the wood. You feel the fish pulling against you for the entire length of its body. You open your mouth to get some air in. A long fine sound comes out.')
    })
    add('lash','Stand in the loop and heave',{hours:0,hint:'Carry the load in your own weight. Costs 4 health before Guard.'+(c.hp<=Math.max(0,4-Math.floor(c.trait('guard')))?' This will cost you the boat.':'')},()=>{
      c.hurt(4);r.stage='1';c.log('A purple colour comes out over the left foot. You shift the weight a little on to the other and the bones move in it. You get an inch. Another. And all this time the eye on your side of the fish is open.')
    })
  }
  if(r.stage==='1')add('in','Get an arm inside the plates',{hours:0,hint:'Take the loose end through the gill.'},()=>{
    r.stage='2'
    c.log('Heat. Your own hand in a dark place, the length of the arm away. The skin on the outer side of the wrist touches something like wet eyelashes, a whole field of them contracting on your pulse.\n\nThrough the other opening you take hold of your thumb. After a long time you can let go of the end with that hand.')
  })
  if(r.stage==='2')add('high','Throw your whole weight down',{hours:0,hint:'Drive the head over the sill. Kill the fish and end the hunt.'},()=>{
    const f=c.f
    f.end=c.hour;f.landing=null;f.boat=null;f.tab='';c.move('giantStone')
    setLog(c,'On the sill.')
    c.xp('wild',3);c.mark('one','Took the one fish beyond the hollow latitude')
    c.log('You pull.\n\nIt comes the width of a hand up on the rock and the whole weight of the sea comes off behind it. There is a thick noise as if the roof of a house had settled in snow. The boat goes on, lifted for a moment clear of the water by the rope, and breaks through a little blind wave into the pool on the other side.\n\nIn the pool you get your feet under you. Both hands on the bare rock. The end of the rope goes by and you take it again without having to think. Again. Again. And when at last you have your cheek against the jaw you go on turning your wrists inward in little short strokes.\n\nThe tail, still in deep water, has made a whiteness the size of a town. It beats once more. You feel it come the entire way up the backbone. About halfway along the cheek the last little movement dies.\n\nThe line is loose in your hands.')
  })
  if(r.stage!=='2')return
  const back=add('free','Turn the iron back through the hole',{hours:96,hint:'Release the fish alive. End the hunt for good, with no ear stone.'},()=>{
    const f=c.f
    f.end=c.hour;f.landing=null;f.boat=null;f.released=true;f.heard=[];f.returned++
    c.move(home)
    if(b.water<c.hour+back.hours)c.hurt(8)
    c.mark('free','Took the iron out of the great fish')
    setLog(c,'Let it swim.')
    c.log('The hole is just the size of your thumb. The barb comes through backwards without catching. '+(f.cut?'You feel along the other ridges for the iron you have left there over the years. The skin has grown unbroken over it.':'You put the hook away in a fold of your shirt.')+'\n\nYou lift the turns off the pins. For a long time the fish leans its head against the boat. You have time to get the sweep out and ship it again. When it moves away the boat falls towards it and the gunwale goes under.\n\nOn the fourth morning you come home. A line of wet stones runs up the beach, one after the other tipping back and forth on their long edges. You know what makes them do that.')
  })
  if(b.water<c.hour+back.hours)back.hint+=' Run dry on the way. Risk 8 health.'
}
export function beach(c,add){
  const r=c.f.landing,b=c.f.boat
  add('cut','Let go of the end',{hours:0,hint:'Lose the fish for this week. Keep the boat. It will fight deeper next time.'},()=>loss(c,'The end of the leader rushes through both hands. Each little twist where it has been round a pin burns a separate line through the surface of the skin.'))
  if(r.stage!=='rope'){hand(c,add,r);return}
  const j=target(r)
  for(let n=-2;n<=2;n++){
    const i=circle(r.angle+r.rolls[r.step]+n)
    const use=Math.abs(n)===2
    add('sweep'+(n+2),(n===0?'Let it swing':(use?'Drive ':'Feather ')+label(n))+' → '+i,{hours:1,hint:pin[i]+'. '+(i===j?'Secure pin '+j+'. ':i===4?'Wire across the stern. Lose 3 health. ':'')+(use?'Costs one hull.':''),disabled:use&&b.hull<2?'Last plank.':''},()=>blow(c,r,n,false))
  }
  if(r.reach&&distance(circle(r.angle+r.rolls[r.step]),j)<=1)add('reach','Bring it across on the gaff',{hours:1,hint:'Secure pin '+j+' this swing. One use.'},()=>{c.log('You take the wire on the crooked iron and bend it round.');blow(c,r,0,true)})
}
export function stoneScene(c){
  const f=c.f
  return 'From first sight to the last turn · '+span(f.end-f.start)+'. '+f.drops+' drops. '+f.sets+' times fast. '+f.cut+' times away. '+f.wrecks+' wrecks.\n\n'+(f.measured?'From the point of the jaw to the fork · '+f.measured+' of your own paces.':'A steady little knocking at the bottom of the boat. The sound of the slack loops of heavy wet line moving with the tide.')
}
export function stone(c,add){
  const f=c.f
  if(!f.measured)add('walk','Walk to the tail',{hours:1,hint:'Take the measure of it.'},()=>{
    f.measured=64+personality(c).octave
    c.log('At twenty paces you come to the end of the first fin. At thirty you are walking beside a shallow depression longer than the slip where you built the boat. Little black fish live in the hollows between the scales. You put one in your hand and it digs at the skin between your fingers.\n\nAt fifty you begin to go downhill. There is a place at the very end where you can stand and look back through the two rising parts of the tail. You count the steps under your breath all the way back. '+f.measured+'.')
  })
  if(!f.cutEye)add('ear','Work the white bone loose',{hours:2,hint:'Take the ear stone. Fit it as a charm.'},()=>{
    f.cutEye=true;c.give('giantEar')
    c.log('In the place where the jaw meets the backbone you find a little chamber full of clear water. It takes both hands to lift out the stone that balances the whole weight of the fish in the sea.\n\nOut of the water it weighs almost nothing. You can see in through the edges and count some hundreds of fine dark rings. One for every time the sea went cold round the head of this animal. Then the rings come too close together to count.')
  })
  if(!f.scars)add('scars','Find the marks you left',{hours:0},()=>{
    f.scars=true
    c.log(f.cut?'You know the way twisted iron goes green under skin. Close together, on the same side of the head, you find '+f.cut+' dark places. On the steel in the first is still a little piece of cord of a colour you have not been able to get for a long time.':'At the very back of the mouth the plates are covered with fine hard teeth. A dark streak crosses the last one. The bright part at the end of it is where your own hook went through.')
  })
  add('leave','Step back into the boat',{hours:96,hint:'The tide covers the sill behind you. Leave for good.'+(f.cutEye?'':' Leave the ear stone too.')},()=>{
    c.move(home)
    c.log('Four days with the rope under your feet. In the middle of the fourth night you are woken by the feeling that the other end is going down. You stand with your arm well out and the line running through your fist for as long as it takes to get to the knot.\n\nIt comes in very easily.')
  })
}

