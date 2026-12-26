import {people} from './roads.mjs'
import {streets} from './street.mjs'
import {precedents} from './voices.mjs'

const crowns={
 green:['The two drummers','lastGreen','The King picks up one of the captains by the back of his jacket. “At which end of a country does a man stop being a soldier?” Reed says he has never been to the other end. Wren touches a thumb to her forehead.\n\nThe long roll begins again. As they pass out through the arch the men take off their uniforms. The last one out is a boy in a little paper crown.'],
 house:['A public house','lastRoof','You make him wash up. A king’s hands, being very small and very cold, are exactly what you want inside a narrow glass. Before long he is singing to himself.\n\nAt the first general election the Fox and Firkin is chosen as the capital. It will go on foot to every county once a year.'],
 name:['The single line','lastPen','You make a stroke at the top of the page. All the streets you have brought through pass under it. They arrive on the other side as a single, unbroken road. At one end there is a small boy, fast asleep. At the other, walking very slowly towards him, an old man with the same face.'],
 crown:['The vacant office','lastCrown','He puts down the scissors. They fit your hand with an intimacy that leaves you light-headed. A little voice somewhere in the dark says, “Now then. Who can we do without?”\n\nYou cut the chair out from under the voice. Your first act as sovereign.'],
 wide:['Unabridged','lastSpine','The King looks down and tries to put his foot on the word THERE. It holds him. Without letting go of your hand he walks over IS, over ROOM, over FOR, over YOU. At the last word he stops.\n\nThere is another hand waiting. The man on the other side has a little barley in his hair. He takes the boy on his shoulders. It is a little while before you can see the knight for the men, or the men for the knight. Together they go up the stairs.']
}
export const regalia={
 lastGreen:['Two little drums','charm',{might:2,speed:2,blade:2},'The green one can always find the red.'],
 lastRoof:['The roof of the world','back',{heart:3,warmth:4,rain:4},'A weatherproof roof of folding tiles.'],
 lastPen:['Pen of the single road','tool',{lore:3,focus:2,craft:2},'The nib will not lift until the end of the sentence.'],
 lastCrown:['A paper crown','head',{guile:3,speech:3,guard:2},'The words on the inside are all about you.'],
 lastSpine:['The spine of the book','hand',{wild:2,blade:2,heart:2,craft:2,guile:2,lore:2},'Between the two boards a road is being kept open.']
}
const opening={
 ride:'Five hundred little voices in the chambers of your heart say “Attention.” The King snaps to before he can stop himself.',
 house:'The King is holding a little carved village in his hand. The mouse that lives there comes out, smells your sleeve and starts to sing.',
 wake:'The smell of frying potatoes comes in under the door. The King licks his lips and very carefully wipes them dry on the long white sleeve of his shirt.',
 alone:'Behind the throne there is a little bed. On the pillow, the imprint of a long absent head.'
}
function ending(c,t,e){
 const f=c.f,[title,item,body]=crowns[e]
 const last=f.guide?people[f.guide][6]:'Outside in the new street people hurry past with their shopping. It has just begun to spit.'
 const legacy=t.word?'The first book they make in the new country is called “'+t.word+'”.':'On the flyleaf, your name. '+c.name+'.'
 f.verdict=e;f.audience=null;f.endings[e]=1;f.menu=''
 f.endtext=body+'\n\n'+last+'\n\n'+legacy
 c.log(f.endtext)
 if(c.mark(e,title)){c.give(item);c.xp('heart',5)}
 c.mark('last','Home before dark')
 c.move('inn')
}
export function enter(c){
 const f=c.f
 if(f.ribbon){
   f.audience=f.ribbon;f.ribbon=null
   c.log('The King pulls out the ribbon. The ink has dried, but the blank space is still warm.')
   return
 }
 f.audience={page:0,word:''}
 c.log('He is called the Short King because the further you go back in the book the shorter he becomes. Here at the wrong end of it he is a very little boy, with a pair of shears you recognise.\n\n'+opening[['ride','house','wake'].find(k=>c.done('key:'+k))||'alone']+'\n\n“Will there be a place for me when you have finished writing about yourself?”')
}
export function audienceScene(t){
 if(!t.page)return 'The Short King is waiting for a title. “Will there be a place for me in your book?”'
 const cover=t.word?'“'+t.word+'” lies open between you.':'The book lies open, its cover blank.'
 if(t.page===1)return cover+' The little King traces the edge of the page. “Who else is in it?”'
 return cover+' The King is keeping a space at the foot of the last page. “Put a word there and it will come true.”'
}
export function audience(c,add){
 const f=c.f,t=f.audience,group='The very last page'
 if(t.page===0){
   add('royalname','Tell him what the book is called',{group,hours:0,input:{label:'Title for your own copy',initial:t.word||'The travels of '+c.name,limit:68}},answer=>{
     t.word=answer;t.page++
     c.log('He tries the first word in his mouth. It reminds him of a person he used to be afraid of, who sometimes used to carry him on his shoulders.\n\n“Who else is in it?”')
   })
   add('royalblank','Show him the blank cover',{group,hours:0},()=>{
     t.word='';t.page++;c.log('“We can put the title in at the end,” he says. “That’s what we used to do before we knew the endings. Who else is in it?”')
   })
 }else if(t.page===1){
   const offer=(id,label,story)=>{
     add('answer'+id,label,{group,hours:0},()=>{
       t.hope=id;t.page++
       c.log(story+'\n\nHe pushes the book across the table. “Look. If you put a word in that last space, it will come true.”')
     })
   }
   if(f.saved.reed&&f.saved.wren)offer('green','Two people with the same name','The captains stand on the edge of the desk. Each one in a little voice says, “Pim.”')
   if(streets(f).length)offer('house','The people who built the new street','A door opens behind him where a minute ago there was a bare wall. You hear the sound of people making tea.')
   const p=precedents(c)
   offer('name','Tell what happened · '+(p[f.voice]||p.way).title,'It takes as long to tell as it did to happen. On the table between you a candle burns down to the last half inch.')
   offer('crown','Only the things that got away','You turn over the rescued pages and begin to read the gaps in the print. On the fourth page he begins to cry.')
   add('retitle','Go back to the cover',{group,hours:0},()=>{t.page=0})
 }else{
   const word={green:'Dismissed',house:'Welcome',name:'Home',crown:'Mine'}[t.hope]
   add('write','Write “'+word+'”',{group,hint:'Close this edition. Your adventures can continue.'},()=>ending(c,t,t.hope))
   const n=Object.keys(f.proofs).length
   add('whole','Set the six missing words back in type',{group,disabled:n<6?'Find the binding on every road · '+n+'/6':'',hint:'Close this edition. Your adventures can continue.'},()=>ending(c,t,'wide'))
   add('rethink','Take back the last answer',{group,hours:0},()=>{t.page=1})
 }
 add('postpone','Leave the ending unwritten for now',{group,hours:0,hint:'Keep your place while you return to the roads.'},()=>{f.ribbon=t;f.audience=null;f.menu='';c.log('You leave a ribbon between the last two pages.')})
}
