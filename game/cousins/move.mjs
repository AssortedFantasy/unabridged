const cargo=['Mourner','Piper','Goose','Sausage','Widow','Widower']
const clashes=[
  [0,1,'The mourner wants a dirge and the piper only knows reels.'],
  [1,2,'The goose plucks the hairs out of the pipes.'],
  [2,3,'The goose eats the sausage.'],
  [4,5,'The widow and the widower are supposed to be mourning the same man. Neither knows about the other.']
]
const list=ids=>ids.map(i=>cargo[i]).join(', ')||'empty'
const all=[0,1,2,3,4,5]
const island=w=>all.filter(i=>!w.there.includes(i))
const unsafe=(free,quiet)=>clashes.filter(([i,j],k)=>k!==quiet&&free.includes(i)&&free.includes(j))
const dock=(n)=>n?'Graveyard':'Inn'
const init=(c,p)=>({there:[],boat:[],side:0,trips:0,quiet:-1,aids:1+Number(p.captain)+Number(p.hands)+Number(p.nerve)+p.devotion,alone:false})
const ready=w=>w.there.length===6
function scene(c){
  const w=c.f.work
  if(ready(w))return 'All six ashore in '+w.trips+' trips. The widow and the widower arrive at the grave simultaneously. At the bottom of it a fellow in a good black suit is sitting up eating a meat pie. He beckons you down.\n\n“I’m the deceased. Look, these people are going to inherit a little money. I can’t do a damned thing for either of them alive. Do we have to make trouble?”'
  return 'Inn · '+list(island(w))+'\nGraveyard · '+list(w.there)+'\nFerry at '+dock(w.side)+' · '+list(w.boat)+' aboard · '+w.trips+' trips · '+w.aids+' favours.\n\nBoth relatives row each trip. Load up to two. Keep the following apart on the bank you leave. You can take them together in the boat. A favour seats a third passenger or calms one pair for that departure. Empty trips allowed.\n\n'+clashes.map(([a,b,text],j)=>(j===w.quiet?'Settled this trip · ':'')+text).join('\n')
}
function actions(c,add,p,finish){
  const w=c.f.work
  if(ready(w)){
    add('bury','Conduct the sham funeral',{hint:'Permanent · 17 coin. The spouses share the money.'},()=>finish('quiet'))
    add('climb','Offer the dead man your hand',{hint:'Permanent · 10 coin. Invite his spouses down.'},()=>finish('open'))
    return
  }
  const bank=w.side?w.there:island(w),aboard=w.boat
  const left=bank.filter(i=>!aboard.includes(i))
  const conflict=unsafe(left,w.quiet),cost=Number(aboard.length>2)+Number(w.quiet!==-1)
  add('cross','Row to the '+dock(1-w.side).toLowerCase(),{hours:1,hint:'Leave '+list(left)+'. Spend '+cost+' favours.',disabled:conflict[0]?.[2]||(cost>w.aids?'Short of favours':'')},()=>{
    w.there=w.side?left:[...w.there,...aboard];w.side=1-w.side;w.trips++;w.aids-=cost
    c.log((aboard.length?list(aboard):'An empty boat')+' reaches the '+dock(w.side).toLowerCase()+'. '+(aboard.includes(4)&&aboard.includes(5)?'Both are looking down into identical little handkerchiefs.':aboard.includes(2)?'The goose has been sick over the side.':'The bell tolls again.'))
    w.boat=[];w.quiet=-1
  })
  for(const i of bank){
    const on=aboard.includes(i)
    add('load'+i,(on?'Put ashore · ':'Take · ')+cargo[i],{hours:0,group:'Boat',disabled:!on&&aboard.length>=(2+Number(w.aids>0))?'Full':''},()=>{
      w.boat=on?aboard.filter(j=>j!==i):[...aboard,i]
    })
  }
  if(w.aids)for(const [j,[a,b]] of clashes.entries())if(bank.includes(a)&&bank.includes(b)){
    const off=w.quiet===j
    add('calm'+j,(off?'Release ':'Settle ')+cargo[a]+' & '+cargo[b],{hours:0,group:'Favours',hint:'One pair this departure. Costs one favour when you row.'},()=>{w.quiet=off?-1:j})
  }
  if(w.aids===0)add('sing','Sing another verse to the mourners',{hours:p.voice?1:2,hint:'Earn one favour to keep going.'},()=>{
    w.aids++;c.log('By the seventh verse half the party is happy to sit anywhere if only you will stop singing.')
  })
  if(w.trips)add('startover','Return everyone to the inn',{hint:'Start the crossing again. Restore all favours.'},()=>{c.f.work=init(c,p);c.log('The tide turns and with it the procession.')})
}
export const move={
  name:'Six at a funeral',sender:'The black envelope',
  letter:'“My late brother’s funeral. Two relations required. Must be able to row and to refrain from asking why there are two chief mourners. As to the bird, I accept full responsibility.”',
  tip:'Nerve, hands, trust and experience at sea help you on the ferry. Voice helps with the hymns.',
  forecast(c,p){return init(c,p).aids+' starting favours. Earn more when you run out.'},
  init,scene,actions,
  start:'The undertaker, who has read the terms of his engagement very carefully, has left you a boat with two dry seats.',
  outcomes:{
    quiet:{skill:'guile',pay:17,mark:'Buried an empty suit',
      text:'Two people in black each throw in a flower. The deceased scoots away under the boards on his elbows. A length of good black wool stays behind.',
      letter:'“To our cousins. We have compared our flowers, rings, insurance and stories. We agree to divide everything equally. Please find us the address of a cheap lawyer.”',
      reply:'Send the bailiff’s card',effect:'The two send four cloth.',
      give(c){c.give('cloth',4);c.log('The black cloth comes back to you. Both spouses have gone into colours.')}},
    open:{skill:'heart',pay:10,mark:'Brought the deceased up for air',
      text:'They go down the ladder one by one. The deceased stands and doffs his hat. For a while they talk in low voices. At last the widow looks up and asks you to send the sausage down.',
      letter:'“We have a house with two doors and three adults who must never meet again except by appointment. How much will it cost us to put in another door?”',
      reply:'Hang a third door',effect:'Return with a good hat and a little Craft.',
      give(c){c.xp('craft',2);c.give('cousinsHat');c.log('There are now three pairs of keys. The man has given up dying. You have the use of his hat.')}}
  }
}
