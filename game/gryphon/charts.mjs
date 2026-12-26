import {foe as e} from './flight.mjs'
export const charts={
  rookery:{
    name:'The rookery at Needle Fleet',limit:9,hp:8,gates:['A5','C3','E5'],star:'D2',
    enemy:[e('tower','C5',4,1),e('owl','E3 A3',2,2)],
    intro:'In a ships’ graveyard on the edge of the sky the last brood of white gryphons is being sold by the pound. Hold the three cranes to lower the cages.',
    tip:'The cub can hold any crane. Land on one, call the cub to follow, leap away and tell the cub to stay.',
    end:'The cranes drop their slings. Most of the buyers run. One goes down on his knees and stays there weeping as a dozen pairs of wings unfold. “I thought you’d be no bigger than a hawk.” He opens his hands to show you the little leather jesses he has made.'
  },
  jesses:{
    name:'Black leather',limit:10,hp:8,cut:['A3','C4','E2'],star:'B5',
    enemy:[e('tower','C3',4,1),e('hawk','B2 D3 B4 A2',5,0,'The Egg Baron')],
    intro:'The man who took the eggs wears a fortune in white feathers. One black leash runs from the rings of his left hand to every rookery in Burel. Slice through all three.',
    tip:'The cub stretches a second line to the moving rider with the spinning trick. Try it on an edge of the board.',
    end:'They take the feathers off him one by one. There is almost nothing underneath. Six tiny gold rings and the rough clay shape of a man. An old receipt, made out to the royal household.'
  },
  whitewing:{
    name:'The wild reunion',limit:12,hp:9,gates:['A4','D2','D5'],rescue:['E3','B4'],star:'C3',
    enemy:[e('sun','A3 B2 C1 D2 E3 D4 C5 B4',5),e('tower','C3',4),e('hawk','E5',3,1)],
    intro:'On a narrow ledge something vast and white has been sitting for seven years. Bring her the last of her eggs. Hold the three cliffs until she can stand.',
    tip:'A cub trained to draw fire silences any gun that could hit it. Leave it in the path of the sun.',
    end:'The egg is empty. The old gryphon turns it over in her paws until she finds the little chipped toothmark in the shell. She lifts her head. From everywhere in the sky her children are coming home.'
  },
  tree:{
    name:'The empty throne',limit:12,hp:10,cut:['B3','D3'],gates:['A3','E3'],
    enemy:[e('sun','C3',7,0,'The Regalia'),e('owl','B4 D4 D2 B2',3,1),e('hawk','D4 D2 B2 B4',2,2)],
    intro:'A crown the size of a town is rolling downhill, gathering everything gilded on the way. Cut off the two weights. Defeat the crown and put your birds to north and south.',
    end:'The crown splits down the middle. Out of it rolls a little boy’s wooden sword.'
  },
  ring:{
    name:'A flight around the sun',limit:12,hp:10,mirror:true,touch:['A1','A5','E1','E5'],cut:['B4','B2'],gates:['A2','D2'],
    enemy:[e('sun','C3',5,2),e('tower','D2 B4',2,1),e('tower','B2 D4',2,1)],
    intro:'Take a corner each. Thread the corners through the sky, cut both black ties and meet across the heart of the country.',
    end:'There is a lurch. For a moment you can see your feet dangling from the stars. Then it takes. The whole cloak is spinning on a shaft of light.'
  },
  FG:{
    name:'The brass octave',limit:6,mirror:true,touch:['C5','E3','D2','B4','A2','D5'],star:'A1',
    enemy:[e('tower','C3',4),e('hawk','D4 B2',2,1)],
    intro:'In Glass each bell has a twin. One sounds the hours we have lived, the other the hours we have left. Silence six before they finish counting.',
    end:'The bellfounders climb into their own creations to hammer the numbers out from inside. When they emerge one of them is laughing. She is a hundred and four.'
  },
  BG:{
    name:'Wolves of the salt flats',limit:10,hp:9,mirror:true,clear:true,star:'A3',fire:['C3'],fruit:['A3'],
    enemy:[e('dog','C1 E3 C5 A3',3),e('dog','C5 A3 C1 E3',3),e('owl','D2 B4',4),e('owl','B4 D2',4),e('tower','C3',5,2)],
    intro:'A winter pack stalks the salt pans. Their pawprints come up through the glass in the shape of human hands. Break their silver collars.',
    end:'The wolves sit up. They remove their masks and shake out their long black hair. “We’ve been the king’s hunt for so long. Can we still eat with you?”'
  },
  VG:{
    name:'The double wedding',limit:11,hp:9,mirror:true,cut:['B2','C3','D5'],gates:['A1','A5'],star:'B5',
    enemy:[e('sun','C3',6,2,'The Bride of Glass'),e('tower','A4 E2',2),e('hawk','D5 B1',3,1)],
    intro:'A mirror dressed as a bride is coming up the aisle. Cut the three veils, defeat her and close the west doors. Whoever you see in the glass, keep your hands on the reins.',
    end:'A soft furred nose nudges the silver splinters. Thimble sits grieving over a white cub that nobody else could see.'
  },
  VM:{
    name:'Small May’s last suit',limit:7,rescue:['C2','D5'],cut:['C3'],star:'A5',fruit:['D2'],
    enemy:[e('sun','D3 C1 B3 C5',5,0,'The Wedding Coat'),e('tower','A4',2,1)],
    intro:'The coat stands up, sweeps its train over a chimney and gallops after the tailor. Free the train from its hook, rescue Small May and defeat the coat.',
    end:'The tailor climbs down with his work under one arm. “I thought I wanted a wife. Now I think I just wanted to make a very fine coat.”'
  },
  school:{
    name:'A knight’s breakfast',start:['A1'],limit:5,touch:['C1'],land:['E3'],
    tip:'Try C2 via C1, then E3. Each leap goes two along and one across. Swap the bend for free.',
    intro:'A hard-boiled egg in a silver cup at C1. A very small knight with a spoon at E3. “Don’t break it,” says the knight. He means the cup.',
    end:'The knight sits down in the grass to eat. “You thought I meant to share?” He has a pipe for a voice and down all along his neck. “I’m Sir Berwin. I’ve been seven since the trouble started.”'
  },
  pair:{
    name:'The red ribbon',limit:6,cut:['C3'],star:'A3',
    tip:'Line up in a row or column with C3 strictly between you. Try Crumb to B3 and Thimble to D3.',
    intro:'A red ribbon streams from a pole in the middle of the kingdom. Fly either bird. Let the gold thread between their tails take it off.',
    end:'It sings as it breaks. A rent opens in the sky. Through it twenty-five square parishes come into view, all sewn into one enormous flying cloak. A line of black towers fires a salute straight at you.\n\n“Somebody gave the lining orders to come out and kill us,” says Berwin. “You’re a knight now. Do something.”'
  },
  bells:{
    name:'The bells of Feast',limit:7,touch:['B1','D3','B5'],fruit:['D4'],star:'E5',
    enemy:[e('tower','C3',3),e('owl','E4',2,1)],
    intro:'The bellfounders lowered the three little bells on silk fishing lines to hide them. Now there are men offshore hauling on the lines. Get there first.',
    tip:'Foes fire after your leap. Strike at the bend and landing. The hint shows nerve left after both birds take fire.',
    end:'You bring home a peal. At the third note the smiths wake from their seven years’ sleep. One sees Berwin, calls him Daddy and falls at his feet.\n\nHe goes to sit with her in the forge until the tremor in his hands passes.'
  },
  brine:{
    name:'The salt gaols',limit:8,cut:['B2','D4'],fire:['C2','C4'],star:'A5',fruit:['D2'],
    enemy:[e('hawk','C3',3,1),e('dog','D3 E3',2,2)],
    intro:'A chain runs through the ankles of every girl who has refused the king. Draw the gold tight across each lock. The salt burns like lime.',
    tip:'Stretch the line in a row or file. Both birds can land on a lock safely but it only opens between them.',
    end:'The last girl goes back for a shawl. She is in there a long time. When she comes out the gaoler is wrapped in it. “She said no too, once.”'
  },
  bride:{
    name:'The wedding chase',limit:8,rescue:['C4','B1'],star:'C5',fruit:['B4'],
    enemy:[e('owl','C3',2),e('tower','D5 D4 D3 D2',3,2,'Dame Hester')],
    intro:'The runaway groom has hidden in a hayrick. Dame Hester pursues him on a red sea-eagle. Bring him to the chapel of annulments and defeat her.',
    tip:'Cross your partner at the bend to take their passenger. Finish Hester with the gold line to take her alive.',
    end:'The groom puts the paper away in his shoe and walks uphill to another chapel, where a somewhat older man has been waiting for him in a very good suit.'
  },
  crown:{
    name:'The two ivory gates',limit:10,gates:['A5','E5'],star:'C3',fruit:['E3','A3'],
    enemy:[e('sun','C5',5,0,'The Lord of Pins'),e('owl','A4 C2 E4 C2',2,2),e('hawk','E4 C3 A4 C3',2,1)],
    intro:'The royal chamberlain has become a scarecrow stuffed with thousands of silver pins. His fine long hands are the same. One turns the key in the left gate, one the right.',
    tip:'Defeat the Lord and finish with one bird on each gate. Gold deals one extra point to every foe between the birds.',
    end:'Beyond the gates is a vast naked man standing ankle deep in the sea. He is holding up the sky between finger and thumb. He sees Berwin.\n\n“Son,” he says in a voice that rocks you in the saddle. “I can’t wear it any more. There’s a whole country on the other side.”'
  }
}
