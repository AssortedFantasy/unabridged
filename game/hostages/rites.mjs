import {gate as g,mark as m,caught as has,count} from './flight.mjs'
const roses=['red','white','gold']
const ribbons=['silk','spurs','mane']
export function rites(c){
  const f=c.f
  return {
    fair:{
      title:'The Rose Lane',job:'Take two roses. The cups belong to the pilots.',
      gates:[
        g(0,0,'Eren looks at your hand. Bay looks at Eren.',[m('E4','red','red rose','Eren goes through the wreath up to the elbow.')]),
        g(0,0,'Bay folds his legs under him.',[m('B2','white','white rose','A white rose falls into his lap.')]),
        g(1,0,'A golden stalk stands stiff in the snow.',[m('T3','gold','gold rose','The stalk breaks. Under the gilt there is good green wood.')]),
        g(-1,0,'At the top table the cups are touching rims.',[m('D3','cups','twin cups','They drink out of one another’s cups. The rose knights turn their backs as one.')])
      ],
      block:r=>count(r,roses)<2?'Need two roses. Fly again.':'',
      hint:r=>count(r,roses)+' coin. '+(has(r,'cups')?'Friendship +1.':'No toast.'),
      report:r=>has(r,'cups')?'The dowager demands an apology. The pilots are laughing too hard to speak.':'The cups are put away. To bring them together, both fliers must arrive at 3.',
      resolve(r){
        f.fair=true;c.give('coin',count(r,roses));c.xp('wild',2)
        if(has(r,'cups'))f.ties++
        c.mark('roses','Flew the Rose Lane')
        c.log('The dowager of Latch sends an order worked in white silk. Marshal Hurran of Kestel sends a saddle. Both require the use of both wings. Both say, in the hand of the same secretary, MOST URGENT.')
      }
    },
    lace:{
      title:'The drowned staircase',job:'Salvage a spindle for Latch OR the voice of Queen Pava for Eren. Wires spoil the spindle’s bonus.',
      gates:[
        g(0,1,'Silk floats up from the meltwater. A blue trapdoor is opening.',[m('E4','key','brass handle','Eren hooks the hatch open. The stair beneath has a red pulse. Keep the handle for the lock of the warm cell.')]),
        g(-1,-1,'Two things caught in the balusters. The spindle is the dowager’s. A wax cylinder bears the name of Eren’s dead mother.',[m('B5','loom','royal spindle','The dowager’s spindle feeds silk all the way to the ground.'),m('T2','voice','Pava’s voice','You catch a burst of song on the cord. Eren knows the last verse.')]),
        g(1,1,'The lamp man makes a frantic sign. A wire cuts the stair above him.',[m('X5','wire','avoid',''),m('E2','lamp','lamp man','The fellow comes up in a great boil of bubbles and hangs on with his teeth.')]),
        g(1,0,'A second voice rattles in the drain.',[m('D4','drain','drain grille','A little cage of brass encloses a tuft of living down. Each hair has its own tiny mouth.')])
      ],
      block:r=>!has(r,'loom')&&!has(r,'voice')?'Go round for the spindle or the voice.':'',
      report:r=>(has(r,'voice')?'The cylinder is addressed to Eren, care of the enemy.':'The voice slips into deep water.')+(has(r,'lamp')?' The lamp man works for the dowager.':''),
      hint:r=>'Latch backing +'+((has(r,'loom')?(r.scars?1:2):0)+Number(has(r,'lamp')))+'. '+(has(r,'voice')?'Eren +2.':f.vowE?'Break your promise to Eren (−2).':'')+(has(r,'drain')?' Learn the swan’s call.':''),
      resolve(r){
        f.lace=true;f.handle=has(r,'key');f.voice=has(r,'voice');f.song=has(r,'drain');f.lamp=has(r,'lamp')
        f.L+=(f.voice?0:r.scars?1:2)+Number(f.lamp)
        f.E+=f.voice?2:f.vowE?-2:0
        c.xp('lore',2)
        c.log(f.voice?'“Eren, if they ever tell you you were given away for the sake of the peace, ask them for the date of the treaty. You were there a year before they began to talk. You were there because I had to go into the mountain. I knew who would keep you safe.”\n\nEren plays the last sentence again.':'The dowager begins to spin. Her gown lengthens and makes a long train over the water.'+(f.vowE?' Eren says, very distinctly, “You said you would.”':' Eren wades out until the water lifts her off her feet. Bay swims out after her.'))
        if(f.song)c.log('The little mouths sing the long call that leads a swan to water. You have it by heart before you come down.')
      }
    },
    horse:{
      title:'The wedding ride',job:'Bring back two of the three colours. The last pass is a choice between the marshal and the smith.',
      gates:[
        g(0,0,'They chase the mares out onto the ice.',[m('B4','silk','silk','A skein of silk from the bridal mare’s tail wraps itself round Bay’s wrist.')]),
        g(1,0,'A brass toe shines in the stirrup.',[m('E5','spurs','spurs','Eren takes the gilt spurs of a captain.'),m('X3','wire','avoid','')]),
        g(-1,-1,'The old white mare has the marshal’s own eyes.',[m('T4','mane','silver mane','The mare shakes free of her bridle. A flood of silver hair comes with you.')]),
        g(-1,-1,'Sol holds a ring out on the end of his tongs. Above him the marshal raises the black lance of command.',[m('B1','ring','Sol’s ring','Bay puts the ring straight into his mouth to cool it.'),m('E5','lance','black lance','The spearhead drinks the light until you can see stars.')])
      ],
      block:r=>count(r,ribbons)<2?'Need two colours. Fly again.':'',
      report:r=>has(r,'ring')?'Sol takes off his apron. Everybody can see the wedding clothes underneath.':has(r,'lance')?'The marshal says he will make a fine captain of the young man. Sol has gone back to work.':'The smith and the marshal watch the sky until long after you land.',
      hint:r=>'Kestel backing +'+(Number(count(r,ribbons)===3&&!r.scars)+2*Number(has(r,'lance')))+'. '+(has(r,'ring')?'Bay +2.':f.vowB?'Break your promise to Bay (−2).':''),
      resolve(r){
        f.horse=true;f.ring=has(r,'ring');f.lance=has(r,'lance')
        f.K+=Number(count(r,ribbons)===3&&!r.scars)+2*Number(f.lance)
        f.B+=f.ring?2:f.vowB?-2:0
        c.xp('heart',2)
        c.log(f.ring?'By the custom of Kestel there is no need of an altar. They leap over the anvil hand in hand. In the city of Latch the smiths begin a wedding peal, running from forge to forge to wake their neighbours.':f.vowB?'Bay takes your hand, turns it palm up. “This,” he says, “is where I put my word. Where did you put yours?”':'For a long time Bay stands with the horses. He gives each a sweet from a cloth bag with his initials and Sol’s worked in gold.')
      }
    }
  }
}


