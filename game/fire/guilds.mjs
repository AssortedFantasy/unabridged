import {summary,selected,release,patterns,stats,active} from './forge.mjs'
import {pickPiece} from './rack.mjs'
// Orders progress independently. A public pattern can found a household
// in the city, a private one increases a guild's power at council.
export const houses={
  knives:{
    name:'The Long Knives',lead:'Pers the elder',subject:0,
    intro:'Pers sells knives to fishermen. Every morning he sets out a second bench, smaller than his own, and at noon he puts it away again. He has a blue tattoo of a chair on his forehead.',
    prize:'fireKnife',
    tale:'“If the long blade is on my side and the little one on his, he knows it’s me. Even after all this time.” Pers folds up his own bench for once. The child’s stays out all night. In the morning a very small knife is buried to the hilt in it.',
    orders:[
      ['The gutting season','sword',[6,0,0],'“Take the curve out of your usual pattern. The nets come up so full now that a hooked tip will put a hole straight through the bottom of a boat.”','Pers slaps a fish head on the block and parts it so neatly the two eyes are still looking in the same direction. “We can use you.”'],
      ['The kitchen guard','plate',[2,7,0],'The Knives go to work in the freezing dark. On bad mornings a man can slip on the scales and open his neighbour from sternum to hip.','The first person to try it on is a woman with both sides of her apron darned. She asks for five just the same.'],
      ['A knife to ring for help','sword',[8,0,5],'“I lost a boy in the Kettle,” says Pers. “He’s got the same mark as me, only on his shoulder. They gave me a bit of slate he’d been writing on. I want to teach him how to signal.”','He slips the blade into a crack in the floor, edge first, and taps out a long message with the iron heel of his boot. At the end he signs twice. P. P.'],
      ['A smaller copy','sword',[10,4,3],'Pers lays a child’s hand flat on the bench. A charcoal rubbing on a sheet of thin paper. “He’ll have grown. Allow one finger’s breadth all round.”','Pers adds a little silver chair to the pommel. A stroke from underneath the floor makes the silver jump.'],
    ],
  },
  water:{
    name:'The Wellwrights',lead:'Mistress Chan',subject:1,
    intro:'A great wooden wheel comes squealing into the yard. Inside is a woman hardly taller than the hub, walking as fast as she can. “Mistress Chan. Water, drainage and burial. Can I get out here?”',
    prize:'fireGauge',
    tale:'Chan spreads out the old plans. The great wheel was never intended for water. It was built to turn the minute hand of a public clock. On the night of the Reversal the city got caught between the teeth. “Well. We shall have to wind it a little.”',
    orders:[
      ['A bucket for a giant','chain',[0,6,0],'Chan has found the rim of the first well. The head is twenty feet wide. She wants to go down in the old bucket to find out why.','She comes up wet to the waist. “There is a pump down there the size of a village and it is going like the clappers.”'],
      ['The copper moth','hammer',[5,5,0],'“The pump has a governor. The governor has a counterweight. The counterweight has a large metal insect sitting on it. I want to discourage it.”','The insect turns out to be a child’s windmill folded from copper sheet. Chan has to break the old bolts to get it out. She wears it in her hair.'],
      ['Suit for a diver','plate',[0,9,3],'“A man under pressure talks with his knuckles. I need to hear him right through two walls and thirty feet of water.”','Three taps, four taps. The wellwrights stop winding. In a long burst of quick notes the diver spells out EVERY HOUSE STILL LIT.'],
      ['The clock chain','chain',[3,10,4],'The pump turns only when the old sun moves. Chan means to turn it by hand. At the bottom she has seen a boy through a window, taking a very long time to sneeze.','Chan throws the chain across the big wheel. A lamp comes on in the pump room and for the first time you see that it is a station. There is a name board. STOKE LOWER.'],
    ],
  },
  singers:{
    name:'The Mouths',lead:'Little Aunt',subject:2,
    intro:'In their row of white scarves the singers look like a line of ale jugs. Their elected Mouth is called Little Aunt. She has been re-elected twelve times in a row on the strength of her fine low A.',
    prize:'fireFork',
    tale:'The last note stays under your tongue well into the evening. Little Aunt shows you how to bring it out again over a basin of hot oil. The oil freezes solid around your finger. You can quench metal in song.',
    orders:[
      ['The dinner note','bell',[0,0,6],'“A small one. Enough for twenty people upwind. We have an afternoon rehearsal and a man who doesn’t hear very well stirring the stew.”','The four youngest singers arrive with spoons in their hats. Little Aunt keeps the bell on her knee all through dinner.'],
      ['A candle for the vigil','light',[3,0,5],'They sing outside the old lift each night. The candle has to burn hot enough to keep the doors clear of ice.','They teach you the chorus. You sing it once, then once more for the people who may be listening down below.'],
      ['Two-part harmony','bell',[0,4,8],'“Our chorister down there has started singing the octave. We thought we’d lost her at first, she was so high. Make us something with a thick enough lip to bring her down.”','For a while the two voices slide against one another like wet fingers on glass. Then a long low A, perfect. Little Aunt covers her face.'],
      ['A light that carries','light',[5,2,10],'Little Aunt needs to send a message down the well on a beam of white fire. You hear her practising in the yard. “I’m still here. Keep the door open.”','The light goes all the way to the foot of the well. At the bottom a woman in a white scarf looks up, opens her mouth and begins to sing your chorus.'],
    ],
  },
}
export const clans=Object.keys(houses)
export function seat(f,k){return f.houses[k].done+f.houses[k].patents*2}
export function leader(f){
  const top=Math.max(...clans.map(k=>seat(f,k)))
  const tied=clans.filter(k=>seat(f,k)===top)
  return tied.length===1?tied[0]:''
}
export const progress=f=>clans.reduce((sum,k)=>sum+f.houses[k].done,0)
export const publicWork=f=>progress(f)-clans.reduce((sum,k)=>sum+f.houses[k].patents,0)
const match=(p,v)=>p&&v.every((n,i)=>p.v[i]>=n)
const proof={
  knives:['Include Rime in a mixed metal.',p=>p.pair.includes('fireRime')&&p.pair[0]!==p.pair[1]],
  water:['Fold once or more. No cracks.',p=>p.seq.includes('fold')&&!p.cracks],
  singers:['Use Tongue and three different blows.',p=>p.pair.includes('fireTongue')&&new Set(p.seq).size===3],
}
function request(k,n){
  const r=houses[k].orders[n]
  return r?r[0]+' · '+patterns[r[1]][0]+' · '+stats(r[2])+'.'+(n===3?' '+proof[k][0]:''):'All four contracts filled.'
}
export function reminder(f){
  const k=f.guild
  return k&&f.houses[k].done<4?request(k,f.houses[k].done):''
}
const line=f=>clans.map(k=>houses[k].name+' '+seat(f,k)).join(' · ')
export function hallScene(f){
  const k=f.guild,p=selected(f)
  if(f.fair) return fairScene(f)
  if(!k) return 'The three guilds each have a voice in the government of Stoke. Each order earns a seat. Selling a monopoly adds two more. Giving away the pattern attracts a family instead.\n\n'+line(f)+'. Free patterns '+publicWork(f)+'.\n\n'+clans.map(h=>houses[h].name+' · '+request(h,f.houses[h].done)).join('\n')
  const house=houses[k],a=f.houses[k]
  return house.intro+'\n\n'+request(k,a.done)+' '+(house.orders[a.done]?.[3]||house.tale)+'\n\n'+(p?'Selected · '+summary(p)+'.':'Bring a piece to the hall.')+' The guild keeps the piece. Cracks are allowed if the finished qualities suffice.'
}
function returnToHall(f,c){
  f.guild=''
  f.fair=null
  c.log('The three deputations are still arguing about whose apprentices have to sweep the floor.')
}
export function hall(c,add){
  const f=c.f,k=f.guild,p=selected(f)
  if(!k&&!f.fair){
    for(const id of clans){
      const h=houses[id],a=f.houses[id]
      add('visit'+id,h.lead+' · '+a.done+'/4',{hours:0,group:'Commissions',hint:request(id,a.done)},()=>{
        f.guild=id
        c.log(h.intro)
      })
    }
    if(f.made) add('fair','Enter the proving fair',{group:'Mastery',hours:0,hint:'Bring a piece to test against three masters. Keep the piece.'},()=>{
      f.fair={judge:'',round:0,piece:0,marks:0,spent:[],history:[]}
      c.log('An ancient pig has the best place at the rail. They say he can hear a crack the instant the iron leaves the anvil.')
    })
    return
  }
  add('guilds','Return to the hall',{hours:0,group:'Guilds',hint:f.fair?'Leave the current trial.':'Stop tracking this order.'},()=>returnToHall(f,c))
  if(f.fair){fair(c,add);return}
  pickPiece(c,add,'Show a piece')
  const h=houses[k],a=f.houses[k],r=h.orders[a.done]
  if(!r) return
  const disabled=!p||p.kind!==r[1]?'Select a '+patterns[r[1]][0].toLowerCase()+'.':active(f)===p?'Put it away on Nail Row.':!match(p,r[2])?'Need '+stats(r[2])+'.':a.done===3&&!proof[k][1](p)?proof[k][0]:''
  for(const privateSale of [false,true]){
    const price=9+4*a.done+Number(privateSale)*6
    add(privateSale?'monopoly':'share',(privateSale?'Sell the patent':'Publish the pattern')+' · '+price+' coin',{group:r[0],disabled,hint:'Give up the piece. +2 city works. '+(privateSale?'Three council seats for '+h.name+'.':'One council seat and one family for Stoke.')},()=>{
      release(f,p.id)
      c.give('coin',price)
      c.xp(privateSale?'guile':'heart',2)
      a.done++
      if(privateSale) a.patents++
      f.city.stock+=2
      c.log(r[4]+' '+(privateSale?'The clerk locks your drawing in an iron tube.':'A crowd of apprentices hurry away with chalk copies.'))
      if(a.done===4){
        c.give(h.prize)
        c.mark(k,'Completed the orders of '+h.name)
        if(k==='singers') f.unlocked.song=true
        c.log(h.tale)
      }
      if(progress(f)===12){
        c.mark('union','Filled the books of the three guilds')
        c.give('gem',3)
        c.log('The three masters try to speak at once. At last Pers stands up on a chair. “Every hand that works iron between here and the sea owes you a day’s labour. Call us when you open the lift.”')
      }
    })
  }
}

// Three manoeuvres chosen from five. Each changes the next comparison.
// Judges call for the tests in different orders and specialise in one.
const tests=['Cut the anchor','Catch a falling stone','Carry the note']
const moves={
  bare:['Plain trial',0,0,'Use the quality as forged.'],
  brace:['Brace the work',3,-1,'Add 3 now. Lose 1 next trial.'],
  wind:['Wind up',-2,4,'Lose 2 now. Add 4 next trial.'],
  heat:['Take a heat',2,-2,'Add 2 now. Lose 2 next trial.'],
  true:['Show the seam',1,1,'Add 1 now and next trial. Only for sound work.'],
}
function score(f,key){
  const a=f.fair,h=houses[a.judge],i=(h.subject+a.round)%3
  const p=f.rack.find(r=>r.id===a.piece)
  const rival=[9,6,6][a.round]
  const raw=p.v[i]+moves[key][1]+(a.spent.length?moves[a.spent.at(-1)][2]:0)
  return {i,rival,raw,pass:raw>=rival}
}
function fairScene(f){
  const a=f.fair
  if(!a.judge) return 'Keep the piece. Win two of three tests. A master pays one prize for your first win. A clean sweep over all three masters wins the founders’ chain.\n\n'+(selected(f)?'Selected · '+summary(selected(f))+'.':'Select a piece.')+'\n'+clans.map(k=>houses[k].lead+' · '+(['untried','one point','beaten','swept'][f.bests[k]])).join('\n')
  const p=f.rack.find(r=>r.id===a.piece)
  if(!p) return 'Your entry is gone. Return to the hall.'
  const {i,rival}=score(f,'bare')
  return summary(p)+'\n'+houses[a.judge].lead+' · '+tests[i]+' · need '+rival+' '+['bite','give','voice'][i]+'. Each technique works once.\n\n'+a.history.join('\n')
}
function fair(c,add){
  const f=c.f,a=f.fair,p=selected(f)
  if(!a.judge){
    pickPiece(c,add)
    if(p) for(const k of clans){
      const h=houses[k]
      add('versus'+k,'Challenge '+h.lead,{group:'Fair',hint:[0,1,2].map(i=>tests[(h.subject+i)%3]+' '+[9,6,6][i]).join(' → ')+'.'},()=>{
        a.judge=k
        a.piece=p.id
        c.log(h.lead+' holds out a hand. You both let go of the piece at the same time.')
      })
    }
    return
  }
  const piece=f.rack.find(r=>r.id===a.piece)
  if(!piece) return
  for(const [key,[label,,,hint]] of Object.entries(moves)){
    if(a.spent.includes(key)||(key==='true'&&piece.cracks)) continue
    const {raw,i,rival,pass}=score(f,key)
    add('trial'+key,label+' · '+raw+'/'+rival,{group:'Proving',hint,hours:a.round===2?1:0},()=>{
      a.marks+=Number(pass)
      a.spent.push(key)
      a.round++
      a.history.push(tests[i]+' · '+raw+'/'+rival)
      c.log(pass?['The chain opens like a snapped twig.','The stone sits unharmed on the block.','The far window trembles.'][i]:['The edge skids off the link.','There is a loud and costly sound.','The pig sleeps on.'][i])
      if(a.round!==3) return
      const k=a.judge,won=a.marks>=2
      c.log(a.marks+'/3. '+(won?'You have the vote of the gallery.':'A narrow bench for the next fair.'))
      if(won&&f.bests[k]<2){
        c.give('coin',12)
        c.xp('craft',2)
        f.city.stock+=3
        c.log(houses[k].lead+' pays twelve coins and lends you a crew for three works.')
      }
      f.bests[k]=Math.max(f.bests[k],a.marks)
      if(clans.every(h=>f.bests[h]===3)&&c.mark('founder','Swept the proving fair')){
        c.give('fireCollar')
        c.log('A blacksmith’s chain of office. One link for each hearth in the old city. It takes the combined strength of the three masters to lift it onto your shoulders.')
      }
      f.fair=null
    })
  }
}
