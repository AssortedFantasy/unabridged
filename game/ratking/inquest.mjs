// Ordered pairs 10 * sender + receiver. A statement is bound to the seating
// when it was made, regardless of later changes to the braid. No views or
// hints inspect the hidden pair. Docket is bounded at ten replies per case.
import {names} from './gauntlet.mjs'
import {solved,doneMeals} from './court.mjs'
const rows=[0,1,2,3,4,5]
const pairs=rows.flatMap(a=>rows.filter(b=>b!==a).map(b=>10*a+b))
const first=k=>Math.floor(k/10)
const last=k=>k%10
export const docket=[
  {
    title:'An egg of lead',rule:'Both partners lie. The other four tell the truth.',
    roles:['thief','buyer'],
    story:'Chop cuts through the breakfast egg and breaks a perfectly good knife. Inside the shell is solid lead. Someone stole the royal egg in the night and sold it to another member of the King.\n\nIt is going to hatch on Thursday. Nobody is clear on the order of succession.',
    finding:'They take you to the boiler. Six feet of little red crown have already issued from a crack in the egg. “We were just going to have a look,” says the buyer. You would take this more seriously if they had not provided a cradle.',
    choices:[
      ['Let the creature live','The baby taps once on the table. At this signal the whole kitchen turns out to feed her. She grows by the day, an inch for every new arrival.','Each brawl pays one extra silver per survivor.'],
      ['Give the lead egg to the heralds','For the next few days they peer through windows at families having breakfast. Eventually you receive the shell, the egg and a bill for the investigation.','Wear the egg for protection and strength.','ratkingLead'],
    ],
  },
  {
    title:'The condemned man',rule:'Only the writer lies. Even the rescuer tells the truth.',
    roles:['writer','rescuer'],
    story:'The man in the condemned cell has been hanged, if the official account can be believed. Unfortunately several people have seen him drinking in a public house. One rat wrote the account. A second smuggled him out under a coat.',
    finding:'The condemned man stands up, raps his head against a beam and shrinks several inches. “Sorry, I forgot where I was.” One has the impression that he has forgotten a good many things in his time.\n\nHe was condemned for climbing the outside of the jaw and seeing where the wishes go. He draws you a picture of a small country entirely filled with other people’s husbands.',
    choices:[
      ['Leave him in the public house','The beer is good. Within a week he has established a school of geography in an upstairs room, open on Tuesdays, when his wife is at cards.','The white cell will always avoid boats waiting at the Heart.'],
      ['Smuggle him out yourself','Twice he begins to grow. By the time you reach the Rib Roads you are carrying him in both hands, like a man taking a swan to market.','Once per audience with two or more in line, remove the last visitor without collecting silver or triggering flight effects.'],
    ],
  },
  {
    title:'The secret ballot',rule:'Only the two partners tell the truth. The other four lie.',
    roles:['nominee','sponsor'],
    story:'For the first time in living memory an election has been called. Somebody has put their own name forward for the office of sole monarch. A sponsor has put up the deposit. Four others have taken a solemn oath to frustrate the election by every means available.',
    finding:'There is a loophole. The nomination is only for one night in the year, from the moment the moon rises over the ridge of the teeth until it sets in the hollow of the cheek. The rest of them would be free to go home.',
    choices:[
      ['Grant the King a holiday','That night a little rat sits up all alone in the high chair. You put two candles on the table and for a long time the two of you talk about absolutely nothing.','Once per audience, recall the rat who acted in the previous room instead of the current one.'],
      ['Stand for the night shift yourself','You buy a second kettle, for the use of the opposition. There is a narrow bed behind the seat that the high crown fits into precisely.','Take the night crown. Cast the deciding vote when laws tie.','ratkingNight'],
    ],
  },
]
const questions=[
  ['Is the first partner in seats 1–3?',(a,b,w)=>a<3],
  ['Is the second in seats 1–3?',(a,b,w)=>b<3],
  ['Does the first sit before the second?',(a,b,w)=>a<b],
  ['Does the first occupy an odd seat?',(a,b,w)=>a%2===0],
  ['Does the second occupy an odd seat?',(a,b,w)=>b%2===0],
  ['Is a partner beside the witness?',(a,b,w)=>Math.abs(a-w)===1||Math.abs(b-w)===1],
  ['Do the partners sit together?',(a,b,w)=>Math.abs(a-b)===1],
  ['Is either partner in the chair?',(a,b,w)=>a===0||b===0],
  ['Is the first at either end?',(a,b,w)=>a===0||a===5],
  ['Is the second at either end?',(a,b,w)=>b===0||b===5],
]
const lies=(chapter,a,b,w)=>chapter===0?w===a||w===b:chapter===1?w===a:w!==a&&w!==b
function answer(k,chapter,w,q,order){
  const a=first(k),b=last(k)
  return questions[q][1](order.indexOf(a),order.indexOf(b),order.indexOf(w))!==lies(chapter,a,b,w)
}
export const possible=h=>pairs.filter(k=>h.log.every(row=>answer(k,h.id,row.w,row.q,row.order)===row.yes))
export function split(h,w,q,pool){
  return pool.filter(k=>answer(k,h.id,w,q,h.order)).length
}
const orderText=order=>order.map((n,i)=>(i+1)+' '+names[n]).join(' · ')
const pairText=k=>names[first(k)]+' → '+names[last(k)]
const record=row=>orderText(row.order)+'\n'+names[row.w]+' · '+questions[row.q][0]+' '+(row.yes?'Yes.':'No.')
const next=f=>f.decisions.length
export const verdicts=f=>f.decisions.map((decision,i)=>{
  const p=docket[i],[label,,hint]=p.choices[decision-1]
  return p.title+' · '+pairText(f.partners[i])+'\n'+label+'. '+hint
}).join('\n\n')
export const trialAvailable=f=>next(f)<3&&doneMeals(f)>=1&&solved(f)>=2
export function trialScene(f){
  const h=f.hearing
  if(f.page!=='trial')return
  if(!h)return docket[next(f)].story+'\n\n'+docket[next(f)].rule+' You may leave and come back. The seating in the hearing room is separate from the dungeon.'
  const p=docket[h.id]
  if(h.win)return 'First · '+names[first(h.secret)]+', '+p.roles[0]+'. Second · '+names[last(h.secret)]+', '+p.roles[1]+'.\n\n'+p.finding
  if(h.notes)return h.log.map(record).join('\n\n')
  const pool=possible(h)
  return [
    p.title+' · First the '+p.roles[0]+', then the '+p.roles[1]+'. '+p.rule,
    orderText(h.order),
    'Only immediate neighbours count. Seat six is not beside seat one. You can swap any two seats between questions. Earlier answers still use the old seating.',
    h.log.length?'Last testimony · '+record(h.log.at(-1)):'Call each witness once for free. Recalls cost two silver. Ask a question that divides the remaining pairs evenly.',
    'Questions left · '+(10-h.log.length)+'. '+pool.length+' possible ordered pairs.'+(pool.length<=8?' '+pool.map(pairText).join(' / '):''),
    h.w>=0?'Question '+names[h.w]+'. The hint counts pairs that would answer each way.':h.charge===-2?'Name the '+p.roles[0]+'. A wrong charge starts a new investigation with different suspects.':h.charge>=0?names[h.charge]+' first. Name the '+p.roles[1]+'.':'',
  ].filter(Boolean).join('\n\n')
}
export function trial(c,add){
  const f=c.f,h=f.hearing,zero={hours:0}
  if(f.page!=='trial')return
  if(!h){
    add('convene','Convene the inquest',{},()=>{
      f.hearing={id:next(f),secret:c.pick(pairs),order:f.seat.slice(),w:-1,swap:-2,charge:-1,log:[],notes:false,win:false}
      c.log('The usher sets down six thimbles in a row and goes to fetch his witnesses.')
    })
    return
  }
  const p=docket[h.id]
  if(h.win){
    p.choices.forEach(([label,end,hint,item],i)=>add('finding'+i,label,{hint:hint+' Permanent.'},()=>{
      f.decisions.push(i+1);f.partners.push(h.secret);f.hearing=null;f.page=''
      if(item)c.give(item)
      c.mark('inquest'+h.id,p.title+' · '+label);c.xp('guile',3)
      c.log(end+'\n\n'+hint)
    }))
    return
  }
  const cancel=()=>add('withdraw','Back to the hearing',zero,()=>{
    h.w=-1;h.swap=-2;h.charge=-1;h.notes=false;c.log('The clerk blots a page.')
  })
  if(h.notes){cancel();return}
  if(h.swap!==-2){
    h.order.forEach((id,i)=>{
      if(h.swap===i)return
      add('stool'+i,(h.swap<0?'Move ':'Swap with ')+names[id],zero,()=>{
        if(h.swap<0)h.swap=i
        else {
          const j=h.swap
          ;[h.order[i],h.order[j]]=[h.order[j],h.order[i]]
          h.swap=-2
        }
        c.log(orderText(h.order))
      })
    })
    cancel();return
  }
  const pool=possible(h)
  if(h.charge!==-1){
    for(const id of rows)if(h.charge!==id){
      add('point'+id,'Name '+names[id],zero,()=>{
        if(h.charge===-2){h.charge=id;c.log('The clerk writes '+names[id]+' in the first space.')}
        else if(h.secret===h.charge*10+id){h.win=true;c.log('The two accused put up their hands. '+p.finding)}
        else{
          f.hearing=null
          c.log('The clerk opens the envelope. '+pairText(h.secret)+'. The witnesses scatter. Next time the names will be different.')
        }
      })
    }
    cancel();return
  }
  if(h.w>=0){
    const recall=h.log.some(row=>row.w===h.w)
    questions.forEach(([label],q)=>{
      const yes=split(h,h.w,q,pool)
      add('question'+q,label,{group:q<8?'Questions':'End seats',hint:yes+' yes / '+(pool.length-yes)+' no.',disabled:recall&&f.cash<2?'Need two silver.':!yes||yes===pool.length?'Cannot narrow the field.':''},()=>{
        if(recall)f.cash-=2
        const row={w:h.w,q,order:h.order.slice(),yes:answer(h.secret,h.id,h.w,q,h.order)}
        h.log.push(row);h.w=-1;c.log(record(row))
      })
    })
    cancel();return
  }
  if(pool.length>1&&h.log.length<10){
    h.order.forEach(w=>{
      const recall=h.log.some(row=>row.w===w)
      add('call'+w,(recall?'Recall ':'Call ')+names[w]+(recall?' · 2 silver':''),{...zero,group:'Witnesses',disabled:recall&&f.cash<2?'Two silver.':''},()=>{
        h.w=w;c.log(names[w]+' takes the stand.')
      })
    })
    add('stools','Exchange two seats',zero,()=>{h.swap=-1;c.log('Choose two seats to exchange.')})
  }
  if(h.log.length)add('notes','Read all the testimony',zero,()=>{h.notes=true;c.log('The pages are still damp.')})
  add('charge','Name both partners…',zero,()=>{h.charge=-2;c.log('Enter the names in order.')})
}


