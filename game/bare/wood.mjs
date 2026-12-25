import {options,named,visible,rich,weapon,hard,risk,turn,done} from './common.mjs'

export function line(c){
  const f=c.f
  f.outfit=c.job==='wolf'||c.job==='ford'?'tracker':c.past==='cell'?'known':hard(c)||weapon(c)?'company':rich(c)?'master':'tree'
  turn(c,'dog','It runs a good quarter of a mile. Where it’s twisted in among the brambles someone has left blood on the line at intervals of a hand’s breadth. You’re a long way up the rise before the strain comes on it. A big dog with the hair rubbed off down to the little black spots on his neck comes out of the wood on the end, with all his teeth showing in a yawn.\n\nBehind him a man in an open shirt is holding his forearm against his belly. You see the rough movement of the open mouth. “If they say I did it I didn’t.”\n\nSomebody off to your left knows you’ve got the dog. '+{
    tracker:'“Where’s he gone? You’ll know the path better than we do.”',
    company:'“I’ll put you in with us for the money if it was you got hold of him.” A hand makes the easy little signal for coming in close.',
    known:'“That one was up at the post last winter. You keep an eye out there on the right.”',
    master:'Somebody is insisting they give you your turn. “Paid your money as good as the next man, eh?”',
    tree:'“Behind the tree there. Throw the end back.”'
  }[f.outfit])
}
export function wood(c,add){
  const f=c.f,pick=options(add,'Among the beeches')
  if(f.part==='dog'){
    const trusted=['tracker','master','company'].includes(f.outfit)
    pick('left','Point them up the hillside',trusted?'They take you for one of their own. They’ll go the wrong way.':'They don’t know you for one of theirs. They may check behind the tree.',()=>{
      if(trusted) {
        turn(c,'next','Two men go by with short axes hanging from their wrists and a very old man comes by in their wake, running two or three steps for every one of theirs. Strips of paper stuck on his boots from where he’s been in a field freshly manured. His mouth is open too.\n\n“Hundred of them,” says the man in the shirt once the last one is by. “If I’m not on the other side by dark he’s paid up for another day.” He wants to know what to do about the dog.')
      } else if(f.outfit==='known'){
        done(c,'The one who recognised you puts a hand under your chin and twists your head so you can see your reflection in the little piece of turned metal on his belt.\n\nIt is the dog you see move first. When the man runs, the sudden pull comes as a relief. The line comes out of your hand, hisses into the leaves. A while after it stops paying out you hear the axes striking wood.','post')
      } else {
        turn(c,'hold','The old one, well back down the line, stops to look. “Just pull it through. I can’t do with all this standing.” He is very short of breath and there is a brown line all down the front of his shirt. The man with the bad arm puts his good hand up in front of his eyes.')
      }
    })
    pick('give','Throw the line back','They paid to be the ones to catch him. You’ll see how they do it.',()=>{
      done(c,'The dog goes over on his side when they tug him out of the way, paws working at the ground. The first axe goes over the man’s head. The second makes a little hole high in his chest.\n\nThe old one reaches you at last, making his way over the broken tops of the brambles, pointing both his sticks at the place he wants to go. He wants a picture made with the head and the dog on either side of him.','axes')
    })
    if(c.job==='join'||c.job==='palm'||c.job==='salt'||c.done('pack:kin'))pick('splice','Let the man out between two paying guests','Trade on your knowledge of knots or the pack. He’ll get to the far bank. The dog stays in the ring.',()=>{
      done(c,'You can tell them apart by the way they take hold of the line. It matters to the two of them that their hands never meet. It takes very little time to let someone by.\n\nYou get a glimpse of grey shirting on the far bank before the horn goes to bring on the next man. The dog has lain down under the tree. He’s been doing this since morning.','out')
    })
    return
  }
  if(f.part==='next'){
    pick('bark','Leave the dog where it lies','The man will have a start. They’ll know you sent them off wrong.',()=>{
      done(c,'It is a very slow business waiting for him to cross the open piece. The injured arm drops once and for a horrible minute he is on his knees in the middle of the field trying to gather it back into his shirt.\n\nThen he is behind the wall and you never see him again. The old one is brought back through the wood on the interlocked hands of two of the beaters. On the way by he tells them to have a look at you. “For the next one.”','out')
    })
    pick('pull','Tell him to take the dog','The men will hear.',()=>{
      done(c,'He has been trying to make himself understood in the ordinary way and now all of a sudden he is screaming at you and the dog and the people coming down the hill. “Look at this. You’ve got to get it off me.” He means the arm. It hangs down a terrible way below the other.\n\nThe old man on the way back pays you no mind whatever.','caught')
    })
    return
  }
  pick('hang','Haul the dog up against you',risk(c,5)+' Take the bite yourself. The man may get to the open ground.',()=>{
    c.hurt(5)
    const fast=c.trait('speed')>0||c.rank('wild')>=2
    done(c,fast?'You get more of a purchase than you thought you would. The dog can’t turn in the narrow little space you’ve left him and takes the nearest thing he can get. For a while in the red blur at the side of your eye you see the man standing, wondering what it is you’re doing. By the time the eye clears he has gone.':'The ends of the line go down into the mud under you. The last you see of the man on his feet is the brown sole of a shoe lifting off the ground. After that a blade with the dappled pattern of the bark it hits on either side of his neck.',fast?'out':'caught')
  })
  pick('give','Give him the line','The old man will know exactly where to look.',()=>{
    done(c,'“How long’s he been there?” No answer you give would help you so you stand aside. All the running stops and the thing begins in earnest, a much quieter business than you had any reason to think.','caught')
  })
}
export function cart(c){
  const f=c.f
  if(f.saw.wood==='out'){
    const name=f.payName!==f.firstIdentity?'“Take the name off the other slip. Write down the one you heard out there.”':'“I know what we can get for that one.”'
    done(c,'The dogs go past you one at a time up the boards into a covered wagon. Each has a broad cloth bandage where the hair has come off the neck. The two gentlemen sitting up in front wait till the boards come up and the wagon goes forward a little. Then one puts his hand over the other’s wrist and says, '+name+'\n\nA little way down the road the curtain lifts. A man with a broken nose looks out at you. He is trying to tell you how many there are inside with him.','want')
  } else {
    done(c,'A photographer is working with his head under a square of black carpet. He is having a difficult time getting the party to hold still. It is a lot of trouble to go to for a thing no bigger than the end of a thumb.\n\nThe place between the two men has been left for the dog.','photo')
  }
}
