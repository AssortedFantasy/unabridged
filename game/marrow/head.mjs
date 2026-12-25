import {stats,has,learn,menu,warm,list} from './common.mjs'

// Memories are scenes, not quiz answers. Enter one carrying the last thing
// you made in a different scene. The three permanent artifacts can be taken
// in either direction. Each repaired scene affects one of the palaces.
const fruit=[
  {
    name:'A room in a tree', prop:'Copper wedge', first:'The first winter', place:'mrEyes',
    start:'A twelve-year-old girl in a tree house is pulling at a ladder. Her wet hair is freezing to the bark. “There’s a woman down there,” she says. “I don’t know her.” A little wedge of copper holds the hinge.',
    take:'You ease it out with your teeth. The ladder drops with a bang. You wake before the girl can see the woman’s face.',
    key:2,answer:'Hang the portrait in the branches',
    repaired:'“That’s me,” says the girl. “But so much later.” She puts both hands on the rail of the ladder to steady it. The old woman at the foot begins the long climb to her childhood.',
    use:'The girl remembers her other age. The Admission palace gives a free endorsement.'
  },
  {
    name:'The boarding house',prop:'Dog whistle',first:'The day Ard went to war',place:'mrEar',
    start:'Recruits crowd a boarding house on the old river. The young innkeeper is trying to teach the family dog to open a door on command. The latch is jammed. Outside the street burns down from one end.',
    take:'You take the whistle from his mouth. “Oh good,” he says. “You’ve come to help.” He is still standing there when you wake.',
    key:0,answer:'Lift the latch with copper',
    repaired:'The dog gets it on the second try. The door goes wide. The whole company pours through it into a new country lit by the red light of a heart. From the doorway the innkeeper calls, very softly, “Good Ard.”',
    use:'The secret of the dog. Bypass a palace lock and summon the porter.'
  },
  {
    name:'The foreign shore',prop:'Silver portrait',first:'Tomorrow',place:'mrCataract',
    start:'A white-haired woman kneels in the shingle holding a picture to the light. The sea has gone all the way out. She is calling somebody who can no longer hear her. One enormous paw print fills with water.',
    take:'She thinks you are the painter and hands over the picture for repairs. It shows a girl with a ladder. The face has been rubbed thin by the passage of a thumb.',
    key:1,answer:'Blow the dog whistle',
    repaired:'The animal who comes galloping out of the sea shakes himself all over you. For the space of a minute a million people sheltering inside Ard feel drops of salt water on their faces. There is a thing under his collar. A door on a string.',
    use:'The elder remembers a creature small enough to go home. The Departure palace gives a free endorsement.'
  }
]
const complete=f=>f.dreams.every(Boolean)
export const startHead=()=>({dreams:[false,false,false],pockets:[],carry:-1,inside:-1,shades:[],ib:0,hand:'',songbook:[],portrait:false})
const sense=f=>stats(f).sight+Number(f.pet===4)
export function headText(c) {
  const f=c.f
  if(c.at==='mrDream') {
    if(f.inside>=0) {
      const i=f.inside,d=fruit[i]
      return d.first+' · '+d.name+'\n\n'+d.start+'\n\nIn your hand · '+(f.carry<0?'nothing':fruit[f.carry].prop)+'. One object crosses a dream boundary at a time.'
    }
    return 'The keeper wraps fallen fruit in yesterday’s news. “Never swallow two at once. Take something with you next time.”\n\nOrchard · '+
      fruit.map((d,i)=>d.name+' ('+(f.dreams[i]?'restored':f.pockets.includes(i)?'visited':'untouched')+')').join(' / ')+
      '\nCarrying · '+(f.carry<0?'nothing':fruit[f.carry].prop)+'.'+(complete(f)?' Three witnesses have agreed on the existence of a door.':'')
  }
  if(c.at==='mrEar') return 'Verger Sef listens to the pipes under the floor. Voices from the city of the dead come through at all hours. She has drawn three chalk circles around the loudest leaks.'+(f.hand?'\nThe lost hand · '+f.hand+'.':'')
  if(c.at==='mrEyes') return 'Ib wants his old view of the world back. Visit him behind the cataract. The court keeps the images of places Ard has personally seen.'
  if(c.at==='mrCataract') return [
    '“There’s a blind spot in the exact shape of my wife,” says Ib. “Tell me what she used to look at and I can cut the glass.”',
    'Ib is waiting for three views from the Court of Light. Images found · '+list(f.shades)+'.',
    'Ib has cut a window. A table and two chairs stand in front of it. One is always warm.'
  ][f.ib]
  if(c.at==='mrRoom' && f.inside===-1 && complete(f)) return 'For the first time you can pick out the rhythm of the footsteps. Four feet. An animal pacing from one end of a room to the other.'
}
function dream(c,add) {
  const f=c.f
  const enter=menu(c,add,'Keeper of memories')
  if(f.inside>=0) {
    const i=f.inside,d=fruit[i]
    if(!f.pockets.includes(i)) enter('take','Take '+d.prop,'Wake with the object. You keep all earlier finds.',()=>{
      f.pockets.push(i);f.carry=i;f.inside=-1
      c.log(d.take)
    })
    if(f.carry===d.key && !f.dreams[i]) enter('answer',d.answer,'Change what the witness remembers.',()=>{
      c.log(d.repaired+' '+d.use)
      f.dreams[i]=true
      f.inside=-1
      c.xp('lore',3)
      if(complete(f)) {
        c.mark('dog','Remembered Ard before shelter became a god')
        c.log('In the Quiet Room a dog begins to pace.')
      }
    })
    if(sense(f)>=2) enter('listen','Listen to the missing sound','Read a clue.',()=>{
      c.log(['The leather hinges of a portrait case.','A piece of metal against a plate of iron.','A whistle pitched too high for human ears.'][i])
    },{hours:0})
    enter('wake','Wake empty-handed','Return to the orchard. Your finds remain available.',()=>{
      f.inside=-1; f.carry=-1
      c.log('You wake in the grass with a little sour juice on your shirt.')
    },{hours:0})
    return
  }
  fruit.forEach((d,i)=>enter('sleep'+i,d.name,(f.dreams[i]?'Revisit. ':'')+d.first,()=>{
    f.inside=i
    c.log('The skin of the fruit is like a lid closing over your eyes.')
  }))
  for(const i of f.pockets) if(f.carry!==i) enter('carry'+i,'Carry '+fruit[i].prop,'Take into the next memory.',()=>{
    f.carry=i
    c.log('You hold it in your fist so it won’t go back into the dark.')
  },{hours:0})
}
const views=[
  ['Bell','A room with a great bell in it. The woman is trying to reach a pigeon in the rafters. Her hands are brown with brass filings.',f=>stats(f).song>=2,'song 2'],
  ['Needle','A small girl in a blue coat puts a finger to the tip of a needle to make it less frightening. Behind her a woman tries to thread it with one hand.',f=>sense(f)>=2,'sight 2'],
  ['Boat','A woman standing up in a boat, sleeves rolled up to her shoulders. Above her a white gull hangs on the wind and goes nowhere.',f=>stats(f).spring>=2,'spring 2']
]
export function head(c,add) {
  const f=c.f
  if(c.at==='mrDream') dream(c,add)
  if(c.at==='mrRoom' && complete(f) && !f.portrait) add('collar','Put out a hand in the dark',{group:'Footsteps'},()=>{
    f.portrait=true
    c.log('A wet nose. The smooth side of a tooth. Then a tongue so broad it picks you up off your feet and lays you down again several yards away, wearing a collar with the word HOME stamped in brass.')
    c.give('mrTag')
    c.xp('heart',3)
  })
  if(c.at==='mrCataract') {
    const carve=menu(c,add,'Ib and the view')
    if(!f.ib) carve('ib','Take a commission','Gather three images in the Court of Light.',()=>{
      f.ib=1
      c.log('Ib takes a wax impression of the hollow of your palm. “Bow it a bit more. She liked the whole world in the picture.”')
    })
    else if(f.ib===1 && f.shades.length===3) carve('window','Fit the three views','Finish Ib’s window and receive an eyepiece.',()=>{
      f.ib=2
      c.log('The three views fit over one another to make a fourth. You see Ib, many years younger, leaning over his bench with his glasses pushed up into his hair. “There,” he says. “That was the last thing she saw.”')
      c.mark('window','Sat with Ib at the window')
      c.give('mrLens')
    })
  }
  if(c.at==='mrEyes' && f.ib===1) {
    for(const [name,line,ok,req] of views) if(!f.shades.includes(name)) add('see'+name,'Look for the '+name.toLowerCase(),{group:'The pictures',hint:'Use '+req+' or spend one sap.',cost:ok(f)?{}:{mrSap:1}},()=>{

      f.shades.push(name)
      c.log(line)
    })
  }
  if(c.at==='mrEar') {
    const call=menu(c,add,'Eavesdropping on Aul')
    if(!f.hand) call('caller','Find the voice without an owner','Speak to the city across Stillwater.',()=>{
      f.hand='calling'
      c.log('“Will you go over and tell the hand I was never angry?” The voice has come out of a stoppered bottle. A piece of white cord attached to the stopper trails through the floor. Look for the other end at the Eastern Register.')
    })
    if(f.hand==='reply') call('answerHand','Return the message','',()=>{
      f.hand='whole'
      c.log('A long pause. Then the stopper shoots up, knocks a little hole in the ceiling and comes down trailing a white silk line. At the end, waving shyly, a thumb.')
      c.mark('letter','Made peace between a hand and its owner')
      c.give('afterMinute')
    })
    if(c.done('deep:choir') && !f.songbook.includes('debt')) call('debt','Call Sister Debt','Learn the shape of the freed singers.',()=>{
      f.songbook.push('debt')
      c.log('“Can I come through?” asks one mouth. “Don’t be stupid,” replies another. The third suggests sending a tune instead. It comes wriggling through the neck of a jar.')
      learn(c,'choir')
      c.give('mrSap',3)
    })
  }
  if(c.at==='afterGate' && f.hand==='calling') add('hand','Tug the white cord',{group:'Ard'},()=>{
    f.hand='reply'
    c.log('You pull up a right hand in a red mitten. On the back of your left it writes, in long careful letters, YOU WERE ANGRY AND THAT WAS ALL RIGHT. I WOULD LIKE TO COME HOME.')
  })
}

