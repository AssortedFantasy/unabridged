// Passenger numbers are public integration points for the Long Quay. A guest
// can be safe in the pantry (haul), on trial (beds), settled at a door
// (stays[i] = household number) or on the water road (sent).
export const guests=[
 ['Fellin','quiet','company','A woman in a feather bonnet slides off the chair she has been riding and bows to you. “How much do I owe for the chair?”',
  'She has run a small public nursery since the year of the Reversal. She had gone back for one last stool when the water took her.',
  'Fellin makes six copies of the little stool. On the last one she burns your initials.','At the Eight Doors a child is sitting very upright in the middle of a chair too big for her. She is learning to tell time.'],
 ['The thread boys','meals','lift','They come through the window tied to one another at the waist. Neither will be the first to untie the knot.',
  'In the old spinning loft the boys could earn a silver bit for passing a loose thread through a hundred eyes. Now one has a job ashore and one has a stomachache.',
  'They practise on clotheslines strung right across the yard. At the ends of the lines they have tied great weights.','At the Rope Walk they have a row of nails at exactly the right height to hang their coats. One hook is still empty.'],
 ['Mag Herring','company','trade','She puts a wet boot on the sill, reaches down into it and fishes out six white mice.',
  'A magician, she says. The mice have gone off their food since the crossing. She can keep the act going for another fortnight on her own.',
  'The mice turn up during supper to great applause, one in each cup of water.','In Weighwater a mouse walks the parapet of the court with a little paper flag. The crowd is three deep.'],
 ['Pax','sun','water','He has a piece of string between his teeth with a bucket on the end of it. “It’s good water,” he insists.',
  'A well finder who has lived his whole life in a tent. The first night here he wakes with the horrifying suspicion that someone has pitched a second tent on top of his.',
  'Pax marks a spot in the pantry. Three bricks down you find water in a slab of porous stone.','The school at the Writing Steps gets a new fountain. When asked to inscribe something Pax scratches the word WATER.'],
 ['Adel and Kitten','lift','quiet','“The cat first,” says a very large woman. You help her over the sill. Kitten, who is a very large man, follows.',
  'One of them has a beautiful tenor voice. Neither can hear a note of it any more. They talk with their hands, sometimes across a very great distance.',
  'They pass their language on to the rest of the house. All night the stair is perfectly still, all night it is alive with talk.','Their hands can be seen moving at the windows of the Song House and in the glass of the hall opposite.'],
 ['Crispin','water','meals','A fat red bird comes through the window carrying a nutmeg. A boy in a red jacket comes after it.',
  'He calls the bird Father. It answers in a man’s deep voice. They would like somewhere to make sweets.',
  'Little twists of dark sugar appear on the landings. Each carries the print of a beak.','At the market stall a bird takes all the orders and gives the wrong change whenever a customer says “pretty”.'],
 ['Hade','trade','sun','A man in a hat with a mirror in the brim offers to shave you for half price.',
  'Hade has been employed all his life by the same six men. Every one of them was clean shaven at the time of the disaster.',
  'He sets a mirror over each sink. At the right hour the whole house shines.','The faces of the men at the Far Berths have never looked so young.'],
 ['The Little Ones','quiet','lift','You get a basket of stone children, worn smooth at the knees by centuries of hands.',
  'They belong to a chapel that went down with its bells. In the absence of other parents they are willing to consider you.',
  'People start leaving flowers. The Little Ones are always ready to help when there is heavy work to do.','They are set out in a line along Saint Even’s wall, collecting little circles of rainwater in their open mouths.'],
 ['Iri Sail','company','quiet','She has a rope ladder tattooed down the whole length of her arm. A little ship is climbing it.',
  'She used to keep the night light at the mouth of the Orr. One night it went out. The keepers say she must have seen something terrible. She says she just fell asleep.',
  'Iri is always last up. If anyone has been left down at the table she will sit with them until they can climb.','From the Long Quay a pin of light is visible on the nights that follow. Sometimes it goes out for a minute and you know she is still there.'],
 ['Marl','meals','trade','A bookbinder has been swimming for seven years with a sealed box under one arm.',
  'In the box is a parcel of wages for an apprentice. Her name is Noa. He means to find her or one of her people.',
  'He finds Noa on his second morning ashore. She has seven apprentices of her own and a debt to each.','His new bindery keeps a box of wages high up in the rafters over the door.'],
 ['The wader','sun','company','A tall dark bird is standing in the boat. Inside its long white neck a little girl is watching the clouds.',
  'She built it herself out of cracked wicker to keep her skirt dry. You are surprised to find she can stand up inside it.',
  'For a long time you see her only in costume. The other children grow up wild to learn how it is done.','You can pick her out among the birds along the quay by the little red shoes.'],
 ['Chair Four','water','lift','It is the chair that brought Fellin to Basket End. It has come back with a little row of teeth marks along the edge.',
  'It wants to go home. Where that is, the chair itself would be hard put to say.',
  'You can carry anything on that chair and hardly feel the weight.','It waits in the stone hall where people gather to bring their complaints. Little children sit on it and kick their feet.']
]
export const guestInit=()=>({beds:Array(6).fill(-1),stays:{},sent:[],passenger:0,annex:'',crossed:false,thank:[],giftWeek:-1})
export const guestNeed=(f,i)=>f.beds[i]<0?'':guests[f.beds[i]][1]
export const gifts=(f,i)=>Object.keys(f.stays).filter(k=>f.stays[k]===i).map(k=>guests[k][2])
export const settled=(f,j)=>f.stays[j]!==undefined||f.sent.includes(j)
export const waiting=f=>f.haul.filter(j=>!settled(f,j))
export function welcome(c,r){
  const f=c.f
  for(const [i,j] of f.beds.entries()){
    if(j<0||r[i].miss.length)continue
    f.stays[j]=i;f.beds[i]=-1
    c.log(guests[j][0]+' · '+guests[j][5])
  }
}
