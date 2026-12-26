import {has,top,outcome,once,prompt,reveal,award} from './thread.mjs'

export const intro='The bailiff’s green coat is hung on a meat hook. An impression of a man remains standing in the doorway with a hand to the place where he used to have a mouth. The landlady has drawn round the furniture in chalk.'
const rooms={
  hall:['Passage','A wax model of Chance House sits on a high shelf. At intervals you see a small blue bailiff scurry over the roof and disappear down the chimney.'],
  wash:['Washhouse','Seven hundred underdrawers sail across a very high line. A woman drawn in white bends over a copper. Sparks go up through her head.'],
  cot:['Nursery','Even the bars of the little beds have gone. A series of white lines in the plaster. A painted child holds a painted tin mug up to you.'],
  yard:['Yard','A square of blue flagstones surrounded by little iron grilles. Under the flags comes a steady knocking. The front of the coal hole is papered over with old notices to quit.'],
  office:['Rent office','Two marks of shoes on a leather chair and five hundred pencil points in a wide shallow dish. Inside a brass pay window the whole thing repeats itself a little smaller.']
}
export const things={
  wax:['wax house','hall','wash','at the copper'],
  mug:['dented cup','cot','wash','at the copper'],
  key:['key of soap','wash','yard','at the coal hole'],
  coal:['last coal','yard','cot','on the nursery wall'],
  child:['paper lodger','cot','office','at the pay window']
}
function open(f,id) {
  return id==='wax'?!f.mould:id==='mug'?!f.foam:id==='key'?f.mould&&f.foam&&!f.cellar:id==='coal'?f.cellar&&!f.drawn:f.drawn&&!f.registered
}
export function scene(c) {
  const {f}=c,n=top(f),r=n.room||'hall'
  const s=[rooms[r].join(' · ')]
  if(n.hand){
    const [name,,dest,spot]=things[n.hand]
    s.push('Carrying the '+name+'. Needed '+spot+' in '+rooms[dest][0]+'.')
  }
  if(n.mark)s.push('Chalk door to '+rooms[n.mark][0]+'.')
  if(f.registered&&!outcome(f,'D'))s.push('A single person is left on the books. Meet Noon in the passage.')
  else if(!outcome(f,'D')){
    if(f.plan)s.push(f.drawn?'Register the paper lodger in the office.':f.cellar?'The child needs dark lines against the white nursery wall.':f.mould&&f.foam?'The key in the washhouse fits the coal hole in the yard.':f.foam?'Press the wax house at the washhouse under broken rain.':f.mould?'Lather the nursery cup at the washhouse under rain.':'Bring the wax house from the passage and the nursery cup to the washhouse. The copper needs rain for the cup and dry land for the wax.')
    if(f.chalk&&!canCarry(c))s.push('Mark the destination with chalk. Go back for the object and use the law of the door to carry it to the mark. Walking normally leaves objects behind.')
    if(n.hand&&canCarry(c))s.push('You can carry this through ordinary doors.')
    if(n.hand&&things[n.hand][2]!==r&&!f.nights.some(v=>v.id==='R'))s.push('Or sleep inside Lin’s night holding it. The post calls here.')
  }
  return s.join('\n\n')
}
const canCarry=c=>has(c.f,'G')&&has(c.f,'D')||c.trait('haul')>=2||c.rank('craft')>=4
export function actions(c,add) {
  const {f}=c,n=top(f),r=n.room||'hall'
  const ask=once(c,add,rooms[r][0]),use=prompt(add,rooms[r][0]),walk=prompt(add,'Chance House')
  if(r==='hall'){
    ask('plan','Take Noon by the elbow','At the touch of your hand he fills out. “I know the order says empty. But they’ve missed one little girl and she’s where she’s always been. If I break the seal on the coal hole I can give her back her outline. I can get her on the rent roll. I shall need two things from the old place for a soap key. The wax house up there for the pattern and a cup of water for the suds.”')
    ask('chalk','Pick up the chalk','“Everything you carry comes out of your hands going through an ordinary door,” says Noon. “Draw a mark on the wall where you want it to go. Go to wherever it is, take it in your arms and think of a door three times. Once the edges meet you can step straight to the mark.”')
    ask('bailiff','Ask how he came by the coat','“Off my father. He came to put us out of our own house when I was little and you can imagine how pleased we were to see him. He came in on a horse. He got down off it. He bent over and kissed me and went away on foot. Now I’m the man they send for an inside job.”')
    if(f.registered&&!outcome(f,'D')){
      ask('eviction','Ask who lived here after the children','“The girls from the silk works. Then the paper widows. Then a man from the government came to measure the foundations for a marshalling yard. They’d got as far as taking the roof off before somebody thought to ask the children’s permission.” Noon draws an edge of brickwork down his forearm with the chalk. “That’s mine till I say otherwise.”')
      if(f.eviction) {
        use('lease','Extend the little girl’s lease','Keep the old place open on the Velvet Border.',()=>award(c,'D','lease','You press the paper child between two pages of the great book. Now each time a new entry is made it has to go on top of the child’s. From one end to the other the house fills up with the sounds of people laying oilcloth.'))
        use('rail','Find another house for her','Give up the land. Noon will drive the last cart to Twelve Towers.',()=>award(c,'D','rail','You slip her into the breast pocket of the coat. Outside, all the ironwork is going down into the ground with a dull ringing. “You’ll like a tower,” Noon says to the small ear showing under his lapel. “You can get right up in the air in one of them.”'))
      }
    }
  }
  if(r==='wash'){
    ask('cu','Hold out your hands to the woman','She takes you gently by the wrists and holds your hands to the fire. In the space between them you see the beds being put out into the street, little white blots coming up through the cobbles, ducks marching two abreast over the counterpanes.')
    if(!f.foam||!f.mould)ask('soap','Read the recipe on the copper','“Take a wax impression of the whole house in dry weather. Pour in white suds whipped in the rain. Give it a minute to settle and pick out the piece you want.”')
  }
  if(r==='yard') {
    ask('notice','Wet a corner of the notice','It comes off on your thumb. An order of removal, signed NOON CROOK, JR. On the back the words THE HOUSE TO BE CERTIFIED EMPTY and below, in a different hand, UP TO AND INCLUDING THE LITTLE ONES.')
    if(f.cellar&&!f.gifts.D){
      if(has(f,'D')&&has(f,'d')) use('still','Open a door without making a hole','Use an open law in one layer and a broken one in another.',()=>{
        reveal(c,'D','An intact piece of floor swings out into your arms. Below the flags is a cool square room, papered with blue violets and lit by a window that looks out of the soles of visiting feet. The fifth girl lived down here when the other four were at school. Here is how she saw them coming home. A patch on a heel, a hop, one foot drawn a little sideways from a bad knee, two shoes five sizes too big. The joy welling up in her under the flags is quite unbearable.')
      })
      else ask('split','Study the crack under the flags','The girl’s room is here. You need both a door and a perfect wall to get in. Set a door law in another night, then dream your way into Noon’s and break a second door law here. Or the other way round. The laws work through the layers.')
    }
  }
  if(r==='cot'){
    ask('beds','Strip a corner of the wall','There is another nursery underneath this one, and under that another nursery, and at the bottom the huts of a garrison in a country where the flowers grow big enough to kill you. In every one a child is holding out a cup.')
    if(f.drawn)ask('turn','Turn the drawing over','“I know where my room is. It’s under the yard. You can get the door wide open if you keep it shut at the same time.” A line of tiny coal shadows leads away down the page.')
  }
  if(r==='office'){
    ask('clerk','Put a finger through the pay window','It is a full day older when it comes back out. There is a beautiful thin line of newsprint under the nail. “It is an offence to take a likeness of a child without registering it as a new person.”')
    if(c.done('hall:wedding'))ask('kin','Ask about Hare’s End','Noon tells you very seriously that the Crooks in his part of the country still pay one penny every year towards a general fund for the freeing of women from walls. Lately they have had to consider admitting some of the men too.',{},()=>c.give('coin',3))
  }
  if(f.chalk&&!n.hand&&n.mark!==r)use('draw','Mark this room for deliveries','Set the destination for a chalk door.',()=>{
    n.mark=r;c.log('You draw three sides of a door. The hinge side you leave to chance.')
  })
  if(!n.hand){
    for(const [id,[name,src,dest]] of Object.entries(things)) if(r===src&&open(f,id))use('get'+id,'Take the '+name,'Needed in '+rooms[dest][0]+'.',()=>{
      n.hand=id
      c.log({
        mug:'There is a tooth mark on the rim where a little child has bitten a big hole clean through.',
        wax:'The whole of the building fits in your hand. From inside comes a shout of anguish and a noise of drawers falling open.',
        key:'You break the wax and sift through the pieces. Here it is, still a little soft about the teeth.',
        coal:'To think this cost four old pennies and a whole winter’s begging. You carry it next to your heart.',
        child:'She holds her arms straight up for you. You peel her off the wall from the fingers down.'
      }[id])
    })
  } else {
    const id=n.hand,[name,,dest]=things[id]
    if(r===dest){
      const [flag,label,law,how,text]={
        mug:['foam','Beat up a lather','R','Set the law of rain.','The rainwater stops the hole in the cup. Soon you have a copper full of suds and a tiny fleet of ships sweeping the curds up into banks.'],
        wax:['mould','Press the wax into the ash','r','Break the law of rain for dry land.','You press until it hurts. When you pull away, the house is complete down to the little tumble of papers in the drawer of the rent office.'],
        key:['cellar','Unlock the coal hole','','','The key goes in sideways. The lock licks the teeth clean off and falls away with a little gasp of horror. Down in the hole a single coal burns without heat.'],
        coal:['drawn','Draw around the child','','','The black line nearly meets. There is only the bridge of the nose left to do and it takes you several attempts. When it comes right she gives a little shake and puts a hand up to her new face.'],
        child:['registered','Push the child through the window','','','She folds in the middle like a good banknote. Someone in there stamps her on the back. The notice on the wall changes from EMPTY to ONE.']
      }[id]
      add('put'+id,label,{group:rooms[r][0],hours:0,disabled:law&&!has(f,law)?how:''},()=>{
        f[flag]=true;delete n.hand;c.log(text)
      })
    }
    if(n.mark&&n.mark!==r)add('jump','Carry the '+name+' to '+rooms[n.mark][0],{group:'Chalk door',hours:0,disabled:has(f,'D')?'':'Make three doors.'},()=>{
      n.room=n.mark;c.log('One turn of an imaginary key and the walls come together like faces for a kiss. You step across.')
    })
    use('leave','Put the '+name+' back','Return it to its room.',()=>{delete n.hand;c.log('You open your fingers. The room that owns it draws it back on a very long hair.')})
  }
  for(const [id,[name]] of Object.entries(rooms)) if(id!==r) {
    const wing=n.hand&&canCarry(c)
    walk('to'+id,name,n.hand?(wing?'Carry the object safely through.':'What you carry will return to its room.'):'Walk there.',()=>{
      c.log(n.hand?(wing?'You settle your burden. The door comes up under your arms like the hoop on a basket.':'The old house takes back what is hers. You find yourself empty-handed.'):'A whole flight of stairs unrolls from under your foot.')
      if(!wing)delete n.hand
      n.room=id
    })
  }
}
