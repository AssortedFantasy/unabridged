// Each country has an opening job and two possible sequels. Rulings
// persist as f.country[id] = "a" or "b". The chosen local office is
// available at the public landmark. Completing the sequel opens its ruin.
import {grant,goods,skills,pause} from './common.mjs'
export const lands={
  bell:{
    name:'Bell Meadow',at:'green',need:0,legs:[1,2,0],target:[5,6,4],goods:{wood:2},mark:'core:home',
    title:'Hunt the bell wolf',
    ask:'Old Wat wants his sheep back. A wolf the size of a house has been bringing them home at dusk, fatter every time and with a mark on each forehead. This morning one of the marks opened its eye.',
    notes:['They find the den by the sound of a little bell. A paw print holds enough water to wash in.','Two good fences and a trench between them. The sheep step through in single file.','A running fight in a field of teasels. In the morning every coat is covered with yellow hooks.'],
    letter:'The wolf comes in pieces, each about the size of a sheep. One has a bell around its neck. Wat shows you how they fit together, heads and tails and legs making one vast grey animal. He wants to sell it to the king. His daughters have asked for the grazing.',
    a:{vote:'Fence a common for the flock',effect:'Borrow a hurdle for timber',reward:{wood:3},stat:2,
      title:'Build a fold a mile wide',legs:[3,2,1],
      tale:'The girls have seen the wolf looking hungry. They want a fence it can sharpen its teeth on without anyone losing a foot.',
      finish:'Your people cut the first post and the daughters cut the next thousand. They set the hinges on the huge gate. It opens on a hall full of children’s shoes.'},
    b:{vote:'Give the wolf a place at court',effect:'Collect a royal fleece',reward:{cloth:2},stat:0,
      title:'Break the palace siege',legs:[0,1,3],
      tale:'The flock ran away with its paymaster in its mouth. He’s all right, but he says he won’t come out till he gets paid too.',
      finish:'Your captain pays him with a kiss and the wolf yawns. Out past the man on its tongue there’s a flight of stairs descending into the earth.'},
  },
  mill:{
    name:'The Little Mills',at:'quay',need:0,legs:[2,1,3],target:[5,6,4],goods:{fish:2},mark:'deep:river',
    title:'Stop a millstone on the run',
    ask:'The millers of the lower Orr say a great stone has been rolling up the river bed against the current, grinding all the gravel to flour. You can bake with it. But the bread wants to be a stone again.',
    notes:['A net of chain stretched between ferries, with one quick release.','They follow a white froth on the river like the wake of a duck.','The millstone will speak only to its own guild. Someone has to improvise a trade accent.'],
    letter:'For a hundred years the millstone worked a tidal wheel that ground the teeth of a dead god into chalk. Now there’s a new tooth coming through. The stone is afraid that all this time the god was only a child. It wants out.',
    a:{vote:'Retire the millstone',effect:'Buy a sack of ground chalk for the smith',reward:{ore:2},stat:3,
      title:'Find the new tooth',legs:[1,3,2],
      tale:'A mountain broke the surface last night. There’s something under the gum, red and throbbing. The millstone offers a diagnosis and a very large pair of tongs.',
      finish:'There’s a whistle between the growing teeth. Your people hear their names in the sound. They follow it into a room in the side of the mountain.'},
    b:{vote:'Teach the stone to clean teeth',effect:'Pick up clean river salt',reward:{salt:3},stat:2,
      title:'Brace the giant’s jaw',legs:[2,0,1],
      tale:'The stone has new work and new difficulties. A jaw the size of a county keeps snapping at it while it tries to polish the molars.',
      finish:'The jaw stays open long enough to see a river running down the throat. On its banks, in a little stand of trees, the stone’s old mill.'},
  },
  bow:{
    name:'Arrow Vale',at:'pass',need:1,legs:[0,3,1],target:[7,6,8],goods:{ore:2},mark:'lists:truce',
    title:'Bodyguard to an arrow',
    ask:'A year ago a man loosed an arrow and missed. It’s coming back for another try. His wife has hired us to keep it safe until she can find out who bought it.',
    notes:['The first assassin comes out of the ditch with a pair of shears.','Negotiations with a flock of very fast birds for a view of the fletching.','The feather trail doubles back on itself in a high wind.'],
    letter:'There’s a deed to a farm rolled up inside the shaft. The missing man signed it over to the person who could prove his death. The wife has a neat round hole through her chest. She’d like us to tell her where to point the thing.',
    a:{vote:'Send it after the man',effect:'Collect the bounty',reward:{coin:5},stat:1,
      title:'Run beside a flying farm',legs:[1,0,2],
      tale:'The deed has taken effect. The farm has followed the arrow. The wife would like you to remove the cows before the landing.',
      finish:'The byre comes down in a spray of clay. All the cows are safe. The farmer steps out from behind a curtain of roots, hands you a key and bursts into tears.'},
    b:{vote:'Point the arrow straight up',effect:'Take feathers from the cloud geese',reward:{oil:2},stat:3,
      title:'Pay the rent of heaven',legs:[3,1,0],
      tale:'The new owners of the property have sent a cloud down to collect the widow’s rent. It has already taken all the garden peas.',
      finish:'They meet the landlord halfway up a ladder. His eyes are very like the widow’s. He looks down on the hole in her chest and opens a gate in his own.'},
  },
  lace:{
    name:'The Lace Reef',at:'coast',need:2,legs:[1,2,3],target:[8,9,7],goods:{salt:2,fish:1},mark:'sail:charted',
    title:'Retrieve a cargo of widows',
    ask:'A ship has run aground on an enormous collar of white lace. Its cargo is a hundred clay widows, each made by a sailor and meant to spend his pension when he goes down.',
    notes:['They row among frozen waves. All the little points of foam are knots.','An experiment in firing damp clay with a sailor inside it.','The widows vote to go ashore. The men are against it.'],
    letter:'The widows have written a hundred wills in the same firm red hand. They are all leaving their money to each other. The sailors complain that their hopes for a decent funeral are diminishing by the hour.',
    a:{vote:'Let the widows form a bank',effect:'Redeem a clay dividend',reward:{coin:6},stat:3,
      title:'Break a run on the bank',legs:[0,2,3],
      tale:'A sailor cracked his widow open and found six little sailors inside. Everybody wants their money back at once.',
      finish:'The last little sailor proves to be the first widow. Her cracking voice is still just audible when they put her beside the ear. She remembers a way inside the reef.'},
    b:{vote:'Pay for a funeral in advance',effect:'Cut a length of black sail',reward:{cloth:2,bread:1},stat:1,
      title:'Catch the funeral ships',legs:[1,0,2],
      tale:'Dismayed by the prospect of a mass burial the ships have put to sea without their crews. The widows intend to bring them back.',
      finish:'The ships let themselves be caught off the coast of a little gold island. Under the sand the lace goes on. One of the widows remembers the pattern.'},
  },
  red:{
    name:'The Coals of Winter',at:'high',need:3,legs:[0,2,3],target:[10,9,9],goods:{iron:1,oil:1},mark:'crag:home',
    title:'Cut a night out of the ice',
    ask:'The last night of the old year is still here. Nobody can find the new year on the mountain. People skating after dark report a town on fire under the ice.',
    notes:['They drive back a party of skaters armed with long glass knives.','At the third stroke of the saw all the stars go out at once.','All evening with the magistrate, trying to agree on a date for the report.'],
    letter:'It’s our town. You can see the sign of the Fox and Firkin burning like a brand and the old brewery in flames. Avice is passing children out through the kitchen window. A letter floats up through the ice. “Glad you made it. See that you keep the door.”',
    a:{vote:'Start a fire watch below',effect:'Borrow a watchman’s supplies',reward:{rope:1,oil:1},stat:0,
      title:'Put out the stars',legs:[0,1,3],
      tale:'The night has caught fire. The watch have been knocking down stars with a long stick, but they can’t quite reach the ones at the back.',
      finish:'The last lights go out. In their place, three great embers like eyes. Your watch have heard something moving behind the night.'},
    b:{vote:'Bring the letter up to the light',effect:'Collect the mountain post',reward:{ink:2},stat:2,
      title:'Make ink that will burn',legs:[2,3,1],
      tale:'There’s more writing on the other side. The letters only show up in the heart of the fire. The line that ran across the crease has burned away.',
      finish:'Flaming ink runs up the fibres of the page and makes a map of the way downhill. It gets bigger and bigger. Your party barely escape the blaze.'},
  },
}
export const sequel=(c,id)=>lands[id][c.f.country[id]]
export const opened=(c,id)=>c.f.wins>=lands[id].need||c.done(lands[id].mark)
export const nameOf=(c,id)=>sequel(c,id)?.title||lands[id].title
export const disputed=(c,id)=>c.f.letters.includes(id)&&!sequel(c,id)
export function decide(c,add,id){
  const f=c.f,l=lands[id]
  for(const k of ['a','b']){
    const choice=l[k]
    add('vote'+k,choice.vote,{group:l.name,hint:'Permanent. +1 '+skills[choice.stat]+' on jobs worldwide. At '+c.place(l.at).name+' '+(f.end==='roads'?'collect daily with a 2 coin bonus — ':'pay one coin daily for ')+goods(choice.reward)+'. Opens “'+choice.title+'”.'},()=>{
      f.country[id]=k;c.mark(id+k,choice.vote+' in '+l.name);c.xp('heart',2);pause(c,'board')
      c.log('Avice folds the order, dots it with wax and posts it. By return of bird, a new petition.\n\n'+choice.tale)
    })
  }
}
export function offices(c,add){
  for(const [id,k] of Object.entries(c.f.country)){
    const l=lands[id],v=l[k]
    if(c.at!==l.at)continue
    add('office'+id,v.effect,{group:l.name,hint:'Once a day. Receive '+goods(v.reward)+(c.f.end==='roads'?' and 2 coin.':'.'),cost:c.f.end==='roads'?{}:{coin:1},disabled:c.f.visit[id]===c.day?'Already collected today':''},()=>{
      c.f.visit[id]=c.day;grant(c,v.reward);if(c.f.end==='roads')c.give('coin',2);c.log('At the back door of the branch office someone has left a parcel tied in red string. '+goods(v.reward)+'.')
    })
  }
}
