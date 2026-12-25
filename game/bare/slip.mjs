import {options,named,rich,visible,weapon,hard,jobs,turn,done} from './common.mjs'

// No counters on the pay slip. One unclaimed supplement. A second shift
// can replace it, but never touches normal wages or takes anything.
const character=c=>c.job==='hand'?'He can’t use a surgeon’s mate tonight. Have you got anything without blood on it?':
  c.job==='waste'?'She holds up her own sleeve for you to price. There are three sets of initials in it.':
  c.past==='court'?'“If we wanted a song we’d have married somebody.” Two people laugh quite late and give you a hard look.':
  c.past==='cell'?'She knows the sound of your name from a day she spent up on a barrel in the market watching a man work a whip. You can tell the precise instant she gets the sound and the shape of you together.':
  c.past==='chart'?'“You had a place of your own once. Stand behind me. They can tell by the way you go in and you’ll get taken for somebody looking for his money.”':
  c.past==='field'?'She bends to look into your face. “How far up was it bad? Did you have it coming out through the ear?” She means the black stuff on the grain. When you nod she spits.':
  c.past==='mill'?'She wants to know if you’re the one who worked for the man with the irons on his stump. “When I went round to him he had me try the thing a good dozen times before he told me there was no work.”':
  hard(c)?'“Either side’ll do, they want the boots to look at. It’s the women from the camp they won’t have.”':
  rich(c)?'“You want the other gate if you’re taking on.” When you correct her she moves out of your way.':'She has you hold up the worst of your two hands to see where the work has rubbed it.'
export function gate(c,add) {
  const {f}=c,pick=options(add)
  if(!f.notice) {
    pick('notice','Read the notice at the hiring wall','Optional scenes of hunger, cruelty and violent death. Reading this is safe.',()=>{
      f.notice=true
      c.log('They have put it up again over the old nail holes. TWO TO A PLACE. WAGES AT THE END OF THE DAY. A woman with a cut in one nostril is trying to get somebody to stand with her.\n\nIf you agree, day work in the villages will sometimes leave an extra choice. The incidents are permanent. Many people die whatever you do. Some scenes describe severe injuries and the treatment of bodies. You choose whether to see each one. There is no prize for seeing them all.')
    })
  } else if(!f.enabled) {
    pick('hire','Stand beside the woman','Begin these optional scenes. Some people can disappear without notice as you work. Wages from other work are safe. You can turn the scenes off here.',answer=>{
      f.enabled=true
      f.payName=answer||c.name
      f.firstIdentity=c.name
      c.log('“Put down what you answer to,” she says. “If it’s a common name you’ll have to put down the colour of something you’ve got on.”\n\n'+character(c)+'\n\nHer name is Mave. She has three dogs and a room on the little road to the quarry. You’ll get an extra two pennies for waiting with her at the pay window after ordinary day work. There’s room for just one shift on each slip. Working again replaces it.\n\nTry the linseed press here. Further down, look for bread or flax work, fishing, timber, mint, salt or ore. Look at the end of the shift to see who’s still there.')
    },{input:{label:'The name to call at the pay window',initial:c.name.slice(0,40),limit:40}})
    pick('decline','Pass up the work for now','You can reconsider here.',()=>{
      delete f.notice;c.log('The women at the top go down inside and those at the bottom find they are no nearer than they were.')
    })
  } else if(f.away){
    pick('return','Go back to the hiring wall','Resume violent and disturbing incidents after work. No time passes in a suspended scene.',()=>{
      f.away=false;c.log('Same smell of tallow and damp wool. You can pick out your old name on the inside of the board.')
    })
  }
}
export function shifted(c,action) {
  const f=c.f
  if(!f.enabled||f.away||f.active||!Object.hasOwn(jobs,action.id))return
  // Only real work under the eight original verbs at the expected site.
  if(c.at!==jobs[action.id])return
  f.worked[action.id]=true
  if(f.pay>=5){delete f.slip;return}
  f.slip=c.at
}
const moving=c=>{
  if(c.f.pay<=1)return c.past==='cell'?'“You have been very unlucky.” She makes a small private movement of one hand like a person turning over a piece of meat to see how the other side is done.':'“Have you ever worked anywhere they paid for coming in on a Sunday?” Mave sucks at a place between her upper teeth. “No,” she says when she’s heard the answer. “Me neither.”'
  const show=c.f.payName!==c.f.firstIdentity&&visible(c)
  if(c.f.pay===2)return show?
    'This time a woman a few places up the line recognises you and calls the name everybody else uses. The man has to call the other one three times. Mave goes and puts her palm against the back of his hand to help him close it on the money. “A hired name is as good as any other,” she says.':
    'You get as far as the window without Mave. She comes up the outside of the line and slots into the gap you’ve left her, just the width of her arm. She has four little cuts running across the back of her wrist, each just healed enough to shine. One of the dogs. “He’s getting mean in the mornings.”'
  if(c.f.pay===3)return 'Mave wants to know the age of the oldest person you’ve seen sitting on a bench in the open. When you tell her she wants to know where the bench was and who put it there for them. “I reckon if you get a bit of good weather you can go right through to the wet months without a room.”'
  if(c.f.pay===4)return 'Somebody keeps standing on the back of your boot. It is Mave, doing it on purpose. She wants you to get a good look at a lad higher up the line. “See him? He’s been down to look at the room.” She watches him putting his pay away. “He’ll get it for half what I give. He’s to see to the dogs.”'
  return '“I’ll give you the thing for my wrist,” she says. It’s made of cane, splintered where the pressure comes on it. She has you put out your hand, then changes her mind. “I tell a lie. I’ve one job I want it for myself.”\n\nYou hear her counting behind you at the window. The man has to go back for one more penny.'
}
export function empty(c) {
  const f=c.f
  return f.pay>=5&&!f.slip&&c.day>f.latest
}
export function wages(c){
  const f=c.f
  f.pay++
  f.latest=c.day
  delete f.slip
  c.give('coin',2)
  c.log('“'+named(c)+' and Mave.”\n\n'+moving(c))
}
export function missing(c,add) {
  const {f}=c,pick=options(add,'The room over the quarry')
  if(f.part==='room'){
    pick('under','Ask the man on the stoop','He may recognise the name you gave at the pay window.',()=>{
      if(f.payName!==c.name&&!visible(c)){
        done(c,'He has a good long think about it. “I don’t know who you are, then.” He stands in the open doorway and watches you go back all the way to the turn. A second face appears over his shoulder.','outsider')
      } else turn(c,'inside','“'+named(c)+'. You was the second on the slips. Well I’m putting a wash on and I’ll be here till it’s done. If you want anything get it now.”\n\nA mattress of dark leaves, two bricks on a string, a hole above the mantel where the grate empties. One dog, very old, eyes thick with matter, goes on working at the place where the boards are giving under the bed.')
    })
    pick('far','Go down without asking','Leave the room for good.',()=>done(c,'A dog is staggering about in the road with something the colour of a currycomb in its teeth. It goes by with a heavy, regular limp.','outside'))
  } else {
    pick('sweep','Lift the corner of the mattress','Disturbing traces of an injury. Whatever happened is over.',()=>{
      done(c,'There is a quantity of old blood where the leaves have been scraped out of the bottom of the mattress. Small loops of hair in it. It is too dry to come away when you run a stick across it.\n\nThe man at the wash says he turned it once already and reckons to get another year out of it. When he asks where you live you manage to tell him before the saliva comes up under your tongue.','inside')
    })
    pick('nothing','Tell him you’ve got the wrong door','Close this visit.',()=>done(c,'“There’s only one room.” He waits, in case this is some use to you.','wrong'))
  }
}
