import {report} from './stretcher.mjs'
import {beasts} from './beasts.mjs'
import {clans,favour,standings} from './roads.mjs'
import {record} from './schools.mjs'
import {settle} from './origins.mjs'

const saga=[
  ['inker','market','The roll of those to be eaten',
    'The list is printed on the inside of a flayed horse. Each night for a month another name is to be fed to the road. At the bottom of the list you find your own. A man named Sef signs for the bodies. He has a room behind the Cloth Market.',
    'Sef has been counting the dead in groups of fifty. Two cuts across the margin mean the offering was refused. Seven hundred names in the last twenty years. Only four refusals. All four were taken to a woman at the gate of the old keep.',
    'A scattering of old arrowheads leads to the back of Sef’s stall.'],
  ['jar','ruin','The woman at the gate',
    'Mother Pot keeps the souls of four men the road would not take. A mouth is pressed against the inside of the copper and is trying to tell you where to cut.',
    'The jar tears down the side. Four men in the uniform of a kingdom long since swept away climb out, shoulder to shoulder. The first one kneels. The other three have to help him up. “There is a ford,” he says, “held by a rider who has lived a hundred lives on one stolen breath.”',
    'You smell the hot copper of the soul jar.'],
  ['gate','quay','Where the bridges went',
    'At low water you find the ends of seven bridges, each sawn through in the same place. A mounted figure watches you from the opposite bank. When you step out into the current he starts across on the water.',
    'The spurs hit the water. With the first splash the seven bridges come up one by one, all their lamps still lit, every lost cart and market woman exactly as they were on the night they fell. There is a young woman in the very first cart. She has blood on her hands and a satchel of silver dies.',
    'Look for a horse without a reflection.'],
  ['maker','mine','A coin for the ferryman',
    'The girl has gone underground at Copper Delve. She used to cut the faces of the offered men into a little silver coin before the horse came for them. The old road takes its tally from those coins.',
    'The girl drops the last die down the shaft. You hear it hit iron. You hear the iron stand up. Every man in the mine goes running for daylight. You are the only one still looking down when the hand comes out of the pit.',
    'Behind the big mint press somebody is burning a hundred portraits.'],
  ['bailiff','pass','The lord of the arrears',
    'The empty harness goes over the pass with a hundred chains streaming behind it. Caught by the neck in the last of them is the little brass knocker from the gate of your childhood home.',
    'Blow after blow. The sky goes the colour of tin. The giant falls on its back across the pass, and you go down with it, driving the ruined visor deep into the earth. There is a moment in which the entire mountain hangs by a single link. You strike the link.\n\nA sound like an army drawing breath. Every chain in the valley snaps. The bare road turns its white belly to the sky.',
    'The line of broken mileposts points east.'],
  ['road','green','A mile of teeth',
    'They have got the children out of Brackenford. The tower is on its side. The green is an open mouth and down in the dark of it a thousand hands are reaching up. Someone has driven a sword into the first tooth for you to stand on.',
    '',
    'The old road has come to collect. Climb into its mouth.'],
]
export const storyDefaults=()=>({hunt:'',at:'',tip:'',index:0,known:false,freed:0,choice:''})
export function storyLead(c){
  const s=c.f.story
  if(s.hunt) return saga[s.index][2]+' · '+beasts[s.hunt].name+' at '+c.place(s.at).name+'.'
  if(s.index===saga.length) return ''
  return s.index?'The next blood trail is ready at the Road Ward.':''
}
export function nextStory(c,add){
  const f=c.f,s=f.story
  if(s.index>=saga.length||s.hunt) return
  const [id,at,title,text,,tip]=saga[s.index]
  add('blood',title,{group:'The blood road',hint:'Track '+beasts[id].name+' to '+c.place(at).name+'.'+(s.index===0?' Begin the six blood trails.':''),
    disabled:f.wins<2?'Win any two road fights.':''},()=>{
    s.hunt=id;s.at=at;s.tip=tip
    c.log(text+' Seek the trail at '+c.place(at).name+'.')
  })
}
export function endRoad(c,b,kind){
  const f=c.f,s=f.story
  s.index++
  s.hunt=''
  s.choice=kind
  c.give('steelFang')
  c.give('coin',65)
  c.xp('blade',4)
  c.mark('road','Tore the hunger out of the old road')
  const name=c.name||'Wayfarer'
  if(kind==='raise'){
    c.mark('raise','Brought the lost host out of the earth')
    c.give('steelVow')
    f.honour+=6
    c.log('You plant a foot against each jaw and reach into the dark. The first hand closes round yours. Behind it, hand to hand, a chain of human beings stretches farther down than the roots of the mountains.\n\nYou pull.\n\nThe ground leaps. The road comes out of the earth along its whole length from the pass to the sea, teeth flying into the sky like a flock of white birds. Out of the wound come the lost, by tens, by hundreds, by tens of thousands. They are carrying you on their shoulders.\n\nFor the length of a summer afternoon there is only one sound in the valley. Your name. '+name+'. '+name+'. '+name+'.')
  }else if(kind==='ride'){
    c.mark('ride','Took the living road for a mount')
    c.give('steelRein')
    f.infamy+=6
    c.log('You drive the spurs into the white palate. The beast rises. The village falls away beneath you, then the river, then the whole green country cut into little pieces by the walls of men. You laugh and turn it west.\n\nBy the time the sun sets you have put the fear of your name into every fort on the Orr. In the dark below the saddle the dead beat their fists against the bone. You can call the road at the Ward.')
  }else{
    c.mark('sever','Cut the road in half with a single stroke')
    c.give('steelDivide')
    c.log('You see the single cord of muscle holding the jaw shut. Your weapon goes through it like fire through a sail.\n\nFrom one end of the country to the other every milestone splits clean in two. There is a flash of hard white light. When you open your eyes you are standing on the roof of the Fox and Firkin, holding a tooth the length of a man.\n\nBelow, the people of Brackenford draw back to give you room to jump. They catch you before your boots touch the ground.')
  }
  c.log('The Road Ward lays sixty-five gold pieces at your feet.')
}
function advance(c,b){
  const f=c.f,s=f.story
  if(s.hunt!==b.id||s.at!==b.at) return
  if(b.resolution==='spare') s.freed++
  f.honour++
  c.give('coin',10)
  c.log(saga[s.index][4]+' The next trail is at the Road Ward.')
  s.index++
  s.hunt=''
  if(s.index===5) c.mark('bailiff','Broke the last chain at High Drovers’ Road')
}
const writs=[
  ['hauler','coast','A woman with a cut purse and a length of anchor chain. The dockers want their winter pay back.'],
  ['giant','fell','They found the animal bells in the shepherd’s gut. The smaller bells are still ringing.'],
  ['drought','sun','Bring back the heat trapped in the man who has been melting the road.'],
  ['stag','frost','The deer of the first snow has taken another child under the ice.'],
  ['band','rim','Steal the blue lens before the judge can condemn another sailor to salvage.'],
  ['elk','glass','Somebody has been putting little machines inside the hides of the dead.'],
  ['worm','jade','The terrace is moving under the weight of a house-long worm.'],
  ['oar','under','The boats have stopped for want of passengers willing to go first.'],
  ['moth','ink','Catch the shadow that ate the ink off the faces of the drowned.'],
  ['wyvern','sky','A length of bright brass shows above the clouds. Watch which way it turns.'],
]
export function contracts(c,add){
  const f=c.f
  if(f.writ?.done){
    const {id,mercy,disabled}=f.writ
    const n=12+Math.floor(beasts[id].hp/4)
    function file(){
      f.bounties++
      f.writ=null
      if(f.bounties===5){c.give('steelStep');c.mark('finder','Collected five trail bounties')}
    }
    add('collect','Collect the trail money',{group:'Bounty',hint:'Take '+n+' coins for your proof.'},()=>{
      c.give('coin',n)
      file()
      c.log('The hunter who wrote the warrant looks your proof over twice. “I’d have doubled it,” he says. He pays '+n+' coins.')
    })
    if(mercy&&disabled)for(const [k,label] of Object.entries(clans)){
      add('lesson'+k,'Teach the '+label,{group:'Bounty',hint:'Give up the '+n+' coins. Demonstrate how to disable '+disabled+' and spare the quarry. Gain 3 standing and close the warrant.'},()=>{
        favour(c,k,3)
        file()
        c.log('You chalk the outline of your quarry on the floor. A recruit settles inside it, volunteering to play the part of the '+disabled.toLowerCase()+'. By evening everyone can make him drop his chalk. He goes home with all his fingers. '+standings(f)+'.')
      })
    }
    return
  }
  if(f.writ){
    add('cancel','Release the bounty',{group:'Bounty',hint:'Leave this trail for another hunter.'},()=>{
      f.writ=null
      c.log('You pin the warrant up again.')
    })
    return
  }
  for(let n=0;n<3;n++){
    const i=(c.day+2*f.bounties+n)%writs.length
    const [id,at,reason]=writs[i]
    add('writ'+i,beasts[id].name+' · '+c.place(at).name,{group:'Bounties · take one',hint:reason},()=>{
      f.writ={id,at,reason,done:false}
      c.log(reason+' Look for road trouble at '+c.place(at).name+'. Disable a part and let the quarry live to teach a faction in place of collecting the money.')
    })
  }
}
function kept(o,b,k){
  return o==='clean'&&!b.cast||o==='mercy'&&(k==='spare'||k==='raise')||o==='alone'&&b.startKind==='hand'&&!b.armed
}
export function vowHint(f,b,k){
  if(!f.oath||b.max<18)return ''
  return kept(f.oath,b,k)?' Keeps your vow (+8 coin, +2 honour).':' Breaks your vow (−2 honour, +1 infamy).'
}
function stamp(c,b,k){
  const f=c.f,e=beasts[b.id]
  b.resolution=k
  f.wins++
  f.victories[b.id]=(f.victories[b.id]||0)+1
  record(c,b.used,b)
  c.xp(b.cast>1?'lore':'blade',b.max>=25?3:2)
  c.mark('first','Won a fight on the old roads')
  if(b.id==='revenant'&&f.grave?.at===b.at){
    c.give('coin',f.grave.coins)
    c.log('Your double folds up like a wet cloak. Out of a pocket roll '+f.grave.coins+' of your own coins.')
    f.grave=null
    if(c.mark('return','Faced the shape of a former death')){
      c.give('steelWake')
      c.log('You wrench a root up out of your own grave. Tonight when the dead ask for directions they will ask you.')
    }
  }
  if(f.writ?.id===b.id&&f.writ.at===b.at&&!f.writ.done){
    f.writ.done=true
    f.writ.mercy=k==='spare'
    f.writ.disabled=b.parts.find(p=>!p.hp)?.name||''
    c.log('Enough proof for the bounty. Return to the post.')
  }
  if(f.oath&&b.max>=18){
    const o=f.oath
    if(kept(o,b,k)){
      c.give('coin',8)
      f.honour+=2
      f.kept++
      c.log('You have kept your word. Eight coins of oath money, and the right to tie another knot in the white cord.')
      if(f.kept===3){c.give('steelVow');c.mark('word','Kept three battle vows')}
    }else{
      f.honour-=2
      f.infamy++
      c.log('You cut the oath cord and let the pieces fall. Word will travel.')
    }
    f.oath=''
  }
  if(f.honour>=8&&c.mark('mercy','Honoured along the Orr')) c.give('steelVow')
  if(f.infamy>=6&&c.mark('terror','Made the river road afraid')) c.give('steelMask')
  settle(c,b)
  if(b.id!=='road') advance(c,b)
  if(e.clan) c.log(standings(f)+'.')
}
export function result(c,b,k){
  if(b.rescue)report(c,b,k)
  const f=c.f,e=beasts[b.id],prize=c.item(e.reward).name
  if(b.id==='road'){
    stamp(c,b,k)
    endRoad(c,b,k)
  }else{
    const surrendered=b.nerve<=0&&b.hp>0
    if(k==='spare'){
      f.honour+=Number(b.max>=18||!f.victories[b.id])*2
      favour(c,e.clan,2)
      if(surrendered){c.give(e.reward);c.log('The enemy leaves '+prize+' behind.')}
      c.xp('heart',2)
      c.log('You lower your weapon. The silence lasts until you hear the first step away from you. Then a second. They will tell this one differently on the far bank.')
    }else if(k==='take'){
      f.honour++
      favour(c,e.clan,-1)
      c.give('coin',5)
      c.give(e.reward)
      c.log('You bind the prisoner and take '+prize+'. Five coins for a living captive.')
    }else{
      const money=Math.max(1,Math.floor(b.max/5))
      c.give('coin',money)
      c.give(e.reward)
      favour(c,e.clan,-2)
      if(surrendered||e.clan) {f.honour--;f.infamy+=2}
      c.log('It is the last blow. You take '+prize+' and '+money+' coin'+(money===1?'':'s')+'. The sound of the stroke goes with you a long way.')
    }
    stamp(c,b,k)
  }
  f.bout=null
  f.screen=''
  c.move(b.at)
}
const pledges={
  clean:['Swear to use no magic','Win without casting a prepared spell.'],
  mercy:['Swear to spare','Choose mercy after the next victory.'],
  alone:['Swear to fight bare','Start bare-handed. Stay unarmed throughout.'],
}
export function vowName(f,b){
  if(!f.oath)return ''
  const name='Vow · '+pledges[f.oath][1]
  if(!b)return name
  if(b.max<18)return name+' Waiting for a foe with 18+ life.'
  if(f.oath!=='mercy'&&!kept(f.oath,b,''))return name+' Already broken.'
  return name
}
export function oath(c,add){
  const f=c.f
  if(f.oath) return
  for(const [k,[label,hint]] of Object.entries(pledges)) add('vow'+k,label,{group:'One battle vow',hours:0,hint:hint+' Next foe with at least 18 life. Keep it for eight coin and two honour. Breaking it costs two honour and one infamy.'+
    (k==='mercy'&&f.story.index===5?' Against the road itself, rescue the captives. Requires two captors spared, honour 6 or heart 5.':'')},()=>{
    f.oath=k
    c.log('You tie the cord above your elbow. '+hint)
  })
}
export function faction(c,add){
  const f=c.f
  for(const [k,label] of Object.entries(clans)){
    if(f.rep[k]<=-2) add('appease'+k,'Pay blood price · '+label,{group:'Enemies',cost:{coin:6},hint:'Restore two standing.'},()=>{
      favour(c,k,2)
      c.log('The leather purse comes back empty, with a small square of linen in it for safe passage.')
    })
    if(f.rep[k]>=3&&f.aid!==k) add('aid'+k,'Call in '+label,{group:'One ally',hint:'Spend two standing. '+support[k]},()=>{
      f.rep[k]-=2
      f.aid=k
      c.log('You break a marked coin and let one half go downriver. '+support[k])
    })
  }
}
export const support={blue:'Shield line. Reduce incoming harm by 2 in your next battle.',cinder:'Ambush. Begin behind the enemy with an aimed strike.',lamp:'Ritual fire. Start with full spark and a burning target.',salt:'Shore party. Trap the foe in water for three beats.'}
