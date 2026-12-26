import {kin,decks,who,names,gifts} from './kin.mjs'
import {back,ids,tie,change,skilled,open,nurse,giftsOf,project} from './table.mjs'

// Callbacks, never top-level state, use the table helpers. Gossip takes a single
// simultaneous hop per supper. Snapshot the projection before changing any ties.
const birthdays=[
  ['a chair she can get out of unaided','Em counts the candles. “You needn’t go on lighting them. I believe you.”','Afterwards she asks for one more candle, out of sight on the stairs. “Blow it out and wish for something selfish.”','She has invited three women you took to be dead. The game is to match each hat with the wrong husband.'],
  ['somebody else to mind the children','Hal gives each child a slice with the same number of currants. It takes an hour.','He is alone at last. For a while he stands there with his hands out. Then the smallest runs back in for a kiss.','He has a parcel for himself. In it a little white shirt with buttons exactly like his. “I’ve been asked to be a godfather.”'],
  ['a ride in a carriage','Flea has only ever seen the inside of one through the window. She lets everyone else sit up front for a turn shaking the ribbons.','She takes the long way back past the grandstand. The man who gave her her first mount stands up and takes off his cap.','She has hired a team of six tall mules. The last has never done anything but carry the mail. It stops at every door.'],
  ['a review of her own life','Vine sends back the compliments with the spelling corrected.','The very last one is in a language she can’t read. You find her under the table, trying to make a dictionary of four words.','She has paid a printer. Each of you gets an account of the best day of your life. Some of them are still to come.'],
  ['a parade of lost things','May draws a long string out of her bodice and adds a bead for the year. Every third bead is a pearl button.','A very old man comes up with a small boot. He takes one off in the hall and tries it on. It is hopeless. May cannot speak for laughing.','The buttons are on cards now, with ribbons for the winners. Nobody can equal May’s lost and found. Someone once came back for a live carp.'],
  ['a walk on dry land','Cork puts on his boots and hands them round for inspection. No holes anywhere, not even at the toes.','He falls asleep on a grassy bank. By the time he wakes up your hands are black with mulberries. “All this under the boat?”','He has packed a lunch for the worms. “You can’t just turn up without something.” He drops a crumb into a hole.'],
  ['a whole hour of quiet','Pug sets a little glass on the table and turns it over. You can hear each grain of sand landing on the last.','The last grain falls. She slowly raises both hands and signs the word AGAIN.','She turns the glass upside down. Instead of sand, a procession of very small white ants. You spend the hour putting them back.'],
  ['a trick nobody can explain','Cat watches a box go round the table. A little white bird comes out. “Yes, but where was it keeping the box?”','The bird shakes out a wing, hops onto a shoulder and asks, “Can I stay?” There is the briefest flash of a quite ordinary child’s delight.','There is no box. There is a little white bird in everybody’s pocket, including yours. Cat collects them in a pot.'],
  ['a very bad cake','Sep cuts the first slice with a bricklayer’s hammer. He cuts the next between his two hands.','He says your piece is unlucky. There’s something inside it. He’s right. It’s the tip of a hammer.','He has the icing laid down as a pavement. For the rest of summer people pass the house on tiptoe, picking up bits of almond.'],
  ['a night off the bench','Bess tries the case of a piece of cod accused of being sole. She is for a moment very nearly unable to keep the court in order.','The accused is discharged into a dish of butter. Nobody asks her to cut up anybody’s dinner or pay anybody’s bill.','She has brought witnesses for the defence. All of them are fish. One of them is a sole.'],
  ['a fair chance','Iggy puts a coin on the tip of his tongue and asks you to call it before he swallows. You make him spit it out.','Both sides say HAPPY BIRTHDAY. He checks a third time, just in case.','Both sides say YOUR TURN. He slips it behind your ear and finds it in the pocket of a very surprised goat.'],
  ['a night under the stars','Wick has a chart and a tube made of three old bills. You pass the tube round and each see a different light.','“I shall be terribly old when it gets here.” Wick holds your hand. “Good.”','Wick has painted tiny stars inside the lids of everyone’s hat. There’s a new moon on the end of your nose.'],
  ['a year in the garden','Lou has had his beard tied back with a yellow string. Every time he bows somebody plants a seed in it.','You go out on the roof together. It has taken years, but at last something planted by his wife is coming up through the boards.','There is a flower on every step down to the street. People are standing quietly in the road, waiting to see which one will open first.'],
  ['a dance with nobody watching','Doll teaches you a step which requires you to stand very still while the other person travels round the room at speed.','When the band stops, she takes one last turn by herself. You lock the door behind you. The floor goes on beating till morning.','She has tied blindfolds to the chairs. You hear a little old man say “Oh, so that’s what I look like.”'],
  ['a present without a price','Jay unties the same knot sixteen times, unrolling the string round both hands. There’s nothing in the middle.','When he looks up, everybody’s got hold of the string. There is a minute in which he hasn’t a thing to say.','He’s sewn pockets inside everyone’s sleeves. In yours a little note reads, IF FOUND PLEASE RETURN THE ARM.'],
  ['a day when nobody needs saving','Bran draws a circle in the honey and has to go on drawing it as the edges creep in.','A bee falls in. Before Bran can move, you scoop it out. For a long time you both watch it cleaning its feet.','Six spare hats sit on the table. Under each is a tiny cake. Whenever somebody takes one, a little voice inside the hat says “Thank you.”']
]
const job=['cake','speech','lookout','distraction']
export const partyInit=()=>({party:null,parties:{},partyDeck:0})
const told=p=>p.know.includes(p.target)
const eligible=(p,i)=>i!==p.target&&p.know.includes(i)
// Prefer the most complete matching. Returning a partial plan shows exactly
// which kinds of help have yet to reach the party.
function plan(f){
  const p=f.party,helpers=p.know.filter(i=>eligible(p,i))
  let best=[],size=-1
  function assign(row,n){
    if(size===4||n+4-row.length<=size)return
    if(row.length===4){best=row;size=n;return}
    for(const i of helpers)if(!row.includes(i)&&skilled(f,i,row.length))assign([...row,i],n+1)
    assign([...row,-1],n)
  }
  assign([],0)
  return best
}
export function spread(c,toast){
  const f=c.f,p=f.party
  if(!p||!p.know.length)return []
  const {pairs}=project(c,toast),reached=[]
  const tell=i=>{if(i!=null&&!p.know.includes(i)&&!reached.includes(i))reached.push(i)}
  for(const i of p.know){
    if(p.hush===i)continue
    if(f.seats.includes(i)){
      for(const {a,b,next} of pairs)if(next>=1&&(a===i||b===i))tell(a===i?b:a)
    }else{
      // Off the bench, the first strong tie in family order hears.
      const outside=ids.filter(j=>i!==j&&!f.seats.includes(j)&&tie(f,i,j)>=2)
      outside.sort((a,b)=>tie(f,i,b)-tie(f,i,a))
      tell(outside[0])
    }
  }
  return reached
}
export function gossip(c,reach){
  const p=c.f.party
  if(!p||!p.know.length)return
  p.hush=-1;p.meals++
  if(reach.length){
    p.know.push(...reach)
    c.log('The party reaches '+reach.map(who).join(', ')+'.'+(reach.includes(p.target)?' '+who(p.target)+' is planning a counter-surprise.':''))
  }
}
const list=ix=>ix.map(who).join(', ')||'nobody'
export function whisper(c,toast){
  const p=c.f.party
  return p?.know.length?'Party news reaches '+list(spread(c,toast))+'.':''
}
function jobs(f){
  return plan(f).map((i,j)=>job[j]+' · '+(i<0?'needs '+gifts[j]:who(i))).join(' / ')
}
export function partyScene(c){
  const f=c.f,p=f.party
  if(f.page!=='party')return
  if(!p)return 'One birthday per person. Choose a relation who has two trust. A surprise gives you three coin. A guest who hears about it secretly arranges a present for you instead. Either way, the birthday guest can later share a skill with a neighbour from the same deck.\n\n'+decks[f.partyDeck][0]
  const lines=birthdays[p.target]
  return [
    who(p.target)+' would like '+lines[0]+'. '+(told(p)?'They know. Expect a counter-surprise.':'It’s still a secret.')+' '+p.meals+' suppers.',
    p.know.length?'In the know · '+list(p.know)+'. '+(p.hush>=0?who(p.hush)+' will keep quiet next supper.':'You can ask one person to keep quiet.'):'Tell one person to start. Only people who know can help. Get word to four helpers with the right skills.',
    jobs(f),
    'After supper anyone who knows tells friendly neighbours. People off the bench tell their closest friend also off the bench (tie 2 or more, first by deck and list order on ties). News travels one step. The birthday guest can pass it on but can’t take a job.',
    p.know.length?'Serve to spread the news. Check the forecast on either dish.':'',
    decks[f.partyDeck][0]
  ].filter(Boolean).join('\n\n')
}
function finish(c){
  const f=c.f,p=f.party,i=p.target,[wish,openScene,secret,known]=birthdays[i],helpers=plan(f)
  c.log(openScene+' '+(told(p)?known:secret))
  f.parties[i]=told(p)?2:1
  if(told(p)){
    const gift=kin[i].item
    c.give(gift,2);c.log('Your present · two '+c.item(gift).name+'.')
  }else c.give('coin',3)
  for(const j of helpers){nurse(f,j);change(f,i,j,1)}
  nurse(f,i,2)
  c.xp('heart',2)
  f.party=null;open(f,'')
  if(Object.keys(f.parties).length===16){
    c.mark('cake','Remembered all sixteen birthdays')
    c.give('cousinsCrown')
    c.log('You wake up with a dry mouth and a little paper crown pinned to the pillow. “You didn’t think we were going to forget yours?”')
  }
}
export function partyActions(c,add){
  const f=c.f,p=f.party
  if(f.round<1)return false
  if(!f.page||f.page==='table'){
    if(Object.keys(f.parties).length<16)add('party',p?'Plan '+who(p.target)+'’s birthday':'Plan a surprise party',{hours:0,hint:p?jobs(f):'Start a secret among the family.'},()=>open(f,'party'))
    return false
  }
  if(f.page!=='party')return false
  back(f,add)
  if(p){
    add('partyTable','Lay the table',{hours:0},()=>open(f,'table'))
    if(p.know.length){
      add('cake','Hold the party',{disabled:plan(f).includes(-1)?'Fill all four jobs':'',hours:3,hint:'The hosts and birthday guest grow closer. '+(told(p)?'Get two '+c.item(kin[p.target].item).name+'.':'Three coin.')},()=>finish(c))
      if(!told(p))add('inform','Let '+who(p.target)+' in on it',{hours:0,hint:'They plan a present instead. The party continues.'},()=>{
        p.know.push(p.target);c.log('“Good,” says '+who(p.target)+'. “Now pretend I don’t know.”')
      })
    }
    add('cancelParty','Abandon these plans',{hours:0,hint:'Start over at any time. No birthday spent.'},()=>{f.party=null})
  }
  for(const [j,[name]] of decks.entries())if(f.partyDeck!==j)
    add('partyDeck'+j,name,{group:'Other decks',hours:0,hint:names(ids.slice(j*4,j*4+4))},()=>{f.partyDeck=j})
  for(const i of ids.slice(f.partyDeck*4,f.partyDeck*4+4)){
    const group=decks[f.partyDeck][0],hint=giftsOf(f,i)+' · trust '+f.trust[i]
    if(!p){
      if(!f.parties[i])add('birthday'+i,'For '+who(i),{group,hours:0,hint:hint+' · wants '+birthdays[i][0],disabled:f.trust[i]<2?'Needs 2 trust':''},()=>{
        f.party={target:i,know:[],meals:0,hush:-1}
      })
    }else if(!p.know.length){
      if(i!==p.target)add('tellGuest'+i,'Tell '+who(i),{group,hours:0,hint},()=>{p.know=[i]})
    }else if(p.know.includes(i)){
      add('hush'+i,(p.hush===i?'Let talk · ':'Ask for silence · ')+who(i),{group,hours:0,hint:hint+'. Applies for one supper.'},()=>{p.hush=p.hush===i?-1:i})
    }else add('news'+i,who(i)+' · not told',{group,disabled:'Use supper to spread the news',hint,hours:0},()=>{})
  }
  return true
}
