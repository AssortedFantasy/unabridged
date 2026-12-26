// The signal field set has two sockets. Snapshot its occupants at
// launch so a visit back to the barge cannot refresh their powers.
// orbit:walk<id> opens the respective walk at signalTown.
import {river} from './rapids.mjs'
import {opt} from './common.mjs'
const visitors={
  pool:['Gannet',1,'Dive · row the highest die twice',
    'Gannet takes a running jump. He comes up so far ahead of you that you have to run along the bank to catch him.',
    'There is a swan without a band. She puts her head under the water to get a better look at Gannet. Behind the down on her breast you see the little dimple where a leg would fit. The boy tries it on. He comes up walking.'],
  post:['Pim',4,'Deliver the next two knocks',
    'Pim tears a stamp in two and posts a letter to the other end of the boat.',
    '“What’s in the parcel?” The customs girl is holding a package addressed in Pim’s own hand. Inside is a pair of very large feet wrapped in oiled paper. He recognises the smell immediately. “My brother sent them. I would have used string.”'],
  film:['Lo',9,'Print a duplicate · refresh all spent dice at 3',
    'Lo winds the film back a few inches. Three white spots appear where each die used to be.',
    'One of the sleepwalkers is dreaming a film about a woman in a jar. Lo steps into the frame in his place and carefully sets the jar down in the long grass. From here she can see the backs of his eyelids.'],
  tank:['Sen',7,'Rivet · turn current shield into distance too',
    'Sen sets the last rivet flush with her thumb. You can go a long way on a hull like that.',
    'Sen blows across the water until a skin forms on top. “Now then.” She takes the skin by the two corners and pours herself in. There is just enough of her to make a very short person.'],
  cells:['Quince',2,'Stand down · keep 8 shield this round',
    'Quince reads out the sentence in a very firm voice. The river sits down.',
    '“Here I am,” says the tin soldier, taking his head off. Quince thanks him for the loan of his boots. He holds out a hand for her to steady herself on as she tries them. “I won’t be needing them,” he says. “I’ve finished.”'],
  crater:['Moss',5,'Call home · repair 6 hull',
    'Moss lifts the boat onto his knee. When he puts it back the seam is closed.',
    'Auntie Throat stands in the doorway with her hands on her hips. “You’re the one that left your boy at school.” Moss hangs his head. “Well, now you can go and get him.” She passes him a coat with legs in it.'],
  box:['Aunt Bell',0,'Ring twice · answer one knock and turn each unspent die to 6',
    'A telephone rings in the bottom of the boat. Little dots come out of the earpiece and land on the dice.',
    'A hand empties the blue cup onto the bank. A tiny woman in good boots climbs out and shakes the tea from the hem of her dress. “Funny,” says Bell. “I remember paying for those boots and I don’t remember ever wearing them.”'],
  station:['Ivo',11,'Put up a hand · stop the blow and answer one knock',
    'Between two fingers a narrow beam of white light. The river falls perfectly still.',
    'There is a man on the upper deck with a black hand. He sees the hand on the other side of the glass and opens the door without a word. In the cabin mirror you see one man instead of two.']
}
export function boarding(c){
  return (c.state.flags.signal?.ears||[]).filter(k=>Object.hasOwn(visitors,k))
}
export function manifest(c,ids){
  return ids.map(k=>{
    const [name,i,power]=visitors[k]
    const title=river[i][0]
    return name+' · '+power+(c.done('orbit:walk'+k)?'':' · meet '+title+' on voyage '+(1+Math.floor(i/6)))
  }).join('\n')
}
export function signalHelp(c,s,add,finish,shield){
  const group='Passengers'
  for(const k of s.guests||[]){
    const [name,i,hint,line,meeting]=visitors[k]
    if(s.enemy===i&&!c.done('orbit:walk'+k))opt(c,add,'walk'+k,'Put '+name+' ashore',()=>{
      c.log(meeting+'\n\nBack on the boat, a tiny pair of footprints. If you get a chance, take '+name+' walking on Vanishing Street.')
      c.mark('walk'+k,'Found a way for '+name+' to come ashore')
      finish()
    },{group,hint:'Once. Win this reach by talking. They keep their place in the wireless.'})
    if(s.used.includes(k))continue
    opt(c,add,'voice'+k,name+' · '+hint,()=>{
      s.used.push(k)
      switch(k){
        case 'pool':s.miles+=2*Math.max(...s.dice);break
        case 'post':s.heard+=2;s.talked=true;break
        case 'film':s.dice=s.dice.map(d=>d||3);break
        case 'tank':s.miles+=s.block;break
        case 'cells':shield(s,8);break
        case 'crater':s.hull=Math.min(s.max,s.hull+6);break
        case 'box':s.heard++;s.talked=true;s.dice=s.dice.map(d=>d?6:0);break
        case 'station':s.heard++;s.talked=true;s.still=true;shield(s,12);break
      }
      c.log(line)
      if(s.heard>=river[s.enemy][2].length)finish()
      else if(s.miles>=river[s.enemy][1])finish(false)
    },{group,hint:'Once per voyage.',disabled:k==='film'&&!s.dice.includes(0)?'Spend a die first.':k==='tank'&&!s.block?'Brace first.':k==='crater'&&s.hull===s.max?'Hull is full.':''})
  }
}
