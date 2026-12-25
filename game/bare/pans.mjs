import {named,hard,done,turn,options} from './common.mjs'

// Some incidents have no second verb. Mark them only here in local
// state. There is deliberately no achievement for having looked.
export function beam(c) {
  const f=c.f
  const line=c.past==='mill'||c.job==='clock'||c.job==='join'
  const sight=line?
    'You know what has happened before the weight comes on. You move to the side where the old man taught you to stand to do the throw. You get there.\n\nThe throw is on the other side in this mill.':
    c.job==='hand'?'You see how neatly a man’s ear can be taken from his head. The whole small shell comes down among the warm cakes of seed.':
    c.past==='siege'?'At the first sharp report you are down on your stomach with the taste of grit in your mouth. The man at the end of the beam has kept his feet.':
    'It is a very ordinary movement, a man pushing his hair behind his ear with two fingers.'
  f.beam=line?'handle':c.job==='hand'?'ear':'floor'
  done(c,sight+'\n\nThe second time round there is hardly any of his face left on the front of his head. It goes round on the beam. You see the eyelids quite plainly.\n\nFor the time it takes the boy at the door to turn and start up the steps, the man’s hands go on shoving all the loose material back into place.','struck')
}
export function pan(c) {
  const low=c.job==='ford'||c.trait('sight')>1
  const past=c.past==='field'
  done(c,low?
    'There are little heaps of earth in a line running out into the pan, where somebody, going through it on hands and knees, got a grip on a bit of the bottom with each fist. You have been looking between them at the place where the person should be.\n\nYou were wrong about the direction.\n\nHe is behind you, wrapped in a piece of sacking under the causeway. Inside the narrow crack of his mouth the salt stands up in a little double hedge. The workmen have been stepping over his head to get to the drinking water.':
    'A man has been left to lie in a hollow where the salt water gets in at the corners of his eyes. The little soft places at his neck where a shirt would have kept the sun off him are a deep, clean red. There is an impression of a basket in the skin of one shoulder.\n\n'+(past?'You know that mark. It lasts a good hour after the weight is off. You get your basket right off your back before the reason comes to you why it has lasted on him so long.':'One whole side of him, from the mouth of the shirt down, is covered in tiny crabs. They stay very still when your shadow goes over them.'),low?'bridge':'pan')
}
export function openPlanks(c) {
  const f=c.f
  f.cutter=c.job==='waste'||c.past==='field'
  const first=f.cutter?'You see the good shirts straight away. Laid out on reeds, the buttonholes cut out of every one of them. You have done this for the thread in a bad year. You expect to see the women beating the shirts with a stone.':'The woman is pulling an inside sleeve out through an outside one in the way you would to put a coat through a wringer. There is a point where it catches and she has to stand up.'
  turn(c,'coat',first+'\n\nShe puts a foot on a shoulder. Out comes a good length of skin, inside out, with all the hair on the inside. It empties down the front of her apron.\n\n“We give five if you’ll come down and turn the next one.”')
}
export function planks(c,add) {
  const f=c.f,pick=options(add,'The plank walk')
  if(f.part==='coat'){
    pick('turnHim','Get down on the planks','Handle a decomposing body. Five pennies. One of the women will see your face.',()=>{
      c.give('coin',5)
      f.faceAtFen=c.name
      turn(c,'shirt','There is a sharp little thing under his shoulder blade. It is a tooth. When you try to turn him a good tablespoonful more of them falls out of the cloth into the water. The drumming in your ears goes on till you have got him over.\n\nThe woman with the apron leans over you. “Mind his other one. That one still has the weight on the end of it.”\n\nYou sit back, holding the sleeve out of harm’s way. A piece of lead tied into the cuff. A name in it. A man with a wife or somebody still looking for him, somebody who will know him by his coat.')
    },{hours:2})
    pick('tally','Ask how many there are','Hear how far the work has got. Decline the pay.',()=>{
      done(c,'“We gave up at the bend.”\n\nShe shows you where the water goes in under the old sluice. There is a little bump of cloth in it just too deep to say what colour it is. The water rises a fraction, the cloth flattens, something goes through.\n\nAt the next bend you can see who is standing there waiting to do this all over again.','bank')
    })
    pick('no','Go the other way','Pass the planks by.',()=>done(c,'You get a good way up the bank before you can no longer hear the peculiar little chuckling noise the clothes make with the water going in and out of them.','away'))
  } else {
    pick('strip','Take the coat to sell','Six pennies. Cut away the identifying weight and take a dead man’s coat to market.',()=>{
      c.give('coin',6)
      done(c,'She has to let you use the other knife. The one she has been using all day will no longer take an edge.\n\nThe coat is a good one. Hung out by itself at the corner stall it looks like a thing somebody took off in a hurry. It sells before the water has finished running off the hem.', 'sold')
    },{hours:3})
    pick('keep','Insist the coat go back on him','They won’t keep you on.',()=>{
      done(c,'You do your best with the two things, trying to get either of them to hold together long enough to go inside the other.\n\n“I thought you’d know,” the woman says. “I thought from the look of you when you came down you’d have known.” She pays you out of the little pocket high up on the bib. Behind you somebody is already taking your place.','known')
    },{hours:1})
    if(f.cutter||c.job==='palm')pick('hide','Keep the lead for the sake of the name','Try to sell the coat and find somebody who remembers him at Cloth Market.',()=>{
      c.give('coin',4)
      done(c,'Between two fingers, then flat on the palm till you’ve got a hand over the rim of your boot. It drops right to the toe. Four more pennies at the stall. You walk back from market with the flat thing bearing on the nail of your little toe.','lead')
    },{hours:2})
  }
}
export function customer(c) {
  const {f}=c
  const k=f.saw.herb
  if(k==='lead') {
    done(c,'Three letters. Off a piece of roofing. She points to the row of them on the lead over the public pump. Somebody has come through here with a barrow and broken up the gutter for weights.\n\nYou had been going to tell a woman, any woman, that you had found her husband and recognised him.','stamp')
  } else {
    done(c,'The woman at the stall calls '+f.faceAtFen+' twice and goes on looking straight at you.\n\nA man trying on a coat with all the holes cut away where the buttons ought to go turns round to see who it is. He has exactly the colour and length of hair you remember from the inside of the sleeve.\n\n'+(k==='sold'?'“The very one,” she says. “That one. That’s the one as brought it in.”':'“Come up here. Tell him how we have them as cheap as this.”'),k)
  }
}
export function millGate(c) {
  const {f}=c
  const response=f.beam==='handle'?'“You had time to get across and put your hand out.”\n\nShe’s right. She can put her finger on the very spot where you reached. She stretches up on her toes and puts her palm across the scar left by an old fitting. “I saw you stood there.”':
    f.beam==='ear'?'She finds the place where you stopped with the side of your shoe against the piece of his ear. “A good many people would have stood on it. What I don’t understand is why you thought to move your foot.”':
    'She has spent the better part of the night trying to see which of you it was who knelt down first. She already knows it wasn’t you.'
  done(c,'There is a woman in the attic above the press who has to lie flat on her belly for most of the day. They’ve knocked a couple of the short boards out from under her head so she can watch her husband at work. It comes as quite a shock to recognise your own face the way she has drawn it in the dust.\n\n'+response+'\n\nBehind her on the bed, turned face down to save the places, are the pages of an old account of a journey to the south.','watched')
}
