// Pair is destination then source. Table serves as menu, caller and action
// definitions. One bodily quality in each row. Retuning never consumes goods.
import {across,cancel,hot,lead,places,tastes} from './body.mjs'
import {begin} from './other.mjs'
export const parts=[
  ['sound','ear','Speech +2, spirit +1',{speech:2,spirit:1},
   'The clapper goes through us from back to front. The jawbone opens. Out comes a little note clear enough to split a plum. The fruit sellers put away their stock.'],
  ['feathers','coat','Speed +2, stealth +1',{speed:2,stealth:1},
   'The roof lifts off the pigeon house. White as milk the birds pour through our skirts and rise in the chimney of the fire. One soft feather grows on every shin.'],
  null,
  ['sleep','ear','Focus +2, stealth +1',{focus:2,stealth:1},
   'One after another we put a cheek to the bolster and come up hearing roots move in the soil. Someone asleep here is dreaming a field the exact shape of a horse.'],
  null,
  ['bread','belly','Remember four roads instead of three, haul +1',{haul:1},
   'We break the loaf over each other’s heads. A hundred small brown hills under the cloth. The last flake sticks to the skull where there used to be a tongue.'],
  ['water','coat','Fire +2, rain +2',{fire:2,rain:2},
   'At the lip of the well we let down our hair. At the heart of the fire it comes up so heavy with water it nearly takes us with it. Now we can walk through flame.'],
  null,
  ['milk','belly','Heal 6 HP after each new road story, warmth +2',{warmth:2},
   'The calf makes room. Against our lips the living pink teat of the day. All down the length of the village people loosen the laces at their ribs.']
]
export const made=f=>f.ear!==''&&f.coat!==''&&f.belly!==''
export function dress(f){
  return ['ear','belly','coat'].map(k=>k+' · '+(f[k]!==''?parts[f[k]][0]:({ear:'Bell or Bed',belly:'Oven or Byre',coat:'Well or Loft'})[k])).join(' / ')
}
export function powers(f){
  if(!f.out||!made(f))return
  const a={}
  for(const k of [f.ear,f.belly,f.coat])for(const [key,n] of Object.entries(parts[k][3]))a[key]=(a[key]||0)+n
  return a
}
function tune(c,k){
  const f=c.f, [gift,slot,, ,prose]=parts[k]
  f[slot]=''+k
  c.log(prose)
  if(made(f)&&!f.awake){
    f.awake=true
    c.xp('heart',2)
    c.mark('awake','Gave a mouth to the black mare')
    c.log('Now the dancing. The fire takes us by the hips. We leap as one from one end of town to the other. Our feet come down in a perfect shower over the roofs. A thousand bruised shins in the morning and worth every one.\n\nTHAT WAS GOOD, I say.\n\nThe jaw is tied shut. You look back down the skirt. Everyone is looking back down the skirt.\n\nI GET THIS LONG EVERY YEAR, I say. THE LENGTH OF A BONFIRE. I LIKE IT VERY MUCH.\n\nI SHOULD LIKE AN AFTERNOON.')
    c.log('You are holding her face in both hands. On the inside of the left cheek someone has written in a small careful hand, TAKE ME OUT. Lift the skirt and meet her by the stile.')
  } else if(made(f))c.log('“'+gift.toUpperCase()+'!” she says delightedly, trying it on. The next time you go out together she will wear it.')
}
const rites={}
for(let i=0;i<parts.length;i++)if(parts[i]){
  const [gift,k,bonus]=parts[i]
  rites['4'+i]=['Give the mare '+gift,'Make the '+k+'. On the road · '+bonus+'.',c=>tune(c,i),c=>c.f[k]==i&&c.f[k]!==''?'Already worn. Switch by offering the other gift.':'']
}
function parents(c,who){
  const f=c.f
  f[who]=true
  c.log(who==='vat'?
    'Dun takes a little milk for his stomach. Flour deep in the pleats of his eyelids. “Every day I wait for a woman I love to go to sleep so I can sit up by myself. Then I fall asleep in the chair and it’s morning again.” He looks round. “Did Marr ask you first?”':
    'Marr is washing a crumbling brown thing in the milk. A heel of their wedding loaf, thirty years old. “We can have the marriage unbaked at the fire. I’ve wanted that longer than I’ve wanted anything. And he’s kind. Everybody says how kind.” She sets the dish down. “I know. I live with him.”')
  if(f.vat&&f.dish)c.log('Between the two of them a table as long as the street. It will be your job to split it or give it away. Take flour to the Oven. Fire in the middle of the mare makes a common table. A cold crossing gives each a business of their own.')
  else c.log('Take milk to the '+(who==='vat'?'Oven for Marr.':'Mill for Dun.'))
}
function divide(c){
  const f=c.f
  f.table=hot(f.path)?'common':'split'
  c.mark(f.table,f.table==='split'?'Broke a wedding table in half':'Set the long table at Sedge')
  c.xp('heart',3)
  c.log('From the Mill to the Oven we take the last of the wedding flour. One holds the loaf to the snout and the other winds the tail. The bread opens its grain. Out fly a wood pigeon, a tear in a sleeve, three thimbles, the dreadful winter the wheel broke, a root of thyme, a yellow spoon with little teeth marks.\n\n“There goes our boy,” says Dun. Marr puts out her hand. Dun takes it. “There he goes.”')
  if(f.table==='common'){
    c.give('bonfireSpoon')
    c.log('The fire eats the wax seal off the boards. The table belongs to whoever’s hungry. In a few days the two sit down among all the other people and eat without once looking up to see how much the other has left. You can serve the long table for food and herbs at the stile.')
  } else {
    c.give('bonfireSteel')
    c.log('We put two hooves to the boards. The crack is loud as summer lightning. By morning there are two little shops across the lane from one another. In the window of each a card recommending the other. Take a delivery shift at the stile for coin and bread.')
  }
}
function unlock(c,key,msg,item,n=1,skill='craft'){
  c.f[key]=true
  c.log(msg)
  if(item)c.give(item,n)
  c.xp(skill,1)
}
function found(c){
  const f=c.f
  unlock(c,'cast','Our tail bites on a gate hinge. The hinge travels hot and red through the dark to the waiting clay mould at the Bell. Two strokes of a hammer and we have a voice of our own. A small one, suitable for waking horses.','bonfireBit')
  c.log('Wear the bit or a packed Stoke bell to send sound to your teeth from any tail.')
}
function echo(c){
  const f=c.f
  unlock(c,'echo','We drop a peal into the well. Long after the water has gone still the rope gives a little jump.\n\nWAS IT GOOD?\n\nCopper rings on the bucket. Big enough for ten fingers, by someone’s reckoning. Put iron to the Well to raise it.','salt',2,'lore')
}
function cage(c){
  const f=c.f
  unlock(c,'cage','The iron gate swings into the dark under the Well. The rings close round the bottom bar. You pull up a cradle of plaited rushes, burnt through at one end. There are marks in the weave where an adult has lain curled up, knees to chin.\n\n“Someone once slept the winter down there,” says the woman at the winch, and will say no more. Take sleep to the Well to follow.','bonfireCradle',1,'lore')
}
function one(key){return c=>c.f[key]?'Done this festival.':''}
function waiting(key,hint){return c=>!c.f[key]?hint:''}
export const stalls={
  ...rites,
  '34':['Look under the bed','Bring fire to the Bed. Somebody there is wearing your face.',begin,c=>c.f.other?'You have made your arrangements.':''],
  '07':['Cast a bridle bell','Needs the Pyre inside the horse. Keep a bell to ring anywhere in the village.',found,one('cast'),hot],
  '06':['Baptise the steeple','Bring down rain trapped in the bronze. Take a raincloth.',
    c=>unlock(c,'rain','From the four high windows we pour the rain that never fell the year of the drought. The old ones come out with soap and strip to the waist in the road.','bonfireCape'),one('rain')],
  '13':['Put the loft to sleep','Lull the birds. Gain a pigeon for the road.',
    c=>unlock(c,'bird','Heads disappear down into the soft grey bodies one after another. The last little hen elects to sleep inside your shirt. Hereafter, just call. She can take the long end of the skirt to a fifth road.','bonfireBird',1,'wild'),one('bird')],
  '12':['Dust the wings','Send a message. First put the loft to sleep.',
    (c,message)=>{
      c.f.message=message||'I am here.'
      c.log('The birds pour themselves out of the gable. Over the black hills a sentence in white flour turns and turns until somebody gets it right.\n\n“'+c.f.message+'”\n\nYou can send a different message any time. Look up at the stile.')
    },waiting('bird','Take sleep to the Loft.'),null,{label:'A few words for whoever can read them',initial:'I am here.',limit:56}],
  '28':['Share Dun’s milk','Hear the miller’s half of a marriage.',c=>parents(c,'vat'),one('vat')],
  '25':['Run the mill backwards','Spend a loaf for two bundles of straw and a bar of iron.',
    c=>{c.give('wood',2);c.give('iron');c.log('The stone rolls uphill. A boy at the hopper catches the stalks in his apron. The ploughshare comes out edge first.')},null,null,null,{bread:1}],
  '30':['Wake Kit for the races','Meet a retired rider. Open the courses.',
    c=>unlock(c,'rider','At the first peal Kit puts both feet on the floor. The dog tries to get under her knees. “Good. I was afraid they’d ring the short one.” The short one is for a death.\n\nShe has been in this bed for seven years. You put her up behind the skull, one leg across each of two pairs of shoulders. She touches the cold bone. “All right, I remember you.”\n\nStart a race from the Bed whenever you like.',null,1,'heart'),one('rider')],
  '35':['Lay out breakfast','Recover fully and take two loaves.',
    c=>{c.heal(c.maxHp);c.give('bread',2);c.log(c.f.rider?'Kit is eating in bed again. “It’s where I like to eat.” She puts a heel in your hand and steals it back before you can take a bite.':'A woman at the head of the bed nods to a seat near her feet. You eat together in companionable silence. You can call her to the races with sound.') }],
  '58':['Share Marr’s milk','Hear the baker’s half of a marriage.',c=>parents(c,'dish'),one('dish')],
  '52':['Unbake the wedding','Permanent. Via the Pyre for a public table, cold for two shops.',divide,
    c=>c.f.table?'Marriage unbaked.':!c.f.vat||!c.f.dish?'Take milk to the Mill and Oven.':''],
  '54':['Bake a red loaf','Roast the last of the summer apples. Gain provisions.',
    c=>{c.give('bread');c.give('bonfireApple');c.log('We sit very still on the hot bricks. Under our skirts the red skins split. Someone begins to laugh and the whole great weight of us goes over sideways.') }],
  '60':['Sound the well','Drop a peal to the bottom.',echo,one('echo')],
  '67':['Lower the gate','Haul on the iron after sounding the well.',cage,c=>one('cage')(c)||waiting('echo','Take sound to the Well.')(c)],
  '63':['Sleep at the bottom','Follow the cradle into a sleeper’s memory.',
    c=>{c.move('bonfireDeep');c.log('One hand on the rope, one hand hooked into the collar of sleep. You go down without getting wet.')},
    c=>waiting('cage','Sound the Well and lower the gate.')(c)],
  '76':['Wash the gate','Scour the latch. Gain a bar of iron and rock salt.',
    c=>{c.give('iron');c.give('salt');c.log('The scum of old tides comes peeling off the bars. The Gate once stood on a beach in another parish. Some of the limpets still have a good grip.') }],
  '74':['Light the road','Give the mare a day out once she’s whole. Same as the stile.',
    c=>{c.move('bonfireYard');c.log('We run headlong for the stile. The smoke gets there before us.')},
    c=>made(c.f)?'':'Give her an ear, a belly and a coat at the Pyre.'],
  '83':['Dream a calf','Let the sleeping cows design next spring.',
    c=>unlock(c,'calf','The warm head emerging between the hooves has little green horns. The tongue goes right round your wrist. When the cow wakes up she’ll have to wait another month. You get to keep the milk.','bonfireCheese',2,'wild'),one('calf')],
  '81':['Teach the cows to fly','Give the herd wings. Open a way past a blocked lane.',
    c=>unlock(c,'fly','For one instant the cows are perfectly level with the chimneys. A dairymaid with a bucket on each arm looks up, measures the distance and swears like a trooper.\n\nIn a race Kit can now jump one lane.','bonfireHorn',1,'wild'),one('fly')]
}
export function directions(c){
  const f=c.f
  if(f.menu==='book')return 'Choose where you want the teeth to be. The caller knows all the old dances. She can call the figures for you one at a time.'
  if(f.menu.startsWith('to'))return 'Teeth at the '+places[f.menu[2]]+'. Choose the gift you want the tail to send.'
  const pair=f.pair
  if(pair)return (f.steps.length?'Follow “Called” · '+f.steps.length+' figures left. Improvise to cancel.':'Ready.')+' '+stalls[pair][0]+' · '+tastes[pair[1]]+' to '+places[pair[0]]+'.'
  const here=places[f.path[0]]
  const gifts=Object.keys(stalls).filter(k=>k[0]===f.path[0]).map(k=>places[k[1]]).join(', ')
  return 'Tails for '+here+' · '+gifts+'. Step to move both ends, stretch to hold the tail still. Two to five dancers. Ask the caller for steps.'
}
export function preview(q){
  const r=stalls[across(q)]
  return r?' · '+r[0]+(r[4]&&!r[4](q)?' (needs hot belly)':''):''
}
export function caller(c,add){
  const f=c.f
  const opts={hours:0,group:'The caller'}
  if(!f.menu){
    add('book','Ask the caller for a dance',{...opts,hint:'All recipes, with optional step-by-step calls.'},()=>{
      f.menu='book'
      c.log('She hooks a finger round either side of her mouth. “Where shall I put you?”')
    })
    return
  }
  if(f.menu==='book'){
    for(const [i,where] of places.entries()){
      const list=Object.keys(stalls).filter(k=>k[0]==i).map(k=>tastes[k[1]])
      add('to'+i,'Teeth at the '+where,{...opts,group:i===4?'Make the mare':'About the village',hint:list.join(' · ')},()=>{
        f.menu='to'+i;c.log('“At the '+where+' then. What shall it taste of?”')
      })
    }
  }else{
    const target=f.menu[2]
    for(const [pair,[label,hint,,lock,test]] of Object.entries(stalls)){
      if(pair[0]!==target)continue
      const call=(id,extra,filter)=>add(id,places[pair[1]]+' · '+label+extra,{...opts,hint,disabled:lock?.(c)||''},()=>{
        const steps=lead(f.path,pair,filter)
        cancel(f)
        if(!steps){c.log('“I can’t see a way round. Try somewhere else.”');return}
        f.pair=pair; f.steps=steps
        c.log(steps.length?'“Everybody ready?” Follow the called figures to put '+places[pair[1]]+' at the tail and '+places[pair[0]]+' at the teeth.':'“HOLD IT RIGHT THERE.” You are in position.')
      })
      if(pair==='52'){
        call('ask52',' · two shops',q=>!hot(q))
        call('ask52hot',' · public table',hot)
      }else call('ask'+pair,'',test||undefined)
    }
    add('again','Choose another street',opts,()=>{f.menu='book';c.log('“Which street?”')})
  }
  add('close','Back under the cloth',opts,()=>{f.menu='';c.log('You find the loop of sacking that goes over your shoulder.')})
}
export function offer(c,add){
  const f=c.f,p=f.path
  function present(pair,proxy){
    if(!stalls[pair])return
    const [label,hint,act,lock,test,input,cost]=stalls[pair]
    const via=pair==='52'?hot(p)?' · public table':' · two shops':''
    add(proxy||'taste',label+via+(proxy==='chime'?' · ring your bell':proxy?' · wear your face':''),{
      group:'Through the cloth',hours:pair==='76'||pair==='35'?2:1,hint,input,cost,
      disabled:lock?.(c)||(test&&!test(p)?'Put the Pyre between the ends.':'')
    },answer=>{
      cancel(f)
      if(proxy)c.log(proxy==='chime'?'A handful of bronze takes the place of the tower.':'You put on the face that sleeps.')
      act(c,answer)
    })
  }
  present(across(p),false)
  if(p.at(-1)!=='0'&&(c.wears('bonfireBit')||c.state.gear?.charm==='fireBell'))present(p[0]+'0','chime')
  if(p.at(-1)!=='3'&&c.wears('bonfireFace'))present(p[0]+'3','doze')
}
export function kitchen(c,add){
  if(c.f.table==='common')add('dinner','Serve at the long table',{hours:2,hint:'Eat your fill and take two herbs and a loaf.'},()=>{
    c.heal(c.maxHp);c.give('bread');c.give('herb',2)
    c.log('“Sit down,” says Marr. “You’ve done enough.” At the far end of the table, Dun is trying to get a little girl to believe in elephants.')
  })
  if(c.f.table==='split')add('errand','Run the two shops’ deliveries',{hours:2,hint:'Five coin and a loaf.'},()=>{
    c.give('coin',5);c.give('bread')
    c.log('The last two deliveries are always to each other. A covered dish with a note folded up small on the top. They count as full trips and you get paid twice.')
  })
}

