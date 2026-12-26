// The underside of the Six Houses. Rooms open independently of the book.
// f.won[id] records which child struck last. f.names tracks clean victories
// with a particular witness and can still grow after the history is settled.
export const chambers={
  pot:{
    name:'The porridge pot',need:[],teeth:[4,1,3,2,1,2],body:24,
    plan:[[0,4],[3,4],[2,5],[1,6],[4,6],[5,9]],
    enemy:'the cook',wish:0,
    first:'You open the lid and a child barely big enough to sit up steadies herself on the rim with one fat fist. Beyond her the walls of the dormitory go up a mile into the steam. The cook says the surest way to cure a little curse is to eat it young.',
    rule:'The cook swallows all the teeth at her target. They block one damage each. The mouth returns to A after F.',
    win:'The great jaws come together on a wooden spoon. Odo takes the lid off all the other pots. Each one has a minute child in it. Each child when lifted out evaporates into the likeness of some sharp thing, a penknife, a hart’s horn, a nail. The one who steadies herself against your hand becomes a brass key.',
    echo:'Among the children’s things you find a list of words they were born from. The entry beside the key says “Let her look after them all, then.”'
  },
  yard:{
    name:'The ivory orchard',need:['pot'],teeth:[3,3,0,2,4,2],body:34,
    plan:[[4,6],[0,5],[1,5],[3,7],[2,4],[5,7]],
    enemy:'the gamekeeper',wish:1,
    first:'Between the white apples, an enormous woman with scissors is cutting the children down and sorting them into pails by the colour of their eyes. Flor has been waiting for her in the tall grass.',
    rule:'Every other beat, starting now, the gamekeeper sets a fence on the bowl she last attacked. You cannot start there next beat. The trees drop one tooth opposite each attack.',
    win:'“Throw them away,” says the gamekeeper. “I’m sorry. They should never have been wished on anyone.” Flor turns both pails over in the long grass. A hundred little mouths begin to chew.',
    echo:'An old name cut into the bark right at the base of the tree. You know the handwriting. Mother Dight was younger than any of them when she came here.'
  },
  boat:{
    name:'The bucket fleet',need:['pot'],teeth:[2,0,2,2,5,3],body:33,
    plan:[[3,6],[0,4],[4,7],[5,7],[2,5],[1,8]],
    enemy:'the ferryman',wish:2,tide:1,
    first:'The ferryman has a long loop of rope in the water. The buckets circle on it like beads on a string. In each one a child has been sitting for years with her knees against her chin. When he sees Wren he takes the handle of the windlass out of his coat.',
    rule:'After each attack all the teeth float one bowl forward. The mouth stays with the ferryman.',
    win:'The windlass runs out. The boat remains perfectly still while the whole length of the river slips backwards through the loop. There is the ferryman as a boy, trying to tip a bucket far enough over to drink. Nobody has taught him how to get out.',
    echo:'On the wet side of the planks some small hand has scratched two faces. One much more carefully than the other. A likeness of you at a great age, and a likeness of you as you are today.'
  },
  mint:{
    name:'The last coin',need:['yard','boat'],teeth:[0,2,4,1,6,3],body:39,
    plan:[[4,8],[1,5],[0,7],[3,7],[5,6],[2,8]],
    enemy:'the moneyer',wish:3,
    first:'Lying in a bed cut to the shape of a crown piece is a woman who cannot raise her head. Everything she has ever given to anybody is nailed to her hair. The moneyer takes a hot iron out and asks you to hold her still.',
    rule:'Armour 3 against hits, except for a finish at the mouth itself. Every third beat the moneyer mints three fresh teeth opposite the strike.',
    win:'When you take the first nail out of her hair, a stocking falls at your feet. Enid recognizes it. She sits down very hard and begins to pull. Out come all the clothes she wore as a child. Then a thin bundle of notes signed by her mother.',
    echo:'“I wish for you a daughter just like you.” In all the languages Enid can read, and two she can’t. This is how a debt passes down.'
  },
  hour:{
    name:'The borrowed war',need:['yard','boat'],teeth:[3,2,4,1,4,1],body:42,
    plan:[[1,6],[5,4],[1,8],[3,8],[0,6],[4,7]],
    enemy:'the quartermaster',wish:4,
    first:'On both banks an army in identical coats, right down to the pattern of biscuit crumbs on the left breast. An officer is sawing one child down the middle, to make a pair of standard bearers. Alice gets between them and takes the saw in her hands.',
    rule:'Two mouths each beat. The second is opposite the first and bites for 3. You can stifle both with a single landing at E.',
    win:'They are so much alike that if a man so much as looks into the eyes of his own double the two fly together like hairs in a comb. Soon there is one army up to its waist in water asking in a perfectly ordinary voice for the way home.',
    echo:'You find the order to split the children. Half of each to act as the curse, half to bear it. Each half to think the other guilty. The signature says Dight.'
  },
  nest:{
    name:'The empty nest',need:['mint','hour'],teeth:[4,2,3,4,3,4],body:56,
    plan:[[2,7],[1,6],[4,8],[3,5],[0,7],[5,10]],
    enemy:'your other half',wish:5,
    first:'In a dry place under a punt there is a woman your age. In her left hand a wooden rook. She looks very tired. “I had the children on my side too,” she says. “I kept them from growing teeth, mostly. If you don’t mind, this time I want to go out and walk about in the world.”',
    rule:'Your double imitates you. Repeating the last landing deals half damage. Under half life she sends all the teeth one bowl backwards after her bite.',
    win:'The last thing to fall is the little rook. She looks at her empty hand. You put yours inside it. You have the same faint dirt in the creases, the same red at the tips of the nails. “There,” says Jo, pushing all the birds aside to get a good look. “Now tell me which of you my mother meant.”',
    echo:'From the breast of her dress a sealed note. “I wish I could be in two places at once.” Jo reads it out. There is no signature. The other woman looks across at you as though you might be able to remember.'
  },
  ember:{
    name:'The coals of Amar',need:['pot'],teeth:[0,5,2,3,4,2],body:43,
    plan:[[1,7],[2,7],[3,7],[4,7],[5,7],[0,7]],
    enemy:'the red wind',wish:-1,
    first:'A coal from a city inside a candle. A wish lives in it, one of the old ones. “May you feel what I felt.” When you touch it with your tongue a furnace door swings open in your chest.',
    rule:'The wind blows three teeth from the mouth into the next bowl before it bites. Land directly at the mouth to pin them there. All six finishers can claim the coal.',
    win:'The red wind runs out on the surface of the water. A last white spark comes to rest in the hollow of your hand. You blow on it. A thousand little creatures, bright as the spaces between the teeth of a comb, fly up out of your palm.',
    echo:'In the heart of a coal the ordinary warmth of one small animal curled against another.'
  }
}
export function access(c,k){
  const f=c.f,s=chambers[k]
  if(k==='ember'&&!c.done('wrath:gate'))return false
  if(s.need.some(x=>!f.won[x]))return false
  return k!=='nest'||Object.keys(f.results).length===6
}
