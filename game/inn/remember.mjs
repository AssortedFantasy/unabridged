// Relationships at the old table persist independently of the travelling
// character’s current name and job. The name used here can become a public
// byline, a private name or a pretence that finally has to be corrected.
import {oldFriends} from './past.mjs'
import {names,list,bond,here,trust,tap} from './common.mjs'
const say=list('An old acquaintance')
const toast=list('What the house knows')
export const identity=()=>({alias:'',word:'',publicName:'',chapter:0,card:'',career:'',front:'',read:0,event:0,chosen:-1,oldWord:'',next:0,talked:[],asked:0,published:false,acclaim:0,license:false})
const person=c=>oldFriends[c.past]
export const handle=c=>c.f.alias||c.name
export const hidden=c=>c.f.word==='deny'
export const noticed=c=>c.f.word==='open'||c.f.published
export const special=c=>c.past&&person(c)?.talent.slice(0,3).includes(c.job)
const collars={
 ward:'Before you sit, Jaw turns the shield rack round so the straps lie where your hand expects them. “Long time since we had anybody take the seat that faces the door.”',
 wolf:'The stable lad brings out a whole headstall for your opinion. He’s put the cheek straps on backwards. You catch him watching your face to see if you’ll say so.',
 edge:'Nettle puts the wet money tray at your elbow. “If they come collecting for the company, I never saw you take a penny.”',
 folio:'Reed has left a space in the margin of a chart for somebody who knows how to keep a descender out of the tide tables. Nettle puts the chart in front of you.',
 oracle:'The potboy starts to sweep the mutton bones off your place. You can see the moment he thinks better of it. The little one points straight at the stairs.',
 glass:'Oates wants you to look at a chip of green glass out of the chapel window. He reckons it used to bring the singing closer.',
 waste:'You ask after the rag bin. Three clean towels disappear from the rail before you can turn round. Linnet holds the lid up for you.',
 join:'“Lean a moment.” The keeper puts your weight on the end of the bench to make it rock and looks at you expectantly.',
 clock:'Three people present you with exactly the same stopped watch. By the third you know which of them it belongs to.',
 palm:'The keeper lays a very small, very empty purse beside your left hand. “A little something for the practice.”',
 barter:'The two men at the near end of the bench stop dealing. “There’s somebody here could tell us whether we’ve just done each other out of the same goat.”',
 salt:'A rolled customs declaration comes down the table to you with a little red line through the box marked NOTHING TO DECLARE.',
 field:'The women coming off shift at the bakehouse leave you the sweep of a clean board. Three handfuls of good grain in it.',
 bear:'Under the settle somebody has put a wool blanket and a folded coat for your head. The black hound moves an inch to make room.',
 ford:'There is a wet mark across the wall about the height of your knee. The keeper wants a river guide’s opinion of the high water. It’s on the wrong side of the wall.',
 hand:'“Two stitches, if that.” A man in a barrel maker’s apron presents a split thumb. You see another two waiting behind him.',
 house:'Before you can hang up your own coat you’ve taken charge of three others, the privy key and an old gentleman from the ferry.',
 oath:'The men making a bargain by the hearth have left the third place for you. Each one asks privately if you remember faces.'
}
function fame(c){
  if(c.done('village:widowed'))return 'Nettle lays out a second spoon by habit. It is there for half a breath before she catches herself.'
  if(c.done('village:all'))return 'They’ve had a whip-round at the Cut to see you get the first pint. The pennies are still wet.'
  if(c.done('key:ride'))return 'They say “Good morning, Sir Pim” to your heart. Somebody inside you answers before you do.'
  if(c.done('key:wake'))return 'A whole company of strangers at the back stand up for you. They sit again in a great wave of embarrassment.'
  if(c.done('key:house'))return 'A mouse in a smart little saddlecloth has been waiting at your place with the visiting cards of the two captains.'
  if(c.done('core:home'))return 'Beck has chalked your name next to the fire. The best end of every loaf for the person who brought Rue back.'
  if(c.done('core:post'))return 'There is a letter for you from a sawyer, still with the smell of the other wood on it.'
  if(c.fame>=30)return 'A youngster at the bar has a book open at the picture of you. Nettle closes it gently on his finger.'
  if(c.fame>=10)return 'Somebody knows your name at every table. Somebody at each of them has heard a quite different account of your doings.'
  if(!c.count('coin'))return 'The keeper has noticed the shape of your purse. She brings you a full bowl and puts a spoon across it, which means it’s paid for.'
  if(c.count('coin')>=50)return 'In the private corner two men have laid a clean cloth for you. In front of each plate, a beautifully folded subscription list.'
  return ''
}
export function door(c){
  const f=c.f,d=person(c)
  if(!f.word&&d)return [d.approach,c.wears(d.clue)?d.sign:'',collars[c.job],fame(c)].filter(Boolean).join(' ')
  if(!f.alias)return [c.name==='Wayfarer'?'“What shall we call you?” Nettle has a piece of chalk ready.':'“'+c.name+'?” Nettle tries the sound of it twice before touching chalk to the back of your chair.',collars[c.job],fame(c)].filter(Boolean).join(' ')
  if(f.career!==c.job&&c.job)return collars[c.job]
  if(f.chapter===3&&c.hour>=f.next)return 'A packet from '+d.guest+' sits under a saucer at your place, addressed to '+f.publicName+'.'
  if(f.chapter===4&&!f.closed)return 'There is something caught in the shutter by your old seat. Nobody else seems to have noticed it.'
  if(f.word==='deny'&&c.fame>=f.acclaim+4&&!f.published)return 'The papers have got hold of your name. '+d.guest+' has folded that side of the sheet underneath.'
  return 'A chalk mark on the back of your chair · '+f.alias+'.'+(f.published?' The story has been told here so often it’s acquiring a little tune.':'')
}
export const callTitle=c=>!c.f.word&&person(c)?'Answer '+person(c).guest:c.f.alias?'Your place at the table':'Give the house a name'
export function memoryScene(c){
  const f=c.f,d=person(c)
  if(!f.word&&d)return d.approach+'\n\n'+d.question+(c.wears(d.clue)?' '+d.sign:'')
  if(!f.word)return 'The little slate on the back of the chair will keep the name you give the house. No need to tell them the rest.'
  const stories={open:'The whole room heard you claim the story.',quiet:'Only '+d.guest+' and one trusted friend know your part in it.',deny:'You said it was a case of mistaken identity.'}
  return handle(c)+' · '+stories[f.word]+' '+memoryJournal(c)+(f.card?'\n\n“'+f.card+'”':'')
}
const sayIt=(c,d,word)=>{
  const f=c.f
  f.word=word;f.chapter=1;f.publicName=handle(c);f.alias=f.publicName;f.career=c.job;f.acclaim=c.fame
  if(word==='open')bond(c,d.friend,2)
  if(word==='quiet')bond(c,d.friend)
  if(word==='deny'){c.xp('guile',2);f.tells[d.friend]=['truth','lie'];if(['oat','jaw','reed','pet'].includes(d.friend))f.tells[d.friend].reverse()}
  const prose=word==='open'?d.public:word==='quiet'?d.private:d.deny
  c.log(prose+'\n\n'+(word==='deny'?'There’s to be another meeting, whether you say who you are or not. ':d.guest+' has asked you for a little help. ')+c.place(d.place).name+'.')
}
export function memoryJournal(c){
  const f=c.f,d=person(c)
  if(!d)return ''
  if(f.chapter===1||f.chapter===2)return 'Meet '+d.guest+' at '+c.place(d.place).name+' about '+d.what+'.'
  if(f.chapter===3)return f.next>c.hour?'A reply for '+f.publicName+' at the Firkin in '+(f.next-c.hour)+' hours.':'Pick up the letter for '+f.publicName+' at the Firkin.'
  if(f.chapter===4&&!f.closed)return 'Look under the shutter at your place in the taproom.'
  return ''
}
function initial(c,add,d){
  const f=c.f
  const chalk={label:'Name at the Firkin',initial:handle(c).slice(0,40),limit:40}
  if(!f.word&&d){
    say(add,'openpast','Answer across the room','Gain 2 trust with '+names[d.friend]+'. The village may hear of it.',()=>sayIt(c,d,'open'))
    say(add,'quietpast','Ask for a private word','Gain 1 trust with '+names[d.friend]+'. Keep it between friends.',()=>sayIt(c,d,'quiet'))
    say(add,'denypast','Say they have the wrong person','Choose a local name and learn '+names[d.friend]+'’s tells instead. You can set the record straight later.',alias=>{
      f.alias=alias||f.alias||c.name;sayIt(c,d,'deny')
    },{input:chalk})
  }
  toast(add,'alias',f.alias?'Change the name on the chair':'Name your place','Only here at the Firkin. Older letters keep their original address.',alias=>{
    const older=f.alias
    f.alias=alias||c.name;f.career=c.job
    c.log('Nettle writes “'+f.alias+'” in the curl of the fox’s tail.'+(older?' You can still read the old name under it when the light comes in at an angle.':' “There you are. Come in filthy, come in late, come in without your head, we’ll know which place to set.”'))
  },{input:chalk})
}
export function memoryActions(c,add){
  const f=c.f,d=person(c)
  initial(c,add,d)
  if(f.word==='deny'&&!f.published)toast(add,'own','Tell the truth to '+d.guest,'Undo the denial in private. Keep the old address on any letter.',()=>{
    f.oldWord='deny';f.word='quiet';bond(c,d.friend)
    c.log('“I know,” says '+d.guest+'. “I was afraid you’d leave it so long one of us would die.” They wait for you to say the thing you came to say.')
  })
  if(f.word==='quiet'&&!f.published)toast(add,'tellall','Tell the room about '+d.what,'Make it public in Malt End too. Trust +1 with '+names[d.friend]+'.',()=>{
    f.word='open';f.published=true;bond(c,d.friend)
    c.log('You stand with both hands on the back of the chair. Somebody makes a joke to set you at ease. The joke goes on much too long. And then you hear yourself telling them all.')
  })
  if(f.chapter===3&&c.hour>=f.next)say(add,'unseal','Break the seal','Read the answer. It may disagree with you.',()=>{
    f.chapter=4;f.read=c.hour
    const line=d.answer[f.chosen]
    c.log('“Dear '+f.publicName+'.”\n\n'+line+'\n\n'+(f.word==='deny'?'The signature has been cut off with a pair of shears.':f.card?'At the foot of the sheet your own words come back to you. “'+f.card+'”':'The last half of the page is left blank.')+'\n\nSomething knocks twice against the shutter.')
  })
  if(f.chapter===4&&!f.closed){
    say(add,'shutter','Lift the shutter','Take what they sent. The rest can wait.',()=>{
      f.closed=true;c.give('innPacket')
      c.log(d.last+' You keep it in your pack between two stiff pieces of card.'+(f.word==='deny'?' Under the card it says “For the stranger”.':''))
      c.mark('kept','Kept a little of the old life')
    })
    say(add,'refuse','Leave the packet there','Close the story here. Nothing else will be asked.',()=>{
      f.closed=true;c.mark('spare','Let the old life go')
      c.log('You ask Nettle to deal with it for you. She looks up once to be quite sure, then carries on with what she was doing. Next morning the sill has been scrubbed white.')
    })
  }
  if(c.job&&f.career!==c.job)toast(add,'newjob','Tell them what you do now','Your place in the house remembers your new trade.',()=>{
    f.career=c.job;c.log(collars[c.job]+' The keeper makes a little correction in her book.')
  })
  if(c.count('coin')===0&&!f.credit)toast(add,'credit','Accept a meal on the slate','A loaf and 3 coin. Return the favour when you can.',()=>{
    f.credit=true;c.give('coin',3);c.give('bread');c.log('“You can give it back to the next one.” Nettle makes a tiny mark under your name. A spoon across a bowl.')
  })
  if(c.count('coin')>=10&&!f.paid)toast(add,'feednext','Leave a meal for the next arrival','A permanent place for someone without money. Free feasts at the bar.',()=>{
    f.paid=true;c.mark('slate','Kept a free place at the Firkin');bond(c,'net',2)
    c.log('You point to the empty chair. Nettle puts down another bowl. The next person to come in takes one look at it, sits down and starts eating without taking off his coat.')
  },{cost:{coin:10}})
  if(c.fame>=10&&!f.license)toast(add,'guest','Write a line in the little book','The house will sell copies after each new deed.',sentence=>{
    f.line=sentence||'I was here.';f.license=true;f.sales=c.fame
    c.log('“'+f.line+'”\n\nOates tries to show you how to draw your own face in five strokes. The boy waiting with the book would much rather have your signature.')
  },{input:{label:'Dedication',initial:'For whoever comes after me.',limit:100}})
  if(f.license&&c.fame>f.sales)toast(add,'royalty','Collect the book money',(c.fame-f.sales)*2+' coin. The same line in every copy.',()=>{
    c.give('coin',(c.fame-f.sales)*2);f.sales=c.fame
    c.log('“'+f.line+'” You see it about the house. On the flyleaf of somebody’s Bible. In the ash by the door.')
  })
}
export function outsider(c,add){
  const f=c.f,d=person(c)
  if(!d||d.place!==c.at||!f.word||f.chapter>2)return
  if(f.chapter===1){
    say(add,'again','Find '+d.guest,d.what+'. '+(hidden(c)?'They know you as '+handle(c)+'.':'They asked you to come.'),()=>{
      f.chapter=2;c.log(d.return+'\n\n'+(hidden(c)?'“You’ve no part in this,” says '+d.guest+'. “I suppose that’s why I can ask you.”':d.reveal))
    },{hours:1})
    return
  }
  if(hidden(c)&&!f.found)say(add,'corner','Look for what they held back','Your old life put the thing within reach.',()=>{
    f.found=true;c.log(d.reveal)
  })
  if(!f.card)say(add,'send','Write what you remember','Give them words they can keep. Optional.',line=>{
    f.card=line||'I remember.';c.log('You slip them the little square. “'+f.card+'” They read it so carefully it could be instructions for getting out of a burning house.')
  },{input:{label:'A sentence for '+d.guest,limit:100,initial:'I remember.'}})
  const finish=(choice,line)=>{
    f.chapter=3;f.next=c.hour+(f.word==='open'?12:f.word==='quiet'?24:36);f.chosen=choice
    c.mark('return'+c.past,'Went back for '+d.guest)
    c.xp(d.skill,choice===2?3:2)
    const id=d.payout[choice],amount=id==='coin'?18:id==='bread'?4:1
    c.give(id,amount)
    if(choice===2){bond(c,d.friend);f.partners=true}
    c.log(line+'\n\n'+d.guest+' sends you away with '+amount+' '+c.item(id).name.toLowerCase()+'. The reply will go to '+f.publicName+' at the Firkin.')
  }
  for(const [i,[title,hint,line]] of [d.open,d.hush].entries())say(add,'settle'+i,title,hint,()=>finish(i,line),{hours:2,cost:i===1?{[d.price]:1}:{}})
  const [,,,title,line]=d.talent
  say(add,'profession',title,'A third way for someone trained in '+({siege:'arms',chart:'lore',mill:'craft',cell:'guile',field:'the wild',court:'heart'})[c.past]+'. Become partners.',()=>finish(2,line),{hours:4,disabled:!special(c)?'Choose a calling in your original skill.':hidden(c)&&!f.found?'Look for what was held back first.':''})
}
