// Cover and noise are separate. A shutter, an accidental spill or
// deliberately provoked cough can cover a later beat. Breaking a panel
// on an overfull bladder never erases the racket it made at lunch.
import {apply,bag,advance,forecast,rain,status} from './physics.mjs'
import {acquaintance,clothes,entrance} from './cast.mjs'
const rites=[
  ['Everybody bows',0,1,'One hundred and fifty heads bow. With heads out of the way you are able to see a great deal more of the man on the ladder. He has brought a spade.',
   'A bald man in the front row puts his ear to the table. He motions for a second opinion. Two more heads go down.'],
  ['Twenty-four chairs scrape backwards',4,2,'The bridal party rise. One very large gentleman has somehow got the arms of his chair through the loops of his belt. Both man and chair rise as one.',
   'The large gentleman looks down in considerable distress. “On my mother’s life,” he says, “I thought that was wood.”'],
  ['The ring is held up to the light',1,2,'A weighty gold ring hangs from a velvet cushion. The man outside the window lifts a hand with a very similar ring on it. He taps against the glass. Nobody turns round.',
   'The velvet on the little cushion lies flat in a line pointing directly at you.'],
  ['The cymbal player takes a run at it',6,3,'The two great brass dishes come together. One is full of little sandwiches. A diamond of white bread with an olive on it goes straight down the best man’s shirt.',
   'The cymbal player grimaces and checks the underside of one of his cymbals for a crack.'],
  ['The bride asks for a sign',0,1,'“And if in heaven you do approve of the step which I am about to take,” says the bride, “I beg you now to give us some small indication.”',
   '“Well,” she says. “That was uncalled for.”']
]
const quiet=[
  'So far as the mourners know, the dead remain in excellent health.',
  'For a moment the old dog looks in through the door. He counts the chairs and goes out again.',
  'The man with the spade is doing an elaborate mime of a man digging through the glass.',
  'A single green olive comes rolling down the front of the best man’s trousers.',
  'They wait. The bride makes a little upward motion with both hands as if to encourage the Almighty to get something out.'
]
const sounds=[
  'A little question mark comes out of your trousers.',
  'It begins well, slips, recovers and finishes like a bee trying to get out of a bottle.',
  'Three hard, separate knocks. Somebody at the back calls, “Come in.”',
  'It sounds as if somebody is trying to push a wet loaf through a trumpet. There is a brief pause while they change hands.',
  'You are in the second verse before you realise how much more there is.',
  'The sound goes round the room rattling the glass in the windows one pane at a time.',
  'Somewhere a large consignment of gravel is being tipped onto a brass roof. You are astonished to discover it is coming out of you.',
  'A very long, rich, baritone fart with a small tenor one holding on to its coat tails. The two continue arguing halfway down the aisle.'
]
const misplaced=[
  'You make the face of a person hearing something under the floor. The nearest usher takes his shoe off and gives it a cautious shake.',
  'You contrive to look shocked by something in the direction of the high table. The best man pushes his chair back to see who else is under it.',
  'You turn and make a tremendous shushing noise at a suit of armour.'
]
function calc(c,d){
  const r=c.f.race,q=clothes(c),[,cover,gain]=rites[r.course]
  const burn=d.full?r.gas:Math.min(r.gas,d.bleed||0)
  const pressure=r.gas-burn+gain+(d.extra||0)
  const boom=pressure>=8
  const marked=burn>0||boom
  const cost=marked?(boom?8:burn)+Number(q.iron)-Number(q.quiet)+(d.loud||0):0
  const hiding=cover+(d.cover||0)+r.clang
  // Only the pie from row five can fall as late as lunch. Check the
  // current hat and flight here, as in rain, including mid-race changes.
  const pie=!d.dodge&&underPie(r)&&!r.air&&(!q.hat||r.dented)
  const after=pressure+(pie?2:0)
  return {burn,pressure,after,boom,cost,hiding,heard:Math.max(0,cost-hiding)}
}
const underPie=r=>r.sky.some(x=>x.key==='pie'&&x.when===r.row&&x.lane===r.lane)
function out(c){
  const r=c.f.race
  if(!r.hush){
    if(c.mark('silent','Got through the entire service without a peep')){
      c.give('blastFlute')
      c.log('Not a single ear has turned in your direction. You leave with the trouser whistle of the late lamented, who has just poked it through the window and asked you to get him a chair.')
    }else c.log('The man at the window asks for his whistle back. You pretend you can’t hear him.')
    apply(c,{lead:4,loot:'cake'})
  }else if(r.hush>=4){
    c.mark('sign','Answered almost every prayer in person')
    c.log('At the fourth interruption the bride snaps. “Bert, if that’s you, for fuck’s sake come in through the door.” The man on the ladder puts his spade through the window and obliges.')
    apply(c,{scandal:4,loot:'bride',gas:2})
  }else{
    c.log('The master of ceremonies pronounces the interval of silence a qualified success. The old dog has already walked two miles towards the coast.')
    bag(r,'ham')
  }
  if(r.respect>1){
    c.log('You leave the high table wearing a napkin the size of a small mainsail and with the whole of the wedding breakfast in your lap.')
    apply(c,{tip:3,loot:'melon'})
  }
  c.log('Just outside, Rollo has got a good hold of the chain hanging from the back of your privy. He wraps it round his saddle, gives a nasty little grin and kicks his heels in.\n\nThe chain pulls tight.\n\nThere is the unmistakable sound of a large tank high above you taking a breath.')
  c.log('You go up through the belfry with an entire wedding in pursuit. '+entrance(c))
  r.stage='sky';r.height=3;r.flight=0;r.wind=1;r.blasts=0;r.down=0;r.grab=0;r.aim=1;r.tosses=0
  if(!r.bag.length)bag(r,'brush')
}
function perform(c,d){
  const r=c.f.race,i=r.course,q=clothes(c),result=calc(c,d)
  const {burn,boom,heard}=result
  c.log(rites[i][3])
  if(d.line)c.log(d.line)
  if(d.memory){
    r.recognised=true
    if(d.skip)r.respect++
    apply(c,d)
  }
  r.gas=result.pressure
  if(burn)c.log(sounds[Math.min(7,burn-1)])
  if(burn&&q.iron)c.log('Your '+q.name('body')+' rings in sympathy.')
  if(heard){
    if(r.blame>0){
      c.log(r.framed?'The groom opens his mouth to apologise again. The bride puts two fingers across his lips. “Save your breath, darling. You seem to need it at the other end.”':'Everybody looks at the groom. He is as surprised as anybody but has the presence of mind to say, “Pardon.”')
      r.blame--;r.framed++;apply(c,{scandal:1,tip:1})
    }else{
      r.hush++
      apply(c,{scandal:Math.min(4,heard),lead:heard>=5?1:0})
      c.log(rites[i][4])
      if(i===4){r.answer=true;c.mark('answer','Sent a small indication from heaven')}
    }
  }else{
    if(!burn)c.log(quiet[i])
    else c.log('Your timing is immaculate. '+(q.quiet?'The last little squeak dies in the folds of your clothes.':'The only person who knows what happened is you.'))
  }
  if(d.frame)r.blame++
  r.clang=(d.next||0)+(d.skip?2:0)
  if(d.steal){bag(r,'cake');r.respect--;apply(c,{tip:2})}
  if(d.full&&burn>=4)apply(c,{speed:1})
  if(d.dodge)r.lane=0
  rain(c)
  if(!boom&&r.gas>=8){r.hush++;c.log('The hot filling gets an immediate answer. The entire back row looks under your seat. Even the groom. That one goes against you.')}
  advance(c,false)
  r.course++
  if(r.course>=5)out(c)
}
export function lunchScene(c){
  const r=c.f.race,q=clothes(c),[name,,gain]=rites[r.course]
  return 'A few moments of absolute silence · '+(r.course+1)+'/5. '+name+'. '+status(r)+'\n\nCover now '+(rites[r.course][1]+r.clang)+'. '+(r.course<4?'Next cover '+rites.slice(r.course+1).map(x=>x[1]).join(' / ')+'. ':'Last beat. ')+'Wind rises by '+gain+' after your move. Noise above cover gets noticed. '+(q.quiet?'Muffled −1. ':'')+(q.iron?'Armour +1. ':'')+'Interruptions blamed on you '+r.hush+', on the groom '+r.framed+'. '+(r.blame?'He takes the blame for the next one. ':'')+(r.sky.length?'Incoming · '+forecast(r)+'.':'')
}
export function lunchActions(c,add){
  const r=c.f.race
  function a(id,label,d,hint=''){
    const t=calc(c,d)
    add(id,label,{group:'Table manners',hours:r.course===4?1:0,
      hint:'Noise '+t.cost+' vs '+t.hiding+' · '+(t.boom?'blowout':t.after>=8?'pie causes an extra interruption':t.after+' wind left')+'. '+hint},()=>perform(c,d))
  }
  if(underPie(r))a('dodge','Bow all the way under the table',{dodge:true,line:'Your forehead touches the carpet. You see what the best man has been doing with the toe of his boot. Above you, a voice says “What sort of pie?” and finds out.'},'Hold your wind. Send the pie onto Rollo for a hit, 2 lengths and 1 scandal.')
  a('still','Keep both cheeks together',{})
  if(r.gas){
    a('ease','Let out up to three wind',{bleed:3})
    a('trump','Give it everything',{full:true},'Pace +1 for four or more.')
  }
  a('cough','Pass the pepper',{extra:1,next:4,line:'You put a little curl on the end of the pass. The pepper comes out in a solid lump. The whole left side of the table leans back to draw breath.'},'Next beat gets 4 extra cover.')
  if(!r.blame)a('accuse','Look suspiciously at the groom',{line:misplaced[r.framed%3],frame:true},r.course===4?'Too late to blame him for this beat.':'From the next beat, he takes the blame once.')
  if(r.respect>0)a('helping','Slip a tier of cake into your lap',{steal:true,extra:1,line:'You cut the pillars away one at a time, keeping a finger on the little sugar couple. They revolve slowly on the point of the knife.'},'Take cake and 2 coin.')
  if(!r.recognised){
    const [who,,label,d,line]=acquaintance(c)
    a('past',label,{...d,bleed:d.cover||3,memory:true,line},who+' · once. Use the distraction to vent.')
  }
}
