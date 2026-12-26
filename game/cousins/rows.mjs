import {who} from './kin.mjs'

// The two sides and three practical settlements of each old quarrel.
export const rows=[
  [[0,4],'The veil','May left the veil in the copper on Em’s wedding morning. Em went to church in a tablecloth.',
    ['“I lost the baby the night before the wedding. May knew. I asked her for a way out. By morning I wanted my wedding again.”',
      '“I put that cloth through the rollers ten times. Then Mother came down and saw my face. She sent a boy running for the priest.”'],
    ['Em pins a square of tablecloth to May’s hair. “You’re the only one that minded what I asked for.” They settle on a date for a second ceremony. Their mother’s chair will stay empty.',
      'The family learns about the baby. They sew its name on the white cloth in blue. Em has to start locking her door when she wants to cry.',
      'The family learns who fetched the priest. Em takes the pictures of their mother out of the hall. May spends all night scraping a clean place on the washroom wall for them.']],
  [[1,8],'The second bed','Hal still makes a bed for Sep. Sep sends him a bill for half the sheets.',
    ['“He never could sleep in company. In twenty years I never once saw him entirely unconscious. I took a second room to let him rest.”',
      '“I did sleep once. Woke the girls screaming. I still get the sea in my lungs. I let him think I’d fallen for a pastry cook.”'],
    ['They unscrew the connecting door. Two beds, two rooms and a thread passing through the wall so either can ring a little bell. It rings six times that night.',
      'Hal explains the second room at the foot of the stairs. By evening everybody knows why he did it, including Sep. Sep takes three days to tell him thank you in writing.',
      'A letter from the pastry cook clears the cook’s name. Half the ship has the same dream as Sep. They start leaving the lights on below decks.']],
  [[2,14],'The black race','Flea rode a favourite into a ditch. Jay paid out on the other mule. Neither can bear to hear the other whistle.',
    ['“There was a child in the ditch. I saw a little blue coat and jumped. Landed on the coat. Inside it there was nothing but sticks.”',
      '“I paid for the dummy. I thought she’d turn aside. My father was broke. He had sold my mother’s best boots and she would have found out.”'],
    ['Jay gets down on his hands and knees. Flea pulls him up by the ears. The first instalment of her damages is a very fine shirt.',
      'Flea gets her licence back. At the yard every jockey takes an oath to stop a race for a lost child. Jay will never get served at the bar again.',
      'Jay gives the money back to the punters. Doll comes down in stocking feet to watch. “You should have let me find out, son.”']],
  [[9,13],'The children','Bess says Doll changed the tags in the lying-in ward. Wick and Bran keep getting each other’s birthday presents.',
    ['“I was told mine wouldn’t last the night. The next morning I had a big strong child. Doll had gone home carrying a shawl.”',
      '“Bran came a winter before Wick. I’d borrowed a baby to get in to see Bess. I had to give it back. I remember the weight.”'],
    ['They sit the two grown children down and tell it straight. Bran insists on opening all forty years of parcels over again in the right order.',
      'Bess demands the ward books be opened. Twice that winter a child was changed out for a healthy one. Neither name is Nock. The search goes on.',
      'Doll shows a faded bill for baby hire. The girls on the quay tell her it still goes on. From now on she takes would-be visitors in through the coal chute.']]
].map(([pair,name,intro,voices,end],i)=>({pair,name,intro,voices,end,i}))

export const dispute=(a,b)=>rows.find(r=>r.pair.includes(a)&&r.pair.includes(b)&&a!==b)
export const pairName=r=>r.pair.map(who).join(' & ')
