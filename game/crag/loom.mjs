// After the sill comes out, the Last Inch is a salvage site. loom[i]
// remembers the last secure ledge for a bundle even while it is in lash.
// A kite loses only the current carry. Kettle catches through travellers too.
const bundles=['oak beam','treadles','reed and heddles']
const weights=[5,3,2]
export const loomLoad=f=>(f.lash||[]).reduce((n,i)=>n+weights[i],0)
export function loomNote(f){
  if(f.end!=='spring')return ''
  if(f.mill)return 'Little Furlong’s loom at Camp Kettle can weave a safety net each trip.'
  if(!f.loom)return 'At the abandoned well, ask Sef to help move Eda’s loom.'
  return 'To Camp Kettle · '+bundles.map((b,i)=>b+' '+(f.lash.includes(i)?'on rope':'at '+f.loom[i])).join(', ')+'.'
}
export function unload(c){
  const f=c.f
  if(!f.lash?.length)return
  for(const i of f.lash)f.loom[i]=4
  f.lash=[]
  c.log('At Camp Kettle a line of hands takes the wood off your back.'+(f.loom.every(x=>x===4)?' The last piece fits. Stop here to set up the loom.':''))
}
export function loom(c,add,h,load){
  const f=c.f,group='Little Furlong'
  if(f.end!=='spring'||h<4)return
  if(f.mill){
    if(h===4&&!f.woven)add('weave','Weave a net for the rope party',{group,hours:1,hint:'Catch the next unprotected fall. Once per expedition.'},()=>{
      f.woven=f.web=true
      c.log('The trick is to wind the warp round a sleeping dog. That gives a little slack for breathing. You put your hand under the new net and feel the dog sigh.')
    })
    return
  }
  if(!f.loom){
    if(h===8)add('dismantle','Take down Eda’s loom with Sef',{group,hours:1,disabled:f.team.includes('sef')?'':'Bring Sef to the well.',hint:'Relay the pieces down to Camp Kettle. Keep the village’s craft alive.'},()=>{
      f.loom=[8,8,8];f.lash=[]
      c.log('Eda has left three little crosses in chalk on the wood. Sef fits his thumbnail into the first and the entire loom folds flat against him. For a moment all you can hear is his feet scraping the ground.\n\nThree loads for Camp Kettle on ledge four. Take any that fit. Put them down on the way, even for another party. The rescue kite leaves each piece where you last picked it up. Ropes and the sled deliver straight to camp.')
    })
    return
  }
  if(h===4){
    if(f.loom.every(x=>x===4))add('mill','Raise the loom at Camp Kettle',{group,hours:2,hint:'Permanently open a net workshop here.'},()=>{
      f.mill=true;c.mark('mill','Set up the last loom of Little Furlong');c.xp('craft',3)
      c.log('A woman who has been pretending to read the same page all morning puts her book down. “Have you tried turning it over?”\n\nFour pairs of hands go to the beam. As soon as it turns the right way up, Eda puts her foot on the treadle and the loom starts up. A spoon falls out, then a comb, then about a hundred little brass pins. “There’s half the village,” she says. “I’ll write to the rest.”')
    })
    return
  }
  bundles.forEach((b,i)=>{
    const held=f.lash.includes(i)
    if(!held&&f.loom[i]!==h)return
    if(held)add('secure'+i,'Leave the '+b+' on '+h,{group,hours:0,hint:'Any party can collect it here.'},()=>{
      f.lash.splice(f.lash.indexOf(i),1);f.loom[i]=h
      c.log('You tie a red stocking to the bundle so the next party will see it.')
    })
    else add('lash'+i,'Carry the '+b+' · '+weights[i]+' load',{group,hours:0,disabled:load+weights[i]>12?'Need '+weights[i]+' free spaces.':'',hint:'Deliver at ledge four. A kite leaves this piece here.'},()=>{
      f.lash.push(i)
      c.log('You pass the '+b+' through the loops in the pack. '+(i?'It rides high on the shoulders.':'On either side of you there’s room for a man to sit.'))
    })
  })
}
