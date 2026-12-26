import {named,options,visible,risk,costOf} from './common.mjs'
import {gates} from './gates.mjs'

const sites=gates.map(g=>g.name)
const targets=gates.map(g=>g.goal)
const strength=w=>w.pledge.map((n,i)=>n>=targets[i]?i:-1).filter(i=>i>=0)
const add=(w,i,n)=>w.pledge[i]=Math.min(targets[i],w.pledge[i]+n)
const debts=w=>[...new Set([...w.signed,...w.private])].filter(i=>!w.public.includes(i))
const mask=list=>list.map(i=>sites[i]).join(', ')||'none'
function intro(c,w){
  const f=c.f
  if(w.talk==='keys')return 'Ness opens the bundle. A key, a handful of wet lint and a twist of cloth on which you can just make out somebody’s name. “He says it’s two rooms because there’s this cloth down the middle. He’s given me till the second bell to find another threepence.”'+
    (f.walkWord?'\n\nJack reads out the name on the twist. “'+f.walkWord+'.” He doesn’t recognise the word.':'')
  if(w.talk==='cart')return 'There are two young men in a cart waiting for the foreman to come out. They have been promised the money for your job. They have only one good coat between them. The one who hasn’t got it on is pushing his hands into the lining from behind.'+
    (f.saw.wood==='caught'?'\n\nOne knows exactly who you are. The man with the hounds paid him to walk the line too.':'')
  if(w.talk==='names')return 'At noon a list comes back to you with an offer of four pennies for every sheet of names. At the bottom, in an unsteady imitation of Lud’s hand, is an offer of eight if you will name the people who can be frightened.'+
    (f.saw.curtain==='borrow'?'\n\nLud has seen a price put on someone else’s words before. In Lorn, as it happens. He has the address.':'')
  if(w.talk==='fingers')return 'Jack is at the door with his fingers spread. A man in a short jacket stands on the other side of it, holding the door half shut on his hand. He wants a word in private with whoever carried the last sheet round the quay.'+
    (f.saw.spin==='hit'?'\n\n“You and me have worked together,” he says to you. “That day we had to move the bench along.”':'')
  if(w.talk==='candles')return 'They have taken all the lamps down at the windows. There is to be no last count after dark. You can hear little arguments breaking out along the wall about whether it will be fair to put down the names of the people who came and waited and went home.'+
    (w.crew===6?'\n\nPerrin can see very well in the dark. One of the women refuses to be counted by a dead man. She has somebody she would like to ask him about first.':'')
  const votes=strength(w),atRisk=debts(w)
  return 'Lud lays the four sheets on the board. “Don’t talk above a whisper while I’m adding. I have a difficulty with the number after six.”\n\n'+
    'Full sheets · '+mask(votes)+' ('+votes.length+'/3). Names at risk · '+mask(atRisk)+'. Purse · '+w.box+'d. Missed suppers · '+w.debts+'.'+
    (w.helpers.includes('dead')&&!w.ballot?'\n\nThe woman who stopped the count has found her husband on the back. “He can go in for me,” she says. Perrin shows you how to fold the paper. One way the names on the back go under the last name on the front. The other way they cover it.':'')
}
export function conversation(c,w){
  const repeated=w.again&&w.talk!=='poll'
  if(repeated)return 'Another week. This time they have sent a little boy with a message. “They want you to know they know when you’re coming.”\n\n'+sites.map((s,i)=>s+' '+w.pledge[i]+'/'+targets[i]).join(' · ')+'. Purse · '+w.box+'d.'
  return intro(c,w)
}
function settle(c,w,id){
  w.vote=id;w.talk='';w.faced=strength(w);w.lock=debts(w);w.window='';w.duty=null
  const story={
    rotation:'They put the names into an empty stocking. There is a scramble for the first place at the table, before they remember that from now on everyone goes back in at the end. You have never seen so many shoulders come down at once.',
    keys:'Ness pays a year’s rent on the entire row. They go round with a hammer opening up between the rooms. In the morning you walk the length of it inside the houses, looking out on the street where you used to wait to be counted.',
    boss:'You are given a little window with a shutter and a length of cane to lay across the coins. A man you know is already there. He wants to know if you would mind minding a place for his wife while she goes to look for another place.',
    scatter:'The sight of five people picking bits of their own property out of the pile on the bench is a good deal harder to bear than the sight of any of them going hungry. You have been left the bench.'
  }[id]
  if(id==='rotation')c.mark('rotation','Two names on every pay slip')
  if(id==='keys')c.mark('roof','Opened a row of houses to the night shift')
  if(id==='boss'){
    c.give('coin',12);w.lock=[0,1,2,3];c.mark('contract','Took the four-gate contract')
  }
  c.log(story+'\n\n'+(w.lock.length?'The next day there are names crossed off at '+mask(w.lock)+'. You can go after their places at the short bench.':'Every name has a place. There is still business at the four gates.'))
}
export function choose(c,addAction,w,restart){
  const pick=options(addAction,'After the count'),f=c.f
  const say=(id,label,hint,text,fn=()=>{},opts={})=>pick(id,label,hint,()=>{
    w.talk='';fn();c.log(text)
  },opts)
  if(w.again&&w.talk!=='poll'){
    say('message','Pay him to walk ahead','Take 2d from the purse. Stop tomorrow’s inspection.','He comes back before you have got the money out. “I’ll have it now if it’s all the same to you.”',()=>{
      w.box-=2;w.warning=true
    },{disabled:w.box<2?'Need 2d in committee money.':''})
    say('enough','Send back an answer','Add 1d to the purse. Let the inspector come.','“Tell him tomorrow,” says Lud. “And if somebody tells you different, come back and tell me.”',()=>w.box++)
    return
  }
  if(w.talk==='keys'){
    say('rooms','Rent the second room','3d from the purse. Secure a lease option and rest everyone.','It is just possible to fit a bed in if one of the legs goes in the hearth. Jack sleeps in the part under the mattress that sticks out over the stairs.',()=>{
      w.box-=3;w.seat='rent';w.tired.fill(0)
    },{disabled:w.box<3?'Need 3d in committee money.':''})
    say('loft','Put the people on the press floor','Gain two Press pledges. Their names go on the foreman’s list.','They are still asleep when the men come in to grease the beam. The man who gets the key back has to go round with a bit of chalk putting crosses on the shoes at the door.',()=>{
      add(w,0,2);w.private.push(0)
    })
    say('walk','Walk Ness as far as the second bell','Keep the purse. Ness rests.','She asks you to stand near the door while she goes in to get her things. When she comes back out she is still holding that one little bundle.',()=>{w.tired[0]=0})
    if(f.claps>=2||c.job==='house'||c.done('necro:townpass'))say('spare','Show her where the other key hangs','Secure the lease option without spending the purse.','A little hook under the step. They take turns with the key all night, for the extraordinary pleasure of coming in the front door.',()=>{w.seat='loan'})
    return
  }
  if(w.talk==='cart'){
    say('young','Make up a place for them','Pay 2d from the purse to gain two Pans pledges and a warning against the next inspection.','They spend their first break outside in the sun teaching one another a way of getting both heads inside one hat.',()=>{
      w.box-=2;add(w,3,2);w.warning=true
    },{disabled:w.box<2?'Need 2d in committee money.':''})
    say('cart','Put them on the late wagon','Add two Delve pledges. They take Bay’s place for one night.','Bay hands over the thing he has for firing the holes. When the cart starts up you see his hand close on the place in his pocket where it should be.',()=>{
      add(w,1,2);w.tired[1]=2
    })
    say('turn','Send them on up the road','Two future paid shifts bring in another 2d each.','They make the mistake of asking where to go next. You think of somewhere. They thank you by the name they have just been told.',()=>{w.overtime=2})
    if(w.pairs.includes('13')||c.job==='ford')say('barge','Take them by water','Both the Delve and Ferry get one pledge. Rest Bay and Lud.','For once Lud and Bay agree on something. “Two men can get a cart up a bank if the wheels are still in the water.”',()=>{
      add(w,1,1);add(w,2,1);w.tired[1]=0;w.tired[3]=0
    })
    return
  }
  if(w.talk==='names'){
    for(let i=0;i<4;i++)if(w.pledge[i]&&!w.private.includes(i))say('sell'+i,'Sell the '+sites[i]+' copy','Four pennies for you and 4d for the committee. Those workers risk dismissal.','You go by after dark. Your copy is on the wall with the most legible names at the top and the rest in a little column to one side. Somebody has changed your spelling of '+named(c)+'.',()=>{
      w.private.push(i);w.box+=4;c.give('coin',4)
    })
    say('ashes','Set fire to the copy','No sale. Gain one pledge each at the Ferry and the Pans.','By the light of the burning paper Otta sees a man she thought was in Lorn. She calls out to him. Nearly everyone in the room turns round.',()=>{
      add(w,2,1);add(w,3,1)
    })
    if(c.job==='folio'||c.rank('guile')>=3||w.pairs.includes('03'))say('roster','Return the list of landlords','The inspector will waste tomorrow. Protect all sheets already public from dismissal.','Half the names are perfectly correct. The other half are the names of the men who collect the rents. Someone laughs and everybody waits to see who will do it next.',()=>{
      w.warning=true;w.public=[...new Set([...w.signed,...w.private])]
    })
    return
  }
  if(w.talk==='fingers'){
    say('break','Put a shoulder to the door',risk(c,4)+' Free Jack. Add two Ferry pledges.','You catch sight of Jack’s head coming up under your arm. A small sharp sound from the other side of the door. Both of you are suddenly in the street.',()=>{
      c.hurt(costOf(c,4));add(w,2,2);w.tired[4]=0
    })
    say('report','Tell him where Lud lives','Keep Jack at work. Lud misses tomorrow and the Delve list goes out.','“I know the one,” he says. He opens the door very carefully for you. Jack asks you not to come any further with him.',()=>{
      w.tired[4]=0;w.tired[3]=2;w.private.push(1)
    })
    say('healer','Send for someone to dress the hand','Spend one herb. Jack rests tomorrow. No names given.','For a long time Jack sits with the hand in his lap, examining one of the nails. He says he has always wanted to know what was under there.',()=>{
      w.tired[4]=2
    },{cost:{herb:1}})
    if(visible(c)||w.pairs.includes('24')||f.saw.spin==='hit')say('name','Say who you are','Free Jack. Your own name will be on the public papers.','“Yes,” he says. “I know.” He notes it down on the back of his hand anyway. Jack is the one who has to open the door.',()=>{
      w.tired[4]=0;w.came=true
    })
    return
  }
  if(w.talk==='candles'){
    for(let i=0;i<4;i++)if(w.pledge[i]<targets[i])say('last'+i,'Swear for the people at '+sites[i],'Add two pledges there. Give the inspector their names.','You count the people you saw coming up the road. By the end you have counted the one with the basket twice. He is in the room while you are doing it.',()=>{
      add(w,i,2);w.private.push(i)
    })
    say('dark','Call off the count','Rest the entire committee for the last night.','You find them in a line on the bench. They have been sitting like that long enough for the sky to go quite light behind their heads.',()=>w.tired.fill(0))
    if(w.crew===6)say('dead','Ask Perrin to read the names','One pledge for every gate. The dead will have a vote in the room.','Perrin takes the page outside and reads it with his finger. Then he turns it over and reads the other side, which everybody had thought was blank.',()=>{
      for(let i=0;i<4;i++)add(w,i,1)
      w.helpers.push('dead')
    })
    return
  }
  const n=strength(w).length
  // Only the first week's poll has a reverse. An uncovered list carries
  // into a retry with the others. The dead cannot sign twice.
  if(w.helpers.includes('dead')&&!w.ballot){
    const ballot=options(addAction,'The reverse of the sheet')
    for(const i of debts(w))ballot('cover'+i,'Hide the '+sites[i]+' names behind the dead',
      'Protect these workers from dismissal. Taking the contract yourself still turns everyone out. Uses the one reverse.',()=>{
        w.public.push(i);w.ballot='cover'
        c.log('A clerk calls the names through a little hole in the door. “He no longer lives here,” says the woman each time. When they come to her husband she has to sit down. Somebody else gives the answer.')
      })
    for(let i=0;i<4;i++)if(w.pledge[i]&&w.pledge[i]<targets[i]&&!w.public.includes(i)){
      ballot('count'+i,'Count the dead at '+sites[i],
        'Fill the sheet. The living risk dismissal. After the vote Perrin brings one more local good per buried shift here. Uses the one reverse.',()=>{
          w.pledge[i]=targets[i];w.private.push(i);w.ballot=gates[i].at
          c.log('Perrin goes through the roll till they have enough. He keeps a finger on the next name in case somebody else wants to go home. The foreman comes round the table to see who he can do without.')
        })
    }
  }
  pick('rotate','Put everyone on the rota','Make a workers’ office. Extra pay when working at a full gate. Names at risk will be turned away until you intervene.',()=>settle(c,w,'rotation'),{disabled:n<3?'Need three full sheets.':''})
  if(w.seat)pick('rent','Take a lease on the row','Open lodging houses and shelter the people named on the papers. Keep the employers in place.',()=>{
    w.public=[0,1,2,3];settle(c,w,'keys')
  },{disabled:w.box<3?'Need 3d in the committee purse.':''})
  pick('boss','Take the contract yourself','Receive 12 pennies and a private pay window. Workers at every gate lose their places.',()=>settle(c,w,'boss'))
  if(n<3){
    pick('retry','Keep the committee for another week','Carry one pledge at each full gate and the risk to any names already given. The nightly incidents have passed.',()=>{
      const next=restart()
      for(const i of strength(w))next.pledge[i]=1
      Object.assign(next,{visit:c.at,again:true,private:debts(w),crew:w.crew,pairs:w.pairs,seat:w.seat,came:w.came})
      f.week=next;c.log('You sign the little paper for another week. The bench has worn so smooth that the one at the end has to hold on to someone.')
    })
    pick('part','Divide the furniture','Keep the bench as a place to find substitute work. End the campaign.',()=>settle(c,w,'scatter'))
  }
}
