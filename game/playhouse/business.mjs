// Optional collaborators can add a new gag to each prop change here. Index by receiving actor, then object.
const takes=[
  [
    'Peal dons the mitre. It is still occupied by his predecessor’s wig.',
    'Peal takes the fish by the gills. “I should like the two of you to shake hands.”',
    'Peal squints through the ring. “A very small parish.”',
    'Peal blows out the fuse and makes a wish. It lights itself again.',
    'Peal reads down the bill in the tone usually reserved for the slain.',
    'Thunder rolls out from under Peal’s cassock. “That I deny.”'
  ],[
    'The bear puts on the mitre back to front. The audience see a pair of extremely white ears.',
    'The bear and the salmon can look one another in the face again.',
    'The bear tries on the ring. One fine hair at a time.',
    'The bear listens to the bomb. Tucks it up under one arm and ticks back.',
    'The bear signs for the lot. A very big B and then rather a thin line all the way down.',
    'The bear shakes itself. For a moment there is no visibility in the front stalls.'
  ],[
    'Fee fits the mitre down over her eyes. “You’ll have to describe him.”',
    'Fee offers the fish a cigarette. The fish takes two.',
    'Fee slips the ring into her cheek for safekeeping. “I will if I feel like it.”',
    'Fee holds the bomb at arm’s length. “What a forward little thing!”',
    'Fee sees what they’re asking for the use of a spoon. She takes it with her.',
    'Fee powders the cloud. In the flash you can see a little row of mountains inside it.'
  ],[
    'Aunt plants both feet in the mitre. “I shall require another.”',
    'Aunt weighs the fish on her palm. “Half a pound more and I could have stood for Parliament.”',
    'Aunt appraises the ring with a tooth she has for the purpose.',
    'Aunt gets the bomb back. All the way up in the gods a man shuts his book.',
    'Aunt circles the total. “At least it won’t be a pauper’s funeral.”',
    'Aunt wrings out a small rainbow and stuffs it down her front.'
  ],[
    'Dan opens the mitre to the light. “Somebody’s been using it for chips.”',
    'Dan presents the salmon. It makes a little bow to each table in turn.',
    'Dan is obliged to carry the ring on one knee. It makes for a remarkable turn of speed.',
    'Dan sticks a sprig of parsley in the fuse and passes on.',
    'Dan holds out the bill and everyone assumes a look of profound deafness.',
    'Dan takes the cloud by its black lining. “We can have it turned for you by Thursday.”'
  ],[
    'The King puts on the mitre. “How terribly local everything looks!”',
    'The King puts the fish up to his ear. “It’s the Admiralty.”',
    'The King raises the ring to his mouth and blows. A little heir floats away.',
    'The King weighs the bomb. “Could we have an even dozen for the shooting?”',
    'The King checks both sides of the bill for the name of an enemy power.',
    'The cloud recognises its master and soaks him to the skin.'
  ]
]
export function business(before,after,cue){
  if(cue===10) return 'A tearing noise as everybody tries to let go of the property glued to their hands.'
  const crowd=after.groups.find(g=>g.length>=4)
  if(crowd) return [
     'For one second there are too many arms. When the surplus ones go away somebody shakes hands with a sleeve.',
     'They emerge arm in arm in order of height. Each takes a tiny step in a different direction. The noise is expensive.',
     'A sound like a cabinet full of china falling down a very long flight of stairs. The company sidle away, still smiling.'
  ][(after.beat+crowd[0])%3]
  const pool=after.groups.flat()
  if(!pool.length) return [
    'The doors slam in perfect time. A lady in the boxes begins to conduct.',
    'The yacht rolls. Everybody braces against a door just in time to go through it.',
    'No one meets. For a moment everyone can think of the very thing to say.',
    'A steward goes the length of the ship on a small patch of spilled soup.'
  ][(after.beat+cue)%4]
  const i=pool[(before.beat+cue)%pool.length]
  return takes[i][after.hand[i]]
}
export const wings=[
  'You go to take the bear’s head off. A warm brown paw closes over your hand. “I should be much obliged,” says a voice from the general area of the teeth, “if you wouldn’t.”',
  'In the flies you find a row of short dresses on pegs labelled FEE, SIX to FEE, FIFTEEN. “We had to make those,” says the carpenter. “She asked where she’d been.”',
  'A man in wet shoes walks past. As he goes by, the prompt book flips itself open to a page printed in very small type. KING, still sinking.',
  'During the interval a boy with a tray goes from seat to seat selling dried apples. The passengers watch him through the holes in the scenery. “You mean he can stop doing it?” says Dan.',
  'Under the bath is a little patch of what appears to be open sea. Half a mile down, where there should only be a cellar, a light switches on.',
  'You find a letter from the King in the pocket of your coat. WILL YOU COME DOWN AFTER, it says. The page is wet. You can see all the way through it to the palm of your hand.',
  '“Where do you go at the end?” you ask. Fee runs a finger round the rim of a glass. “It depends if there’s a party afterwards.” There is a very long pause. “There never is.”',
  'You are taking your bow when the King’s hand comes up between the boards. It makes a little stirring motion, as if there’s something he can’t quite put into words. Then it goes down. The curtain rises on an empty ship.'
]
