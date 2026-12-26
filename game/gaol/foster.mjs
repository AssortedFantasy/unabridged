// The optional end of the royal foster route. Only deeds and items cross the
// module boundary. Foster names are player text and never become object keys.
import {worker} from './portraits.mjs'
import {give} from './rules.mjs'
const wards=['Pip','Nim']
const route={
  paper:['Crumb’s law office','dog','At the seventh stair the dog shoves a little notebook under the door. It is addressed to the youngest clerk in Lorn.'],
  boat:['Ships’ packet boat','rope','Ships has made a new deck out of the lid of a biscuit tin. Every day they learn a new knot and forget two old ones.'],
  songs:['Mint’s nursery','wheel','They have stopped trying to teach the babies to sing. For reasons of their own the babies like a wolf howl.'],
  iron:['Stroke’s workshop','sky','In a window high above your head a little figure goes slowly round and round, waving a flag. Nobody here can tell you how it works.']
}
function apprentices(u){
  return Object.entries(route).filter(([,d])=>worker(u,d[1]))
}
export function fosterLead(c){
  const h=c.f.foster
  if(!c.done('hostages:wardsAtCups')||h?.settled)return ''
  if(!h)return 'Visit Pip and Nim at Broken Cups.'
  if(h.errand&&!h.answer)return c.done('hostages:kinMail')?'Open the birthday post at Broken Cups.':'Find Nim’s aunt on the Windward Steps.'
  return 'Settle the children’s new household at Broken Cups.'
}
export function fosterActions(c,add){
  if(!c.done('hostages:wardsAtCups'))return
  const f=c.f,u=f.cups||{decisions:{}},h=f.foster
  const group='Two children under the bridge'
  if(c.at==='high'&&h?.errand&&!h.answer&&!h.settled){
    add('aunt','Look for Nim’s aunt among the horse tents',{group},()=>{
      h.answer=true
      c.log('You find her sitting under a sleeping horse with a bucket between her knees. “Nim wants to know if he can come? Of course he can come. Bring them both. But who sent you?”\n\nYou show her Pip’s note. She folds it twice. “A clever girl. Can you tell me why he didn’t write to me himself?”')
    });return
  }
  if(c.at!=='gaolHouse')return
  if(!h){
    add('wards','Hear a complaint from Pip and Nim',{group,hours:0},()=>{
      f.foster={papers:[]}
      c.log('Nim puts his jam spoon down. “You promised us a home. How long is that for?”\n\nThe little people have agreed to take in both children. The only condition is that they must carry the house with them on their backs. The biggest house on the table fits into a snuff box. Neither child can get through the door.\n\nPip asks you to find Nim’s aunt in the horse tents at the Windward Steps. “He wants to go away. I know how you can tell.”')
    });return
  }
  if(h.settled){
    if(h.settled==='table'&&h.date!==c.day)add('morning','Join the children’s morning watch',{group,hours:2,hint:'Once a day, help the trades they chose.'},()=>{
      h.date=c.day
      for(const [i,s] of h.papers.entries()){
        if(s==='paper')give(f,'paper',2)
        if(s==='boat')give(f,'line')
        if(s==='songs')give(f,'poppy',2)
        if(s==='iron')give(f,'wire',2)
        if(s==='post')f.cash+=2
        if(s==='clay')give(f,'blank')
        const receipt={paper:'two paper',boat:'one line',songs:'two poppy',iron:'two wire',post:'two eyes',clay:'one blank'}
        c.log(wards[i]+' leaves you '+receipt[s]+' at the back of the stove.')
      }
    })
    return
  }
  if(!h.answer&&c.done('hostages:kinMail'))add('reply','Unfold the letter inside Pip’s stamp',{group,hours:0,hint:'Nim’s aunt has replied. Skip the trip to the Windward Steps.'},()=>{
    h.answer=true
    c.log('There is a whole drawing on the back of the stamp. Pip passes you a pin to unroll it. From the horse tents a fine line crosses a pass, runs down to the bridge and ends on the tip of Nim’s finger. “She says we can both come,” he says. “Look how many times she’s rubbed that line out.”')
  })
  if(!h.errand&&!h.answer)add('invite','Take Pip’s note to the Windward Steps',{group,hours:0,hint:'Meet their aunt among the horse tents.'},()=>{
    h.errand=true;c.log('Pip gives you the letter. She has drawn a horse and a door and the whole distance between them.')
  })
  if(!h.ask)add('listen','Ask Nim what he wants',{group},()=>{
    h.ask=true;c.log('“I’d like to go to my aunt’s. I don’t want to leave here. I’d like the road in between to be a road I can walk up and down on. Does that cost a lot?”')
  })
  if(h.answer){
    add('farm','Move the household to the horse farm',{group,hint:'End the leases and close the kitchen route. Nim gets his visit. Take a saddle bag of twelve eyes.'},()=>{
      h.settled='farm';f.cash+=12;c.mark('farmhouse','Found a place for a very small house')
      c.log('You wrap the snuff box in a bit of rag. Nim gets his aunt and Pip gets the biggest horse. Only after they have gone do you find a purse full of tiny bone rings where the box used to be.')
    })
    if(h.ask&&!h.road)add('kinRoad','Invite their aunt to the kitchen',{group,hours:3,hint:'Keep the children at the table and open a road to the Windward Steps. Costs one rope unless the post horn can call her.',cost:c.state.bag.hostagesPost?{}:{rope:1}},()=>{
      h.road=true;c.log('You tether the kitchen door to a tent door on the Windward Steps. Every time there is a gust a little snow gets into the soup.')
    })
  }
  if(h.papers.length<2){
    const i=h.papers.length
    const offers=[['clay','the household potter','First they must catch their clay. There is a great deal of it squirming at the bottom of a vase.'],...apprentices(u).map(([k,[name,,text]])=>[k,name,text])]
    if(c.done('hostages:post'))offers.push(['post','the flying post','They practise with the day-old bread, throwing it in through open windows.'])
    for(const [id,name,story] of offers)if(!h.papers.includes(id))add('teach'+id,'Send '+wards[i]+' to '+name,{group:'Apprenticeships',hint:'A different trade for each child. Reassign before signing.'},()=>{
      h.papers.push(id);c.log(story)
    })
    if(offers.length===1)add('waiting','Read the list of eligible teachers',{group,hours:0},()=>c.log('Give a painted prisoner a tenancy at the potters’ table or complete three calls on the flying post at the Two Pins to find the second teacher. Or visit their aunt and choose the farm.'))
  }else{
    add('family','Sign both leases and put up the house',{group,hint:'Permanent. Gain daily supplies at the kitchen.'+(h.road?' Keep the new road.':' Close the aunt’s errand. No road.')},()=>{
      h.settled='table'
      c.mark('kin','Brought up two royal children among the little hours')
      c.log('The little people carry the tiny house up the inside of the chimney and plant it in the soot above the stove. Every night before they go to bed Pip and Nim count the windows to see who is awake. There are two big bunks either side of the flue. The door to the little house is just at eye height.')
    })
  }
  if(h.papers.length)add('changeWard','Reconsider the apprenticeships',{group:'Apprenticeships',hours:0},()=>{h.papers=[];c.log('Pip tears the two indentures into a neat heap of paper hats.')})
}
export function fosterRoad(c,add){
  const h=c.f.foster
  if(!h?.road||h.settled!=='table')return
  if(c.at==='gaolHouse'||c.at==='high'){
    const high=c.at==='gaolHouse'
    add('tent',high?'Open the door onto the Windward Steps':'Duck into the kitchen at Broken Cups',{group:'The tent door'},()=>{
      c.move(high?'high':'gaolHouse');c.log(high?'Cold, bright air in the doorway. A horse is trying to get in.':'A warm kitchen full of children and steam.')
    })
  }
}

