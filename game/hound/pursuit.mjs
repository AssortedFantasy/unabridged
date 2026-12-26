import {helped} from './caravan.mjs'
import {known} from './roads.mjs'

// The black road once carried a retreat. Every time an old stretch opens,
// the men who were walking along it that winter get a little closer to home.
const fronts=[
 ['vine','The terraces','The last owner of the house stands at the gate in her bathrobe with a pot of water off the boil. “If it was your son,” she says to the deputy, “would you want him kept out?”',
  'Reinforce the wine cellars','craft','wood','The shot comes through where the windows used to be. In the dark of the cellar a nursing mother lights a wick at the end of her braid. The children gather round her.',
  'pair:commons','The two families open their old smuggling ways to get the children out. Above them the land is being turned over in strips.'],
 ['court','The upriver batteries','Two dozen long guns are sighted on the same point on the road. A little smoke rises from a brazier at the feet of each gunner. The men are using it to warm their hands.',
  'Persuade the gunners to aim high','heart','coin','Each officer thinks he is the first man in the battery to offer you a chair. You drink enough tea to lose all feeling in your tongue. When the order comes, you can hear the balls pass high overhead.',
  'host:peace','Half the gunners are men you brought off the ridge alive. They are very good with elevations.'],
 ['quay','The barges','There is a sail in sight under the bridge. As you watch, a pitchfork sails out from behind it. One of the ferryman’s sons comes running up the bank, white as a sheet.',
  'Circle behind the looters','guile','oil','A thin glaze on the steps up from the river. By the time the first man falls over the last, you have the girl off the barge and a pole in her hands.',
  'heist:mercy','An old acquaintance in a glove has arranged for a considerable amount of stolen property to go missing again. There is a clear way through the crowd.'],
 ['woods','Royal hunting ground','A rope has been strung between two trees, head high for a horseman. Beyond it the doors of an old kennel stand open.',
  'Bring the loose hounds to heel','wild','fish','One great pale animal comes out to test your extended hand. Sail puts his head on his paws. The others come and sit with him, very quiet, tails thumping in the dust.',
  'pack:law','A long ragged howl sends the dogs out of the way of the horsemen. You are still hearing the high childish note at the end when darkness falls.'],
 ['pass','The breastworks','A drummer is standing on the lip of a ditch, looking down. His drum is being used to hold pressure on a wound. He is sixteen at the most.',
  'Hold the crossing alone','blade','iron','There are seven ways across a trench. You have time to remember three of them. The lad is out of the firing line when your nerve finally gives way.',
  'lists:commons','The pupils come down the path two abreast. At a word they present their long blunt training swords and the cavalry turns aside.'],
 ['ruin','Saint Orra’s light','The signal officer has put a blue lens in the tower lamp. Far off down the valley every farmhouse window answers in red.',
  'Correct the signal','lore','ink','You paint the glass until the blue is almost black. The farmer on the next ridge reads your message wrong. His wife takes one look, runs for the stable and rides all night to spread the word.',
  'words:graduate','A command that used to send the reserves into battle is now spoken in the voice of a man asking someone to carry him to bed.']
]
function active(f){return f.war && !f.battle && !f.end}
function safe(f){return Object.keys(f.rescue).length-f.harm}
const spent=f=>Object.values(f.rescue).filter(x=>x==='crossing').length
const tips='Every four hours the column takes a new position. You can work ahead. Failed rescues can be mended after the march.'
function plan(c){
  const f=c.f
  const line=(k,i)=>c.place(k).name+' · '+(f.rescue[i]==='late'?'wounded':f.rescue[i]==='crossing'?'held by travellers':f.rescue[i]?'safe':(i+1)*4-(c.hour-f.start)+'h')
  return fronts.map(([k],i)=>line(k,i)).join('\n')
}
export function report(c){
  const f=c.f
  if(!f.war)return helped(f)>=3?'Speak to the deputy at the Fox and Firkin when ready. The warrant starts a 24-hour retreat.':''
  if(active(f))return 'The last retreat. '+safe(f)+'/6 clear, '+f.harm+' late. Volunteers left: '+f.orders.length+'.\n'+plan(c)
  const wounded=f.harm?'\nCarry the wounded home from '+fronts.filter((_,i)=>f.rescue[i]==='late').map(([k])=>c.place(k).name).join(', ')+'. Or lay an unbroken road through their stops ending at the Fox.':''
  if(f.end)return {
    river:'A public road. Walk to the Fox for free from any stop with a witness.',
    child:'A child inherits the way. She waits for you at the Fox.',
    trees:'The regiments have planted a wood in the Yearwood.',
    king:'A quiet road. Draw a pension at the Fox each week.'
  }[f.end]+wounded
  return 'The army has arrived. Settle the account at the Fox.'+wounded
}
export function march(c,from,to){
  const f=c.f
  if(!active(f))return
  for(const [[k,label],i] of fronts.map((v,i)=>[v,i])){
    const when=f.start+4*(i+1)
    if(from>=when||to<when)continue
    if(!f.rescue[i]){
      if(f.orders.length){
        const id=f.orders.shift();f.rescue[i]='crossing'
        c.log('At '+c.place(k).name+', '+id+' keep the crossing open until the last of the wounded are clear.')
      }else{
        f.rescue[i]='late';f.harm++
        c.log(label+'. A stretcher has been left at the roadside with nobody beside it. You may yet bring them in after the march.')
      }
    }
  }
  if(to>=f.start+24){
    f.battle=true
    c.log('A file of men in the old scarlet comes slowly into Brackenford. They stop outside the Fox and Firkin when the dog barks. The deputy is the first to lay down her arms.')
  }
}
function save(c,i,reason,text){
  c.f.rescue[i]=reason;c.log(text);c.xp(fronts[i][4],2);c.give('houndMedal')
}
// A direct lift and a coach journey settle the same stretchers. The order
// of filing the warrant and bringing the last one in makes no difference.
function escorts(c){
  const f=c.f
  if(f.end&&!f.harm&&!spent(f))c.mark('escorts','No one left by the road')
}
function home(c,i){
  const f=c.f
  f.rescue[i]='mended';f.harm--;c.xp('heart',2)
  c.log([
    'A woman has put her best tablecloth under him to keep the soil out of the wound. At the last turn in the path you look back. She is still at the gate in her bathrobe.',
    'While you lower him past the guns he whistles the signal for a ceasefire. A long way upriver, another battery answers.',
    'You pole the last barge across. Its passenger insists on getting out a penny for the fare. His fingers won’t close. You hold his hand around it all the way over.',
    'The kennelman has sent out three dogs to keep her warm. They take turns riding on her chest until you get her down to the green.',
    'The boy asks who carried his drum away. You take him up the road to find it. The man in the next bed at the Fox has been keeping it for him.',
    'You sling the lamp through the crook of your elbow to leave both hands free. Along the valley the farmhouse lights go out one by one behind you.'
  ][i])
  if(!f.harm){
    c.mark('stretcher','Brought the last of the wounded home')
    c.log('At the Fox the deputy takes down the list from the door. Sail waits until she has folded it away before he gets up.')
    escorts(c)
  }
}
export function stretchers(c,add,p){
  const f=c.f
  if(!f.battle||!f.harm)return
  const waiting=f.road.map(({k})=>fronts.findIndex(([stop])=>stop===k)).filter(i=>f.rescue[i]==='late')
  const places=waiting.map(i=>c.place(fronts[i][0]).name)
  const disabled=f.guest!=null?'Let your passenger off to fold back the seats.':
    !waiting.length?'Lay a road from a wounded person’s stop.':
    p.joints.includes(false)?'A stretcher cannot cross a gap.':
    f.road.at(-1).k!=='inn'?'Finish at the Fox and Firkin.':''
  add('litter','Drive the stretcher wagon to the Fox',{group:'The last retreat',hours:2,disabled,
    hint:'One continuous road. No tolls. '+(places.length?'Pick up at '+places.join(', ')+'.':'Visit any of the wounded in your journal.')},()=>{
    c.log('You fold the seats flat. A little ring in the floor lifts out of its socket and the coach settles very gently into the grass. Somebody has done all this before.')
    for(const i of waiting)home(c,i)
    f.home='inn';c.move('inn')
    if(waiting.length>=3)c.mark('wagon','Three or more stretchers on one road')
    if(waiting.length===fronts.length){
      c.log('They ask the drummer to call the roll. He has no drum, so he beats time on the roof of the coach with the flat of his hand.\n\nSix names. Six answers.\n\nFrom somewhere deep in the Yearwood there comes the sound of seven hundred men knocking on wood.')
      c.mark('roll','Answered all six names on one journey')
    }
  })
}
export function pursuit(c,add){
  const f=c.f
  if(helped(f)<3)return
  const group='The last retreat'
  if(c.at==='inn'&&!f.war){
    if(!f.asked)add('warrant','Look at the deputy’s warrant',{group,hours:0},()=>{
      f.asked=1
      c.log('“The black road, lately wearing the shape of a dog.”\n\nThe deputy is seventeen. There is a darning needle where the feather should go in her hat. She shows you how her father’s name has been scraped off the warrant to make room for hers.\n\n“Seven years ago our army got cut off. They were walking home on the road the night it turned. They still are. It’s the King’s order that they never get here.”')
    })
    else add('begin','Bring the last retreat home',{group,hours:0,hint:'Start a 24h march. Help at the Red Cantons, Last Court, Orr Ferry, Hartwood, Drovers’ Road and Saint Orra’s Keep. Your passengers can cover gaps.'},()=>{
      f.war=1;f.start=c.hour
      f.orders=Object.entries(f.people).filter(([,n])=>n===1).map(([i])=>['the sign painters','the old men','the river people','the volunteers','the mothers','the stallholders','the bell ringers'][i])
      c.log('She takes off the hat. A strip of pink scalp shows where the band has rubbed off her hair. “I want my father to come home.”\n\nSail’s fur stands on end and you hear the drumbeat of a regiment on the road. '+tips+' You have '+f.orders.length+' parties of volunteers who will take the first crossings you miss.')
    })
    return
  }
  if(!f.war)return
  if(active(f)){
    const i=fronts.findIndex(([k])=>c.at===k)
    if(i===-1||f.rescue[i])return
    const [k,label,desc,task,skill,goods,text,friend,special]=fronts[i]
    const share=known(c,k)||c.done(friend)
    const cut=c.rank(skill)>=4
    const n=goods==='coin'?6:goods==='wood'?2:1
    add('rescue'+i,task,{group:label,cost:cut?{}:{[goods]:n},hours:cut?0:1,hint:desc+' Rank 4 '+skill+' saves time and supplies.'},()=>save(c,i,'work',text))
    if(share)add('ally'+i,'Call in a favour',{group:label,hours:0,hint:c.done(friend)?'Ask someone whose life you changed.':'Your witness can lead the way.'},()=>{
      save(c,i,'ally',c.done(friend)?special:'Sail knows someone here. You follow his nose down into a cellar. A family shares the last of its provisions with the column and no one is left behind.')
    })
    add('force'+i,'Get them clear by main force',{group:label,hours:2,hint:'Take up to 5 damage. No supplies needed.'},()=>{
      c.hurt(Math.max(1,5-c.trait('might')))
      save(c,i,'blood','You get as many as you can under your shoulders and drag them up the bank. Three people come running down from the road to help with the load.')
    })
    return
  }
  const i=fronts.findIndex(([k])=>c.at===k)
  if(i!==-1&&f.rescue[i]==='late')add('mend'+i,'Carry the wounded home',{group,hours:c.state.gear.mount?2:6,hint:'Spend six hours on foot or two with a good mount.'},()=>home(c,i))
  if(f.end||c.at!=='inn')return
  if(!f.talk)add('talk','Find the deputy’s father',{group,hours:0},()=>{
    f.talk=1
    c.log('He is sitting on the bottom step of the stairs. Sail is trying to make himself small enough to fit in his lap.\n\n“I started with thirty-five men in a cart behind me,” he says. “Every time the dog stopped they took another of the boys out. You can’t expect him to do that again.”\n\nThe deputy takes the darning needle out of her hat. Her father holds his cuff out for her to mend. It takes him a moment to look up and see how tall she is.')
  })
  if(!f.talk)return
  function ending(id,label,title,desc,hint,disabled){
    add(id,label,{group,hours:1,hint,disabled},()=>{
      f.end=id;c.log(desc);c.mark(id,title);c.give('houndHeart')
      escorts(c)
    })
  }
  ending('king','Return the warrant to the Crown','The long pension',
    'The deputy puts on the hat. Her father stands to attention in what remains of his boots. The orders have been obeyed. No army has come home. Just the men.\n\nThe first week’s pension is waiting for you at the Fox. In the space for the name of the veteran someone has written “The black road”.',
    'Accept a weekly pension. Your private roads remain yours.')
  ending('child','Give the road to the deputy','The little road',
    'You fold the warrant into a paper boat. The deputy tries it in a puddle by the well and bites the corner of her lip because it really does sail.\n\nThe girl who slept in her uniform for seven years gets to be seventeen again. Sail follows her home in the shape of a small black puppy.',
    'She will teach you to cross without ink. Requires all wounded safely home.',f.harm?'Still missing: '+fronts.filter((_,i)=>f.rescue[i]==='late').map(([k])=>c.place(k).name).join(', '):'')
  ending('river','Declare the road common land','Wherever they please',
    'The road forks. One branch leads to the kitchen door of every house you have ever passed without knocking. There are a great many of them.\n\nThe first travellers come from over the sea, a woman and her little boy with a bag of laundry between them. None of you dare speak until they are by.',
    'Walk instantly to the Fox from any stop with a witness. Requires 6 scents and 3 people settled on the road.',f.scent.length<6||Object.values(f.people).filter(n=>n===2).length<3?'Need six scents and three road settlements.':'')
  ending('trees','Give the regiments the Yearwood','An acre apiece',
    'They set their pikes point down and wait. It takes a long time for a tree to put down roots. Fortunately in the Yearwood you can just walk a little way to your left.\n\nAt dusk seven hundred men come back to the camp, arms full of apples, with a dog asleep in the empty cart.',
    'Harvest at the Yearwood and carry seven roads. Requires all seven parties settled.',helped(f)<7?'Find all the passengers.':'')
}
