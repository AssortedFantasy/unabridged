// The three confidences live in the Booth, separate from the future supper.
// All answers are permanent. Reporting a confidence breaks that seal even
// when the person spoken of is Sweeting. No consequences for other vows.
export const booth={name:'The Priest’s Pocket',links:[],desc:'A booth built into the back of the oven. A shutter on the kitchen, another on the beach and a hole in the floor. The water below it rises and falls in time with somebody’s breathing.'}
const people=['Bet','Letty','Sweeting']
const titles=['The dark window','The knot','The appetite']
const questions=[
  'Bet wants to know whether Letty ever came up to the window at night.',
  'Letty wants to know whose hand let go of the line.',
  'Sweeting wants to know if anybody would come to see it with a full belly.'
]
const ask=[
  '“I kept a candle there all that winter. The nights the ice got bad I’d see a little lick of light coming up to meet it from inside the fish. They told me you could see her sometimes, at the window, looking in. I was afraid to put my face to the glass. Was it true?”',
  '“When I went to give the fish the last rites I was tied to Bet with a length of good tarred line. At the back of the tongue I heard a great splash and all that weight came off me. Who let me go?”',
  '“You understand it isn’t a question of the pain. You may eat me all you like. I understand a great many people have need of me. I should like to know whether, in the event that nobody did …”\n\nThe water goes down a long way.\n\n“Would anybody come to see me if they’d had their tea?”'
]
// A private word can answer another penitent's question at the cost of trust.
const secrets=[
  '“I had the end of the line twice round each hand. The flesh was coming off. I could have held her another minute easy. But then I’d have had to start again. The life we had.\n\n“Have you ever had a person in the bed beside you for years and years and been so lonely you’ve had to get up and light a fire?\n\n“I took the turns off my hands. One at a time.”',
  '“Oh, I came up to the window, whenever the tide would have me. I can’t have the smell of a tallow candle in a room now. I hear him asking her, Ma, when will she come? And I think, put your hand through the bloody glass, Letty.\n\n“I could have had my family back for the price of a cut finger.”',
  '“Sometimes in the morning I have a thought before I quite know who I am. A thought about all these people getting up early and washing their knives in hot water.\n\n“I hope one day you will all be just as hungry as you were before.\n\n“Every single morning. Even the morning I first met you.”'
]
const relief=[
  'Bet sets the pane against her own face. In the oval of clear glass the tip of her nose turns white. “She did come. All that way in the dark.”',
  'Letty turns the line over in her hands. “You could fit two hands in there. Look.” She puts hers in. The knots sit exactly over the old scars on her wife’s wrists.',
  '“I have had to make up a prayer,” says Sweeting. “For when there is nothing in particular to ask for.” The water in the hole fills with a low joyful humming. There is no tune to it that you can catch.'
]
const told=[
  'Bet moves so fast the bolt jumps in the shutter. “She said he used to ask for her?” A little later, in a much quieter voice, “I didn’t know you could tell other people what we say in here.”',
  'Letty pulls both hands back inside her sleeves. “I had it down for one of those little acts of God.” For the rest of the afternoon she sits on the step at the back of the oven with her feet in the cold ash.',
  '“She came up to the window every night she could,” you say. “Not for the food. To be near her family. People do that.”\n\nFor the first time in seven years the sea flushes pink. “Was I meant to know that?”'
]
const silence=[
  'Bet takes out the old candle end and puts it in her mouth, to warm the wax. Then, pinching a fresh wick out of it, sets it aside for tonight.',
  '“Then it was a miracle,” says Letty. “One of those you never know which of you did.”',
  'You sit beside the hole until you hear the dishes being put away. Under your hand, just once, something bumps the floor.'
]
const source=[1,0,1]
const alternatives=[
  'Recover the print from the window on the Kitchen Steps. Heat in the block and Breath in the skin, or the hot brick and Breath.',
  'Make the old line remember at the Broad Lip. Speech in the seine and Teeth in the cloth. Or bring the red reef knot.',
  'Take three ordinary suppers on the Kitchen Steps. Or bring the square of ordinary time to the Broad Lip.'
]
const evidence=['window glass','tarred line','three full bellies']
const empty=()=>({heard:[],answers:['','',''],proof:[],supper:[],n:-1})
const status=s=>people.map((p,i)=>p+' — '+(s.answers[i]||(!s.heard.includes(i)?'unheard':s.proof.includes(i)?'evidence ready':'waiting'))).join(' · ')
const newQuestion=(s,i)=>s.heard.includes(i)&&!s.answers[i]&&!s.proof.includes(i)
export function boothScene(c){
  const s=c.f.booth
  if(!s)return 'The kitchen shutter stands open.'
  if(s.finish)return status(s)+'\n\n'+s.finish
  const i=s.n
  return status(s)+'\n\n'+(i>=0?questions[i]+' '+alternatives[i]:'Each penitent has a secret and a question. You can listen to all three before answering. The seal holds until you repeat a confidence. You can leave to look for other evidence.')
}
export function boothNote(s){
  if(!s||s.finish)return ''
  return s.heard.filter(i=>!s.answers[i]).map(i=>s.proof.includes(i)?'Return to '+people[i]+' in the Priest’s Pocket.':alternatives[i]).join(' ')
}
export function visit(c,add){
  const f=c.f,s=f.booth,group='Confession'
  if(!f.saved.includes('let'))return
  if(c.at==='gospelSteps'){
    add('booth','Enter the Priest’s Pocket',{group,hours:0,hint:'Hear a confession through each shutter. No vow required.'},()=>{
      c.move('gospelBooth')
      if(s){c.log('The bolt slides on a bed of salt.');return}
      f.booth=empty()
      c.log('“When Bet and I married we were poor as church mice,” says Letty. “We could have a bed or a confessional. We had the bed. I always think now if we’d had the confessional we might have had a better time of it.”\n\nShe opens a little door just behind the oven. “Anyway, we’ve got both now. Will you sit in here a while? There’s nobody but me can do it, and I want the other side.”')
    })
    if(!s||s.finish)return
    if(newQuestion(s,0)){
      const ok=(f.sign.board==='Heat'||c.state.bag.shTile)&&f.sign.string==='Breath'
      add('pane','Steam the kitchen window',{group,disabled:ok?'':alternatives[0]},()=>{
        s.proof.push(0)
        c.log('The great sausage shrivels as it blows hot fat onto the window. Most of it goes a dull grey. Here and there you find something written years ago, in a patch of old grease.\n\nA handprint. A smaller one, inside it. And written from the other side of the glass so the letters come out back to front, DON’T WAKE HIM. LET HIM SLEEP.')
      })
    }
    if(newQuestion(s,2)){
      for(const [k,label,hint,cost,verse] of [
        ['onion','Scrounge an onion','Help scrape the pans. Three hours.',{},'You sit on an upturned bucket. The cook takes the soft outer layers for the stock. You eat the rest with the heel of one hand held to your nose.'],
        ['toast','Make toast for two','You eat both pieces.',{bread:1},'You eat the first piece with butter, the second quite plain. From under the board comes a small sound of interest.'],
        ['stew','Share the cook’s stew','A sprig for the pot.',{herb:1},'The cook has managed to find three carrots. Neither of you feels like talking. The two spoons knock from time to time.'],
        ['fish','Eat an ordinary fish','Something the size of a hand.',{fish:1},'You put the bones away in a clean rag and wash your hands and mouth before you go down.'],
        ['table','Have supper with Ib','Ib is back at work.',{},'He shows you how to take a hot potato out of the fire with your bare hand. The trick, he says, is to put it down again.']
      ]){
        if(s.supper.includes(k)||k==='table'&&!f.saved.includes('ib'))continue
        add('meal'+k,label,{group:'After tea · '+s.supper.length+'/3',hours:k==='onion'?3:1,cost,hint},()=>{
          s.supper.push(k)
          if(s.supper.length===3)s.proof.push(2)
          c.log(verse+'\n\n'+[
            'On a full stomach you go down to see the fish. You tell it how you came to have your name. It likes that very much. It has only just come by a name of its own.',
            'You go and sit on the lip awhile. There is a good deal to tell about the lives of the people you’ve met since you came here. They must seem quite different from above.',
            'You go and sit in the usual place. There is a little groove worn in the lip now where the backs of your knees fit exactly. You find you are looking forward to your visits.'
          ][s.supper.length-1])
        })
      }
    }
  }
  if(c.at==='gospelLip'&&s&&!s.finish){
    if(newQuestion(s,1))add('lineproof','Ask the last knot',{group,disabled:c.state.bag.shKnot||f.sign.net==='Speech'&&f.sign.sail==='Teeth'?'':alternatives[1]},()=>{
      s.proof.push(1)
      c.log('Out comes an old story in the language of string. Round two fingers, under three, round the wrist twice. A length of good tarred line, still stiff with the shape of a woman’s hands. The end has been let go. It never broke.')
    })
    if(newQuestion(s,2)&&c.state.bag.shDay)add('ordinary','Wash an ordinary day with the sails',{group,hint:'Share the City Boy’s day instead of three suppers. Keep your square.'},()=>{
      s.proof.push(2);s.ordinary=true
      c.log('You tuck the little square in a fold of the sail and hold it under. A whole day runs through your fingers and out into the mouth of the fish. Just as the sun is setting for the second time Sweeting asks, “Did you have to pay for any of that?”')
    })
  }
}
function answer(c,s,i,v,text){
  s.answers[i]=v;s.n=-1;c.log(text)
  if(s.answers.every(Boolean))c.log('There are three people on the other side of the wall. Someone has to go out first.')
}
function done(c,add,s){
  const torn=s.answers.some(x=>x==='told')
  const fulfilled=s.answers.every(x=>x==='shown')
  for(const [id,label,hint,line,item] of [
    ['bed','Leave the door off its hinges','Set up a house of hospitality. Take the bed key.',
      'Bet and Letty lift the door and take it round to the bedroom. With two short trestles and a folded blanket it makes a decent bed for a guest. The women make it up between them, first throwing the blanket too far one way and then too far the other. There will be a long succession of guests. Sometimes one of them will carry a suitcase. Sometimes one of them will have fins.','gospelLatch'],
    ['cell','Brick up the booth','Keep the secrets that are left. Receive the bolt.',
      'When you put the bolt in your pocket Letty looks almost relieved. “I think we’ll have two beds,” she says. “If I want to see her I can always go and knock.”\n\nThe next night you see a woman about fifty years old walking over the shingle with a bunch of flowers in her hand. At every other step she takes a flower out and throws it away. She gets there with three.','gospelBolt'],
    ['mercy','Hear the confession of God','All three answered with evidence. Offer absolution and take a piece of the tide.',
      '“It is a sin, isn’t it?”\n\nYou look at Sweeting, still on its knees. This is a sight you will have some difficulty describing.\n\n“Yes,” you say.\n\nThe sun goes down and the lamps in the harbour come on. It has been asking the wrong question for quite a long time. When it asks you the right one your answer is the same.\n\nFrom the doorway Bet and Letty, both in their nightdresses, watch you take away the sins of God.','gospelTide']
  ]){
    if(id==='mercy'&&!fulfilled)continue
    add('seal'+id,label,{hint},()=>{
      s.finish=line;c.mark(id,label);c.xp('heart',3);c.give(item)
      if(!torn)c.mark('sealed','Kept faith in the Priest’s Pocket')
      c.log((torn?'There is a certain coldness in the room. They know you have been repeating things.\n\n':'')+line)
    })
  }
}
export function confessions(c,add){
  const s=c.f.booth
  add('stepout','Step into the kitchen',{hours:0},()=>{c.move('gospelSteps');c.log('The whole kitchen smells of wet wool.')})
  if(!s||s.finish)return
  if(s.answers.every(Boolean))return done(c,add,s)
  if(s.n<0){
    for(const [i,name] of people.entries())if(!s.answers[i])add('hear'+i,'Hear '+name+' · '+titles[i],{hours:0,hint:'Private. You need not answer now.'},()=>{
      s.n=i;if(!s.heard.includes(i))s.heard.push(i)
      c.log(name+'\n\n'+secrets[i]+'\n\n'+ask[i])
    })
    return
  }
  const i=s.n
  if(s.proof.includes(i))add('show','Show the '+(i===2&&s.ordinary?'ordinary day':evidence[i]),{hint:'A permanent answer without breaking a seal.'},()=>answer(c,s,i,'shown',relief[i]))
  if(s.heard.includes(source[i]))add('tell','Repeat '+people[source[i]]+'’s confession',{hint:'Break the seal permanently. Answer now with private words.'},()=>{
    answer(c,s,i,'told',told[i])
  })
  add('quiet','Give silence as your answer',{hint:'Settle this question permanently. Keep the seal.'},()=>answer(c,s,i,'silence',silence[i]))
  add('think','Leave this question open',{hours:0,hint:'Hear someone else or look for evidence.'},()=>{
    s.n=-1;c.log('You slide the shutter back and sit awhile with your hands on your knees.')
  })
}
