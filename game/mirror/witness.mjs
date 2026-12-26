import {people,courts,counter} from './pockets.mjs'
import {gain,like,actor} from './shared.mjs'

function confirm(c,i,text,k,sign=''){
  const f=c.f
  f.aliases.push(i)
  if(k)gain(c,k,1)
  f.receipt.push({i,who:actor(f),sign})
  c.log(text+'\n\n'+people[i]+' will give you a place in their purse and hide you once on each account.'+(k?' One standing with '+k+'.':''))
}
export function witnessActions(c,add){
  const f=c.f
  if(!f.bond||f.ball)return
  if(c.at==='miBank'&&!f.tue)add('mint',f.penny?'Return to the black penny':'Look under the coin tray',{group:'Small change',hours:0,hint:'Get into the money on the day of the hunt. The court can wait.'},()=>{
    c.move(counter)
    if(!f.pennyTalk){
      f.pennyTalk=true
      c.log('A little black coin rolls off the desk, picks itself up and bites you on the finger. “That,” says Viol, “is the last of the unclaimed wages.” Under the tray a long court of clerks marches out across a piece of blotting paper.')
      c.log('There was a mare under Prince Rian the day he took the arrow. By a law once meant to protect the rider, in a fall the animal is deemed to have done the shooting. The sentence is death. The prisoner appears to have got into the small change.')
      c.log('“Her name is Gown. If you can show she was working that day she’s entitled to a ride to the court of appeal. Sit still, this bit just goes over your ears.”')
    }else c.log('Viol turns the key twice. There’s a square of daylight in the bottom of the till.')
  })
  if(!f.pennyTalk||f.ball)return
  const group='Private promises'
  for(const i of f.remembered){
    if(f.aliases.includes(i)||courts[i]!==c.at)continue
    switch(i){
      case 0:{
        const intimate=f.vows?.hand==='Veil'||f.kept.Veil===actor(f)
        add('slip','Sit in on Viol’s lesson',{group,hint:'Hide in his purse. Gain Veil standing and a secret.'},()=>{
          f.secrets.Veil=1
          confirm(c,i,(intimate?'He takes your hand under the desk. ':'')+'“Always pin the mouth of your pocket shut if you’re going to the races,” Viol tells a class of six. “Pickpockets?” asks a boy. “Horses,” says Viol. He shows them a warrant with a bite out of the signature.','Veil')
        })
        break
      }
      case 1:
        add('stableBoy','Help Job change the straw',{group,hours:c.trait('haul')>0||c.rank('wild')>=3?1:3,hint:'A place in his purse. The mare will trust a longer rein.'},()=>{
          confirm(c,i,'The little groom is exactly the length of a wisp of straw. “In my younger days I rode a great big bee,” he tells you. “There’s nothing wrong with a horse, but I do miss the noise.” You take it in turns to buzz into the mare’s ear.')
          c.xp('wild',2)
        })
        break
      case 2:{
        const home=c.has('miBell')||like(f,'Reed')>=2
        add('tackle','Help Otter get the snag out',{group,cost:home?{}:{rope:1},hint:'She’ll carry you in her purse. A friend or a bell saves rope.'},()=>{
          confirm(c,i,'It’s the whole inside of a bedroom with part of a tree growing through it. A cat comes off the pillow, gets into your boat and asks in a very small voice whether you happen to know the year.','Reed')
        })
        add('wetFeet','Swim down for Otter’s anchor',{group,hours:2,hint:'Same promise. Risk 3 health.',disabled:c.hp<=3?'Recover first.':''},()=>{
          c.hurt(3)
          confirm(c,i,'You follow the chain straight down until the letters on the old customs house come into focus. You can see right through the doors to a green meadow. Something over there has stopped to listen.','Reed')
        })
        break
      }
      case 3:
        add('alias','Give Snap a name to call instead',{group,hours:0,input:{label:'Someone who will never answer',limit:24,initial:'Lady Straw'},hint:'Sign a stay of execution. Pick any name. The hangman will have to call it.'},word=>{
          const sign=word||'Lady Straw'
          confirm(c,i,'Snap lays both hands flat on his great book. “I must call for '+sign+' three times. Three times from the steps. After that, you understand, I shall be free to go home to my wife.”',null,sign)
        })
        break
      case 4:
        add('icing','Pipe Lace’s petition in sugar',{group,hours:c.rank('craft')>=3||c.state.bag.mirrorlandLens?1:3,hint:'Earn a place in her purse. A handglass or Craft 3 saves two hours.'},()=>{
          confirm(c,i,'Lady Lace holds the copy up backwards for you to read in a mirror. “If there’s one thing he’s never done it’s to examine the underside of a biscuit. Have another go at the capital G.”','Fig')
          c.xp('craft',2)
        })
        break
      case 5:
        add('sleeve','Wear the Marshal’s empty sleeve',{group,hint:'Sign up for the provost’s drill. Gain Pike standing. Learns the guard’s signal.'},()=>{
          confirm(c,i,(f.tue?'The Marshal takes a sniff at me. “You again.” ':'')+'You work the left sleeve while Linn works the right. Both hands on the bridle means halt. Left hand lifted means let them through. “If anyone ever asks you,” she murmurs, “I was trying to hit a man.”','Pike')
          c.xp('blade',2)
        })
        break
    }
  }
}
