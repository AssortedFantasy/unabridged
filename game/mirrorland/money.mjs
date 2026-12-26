// f.face is a remembered piece of gear, never a second inventory item.
// The gear must still be held and must be put away for the copy to work.
const statutes={
  press:['Put Nall to work for the victims','Copy two pieces, each trait capped at 1. Veil can ask for new dies.',
    'The room goes oddly quiet as the men from the press come in. Each takes a seat on one of the benches where the prisoners used to sit. They have brought a list. Nall sets his lenses low on his nose. “Alphabetical, or in order of the taking?”\n\n“Order of the taking,” says Linnet. She puts her name at the bottom.'],
  break:['Give Ida back her mother’s face','Copy one piece, with up to 3 of each trait. No new faces for the mint.',
    'It takes a long time. You work the treadle, Ida keeps both hands on the face of the steel. When the last trace of the king’s nose goes through the wheel her mother grins up at her. “Get the kettle, love. I’ve had the oddest morning.” Nall makes shift with the shavings.'],
  crew:['Let the families keep the press afloat','A working whirlpool and the nursery’s vote. Copy two pieces, up to 2 per trait, while your country has a town.',
    'Ot fits the engine in the bottom of the ark and weds the flywheel to the tide. The children sit in judgment on the first payment. A coat is to be made for a shivering apprentice. Its sixty buttons shall show the faces of sixty wholly ordinary, unprofitable, much loved people.']
}
export const office=()=>({law:'',deposed:false,kids:false,case:false,face:[],whirlYear:false})
const limit=f=>f.law==='break'?1:2
const ceiling=f=>f.law==='break'?3:f.law==='crew'?2:1
const usable=(c,id)=>c.state.bag[id]&&!c.wears(id)&&c.items[id]?.traits
function traits(f,item){
  const give={}
  for(const [k,v] of Object.entries(item?.traits||{})){
    if(v>0)give[k]=Math.min(ceiling(f),v)
  }
  return give
}
function list(f,item){
  return Object.entries(traits(f,item)).map(([k,v])=>k+' +'+v).join(', ')
}
export function faces(c,out){
  const f=c.f
  if(!f.law||f.law==='crew'&&!f.council.length)return
  for(const id of f.face)if(usable(c,id)){
    for(const [k,v] of Object.entries(traits(f,c.items[id])))out[k]=(out[k]||0)+v
  }
}
export function moneyScene(c){
  const f=c.f
  if(f.menu!=='council'||f.saved.length!==4)return
  if(!f.law)return 'The king’s ear is big enough for the whole council. Ida wants the old steel ground down until her mother comes out. Nall wants to keep his job. Linnet, to everyone’s surprise, has filed for divorce.\n\n'+
    (!f.deposed?'Hear Nall’s account. ':'')+(!f.kids?'The nursery has brought a petition. ':'')+
    (f.whirlYear?'Last year’s whirlpool could drive a press.':'A whirlpool could drive a press. Make one by turning a forked beam in a complete circle, then let a year pass.')
  return statutes[f.law][0]+' · '+statutes[f.law][1]+
    '\n\nPress a piece of equipped gear into a coin, then put that gear away. While wearing the handglass you borrow its positive traits as long as it stays in your pack. You still need the real thing for tasks that ask for it by name.'+
    '\n\n'+(f.face.map(id=>c.items[id]?.name+' · '+(usable(c,id)?list(f,c.items[id]):'put the original in your pack')).join('\n')||'No impressions yet.')+
    (f.law==='crew'&&!f.council.length?'\nThe press needs a town.':'')
}
export function moneyActions(c,add){
  const f=c.f
  if(f.menu!=='council'||f.saved.length!==4)return
  if(f.law){
    for(const [slot,id] of Object.entries(c.state.gear)){
      if(f.face.includes(id)||!list(f,c.items[id]))continue
      add('stamp'+slot,'Copy '+c.items[id].name,{group:'Press a coin',cost:{coin:1},hint:list(f,c.items[id])+
        (f.face.length>=limit(f)?' · replaces '+c.items[f.face[0]].name:'')},()=>{
        if(f.face.length>=limit(f))f.face.shift()
        f.face.push(id)
        c.log('The coin comes out warm. Someone on the other side has already used it to buy a mug of tea. Put away '+c.item(id).name+' and wear the handglass to borrow its traits.')
      })
    }
    for(const [i,id] of f.face.entries())add('erase'+i,'Rub away '+c.items[id].name,{hours:0},()=>{
      f.face.splice(i,1)
      c.log('You find the coin in the tea stall keeper’s apron. You rub its face smooth.')
    })
    if(!f.case)add('visit','Go to Linnet’s new lodgings',{hours:0},()=>{
      f.case=true
      c.log('The door’s painted a very bright blue. On every chair in the room there’s a finch, and every finch, one after the other, is trying to say its name. “She got us in the divorce,” explains the one on the windowsill. “We asked her to.”')
      c.log('“Now how about your trouble?” asks Linnet. You open your mouth. She stops you with a hand on your wrist. “No hurry. You speak at the pace that suits you.”')
      c.heal(c.maxHp)
    })
    return
  }
  if(!f.deposed)add('depose','Take Nall’s deposition',{hours:0},()=>{
    f.deposed=true
    c.log('“The first thing I put on a penny was a picture of a pear,” Nall says. “It was August and my hands were hot from the work. I took a bite of the picture. Best pear I ever ate. How was I supposed to know what was going to happen to the tree?”')
    c.log('“You got a ladder the second time,” says Linnet. He looks down.')
  })
  if(!f.kids)add('hearing','Hear the nursery’s petition',{hours:0},()=>{
    f.kids=true
    c.log('Ot unrolls a blueprint. At his elbow the child in the bucket helmet demonstrates a paddle wheel made out of spoons. “The only people I know who never wanted to be on a coin,” says Ot. “I’d put them in charge.”')
    c.log('“Here,” says the child. “Put a rising mirror at A1. A falling fork at B1. Falling at A2, rising at B2. That makes a hole in the sea that goes round and round. Put the wheel in there.”')
  })
  if(f.deposed)for(const [law,[label,hint,text]] of Object.entries(statutes)){
    add('rule'+law,label,{hint:'Permanent. '+hint,
      disabled:law==='crew'&&!(f.kids&&f.whirlYear)?'Hear the children and end a year with a whirlpool.':''},()=>{
      f.law=law
      c.mark(law,label)
      c.mark('die','Gave the people on a coin the use of its other face')
      c.xp('craft',3)
      c.log(text)
      c.log('Engrave a piece of equipment and you can carry its usefulness inside a penny. Across the Marches, at Veil House, Viol is sending out for a master of the small change.')
    })
  }
}
