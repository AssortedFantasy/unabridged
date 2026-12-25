// Crew entries define the first conversation, a personal errand with two
// possible destinations and the epilogue that feeds back into the household.
// Mark guild:friend<Name> on either ending. f.people[Name].end is 1 or 2.
import {famous,has,study,bond,known,ready,status,named,gear,traits,squad,skills,near,built,link,list} from './common.mjs'
import {lessonText} from './kit.mjs'
import {personal} from './lives.mjs'

const faces={
  Noll:{
    title:'Noll Bright, retired lancer', v:[3,1,1,1], skill:'blade', job:'forge',
    intro:'A man in his sixties is undoing his bootlaces with the tip of a sword. “Now the little bow,” he says to three attentive girls. “You lose marks if you cut the string.”',
    toast:'Noll takes off his left leg to show you how the spring works. There’s an alphabet scratched inside the socket. “Had five months flat on my back to learn it. Read me a bit of that and see if I can follow.” By the small hours you’ve finished a whole love story.',
    at:'pass',ask:'Find the memorial to Horse',
    trouble:'Below the stone cavalry charge stands a bucket full of dead flowers. Noll picks them over. “Horse was my mare’s name. Meant to change it when I got to know her. Then it suited. Every animal up there was a real bloody person and they’ve left their names out.”',
    a:['mine','Chisel in the names',{ore:1},2,'A mason’s boy comes up on his free day. They’ve enough names before dinner to fill the first slab. In the evening a blind man runs his thumb along it and laughingly accuses Noll of stealing his horse.'],
    b:['green','Teach the children the muster',{},3,'Noll still has all five hundred beasts by heart. A very little girl marches past wearing a picture of a carrot, calling “Horse Bright, present!” The names quickly become counting rhymes, street cries and, in one case, a curse.'],
    home:['Noll runs classes in stone lettering now. The hardest part, he says, is getting the names right.','The wooden horses in the yard have names now. The best one has a warm wet nose.'],
  },
  Moss:{
    title:'Moss, warren keeper',v:[1,3,2,0],skill:'wild',job:'wood',
    intro:'A woman in a rabbit coat beckons you down under the table to show you how they got into the cellar. “I like them,” she says. “I can like things and eat them.”',
    toast:'She shows you the soft thump you can make with a heel to warn of a fox. Two quick taps from the hall floor. “That means we heard you, idiot. My brother put a live one down there once and that was the end of our Christmas.”',
    at:'woods',ask:'Dig up a little painted egg',
    trouble:'Moss holds the egg to your ear. A heartbeat, so fast it hums. “It’s the king of the rabbits, if you believe my grandfather. Lay it where you want the warrens to run. We could settle the bare country or eat well in town forever.”',
    a:['fell','Bed the egg in the heather',{herb:1},1,'A seam runs across the moor, then another. Moss shivers all the way back down the hill. Having done a grand thing she finds she wants to be a girl again, holding an egg in both hands.'],
    b:['market','Buy a corner of the common',{coin:2},0,'A fox and four widows arrive at the same time. Moss gives the widows clubs. Long after dark, you can still hear the bright thudding of those old women’s feet at their work.'],
    home:['Heather comes up between the flags every spring. Moss can taste it in the stew.','Once a week the four widows take Moss out on the town. The fox gets the fifth share.'],
  },
  Ione:{
    title:'Ione Vinegar, plumber',v:[0,1,3,2],skill:'craft',job:'smelt',
    intro:'“I did the lift at the public bath. I can get us up any tower you like so long as the owner doesn’t mind a bit of damp.” A little jet of water spouts from her cuff as you shake.',
    toast:'She tells you in loving detail how to solder a lead pan without poisoning a family. Her father could do it standing on his head. The story of why he had to is good enough to make you order a second bottle.',
    at:'quay',ask:'Open the pipe under the ferry',
    trouble:'You let a few dozen little silver men run into a jar. “Farmers from up the valley. Their pumping station ate them with the flood. I’ve been looking for a way to pour them back.” One of the men holds up a dripping hat.',
    a:['under','Pour them into the deep lake',{oil:1},1,'In water that has never seen the sun they take their old size back. They walk ashore in single file. One man’s boots go on running with water for a week.'],
    b:['vine','Find them a vineyard',{wood:1},3,'The men vote by shaking the jar. Yes, they’d like to live among the grapes. They run up the vines before your eyes. The first bottle of the new year arrives at your door on its own little legs.'],
    home:['The new lift is working. Mind the puddle at the top. A very large hat may come up through it.','Ione has put in a tap for wine, very low down, reachable from a sitting position.'],
  },
  Rueben:{
    title:'Rueben Scald, greenroom lawyer',v:[1,0,2,3],skill:'heart',job:'bake',
    intro:'A lean boy with a hairline moustache stands on a chair, trying to get a perfect echo. The players of Lorn hire him to quarrel with the gallery on first nights.',
    toast:'He counts the chairs in the room, looks up and blurts out “I have no idea what to say.” You sit for a time looking into the fire. “Thank you,” he says when you part. “I’ve been wanting to say that.”',
    at:'free',ask:'Answer a call from the gallery',
    trouble:'The audience has gone home. A chalk drawing of a woman on the boards keeps calling for the fool. “My first part,” says Rueben. “I drew her. Couldn’t afford two actors.” She demands her share of the receipts, seven years with interest.',
    a:['court','Sue the old management',{ink:1},3,'Rueben rips his cuff and shows the judges the signature tattooed on his skin. They agree it binds his employers as far as the tips of his fingers. All but one, which was missing on the day. She buys herself a theatre.'],
    b:['inn','Mount a reunion show',{bread:1},0,'He draws her a beautiful dress. In the third act she draws him a husband. He has to finish the scene very carefully, on account of tears. Your share of the gate buys white chalk for a year.'],
    home:['Rueben directs a chorus of chalk soldiers along the wainscot.','Rueben and his husband argue over who gets to do the drawing today.'],
  },
  Quince:{
    title:'Quince, taxidermist',v:[2,2,2,0],skill:'guile',job:'fish',
    intro:'The first thing you notice is the tiny round stitches holding the goose together. The second is the handful of grain the man is feeding it. The third is what the goose does to your shoe.',
    toast:'“There’s a kind of silence some people need.” Quince tells you about the long afternoons in his workshop with the families beside him. How they take the old dog home again and he lies in his usual place until one day they’re ready to let him go.',
    at:'fen',ask:'Follow a pair of backward tracks',
    trouble:'A great white hart has come unstitched at the throat. Inside, among the sawdust, are letters addressed to the living. Quince knows his late teacher’s hand. “This one’s for me. Would you read it? I don’t want to drop a stitch.” It asks him to finish the animal.',
    a:['still','Bring a new coat to the east bank',{cloth:1},2,'An old woman turns the seam. Quince slips a needle between her knuckles and together they work away down the belly. The hart rises with a little grunt. The first two strides are difficult.'],
    b:['ruin','Make the hart a postbox',{wood:1},3,'He sits the beast upon a plinth, with a handsome slot in its throat. Letters go in on Sundays and sometimes an answer comes out on Monday morning among the wood shavings.'],
    home:['The white hart looks in at the windows when the light is right. Quince grows roses for it.','A bag of shavings goes out with the post now. The cook wears a letter tucked into her hair.'],
  },
  Braid:{
    title:'Braid Two-Mothers, divers’ mate',v:[1,3,0,2],skill:'lore',job:'salt',
    intro:'A little crowd listens to a woman singing very slowly in a language of clicks and trills. “Directions home,” she explains. “I’m teaching my mother. She’s from the dry side.”',
    toast:'Braid unrolls a waxed hide covered in straight lines. “Map of the ocean. Only each line is a journey and this part here is where you should be hungry. Better hope you had a big breakfast.”',
    at:'coast',ask:'Call to the wet mother',
    trouble:'The water makes a hill. High up in it, a woman with the head of a seal kisses Braid on the forehead. She has come to the end of her long lease of the sea. Her daughter must choose a new home for her before the tide runs out of the world.',
    a:['jade','Rent the river mouth',{fish:1},1,'They grant her two miles of fresh and three of salt. On the first night both mothers go to bed in a rocking boat, one on either side of the floor. Braid takes the oars.'],
    b:['sky','Lease a raincloud',{rope:1},0,'A length of rope holds the new house to the earth. On clear nights you can see the old seal swimming laps above the moon. They take their meals on a blanket just below.'],
    home:['Two mothers take turns sending Braid baskets of oysters, each sorted very carefully by colour.','The rain that falls on the kitchen garden is very slightly salt.'],
  },
  Dace:{
    title:'Dace of the Bend, outlaw',v:[3,0,0,3],skill:'guile',job:'spin',
    intro:'A small handsome man has hooked a thumb into the iron collar round his neck. “Pardon expires when I take it off. Never said anything about what I could do while wearing it.”',
    toast:'He offers to show you how to cry at will. “Think of someone you love and a place they’ll never see.” He is still looking at the wall a good while later.',
    at:'red',ask:'Ask the smith to read the collar',
    trouble:'The letters inside the ring are very small. Good for the life of the wearer or the king, whichever ends first. Dace sighs. “They’ve gone and dug my king up. They’re putting him on trial and I’m bound to hang twice.”',
    a:['court','Appear as the king’s property',{cloth:1},3,'The crown pleads poverty. You point out the cost of twice feeding a condemned man for the rest of his sentence. The clerk enters a neat zero. Dace gets to keep the collar.'],
    b:['glass','Give the collar to a reflection',{},2,'The reflection has been looking for a way to get itself hanged for years. It comes back the following spring with a silver scar and a petition for better conditions on the other side.'],
    home:['Dace grows little flowers inside the iron ring. They climb out by night and run wild.','At the foot of the stairs you can look into a little glass and meet the other Dace. He still needs signatures.'],
  },
  Purl:{
    title:'Purl, survivor of the Fifth Stair',v:[1,1,3,3],skill:'craft',job:'oil',
    intro:'“Try jumping.” Your feet fail to leave the ground. A stout woman lets go the invisible thread she’s been working on. “That one’s for giants. I can take up as much or as little as you need.”',
    toast:'Purl has little love for the heroes who found her under the stair. “I was trying to say where the others were and they went away to get someone important to see me come out.” She mends a little hole in your sleeve. “You came right down.”',
    at:'high',ask:'Count the missing steps',
    trouble:'Four. A gap. Six. Purl gives you one end of a line. “When the fifth went it took my village halfway to the ground. Hold this to your teeth.” A hum. A dog somewhere in the middle distance. Voices counting up, over and over, as far as five.',
    a:['frost','Splice them onto a waterfall',{rope:1},2,'Cottages rise out of the steam one at a time like beads on a thread. Each brings a little garden. Each has a ladder up to the next. Purl very carefully knots the two ends together.'],
    b:['clock','Stitch a fifth hour into the morning',{ink:1},1,'Only the early risers see the town. If you lie abed you’ll miss the pie cart, the little post office and the chance to have your fortune told by a dog. Purl drops in every day before breakfast.'],
    home:['Strings from the stairwell ring bells in the new village. Purl takes orders for repairs.','Every morning Purl hangs a slightly different fortune over your bed. Today it says GOOD DOG.'],
  },
  Acre:{
    title:'Doctor Acre, surveyor of graves',v:[2,3,2,1],skill:'lore',job:'ore',
    intro:'A very large woman in a very small cap is taking the measurements of the floor with her stride. “Enough for a good thirty if you stack. What did you say you were using it for?”',
    toast:'She likes to be told what’s growing over people she knew. You spend a pleasant hour looking up common flowers in a book. Her wife, she says, has the best of it. A beautiful yellow pear.',
    at:'orchard',ask:'Visit the yellow pear',
    trouble:'“Oh,” says the doctor. “Oh, Siddy.” The tree has walked. There’s a trail of pits in the grass. You follow it round to a nursery where all the seedlings look like one woman, twenty times, waiting with varying degrees of patience to get on with life.',
    a:['vine','Graft them into a single tree',{knife:1},0,'It takes all winter in one end of the orchard and a half-hour in the other. When the graft takes, the doctor’s wife asks first for a comb and then a solicitor. There are several small matters now of joint ownership.'],
    b:['steppe','Plant a travelling grove',{wood:1},3,'Twenty carts take twenty women out to see the world. Acre gets her first letter before they’ve gone a mile. “You put me on backwards. Come and sit with me so I’ve something to look at.”'],
    home:['A little pear branch taps on the doctor’s window in the mornings. They’re having the lintel raised.','Twenty yellow pears sit on a windowsill. Some have come a very long way.'],
  },
  Lark:{
    title:'Lark-at-Arms, giant’s last squire',v:[4,1,2,1],skill:'blade',job:'wash',
    intro:'Lark has a beard down to his knees and an infant’s rattle over one shoulder. “My master’s mace. He took it from a baby. Well, the baby was a danger.”',
    toast:'“I loved him dearly,” says Lark. “We had an understanding. He would tell me if I was about to do something stupid. Me, if he was about to do something cruel. It should have been the other way round.”',
    at:'bone',ask:'Walk among the ribs with Lark',
    trouble:'A tall girl sits with her head against a whale arch, humming. The rattle swings into time. “It’s her,” says Lark. “She’s been looking for it all these years.” She wants to wake her father. Lark has seen the size of the man’s footprints.',
    a:['under','Wake him in deep water',{oil:1},0,'The lake rises to the second storey. The giant can barely move for the weight of water on his limbs. Lark sits on his shoulder and makes the case for a small quiet life. The girl takes her father’s hand.'],
    b:['ink','Draw them a country',{ink:1},1,'Your hand aches long before the first field is big enough. Lark takes over. Soon the tide will be in. You work in a frenzy to draw the coastline, turn around and see two small figures already walking along it.'],
    home:['Lark’s new mace is a gift from the family. If you listen closely it plays a little tune.','Lark makes a map for every departing company now. Sometimes a very large hand points out the way.'],
  },
}
export const ids=Object.keys(faces)

function recruit(c,k){
  const f=c.f,h=faces[k]
  f.people[k]={v:[...h.v],bond:0,until:0,kit:'',jobs:0,lead:0,errand:false,end:0}
  c.log(h.intro+'\n\n'+k+' hangs a cup over the stove.')
}
const former={
  field:['Moss','Moss recognises the telltale black stains on your old coat. “Had that rain three counties over. We lived on what we caught. I’ll show you.”'],
  mill:['Ione','Ione knew the old millwright. “Always showed us the vice the young one made. So you’re the young one.”'],
  chart:['Ione','Ione unfolds the sheet of the atlas that made you leave home. There’s a hand-drawn network of drains running out from the little comma. “I’ve a few additions.”'],
  court:['Noll','“You sang at that wedding. My niece was there.” Noll sings the first few lines quite tunefully, holding his place in the song on the fingers of his hand.'],
  siege:['Noll','Noll heard the same drums you did, on the far side of the wall. You lift your cups to the ones who had no spring.'],
  cell:['Moss','“I saw what they did to you. Tried to get through to you but when I got there someone had done it already.” Moss takes the chair beside yours.'],
}
export function doorstep(c){
  const k=former[c.past]?.[0]
  if(c.fame>=20)return 'Avice sends a runner to clear the stair. “'+c.name+' needs to get through.” Someone higher up starts telling the story of '+Object.values(c.state.marks).at(-1).title+'.'
  if(k)return k+' catches your eye. There’s something familiar about that face.'
  return ''
}
export function sign(c){
  c.f.joined=true
  for(const k of ids.slice(0,3))recruit(c,k)
  if(former[c.past]){
    const [k,line]=former[c.past]
    bond(c,k,2);c.log(line+' '+k+' will already trust you with a private errand.')
  }
  if(c.fame>=20){
    c.f.rail.push('seal')
    c.log('The council has sent over a full set of court seals, addressed to '+c.name+' personally. They’re on the peg rail.')
  }
  c.mark('signed','Took the red book at the Adventurers’ Guild')
  c.log('“You’ve a hand fit to write a letter home,” says Avice. “That’ll serve.” She passes you the red book, the key to the old brewery and a stack of bills. Three cups already hung. Plenty of room for yours.\n\nTry the contract board. Pick a captain and up to two others. The parish pays expenses on your first run. For company on the road instead, choose a name on the roll.')
}
function recruitRule(c,id){
  const f=c.f
  if(c.fame>=30&&id!=='Lark')return ''
  switch(id){
    case 'Rueben':return c.rank('heart')>=2||f.wins||famous(c,'stage:company','bar:admitted')?'':'One success or Heart 2'
    case 'Quince':return c.rank('wild')>=2||f.wins>=2||c.done('hunt:first')?'':'Two successes or Wild 2'
    case 'Braid':return c.state.seen.coast||f.wins>=3||has(c,'fenBoat')?'':'Visit Shingle Bay or win three jobs'
    case 'Dace':return f.wins>=4||famous(c,'heist:returned0','silk:union','host:peace')?'':'Four successes, a pardon for a stride, a union or peace'
    case 'Purl':return f.ruins.length||c.done('crag:home')?'':'Finish a guild ruin or bring a party home from Mount Tod'
    case 'Acre':return f.ruins.length>=2||famous(c,'library:editor','pack:kin','loop:tomorrow')?'':'Two ruins, six verdicts, kinship with wolves or a new day at Little Sunday'
    case 'Lark':return f.ruins.length>=3||c.done('lists:champion')?'':'Three ruins or win the Six Boards Cup'
  }
}
export function hiring(c,add){
  const waiting=ids.filter(k=>!known(c,k))
  for(const k of waiting){
    const h=faces[k]
    add('hire'+k,'Invite '+h.title,{group:recruitRule(c,k)?'Word from the road':'At the door',hint:traits(h.v)+' · '+h.skill+' coach',disabled:recruitRule(c,k),cost:{coin:2}},()=>recruit(c,k))
  }
  if(!waiting.length)add('photo','Sit for the company portrait',{hours:2,disabled:c.done('guild:roll')?'Already hanging in the hall':''},()=>{
    c.give('gem');c.mark('roll','Found a place for ten adventurers')
    c.log('It takes a hundred little sittings to fit the ten of them around a single painted table. The artist leaves a small bright mirror where your face should go. Avice pays you for the frames in kind. One gem.')
  })
}
export function roadHint(c,id){
  const p=c.f.people[id],h=faces[id]
  return p.end?h.home[p.end-1]:p.bond<2?'Reach 2 trust to hear a request.':p.errand?
    [h.a,h.b].map(([at,label])=>label+' at '+c.place(at).name).join(' OR '):h.ask+' at '+c.place(h.at).name+'. Bring '+id+' along.'
}
export const dossier=(c,id)=>{
  const h=faces[id],p=c.f.people[id]
  return h.title+'. '+(status(c,id)||'At home')+'. Trust '+p.bond+'/6. '+p.jobs+' jobs, '+p.lead+' wins as captain.\n\n'+traits(p.v)+'. '+(p.kit?gear[p.kit][0]+'. ':'Empty hands. ')+lessonText(c,id)+'\nTotal — '+traits(squad(c,[id]))+'.\n\n'+roadHint(c,id)
}
export function roll(c,add){
  const f=c.f
  if(f.page==='roll'){
    named(c).forEach((id,i)=>link(c,add,'meet'+id,id+' · '+(status(c,id)||'at home'),'member',traits(squad(c,[id]))+' · trust '+f.people[id].bond+'/6',i<5?'Old hands':'New faces',{focus:id}))
    link(c,add,'hire','Meet applicants','hire','Invite new members from town or the far roads.')
    return
  }
  const k=f.focus,p=f.people[k],h=faces[k]
  link(c,add,'roll','Company roll','roll')
  link(c,add,'career','Service book','career',personal(c,k))
  if(f.walk.includes(k)){if(!f.chat)dismiss(c,add,k)}
  else add('bring','Take '+k+' with you',{hours:0,disabled:status(c,k)|| (f.walk.length>=2?'Two already walking with you':''),hint:'Company on every road. Ask for help or send home at any time.'},()=>{
    f.walk.push(k);c.log(k+' takes down a coat and matches your step.')
  })
  if(!ready(c,k))return
  link(c,add,'teach','Write a field manual','teach','Demonstrate your skills and equipment. Replaces the previous drill.','Training')
  if(p.bond<6)add('talk',p.bond?'Stay up late with '+k:'Share a bottle with '+k,{group:'By the fire',hours:2,cost:{coin:1},hint:'+1 trust. At 2, travel together on a personal errand. At 4, gain +1 as captain.'},()=>{
    c.log(!p.bond?h.toast:h.home[p.end-1]||c.pick([
      'You play a dozen hands of a game with no name. '+k+' cheats a little, and so do you.',
      'The rain takes hours to pass. '+k+' shows you a way of folding a coat so the rain runs out of the pocket.',
      'You read the names around the hall door. One is still fresh enough for the splinters to catch in your sleeve. '+k+' knows a little about them all.',
    ]));bond(c,k)
  })
  add('lesson','Take a lesson in '+h.skill,{group:'By the fire',cost:{bread:1},hours:2,hint:'+2 '+h.skill+' experience. Trust 3 adds one.'},()=>{
    c.xp(h.skill,p.bond>=3?3:2);c.log('You change places. Now '+k+' gets to sit on the rail and criticise your footwork.')
  })
  const both=near(c,'yard','school')
  skills.forEach((s,i)=>{
    const room=i<2?'yard':'school',ceiling=built(c,room)?5:3, boost=both||c.rank(study[i])>=4?2:1
    add('train'+i,'Drill '+s+' ('+p.v[i]+' → '+Math.min(ceiling,p.v[i]+boost)+')',{group:'Training',hours:2,cost:{bread:1},disabled:p.v[i]>=ceiling?(ceiling===3?'Build '+(i<2?'shield yard':'night school'):'Fully trained'):'',hint:study[i]+' 4 or adjoining school and yard doubles progress. Personal errands can exceed 5.'},()=>{
      p.v[i]=Math.min(ceiling,p.v[i]+boost);c.xp(study[i]);c.log(k+' calls a halt, drains the water jug and does it again without looking.')
    })
  })
  if(p.kit)add('unclip','Return '+gear[p.kit][0]+' to the rail',{group:'Equipment',hours:0},()=>{
    f.rail.push(p.kit);p.kit='';c.log('The pegs in the hall are numbered in four different hands.')
  })
  for(const id of new Set(f.rail)){
    add('wear'+id,'Issue '+gear[id][0],{group:'Equipment',hours:0,hint:traits(gear[id][2])+'. Returns old gear.'},()=>{
      f.rail.splice(f.rail.indexOf(id),1);if(p.kit)f.rail.push(p.kit);p.kit=id;c.log(k+' tries it for size. '+gear[id][3])
    })
  }
  link(c,add,'kit','Make equipment','kit')
}
// Consent applies to exactly one job and one skill. Never discount travel,
// other adventures' costs, waits, puzzles or a fatal encounter.
function dismiss(c,add,k){
  add('home'+k,'Send '+k+' home',{group:'Travelling companions',hours:0,hint:'Returns to Brackenford immediately.'},()=>{
    c.f.walk=c.f.walk.filter(id=>id!==k)
    if(c.f.aid===k)c.f.aid=''
    if(c.f.partner===k)c.f.partner=''
    c.log(k+' takes the next wagon back to the guild.')
  })
}
const fires=[
  ['Moss','Noll','Moss is running circles round Noll, who has acquired a twitch in his wooden foot. “This is very good,” she says. “I’m getting a clear fox warning every fourth step.” They spend the evening tuning the spring.'],
  ['Ione','Noll','One takes off a leg and the other rolls up her sleeves. “You’ve been waiting all this time just to get your hands on my parts,” says Noll. Ione kisses him on the cheek and takes him apart on a clean white cloth.'],
  ['Moss','Ione','Moss is quite certain a rabbit could be sent through a pipe. Ione is quite certain too. You supply the paper. The first proposal for a national rabbit post runs to nineteen sheets.'],
  ['Dace','Rueben','They try to come up with a crime for which the penalty would be the same as the reward. Dace finally goes out to steal a kiss from a magistrate.'],
  ['Quince','Acre','After a long discussion of preservation methods the doctor takes the taxidermist aside and asks if he might be persuaded to do up a pear for her sometime.'],
  ['Purl','Braid','They spin a thin green thread from a tress of seaweed. Braid ties it loosely round her own wrist. By morning she has a whole waving forest attached to her arm.'],
  ['Lark','Dace','Dace slips through the eye of the rattle and makes it ring with his collar. Lark starts singing. By the time they finish the two of them are bathed in sweat. Dace swears he’s found his calling.'],
  ['Moss','Quince','She shows him how to make the little mouth go on chewing even while it sleeps. He shows her where to find the stitches on his own long fingers.'],
  ['Rueben','Purl','“I never had a sufficiently grand entrance.” Purl lets him down from the sky on a piece of string. He arrives feet first in a muddy ditch, to tremendous applause.'],
  ['Braid','Lark','The notion of a sea giant interests Lark so much that Braid teaches him the words to call one. She quietly advises you to find a way to keep him inland.'],
]
export function camp(c,add){
  const f=c.f
  if(!f.walk.length||f.run)return
  const group='Travelling companions'
  for(const id of f.walk){
    const h=faces[id],p=f.people[id]
    if(!p.end&&p.bond>=2){
      if(!p.errand&&c.at===h.at)add('ask'+id,h.ask,{group},()=>{p.errand=true;c.log(h.trouble+'\n\n'+roadHint(c,id))})
      if(p.errand)for(const [i,[at,label,cost,stat,line]] of [h.a,h.b].entries()){
        if(at===c.at)add('settle'+id,label,{group,cost,hours:2,hint:'Closes this errand. '+id+' gains 2 '+skills[stat]+' permanently.'},()=>{
          p.end=i+1;p.v[stat]+=2;bond(c,id,2);c.xp(h.skill,3)
          c.mark('friend'+id,label+' with '+id);c.log(line)
        })
      }
    }
  }
  add('camp',f.chat?'Break camp':'Talk to '+list(f.walk),{group,hours:0,hint:f.chat?'Put away travelling orders.':'Private errands, help with day work and lessons on the road.'},()=>{
    f.chat=!f.chat
    if(f.chat)c.log(f.walk.map(id=>id+' · '+f.people[id].bond+' trust. '+roadHint(c,id)).join('\n\n'))
  })
  if(!f.chat)return
  const [a,b]=f.walk, key=[...f.walk].sort().join('-')
  const tale=b&&fires.find(([x,y])=>f.walk.includes(x)&&f.walk.includes(y))
  if(b&&!f.pairs.includes(key))add('fire','Share a campfire',{group,hours:2,cost:{bread:1},hint:'+1 trust each. They’ll stand together for +1 on every assignment as a pair.'},()=>{
    f.pairs.push(key);bond(c,a);bond(c,b)
    c.log(tale?tale[2]:a+' spends an hour telling you about a narrow escape. At the very end '+b+' asks about the name on the inn sign. They’d been on opposite sides of the same door all night, keeping quiet for fear of the other.')
  })
  for(const k of f.walk){
    const h=faces[k]
    dismiss(c,add,k)
    if(f.aid===k)add('alone','End '+k+'’s coaching',{hours:0,group},()=>{f.aid='';c.log('You agree to take a little time off.')})
    else add('aid'+k,'Ask '+k+' to coach you',{hours:0,group,hint:'Replaces current coach. Saves 1h on '+h.job+' day work. Once daily gain +1 '+h.skill+' XP when you earn it outside the guild.'},()=>{
      f.aid=k;c.log(k+' shoulders a few extra tools. The two of you go over the day’s work.')
    })
  }
}
export function modify(c){
  const k=c.f.aid
  if(!k||c.f.run)return
  return a=>{
    if(a.id===faces[k].job&&a.hours>=2){
      a.hours--;a.hint+=' '+k+' saves an hour.'
    }
  }
}
export function after(c,a,prev){
  const f=c.f,k=f.aid
  if(!f.joined)return
  if(k&&!f.run&&!a.id.startsWith('guild:')&&f.lesson!==c.day){
    const s=faces[k].skill
    if(c.state.xp[s]>prev.xp[s]){
      f.lesson=c.day;c.xp(s);c.log(k+' shows you a trick. +1 '+s+' experience.')
    }
  }
  // Trust from a whole day's travels cannot be farmed with a menu.
  if(a.id==='rest'&&f.walk.length&&!f.run&&f.lastRest!==c.day){
    f.lastRest=c.day
    for(const id of f.walk)bond(c,id)
  }
}
