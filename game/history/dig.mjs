import { banks, layers, cut, town, bit, complete, room } from './layers.mjs'

const soilGoods=['iron','salt','ore','ink','gem']
const count=n=>n.toString(2).split('1').length-1
const outline=(l,s)=>[...s].map(i=>l.choices[i]).join(' → ')
const held=(f,d,q)=>!!(f.samples[d]&bit(q))
const page=(f,d)=>layers[d].soil+' · '+count(f.samples[d])+'/4'+(f.open>d?' · dated':'')
export const surface={
  name:'The Cutting', links:['clock'],
  desc:'A hillside has been sliced open to make way for the trains. Half a stair hangs out of the cut, a little white paint still wet along its edge. In the sky beyond it a town keeps trying to stand up.'
}

export function digScene(c) {
  const f=c.f, d=f.index,l=layers[d]
  if(!f.hired)return 'Tan is pegging out four trenches. He has a wooden right hand and an ivory pencil over his ear. “I want to find a minute I lost when I was twelve.”'
  const lines=['Field book '+(d+1)+' · '+l.name+' · '+l.age+'. '+page(f,d)+'.']
  if(f.open<=d)lines.push(l.ask+' Record at least three sections to date this layer.')
  for(let q=0;q<4;q++) {
    if(held(f,d,q)) lines.push(banks[q]+' · '+l.notes[q])
    else if(f.depth[q]>d) lines.push(banks[q]+' · In the spoil bags. Recover with a sieve.')
    else if(f.depth[q]<d) lines.push(banks[q]+' · Still in '+layers[f.depth[q]].soil.toLowerCase()+'.')
  }
  if(f.open>d) lines.push(l.key+' '+(complete(f,d)?l.secret:'All four records reveal a secret in the living city.'))
  else if(f.order)lines.push('Proposed · '+outline(l,f.order))
  if(f.tool==='spade')lines.push('Spade · quick salvage, no record. Sieve the spoil later to recover evidence.')
  return lines.join('\n')
}

function record(c,d,q) {
  const f=c.f,l=layers[d]
  f.samples[d]|=bit(q)
  c.log(banks[q]+' · '+l.soil+'. '+l.notes[q])
  if(complete(f,d)) {
    c.xp('lore',2)
    c.log('All four drawings make a fifth. '+l.secret)
    if(f.samples.every(n=>n===15)){
      c.give('hsBook')
      c.mark('book','Recorded every section at the Cutting')
      c.log('A weight of paper as heavy as a child. Tan inks the title on calfskin. Twenty Windows. Below it he adds, in very small letters, “from our own observation”. Take it to the Lettered Coast.')
    }
  }
}

export function dig(c,add) {
  const f=c.f,d=f.index,l=layers[d], solved=f.open>d
  const act=(id,label,hint,run,hours=0,group='Field book',disabled='',cost={})=>add(id,label,{hint,hours,group,disabled,cost},run)
  if(!f.hired) {
    act('hire','Join Tan’s excavation','Work back from the night of the Reversal. No tools required.',()=>{
      f.hired=true
      c.log('“Six minutes past four. We were waiting for the last coach west. My hand was holding a bucket. At seven past I was on a cliff very far from home and I had no hand.”\n\nTan gives you a sharp little trowel. “Brush out three sections, put the events in order and we can step in. Everything we change grows up here, on the unbuilt side of town. The ground on this side keeps what really happened.”')
    })
    return
  }
  if(solved) {
    act('enter','Enter '+l.name,'Visit the living layer. Return from any district, keeping your work.',()=>{
      f.visited|=bit(d)
      c.move(room(d,0))
      c.log(l.reveal)
    },1)
  }
  if(f.works.some(Boolean))act('town','Climb the unbuilt stair','Raise a present-day town on foundations saved below.',()=>{
    c.move(town)
    c.log('At the top of the stair there is another step. Put down your weight on it and it becomes a street.')
  })
  for(let i=0;i<=Math.min(f.open,4);i++)if(i!==d)act('page'+i,'Read '+page(f,i),layers[i].name+' · '+layers[i].age+'. Clears an unfinished proposal.',()=>{
    f.index=i; f.order=''
    c.log('Tan turns the map over. '+layers[i].name+'.')
  },0,'Other layers')

  const quick=f.tool==='spade'
  const anyExposed=f.depth.some(n=>n<=d)
  if(anyExposed)act('tool',quick?'Use the trowel':'Use the spade',quick?'Draw the evidence as you go.':'Salvage materials quickly. Leaves the evidence in bags for later.',()=>{
    f.tool=quick?'trowel':'spade'
    c.log(quick?'The little blade balances nicely on your thumb.':'Tan lends you a steel spade and four stout bags.')
  },0,'Excavation')
  for(let q=0;q<4;q++) {
    if(held(f,d,q)) continue
    const h=f.depth[q], bank=banks[q]
    if(h>d) {
      act('sieve'+q,'Sieve '+bank+' spoil','Recover the section drawing from the spoil bags.',()=>record(c,d,q),c.rank('wild')>=3?1:3,'Excavation')
      continue
    }
    const neighbours=[(q+3)%4,(q+1)%4]
    const shored=f.shore&bit(q)
    const risk=!shored&&neighbours.some(i=>f.depth[i]<h)
    const support=c.trait('dig')>=2||c.state.bag.trQueen
    const extra=risk&&!support?3:0
    const hint=(extra?'Brace by hand (+3h), shore permanently or deepen adjacent trenches first. ':'')+
      (quick?'Collect '+c.item(soilGoods[h]).name.toLowerCase()+'. Record later.':'Record the evidence.')+(h<d?' Clears an earlier layer.':'')
    act('dig'+q,(quick?'Spade ':'Brush ')+bank+' · '+layers[h].soil,hint,()=>{
      f.depth[q]++
      if(quick) {
        c.give(soilGoods[h])
        c.log('At the lip of the cut Tan stacks a bag of '+layers[h].soil.toLowerCase()+'. You take your pick of the salvage.')
      } else record(c,h,q)
    },extra+(quick||c.rank('lore')>=4?1:2),'Excavation')
    if(extra)act('shore'+q,'Shore '+bank,'Ignore the depth of both neighbours for the rest of the dig.',()=>{
      f.shore|=bit(q); c.xp('craft')
      c.log('You tap the uprights home. A little shower of white dust and the walls are steady.')
    },1,'Timbering','',{wood:1})
  }
  if(!solved&&count(f.samples[d])===2&&c.done('treasure:first')&&(c.rank('lore')>=3||c.rank('heart')>=3)){
    const q=banks.findIndex((_,i)=>!held(f,d,i)&&f.depth[i]===d)
    if(q!==-1)act('share','Ask the museum for a section','The House of Small Things has notes for '+banks[q]+'. Survey and record the third trench at once.',()=>{
      f.depth[q]++
      c.log(c.rank('heart')>=3?'Three visitors volunteer. The oldest has trouble with her knees and sits up on the lip to shout directions. She knows the hillside down to the last stone.':'The case books cover most of this ground. You find a sketch on the back of an old price ticket. The trench follows the exact line of a crease.')
      record(c,d,q)
    },0,'Excavation')
  }
  if(!solved&&count(f.samples[d])>=3) {
    for(let i=0;i<l.choices.length;i++)if(!f.order.includes(String(i))) {
      act('put'+i,(f.order.length+1)+'. '+l.choices[i],l.ask,()=>{
        f.order+=i
        if(f.order.length<l.answer.length)c.log(outline(l,f.order))
        else if(f.order===l.answer) {
          f.open++; f.order=''; c.xp('lore',2)
          c.log(l.key+' A stair imprints itself in the dust. You can enter this day or dig beneath it.')
          if(f.open===5)c.mark('dated','Dated the first road')
        } else {
          let n=0
          while(l.answer[n]===f.order[n])n++
          c.log('At “'+l.choices[f.order[n]]+'” the line breaks. Tan wipes away the chalk from that point. '+[
            'Find the white layer nothing lies under. Then follow the heat.',
            'The tops of the lids tip back towards the breach.',
            'Look for a broken word and matching halves of a running animal.',
            'MO occurs on both objects made of reeds.',
            'Begin where she slept. Look for the grass carried away on her feet.'
          ][d])
          f.order=f.order.slice(0,n)
        }
      },0,'Interpretation')
    }
    if(f.order)act('undo','Erase last entry','Keep earlier entries.',()=>{
      f.order=f.order.slice(0,-1); c.log('A little chalk dust gathers under your nail.')
    },0,'Interpretation')
  }
  if(f.visited&1&&!f.tan)act('tan','Compare Tan’s memories','Ask why he will not come down with you.',()=>{
    f.tan=true
    c.log('“We used to put the names of our dead on parcels and pay the postage, and the porters would bury them at the end of the line. I thought the roads led to the dead.” He draws a thumb across the seam of his wrist. “It was Vea who first said, what if the dead have been trying to send things back?”')
  })
  if(f.finished===31&&!f.report)act('report','Publish the account of the Reversal','Compare the five accounts and settle Tan’s question.',()=>{
    f.report=true;c.mark('report','The lost minute')
    f.postDue=(Math.floor(c.hour/24)+1)*24+8
    c.log('Tan asks you to check the morning post at the Meridian tomorrow at eight.')
    c.log('Tan lays a paw print on a footprint on a pot lid on the palm of his hand. “Look how often it happened right here. The animals took the road out to summer. The two banks learned to call them back. Gann wrote that invitation into law. The potters even made the water go home.”\n\nHe brings out a scrap torn from the dispatch ledger. A change of policy, seven years ago. ALL UNDELIVERED PARCELS TO BE RETURNED AT ONCE.\n\n“Think of all the lost places with just one thing waiting for them. One little thing. Think how many roads would need to be laid in one minute.”')
    c.log(f.boy?'He stares at the boy playing with a bucket across the cut. The boy waves with both hands. Tan waves back with one.':'Tan puts the paper in an envelope and writes the address very carefully. To the smallest bone of my right hand, wherever it lies.')
  })
}

export function external(c,add) {
  const f=c.f
  if(c.at==='clock'&&f.returnTrain)add('hospital','Take the hospital train to the broken platform',{group:'The Cutting',hint:'Enter the parcel office layer seven years ago.'},()=>{
    f.index=0;f.order='';c.move(room(0,2));c.log('The train runs backwards into an earlier winter. Beyond the platform the windows of the infirmary are bright.')
  })
  if(c.at==='ink'&&c.has('hsBook')&&!f.print) add('print','Print Twenty Windows',{group:'The Cutting',cost:{ink:1}},()=>{
    f.print=true; c.give('coin',20);c.xp('lore',3)
    c.log('The printer’s apprentice jumps up and down on the press. A forest of little hills appears all over the shop. She can already tell which of the footprints belongs to you.')
  })
  if(c.at==='clock'&&f.report&&!f.letter&&c.hour<f.postDue)add('waitPost','Wait for Tan’s morning post',{group:'The Cutting',scheduled:true,hours:f.postDue-c.hour,hint:'Due on day '+(1+Math.floor(f.postDue/24))+' at 08:00. Other business continues.'},()=>{
    c.log('The mail clerk lends you the chair by the stove. At eight the first bag comes down the chute.')
  })
  if(c.at==='clock'&&f.report&&!f.letter&&c.hour>=f.postDue)add('post','Read the next day’s post',{group:'The Cutting'},()=>{
    f.letter=true;c.give('hsStamp')
    c.log('A round bone like a button rolls out across the counter. With it a little square of gummed paper, good for journeys from the ten survey stations back to the Cutting. In the envelope you find a line of writing.\n\nI have found good work holding up a star. I can spare this much.')
  })
  if(c.has('hsStamp')&&['free','vine','high','sun','fell','under','court','sky','still','clock'].includes(c.at))add('return','Post yourself to the Cutting',{hours:0,group:'The Cutting',hint:'The stamp stays on your collar.'},()=>{
    c.move(cut); c.log('Fold twice along the dotted lines. The way back is a dark little interval between two palms.')
  })
}
