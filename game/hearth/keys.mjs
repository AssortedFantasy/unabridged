import {who,names} from './plan.mjs'
// No tick. A handover is a promise to check back in a day. At most three
// days of goods can wait. The resident stays available for ordinary play.
const letters={
  h:['I have misplaced the back of the house. I know which bit it was when you went, and which bit it is today. It’s the bit in between that bothers me. Have you got time to tell me what it looked like?',
    'You draw the view. Hall turns the paper round until the lines come together for him. He has made a little brass corner to keep the paper from tearing where he grips it.',
    'The back came round again this morning. The thing I keep meaning to tell you is that I know you. It doesn’t bother me if you have to tell me which part of the day it is. We are quite clear on this, aren’t we?',
    'A corner of the view',{focus:2,craft:1}],
  n:['I have taken in a small lodger. I know it wasn’t in the terms. He sleeps in the lower case E, he pays a very handsome rent in little pieces of string and I am teaching him to take a bow.',
    'You spend the morning very quietly talking a mouse through its entrance. Nance says she has never seen a better sense of timing on so young an animal.',
    'I read him the notice you wrote. It took him a little time to get through it, but it’s all gone. Made a nest of your name. Fancy that.',
    'Lower case E',{speech:2,guile:1}],
  t:['Sent everybody up to the field just to see if I still had it in me. It was the way they went, very cheerfully, quite sure I would never do them any harm, that put me off the whole business.',
    'You go up into the field and lie down on your back in the grass beside him. For a long while you compare the undersides of clouds.',
    'There used to be a dozen ways of getting a man to go where I wanted him. I have got that number down to one now. If I may say so, I could do with seeing you.',
    'Cloud glass',{spirit:1,speed:2}],
  m:['I will have you know the dog has been into the till. I go down there this morning and there are six suspiciously clean pennies and a slug. This may be a record.',
    'You look up and down the lane together. It turns out the dog has been letting strangers pat his head for a penny. One man ran short.',
    'We have put your name down for a lifetime’s subscription. In very small letters I have put myself next to it. I don’t suppose there is anyone you would rather have there?',
    'A very clean penny',{luck:2,sight:1}],
  c:['On the subject of flowers. You said some time ago they had the run of the place. I am not sure if you meant the inside of the place also. Summer seems to have done something to the roof.',
    'When you get upstairs you find yourself on your knees in a blue haze of flax, watching Cherry make a path to the dresser with a pair of nail scissors.',
    'I did as you said and left it. When I woke up the field had gone to seed. I’ve put some aside for whichever bit of the world you want to turn blue next.',
    'Field in a thimble',{wild:1,rain:2}],
  f:['Sent a boy your way with a loaf of bread. If he came without it, it was hot and he was hungry. If the bread came without him, I should be glad to hear how it came.',
    'You find the boy, on his way back, in the lee of a rock. Together you put away a very great piece of bread. There is just enough left to carry home to Fair.',
    'The boy is up to his elbows in flour now. He is very good at getting the loaves the right size for a person who is away from home. None of them will fit through the oven door.',
    'Baker’s measure',{vigor:6,might:1}]
}
const gift=k=>'hearthNote'+k
export const keyItems=Object.fromEntries(Object.entries(letters).map(([k,d])=>[gift(k),{
  name:d[3],desc:'A keepsake from '+names[k]+' at the Crooked End. '+d[2],slot:'charm',traits:d[4],tags:'keepsake'
}]))
export const keyInit=()=>({keyholder:'',entrusted:0,answered:'',notes:'',reply:{}})
const elapsed=c=>Math.min(3,Math.floor((c.hour-c.f.entrusted)/24))
export function keyText(c){
  const f=c.f,k=f.keyholder
  if(!k)return 'At trust 5, let someone keep your key while you travel. They put aside one extra piece of work each day, up to three. Come back after 24 hours to hear how it went. At trust 10 a second letter carries a keepsake.'
  const n=elapsed(c)
  return names[k]+' holds the key. '+(n?n+' '+who[k].makes+' set aside.':'First collection in '+(24-(c.hour-f.entrusted))+'h.')+
    (n&&!f.answered.includes(k)?'\n\n'+letters[k][0]:n&&f.trust[k]===10&&!f.notes.includes(k)?'\n\n'+letters[k][2]:f.reply[k]?'\n\nYour reply · '+f.reply[k]:'')
}
export function keyActions(c,add){
  const f=c.f,k=f.keyholder
  if(!k){
    for(const id of f.inn){
      add('key'+id,'Leave the key with '+names[id],{hint:'Walk out to Houndfell. '+who[id].makes+' will be waiting when you come back.',disabled:f.trust[id]<5?'Trust 5':''},()=>{
        f.keyholder=id;f.entrusted=c.hour;f.page='';c.move('fell')
        c.log(names[id]+' tries the key in the lock and stands there holding the door for you. Come back in a day.')
      })
    }
    return
  }
  const n=elapsed(c)
  if(n){
    const first=!f.answered.includes(k),second=!first&&f.trust[k]===10&&!f.notes.includes(k)
    add('returnKey',first?'Answer the letter':second?'Open the enclosure':'Take back the key',{
      hint:'Collect '+n+' '+who[k].makes+' and the key.',
      ...(first?{input:{label:'A line to send back',limit:80,initial:'Wait for me. I’ll be home soon.'}}:{})},s=>{
      c.give(who[k].makes,n)
      if(first){
        f.answered+=k;f.reply[k]=s||'Wait for me.';f.trust[k]=Math.min(10,f.trust[k]+2)
        c.log('“'+f.reply[k]+'”\n\n'+letters[k][1])
      }else if(second){
        f.notes+=k;c.give(gift(k));c.log('You find '+letters[k][3]+' carefully wrapped in an old newspaper.'+(f.reply[k]?' They have kept your reply. “'+f.reply[k]+'”':''))
        if(f.notes.length===6)c.mark('keys','Six letters tied up with string')
      }
      f.keyholder=''
      c.log(names[k]+' turns over the key and '+n+' '+who[k].makes+'.')
    })
  }else add('cancelKey','Ask for the key back early',{hours:0,hint:'No goods or letter this time.'},()=>{f.keyholder='';c.log('You find the key on its old hook.')})
}
