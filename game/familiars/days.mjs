// A nine-hour day in the other half of a body swap. Only permission to
// lend your own body starts its clock. Unattended choices never spend stock.
// Routes and defaults remember individual lessons. Pack keeps its own clock.
import {body,count} from './litter.mjs'
export const gifts={
  familiarsGrey:{name:'Racing greyhound',slot:'mount',traits:{sight:2,speed:3},desc:'He runs with you, never quite touching the ground. He insists on taking Mondays off from racing.'},
  familiarsGate:{name:'A door low enough for anyone',slot:'tool',traits:{dig:3,craft:1,stealth:2},desc:'The brass trace of an arch. You can feel a cold draught under it even when it lies flat in your palm.'},
  familiarsScore:{name:'An opera in seven flights',slot:'offhand',traits:{speech:3,heart:2},desc:'The parts lie one above the next like clean sheets in a press.'},
  familiarsBlack:{name:'The jury’s coat',slot:'body',traits:{guard:2,guile:2},desc:'Seventeen black feathers, each as broad as a shoulder blade. The wearer is entitled to speak last.'},
  familiarsSwim:{name:'The diver’s warm shoes',slot:'feet',traits:{warmth:3,sail:2,luck:1},desc:'A penny shows through the sole of each. Both heads.'},
  familiarsWedding:{name:'A wedding veil of lights',slot:'head',traits:{sight:3,spirit:2,lore:1},desc:'They will stay with you as long as you keep moving.'}
}
const trips={
  hare:{
    title:'His last Monday',
    ask:'“I made a promise to a greyhound. It takes a pair of hands to keep it.”',
    course:['sun','woods','high'],
    visits:[
      ['sun','The greyhound is on the road to the kennels. A boy whose hands are covered in old bites holds his rope. When you see your own face come up out of the crowd you hardly recognise it. The eyes are very wide.',
        ['Tear after the kennel boy','The race lasts a good half mile. When the boy lets go of the rope it is as much with relief as fright.'],
        ['Take the boy aside','Your other hand closes very gently round the boy’s wrist. The greyhound sits down on your big feet. The boy drops the rope and leans against you for a long time.'],
        ['Buy the whole kennel','You kick a little roll of coin out of your bag. The boy counts it three times and opens all twelve doors.',{coin:6}]],
      ['woods',(r)=>r[0]===2?'Twelve dogs come tearing through Hartwood. The doe with the cabbage is going to have your head.':'You find the dog with his great head wedged in the mason’s wall. A cabbage is rolling down the road.',
        ['Break the wall','Your great human feet kick in the stones. There is a very unpleasant moment when you see the teeth. Then a little pink nose emerges from between them. He has brought back the seventh rabbit.'],
        ['Fetch the mason','He comes into the clearing with a piece of bread. The dog licks the butter off. With a few blows of his mallet he frees the brick that was holding the dog and leaves an archway.'],
        ['Put up a hurdle','You drag fallen timber from the wood. The mason gives the rabbits a gate low enough to disappear under, and puts fine tall posts on the other side for the dogs.',{wood:2}]],
      ['high',r=>r[1]===0?'The man on the rope is sitting on the ice, plastering the greyhound’s nose with snow. “Old runner. Will he settle down?”':'The boy on the rope has made a model of the mason’s gate with little blocks of ice. He would like a dog for the rest of the winter.',
        ['Offer a place by your fire','“He’ll want the length of the hearth and your blanket.” Your other self agrees at once. That night you sleep with your knees drawn up to your chin.'],
        ['Give the boy the rope','He fastens one end to his belt, the other to the dog. You remember him hanging in the air and make your hands show him how to get out of the knot.'],
        ['Let the dog choose','You sit in the snow for nearly an hour. He makes four trips between you, then crosses over to the boy and lies down with his back to the wind.']]
    ],
    reward:r=>r[2]===0?'familiarsGrey':'familiarsGate',
    end:r=>r[0]===2?'Every Monday after that a small crowd of very thin dogs assembles on the dune at Ibis Gate. Nobody keeps the time.':'A young man with scars all over his hands takes over the kennels. On the front door he puts up a slate. “No more on Monday.”'
  },
  bird:{
    title:'The sedition of the sheets',
    ask:'“I’m wanted for a performance. Nothing serious. They say bring a lawyer.”',
    course:['free','sky','court'],
    visits:[
      ['free','The roof singers have been summoned to court. The charge is drying the king’s underclothes where the common people can see them. Your pie would like to hear what the accused can do.',
        ['Ask for their best aria','One note from the eighth roof sets every window on the street rattling. Your own hands clap until the palms smart.'],
        ['Ask to see the evidence','An enormous garment is unfolded. Wherever the sun falls through it you can see the device of the ruling house. Two pies, tails crossed.'],
        ['Give them clean linen','You fly out over the courtyard trailing a blank sheet behind you. The women gather up every inch of it. By sunset they have made flags for the entire street.',{cloth:1}]],
      ['sky',r=>r[0]===1?'The two piano carriers both insist they know the king’s tailor. They would like to attend in person.':'The two piano carriers are short a foot again. They can manage the instrument or the entire chorus, but not both.',
        ['Take the instrument','The notes go off one by one as the instrument tips. Above you the eighth singer takes them down in a little book.'],
        ['Bring the witnesses','One of the carriers unlaces his boot. The freed swifts come tumbling out and settle in the hair of the other man. The whole company starts down together.'],
        ['Hitch a net under the keys','The net takes the weight. A high thin singing comes up through the soundboard. The last feather shakes free long after you have landed.',{rope:1}]],
      ['court',r=>r[1]===0?'A piano sits across the witness box. The pies have mistaken the white keys for bread.':'The entire court is on its feet. A swift has just gone down the chancellor’s collar.',
        ['Let the women open the trial','The first three notes are dreadful. Then an old woman in the gallery takes the high part and the court comes apart one row at a time.'],
        ['Demand a trial by peers','Your hand cups a pie that has been sitting on a warm egg. Three more hop down and take the bench. Their first act is to order breakfast for the accused.'],
        ['Read the royal laundry list','The petition takes twenty minutes. The word “drawers” occurs eleven times. A single juror is still awake at the end.','ink']]
    ],
    reward:r=>r[2]===0||r[2]===2&&r[0]===0?'familiarsScore':'familiarsBlack',
    end:r=>r[0]===2?'All the way down the court, on every pillar, there is a white flag. For a generation people will wave one to demand the right to sing.':r[1]===1?'One of the witnesses is retained at court to lay out the king’s clean clothes in the morning and hide them at noon.':'By the following spring a house with a piano in it can claim a small reduction in the laundry tax.'
  },
  pike:{
    title:'The last wedding supper',
    ask:'“Two people need a priest. You have a very convincing face when you are lying.”',
    course:['fen','under','coast'],
    visits:[
      ['fen','The lantern fish is guarding a nest of empty shells. Its children have all found work at the church after all. In their long train of white bubbles they are coming down to the shore for a wedding.',
        ['Carry the light','You watch your hands cup a live coal and feel the cold fire in your own belly. One flame for two bodies.'],
        ['Set a light on every shell','A chain of lights winds down through the pools of the fen. The little fish can follow it with their eyes shut.'],
        ['Hire the whole choir','The little fish put three coins along the edge of the nest. One for the rent. One for the priest. One to eat.',{coin:3}]],
      ['under',r=>r[0]===0?'Your hands are still glowing. From below you comes a slow tapping on the great hull of the sea.':'The last thing the two old women want on their wedding day is a crowd. Two hundred and forty fish are standing in the shallows in their best scales.',
        ['Book a submarine','The pennies of the little diving vessel lie flat against one another like fish scales. They remember how to hold out the sea.'],
        ['Open the diving weight','There is a whole little town inside the weight. A clock tower and a quarter of an acre of spring green. The choir goes in to eat.'],
        ['Pay for a private room','The landlord lifts a stone. Under it is a very small blue room with two chairs and a view of the whole of the water.',{coin:2}]],
      ['coast',r=>r[1]===0?'The little submarine is drawn up on the sand. A woman with a yellow tooth on a string appears to be trying to put on a deep-sea diving dress.':'The old woman is standing up to her neck in the sea. A long black fin makes its way in through the breakers.',
        ['Take the vows underwater','For a single minute two women in a submarine kiss each other in the warm yellow light of a penny lamp. One of them is forty feet long. Nobody mentions it.'],
        ['Bring them in with the tide','They have been married sixty years. They know all the words. You find, to your great embarrassment, that you have forgotten your own part.'],
        ['Sing for them','The voice comes out through all your mouths. The sand shivers under your feet. The oldest fish in the choir starts to laugh.']]
    ],
    reward:r=>r[2]===0?'familiarsSwim':'familiarsWedding',
    end:r=>r[0]===2?'The choir sends you an account, to the last halfpenny. Under refreshments, in very small letters: one third of the fee.':'When the light dies down all through the wet sand there are bouquets of pale green weeds which seem to have grown there overnight.'
  }
}
const current=c=>c.f.loan&&trips[c.f.loan.id]
const opts=(t,b)=>t.visits[b.answers.length]
const pick=(p,v)=>v[p.mem[v[0]]+2]
const fee=v=>typeof v[2]==='string'?{[v[2]]:1}:v[2]||{}
function next(c,b){
  const t=trips[b.id]
  c.f.pack.self.at=t.course[b.answers.length]
  b.due=Math.min(b.due,c.hour)+4
}
function play(c,i){
  const f=c.f,b=f.loan,t=trips[b.id],p=body(f,b.id),v=opts(t,b)
  if(i===null){
    i=p.mem[v[0]]
    c.log(typeof v[1]==='string'?v[1]:v[1](b.answers))
  }
  b.answers.push(i);c.log(p.name+' in your skin · '+v[i+2][1])
  if(b.answers.length<3){next(c,b);return}
  const item=t.reward(b.answers)
  f.letters[b.id]=b.answers;f.loan=null;c.give(item)
  c.mark('day'+b.id,t.title)
  c.log(t.end(b.answers)+' '+p.name+' curls your body up at '+c.place(f.pack.self.at).name+' and goes to sleep. You keep '+c.item(item).name.toLowerCase()+'.')
  if(Object.keys(f.letters).length===3)c.mark('days','Lived three days on the other side of the lead')
}
export function dayTick(c){
  for(let i=0;i<3&&c.f.loan&&c.hour>=c.f.loan.due;i++)play(c,null)
}
export function dayNote(c){
  const t=current(c),b=c.f.loan
  if(!t)return ''
  const v=opts(t,b),p=body(c.f,b.id)
  return t.title+' · '+p.name+' has your body at '+c.place(v[0]).name+'. In '+(b.due-c.hour)+'h — '+pick(p,v)[0]+'. Meet there in an animal body to intervene.'
}
export function dayScene(c){
  const b=c.f.loan,t=current(c)
  if(!b)return ''
  const v=opts(t,b)
  return '\n\n'+dayNote(c)+(v[0]===c.at?'\n'+(typeof v[1]==='string'?v[1]:v[1](b.answers)):'')
}
export function recall(c){
  const f=c.f
  if(!f.loan)return
  f.letters[f.loan.id]=f.loan.answers;f.loan=null
  c.log('You put your hands away until the next free day. Resume the outing from the same animal’s lead.')
}
export function lend(c,add){
  const f=c.f,b=f.loan,id=f.rider,p=body(f),g='The other end of the lead'
  if(b){
    const t=trips[b.id],v=opts(t,b)
    if(c.at===v[0])for(const [i,row]of v.slice(2).entries())add('suggest'+i,row[0],{group:t.title,hours:0,cost:fee(row),hint:'Act now. '+(b.answers.length<2?'Continue at '+c.place(t.course[b.answers.length+1]).name+'.':'Put your body to sleep here.')},()=>play(c,i))
    add('recall','Pause the outing',{group:g,hours:0,hint:'Leave your body here on the map. Keep decisions so far.'},()=>recall(c))
    return
  }
  const r=f.letters[id]||[]
  if(id==='self'||count(p)<3||r.length===3)return
  const t=trips[id]
  add('borrow',r.length?'Resume '+t.title:'Lend '+p.name+' your body',{group:g,hours:0,hint:t.ask+' Your human body visits '+t.course.slice(r.length).map(k=>c.place(k).name).join(', ')+' for four hours each, even without the lead. No automatic spending.'},()=>{
    f.loan={id,answers:r.slice(),due:c.hour};next(c,f.loan);c.log(t.ask+' '+dayNote(c))
  })
}
