import {calling,action} from './hearth.mjs'
import {hands,find} from './marks.mjs'

// The kitchen is in the public world until the player goes in. The burglary
// uses beats, not ordinary time. Leaving the actual place always breaks it off.
const circuit=['green','market','quay','coast','quay','market','pass','ruin','pass','market']
export const camp=(c,h=c.hour)=>circuit[Math.floor(h/6)%circuit.length]
export const leads=f=>f.trail.filter(Boolean).length
export const ready=f=>f.house.week===7&&leads(f)>=2
const posts=[
  ['woods','Sot','The driver is sitting on the wheel of an overturned cart, turning his cap round and round in his hands. A mare is still in the harness. “If you know horses, you know she’ll lie down in a minute. If she lies down I can’t get her up.”'],
  ['inn','Fess','The cook has gone white overnight, down to the little hairs on the backs of his fingers. He runs a hand over each of his eyebrows, watching you watch him. “If I let you in the kitchen, who’ll you be looking for?”'],
  ['mine','Ina','She has thrown her uniform on the spoil heap and she is trying to burn it. The only part catching is the paint on the buttons. She picks them out with a stick. One has a lock of black hair wound round it.'],
  ['fen','Pai','The second rower has had everything below the left knee taken off. He turns the great sweep round and round in the mud. “Come over to this side of me. I can’t get the boat round to face you.”'],
]
const gains=[
  ['Sot lets the team graze. Two more beats.','Sot gives you the key to the captain’s chest.'],
  ['Fess puts fuel by. A free chance to fire the wagons.','Fess will hide anyone you release. No noise.'],
  ['Ina misses her first meeting with you.','Ina lets you go up to Rusk with the order book.'],
  ['Pai knows where to land. Take Rusk to the river from any stop.','Pai gives you the stoutest line he has. No rope needed to bind Rusk.'],
]
export function plan(c) {
  const f=c.f
  const lines=[leads(f)+'/4 lines traced. Find two and live through seven weeks in Rill to approach the copper kitchen. The four crew can be turned separately.']
  for (const [i,[where,who]] of posts.entries()) {
    const n=f.trail[i],way=f.crew[i]
    lines.push(hands[i]+' · '+(way?gains[i][way-1]:n?who+' at '+c.place(where).name+' · '+n+' traces.':find(c,i).join(', ')||'Unknown.'))
  }
  lines.push(timetable(c))
  if (f.fails) lines.push('Failed approaches · '+f.fails+'. The alarm clears when you get clear of the wagons.')
  return lines.join('\n')
}
export const contact=c=>posts.findIndex(([where],i)=>c.at===where&&c.f.trail[i]&&!c.f.crew[i])
export const voice=c=>posts[contact(c)]?.[2]
export function timetable(c) {
  return 'Kitchen · '+c.place(camp(c)).name+' for '+(6-c.hour%6)+' more hours. Then '+[1,2,3].map(k=>c.place(camp(c,c.hour+6*k)).name).join(' → ')+'.'
}
export function meet(c,add) {
  const f=c.f,n=contact(c),h=f.house
  if (n<0) return
  const [where,who]=posts[n]
  const offer=action(add,who)
  const choose=(i,label,text,opts={})=>offer('turn'+n+i,label,gains[n][i-1]+' Permanent.',()=>{
    c.log(text)
    f.crew[n]=i
    f.panel='now'
    c.xp(i===1?'heart':'guile',2)
  },{hours:1,...opts})
  const leverage=f.trail[n]>=2||c.trait('speech')>=2
  if (where==='woods') {
    const free=calling(c)==='field'||c.rank('wild')>=4||c.trait('might')>=2
    choose(1,'Take the weight off the mare','With your shoulder against the wet wood the world goes red for a minute. When it clears she is standing without help. Sot lays a hand on your neck, the way a man does when he is quieting a horse. “I’ll give you as long as I can.”',
      {cost:free?{}:{rope:1}})
    choose(2,'Tell him what you saw on the road','“Don’t make trouble for the boy,” he says. You remember the arm of a boy, all elbow, going up to help the sacks over the edge. Sot passes you a key with a deep line bitten out of it.',
      {disabled:leverage||h.acts.includes('mule')?'':'Need two Wheel traces, Speech 2 or the bread mule.'})
  }
  if (where==='inn') {
    choose(1,'Ask him what hungry men will burn','“Anything,” says Fess. “I’ve seen them burn the box a baby sleeps in.” He draws a circle on the table with a greasy thumb. “There’ll be oil under the pan. I’ll be a long way off.”',
      {disabled:leverage||f.paper||h.acts.includes('rot')?'':'Need two Copper traces, Speech 2, the measure or spoiled flour.'})
    const free=c.done('feast:host')||c.rank('heart')>=3
    choose(2,'Get a place at his fire for the hands','He drops the knife in his lap. “All of them?” He does the count twice. “All right. I can feed all of them.” For a moment you hate him more than you’ve ever hated Rusk.',
      {cost:free?{}:{bread:2}})
  }
  if (where==='mine') {
    choose(1,'Burn the rest of the coat for her','A little oil and it goes up with a noise like a hand on a drum. “Did you get a good look at my face?” says Ina. “Then one of us has.” You understand her after a moment. She won’t see you first time round.',
      {cost:c.trait('fire')>=1?{}:{oil:1}})
    choose(2,'Ask if the captain still wants hands','Ina takes a look at your teeth. “He usually takes them a little younger. Bring him the order book. He likes a man who can count.”',
      {disabled:leverage||f.pass||c.job==='edge'?'':'Need two Spike traces, Speech 2, a pass or a Sword for hire.'})
  }
  if (where==='fen') {
    choose(1,'Offer to take the other sweep','“You bring him down to the washer boards. I don’t care where he’s pitched camp. I’ll find a way by water.” Pai leans in again. “One way. Don’t look for me coming back.”',
      {disabled:leverage||f.boat||calling(c)==='ford'||c.trait('sail')>=2?'':'Need two Ford traces, Speech 2, the crossing, a River guide or Sail 2.'})
    choose(2,'Pay for a piece of his line','Pai rolls the length up as round as a loaf and sits on it. He waits until you go away to hide it under the board. If anyone asks him he will tell them exactly what he saw you take. Nothing.',
      {cost:{coin:3}})
  }
}

const stops=['Team','Kitchen','Barred cart','Pay wagon']
const views=[
  'The horses are feeding with their lips together, keeping the hard ends of the oats from the soft parts of their mouths. The brake chain is looped over a long pin.',
  'The copper pan stands on four feet the size of a man’s fist. A dark tide mark a foot above the soup. You know just how many people have eaten since they set it on.',
  'Thin men and women waiting to be taken on somewhere. Some have brought blankets. Wire netting is stretched over the top and fixed to a bar on the outside.',
  'A lamp over a narrow cot. A chest of plated oak and iron under it. There is a man lying in his shirt with his head directly beneath the lamp.',
]
export function start(c) {
  const f=c.f
  f.raid={
    at:0,point:2,noise:0,left:9+Number(f.crew[0]===1)*2+Number(leads(f)===4),
    seen:false,divert:0,halt:false,stolen:false,soup:f.soupStop===Math.floor(c.hour/6),fire:false,knots:false,freed:f.free,
    oil:f.crew[1]===1,book:false,hand:false,held:false,met:false,listen:false,offered:false,
  }
  f.panel='raid'
  c.log('Rusk’s men have put their wagons in a hollow square. The sentry goes once round for each pot they serve. Once the lid is on, the teams move off. You slip in behind the lead mare.\n\nThis is now. You feel the heat of the animal against your chest.')
}
const next=(i,d=1)=>(i+d+4)%4
function viewAt(r,i) {
  if (i===1&&r.soup) return 'The pot has been scraped bare. The next batch goes on at the next stop.'
  if (i===2&&r.freed) return 'The cart stands empty, the loose wire tapping against the boards. Someone left a blanket folded on the step.'
  if (i===3&&r.held) return 'Rusk stands in his socks, his elbows bound behind him. He keeps looking at the lamp.'
  if (i===3&&r.met) return 'Rusk sits on the cot with his bare feet out in front of him. The toe on the left foot has come through the sock.'
  return views[i]
}
export function picture(c) {
  const f=c.f,r=f.raid
  const guard=r.divert?'Sentry absent for '+r.divert+' beats.':'Sentry · '+stops[r.point]+' → '+stops[next(r.point)]+'.'
  return [
    stops[r.at]+' · '+r.left+' beats left · alarm '+r.noise+'/4. '+guard,
    viewAt(r,r.at),
    [r.halt&&'Brake set.',r.book&&'Book in hand.',r.oil&&'Oil.',r.freed&&'Hands free.',r.held&&'Rusk bound.',r.listen&&'Lamp covered.'].filter(Boolean).join(' '),
    'After each beat the sentry moves clockwise. Meet on the same corner for +2 alarm. At four or on the final beat you are driven off and risk 5 health. Duck or distract him. Finish before the count runs out.',
    r.held?'Bring him round to the Team and get to water.':r.book?'Bring the book to Rusk, or leave with the money at the Team.':'Look under Rusk’s cot in the Pay wagon. '+(r.freed?'The hands are clear.':'The hands are in the Barred cart.')+' The kitchen will burn.',
  ].filter(Boolean).join('\n')
}
export function leave(c,bad=false) {
  const f=c.f
  if (bad) {
    f.fails++
    c.hurt(5)
    c.log('Someone gets the butt of a whip up under your ribs. The next thing you know you are on the ground with your hands over your head. The kitchen is leaving. You can try again.')
  } else c.log('You put enough ground between you and the wagons to stop your hands shaking.')
  if (f.raid?.freed) {
    f.free=true
    c.mark('free','Cut the hands loose from Rusk’s train')
  }
  f.raid=null;f.panel='now'
}
function conclude(c,end,title,text) {
  const f=c.f,r=f.raid
  // On the riverbank the player has already left the camp with the captive.
  if (r?.freed) f.free=true
  f.raid=null;f.end=end;f.panel='last'
  c.mark(end,title)
  c.log(text)
  if (end==='master') {
    c.give('hungerSeal')
    c.log('He puts his signet on your finger. On the back, cut with a knife point too fine for a soldier’s hand, a tally of all the villages he took. Leave your mark beside his at the Red Cantons.')
  }
  if (end==='take') {
    c.give('coin',32);c.give('hungerBowl')
    c.log('Thirty-two pennies and the brass measure. You put the money on the bed and count it out onto your palm. You have enough to buy every ounce of grain he took out of your house.')
  }
  if (end==='black') {
    c.give('hungerHook')
    c.log(f.free?'All the hired hands are out. One of them will tell you later the sky went red over four villages.':'You never went to the barred cart. Years later you will go on counting the voices you heard through the wire.')
  }
  if (end==='river'||end==='walk') {
    c.give('hungerRing')
    c.log('He let go of the little ring with his name on it just before you parted. Spend it, keep it. He’ll never see it again.')
  }
  if (f.free) c.mark('free','Cut the hands loose from Rusk’s train')
}
export function raid(c,add) {
  const f=c.f,r=f.raid
  const offer=action(add,'Inside the square'),esc=action(add,'Get out')
  const act=(key,label,desc,fn,noise=0,opts={})=>{
    offer(key,label,desc+(noise?' +'+noise+' alarm.':''),()=>{
      const lines=[]
      const hide=fn(lines)
      r.left--
      r.noise+=noise
      if (r.divert) r.divert--
      else {
        r.point=next(r.point)
        if (!hide&&r.point===r.at) {
          if (!r.seen && f.crew[2]===1) lines.push('The sentry looks straight at you and goes on walking.')
          else if (!r.seen && c.trait('stealth')>=2) lines.push('You use a fold of canvas to slip out of sight.')
          else {
            r.noise+=2
            lines.push('A shout at your back. +2 alarm.')
          }
          r.seen=true
        }
      }
      c.log(lines.join(' '))
      if (r.left<=0||r.noise>=4) leave(c,true)
    },opts)
  }
  for (const d of [1,-1]) {
    const j=next(r.at,d)
    act(d===1?'right':'left','Go to the '+stops[j],r.divert?'Sentry distracted.':j===next(r.point)?'The sentry will be there.':'The way looks clear.',m=>{
      r.at=j
      m.push('You go round the end of the wagon. '+viewAt(r,j))
    })
  }
  if(f.house.vow==='run'&&!r.crawled&&!r.held){
    const j=next(r.at,2)
    act('crawl','Crawl across to the '+stops[j],'Once per attempt. Cross two corners in one beat unseen. Leave room to get under the axle.',m=>{
      r.crawled=true;r.at=j
      m.push('The trick is to put one arm straight ahead and leave the other at your side. Two pairs of boots pass the little arch of light. '+viewAt(r,j))
      return true
    })
  }
  if (!r.divert) {
    act('duck','Duck out of sight','Let him pass. Lose one alarm.',m=>{
      r.noise=Math.max(0,r.noise-1)
      m.push('You go down into the mud on your stomach and put your face to the grass.')
      return true
    })
    if (!r.stolen) act('decoy','Draw him off','Three more safe beats after this one. Throw a loaf or imitate a hungry man as a Winter sleeper.',m=>{
      r.stolen=true;r.divert=4
      m.push('There is a man out in the dark shouting for bread. In the length of time it takes the sentry to go looking for him you can do quite a bit of damage.')
    },0,{cost:calling(c)==='bear'?{}:{bread:1}})
  }
  if (r.at===0) {
    if (!r.halt) act('brake','Jam the brake','Buy three beats before spending this one. Quieter with Craft 3 or three Wheel traces.',m=>{
      r.halt=true;r.left+=3
      m.push('The pin goes in to the head. A strong man with a hammer will have a job getting it out.')
    },c.rank('craft')>=3||f.trail[0]>=3?0:1)
    if (r.book&&!r.held) esc('take','Leave with the money','End the pursuit. 32 coin and Rusk’s brass measure. The captain lives.',()=>{
      conclude(c,'take','Took the price of Rill','Your idea was to take the money in his name and leave the book where he would see it. In the end you take the book as well. You want something to read in the night when you can’t sleep.')
    })
    if (r.held) {
      const water=f.crew[3]===1||calling(c)==='ford'||f.boat||['quay','coast'].includes(c.at)
      esc('drag','Take Rusk to the water','Leave the train. Settle it on the bank.',()=>{
        if (r.freed) f.free=true
        f.panel='bank';f.raid=null
        c.log('Rusk is very heavy. He can walk on his own if you keep the line short enough. Every twenty yards or so he turns round to see if you are still the same person.\n\nAt the river he sits on the bank in his shirt. He has cut his foot on the way. The blood goes into the water in long straight lines.')
      },{disabled:water?'':'Start at quay or coast, enlist Pai, guide rivers or recall the ford.'})
    }
  }
  if (r.at===1) {
    if (!r.oil) act('fat','Dip a rag in the grease','Prepare a fire.',m=>{
      r.oil=true
      m.push('It takes very little. The grease is still hot. You hold the cloth by one dry corner.')
    })
    if (!r.soup) act('taste','Eat over the pan','Once per stop. Buy two beats before spending this one. Heal 6. Alarm drops by one.',m=>{
      f.soupStop=Math.floor(c.hour/6)
      r.soup=true;r.left+=2;r.noise=Math.max(0,r.noise-1)
      c.heal(6)
      m.push('It’s a vile grey soup full of little pellets of fat. You push up your sleeve, put your whole hand in it and eat until you have to stop for breath.')
    })
    if (r.oil&&!r.held) esc('black','Set the train alight','End the pursuit. '+(r.freed||f.free?'The hands are clear.':'The hired hands are still locked in.'),()=>{
      conclude(c,'black','Burnt the copper kitchen','The flame travels under the wagon out of sight. When you turn to look from the end of the field there’s a man trying to get his boot off. A horse goes past you with a burning piece of sack under the traces.\n\nYou cannot see the cot. You will never know for certain whether he was in it.')
    })
  }
  if (r.at===2) {
    if (!r.freed&&!f.free) act('emptyCart','Open the barred cart','Get the hired hands out. Quiet with Fess, Heart 3 or three Copper traces.',m=>{
      r.freed=true
      m.push('They stand there with the whole side out of the cart. You have to get up on the shafts and tell them the day’s work is over. Then they come down.')
      return f.crew[1]===2
    },f.crew[1]===2||c.rank('heart')>=3||f.trail[1]>=3?0:1)
    if (!r.knots) act('cord','Pull the cotter rope','Get a length of rope to bind the captain.',m=>{
      r.knots=true
      m.push('The rope is as smooth as glass in the hand. It has been through the ring a great many times.')
    })
  }
  if (r.at===3) {
    if (!r.listen) act('lamp','Put out the lamp','Next actions at the cot are quieter. Avoid the sentry this beat.',m=>{
      r.listen=true
      m.push('You lower a tin cup over the flame. For a second there is a ring of light round the edge. Then the dark comes down hard.')
      return true
    })
    if (!r.book) act('book','Lift the order book','Open the chest. Bring the book to the Team for the money, or put it in Rusk’s hands.',m=>{
      r.book=true
      m.push('A book with a brass catch. The money and a little measure are in the bottom of the chest. You put them away with the book.')
    },f.crew[0]===2||r.listen||c.rank('guile')>=3?0:2)
    if (!r.met) act('wake','Say his name','Speak to Rusk. You can still back out.',m=>{
      r.met=true
      m.push('“Rill,” he says. “Wait a minute. Did we do you twice?”\n\nYou haven’t told him where you’re from. He’s known ever since he saw your face coming up over the side.')
      if (f.house.acts.includes('inside')) m.push('“Yes, I remember you. You were very useful with the rats.”')
      if (f.house.acts.includes('names')) m.push('He says the third name. Carefully, with the stress on the right syllable. “There. Do you remember me now?”')
    },r.listen?0:1)
    if (r.met&&!r.held) {
      if (r.book) esc('master','Give him the book and take his hand','End the pursuit. Hire on to take the next village’s grain.',()=>{
        conclude(c,'master','Took the captain’s signet','“What will I have to do?” you ask. The question comes out of you in a young voice, exactly the voice you had when you went to your first hiring fair. He tells you what you already know.')
      },{disabled:f.pass||f.crew[2]===2||c.trait('speech')>=3?'':'Need Ina’s word, Speech 3 or a pass from Rill.'})
      const line=r.knots||f.crew[3]===2
      act('bind','Bind his elbows','Take him back to the Team. Quiet if dark, Blade 3 or three Spike traces.',m=>{
        r.held=true
        m.push('You put his hands one on top of the other and he lets you do it. This is the thing that frightens you most about him.')
      },r.listen||c.rank('blade')>=3||f.trail[2]>=3?0:1,{cost:line?{}:{rope:1}})
    }
  }
  esc('out','Slip away alone','Leave this attempt behind. You keep no stolen goods. Anyone you let out stays free.',()=>leave(c))
}
export function bank(c,add) {
  const end=action(add,'At the water')
  end('river','Hold him under','Kill Rusk. There is nobody to see.',()=>{
    conclude(c,'river','Killed Captain Rusk at the river','You are as strong as you ever wanted to be. For a little while every part of you is occupied in one thing. Then there is no more to do.\n\nYou sit on the bank beside him till the first fishing boat comes. The man in it nods to you. It’s someone you know.')
  })
  end('walk','Strip him and cut him loose','Leave him to walk out alone. He may still make it.',()=>{
    conclude(c,'walk','Left Rusk on the bank without his boots','You take everything down to the wet sock and fling it into the current. He goes down on his hands and knees to try to catch the boots. You never get the sound of his voice when he calls after them out of your head.')
  })
}
