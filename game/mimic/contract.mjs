// f.deed = [step, halt, pay] with 0 master, 1 clerk, 2 diver, 3 boot.
// A rehearing replaces the terms. No terms apply away from this adventure.
// f.heard collects testimony across drafts. A proposal has no effect until filed.
const people=['Flint','Io','Val','Rill']
const props=['key','inkwell','lamp','heel']
const tool=i=>(i===1?'an ':'a ')+props[i]
const nails=['Step','Halt','Pay']
const pairings=[
  [1,0,3,2],[2,3,0,1],[3,2,1,0],[1,0,3,2],[3,2,1,0],[2,3,0,1]
]
const evidence={
  '01':'Master Flint and the clerk compare their hands. Flint has a hard spot just below his wedding ring, Io a patch the same shape in the same place. “How many years since we did any of that work ourselves?” he says.',
  '02':'“When that plain little boot was on the other foot we used to get home for supper,” Val tells Flint. “This one just goes on walking. We had to cut a man out of his trousers last night.”',
  '03':'The master puts the right boot on the table in front of him. “You know what frightens me? What if the right to stop belongs to the person in the boot, and he never thinks to ask?”',
  '12':'Val: “Somebody drew a little map in the book to show how far these boots have walked.” Io: “I did.” Val: “No, this one goes under the sea.” Io: “I did.”',
  '13':'“I had to make you two lots,” says Io. “The price for a pair was more than I had on me. When I came back for you the auction was over.” The boot rubs her cheek with its tongue.',
  '23':'Rill and Val are teaching one another a step. Together they make it half the length of the passage before they have to clutch the rail. Alone, neither will dance at all.'
}
const powers=[
  'As Flint’s key, lock a partner’s nail in his box.',
  'As Io’s ink, sign a nail across in either direction.',
  'As Val’s lamp, give a diver’s nail to the other person.',
  'As Rill’s heel, draw Step or Halt from the other person.'
]
const terms=[
  ['The Bank keeps its route. Start at 7 as usual.','Io lets you set the first inspection.','Val offers a second way aboard in 9.','Rill offers a second way aboard in 1.'],
  ['Flint keeps the long shifts. The inspection limit rises by one.','Io gives you a blind knock. Skip an inspection once per trip.','Val takes you down to rest. Landing with a parcel heals 5.','Rill keeps a free change in reserve. One extra veil per trip.'],
  ['Flint takes the wages. Free fish on each successful landing.','Io pays the crew in ink. One inkwell per successful landing.','Val gets cash for the divers. Your share is 3 coin per successful landing.','Rill buys the divers dry socks. One cloth per successful landing.']
]
const tag=(d,i)=>nails[i]+' → '+(d[i]===4?'in your mouth':people[d[i]])
const report=d=>d.map((v,i)=>tag(d,i)+' · '+terms[i][v]).join('\n')
const pair=t=>[t.host,pairings[t.n][t.host]]
const code=t=>pair(t).sort().join('')
const schedule=t=>pairings.slice(t.n).map((r,i)=>(t.n+i+1)+' '+r.flatMap((j,k)=>j>k?[people[k]+' / '+people[j]]:[]).join(' or ')).join('\n')
const intro='Marna draws two boot prints in the sand. “This one’s me. That’s Rill. We used to earn our keep walking the bed of the harbour to free the anchors. Then they split us up, and my brother went to work alone.”\n\nThe contract is three nails. One decides where the divers walk, one decides when to stop, one collects the wages. At the yearly fitting the nails can change hands. You can be in every room where it happens.'
export function contractDoor(c,add){
  const f=c.f
  if(f.talk){
    add('returnHearing','Go back to the fitting',{hours:0},()=>{c.move('mimicFitting');c.log('You find your place in the rack.')})
    return
  }
  if(f.run||!f.saved[8])return
  add('hearing',f.deed?'Refit the divers’ contract':'Look for the other boot',{hint:'Become the tools of the four signatories. Redistribute three rights over six meetings.',disabled:f.filed===c.day?'A fresh fitting tomorrow.':''},()=>{
    f.talk={n:0,host:0,d:[0,1,2],history:[]}
    f.heard??=[]
    c.move('mimicFitting')
    c.log(f.deed?'“A new year on the bottom,” says Marna. “Another chance.” The Bank brings its original terms to every fitting.':intro)
  })
  if(f.deed)add('rights','Read the current articles',{hours:0},()=>c.log(report(f.deed)))
}
export function hearingScene(c){
  const f=c.f,t=f.talk
  if(t.n===6)return t.d.includes(4)?'One of the nails is still in your mouth. Undo a move or throw out this draft.':'Proposed settlement\n'+report(t.d)+'\nFiling replaces the old terms. You can change them at the next fitting tomorrow.'
  const [a,b]=pair(t)
  return 'Meeting '+(t.n+1)+'/6 · '+people[a]+'’s '+props[a]+' with '+people[b]+'\n'+t.d.map((v,i)=>tag(t.d,i)).join(' · ')+
    '\n'+powers[a]+' Every move takes a meeting. You follow the person named in the move. Carry one nail in your mouth, but place it before the end.\n\n'+schedule(t)
}
function advance(c,host,d,msg){
  const f=c.f,t=f.talk,k=code(t)
  t.history.push([t.host,t.d])
  if(!f.heard.includes(k)){
    c.log(evidence[k])
    f.heard.push(k)
    if(f.heard.length===6){
      c.mark('witness','Heard both sides of all six conversations')
      c.log('Io unrolls the map of the sea bed. It shows a little church where the divers hold their own fittings. They will trust you to take one nail there for a final alteration.')
    }
  }
  t.d=d;t.host=host;t.n++
  c.log(msg+' You go with '+people[host]+' as '+tool(host)+'.')
}
function ratify(c,t){
  const f=c.f,d=t.d
  f.deed=d;f.talk=null;f.filed=c.day
  c.move('mimicBeach')
  c.mark('nails','Settled the three nails of the divers’ contract')
  c.log('The nails go through the sole and come out pointing up. “Keep it somewhere we can feel it,” says Rill.\n'+report(d))
  c.log([
    'The Bank sends the boot and the diver off in the dark. Flint has put a lamp on the bow for them.',
    'Io carries the ledger out onto the pier. For once she is going to count the hours in person.',
    'Val puts his head under first. Then he comes up grinning. “We’re going to start by getting a kettle back for a friend.”',
    'Rill walks all the way to the beach alone. Marna stands with her heel dug into the sand. For a long time they are the exact shape of a pair.'
  ][d[0]])
  if(d[1]===3)c.log('Down in the dark whenever Rill is tired he can tap his heel and the diving bell will take them up.')
  else c.log(people[d[1]]+' will decide when the divers have done enough. Rill stares for a moment at the nail.')
  if(d[0]===3&&d[1]===3&&d[2]===2&&!c.done('mimic:pair')){
    c.mark('pair','Won the right to walk home')
    c.give('mimicSpurs')
    c.log('Val takes the old spurs off both boots and hands them to you. “I get a wage. He gets to say no. If either of us wants to go out tonight it will have to be for the pleasure of the other’s company.”')
  }
}
export function hearing(c,add){
  const f=c.f,t=f.talk
  const edit=(id,name,msg,run,group='Fitting')=>add(id,name,{hours:0,hint:msg,group},run)
  if(t.n<6){
    const [a,b]=pair(t),held=t.d.indexOf(4)
    const send=(id,title,i,dest,who)=>{
      const d=t.d.slice();d[i]=dest
      edit(id,title,'Follow '+people[who]+'. '+(dest===4?'Place before the last meeting ends.':terms[i][dest]),()=>advance(c,who,d,title+'.'),'Move a nail')
    }
    if(held!==-1)for(const j of [a,b])send('give'+j,'Plant '+nails[held]+' on '+people[j],held,j,j)
    for(const [i,j] of t.d.entries())if(j===a||j===b){
      if(held===-1&&t.n<5)send('lift'+i,'Lift '+nails[i]+' from '+people[j],i,4,j)
      if(a===1||a===0&&j===b||a===2&&j===a||a===3&&j===b&&i!==2){
        const dest=j===a?b:a
        send('sign'+i,'Sign '+nails[i]+' over to '+people[dest],i,dest,dest)
      }
    }
    for(const j of [a,b])edit('ride'+j,'Ride with '+people[j]+' as '+tool(j),t.n<5?'Next meeting with '+people[pairings[t.n+1][j]]+'.':'Last meeting.',()=>advance(c,j,t.d,'You let the nails lie.'))
  }else{
    if((f.heard.length===6||c.done('mimic:church'))&&!t.altered){
      for(let i=0;i<3;i++){
        const dest=[3,3,2][i]
        if(t.d[i]!==dest)edit('altar'+i,'At the sea church · '+nails[i]+' to '+people[dest],'Use your one final alteration. '+terms[i][dest],()=>{
          t.altered=t.d;t.d=t.d.slice();t.d[i]=dest;c.log('Under water the little church bell makes a sound like a pot boiling.')
        })
      }
      if(t.d[0]!==1)edit('chart','Let Io chart the route','One final alteration. '+terms[0][1],()=>{
        t.altered=t.d;t.d=t.d.slice();t.d[0]=1;c.log('Io spreads the map out under the altar cloth.')
      })
    }
    if(!t.d.includes(4))add('file','Hammer in the nails',{hint:'Settle until at least tomorrow.'},()=>ratify(c,t))
  }
  if(t.history.length)edit('back','Undo the last move','Keep testimony.',()=>{
    if(t.altered){t.d=t.altered;delete t.altered}
    else{const [h,d]=t.history.pop();t.host=h;t.d=d;t.n--}
    c.log('The saddler eases out the nail.')
  })
  edit('read','Read all possible terms','See how the rights affect your boardings.',()=>c.log(nails.map((n,i)=>n+'\n'+people.map((p,j)=>p+' · '+terms[i][j]).join('\n')).join('\n\n')))
  edit('witness','Consult the record · '+f.heard.length+'/6','Each pair has its own testimony. Hear all six to change one last nail.',()=>c.log(f.heard.map(k=>evidence[k]).join('\n')||intro))
  edit('hold','Pause the fitting','Return later to the same meeting.',()=>{c.move('mimicBeach');c.log('You put a pebble in the boot to mark your place.')})
  edit('refuse','Throw out this draft','Keep any previous settlement.',()=>{f.talk=null;c.move('mimicBeach');c.log('The saddler tips the three nails back into their box.')})
}
export function applyTerms(c,r){
  if(!c.f.deed)return
  r.contract=c.f.deed.slice()
  if(r.contract[1]===0)r.max++
}
export function shipTerms(c,add,r){
  if(!r.contract)return
  const [step,halt]=r.contract
  const act=(id,label,hint,fn)=>add(id,label,{hours:0,hint,group:'Diving articles'},fn)
  if(!r.turn){
    if(step===1&&!r.call)act('delay','Turn the watch one room ahead','Set the first inspection. Repeat as needed.',()=>{
      r.step=(r.step+1)%9;c.log('Io strikes out a line in the watch book.')
    })
    if(step>=2&&r.pos===7){
      const j=step===2?9:1
      act('pipe','Come in through the pipe at '+j,'Start there in a boot. Still leave by 7.',()=>{r.pos=j;c.log('You come up through a plughole, soaking wet.')})
    }
  }
  if(halt===1&&!r.blur&&!r.call)act('blind','Blot the next inspection','Once per trip. Neither you nor a partner can be seen this knock.',()=>{
    r.call=-1;r.blur=true;c.log('At the end of her line Io spills a little ink.')
  })
  if(halt===3&&!r.cloak&&!r.veil)act('cloak','Borrow Rill’s polish','One change without suspicion. Separate from the veil.',()=>{
    r.veil=true;r.cloak=true;c.log('In the deep brown polish your shape is anybody’s guess.')
  })
}
export function pay(c,r){
  if(!r.contract)return
  const [,halt,j]=r.contract,id=['fish','ink','coin','cloth'][j]
  c.give(id,j===2?3:1)
  if(halt===2&&r.bag.length)c.heal(5)
  c.log(people[j]+' sends your share. '+(j===2?'3 coin':c.item(id).name)+'.'+(halt===2&&r.bag.length?' Val brings you a hot towel.':''))
}
