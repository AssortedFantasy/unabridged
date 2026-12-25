import {parties,faces,places,name,compact,current,clamp,members,law,support,rollText,districts} from './board.mjs'
import {docket,needed,voteStatus} from './debate.mjs'

const rites=[
  ['Stand at the dawn reading','The congregation assembles at a drum beat, each household in order of distance from the pass. The chaplain has spent all night in a sickroom. He puts the book down on the wrong page and reads instead the reward for finding a lost mare. A woman in the back puts up her hand. She knows where the mare is.'],
  ['Help carry the empty litter','After supper two of you take the front poles, two the back. At a yard thick with nettles someone pulls a cloth off a window. You stand there in the smell of nettles waiting to be told if the mother will come. It takes three people to get her down the stairs.'],
  ['Give a day to the smallest plot','You work first at the edge where the frost bites deepest. The owner stands a little away from you, naming her sons. You pull up something soft and rotten and are afraid for a moment she is going to ask you to put it back.'],
  ['Take a place at the Thursday table','Before the vote Nelly passes out paper and everyone writes a number on it. The numbers are added together and divided by the number of workers in the room. “That,” says Nelly, “is what it costs to keep a child.” There is a longer silence than you have heard at any church.'],
  ['Read the new rule at supper','Someone takes you to task about a small point in the second paragraph. Someone else takes the opposite view. You open your mouth and discover that the matter is settled. Maya is at the gate with letters from three other houses.']
]
const foodLines=[
  'The first through the line is the schoolmaster. He waits at the end with two bowls and his hat on. He has a pupil too ashamed to come in.',
  'You learn quickly which of the men who come up to the table need the bread broken into the soup. There is no way of earning a set of teeth here.',
  'A woman asks to have her portion weighed. Then she divides it very carefully into three and eats the smallest right there, with her eyes closed.',
  'The girl with the red pail comes back twice. The second time she looks you in the eye. You put a little extra in and she skips all the way down the lane.'
]
const patrolLines=[
  'You walk home with a dyer’s apprentice who has been called out in the street three times this week. He tells you the name of the woman he means to marry. It is a great secret.',
  'The patrolman wants to know where you’ve come from. You tell him. While you talk, the cart rattles through behind you and turns into the yard.',
  'A cord stretched across a dark doorway. You lower the lantern to show it to the man behind you. Together you spend the night watching the door.',
  'A girl in a man’s boots falls asleep in the corner of the gate house. Every time she slips her elbows off the table someone puts a hand under her head.'
]
const pleas=[
  '“We’ve instructions from the steward. But I’m on the list for a cottage myself.”',
  '“You needn’t think six little gods can manage without help. We have eight sick, and two of the bearers are sick.”',
  '“My father never put his hand to a paper all his life. Give me a little earth.”',
  '“If I go back on a promise I’ll lose my place in the shop. Tell them you’ve seen how we live here.”',
  '“Maya says ask for everything in writing. Did you teach her that?”'
]
export function wardScene(c) {
  const f=c.f,d=current(c)
  if(!d||!f.door)return
  if(f.door==='pledge')return name(c.at)+' · '+parties[d.chair]+' · '+pleas[d.chair]+'\n\n'+docket(f).issue+'. '+voteStatus(f)+' '+f.shifts+' commissions. Once secured a pledge holds for this vote even if the delegate changes.'
  if(f.door==='work')return compact(f,c.at)+'. '+f.shifts+' commissions. Each improvement lasts. An oven or patrol reduces want or fear at each vote. A school halves the weight of visits from neighboring parties, increases Thursday influence and counts toward the public record.'
  if(f.door==='voices')return 'You may volunteer with any tradition once here per term. Your hosts campaign until the next election. Their influence increases by five, enough to bring two hearths across if the ward is fed and protected. You can take part without adopting a creed.'
  return rollText(c,c.at)+' '+f.shifts+' commissions left.'
}
const menu=(c,add,k,label,hint='')=>add('door'+k,label,{group:'Road wards',hours:0,hint},()=>{
  c.f.door=k;c.log(wardScene(c)||'You leave the tenants in possession of the room.')
})
function publicWorks(c,add) {
  const f=c.f,d=current(c)
  const effort=needed(f)
  const builds=[
    ['kitchen','Set up the common oven',{pgBoard:Math.max(1,3-Number(law(f,'cottages'))-Number(c.rank('craft')>=4)),pgTaper:1},'A fire on Saturday with room to bake the entire street’s dough. It’s the free use of the heat after baking that makes the difference. They start drying mushrooms, then shirts.','Craft 4 and a cottage law each save a board.'],
    ['school','Keep a school',{pgPage:c.rank('lore')>=4?1:2,pgTaper:law(f,'common')?1:2},'The first teacher is a fourteen-year-old from the comptroller’s office. Her mother sits in the front so that the big boys won’t put her off. The second week her mother begins to learn too.','Lore 4 saves a sheet. A second teacher saves a light.'],
    ['watch','Endow the night patrol',law(f,'warrant')?{pgTaper:2}:{pgTaper:2,iron:1},'The clerk reads out the oath. One man, already sworn, gets up to ask if he is expected to arrest his own children. There is a long discussion.','Watch warrants save iron.']
  ]
  for(const [k,label,cost,text,hint] of builds)if(!d[k])add('build'+k,label,{group:'Common works',cost,hours:4,disabled:effort,hint:'One commission. '+hint},()=>{
    f.shifts--; d[k]=true
    if(k==='kitchen')d.fed=true
    if(k==='watch')d.peace=true
    c.xp(k==='school'?'lore':'craft',2);c.log(text)
    if(d.kitchen&&d.school&&d.watch)c.mark('estate','Furnished a district with three public works')
  })
  if(d.school&&!f.lessons.includes(c.at))add('lessons','Teach a child to read the pay book',{group:'Common works',hours:3,hint:'Once per school. Gain two witness sheets, a lesson in Lore and a Thursday vote.'},()=>{
    f.lessons.push(c.at);support(d,3)
    c.xp('lore',3);c.give('pgPage',2)
    c.log('When the girl comes to the line marked breakage she reads it over, then fetches a pencil to add up the figures in the margin. You go home with two statements in a good legible hand.')
  })
}
function promise(c,add) {
  const f=c.f,d=current(c),j=d.chair
  const easy=d.fed&&d.peace || d.worker===j || c.rank('heart')+Math.min(2,c.trait('speech'))>=5
  const argument=c.rank('lore')>=4||c.done(districts[c.at][6])
  for(const i of [0,1]){
    const [,label,hint]=docket(f).bills[i]
    const have=needed(f)
    function win(text) {
      d.voice=i;f.shifts--;f.door='home'
      c.log(text+' The pledge holds until the vote. '+voteStatus(f))
    }
    add('agree'+i,'Ask for '+label,{group:'Seek a pledge',disabled:have||(!easy&&!argument?'Qualify by service, standing or argument.':''),cost:easy?{}:{pgPage:1},hint:'One commission. Serve their party, feed and protect the ward, or reach Heart + Speech 5 (max 2 Speech). Lore 4 or a local deed with a sheet also works. '+hint},()=>{
      c.xp(easy?'heart':'lore',2)
      win(pleas[j]+' The delegate puts a cross under the words you’ve circled.')
    })
    add('buy'+i,'Pay for '+label,{group:'Private terms',cost:{coin:6},disabled:have,hint:'One commission. Cover a delegate’s rent privately. Raises fear and creates a debt to answer at the hospice.'},()=>{
      f.faults.push(['bribe',c.at,f.term]);d.fear=clamp(d.fear+1)
      win('It is exactly the sum on the rent demand. You tuck the two together between the leaves of a prayer book. The landlord is waiting on the stairs. He says he hopes you’ll be back before the next vote.')
    })
  }
}
export function ward(c,add) {
  const f=c.f,d=current(c)
  if(!d||!f.joined)return
  if(!f.door) {
    menu(c,add,'home','Visit '+name(c.at),compact(f,c.at)+' · relief, worship and district politics')
    return
  }
  menu(c,add,'','Leave the meeting')
  if(f.door!=='home'){
    menu(c,add,'home','Return to the district')
    if(f.door==='pledge')promise(c,add)
    if(f.door==='work')publicWorks(c,add)
    if(f.door==='voices')for(const i of members(f)){
      const [label,text]=rites[i]
      add('serve'+i,label,{group:parties[i],hours:i===2?6:3,disabled:needed(f),hint:'One commission. Move a hearth to '+parties[i]+' and rally them this term. Receive a local gift.'},()=>{
        f.shifts--;d.worker=i;support(d,i)
        const k=['pgRice','pgSalve','pgLoaf','pgPage','pgTaper'][i]
        c.give(k);c.xp(['blade','heart','wild','lore','guile'][i],2)
        c.log(text+' The gift today is '+c.item(k).name+'.');f.door='home'
      })
    }
    return
  }
  const group='Common relief'
  if(!d.fed) {
    const n=c.rank('heart')>=4||d.kitchen?1:2
    add('relief','Serve a public meal',{group,cost:{pgLoaf:n},hours:2,hint:'−2 want. Heart 4 or an oven saves a ration. Once per term. No commission.'},()=>{
      d.fed=true;d.want=clamp(d.want-2);c.xp('heart',2);c.log(c.pick(foodLines))
    })
    add('advance','Borrow against next harvest',{group,hours:1,hint:'−2 want and feed for this term. A point each of want and fear returns at the vote.'},()=>{
      d.fed=true;d.loan=1;d.want=clamp(d.want-2);c.log('The carrier has come with eight sacks, a writer and a man who makes a mark on each door. The ink is brown. It won’t wash off in rain.')
    })
  }
  if(!d.peace){
    const free=c.rank('heart')>=5||c.trait('sight')>=2||d.watch||c.done('pilgrim:ridge')
    add('escort','Walk people home',{group,cost:free?{}:{pgTaper:1},hours:3,hint:'−2 fear and protect this term. Heart 5, Sight 2, patrol or Winter Burials saves a light.'},()=>{
      d.peace=true;d.fear=clamp(d.fear-2);c.xp('heart');c.log(c.pick(patrolLines))
    })
    if(c.rank('blade')>=2||c.has('knife'))add('raid','Drive the collectors off',{group,hours:1,hint:'Set fear to zero and protect the ward. Kneelers gain a hearth. Risk 4 health and take responsibility for an injury at the hospice.'},()=>{
      c.hurt(4);d.fear=0;d.peace=true;support(d,0);f.faults.push(['raid',c.at,f.term])
      c.log('You hear a crack. For a moment you think you’ve broken your own wrist. A collector is down on his knees in the lane, holding his hand between his legs. Someone shouts for his sister and you hear a wild cheer go up behind you.')
    })
  }
  if(c.at==='vine'&&law(f,'glean')&&f.glean!==f.term)add('stubble','Go behind the reapers',{group,hours:2,hint:'Two rations each term.'},()=>{
    f.glean=f.term;c.give('pgLoaf',2);c.log('At the gate two children take your sheaf away and replace it with a little wheaten bundle tied with straw.')
  })
  if(d.worker===-1)menu(c,add,'voices','Spend a day with a tradition…')
  if(d.voice===-1)menu(c,add,'pledge','Seek a pledge…',voteStatus(f))
  menu(c,add,'work','Build or visit common works…')
}
