// Paths are per horse, in lead order. Each digit is a required stop (0..4
// in signals.mjs). Holds are checked after a beat, not merely on arrival.
export const watches={
  lesson:{
    name:'The backward patrol',limit:4,paths:['34','0','','',''],
    intro:'Nan crooks a foreleg for you to stand on. From her back the loose ends of the village manes hang within reach. Pull on one and the corporal in the next village will feel it. “The little girl on my back has an examination in Longhair. Then I must be at the Cup by sunset. Send Coal to do my turn at the Fold.”',
    end:'In Longhair the child climbs down, writes her name on a slate and climbs back up. A minute later a man in a broad new hat is lifting her from the saddle at the Cup. Nan is very still until he gives her a little nod.\n\n“My first human to get into college,” she says. “Now let’s see what you can do with two hands.”',
    prize:'Open double signals and the common post. One road patrol.'
  },
  lamps:{
    name:'Lamps in the yellow ward',limit:7,paths:['1','24','3','04','1'],
    shut:['','14','23','03','12'],
    intro:'The babies born this week at the Cup are yellow, every one of them. At night the women put them in cradles under blue glass. Send two new lamps from opposite ends of the plain. Keep Soap out of the kiln smoke if you can. She has a bad chest.',
    end:'Five tiny horses glow under the blue panes. At the foot of each bed a little human head is nodding off. The doctor takes off his glasses and falls asleep as soon as they leave his face.',
    prize:'Clinic comb and the night census.'
  },
  census:{
    name:'The night census',limit:12,paths:['24','302','40','1','23'],
    shut:['14','','24','12','03','34','01'],
    hold:[[3,0,2],[5,3,1]],
    intro:'A tax collector is counting feet. The trick with a census, says Nan, is to have a reliable witness in each town when the count is taken. At the Pans, Nan knows that a certain three-legged pony has been charged for four feet every spring of his life. Minnow is to witness the count of army mounts at the Kilns.',
    end:'A figure in the margin turns out to be the difference between an army on paper and an army in a field. There are seventy-two fewer mares than the crown pays for. The missing rations have been going to the foals in the barracks.\n\nNan makes two copies. “One for the collector,” she says. “One to send to the mothers before he gets home.”',
    prize:'A second patrol and access to the fifth string.'
  },
  queen:{
    name:'Every third foal',limit:6,paths:['134','0','13','20','2'],
    forbidden:[0,4,4],
    intro:'At the Kilns a bay mare licks the crown off a newborn forehead. Every third foal belongs to Lather. This one’s mother fought at the salt spring and has an exemption, if Nan can bring it to the Cup. Keep her away until the officers looking for her have gone after the third beat.',
    end:'The ink is still wet. Lather bends an ear to the mare through the bars. “I said every third,” she says. The mare gives her the terrible privilege of listening to a foal breathe. By the time they open the bars there is a copy of the exemption at every spring.',
    prize:'End the levy on veterans’ foals. Retirees guard the roads into the Cup.'
  },
  canal:{
    name:'The lower water',limit:7,paths:['34','243','14','12','10'],
    shut:['01','12','14','03','23','03','24'],
    intro:'The sluice keepers measure the flow by tossing in a little red ball at each fork. Only the upstream towns have enough water to float one. Carry the balls overland to the four weirs before the inspectors count them. Each opening of a gate closes a road.',
    end:'The inspectors are still counting when the same red ball washes past them for the third time. At the next division the mare who lives farthest downstream gets to set the weights. You can hear the hooves of the lock ponies turning all night.',
    prize:'Give the Pans and Fold first water. Float freight from full locks. Keepers guard the roads out of the Pans.'
  },
  wild:{
    name:'The unmounted',limit:6,paths:['24','30','14','02','13'],
    hold:[[2,3,0],[4,2,1]],
    intro:'A woman left at a post station asks how her mother will know when she dies now the dispatches are gone. The wild stallion puts his nose in her hand. A horse can choose to go. Minnow must meet the mother at the Fold. Soap must stop for the station girl at the Kilns.',
    end:'The next time a letter travels by horse it goes in an open hand. At the bottom of the page two words in a large uncertain script. “I came.” Oto recognises the handwriting of his husband.',
    prize:'Open a voluntary post. Every fare and sale by telegraph earns two extra coins.'
  },
  lake:{
    name:'The rider who would not finish',limit:10,paths:['23','024','140','412','30'],
    hold:[[3,4,3],[5,2,4]],shut:['24','','12','03','','14','34',''],
    intro:'Deep in the grandstand there is a lady holding out a sash, waiting to present it to the first rider home. The race was stopped a century ago. Reconstruct the last lap. Thistle takes the outside rail through Longhair on the third beat. On the fifth, Soap must be at the royal box.',
    end:'Soap stops with a hoof on either side of the white thread. The five horses turn and finish the race walking backwards in a line, each one last.\n\nThe woman in the grandstand lets the sash drift out of her hands. From the water comes a sound the people above have only ever heard at the births of their children. Someone drawing a first breath.',
    prize:'Receive the Finish sash and open a question for Zet at the Pans.'
  },
  moulting:{
    name:'The moult of the great manes',limit:8,paths:['143','234','30','201','12'],
    hold:[[2,1,2],[4,0,4],[6,3,0]],shut:['03','','34','01','12','','24','14'],
    intro:'The summer manes are coming out in armfuls. For one week in the year every wire into Longhair will be down. Send Coal to keep the Pans in touch, Nan to the Cup to take the old hair off the royal roof, then Minnow to the Fold for a new overland line. In the last of the hair the girls have found a silver ring from a desert bird.',
    end:'You stretch the pale winter mane out along the shortest way a bird could go. The slack runs out in a little puff of white dust. At the far end, in a place a horse could reach in two days only if it flew, a woman answers. “I’m Senna. We thought you’d forgotten us.”',
    prize:'Open the Fold–Pans wire. Teach the three private calls of the Salt Sound. Gain the long comb.'
  },
  islands:{
    name:'The bell under the desert',limit:10,paths:['243','014','031','421','302'],
    hold:[[2,0,2],[3,3,4],[5,4,0]],shut:['01','12','23','34','14','24','03'],
    intro:'The horses will carry a signal to the edge of the lake, but no farther. The camp at the far end of the wire is walking about under its own power. Their young ones don’t know which way to follow. Time the changes to the beat of the walking bell.',
    end:'The last little animal comes up the ramp from the black water. The man in the watch house reaches up to touch what he thinks is the flank of a mountain. A head bigger than the watch house itself turns round to see him. The horses in the yard all take a step backwards.\n\nIt kneels. One by one the old horses mount up.',
    prize:'A moving sixth station on the Sound and a third patrol.'
  }
}
