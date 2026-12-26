import {words,memories,spoken} from './vessels.mjs'
// speech[verb] is permanently the ID (3…5) of its object, or -1.
// Every finished body has a different set of civic and travel consequences.
const verses=[
  [
    ['Carry your own weight. Two more rations per trip. Take Wick’s belt.',
      'Beyond the mouth, far away where the ribs come down into the sea, an entire hill turns over. A woman falls out of a haystack. Several hunters come running up the beach, laughing, rolling something between them.\n\nIt is a giant’s shoe. The laces are drawn tight. Inside, you can hear a little boy demanding to be put down.','ratkingBelt'],
    ['Make the King a procession. The first rat can act again in the last room.',
      'The gold tooth slides quietly out of its socket and moves down the road on a great pink tongue. At each town a herald reads the local grievances. There are a good many. The captain of the escort has to send back for paper.\n\nBy evening the tongue is back. Six old rats sit in a row, each with a grievance on their lap and a forehead furrowed with thought.'],
    ['Lift the Beach up to the Throat. Open a road between Parliament and Shingle Bay.',
      'The old beach rolls up like a carpet. There is a smell of shrimp in the royal kitchen. A few minutes later a small boy runs in, dripping wet, asking if anybody has seen a blue bucket.\n\nIn a fold of the carpet you find a warm handful of sand and three summer dresses, neatly folded.'],
  ],
  [
    ['Open a direct vessel from Throat to Well. The white cell accepts you as kin.',
      'There is a view from the schoolroom. A blue sky. A bed of white flowers. Two very large women kneeling with their hair all round them. One has a gold ring on her finger and the other has been crying.\n\nThe women lean closer. “There you are,” one says.'],
    ['Untie the King. All followers can recover a pull on a flight. No more rival votes.',
      'The knot slips. A rat is found under the council table with a bundle of clothes. A second joins her, then a third. You stand there while the King walks away in six directions.\n\nOn Monday all six arrive for work, from six different addresses. Moth has brought a friend.'],
    ['Let in the sea. Take a conch and enable free anchoring at every port.',
      'Wick puts out a hand and draws a long furrow through the shingle. Salt water comes in up to the desks. A little girl who has been drawing boats all her life stands up and steps into one.\n\nThe paper is good heavy stuff. You can see the watermark of the King under her bare feet.','ratkingShell'],
  ],
  [
    ['Forget the old injury. One extra hull. Borrow a nameless face.',
      'The scars begin coming off at the edges. A great pale sheet of skin floats out to sea. There is writing on it, in a small careful hand very like your own. You get as far as “My name is” before it sinks.\n\nWick looks at you with clear eyes. “What a pleasant place,” he says.','ratkingFace'],
    ['Erase all dinner debts. Sold secrets count as loyal votes. No law needs a breath.',
      'A little round stain appears in the first book of kings. Where it spreads there are no more kings. Just cooks, masons, men with swords, a surprising number of undertakers.\n\nSlit hands you a new penny. It has an egg on it. He thought that was probably where it had all begun.'],
    ['Carry the lost home instead. All first passengers in passing companies start with a tin hat.',
      'One by one the children cease looking anxiously at the water. The notion that there is a place on the other side, a room with a meal in it growing cold, goes out of them.\n\nAn old woman collects the three dresses. From their brass buttons she makes the most beautiful miniature helmets.'],
  ],
]
export const lineName=(v,n)=>'I '+words[v]+' '+words[n]
const name=(v,n)=>lineName(v,n).toLowerCase().replace(/^i /,'I ')
export function speechScene(f){
  if(f.question>=0){
    const v=Math.floor(f.question/10),n=f.question%10
    return name(v,n)+'.\n\n'+verses[v][n-3][0]+'\n\nBoth words will be spent forever. Wick speaks three times in all.'
  }
  if(f.reading>=0)return memories[f.reading]
  return [
    'Wick sits quietly under the benches, one immense eye turned upward. Choose a pair to examine before he speaks. Each word works once.',
    'Verbs waiting · '+words.slice(0,3).filter((_,v)=>f.lex[v]&&f.speech[v]<0).join(', ')+'. Nouns waiting · '+words.slice(3,6).filter((_,j)=>f.lex[j+3]&&!f.speech.includes(j+3)).join(', ')+'.',
    ...f.speech.map((n,v)=>n<0?'':name(v,n)+'. '+verses[v][n-3][0]),
    spoken(f)===3?(f.again?'Wick has spoken his fourth sentence.':f.lex[6]?'One last word waits. Decide who shall hear it.':'There is writing on the lead apron at the Well.'): '',
  ].filter(Boolean).join('\n\n')
}
export function assembly(c,add,goto){
  const f=c.f,zero={hours:0}
  if(f.question>=0){
    const v=Math.floor(f.question/10),n=f.question%10
    add('say','Let Wick say it',{},()=>{
      const [benefit,text,gift]=verses[v][n-3]
      f.speech[v]=n;f.question=-1
      if(gift)c.give(gift)
      if(v===1&&n===3)f.immune=true
      c.xp('lore',3);c.mark('said'+v+'x'+n,name(v,n))
      c.log(text+'\n\n'+benefit)
      if(spoken(f)===3){
        c.mark('voice','Three sentences for Wick')
        c.log('Wick closes his mouth. It is very dark for a moment. There is a little cough and then his sisters come in carrying lamps. They are old now and much smaller than he remembered. Together they begin on the long task of teaching him to sign.')
      }
    })
    add('silent','Take the words back',zero,()=>{f.question=-1;c.log('He waits.')})
    return
  }
  if(f.reading>=0){
    add('close','Close the primer',zero,()=>{f.reading=-1;c.log('The lamplight goes out.')})
    return
  }
  for(let v=0;v<3;v++)if(f.lex[v]&&f.speech[v]<0)for(let n=3;n<6;n++)if(f.lex[n]&&!f.speech.includes(n))add('ask'+v+n,name(v,n)+'…',{...zero,group:'Try a sentence',hint:verses[v][n-3][0]},()=>{
    f.question=10*v+n;c.log('His lips move silently.')
  })
  if(f.lex[6]&&spoken(f)===3&&!f.again){
    add('sisters','Say AGAIN to the sisters',{hint:'Permanent. They bring Wick a boat. Take the family ring and two gems.'},()=>{
      f.again=1;c.mark('sisters','The champion of holding your breath')
      c.give('ratkingRing');c.give('gem',2)
      c.log('The girls take three strides out into the sea, as they did when they were small. A boat waits for Wick, wide enough to carry the roads. He puts his chin on the water. The sun goes down. Three enormous bubbles rise in the same place.')
    })
    add('seven','Say AGAIN to the old rat',{hint:'Permanent. Add the seventh rat to the dungeon. Choose an extra room at will before the last.'},()=>{
      f.again=2;c.mark('seventh','A tail longer than a kingdom')
      c.log('She comes up the rope backwards, still writing. At the top she gives Wick a good sharp tap on the nose. He laughs so hard that all along the Rib Roads people stop to hold on to the trees.\n\nThe seventh hand comes out of your palm. It settles comfortably between the kitchen and the guardroom.')
    })
  }
  words.forEach((w,i)=>{if(f.lex[i])add('read'+i,'Read '+w,{...zero,group:'Primer'},()=>{f.reading=i;c.log(memories[i])})})
  goto('well','Back to the well')
}
