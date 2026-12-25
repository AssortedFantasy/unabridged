// Struggles take place on five veins of a leaf, numbered 1 to 5.
// A combatant may pass through another. Retreat or leave at any time.
import {beastName,buy,need,missing,unlock,collect,trace} from './common.mjs'
const foes={
  mason:{
    at:'colonyGrit',name:'Old Funnel',hp:8,price:{cap:2},trait:'drill',
    intro:'The sand above his jaws avalanches. A voice comes out of the hole. “Help a blind man find his teeth.” Behind you, a row of porters quietly puts down its loads and runs.',
    point:'Hand him a white cap for each eye',
    words:['“There were tenants up there. A baker, a school. When they dug for sugar, my roof came in.”','“I have been listening for a school bell. All I hear is the thump of their boots.”'],
    turn:['under','draw','snap','centre'],
    end:'A pair of white parasols unfold over the blind sockets. He sees you. After a while he picks you out of the sand and very carefully dusts you off. The red ants can dig elsewhere.',
    death:'The sand runs out of the funnel in a long, unbroken stream. At the bottom you find the slate of a child attending school, still open at sums.',
    gift:'Digs a short road to the cicada city.',
    loot:{grit:7,pearl:1}
  },
  loom:{
    at:'colonySilk',name:'Madam One',hp:9,price:{dew:3,leaf:2},trait:'comb',
    intro:'An enormous spider draws back the curtain on her operations. In each of the little cradles a single silkworm is having a fever. One bed is empty. “A very ugly thing to do,” she says. “To take our doctor.”',
    point:'Mix a fever wash',
    words:['“Your nurses borrowed him when they made the first winged workers. That is a long time to be borrowing a man.”','“I would have gone for him myself but we are rather tied up here.” A hundred silk lines run from her arms to a hundred cradles.'],
    turn:['outer','net','under','draw','left'],
    end:'She teaches you to wash a larva, starting at the feet. You do a whole ward. In the end you find the doctor in the last bed, tucked in up to his chin, being very sick himself.',
    death:'Four of her hands go on rocking the cradles. The worms fall asleep. You sit very still until the doctor is well enough to take over.',
    gift:'The spider ferries silk home in a single watch.',
    loot:{silk:7,cap:3}
  },
  spear:{
    at:'colonyLeaf',name:'Captain Bent',hp:11,price:{silk:3,grit:1},trait:'lantern',
    intro:'The twig opens an eye. Then a second twig opens a second eye. By the time you have counted six limbs the mantis has unfolded to a height altogether out of keeping with the size of the leaf.',
    point:'Sew the old company flag',
    words:['“The post was to be relieved at sunrise. That was three hundred days ago.” A small pennant is sewn to one elbow.','“If I have the colours, I can go looking for them.” He shows you the rag. It is the mint mark of the coin overhead.'],
    turn:['left','snap','right','under','centre'],
    end:'He salutes the flag, folds himself into the shape of a vastly careful old man and goes to visit the queen. They served together once, before there was a roof.',
    death:'All the elbows fold away neatly. The old fellow goes back to being a twig. The breeze takes the flag out of your hands.',
    gift:'A veteran stands guard for +1 permanent defence.',
    loot:{leaf:6,grit:3,pearl:1}
  },
  dusk:{
    at:'colonyDew',name:'The Dimming',hp:10,price:{pearl:1,dew:2},trait:'lantern',
    intro:'A shadow slips across the rose. It is a moth with the pattern of an open mouth on each wing. “Who do you want to hear?” the mouths ask together.',
    point:'Hang a little moon for her',
    words:['She speaks with the voice of your first teacher. “I carry the last things said on this acre. I am getting full.”','Now it is a very young voice. “Wait for me,” it says. The moth is crying. Light hurts her eyes but it is the only thing that helps her forget.'],
    turn:['net','right','outer','under','left'],
    end:'The pearl gives just enough light. She sleeps hanging from a thorn with one of the mouths open. Out of it comes the ordinary soft snore of a much bigger animal.',
    death:'You catch her by the shoulders. A crowd of voices comes pouring out. Most say a name. The very last one just says, “Oh.”',
    gift:'Leave a lamp for the buck. Skip one stage of the climb.',
    loot:{dew:9,silk:2,pearl:1}
  },
  crown:{
    at:'colonyHall',name:'Tax of the Sun',hp:16,price:{pearl:2,cap:2},trait:'iron',
    intro:'A wasp alights on the glass roof of the hall. Through it you can see the shivering point of her sting, dark against the sun. She has come for her share of the new generation.',
    point:'Adopt the last brood of wasps',
    words:['“I laid my children in the wood of this house. When the year stopped turning the doors never opened.”','“Give me the warmth of your city. I can promise my daughters will leave you in peace. I can make no such promise for myself.”'],
    turn:['centre','snap','left','outer','right','net'],
    end:'For a while the wax walls of Sixpence are full of small and industrious noises. Then the great day comes. Every window blooms with wings. The wasp is there, turning over and over in the air like a coin.',
    death:'The roof breaks. Her gold comes off on your fingers. The red ants close up the holes in their walls. The wood inside keeps ticking for a long time.',
    gift:'A golden convoy brings an extra pearl every four watches.',
    loot:{grit:10,pearl:5}
  }
}
const near=(h,r=1)=>Math.abs(h.x-h.y)<=r
const intent=h=>foes[h.id].turn[h.t%foes[h.id].turn.length]
const where=h=>{
  switch(intent(h)){
    case 'left':return [1,2,3]
    case 'right':return [3,4,5]
    case 'outer':return [1,2,4,5]
    case 'centre':return [2,3,4]
    case 'under':return [h.x]
    case 'snap':return [h.y-1,h.y,h.y+1].filter(x=>x>0&&x<=5)
    case 'draw':return [1,5]
    case 'net':return h.x%2?[1,3,5]:[2,4]
  }
}
const harm=h=>intent(h)==='snap'?5:h.id==='crown'?4:intent(h)==='under'?2:3
const plan=h=>intent(h)==='draw'?'Pull to 3':intent(h)==='net'?'Silk snare':'Strike'
export function challengeScene(f) {
  const h=f.hunt
  if(!h)return
  const board=[1,2,3,4,5].map(i=>i+(h.x===i?' you':'')+(h.y===i?' foe':'')).join(' / ')
  return foes[h.id].name+' · '+h.hp+' life · you '+h.life+' life · '+h.air+'/4 breath · '+h.words+'/2 answers'+(h.acid?' · acid '+h.acid:'')+
    '\n\n'+board+'\n\n'+plan(h)+' on '+where(h).join(', ')+' for '+harm(h)+' life, then closes one space. Win by force or hear two answers and offer a gift.'
}
function settle(c,id,kind){
  const f=c.f, foe=foes[id]
  f.beasts[id]=kind; f.hunt=null; c.xp(kind==='friend'?'heart':'blade',3)
  c.log(kind==='friend'?foe.end:foe.death)
  if(kind==='friend'){
    if(id==='loom')f.ferry=true
    if(id==='spear')f.dog=true
    if(id==='crown')f.tribute='pearl'
  }else{
    collect(f,foe.loot)
    c.log('Salvage · '+Object.entries(foe.loot).map(([k,n])=>n+' '+k).join(', ')+'.')
  }
  if(id==='spear')trace(c,'spear','There is a smudge of brass on the old flag.')
  unlock(c,foe.trait)
  if(id==='crown'){
    c.give('colonySting')
    c.mark(kind==='friend'?'flight':'sting',kind==='friend'?'Fostered a generation of wasps':'Ended the sun tax')
  }
  if(['mason','loom','spear','dusk'].every(k=>f.beasts[k]))c.mark('clear','Made the four trails safe')
}
function fight(c,add){
  const f=c.f, h=f.hunt, d=foes[h.id], hit=where(h), damage=harm(h), type=intent(h)
  const group='On the leaf'
  function act(id,label,hint,disabled,fn){
    add(id,label,{group,hint,disabled},()=>{
      let guard=0
      const message=fn(n=>guard=n)
      h.braced=id==='brace'
      if(h.acid){h.hp--; h.acid--}
      c.log(message)
      if(h.hp<=0)return settle(c,h.id,'dead')
      if(hit.includes(h.x)){
        const loss=Math.max(0,damage-guard)
        h.life-=loss
        c.log(loss?'The blow lands. Lose '+loss+' life.':'The blow skids off your guard.')
        if(type==='net'&&loss)h.air=0
      }
      if(h.life<=0){
        f.hunt=null
        c.hurt(2)
        c.log('The stretcher party catches you at the edge. You lose 2 health. Try again when ready.')
        return
      }
      if(type==='draw')h.x=3
      h.y+=Math.sign(h.x-h.y)
      h.t++
    })
  }
  for(const [id,step] of [['left',-1],['right',1],['skip',2],['backstep',-2]]){
    const x=h.x+step
    if(x<1||x>5)continue
    const long=Math.abs(step)===2
    act(id,(long?'Leap':'Step')+' to '+x,(long?'Spend one breath.':'Gain a breath.')+(hit.includes(x)?' Exposed.':' Clear.'),need(long&&!h.air,'No breath.'),()=>{
      h.x=x; h.air=Math.min(4,h.air+(long?-1:1))
      return 'You land on vein '+x+'.'
    })
  }
  act('jaw','Cut with the mandibles','Three damage within one space. Spend one breath.',need(!near(h),'Get within one.')||need(!h.air,'Catch your breath.'),()=>{
    h.hp-=3; h.air--; return 'You feel the sharp give of a seam.'
  })
  act('brace','Catch the blow','Block four, recover two breath. Counter for two if struck within one space.',need(h.braced,'Reset your stance with another move.'),set=>{
    set(4);h.air=Math.min(4,h.air+2)
    const counter=hit.includes(h.x)&&near(h)
    if(counter)h.hp-=2
    return counter?'You roll under the descending limb and ram it upwards.':'You lower your head and dig in.'
  })
  act('acid','Spray formic acid','One damage now and on the next two turns. Range two. Spend two breath.',
    need(h.air<2,'Need two breath.')||need(!near(h,2),'Get within two.'),()=>{
      h.air-=2;h.acid=3;return 'A white vapour rises between you.'
    })
  if(h.words<2)act('hear','Ask why they raid','Listen within one space. Block two and recover one breath.',need(!near(h),'Get within one.'),set=>{
    set(2);h.air=Math.min(4,h.air+1);return d.words[h.words++]
  })
  else buy(c,add)('mercy',d.point,d.price,{group:'Terms',hint:d.gift},()=>settle(c,h.id,'friend'))
  add('away','Retreat under the leaf',{group:'Terms',hours:0,hint:'A rematch starts fresh.'},()=>{
    f.hunt=null; c.log('You let go with all six feet at once. A line of hands takes your weight.')
  })
}
export function encounters(c,add){
  const f=c.f
  if(f.hunt)return fight(c,add)
  for(const [id,d] of Object.entries(foes))if(c.at===d.at&&!f.beasts[id]&&(id!=='crown'||f.treaty)){
    add('face'+id,'Face '+d.name,{group:'The '+beastName[id],
      hint:'Fight or negotiate. Defeat costs 2 health. A pact needs '+Object.entries(d.price).map(([k,n])=>n+' '+k).join(', ')+'. '+d.gift},()=>{
      f.hunt={id,x:2,y:4,hp:d.hp,life:10+Number(!!f.armour)*4+Math.min(3,c.rank('blade')),air:3,t:0,words:0,acid:0}
      c.log(d.intro)
    })
  }
}
