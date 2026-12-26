import {place,mod} from './flight.mjs'
import {start,v} from './routes.mjs'

// The cut fruit is a three-storey cylinder, unrolled west to east. Each
// step resolves the landing before the pull. Hanging on costs one sap.
// Time outside the stalk does not move the herd while secured at rest.
const rows=['Rind','Flesh','Core']
const who=['Button','Mrs Blue','The twins']
const fruit=[
  ['.N.T.N.','..T.F..','.F..T..'],
  ['.TF...N.','..N.TT..','.N.T..F.'],
  ['..T..F.T.','.F..T.N..','.T.N..T..']
]
const glyph={'.':'clear','T':'teeth','N':'nectar','F':'feet'}
const winds=['out to Rind','still','in to Core','still']
const phase=f=>mod(f.beat+(f.reverse?2:0),4)
const pull=f=>[-1,0,1,0][phase(f)]
const field=f=>fruit[f.race]
const tile=(f,x,y)=>field(f)[y][x]
const path=(f,x,y)=>f.bites.includes(x+','+y)?'.':tile(f,x,y)
const limit=f=>field(f)[0].length-1
function advance(f,dy,jump,hold){
  const x=f.x+jump,y=f.y+dy
  if(y<0||y>2||x>limit(f))return
  const end=hold?y:Math.max(0,Math.min(2,y+pull(f)))
  const here=path(f,x,y),there=path(f,x,end)
  const tax=(hold?1:0)+(jump===2?2:0)
  const harm=Number(here==='T')+Number(end!==y&&there==='T')
  const loot=[[here,x,y]]
  if(end!==y)loot.push([there,x,end])
  return {x,y,end,here,there,tax,harm,loot}
}
function startRun(f,i){
  f.race=i;f.x=0;f.y=1;f.beat=i;f.sap=f.pollen?4:2;f.hide=2;f.bites=[];f.feet=0;f.reverse=false;f.helper=-1
  f.blinked=false
}
// Each course has two lost feet. A matched pair brings that herd back
// as a specialist on other courses. One intervention per attempt.
const skills=['fetch a foot anywhere in your column','lend a hide','hold the herd still for one beat']
function helpers(c,add){
  const f=c.f,group='Other herds'
  if(f.helper>=0)return
  for(const i of f.pairs){
    if(i===f.race)continue
    const help=(label,hint,fn,disabled='')=>add('help'+i,label,{group,hint:hint+' One helper per drive.',disabled},()=>{
      f.helper=i;fn()
    })
    if(i===0){
      const y=rows.findIndex((_,y)=>path(f,f.x,y)==='F')
      help('Whistle for Button','Fetch a loose foot in this column.',()=>{
        f.bites.push(f.x+','+y);f.feet++
        c.log('Button doubles back along the wall of the fruit. He comes bounding out of the '+rows[y].toLowerCase()+' with a foot in his mouth. It is trying to run faster than he can.')
      },y<0?'No loose foot in this column':'')
    }
    if(i===1)help('Take shelter under Mrs Blue','Gain one hide.',()=>{
      f.hide++
      c.log('The hill gets up and walks along beside you. A shutter comes down over the nearest window. For one bite at least there will be a good inch of oak between the teeth and your charges.')
    })
    if(i===2)help('Let the twins argue','Advance the pull by one beat without moving or touching the ground.',()=>{
      f.beat++
      c.log('The twins each take a side of the fruit. While the world tries to look at both of them at once the herd hangs quite still in the air.')
    })
  }
}
function line(f){
  const board=field(f).map((row,y)=>rows[y]+' · '+Array.from(row,(_,x)=>x===f.x&&y===f.y?'★':path(f,x,y)).join(' ')).join('\n')
  return who[f.race]+' · Hide '+f.hide+' · Sap '+f.sap+'/5 · Feet '+f.feet+'. Pull '+winds[phase(f)]+' then '+winds[mod(phase(f)+1,4)]+'.\n\n'+board+'\n\nTravel right to the last column. ★ herd · T teeth (−1 hide) · N nectar (+2 sap) · F lost foot. Land first, then slide one row with the pull. Both spaces count. Get a foot across with at least 1 hide.'
}
function step(c,o) {
  const f=c.f
  f.sap-=o.tax; f.beat++;f.x=o.x;f.y=o.end; f.hide-=o.harm
  const bits=['The herd lands on the '+rows[o.y].toLowerCase()+(o.y===o.end?'.':' and tumbles on to the '+rows[o.end].toLowerCase()+'.')]
  for(const [cell,x,y] of o.loot) {
    if(cell==='N') {
      f.sap=Math.min(5,f.sap+2)
      bits.push('Long tongues uncurl in the sugar pool.')
    }
    if(cell==='F'){
      f.feet++
      bits.push('A loose foot dances up. They tuck it under the nearest belly.')
    }
    if(cell==='T')bits.push('A flash of enamel. You hear a little squeal.')
    if(cell==='F'||cell==='N')f.bites.push(x+','+y)
  }
  if(f.hide<=0){
    bits.push('The herd balls up in fright. A long pink tongue carries you back to the safety of the stalk. The old woman kisses the cuts better.')
    c.move('voidStalk'); f.race=-1
  } else if(f.x===limit(f)) {
    if(!f.feet)bits.push('They crowd against the gate. With no spare feet, no one can risk the climb. You go round again on the little train made of fingernails.')
    else {
      const i=f.race
      if(!f.herds.includes(i)){
        f.herds.push(i);c.xp('wild',3);c.give('voidSpore')
        bits.push([
          'Button’s legs are still so new you can read the sizes on the soles. He tries on his first spare foot, finds it fits and runs straight up the stem. At the top he waits for you.',
          'Mrs Blue is the size of a hill. She walks with a number of small houses on her back, weathercocks spinning like mad. One of them dips its flag to you.',
          'The twins are two separate opinions on how to walk. As you watch them carry their shared body up the stalk, arm in arm and glaring at one another, a little door opens in the heart of the fruit.'
        ][i])
        if(f.herds.length===3)c.mark('drive','Returned all three herds to the stalk of Quince')
      } else if(f.feet===2){
        bits.push('A second track beside the first. Between them a walking seed pushes up through the soil.');c.give('voidSpore')
      } else {bits.push('They know the way now. You pick two sweet fruits as they pass.');c.give('herb',2)}
      if(f.feet===2&&!f.pairs.includes(i)){
        f.pairs.push(i)
        bits.push('A matched pair. On other drives '+who[i]+' can '+skills[i]+'.')
        if(f.pairs.length===3)c.mark('pairs','Brought home six feet in pairs')
      }
      f.saved+=f.feet
    }
    c.move('voidStalk'); f.race=-1
  }
  c.log(bits.join(' '))
}
const course=['right right down up right right','down up up up right down right','right up right right right right level right']
const drive=i=>v('drive'+i+' '+course[i])
const sixFeet=[start('Quince'),v('go:voidHair pollen go:voidPith go:voidStalk drive0 down right right up bound drive1 right right help0 up right right down up drive2 right right right up right right bound')]
export default {
  init:()=>({race:-1,herds:[],pairs:[],saved:0,helper:-1}),
  places:{
    voidPith:place('Quince • The navel','From the door of your cottage a single spiral path leads to a dimple deep enough to hold a sea. The grass is full of little pink eyes. Their pupils point down into the ground, even when you tread on them.','voidStalk','voidHair'),
    voidHair:place('The whisker forest','Each tree has a single black trunk and a silver root the shape of a teardrop. The wind runs its hand over the trees and each one bends in its turn. Up on a twig sits a little old woman with a pot of paste.'),
    voidStalk:place('The broken stalk','A rope as thick as an oak runs out to a speck of green light. Whole families of feet are returning to it from the interior of the fruit. Some go on four toes. Some on a wheel of thumbs. A great many go wrong at the teeth.'),
    voidRun:place('Inside the fruit','The herd waits for your whistle. The gravity of this place follows the attention of Quince. When her gaze moves, so will the ground.'),
    voidBud:place('The room of shoes','Three hundred thousand tiny shoes hang from the ceiling. All left feet. Under each shoe is a globe in a pottery stand. On one, a pin the colour of butter marks the exact location of Brackenford.')
  },
  items:{voidSole:{name:'Seven-leaf sole',desc:'Fitted to a boot, it can walk the roads of a sleeping world. Try the Hartwood.'}},
  scene(c){
    const f=c.f
    if(c.at==='voidRun')return line(f)
    if(c.at==='voidBud'&&f.quince)return {
      wake:'The shoes are looking at you. “I’ve stopped sending feet away. The ones that come in now walk me round the garden. Have you seen my new trick? I can blink you back a step. Inside out.”',
      root:'A white root has come through the ceiling of the little room. The shoe above Brackenford swings gently in the draught. At the far end of the root you can hear someone in a kitchen practising scales.',
      tend:'Each little shoe has a ladder now. The hill folk go up at night to take the stones out. On the sole of yours someone has written “Needs a new heel by Thursday.”'
    }[f.quince]
    if(c.at==='voidStalk')return 'Herds returned '+f.herds.length+'/3 · Feet saved '+f.saved+'. '+(!f.herds.includes(2)?'Recover the twins to open the dreamer’s room.':!f.bud?'The door to the room of shoes is open.':'')+'\nPairs · '+(f.pairs.map(i=>who[i]).join(', ')||'none')+'. Bring both feet across together to enlist a helper on other drives.'
    if(c.at==='voidPith'&&f.quince)return {
      wake:'The eyes of the grass are open to the sky. Every ten minutes or so the world blinks and a sharp little shower passes over.',
      root:'Quince is putting down roots. One already reaches the Arch. Tot is training beans on it.',
      tend:'The little houses have come down from the hills. There are ladders up to them and cheerful smells of soup.'
    }[f.quince]
  },
  actions(c,add){
    const f=c.f
    if(c.at==='voidHair'){
      if(!f.gum)add('paste','Ask what she mends',{},()=>{
        f.gum=true
        c.log((f.quince==='wake'?'“The eyelids,” she says, soaking two little blades of grass apart. “My name’s Dob. I had her asleep so long, the hinges have gone stiff. I’m teaching her to wink.”':'“The eyelids,” she says, patiently sticking two little blades of grass together. “My name’s Dob. I keep this one asleep. She dreams she’s walking. All the spare feet that come off in the night we send up the stalk to the next world. It’s a trade.”')+'\n\nShe points out the little train at the foot of the stalk. “If you get into trouble on the drive, wave. Remember the teeth can’t catch you in the air.'+(f.herds.includes(2)?'':' And get the twins across first if you want to talk to Her.')+'”')
      })
      add('pollen','Collect a jar of sleepy pollen',{hours:2,hint:'Start every drive with 4 sap. Heal 4.'},()=>{
        c.heal(4);f.pollen=true
        c.log('You shake a great sparkling heap from one of the silver roots. For an instant the day doubles. You see yourself on the other side of the tree doing the same thing with the other hand.')
      })
      if(f.herds.length&&!f.sole)add('cobble','Ask Dob to fit a seven-leaf sole',{cost:{voidSpore:1}},()=>{
        c.give('voidSole'); f.sole=true
        c.log('She glues six leaves to your foot and eats the seventh. When you put your weight on it you can feel the leaves of an entire forest crackle under your heel.')
      })
    }
    if(c.at==='voidStalk'){
      for(const [i,name] of who.entries())add('drive'+i,'Drive '+name+(f.herds.includes(i)?' again':''),{hint:'Cross '+(fruit[i][0].length-1)+' columns. '+(f.herds.includes(i)?'One foot earns two herbs. A pair earns a walking seed.':'One foot earns a walking seed. Bring both to '+skills[i]+' on future drives.')},()=>{
        startRun(f,i)
        if(c.rank('wild')>=3)f.sap=Math.min(5,f.sap+1)
        if(c.trait('spirit')>=2)f.hide++
        c.move('voidRun')
        c.log('You gather '+name+' at the mouth of the tunnel. Dob stands ready with the whistle cord of the rescue train.')
      })
      if(f.herds.includes(2))add('shoes','Open the little door',{},()=>{c.move('voidBud'); c.log('For a moment you stand in your own footprint. Then you are through.')})
      if(f.quince==='tend')add('soup','Join the shepherds for supper',{hours:3},()=>{
        c.heal(10); c.give('bread',2)
        c.log('The hill folk make soup from the stalk. You can go back for as many helpings as you like if you remember to tell the pot a story in between. They wrap you a buttered loaf for each pocket.')
      })
      if(f.quince==='root')add('rootpath','Follow the root back to the Arch',{hours:4,hint:'Tow the cottage to the Arch for free.'},()=>{
        f.orbit='Arch';c.move('voidPort')
        c.log('Hand over hand, cottage in tow. On the far side Tot is shelling peas into a pan.')
      })
      if(f.quince==='wake')add('wink','Pick a loose eyelash',{hours:5},()=>{
        c.give('voidSpore')
        c.log('It sprouts immediately. A tiny fist closes round your little finger.')
      })
    }
    if(c.at==='voidRun'){
      const actions=[
        ['up','Climb',-1,1,false],['right','Walk',0,1,false],['down','Descend',1,1,false],
        ['high','Climb and grip',-1,1,true],['level','Walk and grip',0,1,true],['low','Descend and grip',1,1,true],
        ['bound','Leap two columns',0,2,false]
      ]
      for(const [id,label,dy,jump,hold] of actions){
        const o=advance(f,dy,jump,hold)
        if(!o || (hold&&!pull(f)))continue
        const landing=rows[o.y]+' '+glyph[o.here]+(o.end===o.y?'':' → '+rows[o.end]+' '+glyph[o.there])
        add(id,label+(o.tax?' · '+o.tax+' sap':''),{group:'Herd',hint:landing+(o.harm>=f.hide?' · ends drive':''),disabled:f.sap<o.tax?'Not enough sap':''},()=>step(c,o))
      }
      helpers(c,add)
      if(f.quince==='wake'&&f.x>0&&!f.blinked){
        // Flip across the flesh and rewind one column. The world still takes
        // a beat. Depleted cells stay empty when the herd crosses them again.
        const o=advance(f,2-2*f.y,-1,true)
        o.tax=0
        add('blink','Ask Quince to blink',{group:'Dream',hint:'Back one column to '+rows[o.y]+' · '+glyph[o.here]+'. Swaps Rind and Core. No pull. Once per drive.'+(o.harm>=f.hide?' Ends drive.':'')},()=>{
          f.blinked=true
          c.log('The world closes one eye. You catch a glimpse of the orchard from the other side of the skin.')
          step(c,o)
        })
      }
      add('invert',f.quince==='wake'?'Ask Quince to look away':'Turn the sleeper’s head',{group:'Dream',hint:'Reverse the pull for 1 sap.',disabled:f.sap<1?'Not enough sap':'',hours:0},()=>{
        f.sap--;f.reverse=!f.reverse;c.log('A tickle on the cheek. The whole planet turns over.')
      })
      add('train','Call the train and abandon this drive',{group:'Dream'},()=>{
        c.move('voidStalk'); f.race=-1
        c.log('The engine comes out of the dark making a cheerful little clipping noise.')
      })
    }
    if(c.at==='voidBud'){
      add('leaveBud','Go back to the stalk',{},()=>{c.move('voidStalk');c.log('Outside, the steady patter of little feet.')})
      if(!f.bud)add('sleep','Try on the shoe over Brackenford',{},()=>{
        f.bud=true
        c.log('It fits exactly. The heel comes down in a little patch of soft mud on the Green. You can see the roofs of the village from above and the sky from below.\n\n“I gave you a left foot,” says a deep, sleepy voice. “I am very sorry about the right. It’s still in the nursery. I keep thinking if I could only get up and go over there.”\n\nYou ask how to wake a world. “Stroke it from west to east. Watch out for the legs.”')
      })
      if(f.bud&&!f.quince){
        for(const [id,label,hint,msg] of [
          ['wake','Wake Quince','End the export of feet. Harvest walking seeds and blink backwards on drives.','You pull apart the two blades of grass. A ripple passes through the fruit as a million little eyes turn outwards for the very first time. “Oh,” says the voice. “Oh, look how many of us there are.”'],
          ['root','Plant the stalk at the Arch','Make a quick road home. Quince will stay asleep.','The stalk catches on the stone. As you watch, a sleeping tendril winds its way round the arch and puts out a little white flower. At the kitchen window Tot lifts her hand in greeting.'],
          ['tend','Bring the shepherds into the dream','Return all three herds. Keep the roads alive and share the shepherds’ table.','Button snuggles into the curve of the dreamer’s instep. The twins take charge of the night shift. Mrs Blue goes down on one knee and a file of shepherds marches in, pails in hand, to wash the feet of the world.']
        ])add(id,label,{hint,disabled:id==='tend'&&f.herds.length<3?'Return every herd':''},()=>{
          f.quince=id; c.log(msg);c.mark('quince','Chose a future for the walking orchards');c.xp('wild',2)
        })
      }
    }
    if(c.at==='woods'&&c.has('voidSole'))add('stride','Take a step in the seven-leaf sole',{hint:'Cross the sleeping wood to the Blue Stair.'},()=>{
      c.move('sky')
      c.log('In the middle of the step you can see clear over the hills and all the way down the river to the sea. You set your foot on the lowest rung of the Blue Stair.')
    })
  },
  tests:[
    {name:'Quince looks back for Button',steps:[start('Quince'),v('go:voidStalk'),drive(2),v('shoes sleep wake leaveBud drive0 bound blink right right up right right')],check:c=>c.f.blinked&&c.f.pairs.includes(0)&&c.f.feet===2&&c.at==='voidStalk'},
    {name:'Button brings the fourth foot',steps:sixFeet,check:c=>c.done('void:pairs')&&c.f.saved===6&&c.count('voidSpore')===3},
    {name:'Three herds take turns',steps:[sixFeet,v('drive0 help2 train drive2 help1 right right right up right right bound')],check:c=>c.f.helper===1&&c.f.saved===8&&c.count('voidSpore')===4},
    {name:'outfit a botanical expedition',steps:[v('go:green go:market buy:cloth buy:cloth buy:oil go:green go:woods go:fell go:sky go:voidArch cook cross board plotCinder fly land go:voidGlacier shade go:voidRim go:voidDig jet0 jet1 go:voidRim board burn land'),v('board plotQuince fly land go:voidStalk drive0 high train drive0 low train drive0 bound train'),drive(2),v('go:voidPith board sail')],check:c=>c.f.sail&&c.f.shade},
    {name:'shepherds’ supper',steps:[start('Quince'),v('go:voidHair paste pollen go:voidPith go:voidStalk drive0 invert train'),drive(0),drive(1),drive(2),v('shoes sleep tend leaveBud soup go:voidPith go:voidHair cobble go:voidPith board lift go:fell go:woods stride')],check:c=>c.f.herds.length===3&&c.at==='sky'},
    {name:'shake a sleeper',steps:[start('Quince'),v('go:voidStalk'),drive(2),v('shoes sleep wake leaveBud wink')],check:c=>c.has('voidSpore',2)},
    {name:'a kitchen garden in orbit',steps:[start('Quince'),v('go:voidStalk'),drive(2),v('shoes sleep root leaveBud rootpath')],check:c=>c.at==='voidPort'&&c.f.orbit==='Arch'}
  ]
}
