import {current,parties,law,support,clamp,name} from './board.mjs'

// The party holding a district chooses its traveler. A completed story
// lets that person come without a political sponsor. Neither travelers
// nor the means used to help them are consumed on leaving. Ties, private
// gifts and experiences are per person, not per trip or per district.
const people=[
  {
    name:'Nel Barley',home:'ruin',skill:'blade',merit:'a watchman who laid down his pike',
    begin:'The watchman is thirteen months out of uniform. He has the habit of slowing to let a smaller man come up beside him. His left hand is a little higher than the right as if he were leading a horse. “I’m going up to the Keep,” he says. “I was to bring back a horse. I haven’t got the horse.”',
    aim:'Travel three ordinary roads. Then go to Saint Orra’s Keep.',
    ear:'I was under the animal when it went over. One boy trying to pull me out with two fingers in the loop of my belt. He got the breeches off me at the knees. I crawled clear in my shirt. When they came looking for somebody to blame it was the boy’s name I put forward.',
    recognition:'I’ve walked with a soldier before. You move your hand up a little on this side when we go through a gate. You know where the edge of the shield would be.',
    background:'siege',
    skillCheck:c=>c.done('pilgrim:panel')||c.done('lists:truce')||c.job==='ward',
    aid:'Admit the toll escort to the stable',
    evidence:'Black Wednesday, a sword master’s truce or a shield-bearer can get him heard.',
    question:'Two hooks on a post just outside the stable. On the upper one, a saddle. On the lower one a pair of brown breeches, recovered from the scene and washed and folded by someone who took great care with even the smallest things. The boy is now master of the stable. He wants to know whose story will go up on the post.',
    offer:'Pay for the horse yourself',
    cost:{coin:8},
    paid:'You hear the weight of the money go into the bowl. The master looks at it for a long time. “It was a breeding mare,” he says at last. Nel goes on paying for the foals.',
    skillLine:'The officer sends the company out into the yard to watch the two men put the saddle over a fence and demonstrate the accident. There is a moment when the master has Nel by the belt. Everybody waits. He lets go.',
    wait:'Wait with Nel after the changing of the guard',
    patient:'You spend two watches in the stall. At dusk the stable master’s son comes in and asks Nel to do a trick with the end of a halter. He’s seen it done a hundred times. “He’s my sister’s boy,” says Nel. When the master comes in Nel stays on his knees and goes on doing the trick.',
    after:'He goes home with the breeches under one arm. He walks as fast as you do now. His left hand is at his side.'
  },
  {
    name:'Aday',home:'still',skill:'heart',merit:'a young bearer of the empty litter',
    begin:'Aday puts a bundle of old clothes under one end of a stretcher so it will ride like a person. “If I come up to Stillwater with it empty,” she explains, “someone will get on.”',
    aim:'Gain Heart on two outside turns, or restore health twice. Then go to Stillwater.',
    ear:'My brother died on a stretcher. There was a little gap between the bearers, a minute or two in which no one touched the poles. The doctors say a great deal about his lung. I remember the little gap.',
    recognition:'They say you stood up at their wedding and sang the whole service for the pair of them together. I’d like you to sing something as we walk. You can tell where a man stops to get a breath.',
    background:'court',
    skillCheck:c=>c.done('after:house')||c.done('library:hospice')||c.job==='hand',
    aid:'Ask the river doctors to take the poles',
    evidence:'A house among the dead, the hospice case or a surgeon’s mate can find the doctor.',
    question:'At Stillwater she opens up the bedding. In the old shirt, a row of small holes where the doctor’s lancet went in. “I thought I could take him the rest of the way like this,” she says. “I kept all his things.”',
    offer:'Hire two of the night crew',
    cost:{pgTaper:2},
    paid:'The bearers come down to the water in their white gowns. The tallest of them is humming a little. Aday hums too, getting the tune from him.',
    skillLine:'The old man at the hospital recognizes the shirt and shows her how each of the holes was made. When she hands him the end of the forward pole he takes it without a word.',
    wait:'Take the other end across yourself',
    patient:'There is a long shallow place in the river where you can feel the marks of the old carts. Each time you lift a foot you test the weight against your shoulder. At the far side she counts slowly to three and you both put the stretcher down.',
    after:'Aday lays the shirt out to dry. A man you can’t see on the far side of it shakes out the sleeves.'
  },
  {
    name:'Pollen',home:'orchard',skill:'wild',merit:'a tenant who lost a field to the weather',
    begin:'The first week after her tenancy ran out she got up at the usual hour and walked down to the gate with a basket. “The new man lets me have the windfalls,” she says. “But he shakes the trees at night so they’re on his side in the morning.”',
    aim:'Finish two outside turns richer in food, timber or herbs. Then go to the Yearwood.',
    ear:'When my grandmother died in a poorhouse they sent us her wedding dress. She went in with a strong cloth skirt. It must have belonged to someone else. I wore it. It was my wedding too, you see.',
    recognition:'I know how the ground looks when the grain has gone over. I’ve been known to lay my cheek against it and wait to hear somebody coming up from underneath.',
    background:'field',
    skillCheck:c=>c.done('core:home')||c.done('pilgrim:servants')||c.job==='field',
    aid:'Bring the woodcutters to the boundary',
    evidence:'The woodcutters at home, a joint lease or a gleaner can move the fence.',
    question:'The gatepost is still alive. Above Pollen’s head the first little pear of the spring. On the far side of the gate another branch bears a great load of yellow fruit. The new man stands there in a wet shirt, balancing a mattock on his foot.',
    offer:'Plant a tree on this side of the gate',
    cost:{wood:2,herb:1},
    paid:'You take a cutting and bind it to a little stake. Pollen has chosen the spot very carefully. On this side it is always a good month for planting.',
    skillLine:'The old line of the hedge is quite clear under the grass. The men move the fence back the width of an arm. The tree stands with its feet on common ground.',
    wait:'Join Pollen on the early watch',
    patient:'You hear him come out at the turn of the night. The two of you take hold of a branch on your own side and shake back. There is a long silence. In the morning there are three neat piles on the ground, one for each of the children at home.',
    after:'She stands at the line and throws an overripe pear. It breaks exactly in half on the top of the post.'
  },
  {
    name:'Lench',home:'brass',skill:'craft',merit:'a barrel maker with an empty sleeve',
    begin:'When Lench lost his right hand the trade society offered to give him its accounts to keep. Then someone asked if he could add. “Why would they think I could?” he says. “I’m a barrel maker. Come with me to the foundry.”',
    aim:'Earn Craft in two outside turns. Then go to the Ninth Borough.',
    ear:'I remember the foreman on his hands and knees. There was a ring I was very fond of. I was sure I’d had it on that morning. It was at home all the time, under the pillow.',
    recognition:'I’ve heard about that vise you made the old man. The trick would be to get something I could swing out of the way with my knee.',
    background:'mill',
    skillCheck:c=>c.done('engineer:sow')||c.done('silk:union')||c.job==='join',
    aid:'Use a treadle from the powered shops',
    evidence:'The great oat, a mill union or a joiner knows about foot levers.',
    question:'The first test goes well enough until the hoop comes loose and the staves fall out in a little fan on the floor. Three of the men watching bend down to gather them. Lench makes them stand up again.',
    offer:'Buy the iron clamp',
    cost:{iron:1},
    paid:'He has you take a strip of cloth round the iron so his arm won’t stick to it in winter. At the first attempt the hoop goes on and stays. At the second he makes you go and stand outside.',
    skillLine:'The step where he can put his whole weight on the lever comes just as the timber gives. He makes the first barrel, head and all, in an hour. The second takes him half the afternoon. The wood has to be just right.',
    wait:'Hold the hoop while he learns with his knee',
    patient:'There are bruises on both knees when you finish. He sleeps with his feet up and in the morning makes another barrel while you mend the first. The other men come in to see and he asks them to roll it out into the light.',
    after:'The first thing he does with the week’s pay is buy a shaving mirror and have his hair cut. “Accounts,” he says, and spits.'
  },
  {
    name:'Alis',home:'glass',skill:'lore',merit:'the first person brought up in your religion',
    begin:'Alis walks up and takes your arm as though you have known one another for years. “Maya thinks I ought to learn your rule directly from you. I’ve always known it, of course. What I want to see is how you remember it when you’re busy.”',
    aim:'Earn Lore outside hospice work or do something worthy of a new deed on two turns. Then go to the Glass Marches.',
    ear:'When I was seven I thought the rule was something that had happened in your house, and if I was very good I could make it happen again. Then I thought I had to be very bad first. I gave it a real try.',
    recognition:'If the world is as small as it looks on your old maps, why should it be necessary to have the same rule in every part of it?',
    background:'chart',
    skillCheck:c=>c.done('shrine:church')||c.job==='oath'||c.done('shrine:heretic'),
    aid:'Teach her to take a different oath',
    evidence:'A constitution, a defense of dissent or a witness can release her from inherited promises.',
    question:'Beneath the reflections in the glass Alis opens her hands to show you something. There are little dents in her palms. “I was told a person could hold on tight enough to keep from losing their faith.”',
    offer:'Make her a new copy in her own words',
    cost:{ink:1},
    paid:'It takes most of the horn of ink. In several places there is a line drawn straight through the text. On the very last page she has put her name.',
    skillLine:'The words come out in an order you have never used yourself. She takes an easy breath between each of them. Your own name is left out of it.',
    wait:'Walk to the end of the glass with her',
    patient:'At the end of the glass there is a bank full of blackberries. The two of you eat until you could not put another one in your mouth. When you turn to come back Alis wants to know which part of the rule has to do with picking fruit.',
    after:'She keeps your arm all the way home. Just once, where the road goes through the fields, she walks a little ahead.'
  }
]
const ties=f=>f.visitor===null?null:f.friends[f.visitor]
const alive=f=>f.visitor!==null
const sponsored=(f,v=ties(f))=>v&&f.towns[v.where].chair===f.visitor
const aid=[
  ['guard','sight','warrant'],['vigor','spirit','endow'],['haul','wild','glean'],['focus','craft','printing'],['speech','lore','word']
]
const cap=i=>i===0?3:2
function job(c,i){
  const [key,special,act]=aid[i],f=c.f,v=f.friends[i]
  return {[key]:key==='vigor'?5:1,[special]:Number(law(f,act))+Number(!!v?.end)}
}
export function following(c) {
  const f=c.f
  if(alive(f)&&!f.paused&&(sponsored(f)||ties(f).end))return job(c,f.visitor)
}
const boost=(c,i)=>Object.entries(job(c,i)).filter(([,n])=>n).map(([k,n])=>'+'+n+' '+k).join(', ')
const earned=(c,prev,skill)=>c.state.xp[skill]>prev.xp[skill]
function meets(c,a,prev,i){
  switch(i){
    case 0:return a.id.startsWith('go:')
    case 1:return earned(c,prev,'heart')||c.hp>prev.hp
    case 2:return Object.keys(c.state.bag).some(k=>(prev.bag[k]||0)<c.state.bag[k]&&c.items[k]?.tags.some(t=>['food','wood','herb'].includes(t)))
    case 3:return earned(c,prev,'craft')
    case 4:return earned(c,prev,'lore')||Object.keys(c.state.marks).length>Object.keys(prev.marks).length
  }
}
// One helper per player. Ordinary work matters, even after their party
// loses control. Losing the seat suspends the mechanical help until the
// person has an independent reason to come back.
export function travel(c,a,prev){
  const f=c.f,i=f.visitor
  if(!alive(f)||a.id.startsWith('pilgrim:'))return
  const v=ties(f)
  if(v.end||v.acts>=cap(i)||!meets(c,a,prev,i))return
  v.acts++
  const p=people[i]
  if(v.acts===1)c.log(p.name+' · “'+(p.background===c.past?p.recognition:p.ear)+'”')
  if(v.acts===cap(i))c.log(p.name+' is ready for '+c.place(p.home).name+'.')
}
export function company(c){
  const f=c.f
  if(!alive(f))return
  const i=f.visitor,v=ties(f),p=people[i]
  return p.name+' from '+name(v.where)+' · '+(v.end||sponsored(f)?boost(c,i):'chair lost, no district aid')+'. '+(v.end?'Independent.':v.acts===cap(i)?'Go to '+c.place(p.home).name+'. '+p.question:p.aim+' ('+v.acts+'/'+cap(i)+')')
}
function join(c,i) {
  const f=c.f,p=people[i]
  f.visitor=i
  const old=f.friends[i]
  if(!old){
    f.friends[i]={acts:0,end:'',where:c.at}
    c.log(p.begin+'\n\n'+company(c))
  } else {
    if(!old.end)old.where=c.at
    c.log(p.name+' is waiting at the end of the lane. '+company(c))
  }
}
export function bring(c,add) {
  const f=c.f,d=current(c),group='Fellow travelers'
  if(!alive(f)) {
    if(!d||f.door!=='home')return
    const i=d.chair,p=people[i]
    if(f.friends[i]?.end)return
    add('companion','Walk with '+p.name,{group,hours:0,disabled:d.fed||d.peace||d.worker===i?'':'Give relief, protect or serve this party first',hint:parties[i]+' send '+p.merit+'. '+boost(c,i)+'. '+p.aim+' Finish the journey to keep this help through a change of delegate.'},()=>join(c,i))
    return
  }
  const i=f.visitor,p=people[i],v=ties(f)
  if(f.chat){
    add('enough','Walk on together',{group,hours:0},()=>{f.chat=false;c.log('You both put your weight against the road again.')})
    add('send','See '+p.name+' home',{group,hours:0,hint:'Lose their help. Progress stays. Completed journeys can be renewed at the hospice.'},()=>{
      f.visitor=null;f.chat=false
      c.log(p.name+' gets a lift on a cart going back to the hospice. The space at your side stays empty.')
    })
    if(!v.end&&d&&d.chair===i&&!sponsored(f)&&(d.fed||d.peace||d.worker===i))add('sponsor','Transfer the sponsorship to '+name(c.at),{group,hours:0,hint:'Restore '+boost(c,i)+'.'},()=>{
      v.where=c.at
      c.log('The new name is written in a blank across the old one. '+company(c))
    })
    if(!v.end&&v.acts>=cap(i)&&p.home===c.at){
      function finish(key,line) {
        v.end=key;f.chat=false
        c.mark('friend'+i,'Walked with '+p.name)
        c.xp(p.skill,3)
        const h=f.towns[v.where]
        if(key==='wage')h.want=clamp(h.want-2)
        if(key==='ally')support(h,i,2)
        if(key==='wait')h.fear=clamp(h.fear-2)
        c.log(line+'\n\n'+p.after+' '+p.name+' can now travel independently. '+boost(c,i)+'. Meet again at the Hospice of the Lower Bar.')
      }
      add('wage',p.offer,{group,cost:p.cost,hint:'Reduce want by two back home.'},()=>finish('wage',p.paid))
      add('ally',p.aid,{group,hours:2,hint:'Two more hearths for '+parties[i]+'. '+p.evidence,disabled:p.skillCheck(c)?'':p.evidence},()=>finish('ally',p.skillLine))
      add('patient',p.wait,{group,hours:c.rank('heart')>=4?4:8,hint:'Stay until the work is done. Reduce fear by two at home. Heart 4 saves four hours.'},()=>finish('wait',p.patient))
    }
  } else if(f.door||c.at==='pgHouse'||p.home===c.at||f.pack)add('speak','Talk to '+p.name,{group,hours:0,hint:company(c)},()=>{
    f.chat=true;c.log('“'+p.ear+'”\n\n'+company(c))
  })
}
export function invite(c,add) {
  const f=c.f
  if(alive(f))return
  people.forEach((p,i)=>{
    if(f.friends[i]?.end)add('rejoin'+i,'Ask '+p.name+' to walk again',{group:'Fellow travelers',hours:0,hint:boost(c,i)},()=>join(c,i))
  })
}
