// Enabled by the settlement in Copper Delve. One set of removable handles
// travels with Ena. Players retain the workshop copies as equippable gear.
// Trials compare three concrete needs. A failed fitting never consumes stock.
import {menu,stats} from './common.mjs'
import {stock} from './kit.mjs'
export const handTools={
  mrYoke:stock('Arm sling','A collar and a light wooden frame hinged at the shoulder. Takes the load off a tired wrist.','tool wood garment',12,'back',{haul:2,might:2}),
  mrLatch:stock('Long hook','A shallow hook cut to push back a bolt and pull a gate open in one motion.','tool metal',10,'offhand',{might:1,dig:2}),
  mrCup:stock('Leveling cup','It turns on a pair of brass pins. Even on a pitching deck the rim stays level.','tool container',15,'offhand',{sail:2,focus:2}),
  mrJaw:stock('Screw fingers','Give the little screw half a turn to hold a nail or a length of wire.','tool metal',19,'offhand',{focus:2,craft:1}),
  mrKnot:stock('Counting cord','A knot for every person still on the shift.','thread tool',18,'charm',{heart:2,guile:1}),
  mrTin:stock('Dented dinner tin','A second compartment underneath. It carries the meal for whoever isn’t down on the books.','metal container',20,'tool',{heart:1,craft:1,haul:1})
}
export const limbInit=()=>({fitting:false,handle:0,cuff:0,leaseArms:[0],design:[],roadwork:'',caseHistory:[],visit:0})
const handles=[
  ['Long hook',[3,1,0],'mrLatch','She takes the spare hook off an old latch and asks you to file the point off. “I live in a house with children.”'],
  ['Leveling cup',[0,3,1],'mrCup','The cup hangs in a second cup, each turning at right angles to the other. Rusk pours a little cider in and holds it out to demonstrate.'],
  ['Screw fingers',[0,0,3],'mrJaw','She asks for a second joint on the little finger to hold a knot. Rusk insists that the first one will do it. He tries. Then he makes a second joint.']
]
const cuffs=[
  ['Elbow rest',[0,1,1],'Light and steady.'],
  ['Shoulder sling',[1,2,0],'A longer reach with the weight on her back.'],
  ['Wrist loop',[1,0,1],'Turn a tool without lifting your whole arm.']
]
const names=['Reach','Load','Control']
const scores=v=>v.map((n,i)=>names[i]+' '+n).join(' · ')
const jobs=[
  ['green','Open the back gate',[4,1,0],
    'She goes round the garden twice to see if the neighbors are out. “I could use the front. It’s just, when a person gets halfway down the lane, it would be nice to be able to change her mind.”',
    'A little lift at the end. She slips through and shuts the gate in your face. Then you hear her opening it again from the other side.',
    'The latch is too high to dig under. The hook goes in fine but to lift the latch you have to take her elbow.'],
  ['quay','Serve the boat crews',[1,5,1],
    'Three trays at the near end of the bench. The steersman wants hers without potatoes. Ena puts on her old apron. It has a burn like a map on the front.',
    'All the soup arrives in its bowls. One of the boatmen complains about the salt. “God, I’ve missed the likes of you,” Ena says, and goes back for the bread.',
    'By the time she puts the tray down on the bench she is white around the mouth. You take the second tray.'],
  ['mine','Start the winding engine',[1,0,4],
    'She tells you she sometimes hears the engine while she is in bed. “My mother says the same. I just want to know I could turn the bloody thing off.”',
    'She winds the light cage up to the first landing and eases it down again. When she lets go the top pulley goes on spinning in the dark. She can’t hear it from here.',
    'The brake is a little to one side of where she remembers it. Nell cuts the steam. There is no hurry to start again.']
]
const ready=f=>f.wardStep===2 && f.design.length===jobs.length
const fitted=f=>handles[f.handle][1].map((n,i)=>n+cuffs[f.cuff][1][i])
const fit=(f,i)=>jobs[i][2].every((n,j)=>fitted(f)[j]>=n)
function qualification(c,i) {
  return [stats(c.f).spring>=3 || c.rank('craft')>=3,c.done('after:street') || c.rank('heart')>=4 || c.trait('haul')>=3,
    c.done('after:answer') || c.trait('focus')+c.rank('lore')>=5][i]
}
export function rehabText(c) {
  const f=c.f
  if(f.wardStep===1 && c.at==='mrRib') return 'There are two chairs in the workroom with an arm taken off each. Wait for Ena or bring a home fitting kit to the inn.'
  if(f.wardStep===2 && f.fitting) {
    const n=jobs.findIndex(j=>j[0]===c.at)
    return handles[f.handle][0]+' · '+cuffs[f.cuff][0]+' · '+scores(fitted(f))+'\n\n'+(n<0?'Change attachments here or at a trial.':jobs[n][3]+'\n\nNeeded · '+scores(jobs[n][2])+'.')+
      '\n\nCompleted '+f.design.length+'/3. If the fit isn’t right you can always work together or try again.'
  }
  if(c.at==='inn' && ready(f)) return 'Three jobs done. Ena has two offers on the table, an apron from the ferry and a key from Nell.'
}
export function rehabLead(f) {
  if(f.wardStep===1)return 'Meet Ena at Rusk’s or deliver a fitting kit at the inn.'
  if(f.wardStep===2)return ready(f)?'Talk with Ena at the Fox and Firkin.':'Try Ena’s equipment at '+['Brackenford Green','Orr Ferry','Copper Delve'].filter((_,i)=>!f.design.includes(i)).join(', ')+'.'
  if(f.wardStep===3)return f.roadwork==='yard'?'See Ena again at Copper Delve.':'See Ena again at Orr Ferry.'
}
function results(c,i,what,line) {
  const f=c.f
  f.design.push(i)
  f.caseHistory.push(what)
  f.fitting=false
  c.log(line)
  if(ready(f)) {
    c.log('Ena empties her pockets on the bench. An egg, a coil of string and a key on a strip of linen. “Could we stop now? I’d like to buy you a drink.”')
    c.mark('hands','Tried the new tools with Ena Vell')
  }
}
function trial(c,add,i) {
  const f=c.f
  const work=menu(c,add,'Adjust the fitting')
  for(const [j,[name,v,line]] of cuffs.entries()) if(f.cuff!==j) work('brace'+j,name,scores(v)+' · '+line,()=>{
    f.cuff=j
    c.log('The straps loosen and draw up again. Ena moves her shoulders until she finds a way to sit.')
  },{hours:0})
  for(const [j,[name,v,id,line]] of handles.entries()) if(f.handle!==j) {
    const have=f.leaseArms.includes(j)
    const cost=have || c.rank('craft')>=4 || c.has('mrJoint')?{}:j===1?{wood:1}:{ore:1}
    work('end'+j,(have?'Attach ':'Make ')+name.toLowerCase(),scores(v)+(have?'':' · Free at craft 4 or with a jointed hand.'),()=>{
      f.handle=j
      if(!have) {
        f.leaseArms.push(j)
        c.give(id);c.xp('craft',2)
      }
      c.log(line)
    },{cost,hours:have?0:1})
  }
  if(i<0 || f.design.includes(i))return
  const job=jobs[i],ask=menu(c,add,'Ena Vell')
  ask('try',job[1],fit(f,i)?'Fit meets all requirements.':'Test the fit without risk. Missing '+names.filter((_,j)=>fitted(f)[j]<job[2][j]).join(', ')+'.',()=>{
    if(fit(f,i)) {
      c.xp('craft',2);results(c,i,'fit',job[4])
    } else {

      c.log(job[5]+' Change the tool or the cuff, or find another way to do the work.')
    }
  })
  if(qualification(c,i)) ask('room',['Lower the latch','Rig a pulley for the tray','Move the brake'][i],'Adapt the work instead of the body. Finish this trial.',()=>{
    c.xp(i===0?'craft':i===1?'heart':'lore',2)
    results(c,i,'room',[
      'Four nails, beaten straight and bent again on the other side. “Do you know how many years I spent lifting my little sister up to that thing?”',
      'With the tray passing down the length of the table on a rope, Ena works from a stool by the window. The boy who had the job before wants to know why nobody thought of this earlier.',
      'All Nell’s years as a forewoman and the brake has never been quite within reach. She insists on putting the new one in herself. On the left.'
    ][i])
  })
  ask('partner','Take the other end','Share the job. This also completes the trial.',()=>{
    c.xp('heart',2)
    results(c,i,'share',[
      '“You do the latch,” she says, “and I’ll have a word with the landlord about his idea of a garden.” He agrees to take the gate off altogether.',
      'With four hands on the same end you spill half the soup. She shows you how to take it by the lip so she can see where she’s going. The second tray is as easy as breathing.',
      'Nell calls the depth, you take the brake and Ena winds. When it’s over she tells you the old rule was two people on the engine. They used to sack you for trying it alone.'
    ][i])
  })
}
export function rehab(c,add) {
  const f=c.f
  if(!c.done('deep:ena'))return
  const a=menu(c,add,'Ena Vell')
  if(!f.wardStep && c.at==='mrRib') a('rusk','Ask Rusk about Ena’s hand','Bring her a proposal. The hand she has stays hers.',()=>{
    f.wardStep=1
    c.log('Rusk puts his needle down. “Has she asked for an arm, or has she asked what an arm costs?” He gets out two chairs. “If she wants to come here she can sit in either one. If she can’t we’ll send her some tools.”')
  })
  else if(f.wardStep===1 && (c.at==='mrRib'||c.at==='inn')) a('visit','Meet Ena for a fitting','Start with a hook and three cuffs. Pick up a copy of the shoulder sling.',()=>{
    f.wardStep=2
    c.give('mrYoke');c.give('mrLatch')
    c.log('“I know what I asked for,” she says. “Since then I’ve had a look at what you do. I’d rather take it off before bed.”\n\nShe makes a list. Open her back gate. Carry a tray at the ferry. Turn the winding engine on and off. Try the straps and tools at the job sites or at Rusk’s.')
  },{cost:c.at==='inn'?{cloth:1,wood:1}:{}})
  else if(f.wardStep===2) {
    const i=jobs.findIndex(j=>j[0]===c.at)
    if(c.at==='mrRib' || i>=0 && !f.design.includes(i)) {
      a('fitting',f.fitting?'Put away the fitting kit':'Try Ena’s tools','No charge for reattaching an existing tool.',()=>{
        f.fitting=!f.fitting
        c.log(f.fitting?'You unroll a piece of sacking on the nearest level surface. The parts are arranged in pairs.':'A few turns with the cord and everything is secure.')
      },{hours:0})
      if(f.fitting) trial(c,add,i)
    }
    if(c.at==='inn' && ready(f)) {
      const crew=f.caseHistory.filter(x=>x==='share').length
      const newShop=f.caseHistory.includes('room')
      const words=['“There’s more to the world than finding work,” she says. “God, I miss it.”','“You’ve been thinking the same thing,” she says. “Why didn’t we ever change the room?”','“It was all right asking you,” she says. “I wouldn’t care to be asking Nell every day. Unless it was the rule.”']
      for(const [key,label,hint,j] of [
        ['ask','Ask what she would choose','She’ll take the job she preferred during the trials.',0],
        ['change','Offer to alter the ferry kitchen','Unlock a better kitchen at the ferry.',1],
        ['crew','Back the two-person rule','Ena returns to the cage. Gain a counting cord.',2]
      ]) a(key,label,hint,()=>{
        f.roadwork=(key==='ask'?crew>=2 || !newShop && c.done('deep:accord'):j===2)?'yard':'ferry'
        f.wardStep=3
        c.log(words[j]+' '+(f.roadwork==='yard'?'She puts the key in her pocket and asks you to tell Nell she wants to see the rota first.':'She shakes out the apron, holds it up to her chest, and takes the old hook off with one turn of her wrist.'))
      })
    }
  } else if(f.wardStep>=3) {
    const yard=f.roadwork==='yard'
    if(c.at!==(yard?'mine':'quay')) return
    if(f.wardStep===3) a('first','Come for Ena’s first day','',()=>{
      f.wardStep=4
      c.give(yard?'mrKnot':'mrTin')
      c.mark(yard?'rota':'kitchen',yard?'Put two names on the cage rota':'Refitted the ferry kitchen with Ena')
      c.log(yard?'Two chalk marks on the board, one on either side of her name. You lean over to look. The other name is Pell’s. “He was the one who cut the bloody bell,” she says. “Let him sit here and listen to it.”':'A line of clean spoons. The little tray moving along beneath the window. Ena waves you away with the big knife. There is no soup for another hour.')
    })
    else if(c.day>f.visit) a('daywork',yard?'Stand second on the cage':'Work the ferry dinner','Once today. Six coin and a share of the produce.',()=>{
      f.visit=c.day
      c.give('coin',6);c.give(yard?'ore':'bread',3)
      c.log(yard?'Eight trips. Nothing goes wrong. Neither of you is bored.':'The last man brings his dog. Ena spoils it with a piece of the roast.')
    },{hours:3})
  }
}
