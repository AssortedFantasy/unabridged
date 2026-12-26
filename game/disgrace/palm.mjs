import {ids,owner,taste,rank,eye,hand,award,prop,id,steal,act,menu,loose,clerk,trophies,page,job} from './common.mjs'

// A mark's pockets form a deque. There is always a thin way through, but the
// player may want the money, the middle prize AND the metal at the far end.
// Looking is free. Leave a game in progress and it stays with that person.
const trinkets={
  money:['coin purse',2,{coin:4}],
  pin:['pin',1,{iron:1}],
  knife:['penknife',3,{knife:1}],
  paper:['folded note',1,{ink:1}],
  sweet:['sugared stone',2,{salt:2}],
  jewel:['loose stone',4,{gem:1}],
  prize:['prize',1,{}]
}
const step=(c,v)=>{
  const a=['money','pin','knife','paper','sweet','jewel']
  const start=ids.indexOf(c.at)%6
  const stack=Array.from({length:4},(_,j)=>a[(start+j*5)%6])
  stack.splice(v?3:2,0,'prize')
  return {stack,grip:0,flash:0,lift:0,coins:0,touch:0}
}
const limit=(c)=>4+Math.min(3,Math.floor(hand(c)/3))+Number(eye(c)>=3)+Number(!!c.f.angle[c.at])-Number(rank(c.at)===3)
const key=(c,p,k)=>k==='prize'?prop(c.at):trinkets[k][0]
const strain=(p,k)=>Math.max(0,trinkets[k][1]-(p.flash?2:0))
export function palms(c){
  const p=c.f.palm[c.at]
  if(c.f.page!=='hand'||!p)return
  return 'Palm '+p.grip+'/'+limit(c)+' · '+p.lift+' lifts. The ends are exposed. You can fill your hand to the limit. Beyond it the mark feels you.\n\n'+
    p.stack.map(k=>key(c,p,k)+' ('+strain(p,k)+')').join(' — ')+'\n\nWhen the middle prize is gone you may still clean out the rest. Earlier lifts are safe. Brush past to shuffle once.'
}
function take(c,p,which){
  const f=c.f,k=p.stack[which],n=strain(p,k)
  if(p.grip+n>limit(c)){
    f.shame++;c.log('The eye comes level with yours, quite bright, and the hand closes on yours in a parody of pleasure at your acquaintance. You get out of it with a skinned knuckle. Earlier lifts are safe.')
    c.hurt(2);p.grip=0;p.flash=0;p.touch=1
    return
  }
  p.stack.splice(which,1)
  p.grip+=n;p.lift++;p.flash=0
  if(k==='prize'){
    c.log('Oldest of all the pleasures. The weight vanishes from one side of the world and appears on the other. The face stays exactly the same.')
    steal(c)
  }else{
    const loot=trinkets[k][2]
    for(const [x,q] of Object.entries(loot))c.give(x,q)
    c.log('One more movement like the movement of a gill. '+Object.entries(loot).map(([x,q])=>q+' '+c.item(x).name).join(', ')+'.')
  }
  if(!p.stack.length){
    f.clean=(f.clean||0)+1
    if(f.clean>=2)award(c,'velvet','Cleaned two pockets to the bottom','disVelvet')
    c.log('You have to give the lining a little pat. Nothing left in there but air.')
    page(f,'here')
  }
}
function lift(c,add){
  const f=c.f,p=f.palm[c.at],actn=act(c,add,'In the sleeve')
  if(!p?.stack.length)return
  for(const [i,label] of [[0,'Left'],[p.stack.length-1,'Right']]){
    if(i===0&&label==='Right')continue
    const k=p.stack[i],n=strain(p,k),risk=p.grip+n>limit(c)
    actn('lift'+label,label+' · '+key(c,p,k),risk?'Caught. Lose up to 2 health. Reset grip.':'+'+n+' palm. Keep it.',()=>take(c,p,i),{hours:0,disabled:risk&&c.hp<=2?'Recover first or empty your hand':''})
  }
  if(p.grip)actn('loose','Slip everything up your sleeve','Reset grip. Your earlier lifts are already yours.',()=>{
    p.grip=0;c.log('You show both hands to a suspicious bystander. She gives you an embarrassed smile and looks the other way.')
  },{hours:c.f.angle[c.at]?1:2})
  if(!p.flash)actn('flash','Flash a coin across their eyes','Reduce the next lift by two.',()=>{
    p.flash=1;c.log('Up it goes. The iris of the human eye is a beautiful thing with a little light behind it.')
  },{hours:0,cost:{coin:1}})
  if(!p.touch&&p.stack.length>2)actn('brush','Brush past on the left','Slide the first two items together to the back.',()=>{
    p.stack.push(...p.stack.splice(0,2));p.touch=1;c.log('An exchange of smiles. You have turned the pocket inside the coat.')
  },{hours:0})
}
const truth=(x,y)=>taste(x)===taste(y)?'the same vice':taste(x)==='spite'?'an old enemy':taste(y)==='vanity'?'a very public affair':'an embarrassing association'
const offerPrice=(x,y)=>4+rank(x)+rank(y)+(taste(x)===taste(y)?5:0)
export function fenceScene(c){
  if(c.f.page!=='plant')return
  return 'Put a stolen thing into somebody else’s pocket. Name them to the old owner for coin or admit the theft yourself. Visit the person you blamed to hear what happened or make amends. Matching vices are especially profitable. Equipped trophies stay with you.'
}
function plant(c,add){
  const f=c.f,actn=act(c,add,'A useful association'),k=c.at
  const keys=trophies(c).filter(x=>x!==k)
  const pages=Math.ceil(keys.length/6),num=(f.side||0)%Math.max(1,pages)
  for(const x of keys.slice(num*6,num*6+6)){
    const value=offerPrice(x,k)
    actn('plant'+x,'Plant '+prop(x),'Spend it. Collect '+value+' coin later from '+owner(x)+' at '+c.place(x).name+'. '+truth(x,k)+'.',()=>{
      f.swaps.push({from:x,to:k,value,done:false})
      c.log('There is a click, scarcely audible, as two lives that ought never to have touched one another meet in the bottom of a pocket.')
      if(!f.taken[k])steal(c,k,'palm')
      c.xp('guile',2);page(f,'here')
    },{cost:{[id(x)]:1}})
  }
  if(pages>1)actn('plantPage','Other trophies · '+(num+1)+'/'+pages,'',()=>{
    f.side=(num+1)%pages;c.log('You go through the other pockets.')
  },{hours:0})
}
export function exchanges(c,add){
  const f=c.f,k=c.at,role=job(c)
  if(f.page==='hand')return lift(c,add)
  if(f.page==='plant')return plant(c,add)
  if(f.page!=='here')return
  const p=f.palm[k],action=act(c,add,'A cutpurse’s eye')
  if(role==='palm'&&(p?p.stack.length:!f.taken[k])){
    action('inspect','Test the lining of the pocket',(p?p.stack.length+' left. ':'Five things inside. ')+'Lift anything you like from either end.',()=>{
      f.palm[k]??=step(c,rank(c.at)===3);page(f,'hand')
      c.log('You lay a finger gently on the seam. The weight down one side is different to the weight down the other.')
    },{hours:0})
  }
  if(role==='palm'&&f.training.palm&&!f.taken[k]){
    action('flick','Use the crowd to lift the prize','Use one opening from Work a crowd. No time. Lose the loose change.',()=>{
      f.training.palm--;delete f.palm[k];steal(c)
      c.log('You both turn your heads to look at a noise. There is no noise.')
    },{hours:0})
  }
  if((role==='palm'||clerk(c))&&trophies(c).some(x=>x!==k))menu(c,add,'plant','Plant a stolen article',(f.taken[k]?'Hide a trophy here.':'Swap a trophy for the prize here.')+' Collect from the original owner.','The exchange')
  const x=f.swaps.find(y=>y.from===k&&!y.done&&!y.cleared)
  if(x){
    action('admit','Tell '+owner(k)+' where you hid it','Give up the reward. Clear the other person before anyone is accused.',()=>{
      x.cleared='admit'
      c.log('You describe the pocket, the lining and the little shift of the hand. “Can you do it again?” asks '+owner(k)+'. You do. This time you have to put everything back.')
      c.mark('admit','Owned up before the wrong name went round')
    })
    action('report','Denounce '+owner(x.to),'Collect '+x.value+' coin for the information. Both parties will remember.',()=>{
      x.done=true;c.give('coin',x.value)
      c.log('You say the name once and then again, very slowly, to let the full outrage get in. '+owner(k)+' repeats it in a voice quite new to you. “That one?”')
      c.mark('accuse','Took money for naming the wrong person')
      if(f.swaps.filter(s=>s.done).length>=3)award(c,'plant','Turned three strangers against one another','disTeeth')
    })
  }
  const y=f.swaps.find(z=>z.to===k&&z.done&&!z.heard&&!z.cleared)
  if(y){
    action('uproar','See what your lie has done','A new quarrel. A fresh opportunity.',()=>{
      y.heard=true;f.angle[k]=true;f.shame++
      const a=owner(y.from),b=owner(y.to)
      c.log([
        a+' is going to marry '+b+'. There is no other way they can see to live it down. You have seldom wanted a front seat at a ceremony so badly.',
        a+' has offered a bag of gold for the left ear of '+b+'. '+b+' has started bidding on the right.',
        'From the evidence of one small object '+a+' has contrived to establish that '+b+' is the abandoned child of a duke. The entire family has gone into hiding.',
        b+' has published a list of every piece of clothing ever worn by '+a+', with a separate paragraph under each explaining why it didn’t suit.'
      ][(ids.indexOf(y.from)+ids.indexOf(y.to))%4])
      c.give('disLouse')
    },{hours:0})
  }
  // One accusation per stolen original. Resolve the one you just heard
  // about first, even when several possessions were planted at this stop.
  const r=f.swaps.findLast(z=>z.to===k&&z.done&&z.heard&&!z.cleared)||y
  if(r){
    const speaker=owner(r.from),mark=owner(k)
    const clear=how=>{
      r.cleared=how;f.angle[k]=true
      c.mark('recant','Withdrew a paid accusation in public')
      c.log('“Louder,” says '+mark+'. You have always thought of a confession as something to be done on your knees, in a small room. You have to get on a chair for this one.\n\n'+(how==='lua'?
        'Lua gives it out in both voices. Then they start on all the little dialects between here and the coast. You spend the day going door to door with the stool.':how==='money'?
        'The reward goes back to '+speaker+' with the '+prop(r.from).toLowerCase()+'. You stay on the chair until your knees hurt, answering questions from people in the back row.':
        'When you bring out the '+prop(k).toLowerCase()+' there is a little gasp of recognition. '+mark+' makes you tell the story of that theft too, right up to the moment it came back.')+
        (r.heard?' A correction has to go everywhere the first story went. Somebody lends you a pencil.':' The rumour gets as far as the door, meets the truth coming back and goes no further.'))
    }
    action('recant','Clear '+mark+' and repay the reward','Withdraw the charge over '+prop(r.from)+'. Repay '+speaker+' in full.',()=>clear('money'),{hours:2,cost:{coin:r.value}})
    if(loose(c,k))action('restore','Hand back '+prop(k)+' and speak up','Return their own prize as evidence. Keep the fee for blaming them over '+prop(r.from)+'.',()=>clear('prize'),{hours:4,cost:{[id(k)]:1}})
    if(c.state.flags.bond?.active==='lua')action('translate','Make the rounds with Lua','Clear '+mark+' over '+prop(r.from)+' in every language. Keep the fee and the prize.',()=>clear('lua'),{hours:8})
  }
}
// Eyewitness statements are optional leads, not a demand to go back.
export const gossip=(f,c)=>f.swaps.filter(x=>!x.cleared&&!x.heard).slice(0,2).map(x=>x.done?'Face '+owner(x.to)+' at '+c.place(x.to).name+'.':'Speak to '+owner(x.from)+' at '+c.place(x.from).name+'.').join(' ')
