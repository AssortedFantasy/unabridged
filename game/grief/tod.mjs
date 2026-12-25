import {option,remember} from './common.mjs'

// A story told in the kitchen comes back in the boy's voice. What you
// tell him depends on your past. What you can offer today depends on work.
const telling={
  siege:['You were at the siege','“Which wall?” asks the little boy. You draw it on the bench. He wants the length of it and how far you could see, and whether the people on the other side had a bed to themselves or slept with their clothes on. You tell him about the drum you could hear in the bread for months afterwards. He lets go of your sleeve.','“I know how you can hear them. You need a big bowl. You put the heel in the bottom of it and you put your ear to the outside.” He has all these things laid out and now you have to explain that there are no voices of the dead in it.','He has put you up on the wall with a long thing in your hand. The face under your boot is his father’s. He didn’t know how to draw any other man.'],
  mill:['You once fitted a vice for a man','The boy wants to know about the hand the mill took off. You do your best with the tools in the kitchen. Somewhere in your account the bit about the wages slips out. The woman by the window puts her piece of work down very quietly. “How many years did that old devil have off you?”','He has told all the boys at school you took the man’s hand in payment. They want you to show it to them. You had thought that part of your life was so small you could give a piece of it away without it being noticed.','He has put a very small hammer in the hollow of an immensely large hand. Only the people in the room know whose the hand was.'],
  cell:['Somebody once put a coat over you','You get no further than the bit about the public square. Mara stops you. “Outside for the rest,” she says and pushes the boy gently past you down the slope. “It’s all right if he wants to hear. It’s I don’t want to know.” In the street he asks if anybody you knew was there.','He has gone round the neighbours trying to get a coat the right length. He tells them you’re having another turn of it. “I only wanted to know,” he says, when he finds you among them. “If all you had to do was go and stand there why everybody didn’t go.”','He has put two people in the middle of a great crowd and drawn every face in the crowd the same ugly shade of pink. He insists on putting his own face among them.'],
  court:['You once spoke for a bride','You get up from the chair and stand him in it to have him the right height. You take his hand and make the movement with your fingers that she was to feel when it was time to move her lips. He is very good at it. The first word you have him try is “always”.','He’s got hold of one of the things his father used to say. “Will you just move your lips to that?” he keeps saying. He’ll stand behind you, he says, and put the words in himself. When you refuse, he kicks you quite hard and walks home on his own.','He has drawn you and the bride in one coat. Two threads come away from the lips and are tied in a nice square knot between you.'],
  field:['You saw the harvest go down','He has to have the smell described to him before he’ll let you go on. You tell him about how the ears filled up with water and stayed full and the grain turned in its little case. “It was then we ate the seed. Before that there was a chance.” He is looking attentively at the end of a loaf.','He’s told them not to open the sack. The seed in there is for after. It takes the two of you nearly till tea to distinguish between seed, oats for the horse and the little packets of beans Arn used to put down the sides of the shed.','In one corner of the field there is a little white patch of ground where the horse went down. Every individual stalk has a head on it and every head hangs low.'],
  chart:['You used to live in a mark in a book','You put your thumb over a comma. “From here where the ink runs thick to the point by the edge of my thumbnail. All the way up to the shop at the top. A long walk if you have a small boy with you.” He thinks. “You wouldn’t fit the whole road up the stairs in there.”','He has put a little square of paper round Penny Stairs in the old atlas. He’s been to talk to a printer to see if he can have a correction made. “I’d like the people who use it to know who they’re going over.”','He has tried to fit every person in the street under your thumbnail. There’s a line sticking out at the top with a man hanging off it like a piece of washing. You can see the hat.']
}
const jobs={
  hand:['Take a night sitting','A woman has been up all night with her husband, who no longer knows her. For three hours he tells you about a thing she did on the way home from a wedding. By morning it is you who know her and she who can’t believe it of herself.'],
  house:['Arrange another bed','The two families exchange beds by the simple expedient of removing the back of the cupboard between the houses. It saves a great deal of money in a short space of time.'],
  salt:['Walk a bale of linen up the hill','You never once see the carrier who takes it from you. For the rest of the day you press dirty water from between your toes.'],
  ford:['Show Bess the new line','She goes down through the eddy without a single touch on the bottom. On the way back you barely recognise the place.'],
  folio:['Make up the week’s letters','You sign the woman’s name at the end of five letters to her son. At the foot of the last she wants to add that she is a little better these days. You warm the ink. She changes her mind.'],
  waste:['Pick over what was left at the sale','You can tell a coat was cut round its owner before it was taken off. You go through the pockets for the price of the old cloth and get the extra penny for a set of pearl buttons.'],
  join:['Hang an inside door for Mara','She sits in the chair and runs you through every position in which a handle might come to hand. At the end of it you put a pull on the middle of the door as well.'],
  field:['Walk behind the threshers','Now and then one of the women catches your eye and looks down at the patch of ground she is about to walk over. When you get there you find a little pile of sound grain.'],
  wolf:['Ride on ahead of the cart','It is a very long way in front that you find the place where the road is out. In the little time there is left you can still see the two heads coming up over the rise as the man in the seat gets his feet to the bar.'],
  palm:['Go through the crowd at the steps','All the wrong people have their pockets open. You return the little blue purse as soon as you feel how very flat it is. You get a better one a good deal higher up.']
}
export function personal(c,add) {
  const f=c.f,ask=option(c,add,'The things Tod hears')
  if(!f.story&&telling[c.past]&&f.ch<5&&f.told)
    ask('story','Tell him something of your own',telling[c.past][1],{hint:telling[c.past][0]+'. Tod will remember. Adds a reading afternoon.'},()=>{
      f.story=c.past;f.training++
      remember(c,telling[c.past][0]+'.')
    })
  if(f.story&&f.ch>=5){
    ask('garble','Find out what he told the neighbours',telling[f.story][2],{hours:1,hint:'Hear his version before you let it go in the book.'})
    if(f.garble&&!f.retold) {
      ask('printIt','Let it stand under your name',()=>telling[f.story][3]+' “It says here as told by '+c.name+'. I can take that out if you want.” You tell him it’s all right, even the part he can’t possibly have remembered.',{hint:'Two more afternoons of work on his book.'},()=>{
        f.retold='public';f.training+=2
        c.mark('picture','In the book under your own name')
      })
      ask('pocket','Buy the drawing off him instead',()=>telling[f.story][3]+' You ask if you might have this particular one to yourself. He peels the page out quite carefully. The comb of little dark holes it leaves along the middle will be in the book for good.',{hint:'Three pennies for the house. The drawing stays private.',cost:{coin:3}},()=>{
        f.retold='private';f.bank+=3;remember(c,'The comb of holes where a page came out.')
      })
    }
  }
}
export function paid(c,add) {
  const f=c.f
  const job=jobs[c.job]
  if(!job||f.week.trade||f.finished)return
  const give=c.job==='field'?0:c.job==='palm'?7:5
  add('otherWork',job[0],{group:'The work you know',hours:5,hint:(give?give+' pennies for the purse.':'Cover this week’s meals.')+' Once this week. Your own time.'},()=>{
    f.week.trade=true
    if(give)f.bank+=give
    else f.week.food+=5
    c.log(job[1])
  })
}
