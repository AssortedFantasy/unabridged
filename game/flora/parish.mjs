// The parish survey. A preserved open verge and a rights-of-way agreement
// benefit different methods of harvesting. The verdict is permanent.
// Only the two public verdicts leave the wages and Ellen’s tally in play.
import {why,turn} from './book.mjs'
import {save,read} from './land.mjs'
const jobs={
  green:['The fence line','There is a loop of barbed wire hanging from the young elm. A short woman in a long brown coat is trying to free a lump of wool without losing a thread.'],
  woods:['The sleeper yard','A deep track leads to a stack of squared oak. Someone has laid a sprig of mint on each beam. Flies keep settling on the end grain.'],
  fen:['The bottom cottages','At the last cottage the sill of the door is a little higher than the seats of the chairs. Two grey socks lie on it to dry.'],
  quay:['The sluice','There are six padlocks on the same wheel. A woman in a punt has tied a line to the spoke and is waiting for wind.'],
  market:['The borough bench','The men from the wood sit together at the back, trying not to catch the eye of the woman from the fen.'],
  pass:['The open sheep walk','A long straight fence crosses a path that must once have run the length of the hill. At the top rung an elderly shepherd has propped a broken crutch.'],
  plotYard:['The boundary tree','A row of nails in the old pear tree. Some are high enough to have been put in from a ladder.']
}
export const local=c=>jobs[c.at]&&(c.at==='green'||!!c.f.parish)
export function lead(c){
  const q=c.f.parish
  if(!q)return
  if(q.ended)return q.verdict&&!q.keepsake?'Return the rest of the wool to Ellen on Brackenford Green.':undefined
  if(!q.wood)return 'Find the sleeper yard in Hartwood through the field book.'
  if(!q.fen)return 'Look in on the bottom cottages at Candle Fen.'
  if(!q.lock)return 'Meet the woman at the sluice by Orr Ferry.'
  if(!q.verdict)return 'Bring the evidence to the borough bench at Cloth Market.'
  return 'Find out who put the crutch on the High Drovers’ Road.'
}
const voices={
  field:['“You can still see rows through the water,” Merrit tells you. You can. You count thirty-three.','You see a row of potatoes the length of the room, white as a drowned hand. You get down in the ditch with Merrit. By evening you save enough for three loaves. She will speak for you.'],
  court:['Merrit draws her breath between the hard syllables. You recognise a woman who used to sell things at a distance.','There are two hundred feet of black water between the sisters. You throw your voice right across it. They hear every word of your invitation to the bench. Two for the price of one.'],
  mill:['The stairs of the cottage are built of mill paddles. They have not even had time to dry out.','All the way down the path somebody is ringing a dinner bell. You recognise the broken clapper of the old lock. It will fit the socket to the inch. You promise to take it down to the quay.'],
  chart:['A fine green line where the water has stood. At that height the pond and the old cut would have become a single body of water.','You can see the fall all the way to the ferry. You put a pin in a little paper boat and time it on the way down. Enough for the bench.'],
  siege:['A narrow gap between the new road and the bank. A platoon could take the whole structure down with three poles and a length of chain.','Merrit shows you the cellar where the children sleep. The line of mud is at their ears. You take the length of the waterlogged end of the road. You know how to break it.'],
  cell:['Somebody has torn a number plate off the front of the cottage. You know the next three steps in an eviction.','“They took my number.” Merrit shows you the mark on the door. You could make this place disappear altogether with one stroke of a pen.']
}
function contempt(c){return c.done('pack:empty')?1:0}
function district(c,q){
  return [q.names,q.tree,q.mats].filter(Boolean).length+Number(c.rank('heart')+c.trait('speech')>=4)+(q.voices||0)+Number(c.job==='oath'||c.job==='house')-contempt(c)
}
export function caseScene(c){
  const q=c.f.parish
  if(q?.breach)return 'The road is gone. You can hear the timbers knocking against one another far down the Orr. At every gate a black ribbon is tied above the latch.'
  if(q?.sale)return 'A pole in the water marks where the bottom cottages used to stand. The carrier’s colours hang from it.'
  if(c.at==='fen'&&!q?.fen&&voices[c.past])return voices[c.past][0]
  if(c.at==='market'&&q?.lock&&q.wood&&!q.verdict)return (contempt(c)?'People know which side you took on the sheep walk. A voice against you before you even begin. ':c.fame>=8?'A great many spectators. They have come to hear '+c.name+'. ':'')+'Votes for the verge · '+district(c,q)+'/2.'
  if(q?.ended&&c.at==='green'&&!q.keepsake)return 'Ellen is holding out her hand. A little ball of wool in your pocket catches on the lining.'
  if(q?.ended)return 'The boundary is settled. '+(q.verdict==='common'?'The verge is open.':'The carriers maintain the road.')
  return jobs[c.at]?.[1]
}
export function casework(c,add,s){
  const f=c.f,q=f.parish,group=jobs[c.at][0]
  const put=(id,label,msg,opts={},cb=()=>{})=>add(id,label,{group,...opts},()=>{cb();c.log(msg)})
  if(q?.breach||q?.sale)return
  if(c.at==='green'){
    if(!q){
      put('wool','Free the strand for her','“I’m Ellen Orr. My husband cut wood for a living. Now he sleeps in a box made of it.” She winds the strand round a finger. “If there’s the same fleece on both sides of a fence, does that tell you where the fence belongs?”\n\nShe wants you to take a look at the sleepers in Hartwood. The borough put in a new road from the coppice down to the river. The people at the bottom keep having to raise their doors.',{},()=>f.parish={})
      return
    }
    if(!q.names&&!q.verdict)put('names','Take down the names','Ellen counts on her knuckles. A charcoal burner. Two sisters who sold baskets in the market. A family that moved up to the pass with the last two sheep. Ellen’s own name comes at the end. She makes you write it first.',{hours:2,hint:'Earn trust for the hearing.'},()=>{q.names=true;c.xp('heart',2)})
    if(q.ended&&!q.keepsake)put('thanks','Return the rest of the wool','“There was enough here for the cuff of a sock,” Ellen says, weighing the ball in her palm. “Maybe both.” She hands you the old parish tally. The people of the fen know the marks on it.',{},()=>{
      q.keepsake=true;c.give('floraMark')
    })
    return
  }
  if(c.at==='plotYard'&&!q.tree){
    put('nails','Measure the nail holes','Maud climbs on a box to show you the first nail she put in herself. “High water. I was eight. That one’s the year Otter was born.” The last three are above her head. You take a rubbing of each.',{disabled:why(!c.done('plot:first'),'Bring in a harvest for Maud before asking.'),hint:'An independent record of the floods.'},()=>{q.tree=true;c.xp('lore',2)})
  }
  if(c.at==='woods'){
    if(!q.wood){
      put('sleepers','Lift a sleeper','A flat face of dry earth underneath. The new road runs across an old drain. A young man in a clean shirt looks over your shoulder. “My father put the road up. I told him this would happen.”\n\nHe gives his name as Corin and asks you to leave it out of your notes. You put down the width of the beam. At the other end of it the wood bears the same mark as Ellen’s wedding band.',{hours:2},()=>q.wood=true)
    }else if(!q.drain){
      put('drainage','Survey a way under the road','A fall of three inches in ten feet. Enough for the water to find its way through without taking the road with it. Corin starts digging before you finish describing the grade.',{
        cost:c.rank('craft')>=3||c.trait('dig')>=2?{}:{wood:2,iron:1},hours:3,hint:'Plan a culvert for the hearing. Skilled diggers need no shoring.'},()=>{
        q.drain=true;s.work.leat=true;save(c,s);c.xp('craft',3)
      })
    }
  }
  if(c.at==='fen'){
    if(!q.fen)put('sill','Take tea on the doorstep','Merrit brings the kettle out. The socks, she says, belong to her sister. There used to be a stone between the houses where they sat in the evening and talked over their work. She points. A high spot on the water.\n\n“We know how to live on water. The thing is it used to go away again.” She sends you down to the ferry to talk to her sister.'+(voices[c.past]?'\n\n'+voices[c.past][1]:''),{},()=>{
      q.fen=true
      if(c.past==='court')q.voices=2
      if(c.past==='field'){c.give('bread',3);q.voices=1}
      if(c.past==='mill')q.clapper=true
      if(c.past==='chart'){q.lock=true;c.xp('lore',2)}
    })
    if(q.fen&&!q.mats)put('mats','Make a walkway between the cottages','On the first crossing the mat bows low enough to leave a wet mark on the hem of Merrit’s skirt. She laughs as she comes ashore. A few minutes later you hear them already hard at it on the other side of the wall.',{
      cost:{floraRush:2,floraReed:2},hours:3,hint:'Lay a permanent cart track at Candle Fen and earn the sisters’ trust.'},()=>{
        q.mats=true;s.work.road=true;save(c,s);c.xp('heart',2)
      })
  }
  if(c.at==='quay'&&q.fen&&!q.lock){
    const end=()=>{q.lock=true;c.xp('lore',2)}
    if(q.clapper||c.job==='palm'||c.job==='ford')put('turn','Slip the wheel off the spindle','One tap below the rim with a piece of brass and you can turn the sluice without a key. Merrit’s sister has brought a sack. The fish come through in a solid silver sheet.',{hours:1,hint:'Time the flow and take four fish.'},()=>{end();c.give('fish',4)})
    put('key','Fetch the six keyholders','An afternoon wasted in queues, then one quarter turn. The water races down for an hour. The gates at the end of the quarter are dry before the sill clears. You take down the time and ask each of the six to sign.',{hours:5,hint:'Get the borough record.'},end)
    put('float','Measure the flow with floats','A little fleet of sticks races down the high channel. The old channel hardly shifts. Merrit’s sister grins. “Put that in their book.” When she twists her wrist to take your hand you can see the scars from six years of hauling on the rope.',{
      disabled:why(c.rank('lore')<3&&c.trait('focus')<2,'Lore 3 or focus 2.'),hint:'Get the borough record in one hour.'},end)
  }
  if(c.at==='market'&&q.lock&&q.wood&&!q.verdict){
    const trust=district(c,q)
    if(c.past==='cell'||c.job==='salt'||c.job==='barter')put('sale','Sell the bottom cottages on paper',
      'Every figure correct, every seal in place. There is even a paragraph allowing an officer of the borough to remove a person by force. Merrit reads it from the bottom up. “He’ll have to,” she says.\n\nThe commissioners sell the cottages for the stone. The price you get is for the signatures. One woman sleeps in a punt until winter. You never learn which one.',{
      hint:'Permanent. Take 32 coin. The fen becomes a private cart road. Lose the women, both verdicts and the tally.'},()=>{
      q.sale=q.ended=true;c.mark('sale','Put the bottom cottages under the hammer');c.give('coin',32)
      const bank=read(c,'fen');bank.work.road=true;bank.offer=bank.warrant=true;save(c,bank,'fen')
    })
    if(c.past==='siege'||c.job==='edge'||contempt(c))put('breach','Break the road at the low end',
      'The first pole sticks in the mud. You take the chain twice round the end of the second one, get your shoulder under the third and walk it out over the road. On the count of four the water breaks through.\n\nA driver goes with it. Both his boots are found. In the cottages the mud draws back as far as the old stone. In Hartwood they stack what is left of the road and nobody stops you from taking your share.',{
      hint:'Permanent. A death. Drain the fen two steps. Lose its cart access, both verdicts and the tally. Take twelve wood and four iron.',hours:5},()=>{
      q.breach=q.ended=true;c.mark('breach','Brought the road down on a driver');c.give('wood',12);c.give('iron',4)
      const bank=read(c,'fen');bank.water=Math.max(0,bank.water-2);delete bank.work.road;bank.broken=true;bank.offer=true;bank.warrant=false;f.sites.fen=bank
    })
    const end=k=>()=>{
      q.verdict=k;c.xp('heart',3)
      c.mark(k,k==='common'?'Kept the verges open':'Bound the carriers to maintain the drains')
    }
    put('common','Win a right to glean','You ask each family to stand and tell the clerk where the old path ran. He writes until he runs out of forms. Corin takes down the fence before the judgement has been read aloud.\n\nAt the bottom of the hall a man in a borrowed coat stands with a crutch under one arm. You recognise the parish mark on the handle. He is on his way up to the pass.',{disabled:why(trust<2,'Earn two voices. Take names, help at the fen, visit Maud or bring Heart and Speech totalling four.'),hint:'Permanent. Hand harvests leave one extra natural unit in your basket on rich ground.'},end('common'))
    put('carriers','Put the cost on the hauliers','The carriers may keep the road if they keep the drains clear. The foreman sends a boy to write new prices on the board outside. The sisters take the front bench to watch him do it.\n\nA man with a parish crutch is still trying to get in through the door as they close it. He calls out that he will see you on the pass.',{disabled:why(!q.drain,'Survey the culvert in Hartwood.'),hint:'Permanent. Heavy cutting takes only one soil, none on a mulched holding.'},end('carriers'))
  }
  if(c.at==='pass'&&q.verdict&&!q.ended){
    if(!q.son)put('son','Mend the crutch','You bind the split end in a strip of hide. The man tries it with his full weight. “Corin’s father,” he says, offering a hand. “Stepfather. Helped bury the other one.”\n\nHe had meant to tell the court that the boy’s father had offered to pay for the old drain with his last winter’s wages. “I brought the money. I wasn’t sure they’d let me give it back.”',{cost:c.rank('craft')>=3?{}:{floraHide:1}},()=>{q.son=true;c.xp('craft',2)})
    else{
      const resolve=()=>{q.ended=true;c.mark('drain','Put the last winter’s wages to use')}
      put('widow','Take the wages to Ellen','Ellen counts it once. “He’d be furious,” she says. She counts it again. Before the week is out she has let the back room to one of the bundle makers from the fen. There is money now for an apprentice.',{hint:'Ellen pays you 12 coin for the survey.'},()=>{resolve();c.give('coin',12)})
      put('shared','Endow the path instead','He puts the coins into the hand of each shepherd in turn. Every man and woman promises a day’s work in spring. By nightfall there is a gate in the fence big enough for a man on a crutch.',{hint:'The shepherds shelter two holdings. Roofs in Hartwood and on the pass.'},()=>{
        resolve()
        // The woodland visit is required, but it need not have included a saved investment.
        s.work.roof=true;save(c,s)
        const wood=read(c,'woods');wood.work.roof=true;save(c,wood,'woods')
      })
    }
  }
}
