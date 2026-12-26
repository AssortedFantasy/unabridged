import {maps} from './maps.mjs'

// The street gives its address in six samples. Signed digits place
// adjacent bumps (1..6) or a rise and fall (7..12) on a circular strip.
export const calls={
  pool:{
    name:'Municipal baths',ear:'A ball bouncing on wet tile',plates:[1],
    voice:'“Is there still a shallow end where you are? There are some people here who can’t swim.” The voice is very large, very close. You ask for a name. “Municipal Baths. Up the steps between the two blue seals. I’ve been here eighty-six years.”',
    job:'One bather still on the diving board. Try east twice then south and let it repeat.',
    person:'Gannet',
    answer:'A small boy flies down the line, knees to his chin. The station rocks on its piles. “I do know how to swim,” he insists from inside a jar of spare fuses. “I just like it when the whole pool claps.”',
    extra:'At last the sound of him hitting the water. The echo takes so long that Tove finds room for another revolution of any tape in its tail.',
    trick:'EES'
  },
  post:{
    name:'Parcel depot',ear:'String being pulled through teeth',plates:[5,2],
    voice:'“Vanishing Street for delivery. One street in eight pieces. Do you have a dry place where I can leave it?” A blizzard of figures. A little silence. “Look, I’ve been out with this thing for almost three hundred years.”',
    job:'Collect three pieces of the same man. A and B can cross and share a square.',
    person:'Pim',
    answer:'“My hands before my head, please, I have to catch it.” Pim speaks with the tidy diction of a man who has received precisely what he ordered. His fingers begin tapping at once on the surface of the glass. He was writing a book when the sky went.',
    extra:'Pim dictating his book. A directory of smells. The entire first chapter is different sorts of hot paper. Tove has you make a copy for the Lettered Coast.',
    trick:'SSSE'
  },
  film:{
    name:'The Little Thrill',ear:'A kiss, backwards',plates:[6,-3],
    voice:'“Tonight only, tonight only, tonight only.” The sound of a big room taking a breath. “It was always tonight. I had just dimmed my lights. Whatever came through the roof burned the picture into me. Could you help me change the reel?”',
    job:'Find the projectionist and her shadow. An arrow pushes once even if you pause on it.',
    person:'Lo',
    answer:'“That’s my shadow, all right. She stayed for the end.” Lo goes straight to work. She finds she can throw a picture on the ice by winking very fast in a valve. The first thing she shows you is two sisters stripping a bed and making it up again in the same shot.',
    extra:'The final frame. White heat, a row of heads, and in the aisle a figure with its hand up. A beam is coming out of that hand.',
    trick:'ENNSSE'
  },
  tank:{
    name:'Longleg water tower',ear:'One drop a mile deep',plates:[8,4],
    voice:'“Go on, ask me how many cups of tea I’ve made.” When you oblige, Longleg has forgotten the number. The tank is near empty. Through the belly of it you hear a woman calling down to somebody to shift the ladder.',
    job:'Get the steeplejack down in one piece. Put A on +, then step B through ! on the next beat.',
    person:'Sen',
    answer:'Sen comes through with a rivet between her lips. She makes Tove stand well back and spits it through a hole in the grille. You hear it hit the far wall. Tove walks over to put her finger in the dent. “So you can move things.”',
    extra:'A saucepan held under the leak. On every plink a voice says a different number. Sen was measuring the speed of the fire by counting the water that turned to steam.',
    trick:'ESEWSNS'
  },
  cells:{
    name:'The remand house',ear:'Keys on a long chain',plates:[-2,12,4],
    voice:'“No visitors. An order to release? Ah. Present it to my governor. Yes, I know he is dead. All respectable people are. Have you checked both my wings?” Under this a child’s game of naming flowers in alphabetical order has got stuck at Q.',
    job:'Pick up both sides of a conversation. Hold the switch with B. Both heads hear the same orders.',
    person:'Quince',
    answer:'“My name was the only one they could think of.” Quince had the keys. She also had a list. On the last night she let everybody go except the prisoner who had asked to stay. “He said there was somebody outside with a gun. There often was.”',
    extra:'“Please tell my brother it was my idea,” says the man inside. The visitor book slams. On the flyleaf, in the round hand of a schoolboy, a drawing of a hand throwing light.',
    trick:'ENESSEW'
  },
  crater:{
    name:'Fourth of May',ear:'Six hundred windows going at once',plates:[7,7,-5],
    voice:'“I don’t remember having walls.” Tove takes down the street plan and rubs a wet finger where the school should be. Nothing there but a scorch. “I remember being very wide and very hot. Gulls came to me after it rained.”',
    job:'Pull a voice out of three broken windows. The hollow runs to four laps.',
    person:'Moss',
    answer:'Moss is an old man wearing a school coat with the sleeves let out. He’d come to pick up his son. “Three hundred years? My knee still hurts where I went down on it.” He wants to hear the seabirds. Tove opens the window.',
    extra:'It takes two hearings to separate the blows. The first made the hollow. The second, just behind it, lifted the town clean out of the ground. They came from opposite directions.',
    trick:'ENNESSW'
  },
  box:{
    name:'Telephone kiosk',ear:'Somebody paying for another minute',plates:[-8,4,10],
    voice:'“I can keep one call open. As long as there’s credit. There’s a lot of credit. Who’s that on the line? I can barely hear you over the sound of the money going in.”',
    job:'A call in three instalments. B idles on the first beat, then copies A one beat behind, even between laps.',
    person:'Aunt Bell',
    answer:'“I was calling to say we wouldn’t be coming to dinner.” Aunt Bell is the size of the head of a pin. Every coin she put into the box made her a little smaller. “They’ll have taken the pie out by now.”',
    extra:'A ringing sound that goes on well after Bell hangs up. Somebody is trying to ring back. Under the bell you hear the unmistakable squeak of Tove’s chair.',
    trick:'ENENSS'
  },
  station:{
    name:'Sleet Four',ear:'Your own chair scraping the floor',plates:[-12,-6,8,3],
    voice:'A hut speaks with the voice of its stove. “I sometimes get this dream where I’m a man standing in the aisle at the pictures. And then I wake up and I’m being built, again and again, by somebody with frostbite in both hands.” Tove touches the stovepipe. “That would be me.”',
    job:'Collect the last three words. B turns right relative to each command. East sends B south.',
    person:'Ivo',
    answer:'“Don’t shoot back.” The words reach you first, then the man who said them. One hand is burnt black to the wrist. “It was a camera,” he says. “They thought they were under fire.”\n\nTove has been picking at a thread in her glove. “I was fourteen. My brother made me the camera. I wanted to see who was out there.”',
    extra:'On the other side of the flare, one sharp picture of Tove as a girl with a great lens like a peony opening in her hands. She has a gap between her teeth. She is laughing.',
    trick:'SESWNNEE'
  }
}
export const keys=Object.keys(calls)
for(const id of keys)calls[id].b=maps[id]
