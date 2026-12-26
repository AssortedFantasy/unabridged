// The five trunks are independent, always resettable until their final choice.
// A sixth route accepts any sibling committed by the Malkin family book.
import {act,alive,person,traits,jobName,bond,clamp} from './common.mjs'
const inspect=act('At the luggage cart')
const visitors=[
  ['Water','Mica Reed',38,'mud','careful','The dam company paid Mica in water. Eight pints, half owed to an apprentice who has been waiting by the gate all night.','water chest'],
  ['Cook','Saff Penny',56,'malt','merry','The cook on the lost coach has put three tiny dishes in front of three empty seats. “Last orders. They paid in advance.”','supper service'],
  ['Writer','Etty Kett',42,'scribe','fierce','Etty spent twelve years writing love letters for soldiers. Two of her customers have been writing to one another. She doesn’t know which of them to tell.','double envelope'],
  ['Steps','Worrel Maun',21,'driver','steady','Worrel had a spell put on him by his last employer. When he gets to the end of the round he can quit. It has been four years.','route board'],
  ['Shroud','Gentle Shard',61,'singer','shy','A funeral singer due to perform at his own burial. He has spent the fee. Under his arm he has a suit that buttons down the back.','black suit']
]
const migrants={wright:'smith',sound:'mud',host:'nurse',scribe:'scribe'}
export function arrivals(c){
  const list=visitors.map(([id,name,age,job,nature,pitch,bag])=>({id,name,age,job,nature,pitch,bag}))
  const inherited=c.state.flags.legacy?.book||[]
  inherited.forEach((r,i)=>{
    if(!r.invited)return
    const {who,trade,nature,kept,old,keeper,note}=r.invited
    list.push({id:'Kin'+i,name:who+' of Malkin',age:32,job:migrants[trade],nature,bag:'second key',family:true,g:i,kept,old,
      ...(keeper?{keeper,note,offer:migrants[r.skills[r.steward]]}:{}),
      pitch:keeper?who+' has given a whole house to '+keeper+'. “The clerk wants to know why I’m homeless. How much time have we got?”'
        :who+' has walked out of the Yearwood with a copy of a will. “You look like somebody who used to tell me where I was going wrong.”'})
  })
  return list
}
export const baggage=j=>j.bag
const cap=[8,5,3],vessels=['barrel','bell','boot']
const colors=['Blue','Red','Yellow']
const mains=['herring','oats','leeks']
const guests=['the guard','the passenger','the driver']
const graph=[[1,2],[0,2,3],[0,1,3,4],[1,2,4],[2,3]]
const sites=['Gate','Windlass','Inn','Pump','Stable']
const links=[[0,1],[0,2],[1,2],[1,3],[2,3],[2,4],[3,4]]
const road=(a,b)=>links.findIndex(([x,y])=>Math.min(a,b)===x&&Math.max(a,b)===y)
const path=j=>j.game.walk||[1]
function trod(j){
  const visited=path(j)
  return visited.slice(1).map((b,n)=>road(visited[n],b))
}
const mix=j=>j.game.mix||[8,0,0]
const dishes=j=>j.game.meals||[0,1,2]
const plates=j=>j.game.plates||[0,1,2]
const posted=j=>j.game.sides||[]
const open=(j,k)=>posted(j).includes(k)
const kinOpening=[
  'There is a little packet of keys on the ring. Every key fits the same door. Someone has sold your room again.',
  'There is a letter inside the bow of the key, written in tiny, careful capitals. MY DEAR POTATOES.',
  'There is a pair of numbers stamped in the metal. The apprentices’ registry is still looking for you.',
  'Your key comes in two pieces. The old border runs through the middle.',
  'One tooth of the key is missing. Someone has tried to open a door with a silver spoon.'
]
const seams=['a single red thread','a green square','a black ribbon']
const stitching=['Kin will sing','The trade will sing','Nobody will sing']
export function caseText(c,j){
  const b=j.game
  if(j.family)return kinOpening[j.g]+'\n\n“'+j.old+' wrote this — '+j.kept+'”'+(j.keeper?'\n\n“And I left this for '+j.keeper+' — '+j.note+'”':'')+'\n\n'+(b.topic?b.topic:'Find someone willing to read it or open the second key in private.')
  if(j.id==='Water')return 'Mica has a barrel, a bell and a boot, all stamped with the king’s capacity mark. None has a scale. Pour until the first vessel empties or the second fills. Leave four pints each in the barrel and bell.\n\n'+mix(j).map((v,i)=>v+'/'+cap[i]+' in the '+vessels[i]).join(' · ')
  if(j.id==='Cook')return 'The bowls are engraved with railway whistles. The driver says, “My red bowl never held fish.” The guard had leeks and took the only bowl the colour of the sun. The passenger had no spoon for oats.\n\n'+guests.map((p,i)=>p+' · '+colors[plates(j)[i]]+' · '+mains[dishes(j)[i]]).join('\n')
  if(j.id==='Writer')return 'Two letters written in the same hand. You may break either seal. An intact letter can still go to its owner.\n\n'+(posted(j).map(k=>letters[k][1]).join('\n\n')||'One smells of gun oil, the other of violets.')+(b.copy?'\n\nThe copy book names the lovers as Hal Toft and Val Toft, married for seventeen years.':'')
  if(j.id==='Steps'){
    const used=trod(j)
    return 'Walk each road once, starting at Windlass. You can undo a step.\n\nTaken · '+path(j).map(k=>sites[k]).join(' → ')+'\nRemaining · '+(links.flatMap(([a,b],i)=>used.includes(i)?[]:[sites[a]+'–'+sites[b]]).join(', ')||'none')
  }
  return 'Gentle paid three people to grieve for him. They require a sample of mourning before they can start. Sew a token into the lining. A witness must be willing to wear the suit.\n\n'+(b.trim==null?'The needle waits.':seams[b.trim]+'. '+stitching[b.trim]+'.')+(b.fitted?' '+b.fitted+' will wear it.':'')
}
function end(c,j,result,text,after,nature=j.nature,job=j.job){
  j.outcome=result;j.after=after;j.nature=nature;j.job=job;j.game={}
  c.f.mile.tab=''
  c.log(text+'\n\n'+j.name+' · '+jobName(job)+' · '+traits[nature][0]+'.')
}
function water(c,add,j){
  const a=mix(j)
  if(a[0]===4&&a[1]===4){
    inspect(add,'portFair','Divide the water','Keep Mica in ditch work. Add 4 common food.',()=>{
      c.f.food=clamp(c.f.food+4,0,80)
      end(c,j,'Four pints each','The apprentice pours all four pints on a single plant. “We’ve been trying to save it since they flooded the garden.” Mica pours the rest on too.','A dwarf pear flowers in a boot on the step.')
    })
    inspect(add,'portMould','Make a mould of the bell','Train Mica as a locksmith. Get an iron bar.',()=>{
      c.give('iron');end(c,j,'A pair of measures','They give up the water for two casts of the bell. “They can short us every week from now on. The difference will be on paper.”','The first thing Mica makes is an honest measure.','proud','smith')
    })
    return
  }
  a.forEach((v,i)=>a.forEach((u,k)=>{
    if(!v||i===k||u===cap[k])return
    const n=Math.min(v,cap[k]-u)
    inspect(add,'portPour'+i+k,vessels[i]+' → '+vessels[k],n+' pints.',()=>{
      j.game.mix=a.slice();j.game.mix[i]-=n;j.game.mix[k]+=n
      c.log(n+' pints go into the '+vessels[k]+'.')
    })
  }))
  inspect(add,'portEmpty','Pour everything back','',()=>{delete j.game.mix;c.log('Eight pints in the barrel again.')})
  if(c.done('legacy:lake')||c.trait('focus')>=3)inspect(add,'portRule','Use the six high-water marks','Divide at once with a calibrated dipstick.',()=>{j.game.mix=[4,4,0];c.log('The third mark stands just clear of the surface.')})
}
function cook(c,add,j){
  const jobs=[plates(j),dishes(j)]
  if(jobs[0].join('')==='201'&&jobs[1].join('')==='201'){
    inspect(add,'portSeats','Serve the seats','Receive a hearth allowance of 6 common food.',()=>{
      c.f.food=clamp(c.f.food+6,0,80)
      end(c,j,'Three empty bowls','The coach went down without its passengers. They came on foot to the next stop. They sit on the step and eat until the floral pattern shows through the broth.','On the kitchen wall Saff keeps three bowls in a very particular order.')
    })
    inspect(add,'portServe','Share it with the lane','Saff goes into nursing. Gain a packed dinner.',()=>{
      c.give('villageLunch')
      end(c,j,'Soup round','The three travellers have had plenty to eat. They carry pots from one end of the lane to the other.','Saff knows which houses take a little more salt.','steady','nurse')
    })
  }else{
    for(const [i,k] of [[0,1],[0,2],[1,2]])jobs.forEach((a,u)=>{
      const key=u?'meals':'plates'
      inspect(add,'portSwap'+u+i+k,'Swap '+(u?'food':'bowls')+' · '+guests[i]+' / '+guests[k],'',()=>{
        const b=a.slice();b[i]=a[k];b[k]=a[i];j.game[key]=b
        c.log('Saff swaps the '+(u?'supper':'crockery')+' without spilling a drop.')
      })
    })
    inspect(add,'portTaste','Ask to taste the oats','Get a clue.',()=>c.log('A little red glaze has come off the bowl into the porridge.'))
  }
}
const letters=[
  ['gun oil','“I had your initials cut in my mess tin. It will probably be the last thing they take off me when I leave.”'],
  ['violets','“There was a time I thought I would come back the same. I’m afraid I’ll have to meet you all over again.”']
]
function pen(c,add,j){
  const b=j.game
  letters.forEach(([what,text],i)=>{
    if(!open(j,i))inspect(add,'portSeal'+i,'Break the seal · '+what,'Can no longer be sent intact.',()=>{
      b.sides=[...posted(j),i];c.log(text)
    })
  })
  if(!b.copy)inspect(add,'portCopy','Search Etty’s copy book','Find the addresses without opening a letter.',()=>{
    b.copy=true;c.log('Hal and Val Toft. The same address, on opposite sides of the same road. Married seventeen years. The muster lists use their old surnames.')
  },{hours:2})
  if(!posted(j).length&&b.copy)inspect(add,'portSend','Send both unopened','Etty remains a clerk. Gain 2 ink.',()=>{
    c.give('ink',2)
    end(c,j,'Two old lovers','You send the letters care of the house between the two addresses. It belongs to Mrs Toft, who is the mother of one combatant and a good friend to the other.','Every year a card in two different hands arrives for Etty.','careful')
  })
  if(posted(j).length)inspect(add,'portRead','Read them together at the gate','Become a public singer. Gain 5 common coin.',()=>{
    c.f.fund=clamp(c.f.fund+5,0,500)
    end(c,j,'The new ballad','Etty leaves out the names. Two soldiers in the crowd recognise the words anyway. They follow her away, one on each arm.','Etty is still getting proposals from both sides of the war.','merry','singer')
  })
  if(b.copy||posted(j).length===2)inspect(add,'portConfess','Make Etty introduce them','Offer a new life as a carrier. Earn 3 Heart experience.',()=>{
    c.xp('heart',3)
    end(c,j,'An introduction','The old couple greet one another very formally. They decide to start again, this time with a much shorter engagement.','Etty delivers letters in person and takes no more dictation.','fierce','driver')
  })
}
function walk(c,add,j){
  const roads=trod(j),here=path(j).at(-1)
  if(roads.length===7){
    inspect(add,'portLeave','Give notice at the pump','Get two lengths of rope.',()=>{
      c.give('rope',2)
      end(c,j,'One round only','Worrel finishes at the pump with a bucket of water over his own head. “It’s the first thing I’ve ever done of my own accord.”','He takes the short way home.')
    })
    inspect(add,'portHire','Buy out the round','Worrel becomes a hawker. +6 common coin.',()=>{
      c.f.fund=clamp(c.f.fund+6,0,500)
      end(c,j,'Free delivery','“I’ll take it on one condition.” Worrel leans over the driver’s shoulder and carefully crosses out the word forever.','Worrel will take you home from anywhere for a penny.','proud','hawk')
    })
  }
  for(const k of graph[here])if(!roads.includes(road(here,k)))inspect(add,'portStep'+k,'Walk to '+sites[k],'',()=>{
    j.game.walk=[...path(j),k];c.log('A little light goes out in the sole of his boot.')
  })
  if(roads.length){
    inspect(add,'portUndo','Undo a street','',()=>{j.game.walk.pop();c.log('Worrel walks backwards. The lights come on in his heels.')})
    inspect(add,'portBegin','Start again','',()=>{delete j.game.walk;c.log('Back at the Windlass.')})
  }
  inspect(add,'portHint','Look for the last stop','',()=>c.log('Worrel counts the roads at every junction. “I go in, I come out. Anywhere with an odd number has to be the first or the last.”'))
}
function suit(c,add,j){
  const b=j.game
  if(!b.fitted){
    seams.forEach((s,i)=>inspect(add,'portHem'+i,'Sew in '+s,stitching[i]+'.',()=>{
      b.trim=i;c.log('Gentle mouths the words of a song about a man whose coat will outlast him.')
    }))
    if(b.trim!=null){
      const p=j.refs.map(r=>person(c.f,r?.id)).find(Boolean)
      if(p)inspect(add,'portFit','Ask '+p.name+' to wear it','Build trust. Gain a witness at the burial.',()=>{
        b.fitted=p.name;b.help=true;bond(p);c.log('The buttons do up at the back with a soft clatter. The coat fits as if it knew who was coming.')
      })
      inspect(add,'portFitMe','Put on the suit','You can stand in for the witness.',()=>{b.fitted=c.name;c.log('It feels like getting into a bed that somebody just got out of.')})
    }
    return
  }
  inspect(add,'portFuneral','Hold the funeral','Gentle retires from singing and keeps watch. '+(b.help?'Earn 7 coin.':'Earn 3 coin.'),()=>{
    c.give('coin',b.help?7:3)
    end(c,j,'A quiet life',['All his cousins show up. Gentle hears for the first time how they talk about him when he is out of the room.','The singers do Gentle’s own arrangement of a little country air. They leave a silence where the bass should go.','For the whole of the hour all you hear is a fly tapping at a window. Then Gentle goes upstairs and lets it out.'][b.trim],'Gentle spends the nights keeping other people alive.','steady','watch')
  })
  inspect(add,'portWake','Get up and dance','Give back the fee in song. Lift three days of grief in Malt End.',()=>{
    for(const p of alive(c.f))p.grief=Math.max(0,p.grief-3)
    end(c,j,'An ordinary wake','Somebody strikes up a dance on the sides of the box. Gentle comes round from the back of the curtain and sings for the rest of the afternoon.','The undertaker offers him a proper job. He says he will think about it.','merry')
  })
}
function second(c,add,j){
  if(!j.game.topic){
    const p=j.refs.map(r=>person(c.f,r?.id)).find(Boolean)
    if(p)inspect(add,'portWitness','Have '+p.name+' read the letter','Give the witness 2 trust.',()=>{
      bond(p,2);j.game.topic=p.name+' reads the letter aloud, then asks “Would you put it the same way?”';c.log(j.game.topic)
    })
    inspect(add,'portAlone','Read it alone','',()=>{j.game.topic='A creased page. The ink smells of the dam. Do you want the people back home to know where you are?';c.log(j.game.topic)})
    return
  }
  inspect(add,'portKeep','Send a copy home','Back shared titles in Malkin and keep the old trade.'+(j.keeper?' You can ask '+j.keeper+' for a work reference.':''),()=>{
    end(c,j,'Two addresses','You slip the page into the box at the foot of the Yearwood tree. A second later the postman brings back a reply, dated eight years from now.','The key of the old house hangs over the new door.')
    j.reply='open'
  })
  inspect(add,'portBurn','Melt the second key','Take up '+jobName(traits[j.nature][2])+'. Release the old house from obligation.',()=>{
    end(c,j,'One address','In the bottom of the mould a little copper bird lies on its side, one wing extended.','The copper bird is travelling towards the light.',j.nature,traits[j.nature][2])
    j.reply='shut'
  })
}
const handlers={Water:water,Cook:cook,Writer:pen,Shroud:suit,Steps:walk}
export function caseActions(c,add,j){(j.family?second:handlers[j.id])(c,add,j)}
