import {places,inside,actor,other,atHouse,people,houses,description,keys,initial,like,gain,clue,count,labels,talk} from './shared.mjs'

// Time while you hold the reins is time for Tuesday to act on their own.
// One private errand per posting. No forced travel, consumption or deadline.
const errands={
 miStair:['I went up the staircase the wrong way. A child in a blue shirt showed me where I used to live before I was you. Under the third step. Just enough room for a very thin person and a little red pot of jam.','I took down the names of all the people who came up out of the marches this morning. There was one person who came up twice. Neither of us liked the look of that.'],
 miLodge:['I went into the room with the prince. They used to make us kiss the poor boy on the mouth for luck before the hunt. Today I told him where he could stuff his luck. I wish he had heard me.','I taught the little squires to make their left hand go to sleep so they can draw a sword with it when a doctor says they can’t. Linn says to tell you I am an excellent bad influence.'],
 miBank:['I paid a visit to the men who used to own me. Out of all those locked boxes I took one little thing. The bill of sale. A roomful of men watched me go out with it.','I sat opposite Viol with my eyes shut. We used to do this in the days when he loved me and I was somebody else. We kept it up a long time, even after they came to light the little lamps.'],
 miFruit:['I found a wedding going on. I got to be best man by the simple expedient of having the right sort of face on when the priest turned round. A perfectly wonderful way to get half a chicken.','I gave the fruit pickers the names of the men in Pike colours who come down at night to take the ladders away. If you hear any screaming, it’s the patrol walking into a very respectable row of rakes.'],
 miBar:['I asked Mother Otter for the price of a funeral, a decent one, say twenty boats and a pair of horns. “First,” she said, “you’ll have to get a body.” Very reasonable, everything considered.','I called across the water for Friday, very loudly and quite a lot of times. No answer. Well. There was an answer, but it wasn’t his voice.'],
}
export function tick(c,from,to){
  const f=c.f
  if(!f.bond||f.tue||!inside(c.at)||f.ball||f.end||!errands[f.other]||f.solo[f.other])return
  f.alone=(f.alone||0)+to-from
  if(f.alone<3)return
  const seat=f.other, house=atHouse(seat),i=f.will>=0?1:0
  f.alone=0
  f.solo[seat]=i?2:1
  const result=errands[seat][i]
  if(house)gain(c,house,1,'tue')
  if(seat==='miFruit'&&!i)c.give('bread',2)
  if(seat==='miBank'&&!i)f.secrets.Veil=true
  if(seat==='miStair')f.pass=true
  c.log('A note in your own hand from '+places[seat].name+'. “'+result+'”'+(house?' Tuesday gains a friend in '+house+'.':' Tuesday knows a way under the stairs.'))
}
export function after(c,a,before){
  const f=c.f
  if(!f.bond||!inside(before.at)||inside(c.at))return
  // An exit always puts the traveller back in charge. A return meets Tuesday at the stair.
  if(f.tue){f.tue=false;f.other='miStair';f.alone=0;c.log('At the edge of the forest Tuesday steps neatly under your feet. You come out in your own skin.')}
}
export function opening(c,add){
  const f=c.f
  if(c.at!=='miStair'||f.bond)return
  if(!f.look){
    talk(c,add,'look','Give the mirror a hand','The forest is upside down until you take your own hand. Then there’s a second or two while you’re neither the one doing the pulling nor the one being pulled up.\n\n“Name of Tuesday,” you say. No. They say it. The person now sitting on the lowest step picking burrs out of their legs. “I was born here of a piece of bad silver. I’ve never seen you before in my life. I’m a perfectly ordinary reflection.”\n\nBehind them a woman in a scarlet hunting coat takes a rather deliberate shot at the pair of you. The little steel ball goes through Tuesday without drawing blood. You have to spit it out.')
    return
  }
  if(!f.riot){
    for(const [id,label,line,will] of [
      ['cover','Pull Tuesday out of the line of fire','You roll over together into a bed of fern and find yourselves holding on to one another as if you’ve just come back from a very bad war.',1],
      ['point','Call the woman’s bluff','You hold the ball up to the light. It’s a button off the front of her coat. A perfect fit. She does up the coat and takes the stairs three at a time.',0],
      ['duck','Let Tuesday explain to the gun','There’s a very long exchange in a language that seems to consist entirely of your name with the stress on different syllables. At the end of it you have an excellent idea of what your double thinks of you.',-1]
    ])talk(c,add,id,label,line+'\n\n“Marshal Linn. Checking for glass. Your other half was paid to die here a month ago, you see. One day of the week as good as another as far as I’m concerned.”\n\n“It was my brother Friday,” says Tuesday. “You shot at Prince Rian. He took the arrow. Where’s his body?”\n\n“When you find him,” Linn says, “do ask him to finish the job. We can’t afford a civil war.”',{hours:0},()=>{f.riot=1;f.will=will;if(id==='point')gain(c,'Pike',1)})
    return
  }
  if(!f.oath){
    talk(c,add,'oath','Ask what Friday was paid to do','“Let me tell you how they grow a prince in this country.” Tuesday draws a head and shoulders in the dirt. “First you hire a lot of people like me. Dress us up like him and stand us in the windows. Every time he takes a fall somebody in the windows breaks a bone. Tremendous saving on kings.”\n\nThe last fall was at the ceremonial hunt. Friday disappeared. Prince Rian is in bed at the Lodge of Pike with half a death in his chest. The marshal means to put the whole of it into another beating heart at the next masquerade.\n\n“Here’s the beauty of it,” says Tuesday. “She can’t tell which of us is which. We can go to that ball and give her a little surprise.”')
    return
  }
  for(const [id,label,line,n] of [
    ['honest','Agree to bring Friday home','“Good. A word of warning. When I borrow a face I tend to get attached to it. I may be a bit of a nuisance by the end.”',1],
    ['enemy','Agree to bring down the prince','“We’ll give him plenty of time to enjoy being mortal. I’ve always wanted to know what a king does when he gets a little pain just here.” Tuesday cups a hand beneath the heart.',-1],
    ['staff','Take the job as independent counsel','“Lovely. You can be above it all. I intend to be right in the middle where the money is.”',0]
  ])talk(c,add,id,label,line+'\n\nYou exchange rings, though you weren’t wearing any a moment ago. Two minds, two pairs of feet, one pain between you. Come and go as you please. At the edge of the wood the rings let you back out yourself. Take two letters of invitation to the stair to start the masquerade.',{hint:n>0?'Tuesday will seek friends.':n<0?'Tuesday will seek leverage.':'Tuesday keeps their first impression.'},()=>{f.bond=1;f.will+=n;c.mark('split','Took the hand of a stranger with your face')})
}
export function switching(c,add){
  const f=c.f,group='Two lives'
  if(!f.bond||f.end)return
  add('switch',f.tue?'Return to your body':'Play as Tuesday',{group,hours:0,hint:places[f.other].name+'. Leave '+people[actor(f)]+' here. You share provisions and injuries.'},()=>{
    const place=c.at
    c.move(f.other)
    f.other=place
    f.alone=0
    f.tue=!f.tue
    c.log(f.tue?'I give your hand a squeeze. All right. My turn.':'Your own tongue, for a start. The sore place where you bit it. You’re back.')
  })
  if(c.at!==f.other)add('call','Call the other ring here',{group,hours:1,hint:'Bring both bodies together.'},()=>{
    f.other=c.at
    f.alone=0
    c.log('Two silver rings touch with a little click. For a moment you see the backs of your own eyes.')
  })
  add('papers','Compare the two casebooks',{group,hours:0,hint:'House loyalties, evidence, personal ties and letters.'},()=>{
    const lines=keys.map(k=>description(f,k)+(f.letters[k]?' Letter.':'')+(f.secrets[k]?' Secret.':'')+(f.kiss[k]?' Lover of '+people[f.kiss[k]]+'.':''))
    c.log('Standing · you / Tuesday (−4 to 6)\n'+lines.join('\n')+'\n\nEvidence\n'+(Object.entries(f.proof).map(([k,v])=>labels[k]+'. '+v).join('\n')||'No exhibits yet.'))
  })
  if(!f.tue&&f.other===c.at&&!f.ball&&!f.returned){
    if(count(f)>=2){
      talk(c,add,'explain','Ask Tuesday about their first lie','“Oh, that one. Not quite true. I have seen you before. On the day you were born I put my hand through the glass at the midwife’s house and counted your fingers. I was going to be your reflection. Then along came the men from Veil.”\n\n“Do you count everybody’s fingers?”\n\n“Of course. Bad luck otherwise.”',{group,hours:0})
      if(f.explain&&!f.word){
        talk(c,add,'forgive','Believe them this time','“That’s more than I’d do.” They put their chin on your shoulder, a small weight you can feel for as long as you hold still.',{group,hours:0,hint:'Tuesday seeks friends.'},()=>{f.will=2;f.word=1})
        talk(c,add,'doubt','Ask whose midwife had a mirror','“Fair enough. I picked you because I thought you might know how to get me out.” They go on polishing the silver ring quite hard with the end of your sleeve.',{group,hours:0,hint:'Tuesday seeks leverage.'},()=>{f.will=-2;f.word=1})
      }
    }
  }
}
export function splitScene(c){
  const f=c.f
  if(!f.bond)return c.at==='miStair'?'You can see yourself on the other side, holding out a damp, impatient hand.':'A stranger wearing your face beckons you back to the Antler Stair.'
  if(f.end)return
  let text=f.tue?'Playing Tuesday. Your traveller waits at ':'Playing yourself. Tuesday waits at '
  text+=places[f.other].name+'.'
  if(!f.tue&&!f.ball&&!f.solo[f.other]&&errands[f.other])text+=' Leave Tuesday there for '+(3-(f.alone||0))+'h here in the wood to seek '+(f.will>=0?'friends':'leverage')+'.'
  const h=atHouse(c.at)
  if(h)text+='\n'+description(f,h)+' Standing shown as you / Tuesday.'+(f.letters[h]?' Invitation secured.':'')
  return text
}
