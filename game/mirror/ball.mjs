import {actor,other,people,keys,houses,like,gain,clue,count,talk} from './shared.mjs'

const invitation={
  Pike:'Linn in a pale green beard beckons you into the file. At each turn her eyes go to the high window with the bowman in it.',
  Fig:'Lace wears a face of actual gold. You have to lift it for her with the crook of your elbow each time she wants to say something.',
  Veil:'Viol is costumed as the end of the world. Behind him trail several yards of black silk with small, edible stars fastened on at intervals.',
  Reed:'A great soft otter comes and lays its heavy head upon your shoulder. Underneath you can hear Mother Otter ask you if you know the steps.'
}
const dances={
  Pike:{
    Hare:'“I know it’s you,” she breathes in your ear. A gun at her hip knocks against your thigh. “If I give the order, shoot me before they have time to carry it out.” You get one finger under the hammer and ease it back to safety.',
    Hound:'“The sergeant’s a good shot,” you say. “As good as your ladyship?”\n\n“Better.” She’s left a folded note inside your cuff. A pass to the north gate with a little sketch of her house on the back. Signed on the first day of her marriage.',
    Sun:'The two bodies in the window are soldiers. You can see now what they are trying to do. There’s a third man among them, held up between them by the arms. They’re trying to get him into his coat.',
    hand:'“Ever had to shoot a deer at this range? You get to know it quite well in the time it takes you to lift the bow.”',
    tue:'“My dear boy,” she says. I used to let her call me that. I remember how good she was at guessing what we most wanted to be called.'
  },
  Fig:{
    Hare:'You turn under her arm. Your feet find the exact minute pace of her feet without being asked. “How clever of you,” she says, and the next time you come round she presses the hot inside of the mask against your cheek.',
    Hound:'“How much do you pay the little boy to drop a basket on the man checking the weights?” She gives you a very level look. “For the late Mr Lace it took a whole gingerbread house.” She shows you the bill. One house a day for most of a summer.',
    Sun:'Lace lent the gold for the ritual arrow. You can see the little rectangular gap at the back of her mask, the exact size and shape of a very small coffin. “Yes,” she says. “For the ferryman. With a head that heavy it couldn’t have carried far.”',
    hand:'“How do you do it?” she asks. “How do you get up in the morning, get dressed, go through the whole day right up to this and never once think of dying in somebody else’s place?”',
    tue:'I tell her I’m perfectly well aware of what this is all in aid of. She says, “I used to do that. It saves asking so many questions.”'
  },
  Veil:{
    Hare:'The room goes past you once and then again in a blur. You and he hang perfectly still at the two ends of a look. “I get this way,” he says, “when I’m about to lose a great deal of money.”',
    Hound:'You ask who’s going to pay out on the prince. Viol goes limp in your arms. “Will you see me right to the bottom, darling? I’ve always been curious as to how far down you have to go before you’re quite beyond the reach of your creditors.” A duplicate policy in his pocket. Made out to Viol.',
    Sun:'The footprints he leaves on the shining floor belong to two people. You count the steps of a third as he turns you. The long train of black is full of little boys on hands and knees. One is carrying a doctor’s bag.',
    hand:'He shows you how to hold him up for the leap. On the way down he says he’ll always remember you like this, slightly squashed.',
    tue:'“It’s like those evenings at your mother’s,” I say. Instantly his feet give way and I’m left with a very large armful of ruined financier.'
  },
  Reed:{
    Hare:'“Left, left, forward, left again. See?” You’ve stepped out onto a flat black sheet of water. Everyone else is dancing down the bank. A second later the floor comes up under you, solid as a promise.',
    Hound:'You put your foot on her string. She falls to one knee. “Take your prize,” she says. Up at the other end of the string, somewhere beyond the windows, a boat full of smuggled provisions turns over and comes raining down on the dancers.',
    Sun:'Her breathing becomes yours. The tug at the other end of the string is so strong it lifts you off your feet. Now you can see the whole stair, a great arc of polished bone grown from the head of an animal that’s lying down underneath it. It has a wound in its side.',
    hand:'“Start,” she says, “with the foot you were born with. Now bring round the other one. Good. A little less surprise, if you can manage it.”',
    tue:'She remembers teaching me to swim. For most of that summer she had a hand under the small of my back. I think she may still have it there.'
  }
}
const wishes={Pike:['Hound','Hare','Sun','Hare'],Fig:['Hare','Sun','Hound','Sun'],Veil:['Sun','Hound','Hare','Hound'],Reed:['Hound','Sun','Hare','Hare']}
const names=['The measuring round','Two against the current','The fox in his earth','Home to supper']
function alarm(f,k){return f.masks[actor(f)]!==wishes[k][f.dances.length]?1:0}
const signers=f=>f.dances.filter((d,i)=>d.mask!==wishes[d.k][i])
function policy(f){
  if(!f.underwrite)return ''
  const missing=['hand','tue'].filter(a=>!signers(f).some(d=>d.face===a))
  return '\n\nVeil policy · '+(missing.length?'Raise an alarm as '+missing.map(a=>people[a]).join(' and ')+'.':'Both alarms witnessed.')+' Keep the doors locked to claim against one partner who raised an alarm.'
}
function finish(c,result,txt){
  const f=c.f
  f[result]=true
  f.result=result
  f.ball=false
  f.session=1
  c.log(txt+'\n\nSeven minutes pass before anybody takes the trouble to stop the music. When you can hear again Mother Otter is calling the houses by their old, familiar names, like a mother putting children to bed. “The old king’s on his way to put his son down. It’s the one night of the year he can get in. Through the bed. It was made up for him forty years ago and as long as it stands where he left it he’s got the right of entry.”\n\nRian looks at you. “I’d take it as a very great kindness,” he says, “if you could see your way clear to stealing the bed.”')
  c.mark('dance','Survived the Prince’s last dance')
  c.xp('guile',2)
}
export function masque(c,add){
  const f=c.f,group='The last masquerade'
  if(!f.bond||c.at!=='miStair'||f.session)return
  if(!f.ball){
    if(Object.keys(f.letters).length<2)return
    add('invite','Open the masquerade',{group,hours:1,hint:'Four dances, one per house. Errands and house visits pause until the music stops. Bring as much evidence as you like.'},()=>{
      f.ball=true
      f.other=c.at
      f.alone=0
      f.heat=0
      c.log('A woman with an armful of cut flowers comes into the clearing and puts them down in the open air. They remain there, half a yard from the ground. One by one the walls of a palace are filled in around you.\n\n“Four dances,” the woman says. “Hares flirt. Hounds bite. The Sun sees what other people don’t. The bowmen in the gallery will be expecting a particular beast for each partner. Give them two surprises and it won’t matter which of you they shoot at.”\n\nShe lifts the last of the flowers. There’s a pair of eyes in the invisible coffin.')
    })
    return
  }
  const a=actor(f),b=other(f),mask=f.masks[a],i=f.dances.length
  if(i<4){
    for(const m of ['Hare','Hound','Sun'])if(m!==mask)add('wear'+m,'Wear the '+m,{group:'At the mirror',hours:0,hint:(m===f.masks[b]?'Trade with '+people[b]+'. ':'')+({Hare:'Personal standing +2.',Hound:'Take a secret for a little blackmail. Personal standing −1.',Sun:'Gain a new sight of the hunt. Other dancer gains 1 standing.'})[m]},()=>{
      if(f.masks[b]===m)f.masks[b]=mask
      f.masks[a]=m
      c.log(({Hare:'Two long ears, warm to the touch. Every word of a conversation on the far side of the room.',Hound:'You run your tongue along the inside of the muzzle. Those are real teeth.',Sun:'A disc of yellow silk with a hole in the middle. Through it you can see the light inside people.'})[m])
    })
    for(const k of keys){
      if(f.dances.some(d=>d.k===k))continue
      const surprise=alarm(f,k)
      add('dance'+k,'Dance with '+houses[k].name,{group:names[i],hint:'Expects '+wishes[k][i]+'. '+(surprise?'Alarm +1. ':'Quiet. ')+(f.kiss[k]===a?'Secures a private meeting.':'')},()=>{
        c.log(invitation[k]+'\n\n'+dances[k][a]+'\n\n'+dances[k][mask])
        f.dances.push({k,mask,face:a})
        if(mask==='Hare')gain(c,k,2)
        if(mask==='Hound'){gain(c,k,-1);f.secrets[k]=1}
        if(mask==='Sun'){f.sight=(f.sight||0)+1;gain(c,k,1,b)}
        f.heat+=surprise
        if(surprise)c.log(f.heat===1?'In the gallery the point of an arrow follows the movement of your head.':'You hear the locks go on all the doors at once.')
        if(i===3)c.log('The first note of the hunting call. The third man in the gallery is on his feet. His coat is buttoned crookedly. The prince, pale as a milk tooth, has the bow in his own hand.\n\n“Come on, Friday,” he says. “Wherever you are. One of you must be him by now.”')
      })
    }
    if(f.heat&&!f.veil)talk(c,add,'veil','Pay a fiddler to start a fire','Two notes played at exactly the right distance apart. A little blue flame in one stocking. Three guards with a bucket.',{group,cost:{coin:3},hint:'Reduce alarm by one.'},()=>f.heat--)
    if(f.heat&&!f.figleaf&&(c.state.bag.pairFork||c.done('core:post')||c.rank('guile')>=3))
      talk(c,add,'figleaf','Improvise a supper for the musicians',c.state.bag.pairFork?'Your crooked silver fork beckons. A very distinguished bear makes a brief appearance, to great applause.':'They’re most appreciative of the little rye loaves you’ve had baked in the shape of their instruments. The guards turn to watch the bass player having a go at his.',{group,hint:'A wedding favour, the old wood post or Guile 3. Reduce alarm by one.'},()=>f.heat--)
    return
  }
  if(f.underwrite&&f.heat>=2&&new Set(signers(f).map(d=>d.face)).size===2){
    for(const {k,face} of signers(f)){
      const name=houses[k].name
      add('claim'+k,'Name '+name+' in the claim',{group,hint:'Stop the shot. Collect '+(3*f.heat)+' coin and a '+k+' secret. Standing −2 for '+people[face]+'.'},()=>{
        gain(c,k,-2,face)
        f.secrets[k]=1
        f.defendant=k
        c.give('coin',3*f.heat)
        finish(c,'insured','“Before you loose,” Tuesday calls, “what do you reckon a minute costs?”\n\nViol reads the clause twice. At three crowns a lock he can afford the minute. He gets to the part about damages for permanent confinement and runs up the wall like a squirrel. By the time he gets the bow away from Rian the doors are wide open.\n\nOn the back of the claim, in the cupboard spy’s very small writing, a list of the other things '+name+' once paid to keep behind locked doors.')
      })
    }
  }
  if(f.heat<2) add('vanish','Duck through the open door',{group,hint:'Leave Rian and the bowmen to settle it.'},()=>{
    finish(c,'missed','It takes a long time for the arrow to come down. When you go in again the coffin’s pinned to the floor. A little knot of people is standing round the prince. For the first time in his life he’s had to put himself somewhere safe under his own steam.')
  })
  if(f.sight>=2||count(f)>=3)add('draw','Show the prince where Friday went',{group,hint:'Two Sun dances or three exhibits. Gain the boy’s trust.'},()=>{
    finish(c,'witness','You hold a little square of glass up to Prince Rian’s eye. “There.” Down among the roots a beast is stirring, antlers all twined up in the stair. “There’s the only person who ever knew how to save you.”\n\nThe bow falls out of his hand. He waves to his friend. One of the antlers moves.')
    clue(c,'blood','Something without a face left a bloody glove print on the pane in reply. It has six fingers.')
  })
  if(f.other==='miStair')add('cross','Cross in front of each other',{group,hint:'Take 3 shared damage. Catch the arrow. Both rings must be here.',disabled:c.hp<=3?'Recover first.':''},()=>{
    c.hurt(3)
    finish(c,'struck','One hand goes through another. The arrow goes into both palms at the same time. Tuesday takes the head between two fingers and pulls it out of your back. “Click,” they whisper. “Just like getting out a button.” Under the gallery Linn starts to clap. An instant later everybody joins in.')
    clue(c,'blood','There’s a sixth finger between your little finger and Tuesday’s thumb, slick with blood.')
    c.give('miDart')
  })
  add('loose','Cut the gallery down',{group,hint:'Wound the prince. Lose 2 standing with Pike, gain 2 with Fig. Always possible.'},()=>{
    gain(c,'Pike',-2);gain(c,'Fig',2)
    finish(c,'fell','The ribbons part like wheat before a sickle. Rian comes down with the whole room about his ears and a great quantity of blood breaks over his cuffs like the sudden flowering of a tree. Tuesday sits down beside him on the grass and looks into his face. “Had enough? Me too.”')
  })
}
export function ballScene(c){
  const f=c.f
  if(!f.ball)return
  if(c.at!=='miStair')return 'The dance is on hold. Return to the Antler Stair.'
  if(f.dances.length===4)return 'Alarm '+f.heat+'. '+(f.heat>=2?'The doors are locked.':'There’s a way out.')+' To reason with Rian you need two turns as Sun or three exhibits. You have '+(f.sight||0)+' and '+count(f)+'.'+(f.underwrite?'\n\nVeil policy · '+(f.heat<2?'The locks are open.':new Set(signers(f).map(d=>d.face)).size===2?'You have two witnesses.':'Only one of you witnessed an alarm.'):'')
  return names[f.dances.length]+'. You wear the '+f.masks.hand+', Tuesday the '+f.masks.tue+'. Alarm '+f.heat+'/2 before the doors shut. Changing masks and switching cost no time. Dance as a lover to make a private appointment.\n\nHare wins 2 standing. Hound trades 1 for a secret. Sun gives the other dancer 1 standing. Two Sun dances let you see through the hunt.'+policy(f)
}
