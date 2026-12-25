import {option,clear,arrange,trip,remember,earnings,coins} from './common.mjs'

// An errand survives a turn of the household book unless the event it
// was for has already happened. No clocks running on visits or letters.
export const contacts={
  watch:['quay','a message for the night watch'],
  board:['quay','Mick and Tod’s board'],
  mick:['coast','Mick by the nets'],
  bess:['quay','Bess and the boat'],
  visit:['green','Mara’s old friends'],
  master:['market','the glazier’s price'],
  ada:['free','Ada’s house'],
  still:['still','an outing with Tod'],
  beryl:['inn','Beryl’s dance'],
  print:['green','the block printer'],
  bell:['mine','Bess’s errand'],
  church:['ruin','the north window'],
  garden:['vine','Mick’s vegetable bed']
}
function where(c,id){
  const f=c.f
  if(id==='nell')return f.school==='town'?['free','Nell’s room']:['market','Nell’s Tuesday']
  return contacts[id]
}
export const list=c=>c.f.todo.map(k=>{const [p,t]=where(c,k);return c.place(p).name+' — '+t}).join(' · ')
const plus=c=>c.rank('heart')>=2||c.trait('speech')>0
function bess(c,meet) {
  const f=c.f
  if(f.boat==='sold'){
    meet('boatVisit','See how Bess has her fitted out','There’s a new little seat for the dog and a lashing at the nose for the lamp. You mention the lamp and find Bess biting her lip. “The night he went in we’d a light every bit as good as that. Don’t let anyone tell you different.” She has a job for you if you like going up country.',{hours:1},()=>{
      clear(f,'bess');arrange(f,'bell');c.give('oil');remember(c,'Bess said they had a good light that night.')
    })
  }else if(!f.launched){
    meet('launch','Put Arn’s boat back in','Bess walks once round the hull feeling for a ridge with the corner of her hand. Two of you steady it as the chocks come away. For a moment it’s tremendously heavy. Then a great soft movement under the heels of your hands and the whole weight goes into the water.\n\n“That’s the job I like best,” says Bess. “Just the letting go.” She has work for you above the ferry if you’ll take it.',{hours:3,disabled:f.projects.strake?'':'Cut the two boat boards in the borrowed yard.',hint:'End the berth charge. Three pennies at the start of each later week.'},()=>{
      clear(f,'bess');arrange(f,'bell');f.launched=true;c.mark('launch','Put Arn’s boat in the river');c.xp('craft',2);c.give('rope');remember(c,'The weight went into the water.')
    })
    if(!f.projects.strake)meet('lesson','Learn to dress a bottom with Bess','One brush across and two the long way. She points out where an old nail has worked its way through the paint and sends you back for another pot. “I’ll lend you the pieces for those boards if you’ve the space.”',{hours:2,hint:'Three boards if there is room in the yard.'},()=>{
      c.xp('craft',2)
      if(!f.planSaw&&f.stock.length<=3)f.stock.push(8,8,8)
    })
  }
}
function mick(c,meet) {
  const f=c.f
  meet('speak','Ask for Mick Pike among the net men',()=>(f.message==='now'?'You recognise him last, by his habit of taking one hip out of the way as he goes through a door. He had to do it when the boy was standing on his boots.':'He doesn’t turn his head when you mention who you’re from. He does let the float he’s working on run all the way down the line into the water.')+
    ' “It has to be you as takes that back,” he tells you, pointing to a pair of cork soles. “I put a bit extra on them in case his feet got bad. They came in the post the morning after.”')
  if(!f.speak)return
  meet('brother','Look at his hands','He takes the same two fingers to straighten a line as the little boy at home does to draw it. He’s beginning to go bald. He has an old woman’s name pricked into the skin under his thumb and it takes you a moment to realise this is his mother. “It was her foot went, his never did.”')
  if(!f.brother)return
  const visit=()=>{
    clear(f,'mick');c.give('grShoe');c.xp('heart',2)
  }
  if(plus(c)||f.message==='now'||f.mother)meet('mickFriend','Ask him to come for an ordinary meal','You are ready for him to tell you that he never eats in other people’s houses. He asks if the kitchen stool’s still there. It has a place the shape of the back of his knee in it where he used to settle to his book. “I could get down as far as the step. If I’d someone to meet me.”',{hours:2,hint:'Mick will help at home. A visit to his garden follows.'},()=>{
    visit();arrange(f,'garden');remember(c,'Mick asked after the stool.')
  })
  meet('soles',f.mickFriend?'Take the extra soles home to Nell':'Give him a little time','On the way back you notice that you can’t feel a single one of the sharp stones of the sea road coming up through the soles. He has sent an extra pair for Nell. He would like you to tell her that the boots in the cupboard under the stairs are his, left over from when the two families used to go out together.',{hint:f.mickFriend?'He’s already welcome at the table.':'Leave this meeting here. You can start again in Ada’s house.'},visit)
}
function ada(c,meet) {
  const {f}=c
  meet('mum','Find Ada Pike by the thread shop','A grey-haired woman at the first window sends you round the back. A grey-haired woman at the back sends you up to Ada who is grey too and laughing down on both of them from outside the top room. She asks how Mara is. “Does she still have it half up and the other side in little pins? She’s got hair to die of.”')
  if(!f.mum)return
  meet('why','Ask what she knows about the money','Ada has a list. One winter he gave thirty. Then nothing for three. Then the hundred. In the years between Mick put the whole of his wages on her table and sat down to eat with the family next door. “I only found that out when I went down to pay for the boy’s dinners. They’d got it down on the slate as his breakfast too.” She gets up with an effort and takes the pins off the back of the chair. “What do they think you’re going to do when you find out?”')
  if(!f.why)return
  const finish=()=>{
    clear(f,'ada')
    c.mark('two','Room for both families')
    f.mickFriend=true;arrange(f,'garden')
    if(!c.has('grBrooch'))c.give('grBrooch')
    remember(c,'The pins on the back of Ada’s chair.')
  }
  meet('combine','Put the two women in touch',()=>f.account==='open'?
    'Ada comes round on a Saturday for tea. Halfway up the path she catches sight of the end of the rent book that they cut up to mend the window and starts laughing. They are at it half the afternoon. He has become in the space of a few hours a man who could hardly be trusted to go to the shop on his own. When they part it is by a little touch on the knee. They have a pair of old pins for you.':
    'They agree on the thread shop. On the way in Ada takes a handful of pins off the counter and tells the woman she’s putting them on her account. They go through the money in private. You wait for the pair of them outside a whole afternoon. When they come down, Mara’s hair is up again with just the one pin. Ada has made two of the others into brooches.',{hours:5,hint:'Mick will be welcome at home. Receive an enamel pin from each family.'},finish)
  meet('keepApart','Take a message in her own words','“Tell her I’ve been as angry as she has been. On one occasion very much angrier. If she would like to take a letter on the subject I shall write her one in the morning.” The letter runs to fourteen pages. The little pins at the top of it are a pair of tin swallows, flying each the opposite way. One is signed “From both”.',{hours:1,hint:'They’ll write instead. Mick comes to carry the letters.'},finish)
}
function nell(c,meet){
  const f=c.f
  if(f.school==='town'){
    meet('shopgirl','Go up to Nell’s room',()=>f.kit?
      'The kitchen chairs are pushed tight up against a piece of glass with a huge uncoloured face on it. You stand in front of the stove while she washes a black line off one cheek. It is a disconcerting feeling to have looked so quickly into a grown woman’s life when only the other day you were walking backwards down the stairs with her.':
      'The girl has been going to the baths in her stockings to save her shoes. “I went through the soles in a week. It’s the paving stones here.” You find the ticket from the pawnshop in a row of little sheets on the mantelpiece all of which she has to pay for before she goes to bed.')
    if(!f.shopgirl)return
    if(!f.kit) {
      const fix=()=>{f.kit=true}
      meet('bootsBack','Buy back her best boots','She is on her feet almost the entire day now the roof work has come in. She puts them on in the street, lifting first one foot and then the other like a stork.',{cost:{coin:6},hours:1},fix)
      meet('credit','Work off the balance at the glazier’s','A long afternoon scraping dry putty out of the bottom of a pan. You can hear the two women upstairs planning where the big window will go. The ticket is waiting in your coat when you leave.',{hours:c.rank('craft')>=2?3:8},fix)
      return
    }
  } else {
    meet('shopgirl','Find Nell on her free morning','She has been buying a packet of little pieces of coloured glass with the offcuts from work. It takes a good arm to carry them. “When you can afford the same colour all through, that’s the sign you’re doing well,” she says. “I’m doing a lot of different colours.”',{hours:1})
    if(!f.shopgirl)return
  }
  meet('glass','Take a turn with the soft lead','Nell has you holding the loose end between your teeth while she does a complicated thing with her little pair of pliers. “I still think,” she says into her hands, “that the minute I get home I’m going to be paid for that morning I lost. I can go back and get that money. It was a half morning, really.” She takes the wire out of your mouth. The little bird comes up on the end. There is a job to be had up at the Keep.',{hours:3,hint:'Nell makes a piece for you. Visit the north window at Saint Orra’s Keep.'},()=>{
    clear(f,'nell');arrange(f,'church');c.give('grGlass');c.xp('craft',2);remember(c,'Nell still wants paying for half a morning.')
  })
}
function still(c,meet){
  const f=c.f
  meet('trip','Take Tod to the edge of Stillwater','The day you take him to the bank of the river it is full of people in green selling pears. The far shore is perfectly visible. You let him have your glass if you have one and the shelter of your coat if you haven’t. For most of the afternoon he looks along the line of people going up the ramp to the landing.',{hours:3})
  if(!f.trip)return
  meet('see','Ask what he sees','“There’s a man in his cap.” There is. “It’s not his way of standing.” It isn’t. “I would know it if it was.” You buy two hard pears from a woman passing the bench and each of you eats one right down to the seeds. “I’m quite glad,” he says, to your surprise. “I wasn’t going to tell him about his tools.”')
  if(!f.see)return
  if(plus(c)||c.done('dream:send'))meet('quiet','Let him tell the story when he’s ready','On the way home you hear how he put the set of good screwdrivers in the river wrapped in a piece of shirt so his father would have something to work with. “Are you going to be cross about it?” You tell him about the coat and the man on the steps and how you had to put the cup down.',{hours:1},()=>{
    clear(f,'still');c.xp('heart',3);remember(c,'He sent a set of screwdrivers down the river.');f.training++;c.mark('shore','An afternoon on the bank')
  })
  meet('seeds','Give him the seeds to take home','He puts them between two bits of damp cloth at the very first opportunity. You try some of yours in a broken dish on the window sill. For a long time there is nothing doing and then one fine morning a little kink of green in each dish at almost exactly the same angle.',{hours:1},()=>{
    clear(f,'still');c.give('herb',3);remember(c,'The shape of a pear tree before it opens.');c.mark('shore','An afternoon on the bank')
  })
}
export function abroad(c,add) {
  const {f,at}=c
  if(!f.started)return
  const meet=option(c,add,'Penny Stairs')
  for(const id of f.todo)if(where(c,id)[0]===at)switch(id) {
    case 'board':{
      const putUp=()=>{
        clear(f,'board');f.training+=3;c.mark('board','A place to put the time you got in')
        remember(c,'The brothers set the board low enough to reach.')
      }
      meet('watchBoard','Put the board in the watch hut','The night watch will keep it up to date for the price of a cup. “You come in the morning,” the old man tells Tod, “and give me my spelling marks out of ten.” It takes Mick four journeys to get the thing hung at the right height for both of them.',{hours:2,cost:{coin:1},hint:'Three reading afternoons. The watch keeps the hours, even at night.'},putUp)
      meet('wallBoard','Give every crew a piece of chalk','You spend a day seeing the boats in. The last skipper reads the list all the way down before handing the chalk to the youngest hand. A cross, the hour and a fine dog chasing its tail. Tod rules an extra column in the morning for dogs.',{hours:8,hint:'Three reading afternoons. Each returning crew signs for itself.'},putUp)
      break
    }
    case 'watch':
      meet('watchman','Take Mara’s note to the night watch','“Yes by all means,” said the note, in the little dark strokes she puts on her good work. He turns it over and back in his hand. “Are you one of the family?”\n\nYou tell him how it is and he asks if he might see the boat one day. “See who’s there. I used to have a good friend used to help get her in. Worked up in the yard where I did.” His voice goes into a different key for a moment. “Not him that died. A different fellow.”'+(f.watchBoard?' He’s taken the spelling test too. Eight out of ten.':f.wallBoard?' At the foot of yesterday’s list he shows you a little dog with his own cap on.':''))
      if(f.watchman){
        meet('meetAgain','Offer to be there in the morning','“I can come up as far as the wall. I can’t stay for breakfast or anything. I’ve got to get the lamp in by six.” You make a little business of going over the order you’ll take his end in, his hands here, yours there, as if it was he who’d asked for your help.',{hint:'Pass the invitation on to Mara. She’ll decide about meeting him.'},()=>{
          clear(f,'watch');f.watchVisit=true
        })
        meet('giveWay','Describe the boat and leave it there','He wants to know what every last part is like and where the new holes have been put in for the lashings. You draw the line of the hull with a wet finger on the table between you. You think he will be able to picture the boat as long as he likes now whether he goes down there or not.',{hint:'Let him come and go without a formal meeting.'},()=>{
          clear(f,'watch');f.watchVisit=true
        })
      }
      break
    case 'bess':bess(c,meet);break
    case 'mick':mick(c,meet);break
    case 'nell':nell(c,meet);break
    case 'still':still(c,meet);break
    case 'ada':ada(c,meet);break
    case 'visit':
      meet('race','Look in on Mara’s old racing club','In good weather they used to take over the lower end of the green to see who could get down to the apple stall furthest on one good push. At the top of a long list in the greengrocer’s window is a drawing of a woman in a chair with her arms flung up in the air. When you mention her name two men volunteer their time to have the path at her house put to rights.',{hours:2,hint:f.projects.path?'They’ll pay three towards the house.':'They’ll build the yard path with you.'},()=>{
        clear(f,'visit')
        if(f.projects.path){earnings(c,3)}
        else {f.projects.path=true;c.mark('path','A way through to the yard')}
        c.xp('heart',2);remember(c,'She was fastest downhill.')
      })
      break
    case 'master':
      meet('master','Ask a glazier about her terms','The glazier has decided there is more to be got out of the girl than good work on lead. She thinks she could set glass. For that the boots are part of the cost of the work. She puts down the money herself. For the first time it occurs to you how much of going out to work is knowing somebody else who has gone out ahead of you.',{hours:1,hint:'Nell’s start in Lorn will cost nothing. Before you decide her future.',disabled:plus(c)||c.rank('lore')>=2||c.done('guild:signed')?'':'Heart 2, Lore 2, Speech 1 or a friend in the guild.'},()=>{
        clear(f,'master');f.teacher=true
      })
      break
    case 'print':
      meet('primer','Meet the block printer with Tod','He gets his choice of six sizes of letter and chooses the largest. The woman stands an old mirror behind the frame so that he can see the words the right way round as he sets the type. When it comes time for the picture he sets the bird upside down for the sheer fun of it.',{hours:3,hint:'Add three reading afternoons. Put his book together in the room under the eaves.'},()=>{
        clear(f,'print');f.training+=3;c.xp('lore',2)
      })
      break
    case 'beryl':
      meet('music','Ask them to dance downstairs for Mara','You stack the benches across the end and move the hearth guard back far enough to get round in a single long turn. Beryl is pretty good at stopping. Mara has a trick at the point of the turn where she has both hands off the wheels and one tipped up against her cheek. You know it so well you hear yourself laugh before she has finished doing it.',{hours:3,hint:'Hold the party here. The dancers leave five for the house.'},()=>{
        clear(f,'beryl');earnings(c,5);remember(c,'The dance at the Fox and Firkin.')
      })
      break
    case 'garden':
      meet('garden','Help Mick put his potatoes in','It was really only for company he asked you. The row he has left runs to the width of one sack and the ground has been worked so long you can almost push the pieces in with the palm of a hand. “Where do you suppose he’s laid?” he asks. All afternoon you can hear the people on the other side of the wall going about their business as if there were no difficulty in finding a person after death.',{hours:3},()=>{
        clear(f,'garden');c.give('bread',4);c.xp('wild',2);remember(c,'A single short row of potatoes.')
      })
      break
    case 'bell':
      meet('bell','Fetch the ship’s bell for Bess','A dreadful sound inside a tunnel. You wrap the clapper in a bit of sackcloth and go up by the road. The baker’s boy takes it on the rest of the way from the first turning. Bess has left something of Arn’s with him for you. A purse full of little weights each stamped with the sign of a salmon.',{hours:c.trait('haul')?2:4,hint:'Seven for you and four for the house.'},()=>{
        clear(f,'bell');c.give('coin',7);earnings(c,4);remember(c,'The sound of a bell too big for the room.')
      })
      break
    case 'church':
      meet('church','Hold the north light up for Nell','She has set an uncoloured circle in the lowest pane, at the level of the eyes of a woman seated in a chair. You have to take turns holding it in place until the last of the ties are in. The view over the hill is very good. You can see as far as Penny Stairs if you know where to look. “We’ll have her come up for it,” Nell says. “I’ll bring the two boys down with the cart.”',{hours:c.rank('craft')>=3?2:5,hint:'A share of the contract. Nell can plan her return home.'},()=>{
        clear(f,'church');c.give('gem');earnings(c,6);remember(c,'Nell made a window at her mother’s height.');c.mark('light','The north light at Saint Orra’s')
      })
      break
  }
  if(at==='green'&&c.wears('grBrooch'))meet('short','Take the short cut home','Two doors, a back lane and a path through the allotments. If you run you can be back in time to catch yourself leaving.',{repeat:true,hours:1},()=>c.move('grTable'))
}
