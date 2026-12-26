// The school wing stays in the old local circulation. Unclip the apron
// only on a dock for the extra effects of the continental weather.
import {weather} from '../weather/climate.mjs'
const read=w=>w.kind+' '+w.temp+'° '+w.direction+w.wind
const sky=(c,offset=0)=>weather(c,'sky',c.hour+offset)
const wrap=n=>(n+11)%12+1
const limit=f=>f.rig==='reed'?14:12
export const wide=f=>f.openAir
const teeth=c=>Math.min(2,Math.floor((c.trait('sail')+c.rank('wild'))/3))
const frost=c=>c.trait('warmth')>=2||c.f.lining
const turn={E:1,W:-1,N:0,S:0}
const gap=(a,b)=>Math.min(Math.abs(a-b),12-Math.abs(a-b))
const length=f=>6+Number(!!f.spliced)*3
export function adjust(c,id,d){
  const f=c.f
  if(!f.openAir)return d
  const a=sky(c,1),m={...d},move=gap(f.n,d.n??f.n)+Math.abs((d.r??f.r)-f.r)
  if(f.laying)m.left=f.left-move
  const top=id==='circle'||id==='burn'||id==='thaw'
  m.rime=top?0:Math.min(3,Math.max(0,f.rime+(a.snow&&!frost(c)?1:a.frost?0:-1)))
  if(move){
    const wind=turn[a.direction],trail=d.last
    let change=0
    if(a.wind>=3&&trail&&trail===wind)change++
    if(a.wind>=3&&trail&&trail===-wind&&!teeth(c))change--
    if(a.rain&&!c.trait('rain')&&!f.lining)change--
    if(m.rime===3)change--
    if(a.storm&&a.wind>4&&move>=2&&teeth(c)<2&&!f.web)m.hp=f.hp-1
    if(f.laying&&move>=2)change--
    m.z=Math.min(limit(f),d.z+change)
  }
  if(id==='circle'&&a.heat)m.z=Math.min(limit(f),d.z+2)
  return m
}
export function sideNote(f,d){
  if(!f.openAir)return ''
  const changes=[]
  if(d.hp!=null&&d.hp<f.hp)changes.push('Gale tears 1 fabric')
  if(d.left!=null)changes.push(d.left<0?'Line snaps':d.left+' line left')
  if(d.rime!==f.rime)changes.push('Ice '+d.rime+'/3')
  return changes.length?' · '+changes.join('. '):''
}
export function unhook(c){
  const f=c.f
  if(!f.laying)return
  f.laying=false
  c.log('The braided line whips out of the reel. The catch at the pier brings it home in a series of long wet loops. You can try another crossing.')
}
export function pilotScene(c){
  const f=c.f
  if(!f.openAir)return ''
  const a=sky(c),b=sky(c,1)
  const forecasts=[read(a),read(b)]
  if(c.rank('lore')+c.trait('sight')>=3||c.done('gryphon:umbrella'))forecasts.push(read(sky(c,2)),read(sky(c,3)))
  return 'Open sky now → hourly · '+forecasts.join(' → ')+'. Ice '+f.rime+'/3.'+(f.laying?' Rescue line '+f.left+'/'+length(f)+'. Reach Belt 10 at height 4 or more.':'')+(f.chart?' Force 3 east aids ↻ and hinders ↺. West reverses that. Each rain penalty or full ice costs 1 height per moving turn. Circle to shake ice. Sail and Wild help with headwinds. In gales, moving two or more risks fabric.':'')
}
export function skyControls(c,add,steer){
  const f=c.f
  if(!f.openAir)return
  const a=sky(c),wind=turn[a.direction],t=teeth(c)
  if(wind&&a.wind>=3){
    const n=wrap(f.n+2*wind)
    steer('squall','Ride the gust to '+n,{n,last:wind,z:f.z-2+t},'You put one bare foot out beyond the wing. The wind under your toes is moving almost fast enough to stand on.','Open sky')
  }
  if(a.fog&&c.rank('guile')+c.trait('stealth')>=2&&f.clear<=c.hour)steer('hide','Disappear into the bank',{clear:c.hour+5,z:f.z-1},'You lower a wet square of canvas between you and the patrol. For four more hours your wing is just another grey shape in the cloud.','Open sky')
  if(f.rime)steer('thaw','Melt ice with lamp oil',{z:f.z,last:0},'The brass comes up warm under your knuckles.','Open sky',{cost:{oil:1}})
  if(f.laying){
    if(f.r===1&&f.n===10)add('tie','Land on the broken loft',{group:'Lifeline',hours:0,disabled:f.z<4?'Need height 4 or more.':'',hint:'Anchor the rescue line and bring down the workers.'},()=>{
      f.laying=false;f.loft=true;f.race=null
      c.move('kiteLoft');c.xp('wild',3);c.mark('anchor','Strung a line from Six Pier to the flying loft')
      c.log('An old woman in a white cap grabs the end. She has no fingers on that hand. She holds it by looping the tail round her stump. By the time you come alongside she has already put a dozen turns round the kingpost.')
    })
    add('loose','Cut away the rescue line',{group:'Lifeline',hours:0},()=>unhook(c))
  }
}
const skill=(c,k)=>Math.max(c.rank(k),c.trait(k==='craft'?'focus':k==='heart'?'speech':'sight'))
export function openDock(c,add){
  const f=c.f
  if(f.laying){
    add('loose','Return the reel',{hours:0,group:'Lifeline'},()=>unhook(c))
    return
  }
  add('open',f.openAir?'Clip in the school apron':'Fly in the open sky',{group:'Outer wind',hours:0,hint:f.openAir?'Use only the school currents.':'Opt in to ice, gale damage, extra manoeuvres and wind lift. Toggle on a dock.'},()=>{
    f.openAir=!f.openAir;f.rime=0
    c.log(f.openAir?'A thin skirt comes off the leading edge of the kite. You can feel the real weather pushing against the frame.':'The little skirt goes back on. All you can feel now is the steady turning of the Wheel.')
  })
  if(c.at!=='kitePier')return
  if(!f.redThread)add('thread','Read the note sewn into a sleeve',{group:'The broken loft'},()=>{
    f.redThread=true
    c.log('A length of red thread on the edge of a shirt spells out a name in sailmakers’ knots. “Denne. Loft Seven. Need a traveller.”\n\nThe man with the glue brings you a long reel and a wooden seat on rollers. Twelve sailmakers have been working up over Belt 10 in a loft with the floors coming away from it. Nobody on the ground will pay to fetch them down.')
  })
  if(f.redThread&&!f.loft){
    if(!f.spliced)add('splice','Splice another three lengths',{group:'The broken loft',cost:skill(c,'craft')>=2?{}:{rope:1},hint:'Carry 9 line instead of 6. Craft or focus 2 uses scrap.'},()=>{
      f.spliced=true;c.xp('craft')
      c.log('You take out the centre cord of an old hawser. One strand at a time you work the end of the new rope into the old until the join is smooth enough to draw beneath your lip.')
    })
    add('reelOut','Take the traveller up',{group:'The broken loft',hours:0,disabled:!f.openAir?'Unclip the school apron.':f.parcel||f.rider||f.race?'Unload and finish the race before you start.':'',hint:'Reach Belt 10 at height 4+. One line per station or bank. Moving two or more costs an extra height. Launch after taking it.'},()=>{
      f.laying=true;f.left=length(f)
      c.log('They take the other end round a stout timber on the pier. You can just see a white cap moving about in a very high window.')
    })
  }
  if(f.loft&&!f.clearLoft)add('climb','Ride the line to the loft',{group:'The broken loft'},()=>{
    c.move('kiteLoft');c.log('The seat rolls up the line backwards. The noise gets under your teeth.')
  })
  if(f.clearLoft&&!f.settled){
    const aided=c.f.folk>=3
    add('testify','Bring the workers before the Crown',{group:'The broken loft',disabled:skill(c,'heart')>=3||aided||c.done('weather:hett')?'':'Need heart or speech 3, all three personal effects or Hett on the register.',hint:'Open a workers’ landing and get the Crown to stop pursuing you.'},()=>{
      f.settled='public';f.wanted=false;c.give('kiteHarness');c.mark('trialLoft','Won the first wage claim in the cloud towns')
      c.log('Three days’ wages held back for “flight from service”. Denne tells the court she would gladly have flown if she’d been allowed the use of her own wings. The Collector has the sums done again. This time the clerk reads them aloud.')
    })
    add('hideout','Set up a loft at Supper',{group:'The broken loft',hint:'The workers will build raiders’ wings. The Magpie becomes friendly. +20% when boarding.'},()=>{
      f.settled='free';f.friend=true;c.give('kiteHarness');c.mark('freeLoft','Raised a loft outside the reach of the Crown')
      c.log('There is a new cloth hung over the table at Supper. Nobody can see the hands at work underneath. When dinner is over a pair of little red wings goes up from every place.')
    })
  }
  if(f.openAir&&!f.lining){
    const silk=c.state.bag.wyrmSilk?'wyrmSilk':c.state.bag.weatherRush?'weatherRush':'cloth'
    add('lining','Sew a waterproof lining',{group:'Outer wind',cost:{[silk]:1,...(skill(c,'craft')<3&&silk==='cloth'?{oil:1}:{})},hint:'Prevent ice and rain penalties. Craft 3, dragon silk or ice rushes saves oil.'},()=>{
      f.lining=true;c.log('You pour a cup of water over the finished work. It runs off in beads and down the back of the man with the glue.')
    })
  }
}
const loads=[
  ['the children','two apprentice books',1,'“My name’s in the book,” the taller one says. “Without the book they’ll say we were just visiting.”'],
  ['the stitchers','a bolt of blue broadcloth',2,'The bolt is the money for the winter. Each of the women is owed a strip the width of her two hands.'],
  ['Denne','the winding engine',1,'The winding engine took her fingers when she was eleven. She has had the same machine beside her bed for fifty years. “It was my mother’s.”']
]
const drag=(c,w)=>Math.max(0,w.wind-2-Math.floor(c.trait('sail')/2))
export function loftScene(c){
  const f=c.f,p=loads[f.loads]
  if(!p)return 'The loft is empty. The last length of red thread hangs from the hook beside the door.'
  return 'Lower '+p[0]+' · load '+p[2]+' plus 2 with '+p[1]+'. '+p[3]+'\n\nTension '+f.taut+'/6. Air drag '+drag(c,sky(c))+' now → '+drag(c,sky(c,1))+' next hour. A crossing needs tension + load + drag between 4 and 6. Adjust or wait for a change.'
}
export function loft(c,add){
  const f=c.f,p=loads[f.loads]
  add('liftBack','Return to Six Pier',{group:'Travel'},()=>{
    c.move('kitePier');c.log('The long slant back to the pier. The boards under your feet are still trembling when you land.')
  })
  if(!p)return
  const rate=drag(c,sky(c))
  for(const delta of [-2,-1,1,2])if(f.taut+delta>=0&&f.taut+delta<=6)add('wind'+(delta+2),(delta<0?'Ease ':'Wind ')+Math.abs(delta)+' · tension '+(f.taut+delta),{group:'Capstan',hours:skill(c,'craft')>=3?0:1,hint:'Craft or focus 3 turns without losing an hour.'},()=>{
    f.taut+=delta;c.log('One of the stitchers takes your weight on her back while you change your grip.')
  })
  for(const all of [true,false]){
    const total=f.taut+p[2]+rate+(all?2:0)
    add(all?'both':'people','Send '+p[0]+(all?' and '+p[1]:' alone')+' · '+total,{group:'Traveller',disabled:total<4?'Too slack.':total>6?'Too tight.':'',hint:all?'Bring their property down safely.':'Anything left behind will be lost.'},()=>{
      if(all)f.folk++
      c.log('The seat runs out, comes to the middle of the sag and begins to run up the other side. '+(all?'A wave of thanks from the landing.':'You see faces at the landing turned back towards what is left behind.'))
      f.loads++;f.taut=2
      if(f.loads===3){
        f.clearLoft=true;f.web=true;c.give('coin',6+3*f.folk);c.xp('heart',3)
        c.mark('loft','Brought the sailmakers home')
        c.log('In place of a signature Denne lays her hand in soft red wax. Six coin, three more for each load of possessions and a double web for your wing against gale damage. Meet them at Six Pier.')
      }
    })
  }
}
