import {people,homes} from './people.mjs'
import {doorstep,correction} from './recognition.mjs'
import {diagnosis,indexOf,readings,openCase,observe,hand,turns,ribbon,shift,goal,route,layOut,toolsFor} from './signs.mjs'

export const place=i=>i===5?'Mere’s door':homes[i].short
export const count=f=>f.houses.slice(0,5).reduce((n,h)=>n+h.files.length,0)
export const aided=f=>f.houses.slice(0,5).filter(h=>h.files.length).length
export const friends=f=>f.houses.slice(0,5).filter(h=>h.trust>=3).length
export const patient=(f,i)=>people[i][f.houses[i].files.length]
export const newHome=()=>({files:[],active:null,trust:0,taught:false,station:false,missed:0})
export const weather=(f,i)=>i===5?Math.min(4,Math.floor(f.drift.reduce((a,b)=>a+b,0)/5)):f.drift[i]
export const grant=(f,n)=>{ f.fund+=n }
export const goodwill=(h,n)=>{ h.trust=Math.max(0,Math.min(6,h.trust+n)) }
export const ease=(f,i,n)=>{if (i<5) f.drift[i]=Math.max(0,f.drift[i]-n)}
// Personal care resets the wait for a visitor. General relief only eases drift.
export function attend(f,i,n){
  f.houses[i].missed=0
  ease(f,i,n)
}
export const needToWait=(c,q)=>Math.max(0,q.due-c.hour)
const waiting=(c,q)=>needToWait(c,q)?'Return in '+needToWait(c,q)+' h.':'Follow-up ready.'
const capacity=(c,i)=> {
  const h=c.f.houses[i]
  return 3+Number(h.trust>=3)+Number(c.rank('heart')>=4)+Number(h.station)-Number(weather(c.f,i)>=3)+h.active.extra+2*Number(c.f.manual==='hands')+Number(Boolean(c.f.outreach[4]))+Number(c.trait('focus')>=2)
}
export const movesLeft=(c,i)=>Math.max(0,capacity(c,i)-c.f.houses[i].active.moves)
const pending=(c,i)=>{
  const f=c.f,p=patient(f,i),q=f.houses[i].active
  if (!p) return 'All three calls complete.'
  if (!q) return p.name+' is waiting.'
  if (q.due) return p.name+' · '+waiting(c,q)
  if (!q.found) return p.name+' · '+q.pool.length+' readings possible.'
  if (q.plan<0) return p.name+' · agree a remedy.'
  return p.name+' · '+(goal(p,q)===q.strip?'fasten the year.':'finish the ribbon.')
}
export const roster=c=>c.f.houses.map((h,i)=>h.active?place(i)+' · '+pending(c,i):'').filter(Boolean)

function current(c,i) {
  const h=c.f.houses[i],q=h.active,p=patient(c.f,i)
  if (!q) return p?p.arrival:homes[i].ending[h.files[2].path]
  const intro=p.name+' · '+p.title+'. '
  if (q.due) return intro+p.options[q.plan][0]+'. '+waiting(c,q)+' '+(p.privacy==='quiet'?'Wants a private record.':'Offers testimony for the public register.')
  if (!q.found) {
    if (!q.read.length) return intro+(q.heard?p.account+' ':'')+'Which season is loose, and what carries it? Use different observations to narrow the possibilities. A wrong reading costs trust.'
    return [intro+q.pool.length+' possible '+(q.pool.length===1?'diagnosis.':'diagnoses.'),
      ...q.read.map(r=>r.text),q.pool.length>1?'Use another observation or follow the story to a diagnosis.':'Explain the finding to the family.'].join('\n')
  }
  if (q.plan<0) return intro+diagnosis(indexOf(p))+'. '+p.finding+'\n'+p.partner
  const left=movesLeft(c,i)
  return [intro+p.options[q.plan][0]+'.',
    'Now · '+ribbon(q.strip),
    'Aim · '+ribbon(goal(p,q)),
    q.strip===goal(p,q)?'Ready to fasten.':left+' moves left in this sitting.'+(q.hint?' '+q.hint:'')].join('\n')
}
export function houseScene(c,i) {
  const f=c.f,h=f.houses[i]
  return [
    i===5?'Last call':h.files.length+'/3 calls · '+h.trust+'/6 trust · '+f.drift[i]+'/4 drift'+(h.taught?' · home visits trained':'')+(h.station?' · shelter ready':'')+
      (h.missed>=3?' · visit overdue':h.missed===2?' · visit due at the next bell':h.missed?' · one turn since a visit':''),
    i===5?'':(f.drift[i]>=3?homes[i].strain:f.drift[i]===0?homes[i].steady:''),
    current(c,i),
  ].filter(Boolean).join('\n')
}

function visit(c,add,i,h,p) {
  const prior=h.files.at(-1)
  add('call','Call on '+p.name,{group:'Rounds',hint:p.title+'. Travel away at any point and resume on return.'},()=>{
    h.active=openCase(c,p)
    c.log((prior?people[i][h.files.length-1].options[prior.path][2]+'\n\n':'')+p.arrival)
    doorstep(c,h.active,i)
  })
}
function listen(c,add,i,h,p,q) {
  const group='Consultation'
  if (!q.heard) add('listen','Hear '+p.name+' in private',{group,hours:1,hint:'Learn what matters to them. Builds trust and opens a second way to live with the magic.'},()=>{
    q.heard=true
    goodwill(h,1)
    c.xp('heart')
    c.log(p.account)
  })
  if (!q.found) {
    if (!q.read.length&&(c.wears('kinFrame')||c.wears('coreLens')||c.rank('lore')>=5)) add('frame','Read both seams together',{
      group:'Signs',hint:'Identify season and carrier in one hour. Requires the frame, a water reader or Lore 5.'},()=>{
      q.pool=[indexOf(p)]
      const text='All four marks line up under the same reading. '+diagnosis(indexOf(p))+'.'
      q.read.push({label:'Paired reading',text})
      c.log(text)
    })
    for (const r of readings(q)) add('test'+r.j,r.label,{group:'Signs',hint:'Divides the remaining possibilities into '+r.groups+' groups.'},()=>{
      observe(c,q,p,r)
    })
    if (q.read.length) for (const n of q.pool) {
      add('say'+n,diagnosis(n),{group:'Propose a diagnosis',hint:q.pool.length===1?'Confirmed by your observations.':'A mistake costs 1 trust. Further observation is always possible.'},()=>{
        if (n===indexOf(p)) {
          q.found=true
          q.fast=q.read.length<=2 && !q.errors
          c.xp('lore',q.fast?3:1)
          if (q.fast) goodwill(h,1)
          c.log(p.finding+(q.fast?' You have put a name to it without keeping the household up. Trust rises.':''))
          if (c.mark('reading','Read a displaced season in the Yearwood')) c.log('The knot that holds a year has two ends. You can set it back the ordinary way, or ask how much of the gift the patient wants to keep.')
        } else {
          q.pool=q.pool.filter(k=>k!==n)
          q.errors++
          goodwill(h,-1)
          c.log('“Wait,” says '+p.name+'. You go back to the first thing you wrote down and notice a contradiction. Strike that reading. You have time to look again.')
        }
      })
    }
    add('story','Review the call',{group,hours:0,hint:'Reread the signs and the guide to the four seasons.'},()=>{
      c.log(p.arrival+(q.heard?'\n\n'+p.account:'')+'\n\nSpring makes more. Summer grows things large. Autumn lets them go. Winter keeps them still. Find the word, reflection, doorway or treasured thing that carries the change.')
    })
  } else for (const [n,[label]] of p.options.entries()) {
    add('plan'+n,label,{group:'Agree a remedy',hours:0,
      disabled:n&&!q.heard?'Hear the patient first.':'',
      hint:n?'Keep a chosen use of the gift. Earn an extra leaf of study for the practice.':'Restore the ordinary year. Reduce neighbourhood drift by one extra point.'},()=>{
      q.plan=n
      layOut(c,q,p)
    })
  }
}

function weave(c,add,i,h,p,q) {
  const done=goal(p,q)===q.strip, group='Ribbon'
  const left=movesLeft(c,i)
  if (done) add('tie','Fasten the year',{group,hours:1,hint:'Complete the agreed remedy. Check in again after 8 hours. No deadline.'},()=>{
    q.due=c.hour+8
    c.xp('craft',q.sitting?1:3)
    if (!q.sitting) goodwill(h,1)
    c.log(p.options[q.plan][1]+'\n\nLeave a little time for the new arrangement to settle. Come back in eight hours or more.')
  })
  if (!done) {
    correction(c,add,q,i,goal(p,q),ribbon)
    if (left) for (const m of toolsFor(q)) {
      add(m,turns[m][0],{group,hours:0,hint:ribbon(shift(q.strip,m))},()=>{
        q.history.push(q.strip)
        q.strip=shift(q.strip,m)
        q.moves++
        q.hint=''
        c.log(turns[m][0]+'. '+ribbon(q.strip)+'.')
      })
    }
    if (left===0) add('pause','Take another sitting',{group,hours:2,hint:'Keep the pattern and renew all moves. Finishing in one sitting earns extra trust.'},()=>{
      q.moves=0
      q.sitting++
      q.history=[]
      c.log('You pin the ribbon in place. By the time the kettle has come to the boil and the cups are washed, everyone is ready to take hold again.')
    })
    if (!q.assist) add('hands','Ask for a second pair of hands',{group:'Collaboration',hours:0,hint:toolsFor(q).includes(hand(p))?'Adds one move. The frame already supplies this turn.':'Adds “'+turns[hand(p)][0]+'” and one move.'},()=>{
      q.assist=hand(p)
      q.extra++
      q.hint=''
      c.log(p.partner)
    })
    const frame=!q.borrowed && (c.f.study>=3||c.done('core:home')||c.done('core:post'))
    if (frame) {
      const gains=toolsFor({...q,borrowed:true}).filter(m=>!toolsFor(q).includes(m))
      add('lease','Borrow the oak frame',{group:'Collaboration',hours:0,hint:'Adds '+gains.map(m=>'“'+turns[m][0]+'”').join(' and ')+' for this ribbon.'},()=>{
        q.borrowed=true
        q.hint=''
        c.log(c.done('core:home')?'Rue steadies the four hooks with her good hand.':c.done('core:post')?'You set up a frame the way Rue drew it in a letter to her daughter.':'Three leaves in the casebook describe woodcutters’ knots. You rig up a frame between two posts.')
      })
    }
    add('guide','Trace a short route',{group:'Collaboration',hours:0,hint:'Show the next turn and how many turns are needed. No cost.'},()=>{
      const path=route(q,p)
      q.hint='Next · '+turns[path[0]][0]+'. '+path.length+' to go.'
      if(path.length>left){
        // Test both free helpers together. A duplicate turn can still
        // supply the extra move needed to finish in one sitting.
        const hands=!q.assist
        const options=[
          hands&&['Ask for a second pair of hands',{assist:hand(p)}],
          frame&&['Borrow the oak frame',{borrowed:true}],
          hands&&frame&&['Ask for help and borrow the oak frame',{assist:hand(p),borrowed:true}]
        ].filter(Boolean)
        const fit=options.find(([,tools])=>route({...q,...tools},p).length<=left+Number(!!tools.assist))
        q.hint+=fit?' '+fit[0]+' first to finish within this sitting.':' This route needs another sitting.'
      }
      c.log(q.hint)
    })
  }
  if (q.history.length) add('undo','Undo the last turn',{group:'Collaboration',hours:0,hint:'Restore the move as well.'},()=>{
    q.strip=q.history.pop()
    q.moves--
    q.hint=''
    c.log('You ease out the last turn.')
  })
  add('change','Review the agreement',{group:'Collaboration',hours:0,hint:'Go back to the choice of remedy. The ribbon will be reset.'},()=>{
    q.plan=-1
    q.history=[]
    q.moves=0
    q.assist=''
    q.borrowed=false
    q.extra=Number(Boolean(q.neighbour))
    q.hint=''
    c.log('“Before we fasten this, let’s take another look.”')
  })
}

function report(c,i,h,p,q,record) {
  const f=c.f,identified=record==='named',quiet=record==='private'
  h.files.push({path:q.plan,record,clean:q.fast})
  h.active=null
  c.xp(quiet?'heart':'lore',2)
  grant(f,identified?(q.donor?7:4):quiet?(f.petitions[4]===0?2:1):2)
  f.study+=(identified?1:quiet?0:2+Number(Boolean(f.outreach[3])))+q.plan
  goodwill(h,quiet?2:1)
  attend(f,i,2-q.plan)
  c.give('coin',identified?7:4)
  c.log(p.options[q.plan][2]+'\n\n'+(identified?'With permission, you sign a joint account of the case. The canton sends a clerk to take a copy.':quiet?'You give the only written account to '+p.name+'. The household will decide who opens it.':'You leave names and addresses out. On a clean page you draw the disconnected piece of year and the way home.')+' You receive '+(identified?7:4)+' coin.')
  if (i===5) {
    f.retired=!q.plan
    c.mark('mere','Brought Doctor Mere through the year')
    c.give('kinClasp')
    c.log('In the pocket of her coat Mere finds a clasp made from a folded road. She gives it to you. Fasten it at the surgery, on the rounds or in the Yearwood to take the short way home.')
  } else {
    const n=count(f)
    if (n===1) {
      c.mark('rounds','Began the five-house circuit')
      c.log('At the surgery a queue is forming. Meet the other four households or attend the turning at the Round House. The practice can grow in either direction.')
    }
    if (h.files.length===3) {
      c.mark('home'+i,'Three calls at '+homes[i].name)
      c.give(homes[i].gift,3)
      c.log(homes[i].ending[q.plan]+' The family sends 3 '+homes[i].gift+' to the surgery.')
    }
    if (n===15) c.mark('families','Kept faith with all five households')
  }
}

function follow(c,add,i,h,p,q) {
  const wait=needToWait(c,q)
  if (wait) add('stay','Stay until the follow-up',{group:'Follow-up',scheduled:true,hours:wait,hint:'Or make other calls and return later.'},()=>{
    c.log('You sit on a low wall with the doctor’s bag between your knees. At last a voice calls your name.')
  })
  else {
    const group='Review and close the case'
    add('private','Leave the account with the family',{group,hint:'4 coin, '+(c.f.petitions[4]===0?'2 funds':'1 fund')+', 2 trust. No shared notes.'},()=>report(c,i,h,p,q,'private'))
    add('sketch','File an unnamed pattern',{group,hint:'4 coin, 2 funds, 1 trust and '+(c.f.outreach[3]?3:2)+' study leaves.'},()=>report(c,i,h,p,q,'sketch'))
    if (p.privacy==='open') add('named','Co-sign public testimony',{group,hint:'7 coin, '+(q.donor?7:4)+' funds, 1 trust and 1 study leaf. Names remain visible in the register.'},()=>report(c,i,h,p,q,'named'))
  }
}

export function caseActions(c,add,i) {
  const f=c.f,h=f.houses[i],q=h.active,p=patient(f,i)
  if (!p) return
  if (!q) visit(c,add,i,h,p)
  else if (q.due) follow(c,add,i,h,p,q)
  else if (q.plan<0) listen(c,add,i,h,p,q)
  else weave(c,add,i,h,p,q)
}

export function houseActions(c,add,i) {
  const f=c.f,h=f.houses[i],home=homes[i],group='Household'
  caseActions(c,add,i)
  // A settled household may have neither work nor need of food. Still
  // allow a visit, including while a patient is deciding on a remedy.
  if(h.missed)add('checkin','Make a courtesy call',{group,hours:1,
    hint:'Reset the wait for a visitor. No change to drift, trust or the current case.'},()=>{
    attend(f,i,0)
    c.log([
      'The pupils count the tiles in your bag. Four on the way in, four on the way out. You leave your mark in the attendance book. Somebody has pencilled in your age as a hundred.',
      'Halfway down the walk a pair of hands takes your bag. You go the rest of the way backwards, talking to the woman who has it. By the time she hands it back you have the knack.',
      'You sit on the edge of the deck with your heels against the hull. One by one the people on the lower deck come up to find out who it is that keeps knocking.',
      'A boy brings you the proof of a visiting card. It says COME AGAIN. You turn the paper over. On the back, in his own hand, WHEN?',
      'You take the front seat while the players test the trap. The same man falls through it five times. The last time he comes up with a cup of tea for you.'
    ][i])
  })
  if (h.active && !h.active.due) return
  if (h.files.length) add('read','Read the family book',{group,hours:0},()=>{
    c.log(h.files.map((file,j)=>{
      const p=people[i][j]
      return p.name+' · '+diagnosis(indexOf(p))+' · '+({private:'sealed',sketch:'anonymous',named:'signed'})[file.record]+'.\n'+p.options[file.path][2]
    }).join('\n\n'))
  })
  if (h.files.length && !h.taught) add('teach','Train '+home.visitor+' for the round',{group,hours:2,
    disabled:h.trust>=3?'':'Reach 3 trust. Work with the household or share a meal.',
    hint:'Can cover the next house as well on public rounds. Learn a new craft.'},()=>{
    h.taught=true
    f.study++
    c.xp('heart',2)
    c.log('You hand over the travelling bag. '+home.visitor+' picks it up and takes the path to '+homes[(i+1)%5].name+' without looking back. The family has its own visitor now.')
  })
  if (h.files.length && (h.trust<6||f.drift[i])) add('work',home.trade,{group,hours:3,
    hint:'Gain 1 '+home.gift+', 1 trust and relieve 1 drift.'},()=>{
    goodwill(h,1)
    attend(f,i,1)
    c.give(home.gift)
    c.xp('craft')
    c.log(home.way+' You finish the shift with '+home.gift+' in your bag and a better understanding of the neighbourhood.')
  })
  if (h.trust<6 || f.drift[i]) {
    if (c.has('coreHare')) add('hare','Give a hare loaf to the callers',{group,cost:{coreHare:1},hint:'Gain 2 trust and clear 2 drift.'},()=>{
      goodwill(h,2)
        attend(f,i,2)
      c.log('The crust is passed one way around the room and the soft part the other. The two long ears go to the people who have come farthest.')
    })
    const feast=Boolean(c.state.bag.feastLunch)
    add('meal','Share '+(feast?'an apron lunch':'bread'),{group,cost:feast?{feastLunch:1}:{bread:1},
      hint:feast?'Gain 3 trust and relieve 2 drift.':'Gain 1 trust and relieve 1 drift.'},()=>{
      goodwill(h,feast?3:1)
      attend(f,i,feast?2:1)
      c.log(feast?'There is a little card in the hay chest from the White Apron. Somebody has drawn a picture of a table with places for everybody.':'The loaf goes round the table. Someone has brought the good knife out for you, the one with a little river in the blade.')
    })
  }
  if (h.taught && !h.station) add('shelter','Fit a shelter',{group,hours:2,
    disabled:f.fund<3?'Need 3 practice funds.':'',hint:'Spend 3 funds. One extra move here, and 1 protection whenever the round hits this house hardest.'},()=>{
    f.fund-=3
    h.station=true
    c.log('At '+home.name+' you put up '+home.station+'. There is a little room on either side for people to wait.')
  })
}
