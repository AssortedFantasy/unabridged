// Each road has two ends. A witness from an earlier adventure can lead
// the dog back to a place even if the player has never personally been.
export const signs=['rain','ember','leaf','snow','bell']
export const symbol=i=>signs[i]
export const ends=([n])=>[Math.floor(n/10),n%10]
export const roads={
 inn:[14,'On the hearth a little wet dog shakes out his coat, soaking you to the skin. The great black dog takes him very carefully by the scruff of the neck.','key:wake','The quartermaster has remembered to order marrowbones.'],
 green:[42,'The children who used to play at desperate sieges here are grown up now. They are playing at the funeral of a king.','core:home','Kit and Rue are building a siege tower together. It has a ladder a dog can climb.'],
 woods:[20,'The trees have gone on ahead to the river. Miles of little round holes, each full to the brim of sky.','core:post','There is a letter for you in the post oak. A single oak leaf, still green.'],
 market:[31,'Nan stands out in the first snow listening for the money that falls with it. Every now and then she takes a step and bends down.','heist:quiet','The recipients of three returned heirlooms send you their best wishes. On very good paper.'],
 quay:[40,'The rope has worn through and the ferryman is standing midstream, holding the ends together under his arms.','atlas:finish','A survey clerk has left a strip of blue paper. Sail licks the gum off the back.'],
 fen:[3,'The people of the reed beds put a candle in every window of the water. On the bank a heron looks down into the last light.','fen:afloat','The whole village comes out to meet you, houses and all.'],
 coast:[1,'A single great wave is propped up over Shingle Bay on scaffolding. The shipwrights are looking for a leak.','sail:pilot','The pilots call down to you from the crest. Mind your fingers at the bottom, where the hinges are.'],
 pass:[32,'A drover in a new white smock blows through a blade of grass. Out of the mist, in perfect order, come the sheep he lost as a boy.','road:merchant','Five caravans turn out to make way for you. The snow melts in their tracks.'],
 ruin:[34,'There are tiny circles in the snow where the knights have been trying their dance steps.','key:house','The mouse cavalry come out armed with needles to salute Sir Pim’s successor.'],
 mine:[10,'There is a fire deep in the shaft. The miners are keeping it fed with drawings of the sun.','deep:river','Here is the sound of the mill stream coming back to a part of the river that has never heard it.'],
 free:[12,'Under the arcades the apprentices sew pockets into the shadows of the rich. By noon the pockets are heavy enough to pick.','silk:union','The finishers have made a little coat for Sail. The stitch used on the collar takes a full season to learn.'],
 vine:[21,'An old vintner brings you a cup of the first wine ever made on this hill. It runs uphill from your tongue to the sky.','feast:crown','A critic takes your cup, swirls it judiciously and pronounces it suitable for a dog.'],
 high:[30,'Snow falls up from an empty tent. In a little while it will be possible to say how many people were in there when the storm struck.','crag:home','The hut turns out at dawn to beat ice out of the sleeping bags. There is a collar in yours.'],
 sun:[13,'The birds have lifted off the arch, each with a stone in its claws. A cool darkness moves over the sand.','tower:split','The stonemasons have three different words for this quality of shade.'],
 fell:[23,'A ewe picks up her lamb and walks away with it in her mouth. For a moment her eyes shine green.','pack:heir','Two generations howl for you, an octave apart. Sail sings a little off key.'],
 under:[4,'A cargo of bells goes over the side in a storm. The waves break hard against the headland, each one tolling.','below:rescue','A pilot below the waterline gives a series of knocks. You tap out the answer with a heel.'],
 court:[41,'The youngest king has made a trumpet of the constitution. A long, rather lovely note comes out.','bar:admitted','For the first time in a long while the king is more interested in what you have to say than in the sound of his own voice.'],
 sky:[33,'The moon is being carried up to the washhouse. Two hundred swifts have taken the strain.','void:flight','You point out very precisely where the white stone came from. The birds stop for a better look.'],
 still:[0,'The mourners stand on the far bank. On this bank a woman is anxiously asking the dead for news of her little boy.','after:raised','A young man leans over the water and takes from her a bowl of ripe fruit.'],
 clock:[44,'Two guards are trying to set their watches by one another. They could use some help.','loop:tomorrow','Tomorrow the station will still be here. A cat settles on the warm flags, certain of it.'],
 rim:[2,'A barnacle opens on the axle of the flagship. A wind blows out of it that smells of the bottom of the sea.','tide:admiral','A mariner pushes a tiny wheel across the table to you. The ship will take orders from here.'],
 jade:[20,'On the sea wall two old rivals are shelling peas into a common bowl. Even the parrots speak softly to one another.','reef:orchard','The first mangrove of the new settlement has roots here now.'],
 steppe:[24,'Every blade of grass has gone to seed and the horses can hear it. The sound carries forty miles.','nomad:stud','A child calls a horse in from a storm, using a voice you remember.'],
 frost:[31,'In the ice under your boots a great head turns, slowly, to face the heat of your breath.','winter:team','Someone thought to leave a basket of coals for the return crossing.'],
 red:[11,'A smith and her little sister are taking turns to carry a new star into the hills. It is very heavy going.','fire:master','Each of them carries a pair of tongs you made. You test the hinge and find it true.'],
 glass:[43,'The top quarter of the forest is still standing in this world. You can see the birds on the high branches, waiting for the trunk to catch up.','mirror:free','A second you is waiting up there too, very much at ease.'],
 spire:[14,'Twelve shadows sweep across the roofs. At each noon the washing is hauled in so it can dry.','mask:baron','High up in the white town an old acquaintance opens a window for you.'],
 ink:[4,'The sand slopes into the sea. On each grain is written a word that never got past somebody’s teeth.','press:issue','Children use a single issue of your paper to put together a very convincing case against bedtime.'],
 bone:[12,'There are good wild strawberries between the first and second ribs. In the shade of the sixth the last ice is giving way.','marrow:whole','A distant pulse beats time as you walk.'],
 orchard:[22,'A little girl has led her grandfather to a tree on the spring side. They take it in turns to run round it till they are the same age.','plot:book','You can think of three perfectly good uses for the fruit.'],
 veil:[30,'The cloth hangs loose and wet across the lane. There is someone on the other side trying on your face.','dream:child','You both laugh at the first sight of one another.'],
 brass:[40,'A works whistle blows. A thousand pairs of boots are put on the wrong feet in the long dormitory and the whole town gets up dancing.','logic:designer','The brass feet of one little dancer know the figure better than any of you.']
}
// Actual alternate witnesses make unrelated careers significant on the road.
export const witnesses={
 green:['lists:champion','cards:champion'], pass:['hunt:first','road:bride'], under:['below:folio'],
 ruin:['words:graduate'],fell:['hall:ash'],court:['host:victory','host:peace'],clock:['loop:witness'],
 free:['stage:house'],still:['library:editor'],vine:['pair:home','pair:road'],coast:['sail:orchard'],
 inn:['key:house','key:ride'],high:['crag:first'],sky:['kite:round'],woods:['plot:first'],
 market:['heist:trial','heist:crown'],mine:['deep:atlas'],fen:['fen:compact'],sun:['tower:river'],
 frost:['wyrm:crossing']
}
export const known=(c,k)=>c.done(roads[k][2]) || (witnesses[k]||[]).some(c.done)
// Several roads admit mutually exclusive witnesses. Don't thank a player who
// sold seven deaths to the Crown for the quiet return of three heirlooms.
const otherStories={
  green:'A crowd gathers round you. Some younger admirers want to know if a champion’s dog can be beaten at anything.',
  pass:'Oto has had the whole story written out. A man at the fire reads your part aloud and everybody looks up.',
  under:'Three wet copies of the Small Almanac hang by their spines to dry. One is open at a page you never wrote.',
  ruin:'The school has sent a question by the shortest route. It concerns the case of a dog in possession of a road.',
  fell:'A hare shakes the last of the ash from one ear. At the top of the hill it sits up to watch you go.',
  court:'An old gunner from the Redoubt takes off his hat to you. He has a pair of earplugs on a string round his neck.',
  clock:'Some of the men from the inquiry are still here. They keep dividing up the money on the table and starting over.',
  free:'For once the audience sees you coming. Sail takes a very creditable bow.',
  still:'Six volumes hold the ferry steps above the water. The ferryman hopes you will forgive the use he has found for your work.',
  vine:'The old woman has made up a bed for two. In the morning she will find a single large hollow full of black hair.',
  coast:'Out at the pump the keeper raises a hand. A long way out to sea a tail stands up in answer.',
  inn:'A man the size of a thumb cuts a knot from Sail’s coat. It takes him three swings of an axe.',
  high:'The well party are still paying out line. At a certain mark on the rope they always say your name.',
  sky:'A boy who saw you make the round hangs on to the running board. He wants to know your best time by dog.',
  woods:'A mouse from Mallow End sits up in the leaf litter. It has had a good harvest too.',
  mine:'The last station on your map has put out a dog bowl. It is the only dry thing on the platform.',
  fen:'A copy of the charter is growing on the sluice gate. Under your name the reeds have begun to sign.',
  sun:'A schoolgirl from the well has sent a fish by post. Sail signs for it.',
  frost:'Three parties have cut steps across the ice. Each step is exactly long enough for a human foot and a dog’s paw side by side.'
}
export function witnessStory(c,k){
  if(c.done(roads[k][2]))return roads[k][3]
  if(k==='market')return c.done('heist:crown')?
    'A boy holds up a broken buckle. You see him again at the next stall, a little older, alive and well. Sail has found the road he should have taken.':
    'A clerk from the inquiry stops to take down your account. Sail puts his chin on the book when he has heard enough.'
  if(k==='pass'&&c.done('hunt:first'))return 'Ulla has sent Nip down to meet you. The two dogs have a great deal to tell one another about the underside of hedges.'
  return otherStories[k]||roads[k][3]
}
export function pattern(path){
  const seq=[],joints=[]
  let last=-1
  for(const part of path){
    let pair=ends(roads[part.k])
    if(part.r) pair.reverse()
    if(last!==-1)joints.push(last===pair[0])
    last=pair[1]
    seq.push(...pair)
  }
  return {seq,joints,light:joints.filter(Boolean).length,closed:seq.length>=4 && seq[0]===last}
}
