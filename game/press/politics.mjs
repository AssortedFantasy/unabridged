// After the confidence vote, the paper can put motions on the order paper.
// A file can swing a ward even if the party that gained from the story opposes
// a motion. The governing party changes only on a formal confidence vote.
import {wards,files} from './copy.mjs'
import {spoils} from './company.mjs'
import {bench,vault,office,mandate,leaning,discovered,certified,record} from './editor.mjs'

const party=x=>x>0?'Ord':'Vetch'
const gavels='Order of business'
const atSea='The returning tide'
const claims=['land','sile','road']
const matters=['Possession of the shore','The commissioner','The drowned road']
const orders={
  deeds:{
    name:'Recognise the hand of every exile',topic:'land',side:0,
    needs:['fragment','proof'],files:['rights','march','votes','type','loan'],
    note:'Keep the coast in common hands. The Little Gull must print the register. Issue income pays the typesetters 2 coin each run.',
    pass:'The visitors are asked to put a hand on the book on their way out. The last of them makes a little bow to her own signature and puts her foot on the gangplank. Next comes a line of people carrying pens on strings. A line right down to the sea. Before nightfall the blank margin at the foot of the page is so full of marks the paper feels like a piece of embroidery.',
    effect:'The register is filling up. Dots in red ink show the last whereabouts of people the town thought gone for good.'
  },
  iron:{
    name:'Renew the clockwork watch',topic:'land',side:1,
    needs:['rows'],files:['march','votes','loan','captain','rights'],
    note:'Keep the treaty and seal the way to the polling lane. The pumps will supply you with iron.',
    pass:'Ord swings a mallet on the new padlock. Somewhere under the steps a thousand feet change direction in unison. The slow rhythmic grinding of the drum will be part of the cost of living here. The bank retains a small office on the pier where its servant can watch for a failure in any part of the machine.',
    effect:'The march goes through at every ebb. A tinsmith is taking the measure of a boot with a hole in its toe.'
  },
  rent:{
    name:'Take a hundred-year lease',topic:'land',side:-1,
    needs:['offer'],files:['loan','fleet','rights','flood','captain'],
    note:'The fleet can settle at once. The bank takes the title. Draw a daily allowance for a rent sheet.',
    pass:'Vetch comes down from the table with a deed long enough to be a carpet. The first woman to get her key is the boatwoman who taught her to swim. They take it in turns to open the front door and shut it in one another’s faces. A man chalks the amount due on the side of the house. In the morning he comes back to write a little more.',
    effect:'The green doors are open. A rent man is sitting in the sun with a slate and a long piece of chalk.'
  },
  charge:{
    name:'Put Sile on trial',topic:'sile',side:0,
    needs:['bill','bell'],files:['votes','flood','fleet','type','captain'],
    note:'Confront him over the bell ropes and the sale. Lose the help of his engineers, gain his foundry plate.',
    pass:'They ask him to stand to hear the charges. He sits down on his hat. For three days a line of witnesses goes in through the little green door and out through the big one with the bar across the top. At the word “Guilty” he begins a speech. It lasts the time it takes a small girl to walk up the room with a piece of wet rope.',
    effect:'Through an open window in the room at the top you can see a man with a shiny ear picking oakum.'
  },
  immunity:{
    name:'Trade immunity for a working brake',topic:'sile',side:2,
    needs:['horns'],files:[],
    note:'Keep Sile out of court. His engineers lower the starting pressure of every rescue run by two.',
    pass:'He asks where it says that the other party will be bound by the agreement after a change of government. The leaders both come over to him and sign. He asks for a cushion. One of the lads from Heron shoves it under him with a violence that sets the button on his ear ringing. Within an hour they are working side by side on a new set of gears.',
    effect:'A great many things run more smoothly under the commissioner. Some of the houses in Heron are back on sale.'
  },
  open:{
    name:'Send the feet down the old road',topic:'road',side:-1,
    needs:['track','diver'],files:['road','fleet','march','flood','rights'],
    note:'Bring home the missing boats yourself at the reservoir. The returning tide can wreck the lower shops.',
    pass:'The watch unscrews the glass eyes of the lamps on the pier and turns them towards the bottom. From the pavement below a hand goes up like a child with the answer to a question. They put a placard in the window of this paper. WANTED. ONE PERSON WHO CAN READ BACKWARDS UNDER PRESSURE.',
    effect:'A line of lanterns leads down to the submerged road.'
  },
  close:{
    name:'Brick up the foot of the pier',topic:'road',side:1,
    needs:['horns'],files:['loan','captain','flood','march','road'],
    note:'Close the road for good. Keep the lower town dry. The outer guard takes on riders to the Ninth Borough.',
    pass:'The first brick goes in on the stroke of midnight. As each row goes higher the sound in the speaking pipe becomes harder to make out. At dawn it is a sound you might hear on the edge of sleep, somebody washing up two rooms away in the house you grew up in. After breakfast they take the pipe away.',
    effect:'There is a little ledge on the seaward side of the brick wall on which people leave their offerings.'
  }
}
const rows=f=>claims.filter(t=>f.law[t]).length
const measures=f=>claims.filter(t=>!f.law[t])
const passed=f=>f.law.road==='close'||f.rescue
const needs={
  fragment:'warm the charter at the Last Court',proof:'take a proof at Stillwater',rows:'follow the iron march below the pier',
  offer:'read Vetch’s prospectus here',bill:'attend the auction in Lorn',bell:'interview the ferret keeper in Candle Fen',
  horns:'inspect the second bell below the pier',track:'go below the tide line at the Lettered Coast',diver:'consult a diver at the Lantern Sea'
}
function votes(f,k){
  const law=orders[k], files=law.files
  return wards.map(([name],i)=>{
    if(f.petition[k]?.includes(i))return 'petition'
    if(law.side===2||(f.seats[i]>=0?1:-1)===law.side)return 'party'
    if(files[i]&&certified(f,files[i]))return 'proof'
    if(i===3&&law.side===0&&f.trust>=4)return 'trust'
    return ''
  })
}
const yes=(f,k)=>votes(f,k).filter(Boolean).length
const missing=(f,k)=>orders[k].needs.filter(a=>!discovered(f,a)).map(a=>needs[a])
const canVote=(f,k)=>missing(f,k).length?'First '+missing(f,k).join(' and ')+'.':yes(f,k)<3?'Need three wards.':''
const ruler=f=>mandate(f)>=3?1:-1
const closed=f=>f.due||f.dispute
function confidence(c,second){
  const f=c.f, side=ruler(f), number=side===1?mandate(f):5-mandate(f)
  f.vote=side
  if(second){
    f.recall=true
    c.mark('recall','Overturned a government on a second confidence vote')
    c.log('The member for the Tail leans over to change the ribbon round the bell. In the gallery one of the compositors has begun to cry. “Only had the set of big capitals. Now we’ll have to do it all over again.”')
  }
  c.mark(side>0?'ord':'vetch',side>0?'Held the Sounding for the old rescue service':'Brought down the rescue ministry')
  c.xp('guile',3)
  c.log(party(side)+' carries the house, '+number+' to '+(5-number)+'.\n\n'+
    (side>0?'Ord puts both his big fists on the rail and keeps them there as long as the cheering lasts. His knuckles go perfectly white. “Grand,” he says at last. “Now if one of you will be so good as to spare me a hand with this coat.” A dozen of them reach out at once.':'Vetch lifts the speaker’s mallet uncertainly. She has been in the habit of hearing it brought down against her. Out of sight of the old ministry she gives it three little experimental taps against the wood. Deep under the pier the feet answer.'))
  if(!second){
    record(c,'writ')
    c.log('Three orders before the house. Each needs three votes. Look at any bill to see how to win them. Under the pier, a hatch opens at the Lettered Coast.')
  }
}
function table(c,add,k){
  const f=c.f,j=orders[k], backs=votes(f,k)
  add('pass'+k,j.name,{group:'Call the division',hours:2,disabled:canVote(f,k),hint:'Permanent. '+j.note},()=>{
    f.law[j.topic]=k
    f.bill=''
    c.mark(k,j.name)
    c.xp('heart',2)
    if(k==='charge')c.give('pressDie')
    c.log(j.pass)
  })
  add('leave','Take the bill off the table',{group:'Call the division',hours:0,hint:'All signatures stay on file.'},()=>{
    f.bill=''
    c.log('The speaker caps her pen and looks down from a considerable height. “What else have you brought me?”')
  })
  for(const [i,[name]] of wards.entries()){
    if(backs[i])continue
    const file=j.files[i]
    const hint=file?'An upheld report on “'+files[file].name+'” also wins this vote.':''
    const free=(i===0&&c.done('bar:charter'))||(i===1&&c.done('library:nursery'))||(i===2&&c.done('sail:accord'))||
      (i===3&&c.done('silk:union'))||(i===4&&c.done('host:peace'))
    add('canvass'+i,'Collect signatures in '+name,{group:'Bring in another vote',cost:free?{}:{coin:3},hours:free?1:3,
      hint:(free?'Your reputation gets you a hearing. ':'Hire canvassers for this bill. ')+hint},()=>{
      f.petition[k]??=[]
      f.petition[k].push(i)
      c.xp(i===0?'lore':'heart')
      c.log([
        'At every counting house you submit to having your signatures counted over again. The last young man does it with his eyes closed, feeling the ridges of the ink.',
        'The names go down in the order of the rooms in the houses. The people of Heron have sat through too many meetings to let a speaker call them out of that order.',
        'You have to make your speech twenty times, each time to a slightly different audience bobbing about in a tender just out of earshot.',
        'The cook reads it into the pipe under the range. A lot of little voices come back. She puts down a print of her thumb in the gravy.',
        'The bell of the Tail is well balanced. The little weight of the paper and the ink, hung on a cord round the tongue, makes it chime once.'
      ][i])
    })
  }
}
export function chamber(c,add){
  const f=c.f
  if(!f.vote){
    add('vote','Take the confidence vote',{group:gavels,disabled:closed(f)?'Wait for replies and clear any injunction.':f.issues.length!==3?'Publish three issues first.':'',
      hint:party(ruler(f))+' would win. Zero favours the sitting captain.'},()=>confidence(c,false))
    return
  }
  if(f.bill){table(c,add,f.bill);return}
  if(!f.recall&&!f.final&&ruler(f)!==f.vote&&!closed(f)){
    add('again','Force a second confidence vote',{group:gavels,hint:'Replace '+party(f.vote)+' with '+party(-f.vote)+'. Once only. Existing laws stand.'},()=>confidence(c,true))
  }
  for(const [k,j] of Object.entries(orders)){
    if(f.law[j.topic])continue
    add('bill'+k,j.name+' · '+yes(f,k)+'/5',{hours:0,group:matters[claims.indexOf(j.topic)],hint:j.note},()=>{
      f.bill=k
      c.log('You pull out the bench with both hands and stand on the seat. “'+j.name+'.” The lamps go down and somebody passes a paper along the bench. It has the names of the members on it and the price of cheese.')
    })
  }
  if(rows(f)===3&&passed(f)&&!f.final){
    add('constitution','Ratify the new settlement',{group:gavels,hours:2,disabled:closed(f)?'Clear the current edition first.':'',
      hint:'Make '+party(f.vote)+'’s government permanent. Further editions can still be sold.'},()=>settlement(c,false))
    if(f.law.land==='deeds'&&f.law.sile==='charge'){
      add('commune','Give the benches back to the wards',{group:gavels,hours:2,disabled:closed(f)?'Clear the current edition first.':'',
        hint:'Dissolve the ministry. The five wards will rotate the chair, one per day.'},()=>settlement(c,true))
    }
  }
  if(f.final==='wards'&&f.gift!==c.day){
    const i=(c.day-f.first)%5, gift=['ink','cloth','fish','bread','iron'][i]
    add('chair','Ask '+wards[i][0]+' for supplies',{group:'Chair of the day',hint:'Once today. Get 3 '+gift+'.'},()=>{
      f.gift=c.day
      c.give(gift,3)
      c.log(wards[i][2]+' You carry three parcels back through the crowd to the press.')
    })
  }
  if(f.law.land==='rent'&&f.rent!==c.day)add('rents','Print today’s rent sheet',{group:gavels,hours:1,hint:'Earn six coin.'},()=>{
    f.rent=c.day
    c.give('coin',6)
    c.log('The figures have gone up again. The agent borrows your pen to circle a green door on the map and leaves six coin under a brass weight.')
  })
}
function settlement(c,commune){
  const f=c.f
  f.final=commune?'wards':party(f.vote)
  f.first=c.day
  c.mark('settlement','Settled the government of the Sounding')
  c.mark(commune?'wards':f.vote>0?'captaincy':'fleetRule',commune?'Gave the chair to the five wards':'Ratified the ministry of '+party(f.vote))
  c.give('gem',2)
  c.xp('heart',3)
  c.log((commune?
    'The speaker has misunderstood the terms. She has had the chair made in five parts and delivered to the separate wards. The first meeting of the new constitution is entirely taken up with the search for the left arm. It is found in the kitchen serving as a trivet. In the afternoon the doors are thrown open. Anybody with something to say has the floor.':
    f.vote>0?'Ord takes off his coat to show the seams, each one patched with sailcloth from the lost fleet. He says he will keep faith with the living as long as he can still get it on. The tailor in the gallery begins to laugh. One by one even the members opposite join in.':'Marin Vetch, First Speaker for the Sounding, brings a large green door with her on the morning of the oath. She stands it on its end between the benches and waits for the first person willing to walk through. It is a small boy in one of the Captain’s boots.')+
    '\n\n'+orders[f.law.land].effect+' '+orders[f.law.sile].effect+' '+(f.rescue?f.rescue:orders.close.effect)+
    '\n\nThey return your subscriptions in a velvet bag. The bottom two pieces scratch glass.')
  spoils(c,commune)
}
export function chamberScene(c){
  const f=c.f
  if(!f.vote)return leaning(f.seats)+'. Positive and zero vote Ord. '+(f.issues.length<3?'Publish three editions of the Little Gull to call the house.':'The members are waiting for the confidence vote.')
  if(f.bill){
    const k=f.bill,j=orders[k],v=votes(f,k)
    return j.name+'. '+j.note+'\n\n'+wards.map(([label],i)=>label+' · '+(v[i]||'against')).join(' / ')+
      '. '+yes(f,k)+'/3 needed. '+canVote(f,k)+' Each ward against can be won by petition. Trust 4 wins Kitchens for independent bills.'
  }
  return (f.final?'Settlement · '+f.final+'. ':party(f.vote)+' holds office. '+leaning(f.seats)+'. Three wards pass a bill. ')+
    (measures(f).length?'Outstanding · '+measures(f).map(k=>matters[claims.indexOf(k)]).join(', ')+'. ':'')+
    (f.law.road==='open'&&!f.rescue?'Run the rescue under the pier at the Lettered Coast. ':'')+
    claims.filter(t=>f.law[t]).map(t=>orders[f.law[t]].effect).join(' ')
}

// Three parties on the road. Programme a brake on the model, commit the whole
// strip at once in real water. Each move costs one of five teeth on the strip.
const craft=[
  ['pilot',2,'Pilots','Pilots take one pressure off each later boat.','A boat with windows in the bottom, every pilot in it lying flat on her stomach, watching the drowned road go by.'],
  ['hands',3,'Riggers','Riggers open a wider vent, worth 5 instead of 3.','Two men hang by their knees from the moving rope to adjust the stopcock. Their caps land one after the other at your feet.'],
  ['school',4,'Children','A heavy school boat full of sleeping children.','The little girl with the brass horn has got her breath back. The note she blows has the force of a great bird rising out of your hands.']
]
const initial=f=>(f.law.sile==='immunity'?1:3)
function brake(f){
  const taken=[false,false,false]
  let load=initial(f),peak=load
  for(const n of f.teeth){
    if(n===3)load=Math.max(0,load-(taken[1]?5:3))
    else{
      load+=craft[n][1]-Number(taken[0])
      taken[n]=true
      peak=Math.max(peak,load)
    }
  }
  return {load,peak,taken}
}
export function belowScene(c){
  const f=c.f
  if(f.rescue)return f.rescue
  if(f.law.road!=='open')return 'The drum will run out of music before it runs out of feet.'
  const {load,peak}=brake(f)
  return 'Programme the return on a five-tooth strip. Select all three boats, in any order. A vent uses a tooth. Keep the peak at or below 6 or the shops will flood. Starting pressure '+initial(f)+'. The model can be reset for free.\n\n'+
    (f.teeth.map(n=>craft[n]?.[2]||'Vent').join(' → ')||'Empty strip')+' · '+f.teeth.length+'/5 · pressure '+load+' · peak '+peak+'.'
}
export function below(c,add){
  const f=c.f
  if(f.law.land==='iron'&&f.iron!==c.day)add('metal','Melt down the spent shoes',{group:'The iron watch',hint:'Two iron each day.'},()=>{
    f.iron=c.day
    c.give('iron',2)
    c.log('As the shoes melt the worn tracks of the faces run together. You pour two bars while the soles of your feet are still humming.')
  })
  if(f.law.road==='close')add('ride','Go with the guard to the Ninth Borough',{group:'Outer guard'},()=>{
    c.move('brass')
    c.log('A shuttered coach takes the line through the foundries. Each time you look out through the slits you can see the feet going on ahead.')
  })
  if(f.law.road!=='open'||f.rescue)return
  const {peak,taken}=brake(f)
  if(f.teeth.length<5&&!taken.every(Boolean)){
    for(const [i,[,value,name,hint]] of craft.entries())if(!taken[i])add('boat'+i,'Bring up · '+name,{group:atSea,hours:0,hint:'+'+(value-Number(taken[0]))+' pressure. '+hint},()=>{
      f.teeth.push(i)
      c.log('A boat no bigger than the first joint of a finger floats into the catch box. '+belowScene(c))
    })
    add('vent','Vent the race',{group:atSea,hours:0,hint:'Release '+(taken[1]?5:3)+' pressure.'},()=>{
      f.teeth.push(3)
      c.log('Blue water spills on the table. The little boats hang back till you shut the valve.')
    })
  }
  if(f.teeth.length)add('reset','Reset the model',{group:atSea,hours:0},()=>{
    f.teeth=[]
    c.log('You lift the strip clear and shake the water off. Three little boats are waiting at the far end.')
  })
  if(taken.every(Boolean)){
    const flood=peak>6
    add('rescue','Commit the strip and run the rescue',{group:atSea,hours:3,hint:flood?'All three arrive. Lose the lower shops and 2 trust.':'All three arrive safely. The shops stand. Earn a gem.'},()=>{
      f.rescue=flood?'The whole company of the drowned is home. The shops lie in a bright, wet heap at the foot of the pier.':'The drowned are home. Above the water on the brickwork the new high mark just touches the sill of the print shop.'
      c.mark(flood?'broken':'brake',flood?'Brought the boats home through the shops':'Saved the boats and the shops')
      if(flood)f.trust=Math.max(0,f.trust-2)
      else c.give('gem')
      c.xp('craft',3)
      c.log('The feet leave the little yellow houses and go down into the water. For a moment there is only the sound of a dog barking in an upper room. Then the water comes the other way.\n\n'+f.teeth.map(n=>craft[n]?.[4]||'A solid column of salt spray goes straight up in the air.').join('\n\n')+'\n\n'+f.rescue)
    })
  }
}
export function tasks(c){
  const f=c.f
  if(!f.vote||f.final)return ''
  if(f.law.road==='open'&&!f.rescue)return 'Run the rescue below the pier at the Lettered Coast.'
  return rows(f)===3?'Ratify the settlement in Parliament.':'Parliament of the Sounding · '+rows(f)+'/3 bills passed. Follow leads at the Little Gull.'
}
