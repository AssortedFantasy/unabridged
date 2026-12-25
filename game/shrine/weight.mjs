import {finish} from './office.mjs'
import {page,barred,bless} from './vows.mjs'

// The Aunt's cell. One track of letters, one temperature. Ability to recall
// an alloy also grants an ordinary trade recipe after first success.
const wares={
  W:['Wire',2,4,2,'The strand shines clear through. Every hair upon your arms rises to meet it.'],
  C:['Clasp',5,7,3,'Two rows of little red hooks. They bite one another so hard it hurts your jaw to watch.'],
  B:['Bell',8,9,6,'You pour round a plug of beeswax. The wax runs out unharmed. The note is low enough to trouble the pigeons on the roof.']
}
const dies=[
  ['CW','Gag','A clasp inside a length of wire. “First the mouth,” says Melt, the guild master. “For the word that kills.”',4,'iron'],
  ['BWC','Call box','“A bell to call us if the mouth gets loose. It lives under the nail of the Aunt’s right hand. The right hand is the one without a thumb.”',8,'ink'],
  ['WBCW','Wedding cage','“And a cage to carry the hand to her bridegroom.” Melt holds up his hands. He is wearing a ring of cork. There is a small deep hole in it.',9,'rope'],
]
const sample=c=>!!(c.state.bag.knSteel || c.state.bag.listsSword || c.rank('craft')>=4)
export function coalScene(c) {
  const f=c.f,b=f.forge
  if(b) {
    const [seq,label]=dies[b.die]
    return label+' · '+seq.slice(0,b.made)+' ['+seq.slice(b.made)+'] · heat '+b.heat+'/9 · '+b.beats+' strokes left.\n\nStamp the letters in order. Wire (W) at 2–4 spends 2 heat. Clasp (C) at 5–7 spends 3. Bell (B) at 8–9 spends 6. The last stamp can be your last stroke. Refire freely.'
  }
  if(f.dies.length===3)return 'The hand in the grate makes the sign for more. Melt turns the three pieces over and over on his knee. He has agreed to marry the Aunt, and with her the thing under her nail. He is eighteen.'
  return 'Master Melt stands at a low hearth. The ashes in it are articulated, every last bone in its place. “Three pieces and I can go to bed.” Masterwork stamps · '+(f.dies.map(i=>dies[i][1]).join(', ')||'none')+'.'
}
function start(c,i) {
  c.f.forge={die:i,heat:0,beats:dies[i][3]+Number(sample(c)),made:0}
  c.log(dies[i][2]+'\n\nThe fire is cold. Melt shows you where to strike the heel of the bellows with your foot.')
}
export function coal(c,add) {
  const f=c.f,b=f.forge,group='At the grate'
  if(!b) {
    dies.forEach(([seq,label,,beats],i)=>{
      if(f.dies.includes(i))return
      add('die'+i,'Form the '+label.toLowerCase()+' · '+seq,{group,hint:beats+' strokes from cold. +1 if you have Craft 4, Long Petal or the champion’s sword. No materials needed.'},()=>start(c,i))
    })
    if(f.dies.length!==3)return
    add('cage','Give the cage to Melt',{group,hint:'Let him marry. He alone will keep the word. Take his cork ring and use one extra charge per guild stamp.'},()=>{
      c.give('shCork')
      finish(c,'coal','marry','Witnessed the Aunt’s marriage','“Do you love her?” you ask as you fit the cage. “I’ve held her hand every night for the last six years,” he says. “I’ve carried her from the fire. I know where to touch her to make the fingers uncurl. Is there something else?” The thing under the nail tries to speak. All you hear is the bell, once. They go home arm in arm.')
    })
    add('common','Break the dies and divide the word',{group,hint:'Melt can go free. Share responsibility. Make public stamps from plain wood instead of ore.'},()=>{
      finish(c,'coal','syllables','Taught the whole guild a dangerous word','The word has as many syllables as there are living members of the guild and one more for the apprentice on the way. You send them out in separate envelopes. The hand comes out of its cage white and empty. Melt lays it very gently across the next apprentice’s blanket.\n\nWhen you ask him his syllable his tongue strikes the roof of his mouth like a bell. Then he puts a finger to his lips.')
    })
    return
  }
  const [seq,label,,,reward]=dies[b.die]
  const step=(id,name,heat,line,blocked='',piece=false)=>{
    add(id,name,{group,hours:0,hint:'End at '+heat+' heat. One stroke.',disabled:blocked|| (heat>9?'Would melt the die':'')},()=>{
      b.heat=heat; b.beats--
      c.log(line)
      if(piece)b.made++
      if(b.made===seq.length) {
        f.dies.push(b.die)
        f.forge=null
        c.give(reward); c.xp('craft',2); bless(c,2)
        c.log('Melt puts the '+label.toLowerCase()+' into the grate. The fingers close round it. “There’s a little '+reward+' left for you.” You can use this die for trade here.')
      } else if(!b.beats){
        f.forge=null
        c.log('The grate folds up. Melt sweeps the filings into the Aunt’s palm. “Try again. Just give her a little while.”')
      }
    })
  }
  step('stoke','Stoke (+3)',b.heat+3,'Two of the fingers glow red at the tips.')
  step('blast','Blow (double heat)',b.heat*2,'It feels less like blowing on a fire than inflating somebody’s lungs.',b.heat?'':'Too cold')
  step('vent','Lift the lid (−1)',b.heat-1,'Smoke bleeds out in a single smooth ribbon.',b.heat?'':'Cold')
  const [name,min,max,cost,line]=wares[seq[b.made]]
  step('stamp','Stamp '+name+' (−'+cost+')',b.heat-cost,line,b.heat<min||b.heat>max?'Needs '+min+'–'+max+' heat':'',true)
  add('restart','Start this piece again',{group,hours:0},()=>start(c,b.die))
  add('bank','Bank the fire',{group,hours:0,hint:'Abandon the current attempt.'},()=>{
    f.forge=null;c.log('You rake the coals over. The hand draws them right up to the wrist.')
  })
}
export function stamps(c,add) {
  const f=c.f
  if(!f.order || f.forge || c.at!=='shKiln')return
  for(const i of f.dies) {
    const [seq,label,,,k]=dies[i],n=1+Number(c.has('shCork'))
    add('cast'+i,'Use the '+label.toLowerCase()+' die for '+n+' '+k,{group:'Guild trade',cost:c.done('shrine:syllables')?{wood:1}:{ore:1},disabled:barred(f,1),hint:'1 devotion to your present faith.'},()=>{
      page(f).dev--; c.give(k,n)
      c.log('The last clog of dark metal drops into the palm of your hand. Melt’s stamp on one side, on the other the letters '+seq+'.')
    })
  }
}

// The ox. Each district has occupied floors (weight) and waits at most two
// shocks above safe height. One act before each known tremor. A brace
// absorbs a single positive tremor, even after the original tenants move.
// End policies depend on how you distribute the survivors.
const wards=['Lip','Crown','Well']
const shocks=[
  [[2,0,0],'An east wind is coming in. People on the Lip are taking their shutters off to cover the nursery.'],
  [[1,2,-1],'The old governor is rolling his cannon to the very edge so he can fire at the moon.'],
  [[0,1,2],'Water rises out of the deep city and the people float up after it.'],
  [[-1,1,1],'A shout goes up. The governor has shot a hole in his roof. People are climbing onto it.'],
  [[2,-2,0],'A part of the palace slips over the edge with a sound like the first wave on a flat beach.'],
  [[1,1,1],'You feel the ox drawing the first breath of a great bellow.']
]
const safe=4
const wardText=w=>w.pop.map((n,i)=>wards[i]+' '+n+(w.pin===i?' (braced)':'')+(w.crack[i]?' — cracking':'')).join(' · ')
const storm=w=>shocks[w.beat][0].map((n,i)=>wards[i]+' '+(n>=0?'+':'')+n).join(', ')
export function oxScene(c) {
  const w=c.f.city
  if(!w)return 'On the steps leading up the ox’s back people cook, sleep, give birth and lead horses to water. The ox has been trying to lie down for some four centuries. Today he has a substitute.'
  if(w.beat===shocks.length)return 'The ox is asleep. '+wardText(w)+'. Whom did you take down with you? '+w.down+' floors. The governor is holding out the keys of the city.'
  return wardText(w)+'. '+w.down+' floors below · turn '+(w.beat+1)+'/6. Next · '+storm(w)+'.\n\n'+shocks[w.beat][1]+' After a shock, any district above 4 floors cracks. Two consecutive cracks topple the city. Stay up six shocks. You can start over.'
}
function under(c) {
  c.f.city={pop:[3,3,4],pin:-1,crack:[false,false,false],down:0,beat:0}
  c.log('You put your hands on a windowsill. He lowers himself a fraction. There is a weight behind your eyes and a taste of earth in your mouth. Now the people on the sill are looking up at you.')
}
export function ox(c,add) {
  const f=c.f,w=f.city,group='Under Riding'
  if(!w) {
    add('under','Take the weight of Riding',{group,hint:'Manage three districts for six shocks. Falling loses this attempt. Taking floors down yourself costs health.'},()=>under(c))
    return
  }
  const tall=()=>w.pop.some(n=>n>safe)
  if(w.beat===6) {
    add('charter','Leave the city on the ox',{group,disabled:tall()?'Finish with every district at 4 or below':'',hint:'Raise houses in exchange for a lifelong lease. Collect a fee at Saint Orra’s Keep.'},()=>{
      finish(c,'ox','roof','Secured the right to a roof','The keys are for the locks on the foundations. You decree a weekly closing of the city, when the houses will go to their knees and the ox will roll on his back. The first time he does it you can hear the spoons falling out of the houses for miles. Most people laugh. A week later every drawer has a catch.')
    })
    add('ground','Carry the city to the ground',{group,disabled:w.down<4?'Take at least 4 floors down by hand':'',hint:'Start a new city in the ox’s footprints. Learn a restorative foot bath at the Keep.'},()=>{
      finish(c,'ox','earth','Set Riding on its feet','You give the keys to the first person on the ground, an old woman with a baby in a bread bag. “We’re setting up down here,” she calls. “Come when you like.” The governor comes third.\n\nHe goes back for a good square of turf from over the ribs where his wife is buried. The ox sleeps right through the night.')
    })
    add('divide','Keep two cities in touch',{group,disabled:w.down<4||tall()?'Take 4 floors down and finish with none above 4':'',hint:'Gain both services. Requires both conditions.'},()=>{
      finish(c,'ox','stairs','Built the stairs between two cities','You stretch out an arm. A mason measures it from the wrist to the neck. Then the ox’s neck. Then the distance from one to the other. “Forty thousand steps,” he says. “There’s an office on both sides of the river for things like this.” He buttons his coat. “I’ll go.”\n\nBefore he leaves he shows a crowd of boys how to lay the first step.')
    })
    add('redo','Try the six shocks again',{group,hours:0,hint:'Discard this result.'},()=>under(c))
    return
  }
  function pulse(text) {
    const change=shocks[w.beat++][0]
    c.log(text)
    for(let i=0;i<3;i++) {
      if(change[i]>0 && w.pin===i)w.pin=-1
      else w.pop[i]=Math.max(0,w.pop[i]+change[i])
      const crack=w.pop[i]>safe
      if(crack && w.crack[i]) {
        c.log('The '+wards[i]+' buckles. Four great hoofs jerk back under you. You feel the ox waiting very patiently for you to get up.')
        f.city=null;return
      }
      w.crack[i]=crack
    }
    c.log(wardText(w)+'. '+(w.beat===6?'The bellow shakes the glass out of every window. The city stands.':'The city settles a little lower.'))
    if(w.beat===6 && !tall() && w.down>=4)c.mark('steady','Held the city level')
  }
  wards.forEach((ward,i)=>{
    add('brace'+i,'Brace the '+ward,{group,hint:'Ignore its next positive shock. Replaces your other brace.'},()=>{
      w.pin=i
      pulse('You lean your shoulder under the '+ward+'. The people make room for your head.')
    })
    const dmg=c.state.bag.listsSash || c.done('lists:champion') || c.rank('blade')>=4 ? 1:2
    if(w.pop[i])add('lower'+i,'Lower the '+ward+' by two',{group,hint:'Lose '+dmg+' health. Gain a point of devotion. A champion, sash holder or Blade 4 loses only one.',disabled:c.hp<=dmg?'Too weak. Heal or rest.':''},()=>{
      const n=Math.min(w.pop[i],2)
      w.pop[i]-=n;w.down+=n
      c.hurt(dmg);bless(c,1)
      pulse('You hook a thumb through the upper storey. An old chap stays in the bathtub and enjoys the view on the way down.')
    })
    for(const j of [0,1,2])if(j!==i&&w.pop[i]) {
      add('shift'+i+j,'Shift two · '+ward+' → '+wards[j],{group:'Move houses',hint:'Shift up to two floors across. No pain.'},()=>{
        const n=Math.min(2,w.pop[i])
        w.pop[i]-=n;w.pop[j]+=n
        pulse('The little feet go pattering along your collarbone.')
      })
    }
  })
  add('shake','Step out from under the city',{group,hours:0,hint:'Drop the attempt.'},()=>{
    f.city=null;c.log('For a while you work at bending and unbending your hands.')
  })
}
export function urban(c,add) {
  if(c.at!=='ruin'||!c.f.order||c.f.tithe===c.day)return
  if(c.done('shrine:roof')||c.done('shrine:stairs'))add('rent','Collect rent from Riding',{group:'Temple gifts',hint:'6 coin. One temple gift per day.'},()=>{
    c.f.tithe=c.day;c.give('coin',6)
    c.log('The governor puts his spectacles on to count the six pennies out along your thumb.')
  })
  if(c.done('shrine:earth')||c.done('shrine:stairs'))add('foot','Soak your feet in the hoofprint',{group:'Temple gifts',hint:'Restore all health and take two herbs. One temple gift per day.'},()=>{
    c.f.tithe=c.day;c.heal(c.maxHp);c.give('herb',2)
    c.log('The water is hotter than you expected. You find two little bunches of bog mint growing in the nail holes.')
  })
}
