const road='green market quay free spire ballWash'.split(' ').map(k=>'go:'+k)
const play=text=>[road,...text.split(' ').map(k=>k.includes(':')?k:'ball:'+(/^\d/.test(k)?'hit':'')+k)]
const coach=['go:innTap','inn:coach',...'seatnet seatoat seatlin road0 pourmilk pace2 pourapple pace2 pourmalt pace2 pace2 pace2 pace2'.split(' ').map(k=>'inn:bus'+k),'inn:back','go:inn']
const back=['go:spire','go:free','go:quay','go:market','go:green','go:inn','go:innTap','inn:coach']
const shaft='quick 7 4 1 1t 6 9 2t lift panel gate4 pass3 pass4 gate6 pass3 pass7t pass6 '
const all=shaft+'gate2 pass6 pass4 pass1 pass2 gate8 pass4 pass6 pass9 pass8 gate1 pass4 pass3 pass7 pass6 pass1t gate9 pass2 pass4 pass6 pass7 pass8 pass9 gate3 pass6 pass8 pass7 pass4 pass1 pass3 gate7 pass1t pass2 pass3 pass4 pass5 pass8 pass7 panel '
export const tests=[
  {name:'See the trap and the losing cut before committing',seed:8,steps:play('quick study'),check:c=>c.f.match.help.includes('Tap to 2 (no reply)')&&!!c.f.match.threats['Cut to 2']},
  {name:'Bring two favours home on one trip',seed:8,steps:[
    play('quick study 4 2 8 1 friendly face1 9 7 2 1t 6 bench people meet0 task meet1 task bench go:spire go:free errand go:court errand'),
    c=>{
      if(c.f.friends.length||c.f.parcels.join()!=='0,1')throw Error('Favours should wait for the return to the laundry')
      return 'go:free'
    },'go:spire','go:ballWash','ball:glove','ball:wear1'
  ],check:c=>c.f.friends.join()==='0,1'&&!c.f.parcels.length&&!c.f.addresses.length&&c.f.skill===1},
  {name:'Coach the late class and face their own programmes',steps:play('quick 7 4 1 1t 6 9 2t school pupil0 draw watch open0 cue4 watch open2 cue2 watch draw watch open0 cue1t watch open2 cue3 watch exam 2 6 8 2 1t 7 class pupil1 draw watch open0 cue3 watch draw watch open1 cue3 watch exam 3 6 9 7 8 1 6 class pupil2 draw watch draw watch exam 6 9 3 1 1 3'),check:c=>c.has('ballBoard')&&c.done('ball:school')&&c.f.classroom.every(p=>p.honours)},
  {name:'Keep the pupil’s personal preference under fresh beads',steps:play('quick 7 4 1 1t 6 9 2t school pupil1 board clear plus2 plus2 plus3 plus5 holdback teach0 board draw watch'),check:c=>c.f.classroom[1].w.join()==='0,0,2,1,0,1'&&c.f.classroom[1].hold},
  {name:'Take the Firkin team away and bring a ribbon back',seed:2,steps:[
    coach,play('stand fixture5 shoutnet 3 1 6 7 1 8t 7 3 1t 6'),back,'inn:busroad6','inn:bustie1'
  ],check:c=>c.has('ballRibbon')&&c.state.flags.inn.bus.override[1]==='+'},
  {name:'Carry the charter on just three landings and redeem the away ticket',steps:[
    coach,play('quick 7 4 1 1t 6 9 2t lift panel gate1 pass4 pass7 pass6 pass3 pass1 gate9 pass2 pass4 pass6 pass7 pass8 pass9 panel charter load0_3 ride9 load0_4 load1_3 fire ride5 ride1 stop wash'),
    back,'inn:busroad6','inn:buspass'
  ],check:c=>c.has('ballTicket')&&c.state.flags.inn.bus.frame===4&&c.f.fares===3},
  {name:'Beat the water on a bare winch',steps:play(all+'drill ride1 load0_0 ride2 load0_0 ride5 ride3 load0_0 fire ride4 load0_0 ride5'),check:c=>c.done('ball:drill')&&c.has('ballKey')&&c.has('ballBell')},
  {name:'Balance the laundresses',steps:play(shaft+'panel shift load0_1 load1_2 ride6 load0_1 load1_0 ride5 stop'),check:c=>c.done('ball:line')&&c.f.fares===4},
  {name:'Undo and keep the lock while away',steps:play('quick 7 4 1 1t 6 9 2t lift panel gate4 clue pass3 undo wash lift pass3 pass4'),check:c=>c.f.stops.includes(4)&&!c.f.puzzle},
  {name:'Study a cut, leave, return and close out Lolo',steps:play('quick study rules go:spire go:ballWash 7 4 1 1t 6 9 2t'),check:c=>c.f.w[0]===1&&c.f.played===1},
  {name:'Three long challenges for a room',steps:play('warm ladder jump 2t 3 4 2 1 7t 7 1 2 jump 1t 4 1 7 2 4 9 1 7t jump 4 1 7t 6 1 6 8 4 9'),check:c=>c.done('ball:crown')&&c.f.order[0]===6},
  {name:'Get the trundle bed and share the Plate',seed:8,steps:play('quick 4 2 8 1 people meet0 go:spire go:free errand go:spire go:ballWash bench cup pair0 round 6 1 7t 8 4 9 3t 2t 3 4 9 3t round 4 1 4 2 3 1 round 4 9 4t 1 5 1t 4 8 1 5 1t 4 8'),check:c=>c.f.champs.includes(0)&&c.has('ballPlate')},
  {name:'No earnings for a walkover',steps:play('ladder rank fold'),check:c=>c.count('coin')===12&&!c.f.played&&!c.f.match}
]
