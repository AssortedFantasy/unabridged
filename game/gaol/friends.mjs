import {people,names,at,friend,within,loyal,offer,proof,places} from './rules.mjs'

// Friends never cease to be friends on release. A pledge is their inside
// project, distinct from their open warrant, rescue and later employment.
const bios={
  T:{
    haunts:['Wash','Yard','Mess'],intro:'Tern has a foot of cork and a foot of flesh. She can tell, by taking three quick steps on tiptoe, whether a timber floor stands on solid ground or floats. “All my life on a river and now I live on a boat with a view.”',
    ask:'She steered the Admiralty’s horses into a boom of logs and let the press gang swim. Twenty grooms got away. Her sentence has a lovely name. Scuttling the King’s Peace.',
    need:{reed:2},help:'Carve Tern a hollow heel',gift:'You carve a narrow box into the foot, a spring latch in the ankle. Over the next hour she rocks it open and shut, open and shut. “That’s my old footstep.”',
    boon:'She knows a way into the flue from your cell and can steer a crew through the cistern.',
    job:'Meet in the bleaching shed. Tern needs to get something out with the sheets.',
    chapter:'The mast boys'
  },
  B:{
    haunts:['Mill','Mess','Yard'],intro:'Bennet has a map of labour on his back. His shoulder is high from the long lever, his left hand bent over a wire block. At his right ear the hair is singed off to the scalp. “Son cuts it,” he says, laughing. “Still. Boy’s thirty.”',
    ask:'In the winter of the hard river he kept a whole shift off the wheel and a boy on the wrong end kept his arm. Enough power lost to stop work at a royal mine. Bennet was given the missing hours, one by one.',
    need:{wire:2},help:'Make Bennet a finger stall',gift:'You wind the little splint along the curve of his finger. “That good,” he says. “Can’t half feel it.” He rolls a cigarette one-handed to show what a fine thing you’ve done.',
    boon:'Bennet will open the roof hatch. He can weave a spare harness into a line.',
    job:'The wire school has a dangerous new draw bench. Help Bennet shut it down.',
    chapter:'Twenty-five fingers'
  },
  S:{
    haunts:['Sick','Book','Wash'],intro:'Sister Dorn is trying to read a man’s pulse through the rim of a cup. “With a fever like his, it’s manners to look away.” She waits for the last small ripple, transfers him to a bed in the sun.',
    ask:'She stood godmother at a birth in the house of a traitor. There was an order for the entire line to be extinguished. The child’s name has not been got out of her yet.',
    need:{linen:2},help:'Roll clean bandages for Dorn',gift:'A young man slips you a twist of linen with a love letter on it. You keep that one dry and wind it round his undamaged hand. The sister slips you one of her little birds.',
    boon:'Dorn can issue a false death certificate without a winding sheet and speak for you at the ward door.',
    job:'At the swallows’ ward, find out who orders all those birds.',
    chapter:'The foundling wheel'
  },
  M:{
    haunts:['Book','Mill','Gate'],intro:'Mab was the youngest of seven, the one to whom the rest sent their bills and their wives. Now the six live very quietly at court. She lives here and eats jam from the end of a pen.',
    ask:'In her old office she could make a forest walk over the border with a stroke of the pen. “The catch about owning half of Houndfell,” she says, “is that you’re obliged to see it once in a while.” They got her on a conveyance.',
    need:{paper:2},help:'Bind a clean quire for Mab',gift:'She spits out the first nib on the first page. Starts again with the second. “My dear worm,” you see, over her shoulder. “I enclose a full account of the circumstances of your birth.”',
    boon:'Mab knows the cheaper rate for a bribe, the back way into the little court and the bench clerk’s hand.',
    job:'There’s a small debt to erase in the little court.',
    chapter:'The old firm'
  }
}
const shift=t=>t<6||t>=22?3:t<12?0:t<18?1:2
const haunt=(k,t)=>bios[k].haunts[shift(t)]||'Cell'
function where(f,k,t){
  if(f.out[k])return f.after[k]?'free':'Broken Cups'
  if(f.crew.includes(k))return 'with you'
  return places['gaol'+haunt(k,t)].name
}
export function roster(c){
  const f=c.f
  return 'Shifts change at 06, 12, 18 and 22. Everyone comes to the yellow gallery at 22. Enlist a friend there or on duty.\n\n'+people.map(k=>{
    const b=bios[k]
    return names[k]+' · '+where(f,k,c.time)+(friend(f,k)?' · friend':'')+(f.out[k]?'':friend(f,k)?' — '+(f.pledge[k]?b.boon:b.job):f.bond[k]?' — '+b.help:'')
  }).join('\n')
}
export const nearby=c=>people.filter(k=>within(c.f,k)&&!c.f.crew.includes(k)&&haunt(k,c.time)===at(c))
export function society(c,add){
  const f=c.f
  const act=offer(c,add,'Cellmates')
  for(const k of nearby(c)){
    const b=bios[k],name=names[k]
    if(!f.bond[k]){
      act('meet'+k,'Sit with '+name,{hours:0},()=>{
        f.bond[k]=1;c.log(b.intro+'\n\n'+b.ask);c.xp('heart')
      })
    }else if(!friend(f,k)){
      const help=(msg)=>{
        f.bond[k]=2;c.log(msg+'\n\n'+b.boon+' '+b.job);c.xp('heart',2)
        if(loyal(f).length===4)c.mark('table','Given a place at the long table')
      }
      act('help'+k,b.help,{need:b.need,hint:b.boon},()=>help(b.gift))
      if(c.rank('heart')>=3)act('share'+k,'Share a parcel with '+name,{cost:{bread:1},hint:'Heart 3 · '+b.boon},()=>help('It takes you three hours in the telling to eat a loaf together, in fact about twenty minutes. You save the heel.'))
    }else{
      act('join'+k,'Take '+name+' with you',{hours:0,hint:b.boon+' No extra notice. Check the capacity of your exit.'},()=>{
        f.crew.push(k)
        c.log(['“Step light.”','“If I can get one of these old legs moving I think the other will follow.”','“Leave me one hand free for my bag.”','“There’s no point leaving the pen. We might have to write something.”'][people.indexOf(k)])
      })
    }
  }
  for(const k of f.crew)act('drop'+k,'Send '+names[k]+' back to work',{hours:0,group:'Crew'},()=>{
    f.crew=f.crew.filter(id=>id!==k)
    c.log(names[k]+' slips away to join the current shift. You can meet up again.')
  })
  // Remote friends can arrange the job. Take them with you to improvise on it.
  if(at(c)==='Wash'&&friend(f,'T')&&!f.pledge.T&&within(f,'T')){
    const commit=(route)=>{
      f.pledge.T=route;c.mark('boys','Found the names of the twenty grooms')
      proof(c,'the press warrant for children')
      f.open.cart=true
      c.log('There is now a permanently open compartment in the laundry cart. You need no saw to get into it.')
    }
    act('list','Get the mast boys’ names to a solicitor',{group:bios.T.chapter,need:{blank:1},hint:'Public testimony against the press. Easier to clear Tern’s name.'},()=>{
      c.log('She has kept the roll inside her cork foot. In six places a signer has drawn a picture of himself where his name should go. The oldest was twelve. Your copy leaves on the underside of a basin.')
      commit('public')
    })
    act('sink','Steal the roll out of the blue jackets',{group:bios.T.chapter,heat:2,hint:'The boys can never be identified. Permanent access via the ferry.'},()=>{
      c.log('It is a grievance of long standing that the officer class will not go through its pockets on washday. You find a whistle, the roll of the grooms and four human teeth in one coat alone. The roll you put through hot lye.')
      f.bridge=2;commit('secret')
    })
  }
  if(at(c)==='Mill'&&friend(f,'B')&&!f.pledge.B&&within(f,'B')){
    const commit=(route)=>{
      f.pledge.B=route;c.mark('stop','Put a stop on the third bench')
      proof(c,'the twelve lost hands')
    }
    act('brake','Fit a release to the third bench',{group:bios.B.chapter,need:{saw:1,hook:1},hint:'Raises wire output by one. Bennet has a defence in court.'},()=>{
      c.log('The latch lets go under the weight of a bent finger. At the end of the shift they put a strip of beef through the jaws, pretend to haul the meat out too late. Pass it round afterwards for everyone to touch.')
      f.events.tool='wire';commit('brake')
    })
    act('strike','Lead the wire workers out',{group:bios.B.chapter,hint:'Sixteen hours of blind patrols. Lose one eye in wages per shift until pay reform.'},()=>{
      f.events.strike=!f.law.pay;f.safe=Math.max(f.safe,c.hour)+16;f.heat=0
      c.log('With the wheel standing, for the first time in years they can hear the nightingales behind the cliff. The wheelmen begin the call for a minimum wage and a brake. Every guard in the place is sent to work the wheel.')
      commit('strike')
    })
  }
  if(at(c)==='Sick'&&friend(f,'S')&&!f.pledge.S&&within(f,'S')){
    const commit=(route)=>{
      f.pledge.S=route;c.mark('bird','Learned who buys the red sparrows')
      proof(c,'the babies on the weigh bill')
    }
    act('midwife','Deliver the first egg',{group:bios.S.chapter,need:{float:1},hint:'Conceal the births. Dorn gains a blind boat out through Stillwater.'},()=>{
      c.log('The little clay bird opens into two halves. Inside, addressed to the potter, the particulars of an infant. You slip it into a float, into the drain. Below they will claim the baby and send up another whistle, empty, for the next one.')
      commit('secret')
    })
    act('births','Copy out the birth register',{group:bios.S.chapter,need:{paper:1},hint:'Take a public count of children born in gaol. Easier to clear Dorn’s name.'},()=>{
      c.log('Over each little empty bed a little red bird, the potter’s receipt. Each name on the register still drawing rations, every child still in debt, paying rent by the day on the cradle. You leave off the names.')
      commit('open')
    })
  }
  if(at(c)==='Book'&&friend(f,'M')&&!f.pledge.M&&within(f,'M')){
    const commit=(route)=>{
      f.pledge.M=route;c.mark('brothers','Balanced the family accounts')
      proof(c,'the valley mortgage')
    }
    act('foreclose','Call in the brothers’ mortgage',{group:bios.M.chapter,need:{pass:1},hint:'Take fifteen eyes. No favour in court.'},()=>{
      c.log('In the margins of the will you find a little row of houses with shops underneath. Mab’s mother signed them over to her daughter on a bad day in March. You send out for the rent.')
      f.cash+=15;commit('rent')
    })
    act('deed','Give the valley back its titles',{group:bios.M.chapter,heat:2,hint:'A defence for Mab. Expose the real owners of the gaol.'},()=>{
      c.log('“Tear straight down,” Mab instructs you. “If it’s a stratagem there’s another agreement, a little smaller, sewn into the first.” There are six. By the time you reach the last one you have helped yourselves to half a county.')
      commit('deed')
    })
  }
}
const defence={T:'public',B:'brake',S:'open',M:'deed'}
const trials={
  T:'Three grooms turn up in boaters, each with a rose, each accompanied by a mother with a very good memory. The press warrant never survives the first hour.',
  B:'The demonstration takes a little longer than planned. The solicitor needs to borrow a finger to get his argument across and all the gallery have heard of the place. The judge offers hers.',
  S:'The sister reads only the numbers. Over the course of the morning the judges, too, begin to count on their fingers. The largest families have the softest hearts.',
  M:'One after the other the six brothers stand to object to a remark in the evidence. The usher is making a list for a separate hearing.'
}
export function amnesty(c,add){
  const f=c.f,act=offer(c,add,'At the petitions window')
  for(const k of loyal(f)){
    if(f.out[k]&&!f.claims[k])continue
    const clear=()=>{
      if(!f.out[k])f.out[k]='amnesty'
      f.claims[k]=false;c.xp('lore',2)
      c.mark('free'+k,'Set '+names[k]+' right with the law')
      const meet=f.after[k]?c.place(future[k][0]).name:'Broken Cups'
      c.log('The writ is in the stove. '+(f.after[k]==='finished'?names[k]+' can sign their own name again.':'Meet '+names[k]+' at '+meet+'.'))
    }
    if(f.pledge[k]===defence[k])act('argue'+k,'Argue for '+names[k],{hours:3,hint:'Use your inside work to secure a pardon'},()=>{
      c.log(trials[k]);clear()
    })
    if(f.claims[k]||c.done('bar:admitted')||c.has('gaolSeal'))act('bond'+k,'Post surety for '+names[k],{
      cost:{coin:c.has('gaolSeal')||c.done('bar:admitted')?3:8},hint:'Clear a warrant or free a friend outright'},()=>{
      c.log('“Should the said client ever again,” the officer reads on. Your client is already on the stairs two at a time.');clear()
    })
  }
}
const future={
  T:['quay','pilot','Tern has set up a school on an old barge with a hole below the waterline. Pilotage after dinner, swimming before.',
    'Take on the old press boats','On the last night of the fair she comes back upriver with six of them. Two of the grooms are fathers now. Some of them are very good at making a uniform last.','gaolOar'],
  B:['mine','engineer','Bennet is building an overshot wheel to draw air down the old gallery. The children have discovered that you can feed it dead leaves at the top and stand below in an instant autumn.',
    'Wind the wheel for the first time','The leather hose fills out like a man taking a deep breath. Two hundred feet below your boots an unlit candle gutters and goes out. Bennet opens both hands.','gaolBrake'],
  S:['still','godmother','The sister keeps a little house where anyone can take a child to be known. Keeps a poker behind the stove for anyone wanting the addresses.',
    'Attend the first naming','“You can sign any time you like.” The young man standing up to be named has a son of his own in his arms. He signs once for them both.','gaolBird'],
  M:['free','notary','Mab occupies half a desk in the Exchange. On the other side old men come to pull teeth. It’s a convenient arrangement for conveying property out of the family.',
    'Witness a peculiar sale','She sells you the freehold of a gap between two bricks. From here, looking through, a person with very sharp eyes could see the tops of all six houses.','gaolGap']
}
export function futures(c,add){
  const f=c.f
  for(const k of people){
    if(!f.out[k])continue
    const [where,job,scene,label,log,item]=future[k],name=names[k]
    if(c.at==='gaolHouse'&&!f.after[k]){
      add('home'+k,'Set '+name+' up as a '+job,{group:'At the long table',hint:'Visit at '+c.place(where).name+'.'+(f.claims[k]?' Risky on a warrant. Supply a change of clothes or clear the warrant at the Hundredweight.':''),cost:f.claims[k]?{cloth:1}:{}},()=>{
        f.after[k]='settled'
        c.log((f.claims[k]?'In a borrowed suit under a borrowed name. ':'With a brand new writ of freedom. ')+scene)
      })
    }
    if(c.at===where&&f.after[k]==='settled'){
      add('next'+k,label+' with '+name,{group:'Old friends',hint:scene},()=>{
        c.log(log);f.after[k]='finished';c.give(item);c.xp('heart',2)
        if(people.every(id=>f.after[id]==='finished'))c.mark('all','Visited all four friends in their new lives')
      })
    }
  }
}

