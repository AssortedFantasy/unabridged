// Numbered like the ship and the house, reading by rows. turn in quarter turns clockwise.
export const lots={
  1:{name:'Rocking horse',body:'horse',weight:2,turn:-1,rule:'Approach in a boot. He knows the sound of a farrier.',
    power:'Jump two by one as a wooden horse.',
    meet:'You put a nail between your lips and offer him your back like a mounting block. Horse and rider seesaw down to one small shape.',
    land:'A horse on varnished rockers gets further in a year than most people do with legs. Soldier has been to all four corners of the earth in packing straw. He has a good idea where they hid the fifth.'},
  2:{name:'Funeral veil',body:'veil',weight:1,turn:1,rule:'Take her out of sight of the next inspection.',
    power:'Once aboard each trip, hide a change under the veil.',
    meet:'You become a square of black gauze and land on her. For a moment the holes line up so exactly that the world is quite bright.',
    land:'Rennet was worn at the funeral of her whole village. “It was an odd service,” she says. “Everybody attended. Nobody died. After the burial they all went home to bed.”'},
  3:{name:'Pier glass',body:'glass',weight:1,turn:2,rule:'Reflect an inspection here or carry a smoked lens.',
    power:'Exchange opposite corners as a looking glass.',
    meet:'The inspector sees his own face. The glass was prepared to live the rest of her life with that face. You give her a choice of nine.',
    land:'The glass chooses the reflection of a kestrel pinned high in the wind. In the mornings she lets herself out through her own silver backing and hunts.'},
  4:{name:'Tea urn',body:'urn',weight:2,turn:1,rule:'Go in stone cold (0 suspicion) or cool her with a fish.',
    power:'One more weight in your belly on future boardings.',
    meet:'You let the fire go out under her skirts. She is so full of old heat she can say the names of her hundred and thirty children in one breath before she goes cold.',
    land:'Her children are tea shops. Their mother lights up at the sight of all that driftwood. “The first one I had to start myself. Those are the hard ones.”'},
  5:{name:'Dinner bell',body:'bell',weight:1,turn:-1,rule:'Bring at least two weight inside you to make up a table.',
    power:'Call the next inspection to your room once per boarding.',
    meet:'At the sound of a little company the bell crawls right in beside your tongue. It has been a hard winter for a thing that lives on conversation.',
    land:'For the first few days the dinner bell has very little to say. Then we find someone who knows the gestures. The bell gives a long speech about the food in the servants’ hall.'},
  6:{name:'Cake trolley',body:'cart',weight:2,turn:0,rule:'Arrive on a rug. Her wheels can’t stop on the bare deck.',
    power:'Roll two rooms in a straight line as a cake trolley.',
    meet:'You catch her on the run. Four small angry castors revolve in your belly. Someone has kept the top layer of a wedding cake for forty years.',
    land:'She smells of sugar and beef dripping. “You’re the first one of your kind I ever saw pay for a ticket.” The ticket, she says, is the piece missing from the back of your head.'},
  8:{name:'Wedding bed',body:'bed',weight:2,turn:0,rule:'Always willing. Start here.',
    power:'Two extra knocks on future boardings. Become a house with three pieces including the bed.',
    meet:'You turn into a bed directly under the bed. A fine set of bunks. Upstairs a woman rolls over. Downstairs you feel her reach into the gap and take your hand.',
    land:'The bed puts out four feet on the sand and walks straight into the surf. It rides high and dry.\n\n“Where’s the woman?” you ask.\n\n“Out at sea with the others. You felt her from here? We’re getting close.” The bed will teach you how to be a house. You need two other pieces of furniture for ballast.'},
  9:{name:'Rent book',body:'book',weight:1,turn:2,rule:'Bring an ordinary parcel as surety or spend 1 coin.',
    power:'See the next three inspections. Receive 1 coin per ordinary parcel.',
    meet:'Your mouth takes on the shape of a page. The book writes its name all the way across your teeth in figures half an inch high.',
    land:'The book can account for every penny except the price of the ground under the village. Eighty acres, paid for in full by a woman who gave her occupation as a shoal of fish.'}
}
export const positions=[1,2,3,4,5,6,7,8,9]
export const rooms=['','Nursery','Chapel','Salon','Kitchen','Rotunda','Pantry','Gangway','Cabin','Office']
export const pieces=f=>Object.keys(f.saved).length
export const ready=f=>f.saved[8]&&pieces(f)>=3
export const goods={cloth:'linen',salt:'salt pig',ink:'inkwell',oil:'lamp',rope:'hammock',iron:'flatiron',herb:'tea tin',gem:'ruby stud'}
export const keys=Object.keys(goods)
export function stock(c){
  const bag=[...keys], cargo={}
  for(const pos of positions)if(pos!==7)cargo[pos]=bag.splice(c.rand(bag.length),1)[0]
  return cargo
}
