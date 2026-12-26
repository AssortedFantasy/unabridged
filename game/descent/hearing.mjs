import {holds} from './holds.mjs'
import {count,title} from './wreck.mjs'
// Witnesses are indexed by the cabin that releases them. Answer by laying out
// something recovered under a particular seal. A completed statement stays signed.
const cases=[
  [7,'Fera','“You can charge the old man with going out in bad weather, if you like. He’ll say he had to save the valley. Find me something he stood to gain.”',
    [1,7,4],
    ['“He’d seen those soundings. He’d have been hanged if he’d gone home.”',
     '“The title reverts to the Crown. That’s right. And have a look at the little fly dirt at the bottom. ‘Free disposal of tenant fixtures to assessor in lieu of commission.’ Every door, every cart, every boy bound apprentice. I was supposed to make a list.”',
     '“His salary is the same whether they shoot their whole allowance or leave it on the rack.”'],1],
  [8,'Ed','“The birds were already out when I started ringing. I could stop a man with a bell. I couldn’t make birds change direction.”',
    [8,5,3],
    ['“I had no word to stop. I’ve said so.”',
     '“Loudest bell?” His face darkens. “There’s a church in Old Gant. You can hear it in the summer. But a ship’s bell at arm’s length… Yes, I kept on. I didn’t want the people down there to think the danger was over.”',
     '“Called him Harrow, yes. Had to dust him in summer. Heavy work.”'],1],
  [10,'Pike','“I told you I put the apprentice’s coat down the chute. Neither hide nor hair of it since.”',
    [9,10,6],
    ['“The cuff. They found the cuff!” He has to take a moment. “I sold the rest to the lad. His mother gave him an enormous thing. He wanted to look like his sister. I took his penny and gave him a proper green one. Don’t charge me for it twice.”',
     '“Ink, like I said. The apprentice had it all over her.”',
     '“You think I get to go to dinner with the captain?”'],0],
  [12,'Stave','“Make a mark for me at the foot of it, will you? I ordered the flight and I blew the whistle myself.”',
    [14,2,4],
    ['“Yes. I did ask him to sign it. Signatures keep changing on you in this service.”',
     'He looks down at the neat bandages. “Couldn’t even do my buttons. Fella had to take the cork out for me. Didn’t see who took the whistle. Don’t see why some youngster ought to die for it when there’s a perfectly good old man available.”',
     '“I gave that order too. I’m in charge of a very large ship.”'],1],
  [14,'Tam','“They’re saying I meant to bring the birds down on us. It was going to be one long note. I wrote it out.”',
    [3,11,13],
    ['“Yes, that’s his card. He likes it read to him while you do his feet.”',
     '“That was the only whistle. Everybody was running about looking for it.”',
     '“My brother does those funny little threes with the flat tops. I had to show him how to do the bottom half. We thought you could bring the flock in. Then I went down and saw the chief keeper tearing the perches out. They’d made sure there was nowhere for them to land.”'],2],
  [0,'Albie','“I was just going to give it back. It was in a puddle of oil at the time. I never put my mouth anywhere near it.”',
    [0,9,11],
    ['“That’s the girl next door. You pull her hand and it opens up to show you a frog.”',
     '“I caught my sleeve getting over a fence.”',
     'Albie works a tongue into the gap in his teeth. “You have to bite awful hard. They were right above the village. Ed was ringing and ringing. I thought they’d follow the sound. I didn’t know how big they’d got.” Bess puts both hands down on the table to keep it still.'],2]
]
const deals={
 state:['Sign for a weather loss','Forty coin now. The assessor keeps his office. A free gun every flight. You can return the money and reopen the case.','The assessor calls it an act of the weather. They set a fine gun on your deck. On the way home you see him walking the limits of Old Gant, measuring for a fence.'],
 safe:['Print the order without the boy’s name','Permanent. Expose the land seizure, protect the family and take Bess’s reel on every flight.','Fera prints it on the backs of a hundred levy warrants. Captain Stave signs the lot with a thumb. By noon there are salt carts all the way to the assessor’s house and a little procession of men carrying his belongings very carefully out into the snow. The name of the person who blew the whistle never appears.'],
 stand:['Bring Albie to the hearing','Permanent. Let him speak with the full crew behind him. Earn the two-faced crown on every flight.','He has to stand on a chair to reach the rail. “We did it,” he says, and Ed stands up beside him. Then Pike. Then the diver, with a mitten hanging from a string. The assessor never gets a word in. It takes a fortnight for the clerk to finish entering their names, every one a citizen of Old Gant by order of the bench.']
}
export function courtScene(f){
  if(f.tab==='evidence')return f.proofs.slice().sort((a,b)=>a-b).slice(f.page?8:0,f.page?15:8).map(i=>title(i)+' · '+holds[i].record).join('\n\n')
  if(f.tab!=='stove')return
  if(f.witness!==-1){
    const [i,who,line,options,replies,ok]=cases[f.witness]
    return who+' · '+holds[i].name+'\n\n'+(f.signatures.includes(i)?replies[ok]:line+'\n\nPresent a seal. You can return to the cabin for missing evidence.')
  }
  return [
    'The stove has a broad iron lid. Bess has laid it out with a pile of paper and a filthy quill. “They’re after my girl for turning the flock against the ship. I’d like to know who they were meant to go after.”',
    f.signatures.length+' of 6 statements signed. The flight order is under seal in the hawk’s mouth.',
    f.deal?deals[f.deal][2]:''
  ].filter(Boolean).join('\n\n')
}
function publication(c,add){
  const f=c.f
  if(f.deal==='state'){
    add('reopen','Return the assessor’s money',{cost:{coin:40},group:'Report',hint:'Reopen the hearing and give up his gun on future flights.'},()=>{
      f.deal=''
      c.log('You get the statement back. Great greasy thumbprints all over it.')
    })
    return
  }
  if(f.deal||!f.rescue[14])return
  for(const [id,[label,hint,story]] of Object.entries(deals)){
    const disabled=id==='state'?'':!f.proofs.includes(14)?'Recover the flight order':id==='safe'?(!f.signatures.includes(7)||f.signatures.length<3?'Fera and two others must sign':''):f.signatures.length<6?'All six statements required':''
    add(id,label,{hint,disabled,group:'Report',hours:3},()=>{
      f.deal=id
      if(id==='state')c.give('coin',40)
      c.mark(id,label)
      c.xp(id==='state'?'guile':'heart',3)
      c.log(story)
    })
  }
}
export function court(c,add){
  const f=c.f
  if(f.tab==='stove'){
    if(f.witness!==-1){
      const [i,who,,options,replies,ok]=cases[f.witness]
      if(!f.signatures.includes(i))options.forEach((z,j)=>{
        const got=f.proofs.includes(z)
        add('show'+z,'Show '+title(z),{hours:0,group:who,hint:got?holds[z].record:'',disabled:got?'':'Find the seal first'},()=>{
          c.log(replies[j])
          if(j===ok){f.signatures.push(i);c.xp('guile',1);c.log(who+' signs the statement.')}
        })
      })
      add('enough','Return to the witnesses',{hours:0,group:who},()=>{f.witness=-1;c.log('Bess wipes the pen.')})
      return
    }
    cases.forEach(([i,who],j)=>{
      if(!f.rescue[i])return
      add('ask'+i,(f.signatures.includes(i)?'Read · ':'Question · ')+who,{hours:0,group:'By the stove'},()=>{
        f.witness=j;c.log('Bess pulls a chair up to the stove.')
      })
    })
    publication(c,add)
    return
  }
  if(f.tab==='evidence'&&f.proofs.length>8)add('next','Turn the page',{hours:0},()=>{f.page=!f.page;c.log('A page crackles.')})
  if(f.tab)return
  if(f.proofs.length)add('evidence','Read recovered seals',{hours:0,group:'Winch'},()=>{
    f.tab='evidence';f.page=false;c.log('A little stack of folded pages smells of hot wax.')
  })
  if(count(f)>=3)add('stove','Hear the crew by the stove',{hours:0,group:'Winch',hint:'Question witnesses with evidence. Decide what to publish after reaching the hawk’s mouth.'},()=>{
    f.tab='stove';f.witness=-1;c.log('Bess drags a bench over.')
  })
  if(f.harrow&&!f.taming){
    add('loose','Let Harrow go',{group:'Harrow',hint:'Permanent. Iron plucker on future flights. Destroyed birds repair your hull.'},()=>{
      f.taming='free'
      c.mark('loose','Set Harrow free')
      c.log('He’s gone before you can touch his head. A week later the wing of a dead bird comes through the window, plucked clean and stitched to the shape of a sail. After that he brings you something every time you fly.')
    })
    add('keep','Stable Harrow in the mews',{group:'Harrow',hint:'Permanent. Lapped steel on future flights. Begin every field protected.'},()=>{
      f.taming='kept'
      c.mark('keep','Took in the last royal bird')
      c.log('Tom goes in under his hood. By nightfall the two of them are able to sit together very quietly and endure the sight of each other. Harrow sheds a plate a day. You nail them to the little Merlin.')
    })
  }
}

