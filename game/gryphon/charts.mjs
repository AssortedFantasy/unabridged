import {foe as e} from './flight.mjs'
export const charts={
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
