// Joa buys two passages in the ordinary "change" reconciliation. The stop
// at Shingle Bay persists through separations. Only a landing spends it.
// A run stores just the choices, so the chart, undo and play agree.
const spans=[
  ['The dog carts',3,2,6,5,
    'A team of dogs trots by on an invisible towpath. There are hats full of plums in the carts.'],
  ['The laundry',2,2,6,0,
    'Sheets pegged up by one corner hang like plumb lines. A stray shaft of light tugs a peg loose. You duck.'],
  ['The counting house',4,3,7,6,
    'At a long bench the apprentices weigh the light that fell yesterday and put it up in packets for the winter.'],
  ['The sundial',3,2,5,0,
    'The shadow of the gnomon cuts through the basket. For the width of a minute you’re quite weightless.'],
  ['The house of departure',3,2,6,4,
    'A whole street of front doors. No back doors and no rooms in between.'],
  ['The post boat',2,1,1,0,
    'On the post boat a woman in a paper cap lifts her arms. The basket slips over her as neatly as a thimble.']
]
const blinds=[[1,'port'],[2,'bow'],[4,'starboard']]
const weight=m=>(m&3)+(m&4?3:0)
const width=b=>b===4?3:b
const labels=m=>blinds.filter(([bit])=>m&bit).map(([bit,name])=>name+' '+width(bit)).join(', ')||'none'
const chart=spans.map(([place,lift,low,high,aim],i)=>
  (i+1)+' · '+place+' · lift '+lift+' · height '+low+(high===low?'':'–'+high)+(aim?' · letter at '+aim:'')
).join('\n')
function flight(path){
  let height=3,open=0,mail=0
  for(const [i,bit] of path.entries()){
    open^=bit
    height+=spans[i][1]-weight(open)
    if(height===spans[i][4])mail++
  }
  return {height,open,mail}
}
const letters=[
  'A dog takes the envelope between its teeth. Joa admits to having written to a dog in their youth. “I used to send him bits of sausage money. He had an understanding with the butcher.”',
  'An apprentice nips a letter with two fingers. Through the thin paper of the envelope you can see the capitals of a new name. “First pay,” says Joa. “Means you can call yourself anything you please.”',
  'Joa knocks very softly on the red door. A hand, feeling round the jamb, takes the last letter. “That’s a notice to quit,” they say. You have to ask. “My own. Wrote it when I was nineteen. Never had the nerve to serve it.”'
]
const ready=f=>f.partner==='J'&&f.change&&!f.custom&&!f.split&&!f.sunEnd
export function lightNote(f){
  return ready(f)?'Two tickets for the summer post. Board with Joa at Shingle Bay.':''
}
export function lightScene(c){
  const f=c.f,path=f.sunPath,i=path.length
  const {height,open,mail}=flight(path)
  if(i===spans.length)return 'Safe on the post boat · '+mail+'/3 letters delivered.\n\nJoa has their coat off. They hold it up to the sky. “I think I’d like to leave the lining out this time.” The postmistress offers to put you on the run or pay your wages in good dry daylight. There’s time for another flight before the tide.'
  return 'Summer post · Flight '+(i+1)+'/6 · Height '+height+' · Letters '+mail+'/3\nOpen · '+labels(open)+' · Weight '+weight(open)+'\n\nMove one blind or leave them alone. Add the lift and subtract the weight of all open windows. They stay open until you close them. Land at 1. Catch all three letter slots in one flight for a second wage.\n\n'+chart
}
function land(c,run){
  const f=c.f,n=flight(f.sunPath).mail
  f.sunEnd=run?'post':'wage'
  c.mark('light','Flew the summer post with Joa')
  c.xp('wild',3)
  if(!run||n===3)c.give('pairSun')
  if(run||n===3)c.mark('post','Joined the summer post')
  c.log((f.pet?'“'+f.pet+'.” ':'')+'The seamstress has made a pocket in the coat just big enough to hold a letter. “I suppose you’ll have to write to me now.”\n\n'+
    (n===3?'Three letters safely delivered. The postmistress gives you the daylight and puts both your names on the list.':run?'She writes your names on the back of the timetable. Two places on every crossing.':'A parcel packed in black felt. You put it down on the scale. A pound to the penny.')+
    (c.done('pair:post')?' The post boat will take you between the Hall of the Two Wives and Shingle Bay.':''))
  c.move('coast')
}
export function lightActions(c,add){
  const f=c.f,group='The summer post'
  if(c.done('pair:post')&&(c.at==='coast'||c.at==='pairHall')){
    const at=c.at==='coast'?'pairHall':'coast'
    add('postboat','Take the post boat to '+c.place(at).name,{group},()=>{
      c.move(at)
      c.log('The post boat runs on a single thread of sun. Someone goes forward every little while to pluck it.')
    })
  }
  if(c.at==='coast'&&ready(f)&&f.away==='J'){
    add('boardLight',f.sunPath?'Rejoin the summer post':'Use the two tickets with Joa',{group,hours:f.sunPath?0:6,hint:'Fly the mail across a country where light has weight. You can pause the crossing.'},()=>{
      if(!f.sunPath){
        f.sunPath=[]
        c.log('Six hours out of Shingle Bay the light gets so heavy the ship begins to take on water. The summer post comes alongside. A great wicker basket with three windows and a very tall balloon. “Oh,” says Joa. “I think we’re the crew.”')
      }
      c.move('pairLight')
    })
  }
  if(c.at!=='pairLight')return
  const path=f.sunPath,i=path.length
  add('leaveLight','Step ashore at Shingle Bay',{group,hours:0,hint:'Save your place on the crossing.'},()=>c.move('coast'))
  if(!f.away||f.split||f.sunEnd)return
  if(i){
    add('trim','Undo the last span',{group,hours:0},()=>{path.pop();c.log('Joa hauls you back hand over hand along a line of shadow.')})
    add('relaunch','Start the flight over',{group,hours:0,hint:'Return all letters and shut all three blinds.'},()=>{f.sunPath=[];c.log('You catch the next tide of air.')})
  }
  if(i===spans.length){
    if(flight(path).mail===3)add('allMail','Collect both wages',{group,hint:'Return with a pound of daylight and a permanent passage.'},()=>land(c,true))
    else{
      add('joinPost','Put your names on the run',{group,hint:'Permanent boat between the hall and Shingle Bay. Forgo the daylight.'},()=>land(c,true))
      add('takeSun','Take a pound of daylight',{group,hint:'A light to carry in your off hand. Ends the trip without permanent passage.'},()=>land(c,false))
    }
    return
  }
  const [place,,low,high,aim,text]=spans[i],{open}=flight(path)
  for(const [bit,name] of [[0,''],...blinds]){
    const next=flight([...path,bit]),h=next.height
    add('blind'+bit,bit?((open&bit?'Close ':'Open ')+name+' · '+width(bit)):'Hold the blinds steady',{
      hours:0,group:'Fly to '+place,hint:'Weight '+weight(next.open)+' → height '+h+(aim===h?' · Deliver a letter.':''),
      disabled:h<low?'Too low':h>high?'Too high':''
    },()=>{
      path.push(bit)
      c.log(text+(h===aim?'\n\n'+letters[i/2]:''))
    })
  }
}
