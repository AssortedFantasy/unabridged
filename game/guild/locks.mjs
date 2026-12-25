// Puzzle pieces are local to the current expedition. Each puzzle can be
// reset for free. Opening the lock and defeating the guardian are separate.
import {list} from './common.mjs'
const row=a=>a.join(' · ')
const shoe=['Rose','Jack','Pip','Bess']
const cargo=['hunting dog','red deer','hay cart']
const heirs=['wife','child','judge','undertaker']
const hours=['Dusk','Midnight','Dawn']
const names=['Brewery','House of Bells','Old Mill','Arrow Farm','Lace Bank','Ice Town']
export const locks={
  bell:{
    name:'The Shoe School',start:()=>[0,1,2,3],
    desc:a=>'Four pairs of shoes dance for four invisible children. “We want Rose last,” says a shrill little voice. “Jack beside her. And the smallest, Pip, must go first.”\n\nFrom the front — '+row(a.map(i=>shoe[i]))+'. The bell sends the front pair to the back. The wolf turns the front two round.',
    actions(a,offer){
      offer('ring','Ring the school bell',()=>a.push(a.shift()))
      offer('wolf','Make the sign of the wolf',()=>{[a[0],a[1]]=[a[1],a[0]]})
    },
    solved:a=>a.join('')==='2310',
    hint:'Ring twice. To swap the back two, ring twice more, use the wolf and ring twice again.',
  },
  mill:{
    name:'The Two Cisterns',start:()=>[0,0],
    desc:([a,b])=>'The mill’s tide clock needs exactly four buckets in the large cistern. The small one must be empty or it’ll pull the clock out of true. The cogs have no half stops.\n\nLarge '+a+'/5. Small '+b+'/3. A pour stops when the source runs dry or the receiver fills.',
    actions(a,offer){
      for(const [i,n] of [5,3].entries()){
        const label=i?'small':'large',k=1-i
        if(a[i]<n)offer('fill'+i,'Fill the '+label+' cistern',()=>{a[i]=n})
        if(a[i])offer('dump'+i,'Empty the '+label+' cistern',()=>{a[i]=0})
        if(a[i]&&a[k]<8-n)offer('pour'+i,'Pour from the '+label+' cistern',()=>{
          const moved=Math.min(a[i],8-n-a[k]);a[k]+=moved;a[i]-=moved
        })
      }
    },
    solved:a=>a[0]===4&&!a[1],
    hint:'Fill the large cistern. Pour into the small one, empty it to sea, then pour the remaining two into it. Fill the large one again and use it to top off the small. Dump the small one.',
  },
  bow:{
    name:'The Wound in the Sky',start:()=>[0,0,0,0],
    desc:a=>'A red stream runs straight down a wall. Ferry the household over to the far bank. The dog chases the deer and the deer eats the hay, but only on a bank without a ferryman. The boat takes you and one other.\n\n'+[0,1].map(i=>(i?'Far':'Near')+' bank — '+list([...cargo,'you'].filter((_,k)=>a[k]===i))).join('\n'),
    actions(a,offer){
      for(const [i,label] of [...cargo,''].entries())if(a[i]===a[3]){
        offer('boat'+i,label?'Ferry the '+label:'Cross alone',()=>{
          if(i!==3)a[i]^=1
          a[3]^=1
          if(a[1]!==a[3]&&(a[1]===a[0]||a[1]===a[2])){
            a.fill(0);return 'A commotion behind you. The boat is back where it began.'
          }
        })
      }
    },
    solved:a=>a.every(Boolean),
    hint:'Take the deer first. Return alone and take the dog. Bring the deer back with you. Take the hay, come back alone and fetch the deer.',
  },
  lace:{
    name:'The Hundred Wills',start:()=>[1,0,3,2],
    desc:a=>'Four figures on the bank door. Follow the red threads. Each figure must pass the inheritance to one other, so that a penny will go from wife to judge to child to undertaker and back to wife. You can only exchange neighbours’ gifts.\n\n'+heirs.map((h,i)=>h+' pays '+heirs[a[i]]).join('\n'),
    actions(a,offer){
      for(let i=0;i<3;i++)offer('swap'+i,'Exchange gifts of '+heirs[i]+' and '+heirs[i+1],()=>{[a[i],a[i+1]]=[a[i+1],a[i]]})
    },
    solved:a=>a.join('')==='2310',
    hint:'Get the judge to the front of the list of recipients with three exchanges, starting at the bottom. Then bring the undertaker up into second place.',
  },
  red:{
    name:'The Last Night',start:()=>[0,2,0,2],
    desc:a=>'Four faces of an ice clock. One hour strikes at a time. Advancing a face moves the next one back, dawn follows midnight, dusk follows dawn. All must show dawn. A gold weight lies loose in the works. It can advance a single face.\n\n'+row(a.map(i=>hours[i]))+'.',
    actions(a,offer){
      for(let i=0;i<4;i++){
        offer('hand'+i,'Advance clock '+(i+1),()=>{a[i]=(a[i]+1)%3;const j=(i+1)%4;a[j]=(a[j]+2)%3})
        offer('gold'+i,'Weight clock '+(i+1),()=>{a[i]=(a[i]+1)%3})
      }
    },
    solved:a=>a.every(n=>n===2),
    hint:'From the start, advance the first clock twice, the third clock twice, then weight the second and fourth faces twice each.',
  },
  old:{
    name:'The Fire Doors',start:()=>[0,1,1,1,0,0],
    desc:a=>'Six doors round the kitchen. Each handle opens a shut door or shuts an open one. The bars run through the handles on either side, throwing both of those doors too. Open all six for the people trying to get out.\n\n'+a.map((x,i)=>names[i]+' — '+(x?'open':'shut')).join('\n'),
    actions(a,offer){
      for(let i=0;i<6;i++)offer('door'+i,'Turn the '+names[i]+' handle',()=>{for(const j of [i,(i+1)%6,(i+5)%6])a[j]^=1})
    },
    solved:a=>a.every(Boolean),
    hint:'There are heavier brass handles at the brewery, the mill and the farm.',
  },
}
