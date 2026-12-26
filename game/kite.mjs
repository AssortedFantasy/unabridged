// Off sky via kitePier. Items kiteGlass (storm battery), kiteSeal (privateer),
// kiteBone (racing wing), kitePenny (old mint money), kiteBell (free lift).
// Deeds kite:round, kite:privateer, kite:pirate, kite:chair, kite:trial, kite:fire,
// kite:found, kite:mint, kite:break, kite:lease, kite:pay.
// Bearings run like the hours on a clock viewed from above. Ring 0 is outside.
// Optional open-air flight and rescue. Deeds kite:anchor, kite:loft,
// kite:trialLoft / kite:freeLoft. Reward kiteHarness.
// Hospital, living harbour and theatre in kite/{seine,belly,harbour,letters}.
// Deeds kite:inside, harbour, route, letters, master, line, naturalist.
// f.whale holds the active route, f.belly the town. See gryphon for Burel.
import {adjust,sideNote,unhook,pilotScene,skyControls,openDock,loft,loftScene} from './kite/outer.mjs'
import {catchItems,netScene,castHint,tow,seine,workshop} from './kite/seine.mjs'
import {whalePlaces,wardText,insideText,inside,ward} from './kite/belly.mjs'
import {trace,whaleAir,whaleDock,timetables,deckActions,platform,wake,crooked} from './kite/harbour.mjs'
import {letters,lettersText} from './kite/letters.mjs'
const rings=['Rim','Belt','Eye']
const dial=n=>((n%12)+11)%12+1
const address=(r,n)=>rings[r]+' '+dial(n)
const ports={
  kitePier:[0,6,'Six o’Clock Pier','A jetty of ash poles sticks out into the blue. A row of saddles hangs from the rail. On the underside of the pier a fat man with a bucket of glue is posting a reward for the recovery of his hat.'],
  kiteSay:[1,9,'Sayfair','A market built on a shoal of rooks. The buyers and sellers stand very still. In all this country just three people are allowed to speak at once. The rest of the voices belong to the birds.'],
  kiteBlush:[2,12,'Blush','In the thickest cloud a hundred people stand shoulder to shoulder, breathing on an egg of unfired clay. A girl with a long thermometer chooses the next to go in for supper.'],
  kiteApron:[0,3,'The Apron','Half a mile of checked linen, all four corners tied up tight. People pour out of a playhouse at the interval to jump on a wrinkle. A pond and several small boats bounce out of it.'],
  kiteSupper:[1,4,'The Stolen Supper','A dining table rides the current, the chairs behind it in a V. Each diner has a fork in one hand and in the other a little red wing on a wire. The table is the only thing here that can fly by itself.']
}
const haven=(r,n)=>Object.keys(ports).find(k=>ports[k][0]===r&&ports[k][1]===n)
const chimney=(r,n)=>dial(n)%3===(r+1)%3
const front=h=>dial(Math.floor(h/2)+1)
const high=z=>z>6
const flow=(z,h)=>high(z)!==(Math.floor(h/12)%2===1)?1:-1
const maxZ=f=>f.rig==='reed'?14:12
const storm=(r,n,h)=>r>0&&n===front(h)
const hit=(f,h)=>storm(f.r,f.n,h)&&f.z>=7
const target=(f,h)=>f.r===1&&h>=f.clear&&(
  f.n===dial(h)&&Math.abs(f.z-5)<=2&&f.verdict!=='lease'&&!f.friend?'Pie':
  f.n===dial(-h)&&Math.abs(f.z-9)<=2&&f.wanted?'Crown':'')
const rigs={
  linen:['Sheet','A linen school kite. No penalty for reversing.'],
  reed:['Stork','Ceiling 14. +2 on thermals. A full reversal costs 2 extra height.'],
  horn:['Hornet','Fast runs cost 1 less. Reinforced hull. +1 on boarding rolls. A full reversal costs 1 extra height.']
}
const mail={
  kitePier:['a wig in a hatbox','kiteSay','“My aunt will be sworn in today. It troubles her that the birds have seen her bald.”'],
  kiteSay:['a sealed cough','kiteBlush','A collector taps a small blue bottle. “A fever from the south. Handle gently. Most good for firing a nice hard glaze.”'],
  kiteBlush:['a pink moon','kiteApron','“We made it very thin. Where children sleep you want a little light to come through.”'],
  kiteApron:['a hot dinner','kiteSupper','“Two spoons,” says the prompter. “They’re still cross with one another. We send them one bowl.”'],
  kiteSupper:['a battered felt hat','kitePier','“His head was miles away. How were we to know?”']
}
const charts='Six Pier · Rim 6. Sayfair · Belt 9. Blush · Eye 12. Apron · Rim 3. Supper · Belt 4.\n\nThermals · Rim 1 4 7 10 / Belt 2 5 8 11 / Eye 3 6 9 12. Follow the numbers clockwise. The storm crosses Belt and Eye, one station every two hours.'
const lesson='Stay above zero. Glide one station, run two, or change rings. Follow the wind to conserve height. Wind reverses between 6 and 7 height and at noon and midnight. Banking across rings clears your last turn.\n\nThermals ↑ rise faster from 7 to 18 and in storms. Circle to climb in place or drift with the wind for less lift. Landing at any height is safe. High storm entry damages the wing and rider. Waiting costs 2 height per hour in flight. Falling or breaking a wing costs 4 health and your freight. The nets take you to Six Pier.'
const label=(r,n)=>address(r,n)+(chimney(r,n)?' ↑':'')+(haven(r,n)?' · '+ports[haven(r,n)][2]:'')
const signed=n=>n>0?'+'+n:n
const where=f=>label(f.r,f.n)+' · height '+f.z+'/'+maxZ(f)+' · fabric '+f.hp+'/'+fabric(f)
const freight=f=>f.parcel?'Carrying '+mail[f.parcel][0]+' to '+ports[mail[f.parcel][1]][2]+'.'+(f.fast?'':' Heavy. Extra sink on runs and turns between rings.'):''
const fabric=f=>f.rig==='horn'?6:4
// Favour can be lost. A seat and its little sail are awarded only once.
// Existing players may have received the sail before the deed was recorded.
const seated=c=>c.done('kite:chair')||c.has('kiteSeal')
const owesLine=f=>!f.friend&&f.raids<f.repairAt
const burden=f=>Number(!!f.parcel&&!f.fast)
const warmed=h=>h%24>=7&&h%24<18
const updraft=(f,h)=>(warmed(h)?5:3)+(f.rig==='reed'?2:0)+(storm(f.r,f.n,h+1)?3:0)-burden(f)
function hazards(f,h){
  if(f.z<=0||f.hp<=0)return 'Fall to the nets. Lose 4 health and freight.'
  const pie=target(f,h)
  if(hit(f,h)&&f.hp===1)return 'Lightning tears the last panel. Fall to the nets. Lose 6 health and freight.'
  return [hit(f,h)?'Lightning −1 fabric, −2 health':'',pie?'Grapple · '+(pie==='Pie'?'Magpie':pie):''].filter(Boolean).join('. ')
}
const report=(f,h)=>{
  const w=flow(f.z,h)
  return 'Wind to '+dial(f.n+w)+' ('+(w>0?'clockwise':'counterclockwise')+'). Reverses in '+(12-h%12)+' h or on crossing height 6½. Storm at '+front(h)+' → '+front(h+1)+' above 6.\n\nBelt traffic now → next hour · Magpie '+dial(h)+' → '+dial(h+1)+' at 5. Crown '+dial(-h)+' → '+dial(-h-1)+' at 9. Within 2 height they can grapple.'
}
function course(f,h,turn,steps=1,dr=0){
  const r=f.r+dr,n=dial(f.n+turn*steps)
  const tail=turn===flow(f.z,h)
  const brake=turn&&turn===-f.last?({linen:0,reed:2,horn:1})[f.rig]:0
  const sink=dr?1+burden(f):brake+(steps===2?4+burden(f)-(f.rig==='horn'?1:0):2)-(tail?2:0)
  return {r,n,z:f.z-sink,last:turn}
}
function drop(c,reason) {
  const f=c.f
  unhook(c)
  f.lesson=null
  f.duel=null; f.parcel=''; f.race=null; f.rider=false
  c.move('kitePier')
  c.log(reason+' The sky pulls away in layers, like old wallpaper. A net gathers you up. Three hours’ worth of other people’s laundry comes down on your head. You lose 4 health and any freight.')
  c.hurt(4)
}
const beats=['haul','haul','slack','knife','slack','haul']
function snare(c,enemy,h,attack=false){
  const f=c.f
  f.duel={enemy,tension:2,range:(attack?2:3)-Number(enemy==='Crown'&&!!f.indemnity),idx:h%6,attack}
  c.log((enemy==='Pie'?'A red sail opens like a mouth. Captain Linn sits cross-legged on a tin tray, very busy with a reel.':'The Collector of Heights wears a shirt of pennies. His two clerks row hard with a pair of spades.')+(attack?' Your prongs bite.':' A hook takes hold behind your ear.'))
}
function fly(c,change,why){
  const f=c.f,h=c.hour+1
  tow(c,change)
  Object.assign(f,change)
  trace(c)
  if(f.laying&&f.left<0)unhook(c)
  f.piloted=c.hour
  c.log(why+' '+where(f)+'.')
  exposure(c,h)
}
// The Belt keeps moving while a pilot waits, even over several hours.
// A piloted move checks these hazards once, before the engine advances time.
function exposure(c,h){
  const f=c.f
  if(f.z<=0||f.hp<=0) return drop(c,'The wing folds.')
  if(hit(f,h)){
    f.hp--
    c.give('kiteGlass')
    c.hurt(2)
    c.log('Your hair stretches straight up and a hole opens in the sky. A twisting glass root falls into your lap. Lightning costs 1 fabric and 2 health.')
    if(!f.hp)return drop(c,'Fire runs the length of the spar.')
  }
  if(c.hp&&!f.duel&&target(f,h))snare(c,target(f,h),h)
}
function preview(f,h,delta){
  const next={...f,...delta}
  return label(next.r,next.n)+' · height '+next.z+'. '+hazards(next,h+1)
}
const lines=[
  'You skim over a fog bank. The long ears of a hare poke out, each the length of a roof beam.',
  'The cloth settles with a sound like somebody getting into bed.',
  'Something has been writing on the top of the overcast in enormous loops. You fly half a mile along the tail of a g.',
  'A wash of warm air. For a moment it smells of blackberry jam and wet socks.',
  'Six blue fish splash into the light. They hang for a moment, astonished at the depth of the day.',
  'Each time you pass through a cloud your shadow stays a little longer on the far side.'
]
function cockpit(c,add){
  const f=c.f,h=c.hour
  const steer=(id,name,d,why,group='Flight',opts={})=>{
    const plan=adjust(c,id,d)
    const label=f.openAir&&d.z!==plan.z?name.split(' · ')[0]+' · '+signed(plan.z-f.z):name
    add(id,label,{group,hint:preview(f,h,plan)+sideNote(f,plan)+castHint(c,plan),...opts},()=>{
      fly(c,plan,typeof why==='function'?why():why)
    })
  }
  const port=haven(f.r,f.n)
  if(port)add('land','Land at '+ports[port][2],{group:'Flight',hours:0},()=>{
    unhook(c);f.rime=0
    c.move(port)
    c.log('You roll out the whole tail. A boy on a unicycle catches the last loop in his teeth.')
    if(!f.visits.includes(port)){
      f.visits.push(port);c.xp('wild',2)
    }
    if(f.race){
      const stop=Object.keys(ports)[f.race.i%5]
      if(port===stop) {
        f.race.i++
        c.log('A hole punched in your card. '+(f.race.i===6?'Finish!':'The crowd point out the way.'))
        if(f.race.i===6){
          const time=h-f.race.start
          if(!f.best||time<f.best)f.best=time
          if(time<=16){
            c.give('coin',12);c.xp('wild',3)
            if(c.mark('round','Made the five landings in sixteen hours'))c.give('kiteBone')
            c.log('Round time '+time+' h. They seat you backwards on a stuffed stork and pass you around overhead. Twelve silver pennies.')
          }else c.log('Round time '+time+' h. The judges have gone to bed. The pier cat punches your ticket all the same.')
          f.race=null
        }
      }
    }
  })
  for(const turn of [1,-1])for(const steps of [1,2]){
    const d=course(f,h,turn,steps)
    steer((turn===1?'cw':'cc')+steps,(steps===1?'Glide ':'Run ')+(turn===1?'↻ ':'↺ ')+d.n+' · '+signed(d.z-f.z),d,()=>steps===1?c.pick(lines):'You flatten yourself on the spar. The edges of the world begin to whistle.')
  }
  for(const dr of [1,-1])if(rings[f.r+dr]){
    const d=course(f,h,0,1,dr)
    steer(dr===1?'in':'out','Bank to '+rings[d.r]+' · '+signed(d.z-f.z),d,dr===1?'The pole star hangs between your knees.':'You roll out into clear sky.')
  }
  if(chimney(f.r,f.n)){
    const lift=updraft(f,h),room=maxZ(f)-f.z,gain=Math.min(room,lift)
    steer('circle','Circle thermal · '+signed(gain),{z:f.z+gain,last:0},'You follow the rising braid of insects. They turn one way in the bottom half and the other above.', 'Flight')
    const wind=flow(f.z,h),n=dial(f.n+wind),drift=Math.min(room,lift-2)
    steer('drift','Drift to '+n+' · '+signed(drift),{n,z:f.z+drift,last:wind},'You let the rising air carry you downwind. A rider on the far side of the column waves a mitten.','Soaring')
    // The reversal at the shear layer can carry a rider back across a stack.
    if(f.z<=6&&f.z+lift>=8){
      const back=dial(f.n-wind)
      steer('shear','Climb through shear to '+back+' · 7 height',{n:back,z:7,last:-wind},'You hang almost still at the seam. Then the upper wind takes the spar and sends you back over the incoming birds.','Soaring')
    }
  }
  if(f.z>=7){
    const wind=flow(f.z,h),n=dial(f.n+3*wind),cost=5+burden(f)
    steer('stoop','Dive to '+n+' · −'+cost,{n,z:f.z-cost,last:wind},'You put an ear to the spar and fall with the wind. Somewhere far behind a little thunderclap goes off.','Soaring')
  }
  for(const dz of [1,3])if(f.z>dz)steer('sink'+dz,'Spill '+dz+' height',{z:f.z-dz,last:0},'You ease a thumb under the trailing cord.','Rigging')
  if(c.has('kiteGlass')&&f.z<maxZ(f))steer('burn','Break lightning glass · up to +6',{z:Math.min(f.z+6,maxZ(f)),last:0},'The kite jumps like a startled frog.','Rigging',{cost:{kiteGlass:1}})
  if(c.has('kiteBell')&&f.z<=5)steer('ring','Ring for lift · +4',{z:f.z+4,last:0},'A dozen little counterweights let go at once.','Rigging')
  if(f.parcel)add('dump','Cut freight loose',{hours:0,group:'Rigging',hint:'Abandon this delivery.'},()=>{
    f.parcel=''; c.log('The line snaps back hard enough to raise a welt. The little freight parachute opens far below.')
  })
  if(f.hp<fabric(f)){
    const quick=c.rank('craft')>=3||c.trait('focus')>=2
    steer('mend',quick?'Patch two panels in place':'Stitch wing · −1 height',{hp:Math.min(fabric(f),f.hp+(quick?2:1)),z:f.z-(quick?0:1)},'You sew till the whistling stops.','Rigging',{cost:{cloth:1}})
  }
  skyControls(c,add,steer)
  crooked(c,steer)
  whaleAir(c,add)
  seine(c,add)
  if(f.r===1&&h>=f.clear)for(const [enemy,n,z] of [['Pie',dial(h),5],['Crown',dial(-h),9]]){
    if(n!==f.n||Math.abs(z-f.z)>2)continue
    add('hook'+enemy,'Hook the '+(enemy==='Pie'?'Magpie':'Crown packet'),{hours:0,group:'Privateering',hint:'Grapple at range '+(enemy==='Crown'&&f.indemnity?1:2)+'. '+(enemy==='Crown'?'Attacking the Crown makes you wanted.':f.friend?'Break with Linn. Bring rope to Supper or take a new Crown prize to make peace.':'Close the gap to take a prize.')},()=>{
      if(enemy==='Crown')f.wanted=true
      else if(f.friend){
        f.repairAt=f.raids+1;f.friend=false
        c.log('Linn cuts off the end of the tablecloth where your plate used to go. “A new line or a new story about the Collector. Come back when you’ve got one.”')
      }
      snare(c,enemy,h,true)
    })
  }
  if(f.search&&!f.found&&!f.laying)search(c,add)
  if(f.apron&&!f.rescued&&!f.rider&&!f.laying&&f.r===1&&f.n===2){
    add('catch','Scoop up the cradle',{group:'Rescue',hint:'Approach at 4–6 height. Spend 2 height and carry the passenger to the Apron.',disabled:f.z<4||f.z>6?'Match the cradle’s height.':f.parcel?'Free the freight sling.':''},()=>{
      f.rider=true
      fly(c,{z:f.z-2},'Your sling fits the cradle like a glove. A bald head rises indignantly above the pillow. “Young person!”')
    })
  }
  add('net','Bail into a safety net',{group:'Rigging',hint:'Back to Six Pier. Lose 4 health and any freight.'},()=>drop(c,'You unbuckle.'))
}

const ropes={
  reel:['Reel in',1,1,1,'The cranking handle turns between your palms.'],
  feed:['Pay out',-2,-1,0,'You open your hand. The line runs through the hollow reed.'],
  cross:['Cross under',-1,1,2,'You step off the saddle and swing under the taut cord.'],
  brace:['Guard with a cleat',0,0,0,'You clap a horn cleat over the rope.'],
}
function exchange(f,id){
  const d=f.duel,act=beats[d.idx],a=ropes[id]
  return {
    tension:d.tension+a[1]+(act==='haul'?1:act==='slack'?-1:0),
    range:Math.max(0,d.range-a[2]-(act==='haul'?1:0)),
    hp:f.hp-Number(act==='knife'&&id!=='brace'),z:f.z-a[3],idx:(d.idx+1)%beats.length
  }
}
function disengage(f,h){
  f.duel=null; f.clear=h+4
}
function fight(c,add){
  const f=c.f,d=f.duel,pie=d.enemy==='Pie'
  add('cut','Cut away · lose 1 fabric',{hours:0,group:'Boarding'},()=>{
    disengage(f,c.hour); f.hp--; c.log('The blade takes the line and a strip of the wing with it.'); if(!f.hp)drop(c,'The cloth splits.')
  })
  for(const [id,a] of Object.entries(ropes)){
    const p=exchange(f,id),snap=p.tension>5,slip=p.tension<1
    const hp=p.hp-(snap?2:0)
    const risk=hazards({...f,...p,hp,clear:c.hour+2},c.hour+1)
    add(id,a[0],{group:'Boarding',hint:'Tension '+p.tension+' · gap '+p.range+' · height '+p.z+' · fabric '+Math.max(0,hp)+'. '+(snap?'Snap! Two panels torn. ':slip?'Lose contact. ':'')+risk},()=>{
      const why=a[4]+(p.hp<f.hp?' A thrown knife takes a bite out of the sail.':'')
      if(snap||slip)disengage(f,c.hour)
      else Object.assign(d,{idx:p.idx,tension:p.tension,range:p.range})
      fly(c,{z:p.z,hp},why+(snap?' The line tears through two panels!':slip?' The hook slips free.':''))
    })
  }
  if(d.range===0){
    const odds=Math.min(10,4+c.rank('blade')+Number(f.rig==='horn')+(d.tension===3?4:0)+(f.settled==='free'?2:0))
    const loot=(trick)=>{
      disengage(f,c.hour); c.xp(trick?'guile':'blade',2)
      if(!trick&&c.rand(10)>=odds){
        c.hurt(3);f.hp--
        c.log('Someone lets the line go. You come round with a split lip and a rip in the wing. Lost 3 health and 1 fabric.')
        if(!f.hp)drop(c,'You have more holes than cloth.')
        return
      }
      if(pie){
        f.friend=false;f.captures++;c.give('coin',7);c.give('rope')
        c.mark('privateer','Took a prize off the Magpie')
        c.log((trick?'Your bribe buys the cabin boy’s good opinion. He passes you the strongbox through the privy window.':'You dance down the rope with your knife between your toes. Linn puts both hands up.')+' Seven silver and a length of good line. A feather from Linn’s cap will buy a hearing at the Supper.')
      }else{
        f.wanted=true; f.raids++;c.give('kitePenny',3); c.give('gem')
        c.mark('pirate','Robbed the Collector of Heights')
        c.log('You tip the Collector over. The clerks are obliged to catch him by the ankles and shake him out of his shirt. You help yourself to three old pennies and a diamond stud. The Supper will want to meet you.')
      }
    }
    add('board','Jump aboard · '+odds*10+'%',{hours:0,group:'Prize',hint:'At tension 3 gain 40%. Failure costs 3 health and 1 fabric.'},()=>loot(false))
    add('bribe','Buy off the crew',{hours:0,cost:{coin:3},group:'Prize',hint:'Take the prize without a fight.'},()=>loot(true))
  }
  if(pie&&f.friend===false&&f.raids&&!d.attack)add('pass','Show the Collector’s stud',{group:'Prize',hours:0,disabled:owesLine(f)?'Linn wants a fresh Crown prize or rope at Supper.':c.has('gem')?'':'Carry a gem.'},()=>{
    f.friend=true;disengage(f,c.hour)
    c.log('“Is he still wearing those ridiculous spades?” Linn raises two fingers in salute.')
  })
}
function say(c,add){
  const f=c.f
  if(!f.case)add('case','Stand for the missing woman',{group:'Rook court'},()=>{
    f.case=true
    c.log('Aunt Mott kept the mint before the Reversal. Now that she’s seven years missing, three rooks have applied for her job. “They ate her last words,” explains a very hoarse usher. “Get them out and she may tell us who gets the mint.”')
  })
  else if(!f.bird){
    for(const [i,name] of ['Nub','Ire','Velvet'].entries()){
      add('swear'+i,'Put '+name+' under oath',{group:'Rook court',hint:'Find the bird that ate the words. A false accusation costs an hour. You can try again.'},()=>{
        if(i!==1){
          f.miss++
          c.log((i===0?'If Nub ate them all three birds lie.':'If Velvet ate them both Nub and Velvet tell the truth and so does Ire.')+' The usher strikes out your submission with his nose. The witnesses take a turn round the chimney and land in just the same order.')
        }else{
          f.bird=true;c.xp('lore',2);c.mark('trial','Won the case of Mott v. Three Birds')
          c.log('Ire spits out a white pellet, taps it on the bench and swallows the shell. A woman’s voice comes out of the cracks. “Look six hours round from the pointing beak.” The bird goes stiff and points at '+dial(f.spoke+6)+'. On the reverse of its tongue a stamp from Blush.')
        }
      })
    }
  }else if(!f.fast)add('quiet','Buy the right to speak softly',{cost:{coin:4},group:'Rook court',hint:'Whisper your freight into the sling. No more weight penalty.'},()=>{
    f.fast=true
    c.log('The licence is a perfect little model of your mouth. You whisper the name of a packing case into it. The case still weighs exactly what it did, but in another room.')
  })
}
function blush(c,add){
  const f=c.f
  if(!f.pot)add('clay','Ask about the pierced bowl',{group:'The fever kiln'},()=>{
    f.pot=true
    c.log('“Old Mott made her hiding pots here. Each pot a model of our world. The number of holes tells how far to go in from the Rim. One for the Rim itself.” Fip slides you into the crowd, shoulder to bare shoulder. “Fire her last bowl, if you’ve a mind. You may keep the heat.”')
  })
  else if(!f.fired){
    for(const [id,title,t,g] of [['fan','Fan the coals',3,-1],['huff','Blow on the bowl',1,2],['water','Mist the glaze',-2,1]]){
      const heat=Math.max(0,f.heat+t),gloss=Math.max(0,f.gloss+g)
      add(id,title,{group:'The fever kiln',hint:'Next · heat '+heat+', glaze '+gloss+(heat>9||gloss>6?' · will crack':'' )},()=>{
        f.heat=heat; f.gloss=gloss
        if(heat>9||gloss>6){
          f.heat=f.gloss=0
          c.log('A noise like a tooth cracking on a cherry stone. Fip has a spare. Everybody gets a glass of very cold milk and you start at zero.')
        }else c.log(['You see the bones of the fish in Fip’s stomach.','Ten thousand red eyes open in the clay.','All the old people hiss appreciatively.'][['fan','huff','water'].indexOf(id)])
      })
    }
    add('reset','Cool the bowl',{group:'The fever kiln',hours:0},()=>{
      f.heat=f.gloss=0;c.log('The crowd parts. Winter steps in.')
    })
    add('quench','Quench in rosewater',{group:'The fever kiln',disabled:f.heat===8&&f.gloss===4?'':'Need exactly 8 heat and 4 glaze.'},()=>{
      f.fired=true; c.xp('craft',3);c.give('kiteGlass',2);c.mark('fire','Fired a hiding pot in the heart of Blush')
      c.log('The surface runs like butter. Fip shakes the last two drops into your hand. They cool to a pair of lightning roots. In the bottom of the bowl you count '+(f.band===0?'one tiny hole':(f.band+1)+' tiny holes')+'. Around the lip a pattern of cradles like those they fly at the Apron.')
    })
  }else add('charge','Exchange oil for lightning glass',{group:'The fever kiln',cost:{oil:1}},()=>{
    c.give('kiteGlass');c.log('Fip swallows the oil and sneezes a tiny tree of light.')
  })
}
function apron(c,add){
  const f=c.f
  if(!f.apron)add('play','Join the search party',{group:'The Cradle Players'},()=>{
    f.apron=true
    c.log('The playbill says THE DEATH OF AUNT MOTT, complete except for the scene of her death. Our expert on the subject, says the stage manager, is having a nap somewhere over Belt 2. “Could you be an angel? He’s wearing all the good lace.” Scoop up the cradle at height 4–6 with an empty sling.')
  })
  if(f.rider)add('wake','Wake the understudy',{group:'The Cradle Players'},()=>{
    f.rescued=true;f.rider=false;c.xp('heart',3)
    c.give('coin',6); c.mark('found','Brought the missing understudy home')
    c.log('Six pennies and a front seat. The old man tucks his beard down his trousers. He plays Mott at seven, then at seventy, feeding penny after heavy penny into a scale. “Her left hand carried ten,” he whispers as you help him up off his knees. “Her right carried '+(10-f.depth)+'. The difference is how high she hung her money.”')
  })
  if(f.rescued&&!f.cradle)add('benefit','Endow a flying nursery',{group:'The Cradle Players',cost:{coin:6},hint:'Raise high launches by 2 up to your ceiling. Low launches stay at 6.'},()=>{
    f.cradle=true
    c.log('The babies of the Apron are all past sixty. Each has spent a lifetime on the stage and earned the right to be carried. They rig a cradle spring to your saddle. “Kick off just here.”')
  })
}
function supper(c,add){
  const f=c.f
  const already=seated(c),repair=owesLine(f)
  if(!f.friend||!already)add('join',repair?'Replace Linn’s cut line':already?'Make peace with Linn':'Ask Linn for a chair',{
    group:'Table manners',cost:repair?{rope:1}:{},
    disabled:f.friend||f.captures||f.raids||repair?'':'Take a prize from either ship on the Belt.',
    hint:repair?'Bring one rope or take a fresh Crown prize and return for free.':'The Magpie leaves friends alone.'},()=>{
    f.friend=true
    if(repair)c.log('Linn lashes the missing corner of the tablecloth back on with your rope. The knot makes a lump under your plate. You eat round it.')
    else if(already)c.log('“Tell it again,” says Linn. “The bit with the spades.” Somebody shifts up on the bench.')
    if(!already){
      c.give('kiteSeal')
      c.log('“Most people just bow when we come by. You have the makings of a dreadful nuisance.” Linn hands you a little red sail. The Magpie will leave you alone while you’re in favour.')
    }
    c.mark('chair','Earned a seat at the Stolen Supper')
  })
  if(f.friend&&!f.decoded)add('reckon','Consult the cook’s reckoner',{group:'Table manners',hint:'Decipher any clues in your possession, including future ones.'},()=>{
    f.decoded=true;c.xp('guile',2)
    c.log('“Half a day round. Count the bowls from outside in. Take the smaller from the larger.” Cook’s reckonings are all made with beans and half a hard-boiled egg. You take a copy.')
  })
  if(f.wanted)add('wash','Send in a substitute',{group:'Table manners',cost:{kitePenny:1},hint:'Clear the Crown bounty.'},()=>{
    f.wanted=false
    c.log('A pancake in your likeness goes off to prison. You wave a handkerchief from the dock.')
  })
  if(f.raids&&!f.indemnity)add('payback','Share your spoils with the clerks',{group:'Table manners',cost:{kitePenny:2},hint:'Get notice of the Crown’s movements. Boarding starts one closer.'},()=>{
    f.indemnity=true
    c.log('The two clerks look from the money to one another. “A raise,” one says wonderingly. “We must write home.” They give you a small book of signal codes.')
  })
}

const complete=f=>f.bird&&f.fired&&f.rescued
function clues(f){
  if(f.verdict)return 'The mint · '+({break:'the towns fly free',pay:'every last penny spent',lease:'the Magpie holds the lease'})[f.verdict]+'.'
  if(f.found)return 'Return to the mint by the pulley at Six Pier.'
  const bits=[
    f.bird?'Rook · six hours round from '+dial(f.spoke+6):'Hear the witnesses at Sayfair',
    f.fired?'Bowl · '+(f.band===0?'1 hole':(f.band+1)+' holes')+' counting from Rim = 1':'Fire the bowl at Blush',
    f.rescued?'Scales · difference between 10 and '+(10-f.depth):!f.apron?'See the play at the Apron':f.rider?'Land the cradle at the Apron':'Catch the cradle at Belt 2, height 4–6, empty sling'
  ]
  if(f.decoded&&complete(f))bits.push('Cook’s answer · '+address(f.band,f.spoke)+' height '+f.depth)
  if(complete(f))bits.push('Cast the sinker at the right thermal, at exactly the right height')
  return bits.join('. ')+'.'
}
function search(c,add){
  const f=c.f
  if(!complete(f)||!chimney(f.r,f.n))return
  add('sound','Cast Mott’s sinker',{hours:0,group:'The hidden mint',hint:'Check all three clues. A miss costs 1 height.'},()=>{
    if(f.spoke!==f.n||f.band!==f.r||f.depth!==f.z){
      c.log('Your fingers on the line feel '+(f.spoke!==f.n?'only the cold. Check the hour of the bird.':f.band!==f.r?'a steady pull sideways. Check the ring of the bowl.':f.z<f.depth?'a tremendous tug upwards. You are too low.':'a thread hanging slack. You are too high.'))
      if(!--f.z)drop(c,'The sinker takes you with it.')
      return
    }
    f.found=true;f.race=null;c.move('kiteMint');c.xp('lore',3)
    c.mark('mint','Found Aunt Mott’s last drop')
    c.log('The lead taps glass. Suddenly your eye can follow the black edge of an immense spherical bottle. You hook the lip. A kid in a nightshirt takes your kite and runs a safety line down to Six Pier. “Please take off your boots. Auntie’s been trying to get to sleep for seven years.”')
  })
}
// Coupled weights. Every stroke shifts weight around a triangle. The sliders
// are also the three door bolts. Only an exact distribution opens the till.
const scales=['Houses','People','Coin']
function mint(c,add){
  const f=c.f
  add('lift','Take the pulley to Six Pier',{group:'Travel'},()=>{
    c.move('kitePier');c.log('A boy in a nightshirt beats you there by sliding down the other rope.')
  })
  if(!f.met)add('meet','Wake Aunt Mott',{group:'The assay office'},()=>{
    f.met=true
    c.log('“I’m awake.” The old woman wriggles a toe. “I sold them lightness. Cost me a penny a pound. I could strike as much money as I liked. Each penny weighed as much as the thing I’d sold it for.” A coin rolls off the counter and dents the floor.\n\n“Then those roads came back and the king wanted a tax in coin. Halfway down the Steps the first cart went straight through the rock. I had to hide the rest.” She can keep the mint afloat as long as she lies absolutely still. “You any good with scales?”')
  })
  else if(!f.opened){
    for(const [i,name] of scales.entries()){
      const j=(i+1)%3,k=(i+2)%3
      add('tip'+i,'Tip '+name+' · −3',{group:'Assay',hint:'+2 '+scales[j]+' and +1 '+scales[k]+'.',disabled:f.pan[i]<3?'Need 3 or more.':''},()=>{
        f.pan[i]-=3; f.pan[j]+=2; f.pan[k]++
        c.log('A bronze animal that might be a bat climbs down inside the works and adjusts its grip.')
        if(f.pan.every(x=>x===4)){
          f.opened=true;c.give('kitePenny',4);c.xp('craft',3)
          c.log('All three bolts fall out. Mott rolls over. A column of pennies rises through the ceiling in perfect silence. The boy catches four in his nightshirt for you. One stack remains, labelled RAINY DAY. It is supporting the mint itself.')
        }
      })
    }
    add('resetPan','Let go of the levers',{group:'Assay',hours:0},()=>{
      f.pan=[9,3,0]; c.log('The animals creep back up into the roof. “Start with houses,” says Aunt Mott. “Twice, if it were me.”')
    })
  }else if(!f.verdict){
    for(const [id,label,hint,title,text] of [
      ['pay','Buy a farm below','Collect 48 coin. Close the mint.','Bought Aunt Mott a farm','Mott strikes a bar of ordinary silver into small change. Her nephew puts a down payment on a farm. It has a very hard earthen floor. The two of them spend the first week dropping things on it for the sound. Your share comes to forty-eight pennies.'],
      ['break','Distribute the dies','Free lift below height 6. High launches gain 2 up to your ceiling.','Gave the cloud towns their own weight','You drop the dies in a barrel of freezing cloud. All across the sky, the snow carries the pattern of the penny. The towns can print as much lift as they please. A bell will call a little to you when you’re low. Aunt Mott sleeps through the celebrations.'],
      ['lease','Lease the mint to Linn','Require a seat at Supper. Stop Magpie attacks and collect royalties.','Made the pirates Masters of the Mint','Linn pays the old woman an annuity in warm soup, changes the name of the Magpie to Royal Magpie, and sets about taxing the rain. A sample invoice blows past your ear. There’s a place for your signature underneath hers.']
    ])add(id,label,{group:'The reserve',hint,disabled:id==='lease'&&!f.friend?'Earn a chair at Supper.':''},()=>{
      f.verdict=id;c.mark(id,title);c.log(text)
      if(id==='break')c.give('kiteBell')
      if(id==='pay')c.give('coin',48)
      if(id==='lease')f.due=c.hour+24
      c.move('kitePier')
    })
  }
}
function dock(c,add){
  const f=c.f,at=c.at,[r,n]=ports[at]
  openDock(c,add)
  for(const low of [false,true]){
    const z=low?6:Math.min(maxZ(f),10+(f.cradle?2:0)+(f.verdict==='break'?2:0))
    add(low?'low':'launch','Launch at height '+z,{group:'Kite',hours:0,hint:'Wind toward '+dial(n+flow(z,c.hour))+'. Fresh fabric.'},()=>{
      Object.assign(f,{r,n,z,hp:fabric(f),last:0,duel:null,rime:0})
      c.move('kiteAir')
      c.log('You take a running jump. The saddle comes up hard. '+where(f)+'.')
    })
  }
  if(f.laying)return
  seine(c,add)
  whaleDock(c,add)
  letters(c,add)
  if(at==='kitePier'){
    add('ward','Visit the whale hospital',{group:'Pier',hours:0,hint:'Borrow a cloud net and help a beached sky whale.'},()=>{
      c.move('kiteWard');c.log('Down three steps at the end of a jetty stands a doctor wearing a very large white glove. Beyond her on the shingle of a cloud lies a whale the size of a county.')
    })
    if(!f.search)add('search','Borrow the hat man’s sinker',{group:'Pier',hours:0},()=>{
      f.search=true
      c.log('“Lent it to Aunt Mott once. She used it to sound for hollow clouds.” He spits on the lead for luck. “She went and hid the whole royal mint inside one. Three witnesses. Birds at Sayfair, potters at Blush, old fellow at the Apron.”')
    })
    if(f.found&&!f.verdict)add('return','Ride up to the mint',{group:'Pier'},()=>{
      c.move('kiteMint');c.log('The boy hauls you up through a mile of clean washing.')
    })
    if(!f.race)add('race','Enter the postman’s round',{group:'Pier',hours:0,hint:'Land at Sayfair, Blush, Apron, Supper and here within 16 hours. First win earns a Hornet wing.'},()=>{
      f.race={i:1,start:c.hour}
      c.log('An old postman pins a square of cork to your shirt. “Land, punch, launch. Forget the mail. For once in your life.”')
    })
    if(f.rig!=='reed')add('stork','Rig the Stork',{group:'Workshop',cost:f.reed?{}:{coin:5},hint:rigs.reed[1]},()=>{
      f.reed=true;f.rig='reed'; c.log('So much wing to a pound of pilot. The kite lifts off the nail and tugs at your sleeve.')
    })
    if(f.rig!=='horn')add('horn','Rig the Hornet',{group:'Workshop',cost:c.has('kiteBone')?{}:{coin:9},hint:rigs.horn[1]},()=>{
      if(!c.has('kiteBone'))c.give('kiteBone')
      f.rig='horn'; c.log('The struts are hollow all the way through. Each has a tiny wooden cork to keep the ghosts out.')
    })
    if(f.rig!=='linen')add('sheet','Rig the Sheet',{group:'Workshop',hint:rigs.linen[1]},()=>{
      f.rig='linen'; c.log('Back to the old familiar smells of lavender and glue.')
    })
  }
  if(at==='kiteSay')say(c,add)
  if(at==='kiteBlush')blush(c,add)
  if(at==='kiteApron')apron(c,add)
  if(at==='kiteSupper'){
    supper(c,add)
    if(f.verdict==='lease'&&c.hour>=f.due)add('due','Collect the rain tax',{group:'Table manners'},()=>{
      c.give('kitePenny',2);f.due=c.hour+24;c.log('A pair of heavy pennies from a very black cloud. Next instalment due in a day.')
    })
  }
  if(!f.parcel&&!f.rider){
    const [goods,dest,text]=mail[at]
    add('load','Take '+goods,{group:'Post',hint:ports[dest][2]+' · 5 coin, +4 within four hours. '+(f.fast?'':'Heavy freight.')},()=>{
      f.parcel=at;f.sent=c.hour+1;c.log(text)
    })
  }
  if(f.parcel&&mail[f.parcel][1]===at)add('deliver','Deliver '+mail[f.parcel][0],{group:'Post',hours:0},()=>{
    const pay=c.hour-f.sent<=4?9:5
    c.give('coin',pay); c.xp('heart');f.parcel=''
    c.log('You hold the receipt steady while a small person with a very large stamp goes to work on it. '+pay+' silver.')
  })
  if(c.has('kitePenny'))add('spend','Sell an old penny',{group:'Exchange',cost:{kitePenny:1},hint:'Gain 4 coin.'},()=>{
    c.give('coin',4);c.log('It takes both hands to get it on the scale. Four light pennies in exchange.')
  })
}
function scene(c){
  const f=c.f,air=c.at==='kiteAir',at=c.at
  if(at==='kiteWard')return [wardText(c),netScene(c)].filter(Boolean).join('\n')
  if(at==='kiteInside')return insideText(c)
  if(at==='kiteDeck')return timetables(c)
  if(at==='kiteLoft')return loftScene(c)
  if(!air&&!ports[at]&&at!=='kiteMint')return
  const bits=[]
  if(air){
    bits.push(where(f)+'. '+rigs[f.rig][0]+(f.last?' · last turn '+(f.last===1?'↻':'↺'):'')+'.')
    if(f.duel){
      const d=f.duel
      bits.push((d.enemy==='Pie'?'Magpie':'Collector')+' · gap '+d.range+' · tension '+d.tension+'/5. Next move · '+beats[d.idx]+', then '+beats[(d.idx+1)%6]+'. Hauling closes the gap and tightens the rope. Guard against knives. Get to gap 0 with tension 1–5 and board. At tension 3 the line makes a perfect bridge.')
    }
    bits.push(report(f,c.hour))
    const waitRisk=hazards({...f,z:f.z-2,clear:f.duel?c.hour+2:f.clear},c.hour+1)
    if(waitRisk)bits.push('Wait one hour · '+waitRisk)
    if(complete(f)&&!f.found&&chimney(f.r,f.n))bits.push(clues(f))
  }else if(at==='kiteMint'){
    bits.push(f.opened?'The stack is supporting the room. Once you take it, this place will fall.':f.met?'Balance all three pans at 4. '+scales.map((name,i)=>name+' '+f.pan[i]).join(' · ')+'.':'A thin old woman with a nightcap pulled over her eyes lies in one pan of a brass scale. Her nephew is removing the crumbs from her blanket one by one with tweezers.')
  }else{
    bits.push(address(...ports[at])+' · '+rigs[f.rig].join('. '))
    if(at==='kitePier'&&f.best)bits.push('Best round · '+f.best+' h.')
    if(at==='kiteSay'&&f.case&&!f.bird)bits.push('One bird ate the words. Exactly one bird lies. Nub says “I didn’t.” Ire says “Velvet did.” Velvet says “Ire or I did.”')
    if(at==='kiteBlush'&&f.pot&&!f.fired)bits.push('Heat '+f.heat+'/9 · glaze '+f.gloss+'/6. At 8 and 4 quench. Exceed either scale and the pot cracks.')
    if(at==='kiteSupper')bits.push('Magpie · '+(f.friend||f.verdict==='lease'?'friendly':'hostile')+'. Crown · '+(f.wanted?'after you':'neutral')+'. Catch either ship by matching position on the Belt within two height. A hostile ship hooks you on arrival.')
  }
  if(f.rider)bits.push('A sleeping passenger for the Apron.')
  if(f.parcel){
    const left=f.sent+4-c.hour
    bits.push(freight(f)+' '+(left<0?'Late · 5 coin.':left?'9 coin for delivery within '+left+' h.':'Deliver now for 9 coin.'))
  }
  if(owesLine(f))bits.push('Linn wants a rope at Supper or a fresh prize from the Crown packet.')
  if(f.openAir)bits.push(pilotScene(c))
  if(f.seine)bits.push(netScene(c))
  if(f.whale)bits.push(timetables(c))
  if(f.belly?.bag&&ports[at])bits.push(lettersText(c))
  if(f.race)bits.push('Round · '+(c.hour-f.race.start)+'/16 h. Next · '+ports[Object.keys(ports)[f.race.i%5]][2]+'.')
  if(f.chart)bits.push(charts,lesson)
  return bits.filter(Boolean).join('\n\n')
}
const start=['go:green','go:woods','go:fell','go:sky','kite:pier']
const K=s=>s.split(' ').map(a=>'kite:'+a)
const tests=[]
export default {
  id:'kite',title:'The Weight of a Penny',
  guide:{at:'sky',text:'Borrow a kite at Six o’Clock Pier, fly the post and search the clouds for a missing mint.'},
  places:{
    ...whalePlaces,
    kiteDeck:{name:'Kettle’s promenade',desc:'A mile of striped canvas awnings swaying from side to side. Behind the funnel a little girl leases deck chairs by the minute.'},
    kiteWard:{name:'The whale hospital',desc:'Very small beds await the convalescence of very large creatures. A painted sign asks visitors to leave their umbrellas outside.'},
    ...Object.fromEntries(Object.entries(ports).map(([id,[,,name,desc]])=>[id,{name,desc,links:[]} ])),
    kiteAir:{name:'The Wheel of Air',desc:'You ride astride a wooden spar. The whole country turns about a white column of rising cloud.'},
    kiteLoft:{name:'Loft Seven',desc:'A flying sail loft stripped down to the frame. There is a hole between every other floorboard. A row of heavy sewing machines hangs from the rafters by their belts.'},
    kiteMint:{name:'The Royal Mint in Exile',desc:'A very deep glass bottle with a little air at the top. The only way to tell which way is down is to drop something.'}
  },
  items:{
    ...catchItems,
    kitePip:{name:'Lamp pear pip',desc:'A live seed from the orchard of Under.',tags:'seed fruit light',value:9},
    kiteWhistle:{name:'Whale whistle',desc:'A living harbour knows your voice.',tags:'instrument bone',slot:'offhand',traits:{heart:1,sail:2},value:14},
    kiteChair:{name:'Captain’s chair',desc:'A folding chair with its own silk canopy and a pair of little wings.',tags:'cloth furniture sail',slot:'mount',traits:{speed:2,haul:3,sail:2},value:30},
    kitePearl:{name:'Naturalist’s pearl',desc:'Ten varieties of cloud fish live in its depths.',tags:'gem pearl',slot:'charm',traits:{wild:2,sight:2},value:25},
    kiteBone:{name:'Hornet wing',desc:'A spar of hollow bone. Rig for racing at Six Pier.',tags:'bone wing sail',slot:'back',traits:{sail:2,speed:1},value:9},
    kiteGlass:{name:'Lightning root',desc:'Crack in flight for up to six height. Strike the storm above height 6 or visit Blush.',tags:'glass storm lightning',value:7},
    kitePenny:{name:'Heavy penny',desc:'A piece of somebody else’s weight. Worth four coin at a kite dock.',value:4,tags:'metal currency silver'},
    kiteSeal:{name:'Linn’s little sail',desc:'A red silk napkin and a twist of wire. A seat at the Stolen Supper.',slot:'charm',traits:{sail:1,guile:1},tags:'cloth silk sail',value:12},
    kiteBell:{name:'Penny bell',desc:'Calls up a thermal in low flight, even in clear air.',slot:'offhand',traits:{spirit:2},tags:'bell metal instrument',value:30},
    kiteHarness:{name:'Loft harness',desc:'Two loops at each shoulder and a brass cleat at the waist.',slot:'body',traits:{haul:2,sail:2,rain:1},tags:'leather rope waterproof',value:24}
  },
  init:()=>({rig:'linen',last:0,visits:['kitePier'],hp:4,z:0,r:0,n:6,piloted:-1,clear:0,friend:false,raids:0,captures:0,miss:0,heat:0,gloss:0,pan:[9,3,0],rime:0,loads:0,folk:0,taut:2}),
  scene,
  actions(c,add){
    const f=c.f,at=c.at
    if(at==='kiteDeck')deckActions(c,add)
    if(at==='kiteInside')inside(c,add)
    if(at==='kiteWard'){
      ward(c,add,wake)
      platform(c,add)
      workshop(c,add)
      add('leaveWard','Return to Six Pier',{group:'Travel',hours:0},()=>{c.move('kitePier');c.log('The doctor peers into the crook of her thumb.')})
    }
    if(at==='sky')add('pier','Walk down to Six o’Clock Pier',{hint:'Ride a kite between cloud towns. No fare.'},()=>{
      if(!f.spoke){
        f.band=c.rand(3); f.spoke=1+f.band+3*c.rand(4);f.depth=3+c.rand(4);f.chart=true
        c.log('A man in a leather apron takes a linen sheet off a line and shows you how to wear it. “Launch at '+(flow(6,c.hour+1)===1?'six':'ten')+' to go clockwise now. Follow the numbers. Try Sayfair on the Belt at nine.”')
      }else c.log('The man with the glue is up on the rail looking for something.')
      c.move('kitePier')
    })
    if(at==='kiteLoft')loft(c,add)
    if(at==='kitePier')add('stairs','Climb to the Blue Stair',{group:'Travel'},()=>{
      unhook(c)
      f.race=null;c.move('sky');c.log('One step at a time. You have to think about it for a while.')
    })
    if(ports[at])dock(c,add)
    if(at==='kiteAir'){
      if(f.duel)fight(c,add)
      else cockpit(c,add)
    }
    if(at==='kiteMint')mint(c,add)
    if(ports[at]||at==='kiteAir')add('chart',f.chart?'Fold flight chart':'Read flight chart',{group:'Navigation',hours:0},()=>{
      f.chart=!f.chart;c.log(f.chart?charts:'You tuck the chart up your sleeve.')
    })
  },
  journal(c){
    const f=c.f
    if(!f.spoke)return
    return [f.search?clues(f):'Borrow a sinker at Six Pier off the Blue Stair.',freight(f),f.wanted?'Wanted by the Collector. Buy a substitute at Supper.':'',f.belly&&!f.whale?'Free Kettle’s three anchors at the whale hospital.':'',lettersText(c)].filter(Boolean).join(' ')
  },
  after(c){
    if(c.f.net&&c.at!=='kiteAir')c.f.net=null
    if(c.f.lesson&&!ports[c.at]&&c.at!=='kiteAir'&&c.at!=='kiteWard')c.f.lesson=null
  },
  tick(c,from,to){
    const f=c.f
    if(c.at!=='kiteAir'||f.piloted===from)return
    for(let h=from+1;h<=to;h++){
      f.z-=2
      if(f.z<=0)return drop(c,'An untended kite noses down.')
      exposure(c,h)
      if(c.at!=='kiteAir'||!c.hp)return
    }
    c.log('The unattended kite slips to height '+f.z+'.')
  },
  defeat(c){
    const f=c.f
    unhook(c)
    f.race=null;f.duel=null;f.rider=false;f.parcel=''
  },
  tests
}

const hunt=[start,K('search low cw1 cw1 cw1 in land case swear1 low cw1 cw1 cw1 in land clay fan fan huff huff quench launch out out cw2 cw1 land play launch cc1 in sink1 catch cut out cw1 land wake launch in cw1 cw1 circle sink1 sink1 sound meet tip0 tip0 tip1')]
const cast=[start,K('ward net leaveWard low cast cw1 in cc1 out haulNet land ward')]
const chorus=[0,1,2].map(i=>c=>'kite:call'+((c.f.belly.key[i]+[1,0,2][i])%3))
const patient=[cast,K('patient inside tochapel tomart rent askLetter tochapel saw tobeach pump toletter totown askLetter pump toarch directions toear topier askLetter toear'),chorus,K('cord inside toletter mailbag cord inside tochapel tomart topear liftTree toarch toletter tobeach plant cord wakeWhale')]
const timetable=[patient,K('onflier ridekiteApron offflier ashore room awaitWhale boardWhale onseed ridekitePier offseed ashore'),Array(3).fill('wait'),K('route low cw2 cw1 in land low cw2 cw1 in land low cw2 cw1 out out land launch cw1 in land launch out cw2 land teachRoute')]
tests.push(
  {name:'The theatre goes on tour',steps:[timetable,K('boardWhale onbishop ridekiteSay offbishop ashore actor awaitWhale boardWhale onjar ridekiteBlush offjar ashore actor awaitWhale boardWhale onplay ridekiteApron offplay onwhale ridekiteSupper offwhale ashore actor awaitWhale boardWhale onlaw ridekiteSay offlaw ridekiteApron ashore inside boardWhale ridekiteBlush ashore route launch cw2 cw2 out land teachRoute boardWhale ridekiteBlush onsoup ridekiteSupper offsoup')],check:c=>c.f.reunion.end==='inside'&&c.has('kiteWhistle')&&c.has('kiteChair')},
  {name:'A moving harbour',steps:[patient,K('onflier ridekiteApron offflier onseed ridekitePier offseed')],check:c=>c.f.whale.tips===11&&c.f.belly.bag&&c.has('kitePip')},
  {name:'Teach a shuttle',steps:[patient,K('ashore route launch cw1 cw1 cw1 in land teachRoute boardWhale ridekitePier onbishop ridekiteSay offbishop')],check:c=>c.f.whale.done.bishop},
  {name:'A doctor aboard',steps:cast,check:c=>c.has('kiteDoctor')&&!c.f.net&&c.at==='kiteWard'},
  {name:'A doubled line empties itself',steps:[start,K('ward net leaveWard low cast cw1 cc1')],check:c=>!c.f.net.cells.length}
)
tests.push(
  {name:'Free lift',steps:[hunt,K('break low sink1 ring')],check:c=>c.has('kiteBell')&&c.f.z===9&&c.done('kite:break')},
  {name:'Farm',steps:[hunt,K('lift return pay stairs')],check:c=>c.done('kite:pay')&&c.has('coin',60)&&c.at==='sky'},
  {name:'Nets',steps:[start,K('load low'),'rest'],check:c=>c.at==='kitePier'&&!c.f.parcel&&c.hp===16}
)
tests.push(
  {name:'Five stamps',steps:[start,K('race low cw2 cw1 in land low cw2 cw1 in land low cw2 cw1 out out land launch cw1 in land launch out cw2 land')],check:c=>c.done('kite:round')&&c.has('kiteBone')&&c.f.best===14},
  {name:'Royal Magpie',steps:[hunt,K('lift'),'wait',K('launch in hookCrown reel bribe cc1 cc1 land join reckon wash payback launch cw2 out land return lease')],check:c=>c.done('kite:pirate')&&c.done('kite:lease')&&c.has('kiteSeal')&&!c.f.wanted},
  {name:'Express',steps:[start,K('load low cw1 cw1 cw1 in land deliver case swear0 swear2 swear1 quiet')],check:c=>c.f.fast&&c.f.miss===2&&c.count('coin')===17}
)

const prize=[start,Array(4).fill('wait'),K('low in cross brace board')]
const insult=[prize,K('cc1 circle cc1 land join'),Array(4).fill('wait'),K('low hookPie cut land')]
tests.push(
  {name:'Tin tray',steps:prize,check:c=>c.done('kite:privateer')&&c.has('rope')},
  {name:'Linn wants a new line, not a second chair',steps:[insult,K('join')],
    check:c=>c.done('kite:chair')&&c.f.friend&&c.count('kiteSeal')===1&&!c.has('rope')},
  {name:'A new Crown prize buys peace',steps:[insult,Array(4).fill('wait'),K('launch hookCrown reel reel bribe land join')],
    check:c=>c.f.friend&&c.f.wanted&&c.count('kiteSeal')===1&&c.has('rope')},
  {name:'Storm harvest',steps:[start,K('launch cw2 in circle cw1 burn land')],check:c=>c.hp===18&&c.f.z===12&&c.at==='kiteSay'}
)

tests.push(
  {name:'Waiting under the same thunderhead',steps:[start,K('launch cw2 cw1 cw1 circle in'),'wait'],check:c=>c.hp===16&&c.f.hp===2&&c.f.z===8&&c.count('kiteGlass')===2},
  {name:'Shear turn',steps:[start,K('low cw1 shear stoop land play')],check:c=>c.at==='kiteApron'&&c.f.z===2},
  {name:'Stork',steps:[start,K('chart stork low cw1 drift')],check:c=>c.f.n===8&&c.f.z===11&&!c.f.chart}
)
const broken=[start,K('thread open reelOut low cw1 cw1 cw1 cw1 circle in tie')]
tests.push(
  {name:'Payroll',steps:[broken,K('wind0 both wind0 both wind0 both liftBack testify'),'wear:kiteHarness'],check:c=>c.wears('kiteHarness')&&c.done('kite:trialLoft')&&c.f.folk===3},
  {name:'Supper loft',steps:[broken,K('people people people liftBack hideout')],check:c=>c.f.friend&&c.done('kite:freeLoft')&&c.f.folk===0}
)
