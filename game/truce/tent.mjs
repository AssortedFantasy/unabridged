import {seats,flag,ring,claim,town,home,choose,aims,envoy,first,detail,scores,supports,phrase,writ,paragraphs,list} from './dominions.mjs'
import {supperActions,tableText} from './supper.mjs'
import {forceReview} from './ride.mjs'

export function briefing(f){
  const p=f.page
  if(p==='supper')return tableText(f)
  const page=[
    'Each realm signs at 7. Two can impose a partition. All three will fight together only if all sign. Edit freely until you seal.',
    'Assign towns clockwise around the mare. Two points per town plus each realm’s geography bonus. Read the delegations for the full reckoning.',
    'The owner keeps sovereignty. A foreign passage gives the claimant 2 and costs the owner 1. Free towns pay no penalty. A claim held outright is already worth the 2.',
    'The marshal earns 2 and an extra soldier when rallying. One personal guarantee can add 1. A guarantee binds your reputation until the ink is dry.',
    'Each free town returns 1 to its founding realm. Four or more form a federation worth 1 to each realm. Secure charters in the towns themselves.',
    'Two signatures will bind the third realm by force. Its soldiers will stay home. You cannot redraw the border after a victory.'
  ]
  return paragraphs([phrase(f),writ(f.d),scores(f),p==='envoys'?detail(f,f.who):page[Number(p)]||page[1],
    p===5?forceReview(f,supports(f)):''])
}
const describe = (f,d)=>scores(f,d)
function edit(c,add){
  const f=c.f,d=f.d
  const menu=choose(add,'Draft')
  const set=(id,label,p,hint)=>menu(id,label,hint,()=>{f.page=p;c.log(label+'.')})
  const back=()=>set('table','Return to the draft',0,'Keep your changes.')
  if(!f.page){
    set('land','Redraw borders',1,'Choose the flag over each town.')
    set('rights','Negotiate passage',2,'A right of use can satisfy a claim across a border.')
    set('staff','Appoint a marshal or guarantor',3,'Marshal +2. A qualified guarantor can add 1.')
    set('commons','Read the towns’ petitions',4,'Find charters and the terms of federation.')
    set('supper',f.dined?'Listen at the supper table':'Arrange the printer’s supper','supper','Seat the three powers and their householders for charter rights, votes and military cooperation.')
    set('vote','Call a vote',5,'Review the proposed settlement before sealing.')
    const open=choose(add,'Delegations')
    for(const k of seats)open('hear'+k,'Hear '+envoy[k],flag[k]+' · '+aims[k]+' Wants '+town[claim[k]]+'.',()=>{
      f.page='envoys';f.who=k;c.log(detail(f,k))
    })
    if(f.pin)menu('recall','Restore saved draft',scores({...f,surety:f.pinnedSurety??-1},f.pin),()=>{
      f.d=f.pin;f.surety=f.pinnedSurety??-1;f.pin=null;c.log('You exchange the clean copy for the fair one.')
    })
    menu('pin',f.pin?'Replace saved draft':'Save this draft','Keep one copy aside while you try other terms.',()=>{
      f.pin={...d,map:d.map.slice(),pass:d.pass.slice()};f.pinnedSurety=f.surety;c.log('Your copyist hangs a parchment up to dry.')
    })
    return
  }
  back()
  if(f.page==='supper')return supperActions(c,add,scores)
  if(f.page==='envoys'){
    const k=f.who
    for(const j of seats)if(k!==j)menu('hear'+j,'Turn to '+envoy[j],aims[j],()=>{f.who=j;c.log(detail(f,j))})
    return
  }
  if(f.page===1){
    for(const i of ring)menu('town'+i,town[i]+' · '+flag[d.map[i]],'Founded by '+flag[home[i]]+'. '+(f.charter[i]?'Holds a charter.':'Visit to obtain a charter.'),()=>{
      f.page='grant';f.where=i;c.log('The clerk runs his thumbnail under '+town[i]+'.')
    })
    return
  }
  if(f.page==='grant'){
    const i=f.where
    set('land','Back to the borders',1,'Leave this town alone.')
    for(const k of [...seats,3])if(d.map[i]!==k){
      const next=d.map.slice();next[i]=k
      menu('give'+k,k===3?'Free '+town[i]:'Give '+town[i]+' to '+flag[k],describe(f,{...d,map:next}),()=>{
        d.map=next;f.page=1;c.log(town[i]+' · '+flag[k]+'. '+scores(f))
      },k===3&&!f.charter[i]?'Secure a charter at '+town[i]+'.':'')
    }
    return
  }
  if(f.page===2){
    for(const k of seats){
      const next=d.pass.slice();next[k]=!next[k]
      menu('pass'+k,(next[k]?'Give ':'Withdraw ')+flag[k]+' passage at '+town[claim[k]],describe(f,{...d,pass:next}),()=>{
        d.pass=next;c.log('The toll columns are added up again. '+scores(f))
      },d.map[claim[k]]===k&&!d.pass[k]?'Already holds the town.':'')
    }
  }
  if(f.page===3){
    const sure=choose(add,'Your guarantee')
    for(const k of [...seats,-1]){
      if(d.marshal!==k)menu('marshal'+k,k===-1?'Leave the staff vacant':'Name '+flag[k]+' marshal',describe(f,{...d,marshal:k}),()=>{
        d.marshal=k;c.log('A length of white ash changes hands. '+scores(f))
      })
      if(f.surety!==k)sure('pledge'+k,k===-1?'Withdraw your word':'Guarantee '+flag[k],scores({...f,surety:k}),()=>{
        f.surety=k;c.log('You write your name on the margin. '+scores(f))
      },k!==-1&&!c.done('study:law')&&!c.done('host:peace')&&c.trait('speech')<2&&c.rank('guile')<4?'Diplomatic licence, peace with the unpaid dead, speech 2 or guile 4.':'')
    }
  }
  if(f.page===4)for(const i of ring)menu('petition'+i,town[i]+(f.charter[i]?' · secured':' · pending'),'Home of '+flag[home[i]]+'.',()=>{
    c.log(f.charter[i]?town[i]+' has the right to join the federation. Give it a free flag under Redraw borders.':'Go to '+town[i]+' of the Mare. Ask the people there about their petition.')
  })
  if(f.page===5){
    const yes=supports(f),no=seats.filter(k=>!yes.includes(k))
    menu('seal',no.length?'Impose a partition':'Seal the unanimous treaty',
      'Binds these borders through the next campaign. '+(no.length?'No mobile forces from '+list(no.map(k=>flag[k]))+'.':'All realms may rally troops.'),()=>{
      f.signed=yes;f.page=0;f.pin=null;c.xp('guile',3)
      c.mark('treaty','Drew the borders of the bay mare')
      c.log('The printer lifts a page to the light. '+phrase(f)+'. '+writ(d)+'.\n\n'+(no.length?envoy[no[0]]+' spits a cherry stone onto the map and goes to order the withdrawal.':'Three palms come down on the same stone. The guns that were trained on one another this morning salute.')+'\n\nSomewhere up the hill a dog begins to bark. The hill stands up. A saddle girth drawn seven centuries ago tears through an orchard. The mare has heard a whistle.')
    },yes.length<2?'Need two realms at 7 without vetoes.':'',2)
    menu('clear','Restore the prewar borders','Clear all clauses and the guarantee. Keep petitions and embassy work.',()=>{
      f.d=first();f.surety=-1;f.page=0;c.log('You put the torn map together again.')
    })
  }
}
export function congress(c,add){
  const f=c.f
  if(!f.met){
    add('begin','Carry the white switch',{hint:'Settle six towns between three empires. You can leave at any time.'},()=>{
      f.met=true;c.log('“She fell asleep grazing,” the printer says. “That is how the whole foul business started.”\n\nSeven hundred years ago a god left his horse loose in the Sorrel Sea. People built on her. The Bow took the bridle, the Kite the saddle and the Well both hindquarters. They buried their dead in her shadow. And when the first of her four legs twitched they went to war over who should have the reins.\n\nYou take the switch of stripped willow that gives you leave to walk between the lines. The printer is already setting the date.')
    });return
  }
  edit(c,add)
}
