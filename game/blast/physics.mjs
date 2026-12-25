// The race day has its own beats. Effects use delta values. A timed
// projectile always resolves after the action on its landing beat.
// Only the race prop is damaged, never the player's actual gear or body.
import {clothes} from './cast.mjs'
export const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi))
export const lanes=['left','centre','right']
export const cargo={
  cake:['wedding cake',2,'The cake lands on Rollo from the waist up. A tiny sugar Rollo pokes out of the top and carries on riding.'],
  ham:['smuggled ham',3,'A ham goes right through the hoop of his right arm. He tucks his elbow in and tries to pretend he had it when he started.'],
  fish:['live fish',1,'The fish slaps his face. On the backswing he slaps the fish. You have to pull them apart.'],
  pants:['huge drawers',2,'Both ears of the horse prick up through the lace gusset. Rollo is riding a rabbit.'],
  brush:['privy brush',1,'Rollo catches the brush in his teeth like a rose. It dawns on him.'],
  purse:['fat purse',2,'Silver showers over the race. Two men with their noses against the road are keeping up with the horse.'],
  hay:['hay bale',3,'The bale unfolds in the air. Business takes a mouthful in passing and starts a quite unnecessary second lap of chewing.'],
  duck:['decoy duck',1,'Rollo ducks. So does the duck. Their foreheads meet with the good solid sound of two men knocking on the same door.'],
  cork:['champagne cork',1,'The cork pops up one of the horse’s nostrils. With calm deliberation she aims and fires it out of the other one.'],
  pot:['chamber pot',2,'For about a yard Rollo has a white porcelain head with a handle where the ear should be. Then he has an ear where the handle should be.'],
  melon:['large melon',3,'He catches the melon on his lap and splits it clean in two. The two halves close over his thighs as if he were a walnut.'],
  goose:['angry gander',3,'The gander gets aboard by the seat of Rollo’s trousers. Business looks back, sees who is making the decisions now and tries to get into a low tunnel.'],
  pie:['flying pie',2,'The crust breaks against his face in the precise outline of a smaller, unhappier face.'],
  bell:['altar bell',4,'The bell slides down over his head. You cannot hear him object but the clapper gives you a good idea of the syllables.'],
  bride:['wax bride',4,'Rollo takes a life-sized bride in the arms. “I do,” he says in panic, just as the hot sun takes the top off her head.']
}
const shell=[
 ['door','There goes the door. It stays upright and scrapes along beside you for several yards. You put out a hand to shut it. It falls over.'],
 ['roof','The roof takes off. A very small weathercock, suddenly independent of the wind, spins itself sick.'],
 ['walls','The walls open like the petals of a flower. For the first time the public can put the face to the sound.'],
 ['wheels','You lose one wheel. By a feat of engineering which will baffle craftsmen for years you lose the other three through the same hole.'],
 ['seat','The seat drops away. Friction does everything in its power to bring the whole performance to a close.']
]
export const body=r=>shell.slice(r.broken).map(([key])=>key).join(', ')||'one very hot plank'
export const lead=r=>!r.lead?'level':Math.abs(r.lead)+(r.lead>0?' ahead':' behind')
export function bag(r,k){
  if(!cargo[k])return
  r.bag.push(k)
}
export function smash(c,n=1){
  const r=c.f.race
  for(let i=0;i<n;i++){
    if(r.guard>0){r.guard--;c.log('The brace takes the hit. Something comes out of it that you hope is sawdust.');continue}
    if(r.broken<shell.length){
      c.log(shell[r.broken][1]);r.broken++;r.shame++
      if(r.broken===5)c.mark('plank','Rode the last board of a privy')
    }else{r.shame++;r.speed=Math.max(1,r.speed-1);c.log('There is nothing left to break. Your voice goes up a fifth.')}
  }
}
export function apply(c,d={}){
  const r=c.f.race
  r.speed=clamp(r.speed+(d.speed||0),1,6)
  r.gas=Math.max(0,r.gas+(d.gas||0))
  r.lead=clamp(r.lead+(d.lead||0),-16,16)
  r.shame=Math.max(0,r.shame+(d.scandal||0))
  r.tip+=d.tip||0
  r.guard+=d.guard||0
  if(d.loot)bag(r,d.loot)
  if(d.air)r.air=Math.max(r.air,d.air+(clothes(c).sail?1:0))
  if(d.breaks)smash(c,d.breaks)
}
const objects={
  pot:['bedpan','A chamber pot drops over your face. Printed on the bottom, where your nose goes, is a painting of the king.',{speed:-1,scandal:2,loot:'pot'}],
  duck:['duck','The decoy comes down tail first and plugs the outlet. The next noise you make is a very good likeness of a much smaller duck.',{gas:3,scandal:1,loot:'duck'}],
  pie:['hot pie','The pie comes straight down on the back of your neck. You have just enough time to recognise the filling before it runs into your shoes.',{gas:2,scandal:2,loot:'pie'}],
  bell:['bell','A bell drops down the chimney and makes an excellent impression on the floor. After the fourth stroke it is possible to hear other things again.',{breaks:1,speed:-1,loot:'bell'}],
  melon:['melon','The melon comes back. What felt from inside like a minor concussion looks remarkably like a tidy centre parting.',{speed:-1,scandal:2,loot:'melon'}],
  goose:['gander','He comes through the little crescent in the door without touching the sides. He has been practising.',{gas:2,scandal:1,loot:'goose'}]
}
export function lob(c,key,inBeats=2,lane=c.f.race.lane){
  const r=c.f.race
  r.sky.push({key,when:r.row+inBeats,lane})
}
export function rain(c){
  const r=c.f.race,q=clothes(c)
  for(const {key,when,lane} of r.sky){
    if(when!==r.row)continue
    const [name,text,effect]=objects[key]
    if(lane!==r.lane){
      c.log('The '+name+' comes down where you ought to have been. “You little SHIT,” says Rollo from exactly there.')
      apply(c,{lead:2,scandal:1});r.hits++;continue
    }
    if(q.hat&&!r.dented){
      r.dented=true;bag(r,key);r.caught++
      c.log('CLONK. Your '+q.hat+' has collected the '+name+'. You put it away. The imprint of the brim is still going down the back of your neck.')
    }else if(r.air){
      bag(r,key);r.caught++;apply(c,{scandal:1})
      c.log('Up here the '+name+' is practically stationary. You pick it out of the air as you go by.')
    }else{
      c.log(text);apply(c,effect)
    }
  }
  r.sky=r.sky.filter(x=>x.when>r.row)
}
export const forecast=r=>r.sky.length?r.sky.map(x=>objects[x.key][0]+' '+lanes[x.lane]+' '+(x.when===r.row?'this beat':'in '+(x.when-r.row))).join(', '):'nothing coming down'
export function eruption(c){
  const r=c.f.race
  if(r.gas<8)return false
  const text=[
    'There are two short enquiries from the seat. You regret to say the answer to both is yes.',
    'Your arse makes the noise of a sideboard being dragged upstairs. There is a landing in the middle. You can hear the men change ends.',
    'An echo comes back from the hill. A man on the hill yells, “That one was me!”',
    'Business looks round. She has just heard something say “Mother” in her native tongue.',
    'Every loose surface on the privy moves out an inch. In the astonished silence that follows, a button hits a shop window.'
  ]
  c.log(text[r.boils%text.length]);r.boils++
  apply(c,{gas:-8,air:1,breaks:1,speed:1,lead:1,scandal:2})
  return true
}
export const status=r=>'Pace '+r.speed+'/6 · wind '+r.gas+'/8 · '+lead(r)+' · scandal '+r.shame+' · lost '+r.broken+'/5'+(r.guard?' · brace '+r.guard:'')+'.'
export function advance(c,move=true){
  const r=c.f.race
  if(move)apply(c,{lead:r.speed-4})
  r.air=Math.max(0,r.air-1)
  eruption(c)
  r.row++
}
export function remember(c){
  const r=c.f.race
  return r.bag.length?'Aboard: '+r.bag.map(k=>cargo[k][0]).join(', ')+'.':'Nothing loose within reach.'
}
