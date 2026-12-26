import {chart,names,near,pos,beside} from './plan.mjs'

// A walking song is stored as a sequence of room identities. A shift breaks
// only its first broken link and those beyond. A short walk can be recut.
export const hallInit=()=>({hall:0,walk:'K',walks:[],finishH:'',rite:false})
export const hallItems={
  hearthSlate:{name:'Hall’s way slate',desc:'A pattern of grooves you can recognise with your thumb. Hall has cut a gap for the rivers.',slot:'offhand',traits:{sight:2,wild:1,focus:1},tags:'stone slate tool'},
  hearthCrook:{name:'Blind mason’s rule',desc:'The marks are little nicks along the edge. One for every doorway in the house.',slot:'tool',traits:{craft:2,dig:1},tags:'tool wood'}
}
const valid=s=>s.includes('W')&&/[HNTCMF]/.test(s)&&s.length>=5
const story=[
 'Hall has laid a hand on the door of your bedroom. In a moment he takes it away again.',
 '“It’s been a little while now since I could tell whose bed I was in without asking. You think it’s the hill, but last night it was my own hands. Both of them on top of the coverlet and I couldn’t have said whose they were.”\n\nHe wants to cut a walking song in the floor. Begin at the Kitchen, go through the Wash and any workshop, end at Hall’s bed. Five rooms or more. No other bedrooms, no repeats.',
 'Hall walks the length of his song seven times. On the eighth he turns back halfway. “I didn’t look once.” The ninth he does with his eyes open, for pleasure.\n\nNow he wants to be able to come back from the lane. The run of the hill has turned since he last went outside. The stone in the wall with a hole through it should still be there.',
 'At the wall a woman in a frayed blue coat has been waiting with a sack of small chisels. “Hullo, Dad.”\n\nHall knows her on the second try. She waits for him to get there. “I’m Patience,” she tells you later. “A rotten thing to call anybody, particularly the eldest. What do you think he wants from me?”',
 'Patience is making her father a new pair of boots. When she has the length she needs, she sits against him, shoulder to shoulder, while he works on a last under the window.'
]
export function hallText(c){
  const f=c.f
  return story[f.hall]+(f.hall===1?'\n\n'+chart(f.map)+'\n'+[...f.walk].map(k=>names[k]).join(' → '):f.hall===4?'\n\nThe walking song can now recall a whole floor plan. Save up to three plans or call one back. Pins stay with rooms.':'')
}
export function hallMove(c,lines){
  const f=c.f
  if(f.hall!==1)return
  const i=[...f.walk].findIndex((k,i)=>i&&!near(f.map,k,f.walk[i-1]))
  if(i>0){f.walk=f.walk.slice(0,i);lines.push('The shift breaks the walking song after '+names[f.walk.at(-1)]+'.')}
}
export function hallLane(c,add){
  const f=c.f
  if(f.hall!==2||c.at!=='fell')return
  const survey=c.done('atlas:finish')
  add('lane','Find the holed stone with Hall',{hours:survey||c.rank('wild')>=3?1:3,hint:survey?'Use your survey chain.':'Wild 3 or a finished King’s Survey shortens the walk.'},()=>{
    f.hall=3;c.xp('wild',2)
    c.log((survey?'Hall puts a finger through the last link of your survey chain and lets you draw him down the slope. ':'The road is all up on end. Hall turns his back on it and walks backwards till he knows where he is. ')+story[3]+'\n\nVisit Hall at home to talk it over.')
  })
}
export function hall(c,add){
  const f=c.f
  if(!f.hall){
    add('askH','Ask Hall about the doors',{disabled:f.trust.h<1?'Trust 1':''},()=>{
      f.hall=1;c.log('“Come and put your feet here. Both of them. Feel how the grain tells you which way to turn?”')
    })
  }else if(f.hall===1){
    const at=f.walk.at(-1)
    for(const k of beside(f.map,at,'KWHNTCMFh').filter(k=>!f.walk.includes(k))){
      const end=k==='h',s=f.walk+k
      add('walk'+k,(end?'Finish at ':'Cut a line to ')+names[k]+' · '+pos(f.map.indexOf(k)),{hours:end?2:0,disabled:end&&!valid(s)?'Visit Wash and a shop, five rooms in all':''},()=>{
        f.walk=s
        if(end){
          c.xp('craft',2);f.hall=2
          c.log('Between '+names[at]+' and his own bed Hall cuts a small semicircle the size of the heel of his boot. A place to stop. Take him to Houndfell to look for the holed stone.')
        }else c.log('A bar of the walking song · '+names[k]+'.')
      })
    }
    if(f.walk.length>1)add('erase','Rub out the last mark',{hours:0},()=>{f.walk=f.walk.slice(0,-1);c.log('Back to '+names[f.walk.at(-1)]+'.')})
    add('revise','Change the floor plan',{hours:0,hint:'Swapping rooms restarts the song at the Kitchen.'},()=>{f.page='rooms';f.pick='';c.log('You get out the jacks.')})
  }else if(f.hall===2){
    add('wall','Walk out to Houndfell with Hall',{},()=>{c.move('fell');c.log('The grass folds down under his boots. Look for the holed stone here.')})
  }else if(f.hall===3){
    const end=(id,label,hint,text,item)=>add(id,label,{hint:hint+' Both choices let you save floor plans.',disabled:f.trust.h<3?'Trust 3':''},()=>{
      f.hall=4;f.finishH=id;c.give(item);c.mark('hall','A walking song for Hall')
      c.log(text+'\n\n“Have this,” says Hall. “I can make another.” You take the '+c.item(item).name+'.')
    })
    end('boots','“Walk out with him. See where he takes you.”','Take the way slate. Calling plans takes one hour.',
      'By the end of the week the valley is full of little marks, cut at the height of a man’s hand. Patience, who thought she knew this country, has seen parts of it for the first time.','hearthSlate')
    end('learn','“Get him to teach you the trade.”','Take the mason’s rule and gain an extra pin.',
      'After he forgets a word, his hands carry on. Patience, who had thought she was coming to take care of her father, finds herself getting told off for holding a mallet the wrong way round.','hearthCrook')
  }else{
    const time=f.finishH==='boots'||c.rank('craft')>=5?1:3
    for(const [i,p] of f.walks.entries())if(p.map!==f.map)add('recall'+i,'Recall '+p.name,{hours:time,hint:chart(p.map)},()=>{
      f.map=p.map
      c.log('Patience sings, you heave on the levers. The house falls back into '+p.name+'.')
    })
    for(let i=0;i<Math.min(f.walks.length+1,3);i++){
      const prev=f.walks[i]
      add('plan'+i,prev?'Replace '+prev.name:'Remember this plan',{input:{label:'Name a floor plan',initial:prev?.name||'Song '+(i+1),limit:24},hours:0,hint:chart(f.map)},s=>{
        f.walks[i]={name:s||'Song '+(i+1),map:f.map};c.log('The first few bars of '+f.walks[i].name+' come very easily.')
      })
    }
  }
}
