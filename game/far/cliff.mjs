import {job} from './eye.mjs'
import {pit,altar,years,cost,ready,spend,boost,camp,held} from './depth.mjs'

const zones={
  frFold:['The first fold','A long bank of black quills. You make camp under a single barb the height of a village spire. Behind it the light falls on a blue wall of ice. Far up, at the limit of distinction between ice and sky, there is something alive.'],
  frBlue:['The blue face','The wall is so high that there is no top even to the reflection in it. On your right a hanging moor of stiff white down. On your left a line of black crags the shape of broken teeth.'],
  frTree:['Horizontal forest','Trees growing at right angles out of the wall. A long way out over the void their branches touch a plain of pale green fire. Once or twice a little of it comes running down a trunk.'],
  frEye:['The sea on the wall','Held to the cliff by a tension as fine as breath, a great unbroken bubble. Under the meniscus there are little islands upside down with surf breaking all round them.'],
  frCave:['The palate','The pressure of a great tongue once shaped this polished cave. Now it is empty. A person whispering at the entrance could set off an avalanche on the far side.'],
  frNest:['Eyrie at the last light','On a raft of logs from the horizontal forest, three dark bowls open to the sky. In one you can see the light of stars behind a surface as thin as the skin of a grape.'],
  frCrown:['Crown of the world','You come up over a ridge of feathers. For as far as you can see the sky is solid black except for a great wheel of fire. The thing that has borne you there is lifting its head to look at the wheel.']
}
export const cliff=Object.fromEntries(Object.entries(zones).map(([k,[name,desc]])=>[k,{name,desc,links:[]}]))
const wind=[1,0,-1,-1,1,1,0,-1,0,1,0,-1]
const names=['teeth','ice','down']
const ledges={3:[0,'frTree','tree'],6:[2,'frEye','eye'],9:[1,'frCave','voice'],11:[0,'frNest','nest']}
const gust=i=>['left','still','right'][wind[i]+1]||'still'
const found=r=>r.feats.filter(k=>k!=='nest').length
const guide='Find two ways to breathe up here. Forest at 3 left, sea at 6 right, cave at 9 centre. Summit at 12.'
const enough=c=>held(c,'frWing')||c.trait('warmth')>=3
const rope=c=>held(c,'rope')||c.tagged('rope').length||c.trait('haul')>=3
const kit=c=>+(rope(c)?2:1)+(years(c).rig.includes('bone')?1:0)

function start(c) {
  const r=years(c)
  delete r.dive // Older saves could still be underwater at shelter.
  r.feats??=[]
  r.climb={h:0,x:1,peg:0,px:1,spikes:kit(c),hand:false}
  c.move('frBlue')
  c.log('Close against it the blue becomes transparent. There are very large shapes passing up behind the ice. You drive in your first spike.')
}
function edge(c,k) {
  const r=years(c)
  if(!r.feats.includes(k))r.feats.push(k)
  r.noise=Math.max(0,r.noise-2);boost(c,99)
  if(!c.done('far:'+k)) {
    const [name,item]={
      tree:['Carried fire out of the horizontal forest','frSap'],
      eye:['Swam a sea that stood on end','frEyelet'],
      voice:['Borrowed the tongue of the sky','frTongue'],
      nest:['Kept the stars warm','frShell']
    }[k]
    c.mark(k,name);c.give(item);c.xp('wild',2)
  }
  c.log('A new way of breathing. Your lungs fill to the limit. The alarm drops away a little.')
}
function slope(c){
  const r=years(c),p=r.climb,l=ledges[p.h]
  return 'Height '+p.h+'/12 · '+['left','centre','right'][p.x]+' ('+names[p.x]+'). Wind this pitch · '+(p.hand?'blocked':gust(p.h))+'. Pin at '+p.peg+' · '+p.spikes+' spare. Breath forms '+found(r)+'/2.'+
    '\nLean a place left or right before the wind moves you. Ice costs more breath in the cold. Teeth can cut you. Down is noisy. '+guide+
    (l?'\nA ledge runs to the '+['left','centre','right'][l[0]]+' · '+c.place(l[1]).name+'.':'')
}
const notes=['the knock of stone','a low rolling sound','a breath through teeth','water in the dark']
const tunes={knock:0,roll:1,hiss:2,drip:3}
const tune=k=>notes[k]
const ways=['red','clear','dark']
export function cliffScene(c) {
  const r=years(c)
  if(c.at===pit)return guide+' Carry a rope for a spare spike. Warmth 3 or a whole flight wing protects against cold. A fall takes you back to your last pin.'
  if(c.at==='frBlue')return slope(c)
  if(c.at==='frTree')return r.feats.includes('tree')?'The sap comes gently now, a little warmth along the bone.':'Three trees answer your hand. One takes the wind, one cools the fire, one brings it home. The tree with no colour must drink first. The dark trunk must not be last.\nSo far · '+(r.burn?.map(i=>ways[i]).join(', ')||'nothing yet')+'.'
  if(c.at==='frEye')return r.dive?'Underwater · '+r.dive.at+' · '+r.dive.air+' strokes left. A direct return costs '+distance(r.dive.at)+'. If you run out the undertow drives you into the ice.':'A ribbon of live air reaches from the middle island to the rim of the bubble. Down there is a way to breathe water. A little lower still you see a red glint.'
  if(c.at==='frCave')return r.feats.includes('voice')?'Everything you say now has a second meaning, inaudible to human ears.':'The mountain puts its tongue out to speak and draws it back in again. Answer in reverse order.\nCall · '+(r.call||[]).map(tune).join(', ')+'. Echoes returned · '+(r.reply||0)+'.'
  return r.feats.includes('nest')?'The star has risen. The bowl of the nest still holds its heat.':'A young star is beginning to go out.'
}
function costs(c,x) {
  const r=years(c)
  const n=1+ +(x===1&&!enough(c)&&!r.feats.includes('tree'))
  const h=x===0&&c.trait('guard')<1&&job(c)!=='chart'?2:0
  const sound=x===2&&c.trait('stealth')<2&&!r.feats.includes('voice')?1:0
  return [n,sound,h]
}
function pitch(c,a){
  const r=years(c),p=r.climb,h=p.h,j=job(c)
  if(h===12){
    a('crown','Take the last step','Reach a permanent shelter on the crown.'+(r.egg?' No way back to the nest from there. Lower yourself to finish the rescue first.':''),()=>{
      delete r.egg
      camp(c,altar);delete r.climb;c.log('There is a moment above the last ridge when the weight comes off your hands but has not yet gone onto your feet. The whole country moves forward in a single long lurch.')
      c.mark('crown','Stood upright on the crown of the world')
    },1,'Above',found(r)<2?'Learn two breath forms first':'')
  }else{
    const gustNow=p.hand?0:wind[h]
    for(const d of [-1,0,1]){
      const x=p.x+d+gustNow
      const miss=x<0||x>2
      const [n,sound,hurt]=miss?[1,2,6]:costs(c,x)
      const desc=miss?'Miss the face. Fall to the last pin.':names[x]+' at '+(h+1)+'.'
      a('lean'+(d+1),['Lean left','Reach straight up','Lean right'][d+1],desc+' '+cost(c,n,sound,hurt),()=>{
        spend(c,n,sound,hurt);p.hand=false
        if(miss) {
          p.h=p.peg;p.x=p.px
          c.log('You fall for a very long time looking straight up into the white sky. The line comes tight down to the individual hairs in the cord. You are at '+p.h+' again.')
        }else{
          p.h++;p.x=x
          c.log([
            'A tiny shelf under the lip of a black tooth. You hold on with the first joint of each finger.',
            'The ice goes clear under your hands. There is a long sound far inside it like the sound of the ocean in a shell.',
            'You are buried in a forest of white filaments. Each is playing a slightly different note.'
          ][x])
          if(p.h===7)c.log('Your shadow falls a hundred miles down the cliff and lies there among its own shadows.')
          if(p.h===11)c.log('You hear the sound of a heart at the left end of a very narrow ledge.')
        }
      },1,'Climb',ready(c,n))
    }
    if(!p.hand&&wind[h])a('grip',j==='folio'?'Move with the ice':'Lock both elbows','Cancel the wind on the next pitch.'+(j==='folio'||c.trait('might')>=3?'':' Spend 1 breath.'),()=>{
      p.hand=true
      if(j!=='folio'&&c.trait('might')<3)r.air--
      c.log('The wind passes through your arms and runs out on the underside of the cliff.')
    },0,'Climb',j==='folio'||c.trait('might')>=3?'':ready(c,1))
  }
  const ledge=ledges[h]
  if(ledge){
    const [x,k]=ledge
    const n=p.x===x?0:j==='chart'||r.rig.includes('silk')?1:2
    a('ledge','Cross to '+c.place(k).name,cost(c,n)+' Step along the ledge to the '+names[x]+'.',()=>{
      p.x=x;spend(c,n);c.move(k)
      if(k==='frCave'&&!r.call)r.call=Array.from({length:j==='oracle'?2:4},()=>c.rand(4))
      c.log('You leave the line stretched tight across the entrance. It hums under a sudden weight and lets it go again.')
    },1,'Rest ledge',ready(c,n))
  }
  if(p.spikes&&h>p.peg)a('pin','Set a spike here','A fall will leave you at this height. Recover 2 breath.',()=>{
    p.peg=h;p.px=p.x;p.spikes--;boost(c,2)
    c.log('A sharp ringing in the spike that travels a very long way down into the blue. Finally you can take your hands off.')
  },1,'Belay')
  const lower=[11,9,6,3].find(k=>k<h)
  if(lower)a('lower','Lower to '+lower,'Go back for an earlier ledge. Higher pins are lost.',()=>{
    p.h=lower;p.x=ledges[lower][0];p.hand=false
    if(p.peg>lower){p.peg=lower;p.px=p.x}
    c.log('You walk backwards into the air and for an instant are completely at peace. The line pays out down the ice.')
  },1,'Belay')
}
function grove(c,a){
  const r=years(c)
  if(r.feats.includes('tree'))return
  for(let i=0;i<3;i++)if(!r.burn?.includes(i))a('sap'+i,'Touch the '+ways[i]+' trunk',['The wood is warm. This one should carry the cooled sap.','The tree has no colour at all.','Cool as the underside of a leaf.'][i],()=>{
    const flow=r.burn??=[]
    flow.push(i)
    if(flow.length<3)c.log('Out on the plain of fire there is a movement like a finger laid against the sky.')
    else if(flow.join('')==='120'){
      c.log('The plain comes in along the trunks, changes from white to deep green and goes straight through your open mouth. You shut your lips in time. It tastes like the heart of an apple.')
      edge(c,'tree')
    }else{
      r.burn=[];r.noise+=1;c.log('The sap turns to stone in the channels. You wake the forest. +1 alarm. Try the tree clear as air first and the red tree last.')
    }
  },1,'Fire channels')
}
const distance=k=>({rim:0,reef:1,island:2,depths:3})[k]
function pool(c,a) {
  const r=years(c),d=r.dive,j=job(c),f=c.f
  const max=5+(j==='glass'?2:0)+Math.min(3,c.trait('sail'))+(r.friend?2:0)
  if(!d) {
    a('dive','Dive into the hanging sea',max+' strokes. Swimmers, a moon swimmer or a second focus can extend the dive.',()=>{
      r.dive={at:'rim',air:max}
      c.log('The first shock is of weightlessness, the second of weight. The sea takes you by the heels and turns you until you are upright in a country of empty skies.')
    },1)
    return
  }
  const n=distance(d.at)
  if(n<3)a('swim','Swim to the '+['reef','island','depths'][n],'One stroke. The way home lengthens by one.',()=>{
    d.at=['reef','island','depths'][n];d.air--
    c.log(['A line of white weed beating against the surface of the bubble like a million silver threads.','A tiny beach and a tree bent almost double by the current. Above it a ribbon of bright air.','The bottom of the sea has the shape of a basin turned on its side. A little red light is rising out of it towards you.'][n])
  },1,'Underwater',d.air?'':'No strokes left')
  if(n===2&&!r.feats.includes('eye'))a('breathe','Open your mouth to the ribbon','One stroke. Learn to breathe water.',()=>{
    d.air--
    c.log('You can feel the tide in every hollow in your face. For a terrible second it goes into your eyes. And then you are looking out through them as through two very small suns.')
    edge(c,'eye')
  },1,'Underwater',d.air?'':'No strokes left')
  if(n===3&&!f.fish)a('fish','Catch the red light','One stroke. You must still make it back.',()=>{
    d.air--;d.red=true
    c.log('A little animal like a heart with a spine curls up in your palms. Its beating is as quick as a hummingbird’s.')
  },1,'Underwater',d.red?'In your hands':d.air?'':'No strokes left')
  a('surface','Return to the air',d.air>=n?n+' strokes.':'Not enough strokes. Take 7 damage, +2 alarm and lose the light.',()=>{
    if(d.air<n){
      spend(c,0,2,7);c.log('The current picks you up and drives you shoulder first into blue ice. There is nothing in your hands.')
    }else{
      if(d.red){f.fish=true;c.give('frHeart');c.mark('fish','Carried a red light out of the sea on the wall')}
      c.log('You lift a surface no heavier than a spider’s web from your head. Below you the cliff falls away into the dark.')
    }
    delete r.dive
  },1,'Underwater')
}
function tongue(c,a){
  const r=years(c)
  if(r.feats.includes('voice'))return
  for(const [id,k] of Object.entries(tunes)) {
    const correct=k===r.call[r.call.length-1-(r.reply||0)]
    a('call'+id,tune(k),job(c)==='folio'&&correct?'Your body wants to make this sound.':'Answer backwards. A mismatch adds 2 alarm and resets the sequence.',()=>{
      if(correct){
        r.reply=(r.reply||0)+1
        if(r.reply===r.call.length){
          c.log('The noise that comes out of the polished rock is too large for the place. It rushes into your chest and lodges low behind your heart. Somewhere a very great distance away something answers.')
          edge(c,'voice')
          if(r.egg){
            r.egg='awake'
            c.log('A sharp little crack answers you. From the stone on your back comes the same call in the same order, very faint. A voice in search of a body. Get it to the warm nest.')
          }
        }else c.log('Your voice comes back softer. A little more air moves through the cave.')
      }else{
        r.reply=0;r.noise+=2;c.log('The two sounds meet and break in a shower of splinters. For a moment the whole cave shows you its teeth.')
      }
    },0,'Return the call')
  }
}
export function climbing(c,a) {
  const r=years(c)
  if(c.at===pit){
    a('start','Put a hand to the blue face','Climb twelve pitches with '+kit(c)+' spikes. One breath per pitch, more on ice. Visit any two of three ledges to refill.',()=>start(c),1)
    return
  }
  if(c.at==='frBlue')return pitch(c,a)
  if(c.at!=='frEye'||!r.dive)a('wall','Back to the blue face','Take up the line at the same height.',()=>{
    delete r.dive
    c.move('frBlue');c.log('A strong pull on the line. The blue face comes round to meet you.')
  },0,'Climb')
  if(c.at==='frTree')grove(c,a)
  if(c.at==='frEye')pool(c,a)
  if(c.at==='frCave')tongue(c,a)
  if(c.at==='frNest'&&r.egg==='awake'&&r.feats.includes('nest'))a('hatch','Put the shadow in the warm bowl','Release the little bird. It can trade places with the rider once on every flight.',()=>{
    delete r.egg;boost(c,2)
    c.mark('brood','Carried a shadow out of the orchard and hatched it in starlight')
    c.log('The stone opens with a noise like somebody biting into an apple. The shadow lies for a time on the warm floor of the nest. Then it gets to its feet and shakes out a coating of fine black down.\n\nAt the first flutter it is sitting on your shoulder. At the second you are standing in the nest and it has both your hands on the rope.')
  },1,'Incubation')
  if(c.at==='frNest'&&!r.feats.includes('nest')){
    const warm=r.feats.includes('tree')||c.trait('warmth')>=3||held(c,'frBoneember')
    a('nest','Lie over the star','Hold it alive through the cold. '+(warm?'You have a little heat of your own.':'Take 9 damage before guard.'),()=>{
      if(!warm)c.hurt(9)
      c.log('The little body below yours is expanding in breaths longer than sleep. You lie there for the better part of a night. At the very last, in the chill before sunrise, a bright hard point pushes out under your breastbone. A new star rises, leaving you blind for a moment.')
      edge(c,'nest')
    },7,'Incubation')
  }
}
