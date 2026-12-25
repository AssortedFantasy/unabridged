import {chapter,friend,owned} from './company.mjs'

export const leadNico=p=>[
 'At Saint Orra’s Keep, ask about the last buttress.',
 'On the keep wall, decide what to do with the name on the stone.',
 'At the mine or the ford at the green, look for someone who remembers the last bridge.',
 'The old trestle is buried in Candle Fen. Nico says fourteen men went in with it.',
 'Read the tally on the old trestle in the fen.',
 'Leave the matter with the old men at the keep or take it to a witness in Kettle Country.',
 'At the keep give your account, or find an advocate first at the Last Court.',
 'Find Nico’s sister on the high road at the pass.',
 'Take the timbers to a river crossing. Choose Orr Ferry, the fen or the Lantern Sea.',
 'Go with Nico over the bridge where you built it.',
 'You have a friend on the High Drovers’ Road.'
][p.story]+(p.story===9?' '+({quay:'Orr Ferry.',fen:'Candle Fen.',under:'The Lantern Sea.'})[p.bridge]:'')
export function nico(c,add){
  const p=friend(c.f),here=c.at,act=chapter(c,add,'The distance between piers')
  if(!p.story&&here==='ruin'){
    act('stone','Knock on the last buttress','Nico asks you to stop the moment you hit it. He has the side of his face laid to the wall like a man listening to somebody in bed and trying to keep his end of the conversation down too. “Some of the old work in there yet.”\n\nYou find a row of names running just above the mortar. He gives the first one a rub with the heel of his hand. “That’s me. They hadn’t a great deal to choose from for the model. Forty-six men, the handsomest of us dead.”',1)
  }else if(p.story===1&&here==='ruin'){
    act('hero','Read the inscription to the end','By his extraordinary presence of mind Sergeant Nicholas Adan prevented the enemy from crossing the upper Orr and contributed in no small degree to the preservation of the keep and all in it.\n\nHe presses a finger into the last few letters. “The keep was already empty. I’d taken the last woman across it myself. She had her porridge in her apron.” He draws a little square in the dirt. “That’s how much room we had on the other side.”',2,{xp:'lore'})
    act('scrape','Offer to help him get his name off','It takes a whole afternoon. He works the cold chisel round the edge of his own name. At the end there’s a spoon-shaped hollow and a little ghost of the S in Sergeant. He sits down with his knees up round his ears. “There were people up at the pit could have done it in twenty minutes.”',2,{hours:4,hint:'Destroy the citation. Nico trusts you with the rest.',trust:2})
    if(c.done('host:bloodless')||c.done('host:peace'))act('muster','Call the old roll the way the dead do','On the third call the stones begin to talk back. Fourteen quiet responses, stopping just before they come to the name on the wall. Nico gives them his full name, number and rank. It’s a long time since he’s been able to do that.',3,{hint:'A witness from the unpaid host. Go straight to the fen.',run:()=>p.ghosts=1})
  }else if(p.story===2){
    if(here==='mine')act('deputy','Find the foreman who built the approaches','He’s at the top of the spoil heap in his Sunday suit. A good year for lead and he’ll be able to give this up. He tells Nico he doesn’t hold anything against him. To you he says, “We were nearly across. We could feel the ground under the end of the bridge.”\n\nHe still has a bit of the oak in his leg. He lets you feel it through the cloth. “Every stick and nail from here to the fen went down at once.”',3,{give:{wood:2}})
    if(here==='green')act('school','Watch the children jumping the ford','An old woman in a pair of enormous men’s boots stands ankle deep in the water, showing them exactly where to put their feet. Nico takes his hat off when he sees her. “I’d just got it to the boil,” she says. “No time to take the pot. Went through my pinny and stuck to my knees. I asked you to go back and get my man. You said you would.”\n\nHe nods. She goes back to work.',3,{xp:'heart'})
  }else if(p.story===3&&here==='fen'){
    const reed=c.tagged('reed').find(k=>!c.wears(k)&&c.items[k].value<=5)
    act('drag','Drag the channel from the bank','You catch a post and then another. He straightens your back with a hand at the belt and between you the first oak comes up out of the black water. A row of short slanting notches is visible at one end. Somebody has tried very hard to get a knife into every one of them.',4,{cost:{rope:1},give:{wood:3}})
    act('low','Wait for low water','“I don’t generally tell anyone the bit about the bagpipes,” he says, about an hour in. “When you’re at the bottom of a great lot of people all falling in at once there’s a sound like a lad trying to get the wind up in a skin. That’s the last I heard in the left one.” The sun moves across the sky. A long dark back comes out of the water.',4,{hours:c.done('fen:compact')||c.done('deep:river')?2:8,hint:'Leave the timber where it is.'})
    if(reed||c.rank('wild')>=4)act('under','Float the oak up between two reed beds','The birds hardly stir as the great beam rolls once in its bed. A cloud of black silt drifts gently up from underneath like the smoke of a house far off.',4,{xp:'wild',give:{wood:2},hint:'With reeds or Wild 4.'})
  }else if(p.story===4&&here==='fen'){
    act('measure','Measure from the first cut to the last','“Two-foot pace,” says Nico. “One man on every mark, each way. One down, one back to fetch the next. Say you’ve got a man who can’t walk. If you’ve two men available you can shift him in a sitting position.”\n\nHe walks it for you. Twice across without help. A third time he breaks into a run, jumps off and stands in the water up to his chest, coughing.\n\n“There. That’s when I gave the word. What would you have done?”',5)
    if(c.rank('craft')>=3||c.done('lists:master'))act('rule','Test the span by the bridge rule','Two more minutes under full load. You mark the limit of the old bridge in chalk and he stands on it a long while.\n\n“I had a man coming along the deck towards me,” he says. “One of theirs. He’d got a woman over his shoulders. As soon as I saw the uniform I gave the word.”',5,{hint:'Craft 3 or all seven bridge schools. Independent proof.',run:()=>p.proof=1})
  }else if(p.story===5){
    if(here==='red')act('stranger','Ask about the man in the other uniform','He’s out behind the shed with two dogs and an old, very elaborate brass spyglass on a stand. He watches you all the way up the path through it. “You’ll have to forgive me. I’m no good close up.”\n\nNico introduces himself. The man gets the spyglass lined up, looking through the wrong end. He smiles. “That’s how I remember you. Very little. Cutting me off.”\n\nThe woman he’d been carrying was his own sister. She got out. He didn’t speak to her again for seven years, thinking somebody had to be to blame.',6,{trust:2,run:()=>p.proof=1})
    if(here==='ruin')act('old','Take it to the old soldiers’ kitchen','There’s a lot of banging of tankards. Just as you think they’re going to let it go, an old archer asks for the floor. He says you’ll find the order came from farther back. In the dark of the buttery, with a very unsteady hand, he makes you a little drawing of the order of march.',6)
  }else if(p.story===6){
    if(here==='court'&&!p.law){
      const lawyer=c.done('bar:admitted')||c.done('loop:witness')
      act('law','Get an advocate to take the case','“As a general principle a corpse has no standing.” A small, dry man in a large, dry room. “As a general principle there should be no other considerations. But I should like to hear how it comes about that a man who died in defence of a bridge is required to go on paying the toll.”\n\nIt’s a good point. You have the receipts.',null,{cost:lawyer?{}:{coin:4},hint:'Defend the pensions. Free for advocates or witnesses to the payroll inquiry.'})
    }
    if(here!=='ruin')return
    act('tell','Have Nico tell it in his own words','He asks to stand with the men on his good side and the women in front where he can see their faces. He tells it all the way through and then he tells it again for the ones who were late. At the end they ask how much time he had.\n\n'+(p.proof?'You can tell them exactly. They enter the names of the fourteen as men who might have lived. They strike the sergeant’s name from the list of honours.':'“I never could measure it,” says Nico. “I’ve had a lot of it since.” The jury returns an open verdict.')+'\n\n'+(p.law?'The pensions go on.':'They’ll have to live on the subscription till the case is heard again.'),7,{mark:'Heard the evidence at Saint Orra’s',hint:'Evidence changes the verdict. An advocate protects pensions.',trust:2})
    act('chain','Lay it at the feet of the officers','The archer’s sketch passes down the line of former officers. A characteristic look passes along with it. You find the chain of command has very little weight at the bottom and none at all at the top.\n\nIn the end they agree it was everyone’s fault. Nico puts his money in with the other contributions. “I thought I’d be relieved,” he says.',7,{when:!!p.old,mark:'Shared the blame for the bridge',give:{coin:3},hint:'The old soldiers contribute to the new span.'})
    act('deaf','Let the clerk blame Nico’s hearing','“No,” he says. The clerk has already taken it down. “I heard every bloody word.” It takes him the better part of the afternoon to make them strike it out and begin again. When you get down to the gate he goes through in front and lets it come back at you.',7,{mark:'Watched a witness refuse his pardon',hint:'Strain the friendship.',trust:-3})
  }else if(p.story===7&&here==='pass'){
    act('eileen','Look for the Adans’ cottage','His sister is in the garden eating early peas standing up. She has the very same habit of rubbing the back of her neck when she’s thinking. “He can’t have the money,” she says at once. “It’s not a memorial I’m wanting. I want a bridge I can get a sow across in the rain.”\n\nHe’s laughing when he gets back to you with the bundle of stakes. “Did you know she’s had that pig since we were children? Must be the oldest thing alive.”',8,{give:{wood:3}})
  }else if(p.story===8&&['quay','fen','under'].includes(here)){
    const timber=owned(c,'hardwood','wood')
    const cost=p.law||p.chain?1:3
    act('span','Raise a new span at '+c.place(here).name,({quay:'On the little arm of the river where a boat would take the best part of an hour to turn. A way to and from school. A way back from the tavern after the ferryman’s gone to bed.',fen:'Just beyond the butter market. The new bridge will float up by itself when the eels come home.',under:'Where the dark water laps the sand there’s a little island with a cairn for the men who died on the long descent. The bridge reaches it by low water.'})[here]+'\n\nYou work till you can hardly stand, both of you, and then you go on for another hour just in case anyone should try to cross in the dark.',9,{cost:{[c.has(timber,cost)?timber:'wood']:cost},hours:c.rank('craft')>=4?3:6,xp:'craft',run:()=>p.bridge=here})
  }else if(p.story===9&&here===p.bridge){
    act('first','Walk it with him','He walks a long way in front of you at first. Then, at about the place where the old one gave, he turns round and walks back to fetch you. His hand rests lightly in yours. On the last few planks the two of you break into a run.\n\nThe pig is on the other side. She is as good as her word. Every time you come this way there is a little fresh mud on the planks.',10,{give:{boRule:1},hint:'Nico’s folding rule. Open a route back to the High Drovers’ Road.'})
  }
}
export function crossing(c,add){
  const p=friend(c.f,'nico')
  if(!p?.first||!['pass',p.bridge].includes(c.at))return
  const dest=c.at==='pass'?p.bridge:'pass'
  add('cross','Take Nico’s bridge to '+c.place(dest).name,{group:'The new span',hours:1},()=>{
    c.move(dest)
    c.log('One foot in front of the other. Someone’s been tying strips of red wool on the railing, just at the height a child can reach to.')
  })
}
