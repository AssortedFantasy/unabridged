// One transition for both forecasts and play. Altitude belongs to each
// animal. Gap is horizontal, so climbing can put you out of reach at gap 0.
import {clamp,blood,lungs,tale,price,give,has} from './marrow.mjs'
import {weather} from '../weather/climate.mjs'
const foes={
  crow:{
    name:'The lamb thief',age:0,life:5,y:1,x:2,loot:[1,1,0],
    plans:'stoop rush bite rise',trait:'Hollow bones. Double damage from a fall.',
    intro:'A raven big enough to pick up a ram. Three bronze rings squeeze its black toes. Up here shepherds have always put wedding rings on their stock to keep the birds from marrying them.',
    end:'You disentangle the raven. It sits on a stump while the lambs hurry down off its back. You stand on the last one’s tail to kiss it goodbye, and the raven gets away.',
  },
  ox:{
    name:'Nine Oxen',age:1,life:9,y:2,x:2,loot:[0,3,0],
    plans:'rise stoop bite mill pant',trait:'Heavy. Takes 2 extra when driven into the earth.',
    intro:'Nine pairs of horns come over the ridge. The hot breath of the herd knots together and the oxen rise like a flight of starlings. Snow pours from their backs.',
    end:'They fall apart into ordinary oxen. For the rest of this year eight will be enough to plough the entire width of the valley. The ninth has acquired a taste for the air.',
  },
  lance:{
    name:'The king’s longest arm',age:1,life:10,y:1,x:3,loot:[3,0,0],
    plans:'bolt flee aim bolt rush bite',trait:'Aiming adds 3 to the next bolt. Bolts track any height.',
    intro:'A crew of sixteen men in the basket of an enormous bladder. Each man wears a painted wooden mask of a dragon with his own expression under it.',
    end:'The lance hangs on its ropes, pointing into the earth. You lower the crew onto a green. The men begin to put their faces back on before they’ve quite let go of you.',
  },
  bell:{
    name:'Sister Sound',age:1,life:10,y:2,x:2,loot:[0,1,3],
    plans:'call rise call stoop pant',trait:'Sound ignores vertical distance. Shelter behind a wing or get 3 away.',
    intro:'A deep pure note that the bones in your head remember from the egg. The hanging bell of the old monastery has shed the last of its chain.',
    end:'You catch the tongue between two teeth. Sister Sound has been tolling the same death for six hundred years. You put her down in the grass where she can feel a pulse under her skirt.',
  },
  mill:{
    name:'Whalebone Warden',age:2,life:14,y:3,x:1,loot:[1,4,1],
    plans:'mill rush bite rise stoop mill pant',trait:'Bony paddles reduce all blows by 1 except breath and collisions.',
    intro:'The Fleet built him when there were still whales. Those who trusted his wheel could get through the broken ice without a scratch. A calf is crying for its mother below him and he keeps trying to cut a channel through the air.',
    end:'You break the pin holding the wheel. The old machine drifts apart into a thousand pieces, each one swimming off in its own direction. Below you a whale rolls on its side to listen.',
  },
  amber:{
    name:'Louse of the Court',age:2,life:14,y:1,x:3,loot:[4,0,2],
    plans:'aim bolt flee call aim bolt pant',trait:'Drinks heat. Fire breath restores it to full health.',
    intro:'A golden tick the size of a chapel dangles from a thread of light. Behind its many windows are the ghostly figures of the kings it has fed on, standing at their ease.',
    end:'The thread breaks. Through a window an old king makes the sign of the first hunt, two fingers crooked just so. He has seen his old dog running up the hill.',
  },
  pair:{
    name:'Forking Shadow',age:2,life:16,y:2,x:1,loot:[2,2,2],
    plans:'mirror rush bite mirror stoop rise mirror pant',trait:'Mirrors reflect breath, including thunder. Watch its eyelids.',
    intro:'Your shadow peels itself off the gorge and comes at you with its eyes closed. Three times already it has attacked dragons who thought they were coming here to play.',
    end:'The shadow crawls down the cliff on its belly. You let it follow you home. Sometimes it wears your old shapes, the spoon-footed little thing you were at first, the acid green of your first spring.',
  },
  soot:{
    name:'An Orchard on Fire',age:3,life:19,y:3,x:2,loot:[2,1,5],
    plans:'burn flee burn stoop mill rush bite',trait:'Sheds burning branches. Lose 1 blood after each unguarded turn below it.',
    intro:'The orchard is on the wing again. Hundreds of roots make a net that catches the wind. Some of its winter pears are still green inside the fire.',
    end:'The roots let go. You drag a long furrow through the peat. Behind you the old trees stand up one by one, steaming, and the first blackbird goes to inspect the damage.',
  },
  crown:{
    name:'The Deathkeeper',age:3,life:23,y:4,x:3,loot:[5,5,5],
    plans:'aim bolt burn stoop mirror call pant',second:'rise burn mill rush bite call mirror stoop',trait:'At half blood she changes her flight. Her breath burns a whole level on either side of her. Ground her to break a spell.',
    intro:'The mountain takes a breath. White as the hollow of a bone, the Deathkeeper unfolds her wings over the entire blue afternoon. A hundred thousand shadows make a second pair behind them. “My sisters think I am a fool,” she says. “Wait till one of them loses a child.”',
    end:'She alights delicately on three feet. With the other she tucks a tiny shape back into the cave under her breastbone. “All of them,” she says. “Every one I could catch. There is somebody here for you.”',
  }
}
const intent={
  rush:['Close',-2,0,1,'Closes two. Strikes at contact within one level.'],
  rise:['Ascend',1,2,0,'Gains two levels and opens one gap.'],
  stoop:['Pounce',-1,-2,4,'Drops two. Hits within one gap and one level.'],
  bite:['Bite',0,0,5,'At contact on the same level.'],
  mill:['Sweep',0,0,3,'Within one gap and one level. Drives you down two levels.'],
  bolt:['Shoot',0,0,3,'Bolt strikes at gap 1–3, any level.'],
  burn:['Scorch',0,0,4,'Hits within one level, any gap.'],
  mirror:['Mirror',0,0,0,'Returns your breath.'],
  call:['Toll',0,0,3,'Strikes at gap 0–2, any level.'],
  aim:['Aim',0,0,0,'Loads the great crossbow.'],
  flee:['Flee',2,1,0,'Pulls two away and climbs one.'],
  pant:['Pant',0,-1,0,'Loses one level.'],
}
// Signed movement, signed height, air cost.
const moves={
  bank:['Steal their wind',-1,1,-2,'Force 3+ · close, climb, recover air and drive the other flier down one level. Once a fight.'],
  flurry:['Hunt by ear',-2,0,1,'Low visibility · match their level, close two and hit 5 at contact. Once a fight.'],
  charge:['Take a thunderbolt',0,0,2,'Storm · take 2, deal 8 at any distance, before their attack. Once a fight.'],
  lure:['Show a false wing',0,0,1,'Let their attack pass, then take the same height and strike 2. Once a fight.'],
  rush:['Spring',-2,0,1,'Hit 2 at contact within one level.'],
  climb:['Climb',0,2,1,'Catch the upper current. Gain an extra level on swift wings.'],
  dive:['Dive',-1,-2,-1,'Strike 4 at contact within one level after a full dive. Regain air.'],
  hook:['Rake',0,0,1,'Hit 4 at contact within one level. Drive them down two.'],
  cover:['Mantle',0,0,-2,'Block 4 and recover air. Protects against falling branches.'],
  break:['Peel away',2,-1,-2,'Open two. Lose one level and recover air.'],
  breathe:['Breathe',0,0,3,'Strike after moving.'],
  lift:['Ride a gust',0,1,-2,'Climb and recover air, once each fight.'],
  signal:['Call the household',0,0,0,'A second striker deals 4 anywhere. Once a fight.'],
  dodge:['Fly knife-edge',0,0,2,'Dodge the entire attack, even falling debris.']
}
const breaths=['Fire · 6 within one level, gap 0–2.','Rime · 4 at any level, gap 0–2. Push down two.','Thunder · 5 at gap 1–3, any level.']
const plans=(d)=>d.sequence.split(' ')
const next=d=>plans(d)[d.step%plans(d).length]
const bounds=x=>clamp(x,4)
const launch=f=>({
  id:f.pick,hp:blood(f),air:lungs(f),y:2,
  their:foes[f.pick].life,ty:foes[f.pick].y,x:foes[f.pick].x,
  sequence:foes[f.pick].plans,step:0,turn:0,
})
function simulate(f,move){
  const d=f.duel,q={...d},them=next(d),enemy=foes[d.id],m=moves[move],e=intent[them]
  q.air=clamp(d.air-m[3],lungs(f))
  q.x=clamp(d.x+m[1]+e[1],3)
  q.y=bounds(d.y+m[2]+Number(move==='climb'&&f.wing===0))
  q.ty=bounds(d.ty+e[2])
  if(move==='flurry'||move==='lure')q.y=q.ty
  const dz=Math.abs(q.y-q.ty),near=q.x<=1&&dz<=1,touch=q.x===0&&dz<=1
  let blow=0,push=0,back=0
  const text=[]
  if(move==='rush'&&touch)blow=2
  if(move==='dive'&&touch&&d.y>=2)blow=4+(f.wing===2?2:0)
  if(move==='hook'&&touch){blow=4+Number(f.horn===0);push=2}
  if(move==='breathe'){
    if(f.breath===0&&dz<=1&&q.x<3)blow=6
    if(f.breath===1&&q.x<3){blow=4;push=2}
    if(f.breath===2&&q.x>0)blow=5
    if(blow&&f.build.lamp)blow+=2
    if(them==='mirror'){back=blow;blow=push=0;text.push('The eyelids flash silver.')}
    if(d.id==='amber'&&f.breath===0&&blow){q.their=enemy.life;blow=0;text.push('The tick swells.')}
  }
  if(move==='signal'){q.signal=true;blow=4}
  if(move==='lift')q.lift=true
  if(move==='bank'){q.bank=true;push=1}
  if(move==='flurry'){q.flurry=true;if(touch)blow=5}
  if(move==='charge'){q.charge=true;blow=8;back=2}
  if(move==='lure'){q.lure=true;blow=2}
  if(blow&&move!=='breathe'&&move!=='signal'){
    if(d.id==='mill')blow--
    if(f.build.spurs)blow++
    if(f.crest==='pit'&&q.ty===0)blow+=2
  }
  const land=push>q.ty
  if(land){
    blow+=['ox','crow'].includes(d.id)?4:2
    text.push('Your enemy ploughs a trench through the ground.')
  }
  q.ty=bounds(q.ty-push)
  q.their=Math.max(0,q.their-blow)
  const hurt=({rush:touch,stoop:near,bite:touch&&!dz,mill:near,bolt:q.x>0,burn:dz<=1,call:q.x<3})[them]
  if(hurt){
    back+=e[3]+(them==='bolt'&&d.aim?3:0)
    if(them==='mill'&&move!=='dodge'&&move!=='cover'){
      if(q.y<2)back+=2
      q.y=bounds(q.y-2)
    }
  }
  q.aim=them==='aim'&&!land
  if(d.id==='soot'&&move!=='cover'&&q.y<q.ty)back++
  if(move==='cover')back=Math.max(0,back-(f.horn===2?6:4))
  if(move==='dodge'||move==='lure')back=0
  if(!q.their)back=0
  q.hp=Math.max(0,q.hp-back)
  q.step++;q.turn++
  if(enemy.second&&!q.changed&&q.their<=enemy.life/2&&q.their){
    q.changed=true;q.sequence=enemy.second;q.step=0
    text.push('She drops to the old hunting flight. Even her colour has changed.')
  }
  return {q,text:text.join(' '),loss:d.hp-q.hp,damage:d.their-q.their}
}
const read=d=>'Gap '+d.x+' · levels '+d.y+' / '+d.ty+' · air '+d.air
const available=(f,id)=>f.age>=foes[id].age&&(id!=='crown'||f.root.gate&&!f.root.peace&&!f.war.crown)
// A saved trail can outlive a reign or a treaty. Recheck it on return.
const quarry=f=>f.pick&&available(f,f.pick)?foes[f.pick]:null
export function battleScene(f){
  const d=f.duel
  if(!d){
    const a=quarry(f)
    return a?a.name+' · '+a.life+' blood. '+a.trait+'\n\n'+a.intro:'Choose a quarry. First victories leave a carving and a trophy. Later hunts earn half as much, rounded up.'
  }
  const e=intent[next(d)],seq=plans(d)
  return foes[d.id].name+' · round '+(d.turn+1)+'/14. Your blood '+d.hp+'/'+blood(f)+' · theirs '+d.their+'. '+read(d)+'.\n\n'+e[0]+(d.aim?' (primed)':'')+' · '+e[4]+' Then '+intent[seq[(d.step+1)%seq.length]][0]+'. Move together, then you strike first. Gap 0–3, height 0–4. Your level shown first.\n\n'+foes[d.id].trait
}
export function sky(c,add){
  const f=c.f,d=f.duel
  if(!d){
    const e=quarry(f)
    if(e){
      add('attack','Take the air',{group:'Hunt',hint:'14 rounds. Losing costs 3 health outside the dream. You can withdraw without injury.'},()=>{
        f.duel=launch(f);f.duel.sky=weather(c,'frost');c.log('A downward stroke and the ground parts company with your feet. '+e.intro)
      })
      add('list','Change quarry',{hours:0,group:'Hunt'},()=>{f.pick='';c.log('You sniff the wind again.')})
      return
    }
    for(const [id,e] of Object.entries(foes))if(available(f,id)){
      const label=f.war[id]?'Hunt again · ':'Track · '
      add('track'+id,label+e.name,{hours:0,group:id==='crown'?'High pass':'Hunt',hint:e.life+' blood · '+price(e.loot.map(n=>f.war[id]?Math.ceil(n/2):n))},()=>{
        f.pick=id;c.log(e.intro)
      })
    }
    return
  }
  for(const [id,a] of Object.entries(moves)){
    if(id==='bank'&&(d.bank||!(d.sky?.wind>=3)))continue
    if(id==='flurry'&&(d.flurry||!d.sky?.fog&&!d.sky?.snow||c.rank('wild')+c.trait('sight')<2))continue
    if(id==='charge'&&(d.charge||!d.sky?.storm))continue
    if(id==='lure'&&(d.lure||c.rank('guile')+c.trait('stealth')<3))continue
    if(id==='lift'&&(d.lift||!f.build.vane&&!c.done('kite:round')&&!has(c,'kiteBone')))continue
    if(id==='signal'&&(d.signal||!f.mate&&!f.cubs.length))continue
    if(id==='dodge'&&f.wing!==0&&!f.build.vane)continue
    const {q,text,loss,damage}=simulate(f,id)
    const detail=id==='breathe'?breaths[f.breath]+(f.build.lamp?' Shrines add 2.':''):
      id==='cover'&&f.horn===2?'Tine horns block 6. Recover air and shelter from branches.':
      id==='dive'&&f.wing===2?'Hooked wings strike 6 at contact within one level after a full dive. Regain air.':
      id==='hook'&&f.horn===0?'Saw horns hit 5 at contact within one level. Drive them down two.':a[4]
    const info=detail+' '+read(q)+'.'
    const result=damage<0?'heal enemy '+(-damage):'give '+damage
    add('air'+id,a[0]+' · '+result+', take '+loss,{hours:0,group:['rush','dive','hook','breathe','signal'].includes(id)?'Strike':'Manoeuvre',hint:info,disabled:d.air<a[3]?'Need '+a[3]+' air.':''},()=>{
      f.duel=q
      c.log(a[0]+'. '+(damage>0?'Your blow takes '+damage+' blood. ':'')+(loss?'You lose '+loss+'. ':'')+text)
      if(q.their===0){
        const first=!f.war[q.id],foe=foes[q.id],prize=foe.loot.map(n=>first?n:Math.ceil(n/2))
        give(f,prize);f.duel=null;f.pick=''
        f.war[q.id]=(f.war[q.id]||0)+1
        c.log(foe.end+' You carry home '+price(prize)+'.')
        c.xp('blade',first?3:1)
        if(first){
          tale(c,'foe'+q.id,'Outflew '+foe.name)
          if(q.id==='crown'){
            c.mark('slayer','Grounded the keeper of the dead')
            c.give('wyrmPin');c.log('A tooth of the mountain comes away in your claw. You can enter the deep vault now.')
          }
          if(Object.keys(f.war).length>=8)c.mark('hunter','Hunted eight great beasts under the mountain')
        }
      }else if(!q.hp||q.turn>=14){
        f.duel=null;c.hurt(3)
        c.log('You fall headlong out of that enormous body. In the ice a human forehead cracks against stone. Three health lost. Your other self is already climbing to the takeoff ledge again.')
      }
    })
  }
  add('yield','Break off pursuit',{hours:0,group:'Hunt'},()=>{
    f.duel=null;f.pick='';c.log('You lower your legs and let the air spill past you. There will be other chances.')
  })
}
