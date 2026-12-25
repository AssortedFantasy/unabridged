// Three longitudinal cases. Players can tell individuals apart by the story
// of their bodies. The decisions change the
// way subsequent migrations work. A failed identification is recoverable.
import {cap} from './bands.mjs'
import {voice} from './stations.mjs'

export const gifts={
  huntDrop:{name:'Foster bottle',desc:'A horn bottle worn inside the coat. The cork has a little wooden finger for a handle.',slot:'tool',tags:'horn tool',traits:{heart:2,warmth:1},value:23},
  huntWorn:{name:'King’s cheek strap',desc:'The soft inside of the leather bears five old household marks under the royal stamp.',slot:'charm',tags:'leather record',traits:{lore:1,speech:2},value:22},
  huntStar:{name:'Low water chime',desc:'A gap in the rim gives two notes, one just below the other. Carried on the hand until the last swimmer is ashore.',slot:'offhand',tags:'bronze metal',traits:{sail:2,sight:2},value:23},
  huntWrit:{name:'Red hauling strap',desc:'A broad strap cut from the tilt of a cart. Twelve knots darkened by the river.',slot:'back',tags:'cloth fiber rope tool',traits:{haul:3,rain:2},value:30}
}
const files=[
  {
    title:'Mother at the latch',item:'huntDrop',
    begin:'Shale has two white calves of the same size. One of them is taking milk from a cow called Birchen. The drover Wren says Birchen’s only calf died in the snow. The owner wants a second fee if this one is hers. Wren has been feeding somebody out of a horn and will not say who.',
    mark:'Birchen has lost the outside half of her right ear. The tip of the near forehoof grows inwards. In the softest ground she prints a comma pointing at her left foot. At rest she puts the weight of the raised hoof on the other leg.',
    tests:[
      ['Look for a row of comma prints','The comma turns across the straight prints of a much smaller animal. Birchen has gone round in a circle and come up on its blind side. The little nose goes straight to the udder.'],
      ['Choose the cow with a white head','The white hair is loose winter coat. It comes away on a thorn as she passes.'],
      ['Choose the cow with the torn left ear','The notches are on the wrong side. Sidra draws a head facing towards you and has you label the ears.']
    ],
    study:'A second calf steps in to suck. Birchen butts it away with her muzzle. Wren takes out the horn and the rejected calf turns at the small squeak of the stopper. You can still see the red string of the dead calf’s collar tied about the accepted calf’s neck.',
    proof:'The collar carries a smell from the foster pen. After you take it off, the cow accepts the little one again. You wait by the gate for the owner. “You bought the whole calf,” he says. “What you didn’t pay for was the milk.”',
    options:[
      ['Offer double nursing wages','Adopt the foster pen as part of the working camp. Shale gains two extra young each new year. Two camp crew members.',
        'Wren takes the money home and hires another woman for the late shift. Between them they put the two white calves under one roof. Birchen stops at the latch each night to put her head over the door and inspect both.',{coin:6},'camp'],
      ['Record the bond in the field book','Stand on the cow’s own choice. Shale loses one fear on each arrival. Two field crew members.',
        'You write “dam by acceptance” in the blank. The owner leaves with the pen. A few days later you see him following the second calf with the bottle in his big fist. He has wrapped it in a clean woollen sock.',{},'field']
    ]
  },
  {
    title:'The five cuts',item:'huntWorn',
    begin:'Five of the Russet cattle have old harness marks. A man from the Keep calls them escaped draft oxen. He has brought the strap from the royal store. Sidra asks if you will undertake to find the same five again on the road.',
    mark:'At a distance the heads look alike. At close quarters one jaw has a little downward slope on the right. There is an old wear hollow in the flat teeth of the lower jaw. A broad leather strap has hung loose over it. The last visible hairs under the strap are silver.',
    tests:[
      ['Choose the animal with the tight red groove','A new welt. The teamster admits he had this one in a cart two days ago.'],
      ['Feel under the left cheek','Your fingers come up clean. This is an animal that has never worn a headstall.'],
      ['Check the pale patch under the low cheek','A very old callus under the jaw. The buckle lines up with it when the strap is let out to the last hole. Sidra smells the leather and asks to see the back of the plate.']
    ],
    study:'Under the plate are five short cuts with rounded ends. Each has a little variation. The same marks appear on five houses in a drawing of the old winter ground. The plate went on over the cuts. These animals were put into royal harness after they were broken to work.',
    proof:'The oldest living teamster comes up with you. He has five fingers missing from two hands. He shows where he would have held the knife between his knees to cut the mark of each house. “We lent him the beasts for one hard winter. We fed his men for two.”',
    options:[
      ['Return the headstall to the five houses','The house teams will lead Russet down any road you choose without a trust check. Two road crew members.',
        'The teamster sends his son from house to house. Each sends something to hold the other four to the bargain. A little sack of buckles and a spoon come back to the camp in the evening.',{},'road'],
      ['Pay off the old transport warrant','Put the team on a wage. Every Russet departure pays you one coin. Two camp crew members.',
        'You put your own coin on the table. “For the loan of five pairs of shoulders,” says the clerk. Then, rather quietly, he adds “and for the hands.” The teamster carries the receipt home between the leaves of his hat.',{coin:5},'camp']
    ]
  },
  {
    title:'The cow from the wreck',item:'huntStar',
    begin:'White Lip was brought ashore on a raft after a cattle ship went down. The boatman’s son wants to take her back into service. “She’ll go in at the first bell. My father could get a whole line of cattle aboard on the strength of that cow.”',
    mark:'A long horn curves down and forward like the hook on a boat pole. At its base is a deep ring in the growth, just below a chip. Above the ring the horn is split into two short points. Her lower lip is white only on the inside.',
    tests:[
      ['Count the white muzzles','Salt, mostly. A cow licks her own nose, leaving it pink and whole.'],
      ['Look for the fork above a deep ring','One point goes through a loop of loose line. She tips her head down and backs out of the loop without a sound. Both points carry old black marks from the tar.'],
      ['Look for a chipped tip alone','A bull shakes his head impatiently. Two bright new splinters are still hanging from the tip.']
    ],
    study:'The boatman’s son rings his little bell. White Lip walks up to the lip of the water and stops. The animals coming after her have all stopped too. The boy says his father never needed another signal.',
    proof:'You hear a second note, very low down in the bronze. The boatman’s widow is standing on the other bank with the other half of the pair. White Lip steps into the water before you can even turn your head. The widow says she has never been entered on the crew list.',
    options:[
      ['Give the widow the landing contract','The landing women mark the crossing. Surf gets two extra help at all fords and strands. Two road crew members.',
        'She sits on the piling and writes the names of her shore party. Her son waits at the bottom with his hat off. She writes his name down last and gives him the heavier bell.',{},'road'],
      ['Refuse the cattle shipment','Compensate the family in full. Surf starts each passage with maximum reserves. Two field crew members.',
        'The widow hangs the bells either side of her gate. Sometimes the wind plays one and then the other, and every cow in the bottom meadow lifts her head.',{coin:6},'field']
    ]
  }
]
const which=p=>p.jobs[p.pick]
export function title(p){return files[p.pick].title}
export function report(c,p,b){
  const d=files[b.i],state=which(p)
  if(!state)return d.begin+'\n\nStart a record after one observation here.'
  if(state.settled)return d.options[state.side][2]
  if(state.proof)return d.proof
  if(state.found)return d.study+'\n\nReturn after another field watch with this band. You will need their trust, a high Heart rank or help from a drover.'
  return d.mark+'\n\nFind this animal at another stop. First recorded at '+c.place(state.place).name+'.'
}
export function testimony(c,add,p,b){
  const d=files[b.i],state=which(p),watched=b.issue.watch
  if(!state){
    add('startcase','Describe the animal',{hours:2,disabled:!watched?'Read a sign at this halt first':'',hint:'Make a field sketch to recognise this animal later.'},()=>{
      p.jobs[b.i]={place:b.at,seen:b.studies,tries:0}
      c.xp('lore');c.log(d.mark)
    })
    return
  }
  if(state.settled){
    add('story','Retell the case',{hours:0},()=>c.log([d.begin,d.mark,d.study,d.proof,d.options[state.side][2]].join('\n\n')))
    return
  }
  if(!state.found){
    for(const [i,[label,text]]of d.tests.entries())add('id'+i,label,{hours:c.rank('lore')>=3||c.trait('sight')>=2?1:2,group:'Re-identify',
      disabled:state.place===b.at?'Move with the band to another stop':'',hint:state.tries>=2&&[0,2,1][b.i]===i?'Sidra points to this sign.':'Compare with the original description.'},()=>{
      if([0,2,1][b.i]===i){
        state.found=b.at;state.seen=b.studies;c.xp('lore',2)
        c.log(text+'\n\n'+d.study)
      }else{state.tries++;c.log(text)}
    })
    return
  }
  if(!state.proof){
    const friendly=b.trust>=1||c.rank('heart')+c.trait('speech')>=4
    add('listen','Hear the people who knew it',{hours:2,cost:friendly?{}:{coin:2},
      disabled:b.studies<=state.seen?'Record another field watch with this band':'',hint:friendly?'They will speak to you.':'Pay two coin for an introduction.'},()=>{
      state.proof=true;c.xp('heart',2);c.log(d.proof)
    })
    return
  }
  for(const [i,[label,hint,text,cost,party]]of d.options.entries())add('family'+i,label,{hours:2,hint,cost,group:'Settle the case'},()=>{
    state.settled=true;state.side=i
    b.trust=cap(b.trust+2,5,-3)
    c.mark('kin'+b.i,d.title);c.give(d.item)
    voice(p,party,2);c.xp('heart',2)
    c.log(text+' You keep the '+c.item(d.item).name+'.')
    if(files.every((_,j)=>p.jobs[j]?.settled))c.mark('families','Spoke for all three households of the road')
  })
}

