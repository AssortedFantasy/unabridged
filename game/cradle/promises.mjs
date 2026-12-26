import {prose,change,picked,name} from './common.mjs'
// -1 declined/no promise, 0 broken, 1 outstanding, 2 kept. Promises
// concern only the current leaf. They never run on the outer clock.
export const pledges=[
 ['n','Bena and the Queen','Take a Sunday with Bena.','Nel has set up a country under the kitchen table. The Queen is a bottle of blackcurrant syrup with a yellow curl of peel on top. “Can you get Mam to draw her for us?”',
   'When Bena gives her the portrait Nel curtsies to the syrup.','The syrup is nearly gone by the time Bena takes up her pen.','b'],
 ['p','A hiding place for the wolf','Fit a room in either stall.','§ has taken to leaving things in a dark corner of the yard for a small wolf made out of a sock. It needs a roof before winter.',
   'Under the boards you find a chewed slipper. The wolf has turned out to be quite real.','You find the sock soaking wet behind the stalls.','room'],
 ['n','An embassy abroad','Complete a picnic anywhere.','Nel wants to send the Ambassador on a state visit. She has given a clothespin a very stiff white collar. “Doesn’t matter where. Just so it’s foreign.”',
   'The Ambassador brings home a solemn declaration of friendship, signed by the lower half of a beetle.','The Ambassador is still in his stiff collar when you go through the coats for winter.','trip'],
 ['p','The little ghost','Spend a Sunday with both children.','They’ve cut eyeholes in a handkerchief. § wants to give the ghost a day to play with living people. Nel says she’s too old unless you come along.',
   'The ghost is a fierce player. Its team wins all three games.','The handkerchief goes back in the drawer with two tears in it.','pair'],
 ['n','The Judge’s holiday','Give Nel a study turn on the rota.','The Judge is a snail with a wig of sheep’s wool. She would like to hear cases outside her own jurisdiction. So would Nel.',
   'The snail takes half the morning to make up her mind. Nel is happy to wait.','Nel leaves a chalk line across the garden path. The snail goes as far as it can before dark.','study'],
 ['p','The first post','Spend a Sunday with §.','§ has made an envelope the size of his thumbnail. “There’s going to be a postman. I can’t write it all down myself. Will you help?”',
   'You write letters far into the night. Nearly all are to Nel.','When you finally get the letter open there is only a question mark inside.','p'],
 ['n','A room for the newlyweds','Spend a Sunday with Nel.','Nel draws a plan of the country on a clean napkin. She’s put in a little house for two women. “Can we talk about how they’ll live?”',
   'You are pleased, later, to have taken the question seriously.','She carries on with the plans herself. The second copy sits on your desk, unopened.','n'],
 ['p','A ride on the dragon','Spend a Sunday with both children.','The dragon is a length of old stove pipe with paper scales. Neither child can remember whose idea this was. Both insist you are still the tail.',
   'He fits inside the mouth, just. You get to make the noise.','Without the tail to balance it the dragon keeps tipping forward.','pair'],
 ['p','The last day of school','Give § a study turn on the rota.','§ has set the old toy schoolmistress up to teach one last class. “We’re rather past playing this game,” he says. Then, very quietly, “We can do one more day, though?”',
   'For the last time you crawl down among the empty chairs and recite the first nine letters of the alphabet backwards.','The schoolmistress stands all afternoon with the piece of chalk held high.','study']
]
const kept=(f,k,task)=>task==='room'||task==='trip'?f.doneToday.includes(task):task==='study'?f.rota===k:picked(f,task)>=0
export const danger=f=>{
  const [k,,,,,,task]=pledges[f.leaf]
  return f.words[f.leaf]===1&&!kept(f,k,task)
}
export function finishWord(c){
  const f=c.f,[k,,, ,ok,no]=pledges[f.leaf]
  if(f.words[f.leaf]===1){
    const win=!danger(f)
    f.words[f.leaf]=win?2:0
    change(f,{[k]:win?1:-2})
    c.log(prose(f,win?ok:no))
    if(f.words.filter(x=>x===2).length===5)c.mark('vow','Kept five promises under the table')
  }
  f.doneToday=[]
}
export function promiseNote(f){
  if(f.words[f.leaf]!==1)return ''
  return danger(f)?'Promise · '+prose(f,pledges[f.leaf][2]):'Promise met. Keep it true until you sew.'
}
export function promiseScene(c){
  const f=c.f,[k,,what,story]=pledges[f.leaf]
  return prose(f,story+'\n\n'+what)+' '+(kept(f,k,pledges[f.leaf][6])?'You’ve done it already.':'Keep your promise when you sew for one trust with '+name(f,k)+'. Break it and lose two. You can leave this unpromised.')+'\n\nThe children are building a little country under the table. A promise kept makes it easier to find a friend there later.'
}
export function promiseActions(c,add){
  const f=c.f,[k,label,,,,,task]=pledges[f.leaf]
  if(f.page==='promise'){
    add('pledge',kept(f,k,task)?'Give them the good news':'Give your word',{hours:0,hint:'The promise comes due when you sew.'},()=>{
      f.words[f.leaf]=1;f.page='';c.log('“I’ll remember,” says '+name(f,k)+'.')
    })
    return
  }
  if(!f.page&&f.words[f.leaf]<0)add('promise','Under the table · '+label,{hours:0,hint:'Hear a request. No obligation.'},()=>{
    f.page='promise';c.log('You lift the edge of the tablecloth.')
  })
}
