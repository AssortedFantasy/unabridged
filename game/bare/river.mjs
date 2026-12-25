import {options,visible,risk,hard,turn,done} from './common.mjs'

// No staging a rescue by taking three days to buy supplies in the middle.
// Freeze the crew's recognition and the line they can *see* when you step
// forward. After committing, only this branch's instant moves hold the scene.
export function pier(c) {
  turn(c,'step','The little draw ferry has turned over by the steps. A big square of canvas gone down with it and the copper side of the boat turned to the light. A man in the water putting his hand up over and over again as if to wipe something off a window.\n\nSomeone is right there already. You’ll have to get past him to get to the edge.')
}
const trained=c=>c.job==='ford'||c.done('grief:launch')||c.done('sail:pilot')||c.trait('sail')>=2
const held=c=>c.has('rope')&&(c.wears('rope')||trained(c)||c.trait('haul')>=2)
function kit(c){
  const tools=['hand','offhand'].map(k=>c.items[c.state.gear[k]]?.tags||[])
  return {
    edge:c.job==='palm'||tools.some(tags=>tags.some(t=>['knife','blade','sword','axe'].includes(t))),
    lever:tools.some(tags=>tags.includes('pole')||tags.includes('spear')||tags.includes('staff')&&tags.includes('wood'))
  }
}
const list={b:'Bo',s:'Sis',f:'the ferrywoman'}
const names=s=>[...s].map(k=>list[k]).join(' and ')
const all='bsf'
const loss=s=>[...all].filter(k=>!s.includes(k)).join('')
const wait='Leaving or spending time ends the rescue.'
export function scene(c){
  const f=c.f
  return f.speech+(f.part==='step'?'':'\n\n'+wait+' Anyone still in will drown.'+(f.out?' On the stones — '+names(f.out)+'.':''))
}
function take(c,out,story){
  const f=c.f
  f.out=out
  const lost=loss(out)
  const stop={
    'bs':'Lotta has put the back of her head against the bottom of the step. Her hands work away under the planks. Her mouth is well below the water. As the two of them come up, the lip of the ferry comes down. There is a noise like somebody shutting a cupboard in the next room.',
    'sf':'Bo is going away from you backwards. It is a horrible thing to see him recognise that there is no longer any use in looking this way. He turns in the river, so slowly you can watch the water rise up his ear, and starts to feel for another piece of boat.',
    'bf':'Sis has both hands over her head and she’s looking down about her feet as if for a solid place to put them. They find her on the other side just in time to tell her brother they have found her. He keeps asking what that means.',
    'b':'The canvas sticks out from the side of the boat in two long folds. The further one goes flat almost as soon as you have Bo up. The near one goes on pumping a very long time.',
    's':'Bo’s teeth catch on the lip of the pier when the boat moves. Sis has got a good enough hold of your coat to put you both down on the stone. You have a clear view of Lotta bowing her head under the load.',
    'f':'The first body goes right by on its back. The next comes after it so close behind that for a few yards it seems the girl has got her feet up on her brother’s knees.',
    '':'All that difficulty with how to move the boat and in the end it goes on its own, one side down and the other side clean out of the water. The great white space under it where there should be somebody.'
  }[out]
  done(c,(story?story+'\n\n':'')+stop+'\n\n'+(lost.length===1?names(lost)+' is dead.':names(lost)+' are dead.'),out||'none')
}
function grip(c) {
  const f=c.f
  f.river={
    guide:trained(c),line:held(c),hard:hard(c)||c.trait('might')>=2,
    recognised:c.job==='house'||c.job==='oath'||visible(c)||c.done('grief:supper'),
    ...kit(c)
  }
  const a=f.river
  const start=a.guide?'He sees a pilot coming and hands over the bar. You feel straight away that it has about ten times the weight on it it ought to have.':
    a.hard?'One blow with the side of your hand and he’s letting you through with a broad purple mark on the collar. It’s the first you know of how little time you believe they have.':
    a.recognised?'He turns to hand over the end of a piece of iron to someone behind you. He sees you instead and for a second loses his grip. “You’re not to go down there,” he says, as if he was in your pay.':
    'He has to shove you to your knees to let the end of the moving bar come by over your shoulder. “Here,” he says. “Take her here.”'
  turn(c,'bar',start+'\n\nThe man in the water is Bo. Heavy, conscious, holding his head up over the end of the plank. Farther out, his sister. They are screaming “Sis” at her. Something has taken the hem of her dress down into the water. Lotta who works the ferry is between them, under its lip. You have enough purchase to get one up.'+
    (a.line?' There is a loop ready to throw at your hip. A chance to take a second.':'')+(a.recognised?' There are men on the steps listening to you.':''))
}
export function river(c,add) {
  const f=c.f,pick=options(add,'At the draw ferry')
  if(f.part==='step'){
    const tools=kit(c)
    const line=held(c)?' Rope ready.':c.has('rope')?' To throw a rope, wear it first.':' No rope.'
    pick('in','Get past him','Commit now with the kit you have. '+wait+' Even if you can get two out somebody will die.'+line+(tools.edge?' You can cut cloth.':' No cutting edge ready.')+(tools.lever?' You have a lever.':''),()=>grip(c))
    pick('high','Keep back on the high step','No chance to help. Watch until the boat turns.',()=>take(c,'','There are several of you there by the time they get a purchase on the side. One man finds it necessary to count out loud every time he comes to the top of a breath.'))
    return
  }
  const a=f.river
  if(f.part==='bar'){
    pick('bo','Put the bar under Bo','Get him clear.'+(a.lever?' Use the shaft to lift the boat off Lotta.':a.hard||a.line?' A chance at one more.':' The women will drown.'),()=>{
      const s='He’s got his chin over on the dry part of the boards. You catch a piece of him between the bar and the quay, a roll of soft flesh under the arm, and for the first time you hear his voice. It is girlishly high.'
      if(!(a.hard||a.line||a.lever))return take(c,'b',s)
      f.out='b';turn(c,'second',s+'\n\nHe wants to go back in. It takes every bit of your spare strength keeping his head down on the stones.')
    })
    pick('sis','Reach for the girl',a.edge?'You can cut her free. '+risk(c,3)+(a.line?' You can try for Lotta.':' The others will drown.'):'You have no bare edge to cut the hem. Her weight will pull you clear of Bo. '+risk(c,5),()=>{
      c.hurt(a.edge?3:5)
      if(!a.edge)return take(c,'','You can hear the cloth tearing a thread at a time inside the roar in your ears. She feels your fingers go. She tries to get her hair into your hands instead, to get somebody to grab hold of her hair.')
      const s='You take her in round the waist. She gets a foot up under your ribs. You have the most extraordinary sensation, a movement on both sides of the blade, before the loose cloth wraps itself round your wrist and you know you’ve got her.'
      if(!a.line||c.hp<1)return take(c,'s',s)
      f.out='s';turn(c,'second',s+'\n\nA hand comes up in another place much closer to you. The water is full of wet hair.')
    })
    pick('ferry','Hang on to the ferrywoman','Get Lotta out. '+(a.guide||a.recognised?'Get help with the bar.':'Bo and Sis will drown.'),()=>{
      const s='She does exactly what you want her to do. She is already on the right side of the plank and as you put your hand under her arm she puts all the weight on the other foot and steps across. A shoe comes off. She stops to see where it’s gone.'
      if(!(a.guide||a.recognised))return take(c,'f',s)
      f.out='f';turn(c,'second',s+'\n\nAt the first word from you two more hands close down on the bar. They’ll take it whichever way you point.')
    })
    return
  }
  if(f.out==='b'&&a.lever)pick('lever','Wedge the shaft under the lip','Lift the ferry off Lotta. Sis will drown. '+risk(c,2),()=>{
    c.hurt(2);take(c,'bf','You drive the shaft in beside her ear. The man takes your end from you. “Further down,” she says, quite distinctly. He moves one hand the width of a thumb. Another inch and she can get her chin over the step.')
  })
  else if(f.out==='b'&&a.hard)pick('press','Force the copper lip up','Lotta can get her head free. Sis will drown. '+risk(c,6),()=>{
    c.hurt(6);take(c,'bf','The men are looking at your hands, waiting for the skin to split further up the arm. You get somebody’s shoulder under there. Then Lotta just steps out.')
  })
  if(a.line&&f.out!=='f')pick('loop',f.out==='b'?'Throw the loop over Sis':'Get the loop to Lotta',f.out==='b'?'Lotta will drown. Spend the rope.':'Bo will drown. Spend the rope.',()=>{
    take(c,f.out==='b'?'bs':'sf','The line pulls through so fast you are sure there’s nobody left at the other end. Then the great weight of them again and the slow walk up the steps against the pull. The rest of the line is left in the river.')
  },{cost:{rope:1}})
  if(f.out==='f'){
    pick('inward','Point to the end nearest you','Get Bo out. Sis will drown.',()=>take(c,'bf','The heavy end goes up. At first you don’t know how much of it is him, then he starts swearing.'))
    if(a.guide||a.edge)pick('outward','Signal across the stern','Get Sis up under the bar. Bo will drown.',()=>take(c,'sf','Two of them have to get right in the water. They’re hooked into the rail with the tops of their feet. One of them breaks something. You hear it go.'))
  }
  pick('back','Don’t go any further','Only '+names(f.out)+' will get out.',()=>take(c,f.out,'You feel the strain go out of the muscles along either side of your spine. You have time to think how much you’ve been wanting to have that happen.'))
}
export function missed(c,action) {
  const f=c.f
  if(f.active!=='fish'||f.part==='step'||f.away)return
  if(action.hours||c.at!=='quay'){
    f.out=f.out||''
    f.missed=true
    const end=c.at==='quay'?'The last man on the bar takes his hands off it, one at a time. The rope comes up empty.':'Behind you the shouting at the draw ferry stops.'
    done(c,end+' '+(f.out?'Only '+names(f.out)+' got out.':'Nobody got out.'),f.out||'none')
  }
}
export function visit(c) {
  const {f}=c
  const out=f.out||''
  const after=f.missed?'By the time there was a man under the boat with a rope all those still in the water were dead. '+(out?'Only '+names(out)+' got out. ':'Nobody got out. '):''
  const lines={
    bs:'They have been trying to learn which of them Lotta was aiming to take up with her. They intend to pay for the coffin between them in proportion. The boy at the tap asks them a third time to move away from the side window.',
    bf:'Bo is holding the dress out on his arms for the woman who says she can get the rest of the mud out. Lotta keeps taking hold of the place where the cloth failed to come away from the bottom of the boat. She’s got her shoe back.',
    sf:'“He was right there. You can’t say you didn’t see him.” Lotta is doing her best with the girl. She gets her turned round on the bench so that she’s talking to the wall instead of the people drinking beer.',
    s:'For a whole afternoon she sits in front of a basin of warm water with her two bare feet in it, unable to get as far down as her knees to wash the scum off. You can see through the door from where you’re sitting. Somebody ought to go in to her. Half the afternoon gone now.',
    b:'He’s got a number of people round him. He measures out with a piece of string how close he was to the stones when he went under. Then, as you come in, he holds out the length of it to you. “Now if that was all there was in it for me, just you show them where my sister was.”',
    f:'Lotta has been selling the clothes that were left on the steps. She needs a few pennies to make up the cost of getting the sheet of copper hammered flat again. “I said I’d get her in by morning,” she keeps saying. “What am I to do till morning?”',
    '':'You call for a drink and when you put your money down under the glass you have to get a little bit of white thread off it with your thumbnail. The sawdust is full of the stuff. They cut the dead out on the boards in here.'
  }
  done(c,after+lines[out],'inside')
}
