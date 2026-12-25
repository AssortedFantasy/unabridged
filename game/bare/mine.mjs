import {options,named,turn,done} from './common.mjs'

// Starts only at the explicit choice to take the watch. No tick or
// external reaction. Moving and ordinary work really use up the hours.
const hours=c=>c.hour-c.f.since
const words=[
  '“Could you possibly get me the rest of the way down?”',
  '“I’ve got enough to last till dinner and a drink in the bottom of it.”',
  '“It wasn’t me.”',
  'A sound of the tongue going to the side of the mouth and back. “Happe.”',
  '“Happe.”',
  'There’s a place in each of the long breaths for the word and no word in any of the places.'
]
export function mineScene(c) {
  const f=c.f
  if(f.part!=='watch')return f.speech
  const i=hours(c)
  if(i>=6)return 'They’ve got the old bell out of the lining of the shaft. It stands on three sacks and the whole mouth of it is full of clay. You can hear whoever is digging on the upper level coming through, a long way off to your left.'
  return 'At the end of the pipe · '+(6-i)+'h until the next man comes.\n'+words[i]+(f.spoke===i?' He’s had your answer.':'')+'\n\nAny hours that pass count here too. You can talk without using up time.'
}
export function mine(c){
  turn(c,'voice','A man inside a fall of earth. There was an air space when they left work and in the course of the night it has got a good deal narrower. It’s taken all morning to find the end of the pipe.\n\n“We can get somebody to him by tonight if he’s got that much in him.” The man in the wet coat holds the pipe at an angle where you can see inside. “Whoever takes this has to listen. I had my head down there half an hour and he never said the same thing twice.”')
}
export function answer(c,add){
  const {f}=c,pick=options(add,'The pipe')
  if(f.part==='voice'){
    pick('watch','Take the watch','A six-hour vigil begins. Every hour on the world clock counts, even away. You can’t change his chances.',()=>{
      f.since=c.hour
      f.heardJob=c.job
      turn(c,'watch','“If you get a name out of him write it down straight away. Otherwise they’ll be in for hours over whose shift it was.” They give you a little flat stick to rap on the rim. There has been a good deal of nervous biting on the end of it.')
    })
    pick('free','Give the pipe back','No vigil. Never hear what he says.',()=>done(c,'They put a woman there who had come down for news of her man. There’s no danger of it being her own down there. They got him up first thing this morning with the side of the little truck still lying across him.','gone'))
    return
  }
  if(f.part==='name'){
    pick('repeat','Give them the name you heard','They will go down to that house with the remains.',answer=>{
      f.gave=answer||'Happe'
      done(c,'They want you to spell it out. The man with the pencil pushes it back in his pocket without taking it to paper. “'+f.gave+'. Right then.”\n\nWell after the end of the shift you are still seeing the scratch on the nail of the finger he used to put the pencil away.','word')
    },{input:{label:'What did he say?',initial:f.word||'Happe',limit:48}})
    pick('unsure','Say you can’t be sure','They’ll ask around.',()=>{
      done(c,'“There’s two missing and one up with fever and won’t come to the door. We’ve been to him twice.” The man with the pencil takes you out into the yard and has you shout in the direction of each of three widely spaced windows. The first is a light over a stair. He hadn’t known that.','none')
    })
    return
  }
  const t=hours(c)
  if(t>=6){
    pick('goDown','Let the next man come in','End the watch.',()=>{
      const last=f.greeting?'In the dark of the cutting the man called '+f.greeting+' stays where you left him.':'There isn’t a word you can remember being sure he heard.'
      if(f.word)turn(c,'name','The relief is halfway out of his coat when somebody comes down to say they’ve found the legs of him and to take the pipe off you. What he’d wanted was for them to get his feet on the floor. He had been hanging in the gap by his upper arms.\n\n'+last+'\n\n“Did you get a name?”')
      else done(c,'The next man is halfway out of his coat when somebody comes to say they need the pipe up above. “He’s out?” you ask. “Some of him.” They take the pipe away on two young shoulders, holding it clear of the ground. '+last,'late')
    })
    return
  }
  if(f.spoke!==t){
    const hear=(text)=>{
      f.spoke=t
      if(t===3||t===4)f.word='Happe'
      c.log(text)
    }
    if(!f.greeting)pick('say','Say your name down the pipe','He may take you for somebody else.',answer=>{
      f.greeting=answer||named(c)
      hear((t<3?'“'+f.greeting+'.” He can get it quite correctly. Then, “I’ve got your knife. Washed it and put it in my good coat.” He has taken you for somebody else.':'The noise you are making comes back with the far end of it cut clean off.'))
    },{input:{label:'A name you can say clearly',initial:named(c).slice(0,40),limit:40}})
    pick('tap','Rap back once','Listen for a reply.',()=>{
      hear([
        '“If you could get the piece out from under here.” The word he uses for here is the ordinary word for the place where one is sitting.',
        '“That’s good. So long as there’s somebody.”',
        '“I don’t know who told them that.”',
        '“Happe.” You are close enough to feel the air of the second syllable on your cheek.',
        '“Happe. Happe. Hap.”',
        'At one point you think a little bit of something has been pushed up to your end. But it’s just the soft matter on the wood coming off against your wrist.'
      ][t])
    })
    if(t<=2)pick('down','Tell him you’re coming down','You know nobody can get there yet.',()=>{
      hear(f.heardJob==='hand'||c.past==='siege'?'There is a way of delivering this particular piece of bad news so that it comes out as a promise. You have had a good deal of practice. It is a relief to know that he believes it.':'You have to try twice before you can put any confidence into it. “All right then,” he says. He begins the extraordinary business of trying to get his hair right. You can hear the little wet strokes of a hand going along it.')
    })
    if(t>=3&&t<5&&(c.past==='field'||c.job==='folio'||c.rank('lore')>=3))pick('ear','Listen for the end of the word','Separate a syllable from the echo. You can tell them what you heard afterwards.',()=>{
      hear('“Happen ... happen you could.” The pipe closes on the rest.')
      f.word='Happen you could'
    })
  }
  pick('hour','Keep your place for an hour','Listen for the next thing he says.',()=>{
    c.log(t===5?'There is an end to the little movements inside the pipe.':'You hold the pipe a finger’s width clear of your ear to hear what is going on on both sides of you.')
  },{hours:1})
  if(t<5)pick('long','Stay till the relief arrives','Miss the rest of the words.',()=>{
    c.log('The light turns in the yard. You have had to change hands several times. The last hour goes by very quickly.')
  },{hours:6-t})
}
export function door(c) {
  const f=c.f
  const trueWord=f.gave?.toLowerCase().startsWith('happen')
  done(c,trueWord?'“I see.” It’s a widow’s house. Only one of a great many. “Happen you could come a little closer, missus. Happen you could move to this end of the bed.” The woman looks carefully at you. “It’s what he’d say. You don’t want to tell me what it was he was going to ask?”':
    'There is no such name on the hill. There is a man over the other side they call by something like it. She wants to know if you could repeat it with the exact sound on it the person used.\n\nWhen you come to it there is no way you can make the sound for her standing in full daylight with your feet on firm ground.',trueWord?'voice':'name')
}
