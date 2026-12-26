import {keys,name,jobs,hands,awake,ready,trust,friend,weather,cap,cooks,tally,meals,fuel,settled,addHeat,notice,thaw,frost,describeCrew,budget,watchText,win} from './base.mjs'

const gear={
  wall:['Bank the hull in snow',{},'−1 heat lost every watch.','You cut the drift into bricks, staggering the joints. With the last one in place the sound of the wind drops to a whisper.'],
  trap:['Build a tide trap',{scrap:2},'Gather during gales. Extra catch by hand.','The mouths point both ways, one upstream and one down. When the sea changes its mind you’ll get the fish that change theirs too.'],
  quilt:['Line the bunks',{canvas:2},'−1 heat lost. High stove can settle strikes.','You sew yourself inside the lining and have to be got out again. It is, at any rate, very warm.'],
  brick:['Face the firebox',{scrap:3},'+1 heat per block.','The good firebricks from the galley still smell of burnt sugar.'],
  tank:['Fit an accumulator',{scrap:4},'Heat capacity 32 instead of 20.','Pipes run through a great mass of lamp salt in a copper bath. When you put a hand on it you can feel the heat going in like a long intake of breath.'],
  scope:['Rebuild the horizon glass',{scrap:2},'Take bearings and send heat in the observatory.','You put the telescope back together. There is an extra piece in the case, a cone of transparent amber with a deep black point. Up close the point is swarming with specks of light.'],
  runner:['Make a wide sledge',{scrap:3,canvas:1},'Carry five more goods. Fast on marked ice.','You put two of the church benches on runners. All the way up and down the beach in practice you can hear marbles rolling about in the poor box.'],
  insulated:['Stitch a sealskin coat',{canvas:2,grub:2},'−1 warmth cost on every crossing.','You rub fish fat into the seams. The whole effect is of being on very close terms with a herring.'],
}
const nouns={blocks:'blocks',heat:'heat',scrap:'scrap',canvas:'sailcloth',grub:'food'}
export const needs=(f,cost)=>Object.keys(cost).filter(k=>f[k]<cost[k]).map(k=>(cost[k]-f[k])+' '+nouns[k]).join(', ')
export const price=cost=>Object.entries(cost).map(([k,n])=>n+' '+nouns[k]).join(', ')
export const spend=(f,cost)=>{for(const [k,n] of Object.entries(cost)) f[k]-=n}
const heatHint=f=>'Burn one block by hand for '+cooks(f)+' heat. Automatic heating happens at the watch change.'
const nextPage={
  hearth:['Stove & stores','Heat, food, work the shore and bring in supplies.'],
  crew:['Watch bill','Assign hands and talk privately.'],
  yard:['Workshop','Improve shelter, sledge and rescue boat.'],
  table:['Mess meeting','Hear petitions and settle the future of the wreck.'],
  ice:['Sledge party','Pack heat and choose a companion.'],
  stars:['Observatory','Read the night sky and open a line.'],
}
export function menu(c,add) {
  const f=c.f
  for(const [id,[label,hint]] of Object.entries(nextPage)){
    if(id===f.page) continue
    if(id==='stars'&&!f.scope)continue
    add('page'+id,label+(id==='table'&&f.dispute?' (!)':''),{group:'The Oatcake',hours:0,hint},()=>{
      f.page=id; f.person=''; f.sky=''
      c.log(hint)
    })
  }
  if(f.page==='hearth') stove(c,add)
  if(f.page==='crew') crew(c,add)
  if(f.page==='yard') yard(c,add)
  if(f.page==='table') table(c,add)
}
export function campText(c) {
  const f=c.f
  const urgent=f.dispute&&f.page!=='table'?' A mess meeting is waiting.':''
  let details=''
  if(f.page==='hearth') details='Each hand works three watches and rests one. Feed everyone on even watches. A shortage puts one person into amber sleep. Outside the beam, local time stops.'
  if(f.page==='crew'){
    const k=f.person
    details=k?hands[k].full+'. '+hands[k].trade+(f.crew[k].still?' In amber sleep.':' Trust '+f.crew[k].trust+'.'):'Three shifts without a break mean a watch in the bunk. At −2 trust a hand strikes. At +1 they’ll volunteer for a special errand. First at risk: '+(f.order.filter(k=>ready(f,k)).map(name).join(' → ')||'you')+'.'
  }
  if(f.page==='yard')details='Oatcake timbers '+f.ribs+' · lifeboat '+f.boat+'/3. '+(f.beam?'Beacon route open.':'The tower across the ice could guide a boat.')
  if(f.page==='table')details=f.dispute?troubles[f.dispute].title:outlook(f)
  return watchText(f)+'\n'+budget(f)+'\n'+describeCrew(f)+(details?'\n\n'+details:'')+urgent
}
function stove(c,add){
  const f=c.f, group='Stove'
  add('stoke','Stoke by hand',{group,hours:0,hint:heatHint(f),disabled:!f.blocks?'Need a block':f.heat===cap(f)?'Already full':''},()=>{
    fuel(f,-1);addHeat(f,cooks(f));c.log('You push the block through the little door with your heel. A line of sparks races up the flue.')
  })
  if(!settled(f)){
    for(const [id,label,hint] of [['off','Let the fire go out','Use stored heat only.'],['low','Bank for 3 heat','Spare the blocks.'],['high','Hold 10 heat','Quickly replenish the store.']]){
      if(f.oven===id) continue
      add('oven'+id,label,{group,hours:0,hint},()=>{f.oven=id;c.log('You move the pin on the draught regulator. '+hint)})
    }
    if(f.flue!=='tight') add('tight','Choke the flue',{group,hours:0,hint:'+1 per block. Three automatic blocks blow the pipe (−3 heat).'},()=>{
      f.flue='tight';c.log('You feel the heat come back into the room. A sooty feather curls out round the damper.')
    })
    if(f.soot||f.flue==='tight') add('sweep','Sweep and open the flue',{group},()=>{
      f.soot=0;f.flue='normal';c.log('You empty two good handfuls of soot into the inkpot.')
    })
  }
  add('shore','Work the tide line',{hours:2,group:'Stores',hint:'2 blocks, plus a scrap at flood.'},()=>{
    fuel(f,2)
    if(weather(f)==='tide')f.scrap++
    c.log(weather(f)==='tide'?'You haul up two blocks and the brass head of a boat hook.':'Two blocks’ worth of driftwood. Something has been gnawing the ends quite recently.')
  })
  const n=2+Number(f.trap)+Number(c.rank('wild')>=3)+Number(weather(f)==='tide')
  add('line','Fish from the hatch',{group:'Stores',hours:2,hint:n+' food. More at flood, with a trap or wild rank 3.'},()=>{
    meals(f,n);c.log('A tug, and another. You find a pocket of little fat fish just under your feet. '+n+' servings.')
  })
  if(f.ribs) add('strip','Strip a rib from the wreck',{group:'Stores',hours:2,hint:'2 scrap and 1 sailcloth. Shares timber with woodcutters.'},()=>{
    f.ribs--; f.scrap+=2; f.canvas++
    c.log('You drive the fastenings backwards through the wood and take another foot off the long grey sail.')
  })
  else add('spun','Comb the beach for cordage',{group:'Stores',hours:3,hint:'Recover 1 scrap and 1 sailcloth.'},()=>{
    f.scrap++;f.canvas++
    c.log('The wrack is full of tarred string. It takes hours of unpicking to get a square of serviceable canvas out of it.')
  })
  for(const [id,key,n] of [['oil','blocks',5],['wood','blocks',3],['bread','grub',3],['fish','grub',4],['iron','scrap',3],['cloth','canvas',3]]) if(c.has(id)) {
    add('give'+id,'Unpack '+c.item(id).name,{hours:0,group:'From your pack',cost:{[id]:1},hint:'Add '+n+' '+nouns[key]+' to the mess.'},()=>{
      f[key]+=n;c.log('You add '+n+' '+nouns[key]+' to the mess stores.')
    })
  }
  for(const [tag,key,n] of [['coal','blocks',5],['copper','scrap',4],['steel','scrap',5]]){
    const id=c.tagged(tag).find(x=>!c.item(x).slot)
    if(id)add('stock'+tag,'Use '+c.item(id).name,{group:'From your pack',cost:{[id]:1},hours:0,hint:'Add '+n+' '+nouns[key]+'.'},()=>{
      f[key]+=n;c.log('The mess accepts the whole parcel. You put '+n+' '+nouns[key]+' aside for later.')
    })
  }
  add('turn','Finish this watch',{hours:6-f.hour,group:'Stores',hint:'Let the crew work. Check the forecast and the next bill above.'},()=>{
    c.log('You lie down on your back with one hand on the deck. Even fast in the ice she has a little motion left.')
  })
}
function yard(c,add){
  const f=c.f
  for(const [id,[label,recipe,desc,text]] of Object.entries(gear)) if(!f[id]){
    const cost={...recipe}
    if(cost.scrap>1&&(c.rank('craft')>=3||friend(f,'oss')&&ready(f,'oss'))) cost.scrap--
    const missing=needs(f,cost)
    add('make'+id,label,{group:'Workshop',hours:2,hint:(price(cost)?price(cost)+'. ':'')+desc,disabled:missing?'Need '+missing:''},()=>{
      spend(f,cost);f[id]=true;c.xp('craft');c.log(text)
    })
  }
  if(!f.launch&&f.boat<3){
    const [label,cost,text]=[
      ['Free the launch',{blocks:2},'You run a hot chain round the boat. The ice opens with a sound like a big sheet being torn down the middle.'],
      ['Patch the bow',{scrap:3},'The hole is exactly the size of a dinner plate. You sacrifice a dinner plate.'],
      ['Rig a storm sail',{canvas:2},'The new sail bulges over the ice. The boat begins to creep south of her own accord. Find a safe line through the ice and call a meeting.'],
    ][f.boat]
    add('boat',label,{hours:3,group:'Lifeboat',hint:price(cost)+'. Open the route at the tower or western gulf.',disabled:needs(f,cost)},()=>{
      spend(f,cost);f.boat++;c.xp('craft');c.log(text)
    })
  }
  if(f.chip>=1&&!f.prism) add('prism','Polish the night prism',{group:'Workshop',hours:2,hint:'Use a flake of old sky. See through storms.'},()=>{
    f.prism=true;f.chip--;c.log('Put the thin edge to the eye. The snow is still falling but quite a long way behind the stars.')
  })
  if((f.copper||f.deep?.record==='burn')&&!f.auto) add('gear','Fit the tracking gear',{group:'Workshop',hours:2,hint:'Keep a star on the meridian through cloud. Open the automatic relay.'},()=>{
    f.auto=true;c.log('One tooth engages every hour. Once a day the little hemisphere turns clean over and you have to remember to duck.')
  })
}
function crew(c,add) {
  const f=c.f,k=f.person
  for(const x of keys) if(x!==k) add('see'+x,name(x)+(f.crew[x].still?' · amber':''),{group:'Bunks',hours:0,hint:hands[x].trade},()=>{
    f.person=x
    const h=f.crew[x]
    if(h.still)c.log('Inside, '+name(x)+' appears to be dreaming.')
    else if(!h.seen){h.seen=true;c.log(hands[x].intro)}
    else c.log(hands[x].full+'. '+hands[x].trade)
  })
  if(!k)return
  const h=f.crew[k],group=name(k)
  if(h.still){
    const heat=f.brick?4:6
    add('wake','Warm the amber bed',{group,hours:2,disabled:needs(f,{heat,grub:2}),hint:heat+' heat, 2 food. Restore the sleeper.'},()=>{
      f.heat-=heat;f.grub-=2;thaw(c,k)
    })
    if(c.has('herb'))add('brew','Use a bitter infusion',{group,cost:{herb:1},disabled:needs(f,{heat:2}),hint:'Use just 2 heat.'},()=>{
      f.heat-=2;thaw(c,k)
    })
    return
  }
  if(!settled(f)) {
    for(const [j,[label,hint]] of Object.entries(jobs)) if(j!==h.job) add('work'+j,label,{group:'New duty',hint,hours:0},()=>{
      h.job=j;c.log(name(k)+' moves a peg down the board. '+hint)
    })
    if(f.order.at(-1)!==k)add('safe','Give '+name(k)+' the warmest bunk',{group,hours:0,hint:'Last to freeze in a shortage.'},()=>{
      f.order=f.order.filter(x=>x!==k).concat(k)
      c.log('The bunk nearest the fire is the only one with a dry mattress.')
    })
  }
  if(h.talk<3) add('talk','Stay for a story',{group,hint:'First conversation gives 1 trust, or 2 at heart rank 3.'},()=>{
    if(!h.talk)trust(f,k,c.rank('heart')>=3?2:1)
    c.log(hands[k].talks[h.talk++]);c.xp('heart')
  })
  if(h.tired||h.trust<1) add('tea','Share your dinner',{group,hint:'2 food. Clear fatigue, restore low trust.',disabled:f.grub<2?'Need two servings':''},()=>{
    meals(f,-2);h.tired=0;if(h.trust<1)trust(f,k)
    c.log('You eat slowly from opposite sides of the plate. The two spoons come together in the middle.')
  })
  if(!settled(f)&&awake(f).length>1) add('sleep','Offer an amber berth',{group,disabled:h.trust<1?'Needs trust':'',hint:'Stop eating and working until thawed. Costs the unbroken watch award.'},()=>{
    frost(c,k,'You turn the stolen lamp on a willing hand.')
  })
  counsel(c,add,k)
}
function counsel(c,add,k){
  const f=c.f,h=f.crew[k]
  if(!friend(f,k)||h.secret) return
  const [label,text]={
    noll:['Ask about the blank line','“Leven, my eldest. Aboard the Saint Noon. They went off the slate on this very run. I put her down as a passenger every time I sail it. I get to think about bringing her home.” He draws a cross on the sledge map above the Split Tooth. “That’s where the last rocket went up.”'],
    rem:['Ask about the lower air','“Our sky is very thin at this end of the world. On a good night a kitchen fire in one country shows as a star in another. If I could take a sight at the Tooth and one on the open water, I could tell you how far away supper was.” She gives you a small dial. You can now read the correct setting for a pair of sights.'],
    bell:['Ask what happened to the spoons','“I sent them out. There’s a vessel somewhere off the west end. I saw them walking about on the underside. I said, here, you’ll be wanting these, and put them one by one through the fishing hole.” There are letters punched in the handles, one for each of her children.'],
    oss:['Ask what the beam costs','“The lamp is meant to cast away your last heat to the other end of the sky. Leaves the rest of you good as new, if a bit slow. The hard part is finding the same heat to put back into the same person. The keeper tried it on herself.”'],
  }[k]
  add('secret',label,{group:name(k)},()=>{
    h.secret=true;c.log(text)
    if(k==='rem')f.dial=true
  })
}
// A still hand cannot lay a charge, but the question returns on thawing.
// Matters remain available at the table, even after a relief boat comes.
const troubles={
  chart:{
    title:'Who changed the course?',at:2,people:['bell','noll'],
    issue:'Bell puts a chart on the table. She has been drying it over the stove. There are two courses on it now. The pencil line runs right up to the tower. Under it, in pale lemon juice, another line runs west of the berg that took your bow. “He knew,” she says. Noll takes his hat off.',
    choices:[
      ['take','Give Bell the ship’s books','Bell takes charge of supplies. Noll loses two trust.',{},['bell','bell','-noll','-noll'],'Noll unbuttons his coat and gives Bell the great iron key. “You might want the accounts for last year too.” He puts his hat on a beam where he won’t have to look at it.'],
      ['stand','Keep Noll in command','Noll gains trust. Bell loses two.',{},['noll','-bell','-bell'],'“All right,” Bell says. “My brother was on your daughter’s ship. If you planned on joining him you might have mentioned it at dinner.” She takes her bowl and eats facing the wall.'],
      ['chart','Produce the sounding book','Need the book from Split Tooth. Clear the charge.',{},['bell','noll','rem'],'You lay one chart on top of the other and hold them up to the light. Both courses are for the same day, one for the passage out and one for the return. It’s the whole island that moved. At the back of the book the sounding leads are getting shorter every year.'],
      ['admit','Have Noll read the manifest','Hear his confidence first. Bell and Noll can make peace.',{},['noll','bell'],'Noll reads the names including the one in the blank space. Bell stares at the table until he is finished. “You could put my Walter right under her,” she tells him. “Only don’t put down that he was a waiter. He’d been promoted.”'],
    ]
  },
  rations:{
    title:'The visitors under the floor',at:5,people:['bell'],
    issue:'The visitors have set a place for you. Through the clear ice you see a table exactly like yours, set for the same number, only the people round it are terribly thin. One has pushed an empty plate halfway up through the floor.',
    choices:[
      ['feast','Set a second table','Send 5 food. Invite them to the stove.',{grub:5},['bell','rem'],'The visitors eat slowly all at first, then as fast as they can. A man in the uniform of a steward holds up a spoon with a thistle on the handle. Bell begins to cry. There is a way through from the open gulf.'],
      ['trade','Ask for something in return','Trade 2 food for 2 scrap.',{grub:2},['noll','-bell'],'Two brass buttons come up through the floor. One bears the device of the Saint Noon, a sun in a pail of water. The other is from a kingdom you’ve never heard of.'],
      ['no','Shut the hatch','Reserve the stores. Bell loses trust.',{},['oss','-bell'],'You slide a chair over the hatch. The sound of somebody clearing plates goes on a long time after the light goes out.'],
    ]
  },
  theft:{
    title:'A wedding in the night',at:10,people:['oss','rem'],
    issue:'Oss has taken a whole jar of lamp salt and moulded a woman’s hand round his own. He says he is getting married. Rem has an objection. “He is joining himself to the keeper of the light, who is present in great dilution and quite unable to object.” He asks you to witness.',
    choices:[
      ['yes','Sign as witness','Spend 3 heat to set the hand. Oss gains two trust.',{heat:3},['oss','oss','-rem'],'You sign. Deep inside the mould something moves. A small silver ring comes slowly to the surface and drops off the end of a finger. Oss takes this as an answer.'],
      ['stop','Put the salt back','Recover 4 heat. Oss loses two trust.',{},['rem','-oss','-oss'],'He lets the salt go without a struggle. The stove burns blue. For a few minutes the cabin smells strongly of cedar, as if someone had opened a chest of clothes.'],
      ['letter','Send the vows up to the tower','Spend 1 sailcloth for a kite. Wait for an answer.',{canvas:1},['oss','rem'],'You write them in very small script. The letter goes up in the teeth of the wind. A bird catches the string and carries it out of sight.'],
    ]
  },
  case:{
    title:'The keeper answers',at:0,people:['oss'],
    issue:'When you return from the tower, the clay bird over the door opens its beak. “Oss? I don’t know how many times this thing will speak. I’ve had a long time to think about it. I want the house. The terrace with the quince tree. I want to be able to look up and see you at work through the window. I want Sundays to myself.” Oss stops breathing.',
    choices:[
      ['house','Start the house here','Contribute 3 scrap. The station gets a free crew vote.',{scrap:3},['oss','rem','bell'],'The first wall is scarcely knee high. Before it’s done Oss is standing behind it with his hands up round an imaginary window trying to see what she will see.'],
      ['tree','Find a terrace in Lorn','Offer 1 sailcloth for the deposit. A berth on the relief boat.',{canvas:1},['oss','noll'],'You draw a plan on the back of the chart. “We can get a place with two rooms,” says Oss, making a new line down the middle with his fingernail. “So she can have a door she can shut.”'],
    ]
  },
  name:{
    title:'A name for the new light',at:12,people:['rem'],
    issue:'Mother Rem wants to give up one of her names. She says you can have it, or the baby in the tower can have it, or it can be left in the mouth of the stove for any new star that might come this way. “It means the small hard bit in a plum. It meant something else before there were plums.”',
    choices:[
      ['wear','Take the name yourself','Receive the Stone of Summer.',{},['rem'],'It is a very small name and quite heavy. You carry it under your tongue when you need to remember a hot afternoon.'],
      ['baby','Give it to the baby','The nursery gets a guardian.',{},['bell','rem'],'The baby at the tower sleeps with a fist round the name. Rem stands guard with a spoon in case it gets swallowed.'],
      ['star','Give it to the stove','Store 8 heat and mark the camp for distant travellers.',{},['oss','rem'],'The name fits neatly in the bottom of the grate. At once you feel a great weight of sunlight on your back.'],
    ]
  },
}
// A player who went to the Seed before hearing the wedding petition can
// now call the keeper herself. Don't stage the old wedding to a ghost.
function petition(f){
  const d=troubles[f.dispute]
  if(f.dispute==='theft'&&f.woman)return {
    ...d,
    issue:'Oss has a silver ring on the table. He wants Rem to marry him in the tower tonight. “She agreed,” he says. “When?” asks Rem. “In the light. I held out my hand and she put a ring in it.” Rem examines the ring. “That is a washer out of a lamp.” Through the cabin window you can see the keeper pegging out her washing.',
    choices:[
      ['ask','Call her on the beam','Oss and Rem can ask her together.',{},['oss','rem'],'“Did I what?” She has a peg in her mouth. “No, that was to keep the stove from smoking. I’ll have to think about the other thing.” She takes down a sheet and begins to fold it, very carefully, all by herself.'],
      ['stop','Fit the washer in the stove','Recover 4 heat. Oss loses two trust.',{},['rem','-oss','-oss'],'The stove burns clear. Oss does not speak to you for the rest of the meal. As you clear the table he asks for a clean sheet of paper and a pencil.'],
    ],
  }
  if(f.dispute==='case'&&f.woman)return {...d,issue:'The keeper walks into the mess and hangs her wet coat over the clay bird. “I had a speech ready. I put it in there.” She looks at Oss. “I’ll have the house. The one with the quince tree. I want to be able to look up and see you working through the window. I want Sundays to myself.”'}
  if(f.dispute==='name'&&f.nurse)return {
    ...d,
    issue:d.issue.replace('the baby in the tower','the baby'),
    choices:d.choices.map(row=>row[0]!=='baby'?row:[...row.slice(0,5),f.people?'Rem writes the name on a spoon and sends it through the kitchen window. It comes back with two new teeth marks on the handle.':'In her basket by the stove the baby sleeps with a fist round the name. Rem stands guard with a spoon in case it gets swallowed.']),
  }
  return d
}
export function callMeeting(c){
  const f=c.f
  if(f.dispute)return
  for(const [id,d] of Object.entries(troubles)){
    if(f.watch<d.at||f.drama.includes(id)||!d.people.every(k=>ready(f,k)))continue
    if(id==='case'&&(!f.keeper||!f.drama.includes('theft')))continue
    if(id==='name'&&(!f.keeper||!f.scope))continue
    f.dispute=id
    notice(c,'At the mess table: '+d.title)
    return
  }
}
const voters=f=>awake(f).filter(k=>friend(f,k))
function ashore(c){
  c.f.shadowOnly=false
  trust(c.f,'noll',2)
  c.mark('ashore','Two shadows on the quay')
}
const outlook=f=>[
  'Ready to sign: '+(voters(f).map(name).join(', ')||'no one yet')+'. Earn trust in the bunks.',
  f.launch?'The packet runs again.':'For an early sailing: restore the lifeboat, find a channel, win two votes. At dawn the ferry needs only an awake crew.',
  f.station?'The new station has a permanent watch.':'For a station charter: survive till dawn, open the tower and tune two stars. Three signatures needed.',
].join(' ')
function table(c,add){
  const f=c.f,d=petition(f)
  if(d){
    const sleepers=d.people.filter(k=>!ready(f,k)).map(name)
    const hold=sleepers.length?'Thaw '+sleepers.join(' and ')+' first':''
    add('hear','Hear the petition',{group:'Mess meeting',hours:0,disabled:hold},()=>{f.heard=true;c.log(d.issue)})
    if(f.heard) for(const [id,label,hint,cost,changes,text] of d.choices) {
      const disabled=id==='chart'&&!f.soundings?'Find the sounding book':id==='admit'&&!f.crew.noll.secret?'Ask Noll about the blank line':needs(f,cost)
      add('vote'+id,label,{group:'Mess meeting',hint,disabled:hold||disabled},()=>{
        spend(f,cost)
        for(const v of changes) v.startsWith('-')?trust(f,v.slice(1),-1):trust(f,v)
        f.drama.push(f.dispute);f[f.dispute+'Choice']=id;f.dispute='';f.heard=false
        if(id==='trade')f.scrap+=2
        if(id==='stop')addHeat(f,4)
        if(id==='wear')c.give('winterStone')
        if(id==='star')addHeat(f,8)
        c.log(text);c.xp('heart',2)
        callMeeting(c)
      })
    }
  }
  if(f.logbook.length) add('record','Read the last eight entries',{hours:0,group:'Logbook'},()=>c.log(f.logbook.join('\n\n')))
  if(f.chartChoice&&f.chartChoice!=='chart'&&f.soundings&&!f.correction)add('amend','Amend the record',{group:'Logbook'},()=>{
    f.correction=true;trust(f,'bell',2);trust(f,'noll',2)
    c.log('You put the book from the Tooth on the table, open to last year’s soundings. Noll was on the right course all along. The ice has shifted miles. Bell and Noll make a little ceremony of attaching the correction to the log with a brass pin.')
  })
  const yes=voters(f).length+Number(f.caseChoice==='house')
  if(!f.launch)add('launch',win(f)?'Bring in the day ferry':'Run the channel before dawn',{group:'Relief',hours:3,
    hint:'End rationing and cold losses. Open a packet service. You can keep exploring with a relief crew.',
    disabled:awake(f).length<4?'Thaw every hand':win(f)?'':f.boat<3?'Finish the lifeboat':!f.beam&&!f.lane?'Find a route through the ice':voters(f).length<2?'Need two signatures':''},()=>{
    f.launch=win(f)?'day':'night'
    c.mark(f.launch==='day'?'ferry':'night','Opened the '+(win(f)?'day':'night')+' passage')
    c.give('coin',win(f)?12:22);c.xp('wild',3)
    c.log((win(f)?'The first ferry noses into the broken ice at noon. A man leans out with a long pole and thoughtfully tests the very patch on which you have been living.':'You sail close in to the white cliffs, past one dark opening after another. The third one smells of land. By the time the pilot boat comes up alongside you can see the smoke of the fires in the city.')+'\n\nOn the dock, after the embraces, everyone wants to know when you are going back. There are already passengers waiting. A second crew signs on to take over the housekeeping. The old one stays for one more trip.')
  })
  if(!f.station)add('station','Charter the winter station',{group:'Relief',hours:3,hint:'Set up the staffed stove. +3 heat per watch, end rationing and keep the lens on watch.',
    disabled:!win(f)?'Wait for the little sun':!f.beam?'Restore the tower':f.tuned.length<2?'Tune two stars':awake(f).length<4?'Thaw every hand':yes<3?'Need three signatures':''},()=>{
    f.station=true;c.mark('station','Put a light at the end of the world');c.give('winterSeal')
    c.log('A brass plate goes over the door. DISTRESSED TRAVELLERS PLEASE RING. You hear it almost at once. Three people on snowshoes with the most extraordinary long ears want to know the year. When you tell them, they look at one another and burst out laughing. “He said it would take us longer.”')
  })
  if(f.launch&&f.letter&&!f.reunion)add('land','Meet the family on the dock',{group:'Relief',hint:f.people?'The landing party is coming ashore.':'Meet by lamplight. You can still bring Leven home from the Open Gulf.'},()=>{
    f.reunion=true;f.shadowOnly=!f.people;c.mark('family','The full manifest');c.give('coin',8)
    if(f.people)ashore(c)
    c.log((f.people?'A woman with her father’s nose climbs down out of the boat. Noll waits to be introduced. Leven puts him over her shoulder and carries him three times round the quay.':'Noll has borrowed a white wall. He holds the letter up to the lamp. His daughter’s shadow comes out on the wall and embraces his. She has to bend down a little.')+'\n\nBell’s brother has sent five thistle spoons on a string. She stands at the gate with her arms full of children trying to find the right end to start from.')
  })
  if(f.shadowOnly&&f.people)add('land','Bring Noll down to the quay',{group:'Relief',hint:'Leven has come through the ice in person.'},()=>{
    ashore(c)
    c.log('Noll has gone back for the lamp. He sets it on the quay and holds up the letter as before. A pair of wet feet in stockings comes into the light.\n\n“'+(f.note?'Got your drawing':'You never wrote back')+',” Leven says.\n\nHe puts out one finger and touches the darn on her big toe. Then she has him over her shoulder and is carrying him round the quay. Behind them their shadows keep pace all the way to the steps.')
  })
}
