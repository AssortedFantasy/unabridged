// Rumours are fresh every deal. Generate columns with distinct weights
// (0,1,2,3) so exactly one subject fits the keeper’s announced count.
import {here,names,list,bond,knows} from './common.mjs'
const offer=list('Two true tongues')
const yarns=[
  ['Who put three ducks in the archbishop’s bath?',['a curate','a plumber','a widow','the cook'],'One duck flew out of the window and became a local saint. People offer it green peas when they have trouble with their feet.'],
  ['What did the miller find under his wheel?',['a sword','a barrel','a crown','a shoe'],'By ancient custom it goes to the eldest daughter. He has had three offers of marriage since breakfast, all for the one girl.'],
  ['Who fed the fire at the winter races?',['a page','the Queen','a bear','old Beck'],'Those coals went all the way back to the first thaw. The race is run backwards to give winter a fair start.'],
  ['Where does the lock keeper hide the change?',['a hat','a pie safe','a pew','a coffin'],'The keeper says it was there when he took the job. A small fortune in farthings with a swan on the back, too old to spend.'],
  ['What climbed down out of the old elm?',['a stag','a bishop','a ladder','a thief'],'They collected a penny a head to see it go back up. It was still at the foot of the tree at dawn.'],
  ['Who has been buying up all the little beds?',['a glazier','a cat','the doctor','a porter'],'Thirty square feet of the old hospital floor has sailed away downriver with the beds on it. All tucked up for the night.'],
  ['Where did the frost fair get its ice?',['a cellar','a glacier','a dragon','the court'],'Each block has a little knot of summer tied up inside. When the ice melts, stand well back.'],
  ['What rattles in the hangman’s purse?',['a tooth','a ring','a shell','a key'],'Some evenings you can hear it long before the hangman comes into sight. He swears he buried it last year.']
]
function shuffled(c,values){
  const a=values.slice()
  for(let i=a.length-1;i>0;i--){const j=c.rand(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
}
function make(c,stake){
  const f=c.f,order=shuffled(c,[0,1,2,3]),voices=shuffled(c,here(c)).slice(0,3)
  const i=c.rand(3),j=c.rand(3)
  const claims=voices.map((_,k)=>shuffled(c,[order[3],...(k===i?[order[1]]:[]),...(k!==j?[order[2]]:[])]))
  f.gossip={order,voices,claims,q:f.told%yarns.length,stake,hint:false}
  c.log('Three people put a hand behind their backs. Nettle presses a black bean into just one of them. “Two speak true and one lies. Pay attention.”')
}
// Each listener changes the tale before passing it on. Solve either
// forwards (call the last word) or backwards (find the first speaker).
const whisper=[
  ['fox','hen','knife','egg'],['prince','dragon','cobbler','horse'],['widow','coin','priest','ghost'],['door','lock','key','hole']
]
const twists={
  net:['move one place right',[1,2,3,0]],oat:['move one place left',[3,0,1,2]],
  jaw:['switch the first and last',[3,1,2,0]],lin:['switch the middle two',[0,2,1,3]],
  reed:['go halfway round',[2,3,0,1]],ros:['read the row backwards',[3,2,1,0]],
  pet:['switch neighbours in each pair',[1,0,3,2]],war:['switch the second and last',[0,3,2,1]]
}
function pass(c){
  const f=c.f,row=c.pick(whisper),back=!!(f.whispers%2)
  const path=shuffled(c,here(c)).slice(0,3+Math.min(f.whispers,3))
  const first=c.rand(4),last=path.reduce((x,k)=>twists[k][1][x],first)
  f.whisper={row,path,first,last,back}
  c.log('You make a ring of four little pictures. Each neighbour whispers a word into the next ear, changing it by their own familiar rule.')
}
export function gossipScene(c){
  const f=c.f,g=f.gossip,w=f.whisper
  if(w)return w.row.join(' → ')+' → '+w.row[0]+'\n\n'+w.path.map(k=>names[k]+' · '+twists[k][0]).join('\n')+'\n\n'+
    (w.back?'It came out “'+w.row[w.last]+'”. What went in? Undo the changes from bottom to top.':'It went in as “'+w.row[w.first]+'”. What comes out? Apply the changes from top to bottom.')+' Left and right wrap round the row.'
  if(g){
    const [q,words]=yarns[g.q]
    const clues=g.claims.map((claim,i)=>names[g.voices[i]]+' · “'+claim.map(x=>words[x]).join(' or ')+'. I’ll swear to it.”')
    return q+'\n\n'+clues.join('\n')+'\n\nOnly two tell the truth. Find the answer that fits exactly two claims.'+(g.hint?'\n'+words.map((x,i)=>x+' · '+g.claims.filter(a=>a.includes(i)).length).join(', '):'')
  }
  return 'Two true tongues · '+f.right+' right of '+f.told+'. Only one guest lies. A correct wager pays 3 for 1. Counting out loud reduces it to 1 for 1.\n\nRound the houses · '+f.whispers+' right. Follow a secret through a ring of whisperers. Win one of each game for a seat behind the settle.'
}
export function gossipActions(c,add){
  const f=c.f,g=f.gossip,w=f.whisper
  if(g){
    const [,words,text]=yarns[g.q]
    words.forEach((word,k)=>offer(add,'say'+k,'Name '+word,'',()=>{
      const yes=g.order[2]===k,truth=g.order[2]
      const liar=g.voices[g.claims.findIndex(x=>!x.includes(truth))]
      const payout=yes&&g.stake?g.hint?1:3:0
      f.told++;if(yes){f.right++;c.xp('guile');if(f.right===1)bond(c,liar)}
      c.give('coin',payout);f.gossip=null
      c.log((yes?'Correct. ':'It was '+words[truth]+'. ')+names[liar]+' opens a hand to reveal the black bean. '+text+(payout?' You take '+payout+' coin.':''))
      seat(c)
    }))
    if(!g.hint)offer(add,'count','Count out loud','See how many claims fit each answer. A correct bet only returns your coin.',()=>{
      g.hint=true;c.log('You lay out a row of buttons for each possibility. The one with two buttons must be true.')
    })
    return
  }
  if(w){
    w.row.forEach((word,k)=>offer(add,'word'+k,word,'',()=>{
      const yes=(w.back?w.first:w.last)===k
      const path=[w.row[w.first]]
      w.path.reduce((x,key)=>{const y=twists[key][1][x];path.push(w.row[y]);return y},w.first)
      if(yes){f.whispers++;c.xp('lore');c.give('coin',2)}
      f.whisper=null;c.log((yes?'You win two pennies. ':'A great roar of laughter. ')+path.join(' → ')+'.')
      seat(c)
    },{group:'Round the houses'}))
    return
  }
  for(const n of [0,1])offer(add,'rumour'+n,n?'Bet on a rumour':'Play for beans','One liar. Find the truth.',()=>make(c,n),{cost:n?{coin:1}:{},hours:1})
  offer(add,'whisper','Pass a whisper','Follow the changes for 2 coin.',()=>pass(c),{group:'Round the houses',hours:1})
  if(knows(c,'seat'))offer(add,'behind','Join the private table','Follow the story of a strange cargo.',()=>{f.mode='job';c.log('A little door opens under the seat.')},{group:'Behind the settle'})
}
function seat(c){
  if(c.f.whispers&&c.f.right&&c.mark('seat','Earned a seat at the private table'))c.log('“Someone with ears at last.” A voice as thin as a penny whistles out between the boards. “Come behind the settle. I’ve work for you.”')
}
