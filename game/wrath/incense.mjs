// Verbs and groups are deliberately independent of the art used to
// reach Amar. Most tests need no calling. Every past has a way into the
// Mouth, every current trade has a use in the last fight.
export const origins={
  siege:[
    'I laid my ear against a loaf and heard the drum. I heard it from the bread in the baker’s arms and the bread rolling all about the square when the hawser broke. I said the soldiers have gone away. I said there is another army in the bread.',
    'the winter wall','I KNOW THAT BEAT','They opened the bolt of the gate from the inside. I went through the gate with my fist shut on the wrist of the last man left on the wall. He was shouting the numbers of the dead. I shouted all their names.',
    'a drum going to war in the oven','I pull the drumskin taut over a basin of dough. Inside the skin is the face of a man with one cloudy eye. He winks it at me. I have my army back.'
  ],
  court:[
    'I sang the vows for a bride with a hand over her mouth. Her man was already in the sweat of death. As I sang, the lamp over them shook. Something big on the far side of the flame was trying to get at the wedding food.',
    'the marriage bed','I SING FOR TWO','She would not let him go to sleep. She pulled up the blind for him to see the stars. When there were no more stars she asked me to tell her what else there was. I told her I could see a city.',
    'the vows in my mouth','I have my old voice again and there is another growing under it. I sing the long high note he could not keep. In the dark of the lintel her fingers climb out of his hand.'
  ],
  mill:[
    'At the end of my apprenticeship I made a fist of iron for the old man. I saw him try it on. I can tell you the moment it closed of its own accord. I saw him catch something out of the fire that was taking a long time to die.',
    'the smithy floor','I MADE THE OTHER HAND','The first thing he held in it was a coal the size of a sparrow, with a woman in it. She was calling down the hole of his thumb. “More air. For the love of your people, give us air.”',
    'a hand that worked after its owner slept','I clap my wrist to the stump. The vise springs open and every tooth of it takes hold of a different star. Bring me a stone big enough to grind this world against.'
  ],
  cell:[
    'The man who held his coat over my face at the whipping stood so near I could hear the pumping of his blood. And with the blood, a shouting. And with the shouting, a rushing like ten thousand feet in a dry field.',
    'the whipping post','I STOOD THERE IN THE DARK','His coat was full of little holes, each with a burnt edge. I saw through one of them how he had come by it. I saw the long hook come down like a line to catch a fish. I saw the city wriggle on it.',
    'the crowd in the stranger’s blood','I turn the coat a hundred times about my hand. Let the blow come. All the people in the cloth rush into my arm and I strike back with the weight of them.'
  ],
  field:[
    'When all the grain in our parish fell I went down on my knees and bit a black ear from the ground. I bit on something hot enough to lift the skin from my tongue. For seven days the mouth of another person spoke in me.',
    'the field at harvest','I ATE THE BURNING SEED','Someone had walked ahead of us through all the wheat while we were sleeping. He went barefoot. Each of his feet was the length of a storm. I found our house lying on its side in the hollow of a toe mark.',
    'the first black ear of wheat','I open my mouth and my foreign tongue comes out like a windrow of burning wheat over the hill. I speak to the ground. The fields lie down to give me passage.'
  ],
  chart:[
    'I had shut the book on my whole town small as a comma. As I blew out the candle I saw the edge of another country sticking out of the flame. I turned the globe of the world right round. Still that edge protruded.',
    'the shop at closing time','I HAVE SEEN THE OTHER SHORE','One street of the city was laid bare in a moment of perfect stillness. I leaned into the fire. Women with sticks were driving one great hot animal down that street. The animal had a man’s face.',
    'a coast at the edge of the flame','I stand with my feet apart and feel the roll of an ocean that has never been crossed. Hold fast there, you at the prow. I have the land in my eye.'
  ],
  open:[
    'At the foot of the bed in Brackenford the candle shrank to a blue speck. All through the night I lay listening to the man in the next room die. When the speck went out, someone under the bed drew a long breath.',
    'the dead man’s room','I CARRIED THE LITTLE KEY','What I remember best is the heat of the thing against my hand. I had to pass it from one to the other. All the way down the stairs I was passing the heat on.',
    'my hands exchanging fire','I stand between my hands as between the two sides of a great gate. I fling the gate wide. The heat of the little key rushes out through me in a blast as long as the river.'
  ]
}
export const origin=c=>origins[c.f.origin||c.past]||origins.open
export const where='veil'
export const voices={
  pit:{
    at:'mine',title:'The Hammer',marks:['deep:choir','deep:herdsman','engineer:sow','form:flame'],
    hint:'The drowned choir, the herdsman, the great oat or a body of living fire already knows this rhythm.',
    act:'Strike the great hanging pan',
    sign:'I know this hammer by the way it comes down slowly, then very fast. I can call up the sound of it with a twitch of my left heel.',
    vision:'I strike. In all the galleries above me the dust jumps from the upright beams. In the basin of the forge I see her! I see the woman with the shutters on her arm. I cry to her to run. She bends into the wind coming out of my mouth. One shutter flies right off. Under her arm is a girl with her hair done up in knots, hammering on an iron pan.\n\nI put my cheek to the stone of the forge. She strikes it again. Bloody and sweet the taste of the name she strikes. It is mine.',
    quest:'My first weapon is the ringing of the iron. It will let me rush the middle of the storm.'
  },
  sea:{
    at:'coast',title:'The Salt',marks:['sail:inquest','fen:afloat','sail:circuit','tide:tomorrow','pilgrim:salt'],
    hint:'The sea inquest, the seven express lines, the floating house, the lost day or the Salt Wives bring the spray here.',
    act:'Turn a fishing light on the breakers',
    sign:'I have stood at sea in the spray of another day. With the sleeves of this very coat I have hauled it up over my head.',
    vision:'What a mouth the sea has on it. I have to lean out over the lip and hold my own lamp to its teeth. Wave on wave of curved white knives. In every tooth the woman and the girl, running together now, under an arch of hammered brass. At the top of the arch a man in a yellow shirt bends and bites through a rope. A sheet of red water goes up into heaven.\n\n“I want that man!” I say. A thousand times I see him at his work. A thousand times I see him turn toward me with the end of the rope in his mouth.',
    quest:'My second weapon is salt water that burns. It will carry me over the jaws.'
  },
  height:{
    at:'sky',title:'The Breath',marks:['void:flight','tower:stars','form:wing','shrine:wing','wyrm:ancient'],
    hint:'Flight among the stars, wings, the kites or a dragon’s long life are high enough.',
    act:'Blow on the last coal above the weather',
    sign:'I know what it is to look down and see the little round sun on the backs of the birds. I send my breath all that way.',
    vision:'In the sore blue space between my eyes and the sun I see all Amar in a single piece. I see where the man has cut the rope. I see where the girl has swung her hammer. I see the woman put a hand up to the sky and touch the breast of a king as big as the east.\n\nHe takes off his crown to scratch the roots of his hair and his hand comes away with cities sticking to the fingers. He sucks them off one by one. Then he puts on his crown. DORU! I know you. I know the place on your forehead where my foot will go.',
    quest:'My third weapon is all the moving air. With it I shall turn in the teeth of the wind.'
  }
}
export const parts=Object.keys(voices)
export const proof=(c,k)=>voices[k].marks.some(m=>c.done(m))
export const ready=c=>parts.every(k=>c.f.seen.includes(k))
function take(c,k,far) {
  const v=voices[k],f=c.f
  f.seen.push(k)
  c.mark(k,'Heard '+v.title+' at the far side of fire')
  c.log((far?v.sign+'\n\n':'')+v.vision+'\n\n'+v.quest)
  c.xp({height:'lore',sea:'wild',pit:'craft'}[k],2)
  if(ready(c))c.log('Hammer! Salt! Breath! The fire knows me now. At the Velvet Border I can enter it entire.')
}
export const map=c=>parts.filter(k=>!c.f.seen.includes(k)).map(k=>voices[k].title+' · '+(proof(c,k)?'call at the Velvet Border or visit ':'')+c.place(voices[k].at).name).join(' · ')
export function border(c,add) {
  const f=c.f,group='Every fire'
  if(!f.started){
    if(c.at===where)add('see','Look straight through a candle',{group,hours:0,hint:'An undertaking beyond the world. Seek the same city in three distant fires. Return freely.'},()=>{
      f.started=true
      f.origin=c.past||'open'
      c.log(origin(c)[0]+'\n\nAll my life I have said this. EVERY FIRE IS THE SAME CITY BURNING. The same white stairs coiled about a tower like a snake round a hot stick. The same woman running with a pair of shutters over one arm. The same high animal noise the tower makes each time it falls.\n\nI say it before you all. I put my finger to the open end of the candle. Out of the flame a much smaller hand comes up and locks a finger round mine.\n\n“I am coming,” I say.')
    })
    return
  }
  if(!f.cry){
    if(c.at===where)add('cry','Give the city my battle cry',{group,hours:0,input:{label:'What shall the roofs of Amar cry?',initial:'UP OUT OF THE FIRE',limit:52},hint:'The same words will follow me into battle. Leave blank for the old cry.'},answer=>{
      f.cry=answer||'UP OUT OF THE FIRE'
      c.log('They ask for a sound big enough to carry through a furnace. I give it to them. “'+f.cry+'!”\n\nAmar speaks in three places at once. Iron at the Copper Delve, salt at Shingle Bay, breath above the Blue Stair. I must hear them all to go in. Those who have been far enough can bring the voices here.')
    })
    return
  }
  if(!ready(c)){
    for(const k of parts){
      const v=voices[k]
      if(f.seen.includes(k))continue
      if(c.at===v.at)add('find'+k,v.act,{group,hours:2,hint:'Hear '+v.title+' from the city of Amar.'},()=>take(c,k,false))
      if(c.at===where)add('call'+k,'Call '+v.title+' from here',{group,hint:v.hint,disabled:proof(c,k)?'':'Or go to '+c.place(v.at).name},()=>take(c,k,true))
    }
    return
  }
  if(c.at!==where)return
  if(f.end){
    if(!f.ash)add('return','Return to Amar in daylight',{group},()=>{
      c.move('wrCity');c.log('I have as much trouble folding myself through the little door as I ever did. On the other side the sky is sky all the way up.')
    })
    else add('ashes','Pass into the absence of Amar',{group},()=>{
      c.move('wrCity');c.log('A clear space in the shape of a city. My foot goes down in the middle of it. My other foot comes after.')
    })
  } else add('enter',f.gate?'Return through the wound':'Go into the fire',{group,hint:f.gate?'Resume at Amar.':'Ride the front of a burning wind. Turn back here from any battlefield.'},()=>{
    c.move(f.gate?'wrCity':'wrBlast')
    if(f.gate)c.log('I stoop under a splinter of door and there is the great god overhead still grinding his teeth.')
    else c.log('My thumb goes in up to the knuckle. I put my shoulder to the light. The colors part with a noise of wet canvas tearing from one end to the other. In I go.\n\nAnd if I had lied? If my eyes and the memory of my arms had lied?\n\nThe man in yellow comes out on his little ship made of two halves of a door and runs right over me. I catch him by the heel. Oh boy, oh man with the good strong teeth! I turn him over and kiss his face.\n\n“'+c.name+'!” he says. “At last.”')
  })
}
export function leave(c,add) {
  add('out','Step back through the candle',{group:'Velvet Border',hours:0,hint:'Return to the Velvet Border. Wounds and victories keep their place. Every fight waits.'},()=>{
    c.move(where)
    c.log('One step backward. A little rim of cold yellow grease. The great world has made room for my feet.')
  })
}
