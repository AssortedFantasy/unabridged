import {lands,names,manors,ndx,people,stat,menu,official} from './estate.mjs'

// Rainfall by watch at the river gate and the sea gate. Both arrive
// BEFORE issuing orders. Free drainage is BEFORE testing the banks.
const tides=[[5,0],[3,5],[6,3],[4,6]]
const where=['the river steps','the girls’ dormitory','the low graves','the customs house']
const surge=[
  'Men are tying their boats to the upper windows. Between two sheets of spray you see the old duchess’s silver barge go over the weir.',
  'The sea comes in over the river like a second floor. A fish drops through the skylight on to the clerk’s blotter.',
  'For a moment there is a lull. In the mirror on the tower you see the whole white front of the flood racing the shadow of the rain.',
  'The sea reaches up the river and takes hold of the last bridge. All over the town people can hear the timbers crying out.'
]
const damage=[
  'The great mirror tips forward and gives the people on the bank a last, magnificent view of themselves.',
  'The wheel stops. The water drops away leaving a line of wet flour like icing all round the walls.',
  'A little fleet of pears comes floating over the wall. All over the village people hurry out to fish the name boards out of the flood.',
  'The quay gives with a sigh. The sailors come stringing home on a long rope. Each has the keepsakes of a dozen others in his pockets.'
]
const owner=(f,i)=>names[f.winners[i]]
const dry=(levels,i,n)=>{levels[i]=Math.max(0,levels[i]-n)}
const strip=a=>a.join(' / ')
export function settle(f){
  const a=f.levels.slice()
  dry(a,1,1);dry(a,3,1)
  return {a,hits:a.flatMap((n,i)=>n>f.banks[i]?[i]:[])}
}
const dangers=f=>{
  const {hits}=settle(f)
  return hits.length?'Will flood · '+hits.map(i=>lands[i]).join(', ')+'.':'All four banks hold.'
}
function newWatch(c,f){
  const [rain,tide]=tides[f.watch]
  f.levels[0]+=rain;f.levels[3]+=tide
  f.focus=-1;f.used=[]
  c.log(surge[f.watch]+'\n\nThe Beacon +'+rain+' · Salt Quay +'+tide+'. Two orders before the bell.')
}
function bell(c,f){
  const {a,hits}=settle(f)
  f.levels=a
  if(hits.length)for(const i of hits){
    if(!f.breach.includes(i)){f.breach.push(i);c.log(damage[i])}
    else c.log('Water pours through the old breach at '+where[i]+'.')
    f.levels[i]=f.banks[i]
  }
  else{f.saved++;c.log('The bell sounds once for every gate. All four answer.')}
  f.record.push(f.used.map(x=>x.label))
  f.watch++
  if(f.watch<4)return newWatch(c,f)
  f.phase=4;f.used=[];f.focus=-1
  if(!f.breach.length){
    c.give('barLamp')
    c.mark('dry','Brought four holdings dry through the flood')
  }
  c.log('The rain stops out in the bay and the clear patch comes up the river. You can see the old barge down on the mud, a little dent in its nose. The first woman in the queue of petitioners has something wet and heavy in a bucket.')
}
export function rising(c,add){
  const f=ndx(c)
  official(c,add,'flood','Call out the river guard','Emergency bench','Begin four watches. Optional first visits to the four fiefs secure extra writs. Time away never advances the water.',()=>{
    f.phase=3;newWatch(c,f)
  })
  menu(add,'forecast','Read the tide table','Emergency bench','Inspect the rules and all four watches.',()=>c.log(law+'\n\n'+forecast))
}
const law='Water arrives at the Beacon and Salt Quay. Two orders per watch. Send water through a sluice at the receiving owner’s expense, or call on the special talent of an owner. Each may serve once per watch. If they have no writ left, you can compel them and face a claim for damages. Mill and Quay each shed one foot before checking for breaches. A level exactly at the bank is safe.'
const forecast='Beacon / Quay by watch · '+tides.map(pair=>pair.join(' + ')).join(', ')+'.'
export function floodScene(c){
  const f=ndx(c)
  if(f.phase===2)return stat(f)+'\n\n'+law+'\n\n'+forecast
  return 'Watch '+(f.watch+1)+'/4 · '+(2-f.used.length)+' orders left · '+dangers(f)+'\n'+
   lands.map((s,i)=>s+' '+f.levels[i]+'/'+f.banks[i]+' ft · '+owner(f,i)+' · '+f.writs[i]+' writs'+(f.used.some(x=>x.who===i)?' · served':'')).join('\n')+
   '\n\n'+(f.focus>=0?'Move water out of '+lands[f.focus]+'. The receiver supplies the writ.':'The mill and quay each drain one before the bell. '+forecast)
}
function order(c,add,f,id,label,who,hint,apply,group){
  const a={levels:f.levels.slice(),banks:f.banks.slice()}
  apply(a)
  const forced=!f.writs[who]
  const cost=forced?'Compel '+owner(f,who)+' · creates a claim. ':owner(f,who)+' · one writ. '
  menu(add,id,label+(forced?' · compel':''),group,cost+hint+' Water '+strip(a.levels)+'. '+dangers(a),()=>{
    const b={who,label,forced,levels:f.levels,banks:f.banks}
    f.used.push(b)
    if(forced)f.compel.push(who)
    else f.writs[who]--
    f.levels=a.levels;f.banks=a.banks;f.focus=-1
    c.log(label+'. '+(forced?'A bailiff comes to '+owner(f,who)+'’s door and holds a lantern to the order.':'The clerk crosses a signature off the roll.')+' '+dangers(f))
  },f.used.some(x=>x.who===who)?owner(f,who)+' has already served this watch.':'')
}
function move(c,add,f,i,j,k,n,siphon){
  const amount=Math.min(n,f.levels[i])
  order(c,add,f,(siphon?'pipe':'spill')+j,(siphon?'Siphon ':'Sluice ')+amount+' ft to '+lands[j],k,
    siphon?'Run Will’s siphon.':'Raise a sluice.',a=>{a.levels[i]-=amount;a.levels[j]+=amount},siphon?'Will’s siphon':'Canal gates')
}
function talents(c,add,f){
  const a=f.winners.indexOf(0),j=f.winners.indexOf(2),s=f.winners.indexOf(3)
  for(let i=0;i<4;i++)order(c,add,f,'bank'+i,'Bank '+lands[i],a,'Raise the bank here by 2 ft for the rest of the flood.',x=>{x.banks[i]+=2},'Agnes’s carpenters')
  if(f.levels[j]>0)order(c,add,f,'pump','Pump '+lands[j],j,'Remove up to 3 ft.',a=>dry(a.levels,j,3),'Pump and scuppers')
  for(const i of [0,3])if(f.levels[i]>0)order(c,add,f,'drain'+i,'Drain '+lands[i],s,'Remove up to 3 ft.',a=>dry(a.levels,i,3),'Pump and scuppers')
}
export function flooding(c,add){
  const f=ndx(c)
  if(f.focus!==-1){
    const i=f.focus
    menu(add,'back','Cancel the move','Canal gates','',()=>{f.focus=-1;c.log('The winch clicks back into place.')})
    for(let j=0;j<4;j++)if(j!==i){
      if(i+j!==3)move(c,add,f,i,j,j,3,false)
      move(c,add,f,i,j,f.winners.indexOf(1),4,true)
    }
    return
  }
  official(c,add,'bell','Sound the bell','Watch',dangers(f)+' End this watch and release the water. Unused orders lapse.',()=>bell(c,f))
  if(f.used.length)menu(add,'undo','Recall the last order','Watch',f.used.at(-1).label+'. Restore the writ or cancel the claim.',()=>{
    const x=f.used.pop()
    f.levels=x.levels;f.banks=x.banks
    if(x.forced)f.compel.pop()
    else f.writs[x.who]++
    c.log('The red flag on the Beacon drops. The men step away from the gear.')
  })
  if(f.used.length<2){
    for(const [i,n] of f.levels.entries())if(n>0)menu(add,'from'+i,'Move water out of '+lands[i],'Sluices and siphon','Send up to 3 ft to a neighbouring bank or use Will’s siphon to move up to 4 ft anywhere.',()=>{
      f.focus=i;c.log('At '+where[i]+' the men put their hands on the winch.')
    })
    talents(c,add,f)
  }
  menu(add,'forecast','Review the rules','Watch','',()=>c.log(law+'\n\n'+forecast))
}
