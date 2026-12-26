// Eight vernacular parts. Record one observation of each kind by following
// real changes to the player's world. No new observations during editing.
import {cast} from './blocking.mjs'
export const kind=['journey','earnings','expense','bruise','long pause','lesson','waiting','matinée']
const preferred=[5,4,2,3,1,6]
const tools=['playhouseRuler','playhousePillow','playhouseNet','playhouseGuard','playhousePurse','playhouseBarometer']
export const luggage={
  playhouseRuler:{name:'Bishop’s rule',slot:'tool',tags:'wood tool',traits:{craft:2,focus:1},desc:'The first inch is worn away by an immense amount of practice.'},
  playhousePillow:{name:'Bear’s cheek',slot:'head',tags:'fur bedding',traits:{warmth:3,vigor:5},desc:'A hollow with one warm side.'},
  playhouseNet:{name:'String bag for money',slot:'offhand',tags:'fiber tool',traits:{haul:3,luck:1},desc:'The meshes are larger than a coin. You can admire one all the way to the ground.'},
  playhouseGuard:{name:'Aunt’s best bloomers',slot:'body',tags:'cloth garment',traits:{guard:2,fire:3},desc:'Stout white drilling. Long enough to tuck into the boots.'},
  playhousePurse:{name:'Waiter’s wallet',slot:'charm',tags:'leather',traits:{guile:1,speech:2},desc:'The velvety inside is worn smooth by generations of thumbs.'},
  playhouseBarometer:{name:'King’s glass',slot:'tool',tags:'glass instrument',traits:{rain:3,sail:2,sight:1},desc:'Predicts the last three hours of weather with touching accuracy.'}
}
const lines=[
 [
   'You can stand inside a door for as long as you like and still arrive late.',
   'There was a time when I could have mistaken that for a collection.',
   'I once spent a penny on a nail to hang up my other coat. For the life of me I can’t recall which coat.',
   'There. That looks like the first letter of my mother’s name.',
   'When I lie down I try to think up a reason for getting up. It’s a dangerous game.',
   'I should like to be present at the exact point at which you cease to be a beginner.',
   'Let us have a minute. And if you’re not using the rest of the hour I’ll have that too.',
   'That man in the front row has been coming to see me since we were both very small.'
 ],[
   'I know this place. It has the smell of something that went on ahead of us.',
   'Give it to me just long enough to get a good picture of myself on it.',
   'I could have got you a better one. I know a place where they grow wild.',
   'It’s perfectly all right to make a little noise about it.',
   'In my village we put our ear to the ground and wait for the small animals to get up first.',
   'A very small claw. A great deal of practice.',
   'Almost. Nearly. Just there. Did you feel the earth turn?',
   'From the back you look as if your mouth is somewhere in the middle of your shoulders.'
 ],[
   'I always know when a horse is expecting me. The whole road seems to be holding its breath.',
   'Listen. It sounds as if there are pieces of it missing.',
   'I’ll go on ahead. I want to see how far it rolls when it thinks it’s got away.',
   'Did you know you put your hand out for me just then?',
   'Let’s leave a note under the door saying which of us went to sleep first.',
   'I’d like you to do that again. Turn round. I want to get it the right way about.',
   'At home this was the hour at which we practised for the arrival of our guests.',
   'Do you ever get the feeling there’s a great deal of space behind you and no chair?'
 ],[
   'You go to the door and look pleasant. I’ll see to the hinges.',
   'Fill both pockets. If we have to run it’s as well to be properly balanced.',
   'Worth it for the look on your face. Worth it twice over for the change in theirs.',
   'I can make you an exact copy to wear when this one has worn off.',
   'It took me a long time to learn to turn over without taking the safety out.',
   'The other end goes in the mouth. The very last thing you should do is put it in the mouth.',
   'You’re on the right side of the door. I wonder which of us knew that first.',
   'I wouldn’t do it again in those trousers. I know what they cost.'
 ],[
   'There’s bound to be a door round the back. There always is for people like us.',
   'Half a moment. I want to write down what you did with your eyes when you counted it.',
   'They’re still waiting. Always look round to see what they do with their hands after you’ve paid.',
   'Most of the time a piece of clean tablecloth will do it.',
   'Wake me up for breakfast. I’d like it nice and early. Before I start the work of being hungry.',
   'There’s a knack to looking as if you’re doing it entirely for your own pleasure.',
   'At home, this would be the point at which I offered you more water.',
   'I counted everyone coming in and I counted everyone going out. There’s a seat missing.'
 ],[
   'A man may walk right out of his own country. A cloud can only change shape.',
   'I wonder who’s on the back of the small ones now.',
   'They used to bring me the bill at the end of the year. Small wonder I’m still frightened of snow.',
   'I recommend a cold bath. Try a very small one to begin with, in a little cup.',
   'I heard you breathing quite a long way off. It sounded at first like someone trying to get home.',
   'Will that work on a person who has been under water for some time?',
   'The weather held. I shall write today down on the inside of my crown.',
   'There was a little pool of light just behind your head. I thought at first it was the shore.'
 ]
]
const faces=[
 ['Inch by inch','Peal holds up the rule, level with your shoulder. “You’ve grown,” he says. He holds it up to his own. “So have I.”'],
 ['The long sleep','The bear rolls over and goes back to sleep in front of the empty house. In the morning there is a dent the shape of your cheek in the bolster.'],
 ['Something I spent','Fee goes after the penny. She’s back in fifteen minutes with a string bag, one wet stocking and the address of a girl who collects things made of copper.'],
 ['The paper wound','Aunt takes down the drawing of your bruise. “I was hoping,” she says, “to be able to mend one for a change.” You let her have a go.'],
 ['The double wage','Dan puts the pay down on the table. He shoves it across to you and you shove it back to him. It is some time before either of you realises this is all there is of the play.'],
 ['One hour fine','The King has waited an hour for you to arrive at precisely this point in the story. The least you can do is give him another minute. When you do it stops raining inside the house.']
]
const atTheDoor=[
 '“I shall require one small favour,” says Peal. “The first time you do a thing well, would you be so good as to look surprised? Otherwise I may miss it.”',
 '“How do you do with the hands?” asks the bear. “I see where you keep them when you’re talking. It’s going from place to place on the other two that bothers me.”',
 '“You know when you buy something,” says Fee, “and there’s a bit where you’ve got the thing and you’ve still got the money? Could we do that bit very slowly?”',
 'Aunt folds a clean handkerchief into a pad. “Which side do you fall on, as a rule? No, dear, don’t trouble to show me.”',
 'Dan puts on his cuffs inside out. “I want to get a good view of the money coming towards us for a change.”',
 '“I used to have a fellow to do this for me,” says the King. “He went in procession while I stayed at home. I’d go early to get a good place at the window.”'
]
const afterReading=[
 'Peal writes CAN DO IT in the margin. “The part I haven’t got yet,” he says, “is you the day before, when you couldn’t.”',
 'The bear puts your boots neatly together at the side of the bed. There’s a long pause. “We seem to have left out the best part.”',
 'Fee holds an imaginary penny between finger and thumb. “Look. I’ve still got it.” She looks at you over the top of it. “I thought I’d be more pleased.”',
 'Aunt slips the clean pad back up her sleeve. “A very dull part for a handkerchief,” she says with considerable satisfaction.',
 'Dan waits at the stage door with his hands behind his back. After a minute you realise you’re both waiting for the other one to tip.',
 '“How soon after I stop being you,” asks the King, “do I have to start being me?” You take your time about undoing the laces.'
]
const tones=[0,2,1,2,1,2,0,1]
export const roadState=()=>({tour:null,casting:false,books:{},costumes:0,selectBook:-1})
export const ready=c=>c.f.ship||c.f.done[3]&&c.done('stage:rescue')
const viewName=(i)=>cast[i]+' · '+faces[i][0]
const chosen=t=>t.fold.map(i=>t.seen[i])
export function record(c,a,before){
  const t=c.f.tour
  if(!t||a.module==='playhouse'||t.fold.length>=3||c.hp<=0)return
  const old=before.bag.coin||0,change=c.count('coin')-old,elapsed=c.hour-before.hour
  const where=c.place(c.at).name
  const put=(i,phrase,reply)=>{
    if(!t.fold.includes(i))t.seen[i]={i,where,what:phrase,reply}
  }
  if(c.at!==before.at)put(0,'From '+c.place(before.at).name+' to '+where,'Do I look any different from the other side?')
  if(change>0)put(1,where+' · received '+change+' coin','Count it. There ought to be '+change+'.')
  if(change<0)put(2,where+' · paid '+(-change)+' coin','If I let go of it now I’ll never see it again.')
  if(c.injury(before))put(3,where+' · lost '+c.injury(before)+' health','I can feel my own heart through my skin.')
  if(elapsed>=4)put(4,where+' · '+elapsed+' hours passed','How long was I away?')
  const skill=Object.keys(before.xp).find(k=>c.state.xp[k]>before.xp[k])
  if(skill)put(5,where+' · studied '+skill,'Look. I can do it without thinking now.')
  if(a.id==='wait')put(6,where+' · an hour of waiting','Nothing happened. I was here the whole time.')
  if(a.module==='stage'&&a.id.startsWith('stage:play')&&before.flags.stage?.live)put(7,where+' · '+a.label,'I’d like you to tell me exactly what you saw.')
}
const summary=t=>'Understudy · '+viewName(t.id)+' · '+t.fold.length+'/3 scenes. Favourite moment · '+kind[preferred[t.id]]+'.'
export function travelNote(c){
  const t=c.f.tour
  if(!t)return
  return summary(t)+' '+(t.fold.length===3?'Finish the play at the Yacht in Lorn.':'Edit the notebook away from the inn, green and market. Try travel, payment, injury, gaining experience, a long rest, waiting or performing.')
}
const sources=c=>{
  const s=c.state.flags.stage
  return [s?.play,...(s?.shelf||[])].filter(x=>x?.source==='original'&&!x.study)
}
export function face(c){
  const f=c.f,t=f.tour
  if(f.casting)return 'The company want to learn the part of you. Invite one to follow you and write three scenes from what you do. Including their favourite moment earns a personal gift. You can also lend them a handwritten play from the Borrowed Ladder.'
  if(!t||!t.open)return
  return summary(t)+'\n\n'+(t.model?'Using alternate speeches from '+t.model.name+'. ':'')+'The latest moment of each kind replaces the last unselected one. Chosen moments are safe.\n\n'+chosen(t).map((p,k)=>(k+1)+'. '+p.what+' · '+lines[t.id][p.i]).join('\n')
}
function finish(c,t){
  const f=c.f,i=t.id
  const book={source:'original',study:true,name:faces[i][0],town:'free',setting:'At the stage door of the Yacht. In your boots, '+cast[i]+'.',roles:[c.name||'Traveller',cast[i]],text:[],directions:[],cuts:[0,0,0]}
  chosen(t).forEach((p,k)=>{
    book.directions.push(p.what)
    book.text.push(t.model?.text[k*2]||[tones[p.i],p.reply],[(p.i+i)%3,lines[i][p.i]])
  })
  f.books[i]=book
  c.log(book.name+'\n\n'+book.text.map(([_,s],j)=>(j%2?'':'['+book.directions[j/2]+']\n')+book.roles[j%2]+' — '+s).join('\n'))
  if(t.fold.includes(preferred[i])){
    c.log(faces[i][1])
    if(!(f.costumes&1<<i)){
      f.costumes|=1<<i;c.give(tools[i]);c.xp('heart',2)
      c.mark('part'+i,'Taught '+cast[i]+' the part of you')
    }
    if(i===3)c.heal(4)
  }else c.log(afterReading[i])
  if(f.costumes===63)c.mark('understudy','Let all six passengers play you')
  f.tour=null
}
export function appoint(c,add){
  const f=c.f
  cast.forEach((s,i)=>add('learn'+i,viewName(i)+(f.costumes&1<<i?' ✓':''),{hours:0,hint:'Favourite · '+kind[preferred[i]]+'. '+luggage[tools[i]].name+'.'},()=>{
    f.casting=false
    f.tour={id:i,seen:{},fold:[],open:true,model:null}
    c.log(atTheDoor[i])
  }))
  add('noStudy','Back to the stage',{hours:0},()=>{f.casting=false;c.log('They give you back your boots.')})
}
export function edit(c,add){
  const f=c.f,t=f.tour
  const opt=(id,label,hint,fn,group='Understudy')=>add(id,label,{hours:0,hint,group},fn)
  if(!t.open){
    opt('notebook','Consult '+cast[t.id]+'’s notebook',summary(t),()=>{t.open=true;c.log('They have been taking notes behind your back.')})
    return
  }
  opt('fold','Put away the notebook','Keep recording while travelling. Resume here or elsewhere.',()=>{t.open=false;c.log('A little notebook goes into a large pocket.')})
  if(t.fold.length===3)add('study','Read the play together',{hours:1,hint:'Make a six-line play for the company desk. Replaces the last script for this actor.',disabled:c.at==='playhouseShip'?'':'Return to the Yacht playhouse.'},()=>finish(c,t))
  if(t.fold.length<3)for(const p of Object.values(t.seen)){
    if(t.fold.includes(p.i))continue
    opt('take'+p.i,kind[p.i]+' · '+p.what,(p.i===preferred[t.id]?'★ ':'')+lines[t.id][p.i],()=>{
      t.fold.push(p.i);c.log(cast[t.id]+' — '+lines[t.id][p.i])
    },'Take a scene')
  }
  if(t.fold.length)opt('untake','Strike last scene','Release this moment for new observations.',()=>{t.fold.pop();c.log('A pencil mark lifts off the paper.')})
  if(t.model)opt('release','Use your own remarks','Stop quoting the other play.',()=>{t.model=null;c.log('You decide to pick up the lines as you go.')})
  else sources(c).forEach((p,i)=>opt('model'+i,'Answer with '+(i+1)+'. '+p.name,'Use the three speeches of the first voice as your lines. Keep the actor’s replies.',()=>{
    t.model={name:p.name,text:structuredClone(p.text)}
    c.log('You pencil in the first, third and fifth speeches.')
  },'Borrow lines'))
  opt('stopstudy','Send the understudy home','Lose this draft. You can invite them again.',()=>{f.tour=null;c.log('A long walk to see how you walk. A last wave just the way you do it.')})
}
export function invite(c,add){
  add('casting','Take an understudy on the road',{hours:0,group:'After the applause',hint:'They’ll write a play of your travels. Finish a favourite scene for a gift.'},()=>{c.f.casting=true;c.log('Six hands go up. They all seem to be making much the same gesture that you make when you have a question to ask.')})
}
