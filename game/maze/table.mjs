import {got} from './ferry.mjs'
// Every article changes what can be done on the mail runs. The four scores
// are cash left over and the votes of Tul, Nack and Folt respectively.
const bill=[
 ['Fare',
  ['A penny a seat',[1,0,1,0],'Keep ordinary fares.'],
  ['Free passage',[-2,2,-1,1],'Volunteer deckhands let you step ashore on every run.'],
  ['Pit subscription',[3,-1,2,-1],'Two extra coins per crossing. Carry both a and b.']],
 ['Route',
  ['Take the long road',[0,0,0,1],'One extra reversal.'],
  ['Run express',[2,-1,2,-2],'Double the speed prize. No additional reversal.'],
  ['Visit the deep wards',[-1,2,0,0],'Two cargo premiums for c.']],
 ['Title',
  ['Lease to the works',[2,-1,2,-1],'Free cork lining.'],
  ['Owned by the hands',[0,2,-1,0],'A share of every delivery in provisions.'],
  ['Deed to Madder',[-1,0,-1,3],'A spare scale to shed each run.']]
]
export const startTable=()=>({bill:[0,0,1],tales:[],topics:[],table:'',sealed:false})
const totals=f=>{
  const t=[Number(!!f.fund),Number(!!f.pledge),Number(!!f.pardon),Number(!!f.meal)]
  f.bill.forEach((n,i)=>bill[i][1+n][1].forEach((v,j)=>t[j]+=v))
  return t
}
const short=(t)=>['purse','Tul','Nack','Folt'].map((k,i)=>k+' '+(t[i]>0?'+':'')+t[i]).join(' · ')
const hold=t=>t[0]<0?'Balance the purse':t[1]<0?'Tul refuses':t[2]<0?'Nack refuses':t[3]<0?'Folt refuses':''
const titles=f=>f.bill.map((n,i)=>bill[i][1+n][0]).join(' / ')
export const mandate=f=>f.bill.map((n,i)=>bill[i][1+n][2]).join(' ')
export function tableScene(c){
  const f=c.f
  if(f.table==='dinner'){
    if(f.meal==='door')return 'Edda is drawing up a timetable for the two households. In the column marked SUNDAY both parents have pencilled in “here”.'
    if(f.meal==='room')return 'Endle has brought his own chair down from the kitchen. His neighbours put their coats on it when he gets up. He looks quite pleased.'
    if(f.meal==='truth')return 'Edda is correcting the proofs. Her parents point out errors to her, mostly on one another’s pages.'
    return 'Endle has come to dinner with his daughter and his former wife. Edda lays a tablespoon across the mouth of each glass. “I know you both know how to talk. Try taking turns.”'
  }
  if(f.table==='terms')return [titles(f),short(totals(f)),f.sealed?mandate(f):'A negative score blocks that signature. Every article affects your future mail runs.'].join('\n')
  if(f.table==='guests')return 'There are '+Object.values(f.voyages).reduce((a,r)=>a+r.cargo.length,0)+' entries in the salvage book. A thin brown line of gravy joins some of them together.'
  return f.sealed?'A copy of the charter lies under the salt. '+titles(f)+'.':'At one end of the table the excavators are talking over a charter for the ferry. At the other a girl is having a difficult time deciding where to put her parents.'
}
function dinner(c,add){
  const f=c.f
  const prompt=(id,label,available,hint,story)=>{
    if(f.topics.includes(id))return
    add('ask'+id,label,{hours:0,disabled:available?'':hint},()=>{
      f.topics.push(id)
      c.log(story)
    })
  }
  prompt('why','Where was Folt?',true,'','“Under the pit, pulling people out.”\n\n“Seven years?”\n\n“Five weeks of that. The rest sitting at the wheel with a whale gun at the back of my head.”\n\nEndle stirs his drink. “That was only the first year.”')
  prompt('bait','Who baited the worm?',true,'','“I did.” Endle points to the silver witness mark on his palm. “Then my wife found a street full of people in it. I couldn’t kill it after that.”\n\nFolt laughs. “You certainly gave it a good try.”')
  prompt('comb','Pass the comb',got(f,'cellar','*'),'Recover the wedding comb from the red cellar.','Folt runs it through her hair and then through his, all in one slow stroke. “I offered to take him down the day we split. Plenty of room. But he’d seen all those windows. They’re very close together. He hates people knowing his business.”')
  prompt('sale','Read the price of bait',got(f,'well','*'),'Find the bill of sale at the well.','Three hundred crowns and a house on the steps. Paid for a decoy with a good strong pair of lungs.\n\n“Were you planning to use the girl?”\n\nEndle flattens the paper. “Where it says ‘suitable decoy’. That’s me.”')
  prompt('bird','Release the lark',got(f,'cellar','b'),'Rescue the bird in the red cellar.','The bird flies straight to the red roof of the street and hangs there, upside down, in a little collar of feathers. More eyes open. A hundred more.\n\n“Lives on songbirds,” Edda says. Her father grins. “Two sets of lungs. They keep her breathing.”')
  if(!f.meal){
    const choose=(id,label,hint,line,need='')=>add('meal'+id,label,{hint:hint+' This settles dinner.',disabled:need||(f.topics.length<2?'Ask at least two questions.':'')},()=>{
      f.meal=id;c.mark('supper','Sat between Endle and Folt');c.xp('heart',2)
      c.log(line+' Folt will give your charter a hearing. Her vote rises by one.')
    })
    choose('room','Find Endle a room below','A free bed inside Madder.','Endle lasts five minutes with the curtains up. After that he pins his coat across the window. At midnight he comes out on the step with a kettle, in case one of his neighbours wants a cup.')
    choose('door','Keep two front doors','Edda will run a ferry to the glass hillside.','“I was hoping you’d say that,” says Edda. “Nobody’s trying to get you married. I’d like to be able to have tea at both houses without one of you having to eat me.”')
    choose('truth','Let Edda publish the story','A permanent reversing call for every crossing.','Endle pays for the type. Folt supplies the title, An Honest Account of a Loose Arrangement. The book has two dedications. On the back page, in Edda’s school hand, a little score for the voice.',
      f.topics.includes('comb')&&f.topics.includes('sale')?'':'Discuss the comb and the bill of sale before settling dinner.')
  }
}
function guests(c,add){
  const f=c.f
  const scene=(id,label,why,hint,doIt)=>{
    if(f.tales.includes(id))return
    add('tale'+id,label,{disabled:why||'',hint},()=>{
      f.tales.push(id);doIt()
    })
  }
  scene('fund','Open the strike fund',!got(f,'lift','c')&&'Recover the pay packets at Scree Lift.','Put one point in the charter purse.',()=>{
    f.fund=true
    c.log('You pass the box from hand to hand. Most take their own packet and put back a few coins. One man very carefully takes his name off and puts the packet back unopened.')
  })
  if(!f.pledge&&!f.pardon){
    const file=got(f,'lock','*')&&got(f,'lift','*')
    const need=file?'':'Find the white flag at the lock and time book at Scree Lift.'
    scene('claim','Prove forced overtime',need,'Tul +1. Rule out a private settlement.',()=>{
      f.pledge=true;c.give('iron',2)
      c.log('In the two hours between the white flag and the last tally on the slate, Nack sent a whole shift down. Tul pins both exhibits to the company door. A girl at the rolling mill leaves you two iron bars and will not take them back.')
    })
    scene('deal','Strike a private settlement',need,'Nack +1. Rule out the public claim.',()=>{
      f.pardon=true;c.give('coin',7)
      c.log('The names of all the injured are read out. Each family agrees to a figure. At the last house Nack does his own sums twice over. You collect a fee of seven coins and the flag goes back on the pillow.')
    })
  }
  scene('fruit','Plant a moving garden',!got(f,'fist','b')&&'Save the raspberry in the greenhouse.','Grow a new crop after each mail run.',()=>{
    c.give('mazeFruit',2)
    c.log('In the earth under the tongue, even in the dark, a flush of white flowers every time Madder drinks. The first two fruits are yours. The gardener sends another to the girl in the ovens.')
  })
  scene('pack','Give Tul the hares',(!got(f,'lock','b')||!got(f,'fist','c'))&&'Fetch the dog at the lock and hare beds in the greenhouse.','Train a finder for mail runs.',()=>{
    c.log('The hound leads Tul straight to the hare beds and drops six small bundles at his feet. Each is a note from a household that needs a visit. Somebody has been teaching the dog to read.')
    c.give('mazeWhistle')
  })
  scene('song','Stage the bell recital',(!got(f,'heat','c')||!got(f,'well','b')||!got(f,'well','c'))&&'Bring home the organ from the hall and both bell parts at the well.','Teach every crew a second reversal.',()=>{
    f.warbler=true
    c.log('The first blow of the clapper, a soft pedal chord and a whole row of houses turning to face the other way. Strangers greet each other across the street like old neighbours.')
  })
  scene('sun','Give the class a sunrise',(!got(f,'fist','*')||!got(f,'heat','*')||!got(f,'heat','b'))&&'Rescue the teacher and plumb bob at the hall and the mirror from the greenhouse.','Make a portable sun for the dark passages.',()=>{
    c.give('mazeSun')
    c.log('The teacher hangs her plumb bob on a long wire from Madder’s palate, and mounts a reflected sunrise on the end of it. Now the children have a regular morning, even in a tight turn. She makes you a smaller one.')
  })
  scene('silk','Wrap the first skin',(!got(f,'cradle','*')||!got(f,'cradle','c'))&&'Collect the amber and silk in the nursery.','Make a soft coat for the calves. A second skin for hot crossings.',()=>{
    f.padded=true;c.give('mazeSilk')
    c.log('Warm water separates the layers of the birth caul. You leave the inner two with the calves, and keep a red cloak cut from the long bell of the skirt.')
  })
}
function terms(c,add){
  const f=c.f
  if(f.sealed)return
  bill.forEach(([group,...choices],i)=>choices.forEach(([name,,benefit],j)=>{
    if(f.bill[i]===j)return
    const next=f.bill.slice();next[i]=j
    add('term'+i+j,name,{group,hours:0,hint:short(totals({...f,bill:next}))+'. '+benefit},()=>{
      f.bill=next;c.log(name+'. '+benefit)
    })
  }))
  add('sign','Seal the charter',{disabled:hold(totals(f)),hint:'Permanent terms. '+mandate(f)},()=>{
    f.sealed=true;c.mark('charter','Signed the Whalebone charter');c.xp('guile',3)
    c.log('Tul signs by name. Nack signs for the company. Folt presses a tooth against the little blob of wax and says, “She’s listening, you know.”\n\nThe whole street dips a foot. A shower of warm rain. No one can remember when Madder last laughed.')
    f.table=''
  })
}
export function tableActions(c,add){
  const f=c.f
  if(f.table){
    add('sit','Back to the table',{hours:0},()=>{f.table='';c.log('You find your place by the ring your cup has left.')})
    if(f.table==='dinner')dinner(c,add)
    if(f.table==='guests')guests(c,add)
    if(f.table==='terms')terms(c,add)
    return
  }
  const go=(id,label,line,opts={})=>add(id,label,{hours:0,...opts},()=>{f.table=id;c.log(line)})
  go('dinner','Sit with Edda','She hands you a plate of sliced apples. “If he gets loud, give him one of these.”')
  go('guests','See to the passengers','Nack and Tul are disputing the proper order of the names.')
  go('terms',f.sealed?'Read the charter':'Write a ferry charter','Three thick red strokes divide the paper into articles. Nack has already done the arithmetic on his cuffs.',{disabled:f.home?'':'Finish the nursery rescue first.'})
  add('street','Back to Whalebone Common',{hours:0},()=>{c.move('mazeTrain');c.log('The street pitches under you.')})
}
