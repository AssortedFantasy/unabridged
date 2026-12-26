// Start at frost. After wyrm:path there is a free crossing frost ↔ still.
// Major deeds wyrm:hatch, wyrm:ancient, wyrm:line, wyrm:accord, wyrm:squeeze,
// wyrm:crossing, wyrm:outflow (projects real weather for up to 16 hours),
// wyrm:bench, wyrm:speaker, wyrm:hunter, wyrm:slayer or wyrm:parley, wyrm:both.
// Life and politics advance only at "Sleep through a winter". Genes, economics
// and diplomacy are private. Portable rewards are listed under items below.
import {ages,rank,name,mouths,winds,horns,init,tale,progress,ready,go,stores,allied,blood,lungs} from './wyrm/marrow.mjs'
import {lowScene,villages,report,gather} from './wyrm/valleys.mjs'
import {gold,goldScene} from './wyrm/gold.mjs'
import {sky,battleScene} from './wyrm/sky.mjs'
import {bench,benchScene} from './wyrm/houses.mjs'
import {broodWinter,family,familyScene} from './wyrm/coils.mjs'
import {vault,rootScene} from './wyrm/vault.mjs'
import {tests} from './wyrm/replays.mjs'
import {wear,crossing,crossingScene} from './wyrm/pass.mjs'
const years=[1,16,127,856,200]
const growing=[
  '',
  'The thorns on your elbows have fallen off. Your toes have grown in the right order. At the edge of the ledge you test your wings and by evening you have quite forgotten that walking was ever a sensible thing to do.',
  'The second row of eyes opens. Each looks straight up. Now you can see the fine threads that come down from the stars and lie tangled in the high winds. Some way away a dragon gives a short excited cry.',
  'You are so still that small trees root in your hide. When you stand up the tip of your great white horn passes through the stone of the roof. Something deep down in the mountain moves in its sleep.',
  'The glaciers have been and gone. In the valley they lay down their burdens to call out the names you have been known by since the world was young.\n\nYou look up through the hole in the egg. On the eyelash of the person kneeling there, a snowflake has almost melted.'
]
const places={
  wyrmSpur:['The road across your back','You can feel each footfall on the road from the ice to the inside of the egg. People have begun sleeping there. It is a little warmer than the frozen mountains on either side.'],
  wyrmShell:['Inside the egg','A dark place, warm and wet. Over your head a patch of blue light the size of a pinhole. On the other side of it someone is kneeling in the snow. Breathe slowly. You have rather more lungs than you remember.'],
  wyrmDen:['The lip of the great den','The valley below is full of little nicks of light. Miles of it. The river loops between your forefeet on its way down to the sea. Far above you hangs an empty eggshell.'],
  wyrmSky:['The hunting ledge','The stone is cut into steps a hundred feet high. You rub your claws against an old scar and wait for the itch of the hunt.'],
  wyrmLow:['The three valleys','Smoke on the plain. The dark stain of a wandering wood. A range of distant peaks that are really the tops of enormous waves of ice.'],
  wyrmGold:['Under the mountain','Here your voices take a long time coming home. You can leave a word at the back of the den and wake up in a hundred years to find it just going by.'],
  wyrmBench:['The Bench of Hoarders','A seat cut in the turn of a mountain range. Some have been sitting here so long the impression of them goes right through the stone.'],
  wyrmStar:['The dancing coils','Two columns of wind braid together. The noise is a low strumming against the hind legs, like a cat stretching in its sleep.'],
  wyrmRoot:['The bone door','A steep path right down through the earth. From time to time a fine tremor runs from the sole of your foot to the gold in your teeth.']
}
const items={
  wyrmHide:['Orchard jack','A dragon-hide jacket with an embroidered sprig at the cuff.'],
  wyrmTrace:['Judge’s traces','A twisted velvet line thick enough to tow a barge.'],
  wyrmCup:['Choir cup','A silver cup shared by a company of the bereaved.'],
  wyrmSilk:['Dragon swaddling','Strong enough to hold a newborn. Helps keep the shrines safe on the southern trail.'],
  wyrmPin:['Tooth of the Deathkeeper','You could pin the last page of a book to the first with this.'],
  wyrmGem:['Beetle jewel','Five faces watching each other across a little circle of amber.'],
  wyrmRoad:['Three-handed map','A king, a stag and a sailor made this together. The only map to show the true breadth of the old Ising.'],
  wyrmCoin:['Dragon floor tile','A crown so flat you can see right through a king. Exchange at the Pale Reach.'],
  wyrmRing:['Seal from a dead letter','Two men in a garden. One has a hand on the other’s shoulder.'],
  wyrmBoot:['King’s boots','So much walking left in them. At the Pale Reach you may lend them to a surveyor.'],
  wyrmNeedle:['Maud’s compass','It points towards the dragon. Hold it to the ice of the Pale Reach.'],
  wyrmStar:['Star tooth','A pinprick of cold light. A sign of the new path to Stillwater if you open it in the mountain.'],
  wyrmPearl:['Pearl of succession','A long history in a very little space. At the Pale Reach use it to change the body of a dragon.']
}
const turns=[
  ['Choose a breath',mouths,[
    ['Drink the yolk','Fire · 6 at gap 0–2 within one level.','A little yellow sun burns on the end of your tongue. You swallow, and your stomach glows through your belly.'],
    ['Lick the salt','Rime · 4 at gap 0–2 and push down two.','The first white crystals grow under the tongue. They taste of the bottom of the sea.'],
    ['Bite the lightning','Thunder · 5 at gap 1–3, any height.','A crack in the darkness. You open your mouth to catch it and let out an enormous rolling belch.']
  ]],
  ['Choose wings',winds,[
    ['Beat at the light','Climb an extra level. Dodge blows.','Six times before the sound of the first stroke reaches you.'],
    ['Fold yourself in half','Two extra air in battle.','There is enough of you left over to make a little tent. You lie quite comfortably in it for a year or two.'],
    ['Hook your thumbs together','Dive for 2 extra damage.','A catch slips into place at each wrist. You know in your bones how to fold up small enough to fall like a stone.']
  ]],
  ['Break out',horns,[
    ['Saw through the top','Rake for 1 extra damage.','A perfect circle of blue drops into your lap. The air is on fire with the smell of grass.'],
    ['Scoop a hole','Two extra blood in battle.','The stone peels away from your face. The sky pours in fast and cold.'],
    ['Prise it apart','Mantle blocks 6 instead of 4.','On the outside of the shell is a human eye as big as the moon. It winks at you.']
  ]]
]
function hatch(c,add){
  const f=c.f,i=f.stage,[group,labels,ways]=turns[i]
  ways.forEach(([label,hint,text],j)=>{
    add('choose'+i+j,label+' · '+labels[j],{group,hint},()=>{
      f[['breath','wing','horn'][i]]=j
      f.stage++;c.log(text)
      if(i===2){
        c.move('wyrmDen');c.xp('wild',2)
        c.log('You land on a stone almost exactly the shape and size of your own head. You decide to keep it. You decide to keep the whole mountain. Your name is '+name(f)+'.')
        c.mark('hatch','Woke inside a dragon’s egg')
      }
    })
  })
}
function winter(c){
  const f=c.f,grow=ready(f)
  f.year+=years[f.age]

  gather(c);broodWinter(c)
  if(f.root.king==='speaker')f.gold[0]++

  if(f.root.girl==='host')c.heal(c.maxHp)
  f.season++
  if(grow){
    f.age++;c.log(growing[f.age]);c.xp('wild',2)
    if(f.age===4){c.mark('ancient','Wore the white horn of a thousand winters');c.give('wyrmPearl')}
  }
  c.log('You wake in the year '+f.year+' of the den. '+rank(f)+'. '+progress(f))
}
function den(c,add){
  const f=c.f
  if(!f.tales.mouse){
    add('mouse','Follow a mouse into the kitchen',{group:'First hunt'},()=>{
      c.log('It has been stealing from a tiny household at the back of the cave. Four people with the faces of mice are stirring a pot with an ivory stick. They feed you a bowl of very hot porridge.\n\n“Mind you blow on it,” says the smallest. The other three throw themselves over the pot.\n\nWhen you go they give you the stick to lick clean.')
      f.gold[1]++;tale(c,'mouse','The first thing you ever owned')
    })
  }
  add('year','Sleep through a winter',{group:'Den',hint:(ready(f)?'Grow to '+ages[f.age+1]+'. ':'Stay this age. ')+'Pass '+years[f.age]+(years[f.age]===1?' year':' years')+' here. Collect tribute and resolve the forecast.'},()=>winter(c))
  add('forecast',f.news?'Fold the winter forecast':'Read the winter forecast',{hours:0,group:'Den'},()=>{
    f.news=!f.news;c.log(f.news?report(f):'You tuck your nose under one wing.')
  })
  if(!f.tales.pool)add('pool','Look at yourself in the river',{group:'Den'},()=>{
    c.log('You see a dragon. In the pupil of its eye there is a small human shape. It is kneeling in the snow and seems to have its hand on the very top of your head. Your left foot goes up. On the far side of the glass the right hand waves.')
    c.xp('lore');tale(c,'pool','Found the eye on the other side')
  })
  go(c,add,'gold','wyrmGold','Sort the hoard','Build, barter or count your carvings.')
  go(c,add,'sky','wyrmSky','Hunt from the ledge','Tactical flights. Hunt to grow your hoard.')
  go(c,add,'low','wyrmLow','Visit the valleys','Win friends or demand tribute.',f.age<1?'Become a yearling.':'')
  go(c,add,'bench','wyrmBench','Sit with the great clans','Hear their claims, win crests and make laws.',f.age<1?'Become a yearling.':'')
  if(f.age>=1)go(c,add,'spur','wyrmSpur','Guide people over the pass','Walk between the two worlds. Learn to change the weather in the human one.')
  if(f.age>=1)go(c,add,'star','wyrmStar','Fly the dancing coils','Court a dragon or tend your family.',f.age<2?'Grow to adulthood.':!allied(f).length?'Befriend a house at the Bench.':'')
  if(f.age>=2)go(c,add,'root','wyrmRoot','Explore the bone door','Enter the deep vault.',f.age<3?'Grow a white horn.':'')
}
function frost(c,add){
  const f=c.f
  if(c.at==='frost'){
    add('enter',f.stage===3?'Return to the dragon’s body':'Touch the egg in the ice',{group:'The long sleep',hint:'Live a second life as a dragon. You can wake and return.'},()=>{
      c.move(f.stage===3?'wyrmDen':'wyrmShell')
      c.log(f.stage===3?'Your forehead touches something hard. Far down in the earth a dragon lifts its head.':'The egg is the size of a clenched fist. There is a hole in the top. You put an eye to it. An eye looks out. You draw back and hit your head against the inside of the shell.')
    })
    if(c.has('wyrmCoin'))add('tile','Sell the floor tile',{group:'The long sleep',cost:{wyrmCoin:1},hint:'18 coin.'},()=>{
      c.give('coin',18);c.log('The beam of light catches the little gold disc. There is a queue by the time the first man has made his offer.')
    })
    if(c.has('wyrmPearl')&&f.stage===3)add('pearl','Remake the dragon’s body',{group:'The long sleep',cost:{wyrmPearl:1},hint:'Choose three new traits. Keep age, hoard and family.'},()=>{
      f.stage=0;c.move('wyrmShell')
      c.log('Your life rolls back through the little hole. You are an egg again. Through the shell you can hear someone on the far side remembering you.')
    })
    if(f.root.girl==='visitor'&&!f.maud)add('maud','Walk Maud to the light tower',{group:'The long sleep',hint:c.has('wyrmBoot')?'Lend her the king’s boots.':'Find out what the compass shows.'},()=>{
      f.maud=true;c.xp('heart',2)
      if(c.has('wyrmBoot')){c.take('wyrmBoot');c.give('gem',2);c.log('She laces up the king’s boots. Two rough diamonds tumble out of the toes.')}
      c.log('You stop a moment on the last landing. Maud balances the compass on your open hand. Slowly the needle turns. You can almost feel the cold steel point through your palm. “It’s you,” says Maud. “All this way.”')
    })
  }
  if(['still','frost'].includes(c.at)&&f.shrines.return){
    const dest=c.at==='still'?'frost':'still'
    add('pass','Follow the ghosts to '+c.place(dest).name,{group:'Travel',hint:'A crossing opened beneath the dragon’s breastbone.'},()=>{
      c.move(dest);c.log('On this walk you are always walking downhill. Every so often someone takes your hand to help you over a difficult patch.')
    })
  }
}
const pages={wyrmGold:[gold,goldScene],wyrmSky:[sky,battleScene],wyrmLow:[villages,lowScene],wyrmBench:[bench,benchScene],wyrmStar:[family,familyScene],wyrmRoot:[vault,rootScene]}
export default {
  id:'wyrm',title:'A Thousand Winters',
  guide:{at:'frost',text:'Look into a little egg in the ice and live a dragon’s life in the space behind its eye.'},
  places:Object.fromEntries(Object.entries(places).map(([k,[name,desc]])=>[k,{name,desc,links:[]} ])),
  items:Object.fromEntries(Object.entries(items).map(([k,[name,desc]])=>{
    const [tags,value,slot,traits]=wear[k]
    return [k,{name,desc,tags,value,...(slot?{slot,traits}:{})}]
  })),
  init,
  scene(c){
    const f=c.f
    if(c.at==='wyrmSpur')return crossingScene(c)
    if(c.at==='wyrmDen')return [
      name(f)+' · '+rank(f)+' · year '+f.year+' · line '+f.generation+'. '+progress(f),
      mouths[f.breath]+' / '+winds[f.wing]+' / '+horns[f.horn]+' · '+blood(f)+' blood · '+lungs(f)+' air. '+stores(f),
      f.age===0?'First experiences leave carvings. Try the mouse, then sleep to grow. The valley changes only when you sleep through a winter here.':'',
      f.news?report(f):''
    ].filter(Boolean).join('\n\n')
    if(pages[c.at])return pages[c.at][1](f)
  },
  actions(c,add){
    const f=c.f,at=c.at
    if(at==='frost'||at==='still')return frost(c,add)
    if(!places[at])return
    if(at==='wyrmShell')hatch(c,add)
    if(at==='wyrmDen')den(c,add)
    if(at==='wyrmSpur'){
      crossing(c,add)
      if(!f.trip)go(c,add,'home','wyrmDen','Return to the den')
    }
    if(pages[at]){
      pages[at][0](c,add)
      if(!f.duel&&!f.dance)go(c,add,'home','wyrmDen','Return to the den')
    }
    if(at==='wyrmShell'||at==='wyrmDen')add('wake','Wake on the Pale Reach',{group:'Travel',hours:0,hint:'Keep everything. Enter again whenever you like.'},()=>{
      c.move('frost');c.log('You blink. Somebody has brought your boots right up to your nose. No, those are your feet.')
    })
  },
  defeat(c,at){if(places[at]){c.f.duel=null;c.f.dance=null}},
  journal(c){
    const f=c.f
    if(!c.done('wyrm:hatch'))return
    if(f.witness&&!f.delivered&&f.root.king)return 'Carry the letter from Dun Spear back through the bone door in the dragon’s den on the Pale Reach.'+(f.age<3?' Grow to Whitehorn first.':'')
    if(!places[c.at]&&f.root.egg===2)return
    return (places[c.at]?'':'Touch the egg at the Pale Reach. ')+progress(f)+(f.stage===3&&f.age>=3&&f.root.egg!==2?' Behind the bone door something is breathing.':'')
  },
  tests
}
