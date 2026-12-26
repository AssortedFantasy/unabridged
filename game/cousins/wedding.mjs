import {who} from './kin.mjs'
import {skilled} from './table.mjs'

// Each interruption draws some laughter at both sets of in-laws. The gift chosen
// determines the balance. A quarrel buys one extra chance, never a forced result.
const scenes=[
  ['The procession','A hundred black hats are coming up the hill. “Are you with the bride?” asks the usher. Behind him Minka mouths, “Neither.”',
    ['stands on the bride’s train. An heirloom sleeve comes off in one piece.',
      'leads the groom’s relations in a round of Here Lies Our Dear Departed.',
      'points out that all the little girls with flowers are going to the other wedding.',
      'offers an arm to each of the mothers. Both cling on for dear life.']],
  ['The asking','The priest asks if either party comes under duress. Both fathers answer for them.',
    ['helps the fathers to their seats. Just one seat, as it happens.',
      'asks if the two gentlemen are of an age to know their minds.',
      'produces the contract. “This says that the bride’s father must still be in possession of his own teeth.”',
      'proposes to the groom’s father, on the spot, down on one knee.']],
  ['The cup','The families have each brought a two-handled cup. The priest has only two hands.',
    ['joins the cups with a twist of wire. A third family comes forward with another cup.',
      'recites a toast to the bride by every name except her own.',
      'fishes a garnet out of the groom’s cup. Everyone at the back stands up to see.',
      'drinks the lot. A worried man comes in at a run with the antidote.']],
  ['The ring','The ring comes in on a velvet cushion the size of a pea. The boy carrying it is violently allergic to velvet.',
    ['catches the ring after one bounce and tries it on a very fat thumb.',
      'announces that the boy has sneezed the words “I do” and the ceremony is over.',
      'notices that the inscription inside the ring refers to the groom’s stud bull.',
      'crawls between the bride’s feet to look for the warranty.']],
  ['The witnesses','Two solemn men rise to swear that the couple comes of sound stock. Both have an interest in the sale of grain.',
    ['gives each witness a handful of oats. The two begin instinctively grading them.',
      'calls for bids on the groom, starting low to get the buyers in.',
      'draws attention to the excellent teeth of the bride. Her father leaves the room.',
      'challenges the two men to produce their mothers for inspection.']],
  ['The kiss','The priest goes to fetch his little stool. Up at the rail, Minka and Len are holding hands like children in a storm.',
    ['gets the stool under the bride. Her head vanishes into the floral arrangement.',
      'asks whether the bride has to kiss the priest too.',
      'finds that the groom has tied the tails of his coat to the door.',
      'kisses a witness. The second witness looks absurdly disappointed.']]
]
// 0 and 1 laugh at different families; excess at either end ruins the escape.
const turns=[
  [[3,0],[0,2],[1,1],[2,1]],
  [[1,1],[1,2],[2,0],[0,3]],
  [[1,2],[3,0],[0,2],[1,1]],
  [[2,0],[1,1],[0,3],[2,1]],
  [[1,1],[0,3],[2,0],[1,2]],
  [[3,0],[2,1],[0,3],[1,1]]
]
const trick=['Interfere','Speak up','Point something out','Make a scene']
const reserve=(c,p)=>1+Number(p.close)+Number(p.actor)+p.devotion+Number(c.rank('guile')>=4)
const forecast=(c,p)=>reserve(c,p)+' prompt(s)'+(p.feud?' · genuine row':'')+'. Hands, voice, eyes and nerve each give a different interruption.'
const init=(c,p)=>({round:0,shame:[0,0],last:-1,prompts:reserve(c,p),quarrel:p.feud,recess:false,deal:false})
const total=w=>'Bride’s family '+w.shame[0]+' · Groom’s family '+w.shame[1]
const won=w=>w.shame.every(n=>n>=5&&n<=7)
const lost=w=>w.shame.some(n=>n>7)||(!won(w)&&w.round>=6)
function scene(c){
  const w=c.f.work
  if(w.deal)return 'A thumb at the end of the bench peels back a strip of paper pasted over the original contract. “Or, at the couple’s pleasure, both shall apprentice to sea.” Two long years and a clean escape. Len is asking you to decide.'
  if(won(w))return total(w)+'. The priest has locked himself in the sacristy to laugh. Both families have disowned the match. Minka puts out her hands and Len pulls her over the rail.'
  if(lost(w))return total(w)+'. '+(w.shame.some(n=>n>7)?'An insult too far. A father reaches for his sword.':'They’re going to go through with it.')+' Minka claps twice. The sexton drops the safety curtain. “Again from the beginning, if you please.”'
  const [name,text]=scenes[w.round]
  return name+' · '+(w.round+1)+'/6. '+text+'\n\n'+total(w)+'. Stop the wedding by making both families laughingstocks (5 to 7 each). Past 7 they draw swords. Use different speakers in succession, or spend a prompt. '+w.prompts+' left.'
}
function actions(c,add,p,finish){
  const f=c.f,w=f.work
  if(w.deal){
    add('sailaway','Send them to sea',{hint:'Permanent · 12 coin and a letter from the sea.'},()=>finish('sea'))
    add('refuse','Reject the clause',{hours:0,hint:'Carry on with the interruptions.'},()=>{w.deal=false;w.refused=true})
    return
  }
  if(won(w)){
    add('laugh','Give them a leg up',{hint:'Permanent · 16 coin. They can stay in town.'},()=>finish('laugh'))
    return
  }
  if(lost(w)){
    add('again','Try the dress rehearsal again',{},()=>{f.work=init(c,p);c.log('They fish the ring out of the trough and take it back up the hill.')})
    return
  }
  const advance=(i,diff,text,cost=0)=>{
    w.shame=w.shame.map((n,j)=>Math.max(0,n+diff[j]))
    w.prompts-=cost;w.last=i;w.round++
    c.log(text+' '+total(w)+'.')
  }
  const hint=diff=>'Bride '+Math.max(0,w.shame[0]+diff[0])+' · Groom '+Math.max(0,w.shame[1]+diff[1])+' after'
  for(const i of f.cast){
    const cost=Number(w.last===i)
    const group=who(i)
    for(const [g,diff] of turns[w.round].entries())if(skilled(f,i,g)){
      add('act'+i+'g'+g,trick[g]+' · '+who(i),{group,hint:hint(diff)+(cost?' · 1 prompt':''),disabled:cost>w.prompts?'Needs a prompt':'',hours:0},()=>{
        advance(i,diff,who(i)+' '+scenes[w.round][2][g],cost)
      })
    }
  }
  const group='At the rail'
  if(w.prompts)for(const j of [0,1]){
    const diff=j===0?[2,-1]:[-1,2]
    add('cue'+j,'Blame the '+(j?'groom':'bride'),{hours:0,group,hint:hint(diff)+' · 1 prompt'},()=>advance(-1,diff,'You nudge the priest. “I understand there’s a history of it on that side.”',1))
  }
  if(w.quarrel)add('shout','Let the two of them fight',{group,hint:hint([2,2])+' · once',hours:0},()=>{
    w.quarrel=false;advance(-1,[2,2],who(p.a)+' and '+who(p.b)+' let rip. The mothers abandon their hats and pile in.')
  })
  if(!w.recess)add('sneeze','Stage a coughing fit',{group,hours:0,hint:'Pass this moment, gain a prompt and rest the players. Once.'},()=>{
    w.recess=true;advance(-1,[0,0],'You clear your throat all the way down to your boots.',-1)
  })
  if(!w.refused&&(w.round===1||w.round===4))add('contract','Look under the seal',{group,hours:0,hint:'Inspect a different way out. No turn.',disabled:p.eyes||c.rank('lore')>=3||c.job==='oath'?'':'Eyes, Lore 3 or witness'},()=>{w.deal=true})
}
export const wedding={
  name:'Stop the wedding',sender:'Minka’s note',
  letter:'“Dear Cousin. Len and I want to call off our wedding. If either of us backs out our parents lose the farm. Could you supply two extremely embarrassing relations? You may keep the cake.”',
  tip:'A close pair and high trust buy prompts. Feuding kin know one very good trick. Eyes can spot a loophole. Stage experience helps.',
  start:'Inside the wedding hall a breathless boy is pulling hats onto six dozen melons. “Just until we get it right,” says Minka. “Then we’ll do it in front of our parents.”',
  scene,actions,forecast,init,
  outcomes:{
    laugh:{skill:'guile',pay:16,mark:'Got Minka and Len out of the wedding',
      text:'At the real wedding every last thing comes off, including an unexpected pair of trousers. Minka and Len roll down the grassy hill, get up, brush each other down and go their separate ways.',
      letter:'“We liked being friends. After that business our fathers won’t even let us wave. Would you put in a gate between our gardens? Somewhere behind the rhubarb.”',
      reply:'Fit a wicket under the leaves',effect:'Bring home the wedding cake, four bread.',
      give(c){c.give('bread',4);c.log('There is a wicket in the tall leaves. A ball comes through, pursued by a very small dog. Len and Minka send you the cake in four large pieces.')}},
    sea:{skill:'lore',pay:12,mark:'Sent two would-be newlyweds to sea',
      text:'The fathers escort them to the docks. Minka steps onto one gangplank and Len the other. “We’ll wave when we pass on the sea,” she shouts.',
      letter:'“We did pass. We were both on the night watch. I could see him up there all alone. Could you send him my address?”',
      reply:'Find a cutter going west',effect:'Receive a sailor’s neckerchief.',
      give(c){c.give('cousinsSilk');c.log('Len sends you the kerchief he wore on watch. It was all he had for a flag when they passed.')}}
  }
}
