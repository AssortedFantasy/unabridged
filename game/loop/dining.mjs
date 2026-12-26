// Two branch residents can share the odd-hours dining car. Its rendezvous
// uses that job’s own bonus call. Keep permanent memories apart from the
// current matching — one direct line per town, many possible old friends.
import {staff} from './staff.mjs'
const letters={
  figro:['The long fall','Ro hands the runner the innermost part of a loaf. “It’s where you fall to if you fall out of the world.” For years the child refuses to let anyone cut a loaf with a knife.'],
  ivoro:['How much water','The cook asks for advice about a leaking kettle. The trout proposes a modest levy on each cup of tea to pay for a system of ornamental lakes. They go into business that summer.'],
  ediero:['The lost ration','They calculate the money due in lieu of food to all the women who never came out of the lift. With one day of it they can feed the entire line. They begin with the stretcher bearers.'],
  rovenn:['The little government','On a white cloth the size of a handkerchief the two of them hold the first sitting of the short parliament. From now on all the clocks over the counter will be at their height.'],
  rovera:['The daily paper','Vera has trouble taking food in a third dimension. Ro boils the ink off the racing pages. What’s left is a fine translucent soup which makes the guard a little easier to see.'],
  figivo:['A debt of gravity','“If it had been the other way up,” says the runner. “If you’d gone out of the well and I’d come down out of the sky.” Two heads in a perfect round of glass. Ivo nudges the tank a little nearer the edge.'],
  ediefig:['Visitors after dark','Once in the hospital Edie thought she saw a child going from window to window by way of the outside wall. The runner thought she was asleep. They compare their recollections of the moon.'],
  figvenn:['The raised hand','“Thirty-seven panes came down,” the auditor says. “Thirty-eight,” says the runner. “They never counted mine because I was in it.” The auditor takes a very long time to write the correction.'],
  figvera:['A paper chase','Vera folds her hat into an aeroplane. As the two trains pass she sails through both windows and catches up with the runner before the paper has had time to unfold. The runner asks for a lesson.'],
  edieivo:['Night round','The trout’s heart stops during the cheese. Edie gets it going again with the curved end of a spoon. In return the trout tells her the secret of breathing under almost any circumstances.'],
  ivovenn:['The witness under oath','A loop of red thread around the rim of the tank. One fin through the loop. The auditor asks when the well was last inspected. Ivo makes a small, very precise circle with his lips.'],
  ivovera:['The depth gauge','Vera is the first person who can visit the trout in the tank without spilling any water over the edge. They go on a journey to the deep end. It takes the better part of the afternoon.'],
  edievenn:['One night in the books','The auditor reads her the account of the evening she first went into the lift. “Short issue, one blanket,” it says. A whole night of keeping a stranger warm with her body. Sixpence.'],
  edievera:['The easier entrance','Edie has always hated the way the doors close on a lift. Vera shows her how to slip between them after they’ve shut. In a moment the nurse is out on the other side, with all her fingers.'],
  vennvera:['Proof of payment','The junior auditor finds he is obliged to sign the guard to acknowledge receipt of the guard. Vera likes his handwriting. She says on the whole she would prefer it behind the left ear.']
}
const key=(a,b)=>[a,b].sort().join('')
const place=(c,k)=>c.place(staff[k].at).name
const pairName=(c,pair)=>pair.map(k=>place(c,k)).join(' and ')
const valid=(m,k)=>m.lines.includes(k)&&k!==m.changed
export function dinnerScene(c,m){
  if(c.f.bistro.guests.length===2)return 'Dining car reserved for '+pairName(c,c.f.bistro.guests)+'. Take the extra passenger on a fresh odd-hours service to join the two towns directly.'
  if(c.f.bistro.dining)return 'Invite two branch workers to eat together. Catch the extra passenger on an odd-hours service to join their towns directly. A new direct line replaces the previous one at both ends.'
  return c.f.bistro.suppers.length?'Suppers shared — '+c.f.bistro.suppers.length+'/15.':''
}
export function reserve(c,add,m){
  if(!m.runs.last||!c.f.end||m.lines.filter(k=>valid(m,k)).length<2)return
  const group='The dining car'
  if(c.f.bistro.guests.length===2||c.f.bistro.dining){
    add('cancelTable','Clear the reservation',{group,hours:0},()=>{
      c.f.bistro.guests=[];c.f.bistro.dining=false;c.log('You take the cloth up by its corners.')
    })
  }
  if(c.f.bistro.guests.length===2||c.f.rail)return
  if(!c.f.bistro.dining){
    add('dining','Reserve the dining car',{group,hours:0,hint:'Start a direct line between two branch towns by meeting the extra call on a fresh timetable.'},()=>{
      c.f.bistro.dining=true;c.log('You set a table for two on the joint between the carriages.')
    })
    return
  }
  const a=c.f.bistro.guests[0]
  for(const k of m.lines.filter(k=>k!==a&&valid(m,k))){
    const id=key(a||'',k)
    const invitation=a?letters[id][0]+(c.f.bistro.suppers.includes(id)?' · repeat supper':' · new supper')+'. Replaces any current direct lines from these towns on success.':'Leave a place for '+staff[k].name+'.'
    add('seat'+k,'Invite '+place(c,k),{group,hours:0,hint:invitation},()=>{
      c.f.bistro.guests.push(k)
      if(a){c.f.bistro.dining=false;c.log('Reserved. Now bring both trains to the extra call on an odd-hours timetable. The meeting is “'+letters[id][0]+'”.')}
      else c.log(staff[k].name+' takes a seat. Who’s coming the other way?')
    })
  }
}
export function dinner(c,m){
  if(c.f.bistro.guests.length!==2)return
  const [a,b]=c.f.bistro.guests,id=key(a,b)
  c.f.bistro.direct=c.f.bistro.direct.filter(p=>!p.includes(a)&&!p.includes(b))
  c.f.bistro.direct.push([a,b]);c.f.bistro.guests=[]
  c.log(letters[id][1]+' A direct train joins '+pairName(c,[a,b])+'.')
  if(!c.f.bistro.suppers.includes(id)){
    c.f.bistro.suppers.push(id);c.xp('heart',2)
    if(c.f.bistro.suppers.length===3){
      c.mark('supper','Brought three pairs of ghosts to supper')
      c.give('loopCloth')
      c.log('The steward takes a tablecloth off the line. Embroidered in the hem, in letters so small you have to shut one eye to read them, are the names of all the guests.')
    }
  }
}
export function direct(c,add,m){
  const p=c.f.bistro.direct.find(pair=>pair.some(k=>staff[k].at===c.at))
  if(!p)return
  const dest=p.find(k=>staff[k].at!==c.at)
  add('direct','Dining car to '+place(c,dest),{group:'Travel',hours:0,hint:'Use the connection between two Monday trains.'},()=>{
    c.move(staff[dest].at);c.log('They lift the little white cloth. When they let it fall you are at the other end of the table.')
  })
}

