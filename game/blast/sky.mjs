// Aim in six columns (race below), coast through six heights (sky above).
// A light object takes two beats and drifts twice. Announced impacts
// resolve on the predicted beat even if the player starts to descend.
import {apply,advance,clamp,bag,cargo,smash,status} from './physics.mjs'
import {clothes} from './cast.mjs'
const targets=[4,3,2,4,3,2,3,5]
const breeze=[1,-1,1,1,-1,-1,1,-1]
const heightNames=['below most houses','shop signs','first floors','roofs','chimneys','towers','weather']
const hits=[
  ['The privy skids along the pavement at the height of everybody’s ankles. A very large man hops several times to stay over it. When you start to rise again he stays with you longer than seems wise.',{speed:-1,breaks:1}],
  ['You have a close shave at the barber’s. He does the other cheek on the next bounce, snaps the towel once and shouts after you to ask how far down you want him to go.',{scandal:2,tip:1}],
  ['A man sitting bolt upright in bed looks out at you from under the brim of his nightcap. He looks down at the empty place beside him. “Oh thank God,” he says.',{loot:'pot',gas:1}],
  ['Tiles go up behind you in a perfect fan. A roofer sticks his head out of a hole. “Left a bit,” he says. You go left a bit. “You ARE a cunt,” he adds, and disappears.',{speed:1,loot:'brush'}],
  ['The sweep comes out of the chimney with a black face. He goes into the privy with a black face. He comes out of the privy with a white face.',{gas:2,scandal:2}],
  ['Half a mile up the spire a man on a very short ladder has been having doubts about the existence of God. You put an end to those. He now knows exactly what God thinks of him.',{loot:'bell',lead:1}],
  ['You punch a neat privy-shaped hole in the bottom of a rain cloud. There is a distant scream from a man having a beer underneath it. “That was a new one!”',{gas:1,scandal:2,lead:2}]
]
const next=[
 'You bounce off the same fat man. He has anticipated this and put on a very thick hat.',
 'The barber has his hand out for a tip. You do your best without getting up.',
 'The second man is asleep. You reach through the window and ring his little bell.',
 'One tile stays with you for a moment, turning slowly. You catch it and put it back on a different house.',
 'The second chimney is empty except for a very startled owl. You hoot. The owl farts.',
 'A flock of pigeons wheels off the steeple. You overtake the foremost bird and, with a dull sense of destiny, crap on it.',
 'A large cloud goes by. It has two round holes in it and is holding its nose.'
]
const passage=[
 'Below you Rollo has the chain tight round both wrists. “GIVE ME A HAND!” he bellows. You give him a round of applause.',
 'The field has caught up. There is a man on a black cob, a woman tucked low over a grey mare and an entire string section on a cart with a single horse who has just noticed the whip.',
 'The chain is winding round a very tall, very flexible tree. Rollo’s feet are coming up out of the stirrups. He puts them back in from the other side.',
 'The man with the spade has taken a short cut. For a few seconds he is alongside you on a much faster ladder.',
 'The tree has bent so far over you can see a squirrel up there running straight down the sky.',
 'The chain makes a final tight turn around the tree. The squirrel lets go.'
]
function aim(r,key,where){
  const weight=cargo[key][1],flight=weight===1?2:1
  const drift=weight===1?2*breeze[r.flight]:weight===2?breeze[r.flight]:0
  return {key,when:r.flight+flight,where:where+drift,weight}
}
function drop(c,key){
  const r=c.f.race
  r.bag.splice(r.bag.indexOf(key),1)
  const obj=aim(r,key,r.aim)
  r.volley.push(obj);r.tosses++
  c.log('Out goes the '+cargo[key][0]+'. Rollo, to his credit, keeps his eye on it.')
  return {rise:obj.weight>2?2:1}
}
const miss=[
  'A woman in a carriage raises a small lace parasol. The thing goes through the top of the parasol and stops in her lap. “Thank you,” she says, to nobody in particular.',
  'The starter ducks. A second starter who has come up behind the first starter to find out what the first starter is ducking for finds out.',
  'A bookie reaches out with his bag. The bottom comes out of the bag. Half a dozen people on their hands and knees go past him at a wonderful rate.',
  'On the castle lawn a man in a silk gown happens to be demonstrating the law of falling bodies. He breaks off, delighted, in the middle of a sentence.',
  'It lands on a stall marked THROW THREE FOR A PENNY. There is a pop. You appear to have won a small wooden leg.'
]
const gallop=r=>Math.min(4,(r.gallop??0)+1)
function resolve(c,t){
  const r=c.f.race
  const hits=r.hits
  for(const x of r.volley.filter(x=>x.when===t)){
    const delta=x.where-targets[t]
    if(!delta){
      c.log(cargo[x.key][2])
      apply(c,{lead:x.weight+1,scandal:2});r.hits++;r.streak++
      if(r.streak===2)c.log('“HE’S DONE IT AGAIN!” shouts the first man to notice that Rollo has actually been hit twice. Rollo noticed earlier.')
      if(r.streak===3)c.mark('triple','Three clean hits from a falling privy')
    }else if(Math.abs(delta)===1){
      r.streak=0;c.log('The '+cargo[x.key][0]+' misses Rollo by a hand and catches the horse on the tail. She kicks it into a better class of spectator.')
      apply(c,{scandal:1,tip:1})
    }else{
      r.streak=0;c.log(miss[(r.misses++)%miss.length])
      if(x.where<1||x.where>6)apply(c,{scandal:2,tip:1})
    }
  }
  r.volley=r.volley.filter(x=>x.when>t)
  // Beat seven only lets late projectiles land. The tree has already
  // caught the horse by then, so there is no seventh stride.
  if(t<=6){
    if(r.hits>hits){
      r.gallop=0
      c.log('Business props on all four feet. Rollo slides up her neck to sit between her ears. The gallop stops dead.')
    }else{
      r.gallop=gallop(r)
      apply(c,{lead:-r.gallop})
      c.log('Business gains '+r.gallop+(r.gallop===1?' length.':' lengths.'))
    }
  }
}
function finishFall(c){
  const r=c.f.race
  resolve(c,7)
  r.stage='finish';r.stretch=0;r.shot=null;r.stress=0
  const bonus=r.height===3?4:r.height>4?2:0
  apply(c,{lead:bonus})
  if(r.height===3)c.log('Roof height. You go clean through a loft full of racing pigeons. They take one look at you coming out the other side and decide to let you have it. Four lengths gained.')
  else if(r.height>4)c.log('You hit the point of a flagpole so squarely that the flag runs up the pole, breaks out at the top and gives the spectators an accurate count of your laps. Two lengths gained.')
  else if(r.height<2){
    c.log('You land hard enough to fill the seats at a nearby open-air performance with very fine earth. A member of the chorus line has to be plucked out by the ankles.');smash(c)
  }else c.log('You bounce once, twice, then come on dead level, with what used to be a cake stand revolving between your knees.')
  c.log('The tree quits being a bow and resumes being a tree. The chain goes over the starting arch and the far end of it ends up in your hand. Business and the privy are now joined together by a full turn of elastic about the winning post.')
}
function fly(c,e={}){
  const r=c.f.race,q=clothes(c)
  if(!r.volley){r.volley=[];r.streak=0;r.misses=0;r.seen=[]}
  let rise=e.rise||0
  if(e.key)rise=drop(c,e.key).rise
  if(e.line)c.log(e.line)
  if(e.gas)apply(c,{gas:e.gas})
  const i=r.flight
  c.log(passage[i])
  r.height=clamp(r.height-1+rise+Number(q.sail&&i%2===0),0,6)
  const [story,change]=hits[r.height]
  const seen=r.seen.includes(r.height)
  if(!seen){c.log(story);apply(c,change)}
  else if(!r.seen.includes(10+r.height)){c.log(next[r.height]);r.seen.push(10+r.height)}
  else if(!r.height){c.log('BUMP. Something comes off. It may be important.');smash(c)}
  else c.log('The people at this height have come to the windows with long sticks.')
  r.seen.push(r.height)
  if(e.grab){
    const obj=['pot','pie','melon','goose','duck','bell','cork'][r.height]
    bag(r,obj);r.grab++;c.log('You lean out and take a '+cargo[obj][0]+' from the passing landscape.')
  }
  resolve(c,i+1)
  if(r.gas>=8)r.height=clamp(r.height+2,0,6)
  advance(c,false)
  r.flight++
  if(r.flight===6)finishFall(c)
}
export function skyScene(c){
  const r=c.f.race,i=r.flight,q=clothes(c)
  return 'Over the town · beat '+(i+1)+'/6. Height '+r.height+' ('+heightNames[r.height]+'). '+status(r)+'\n\nRollo’s column next beat '+targets[i+1]+', beat after '+targets[i+2]+'. Aim '+r.aim+' of 6. Drift '+(breeze[i]>0?'+1':'−1')+'. '+(r.volley?.length?'In flight: '+r.volley.map(x=>cargo[x.key][0]+' → '+x.where).join(', ')+'.':'')+
    '\n\nBusiness gains '+gallop(r)+' this beat, one more each beat up to 4. Hit Rollo to stop her and reset the gallop. Fall 1 each beat. Throw for lift. '+(q.sail?'Your back sail lifts even on the first beat and every other beat after. ':'')+'Land at 3 to gain four lengths.'
}
export function skyActions(c,add){
  const r=c.f.race
  const a=(id,label,e,hint)=>add(id,label,{group:'Overhead luggage',hint,hours:r.flight===5?1:0},()=>fly(c,e))
  for(let k=1;k<=6;k++)if(r.aim!==k)add('aim'+k,'Aim at '+k,{group:'Aim · no time',hours:0},()=>{r.aim=k;c.log('You line up column '+k+' with a bent nail sticking out of the plank.')})
  for(const key of new Set(r.bag)){
    const {where,when,weight}=aim(r,key,r.aim),count=r.bag.filter(x=>x===key).length
    a('drop'+key,'Drop '+cargo[key][0]+(count>1?' ×'+count:''),{key},
      'Lift '+(weight>2?2:1)+'. Lands in '+where+' after '+(when-r.flight)+' beat'+(weight===1?'s':'')+'. Rollo at '+targets[when]+'.'+
      (where===targets[when]?' Hit · +'+(weight+1)+' lengths'+(when<=6?' and halt the gallop.':'.'):''))
  }
  a('pluck','Snatch something on the way down',{grab:true,gas:1},'Wind +1. Collect a loose object at the new height.')
  a('tuck','Tuck knees under chin',{rise:-1,gas:2,line:'You make yourself into a small and very worried ball.'},'Drop an extra level. Wind +2.')
  if(r.gas>=3)a('jet','Apply emergency wind',{rise:3,gas:-3,line:'A hollow cough. There are now two small round patches in the roof of a greenhouse through which the tomatoes will never be the same.'},'Use 3 wind for lift 3.')
  a('float','Strike a horizontal pose',{rise:1,line:'You face the setting sun like a fine marble statue being taken off its plinth for repairs.'},'Lift 1 cancels the fall.')
}
