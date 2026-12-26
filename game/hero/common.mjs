// A single expedition leaves from heroRise. World time passes normally,
// but only resolved blows against the throne advance the irreversible siege.
export const rise='heroRise',front='heroMarch',crown='heroThrone'
export const domains=['winter','sea','spire','thorn']
export const names={winter:'Dyrra',sea:'Merethi',spire:'Ilionor',thorn:'Vathara'}
export const sun={winter:'White Fire',sea:'Red Fire',spire:'Golden Fire',thorn:'Starwood'}
export const colour={winter:'white',sea:'red',spire:'gold',thorn:'green'}
export const lanes=['Vanguard','High guard','Storm riders','Rearguard']
export const join=xs=>xs.join(', ')||'none'
export const sum=a=>a.reduce((n,x)=>n+x,0)
export const cap=(n,a,b)=>Math.max(a,Math.min(b,n))
export const trait=(c,k)=>Math.max(0,Math.floor(c.trait(k)))
export const has=(c,...ids)=>ids.some(id=>c.state.bag[id])
export const deed=(c,...keys)=>keys.some(s=>c.done(s))
export const option=(add,k,label,hint,effect,group='War council',other={})=>
  add(k,label,{group,hint,hours:0,...other},effect)
export const tab=(c,add,page,label,hint='',group='War council')=>
  option(add,page,label,hint,()=>{c.f.panel=page},group)
export const band=c=>c.f.band||'Host of the Dawn'
export const title=c=>c.f.byname||c.name
export const count=c=>c.f.won.length
export const kept=(c,id)=>!c.f.burned.includes(id)
export const whole=c=>domains.filter(k=>kept(c,k))
export const living=(c,k)=>!c.f.dead.includes(k)
export const troop=(c,k)=>c.f.party.includes(k)&&living(c,k)
export const chosen=(c,key)=>c.f.pacts.includes(key)
export const arm=(c,id)=>c.f.weapon===id
export const powerKeys=['blade','lore','craft','guile','wild','heart']
const attributes={
  blade:['might','guard','speed'],lore:['focus','spirit','sight'],
  craft:['dig','fire','haul'],guile:['stealth','luck','focus'],
  wild:['sail','speed','sight'],heart:['speech','spirit','warmth'],
}
// One point from a trained rank is always at least as good as one
// point from a relevant attribute. Foreign gear and active powers count.
export const mastery=(c,k)=>Math.min(16,c.rank(k)+Math.floor(sum(attributes[k].map(n=>Math.min(5,trait(c,n))))/2))
export const spec=(c,k)=>k+' '+c.rank(k)+' with '+attributes[k].join(', ')+' → '+mastery(c,k)
// The roll is sealed at the first oath. Changing your road disguise later
// can't undo a public introduction. A war name opens the roll for good.
export const publicDeeds=c=>c.f.nameless?0:c.fame
export const renown=c=>Math.min(4,Math.floor(publicDeeds(c)/10))
export const missions={
  thorn:['Forest of the First Kings','The executioners have hung the princes of Vathara from the trees of their birth. Their mother still holds the wild citadel. Lead her charge against the Immortal Guard.','A primordial forest crowns the shoulders of a colossus of stone. Rivers fall from the fingers of his outstretched hand.'],
  winter:['The Howling Pass','The army of Dyrra has broken over a glacier. The tyrant’s Huntsman is riding down the wounded on a team of dire wolves. Cut him off before he reaches the sanctuary.','A glacier hangs here above a green world. Down through solid ice you see white cities on the plain, roofed with the bones of dragons.'],
  sea:['The Sea of Brands','The Red Fire rises out of this ocean. The enemy has driven a chain through its heart. His high admiral feeds the furnaces with captives. Bring the storm to his ships.','A coast of red basalt, eaten into towers by the sea. Sails like the spread wings of swans bear the last free islanders to war.'],
  spire:['The Broken Stair of Heaven','The knights of Ilionor hold nine towers against an army of the unliving. The sorceress of the plague wind has slain their horses. Reach them before she returns.','A thousand leagues above the world a road of gold joins the summits of nine great towers. The wind bears the roar of the battle to you.'],
}
export const foes={
  winter:{
    name:'Kragath, Huntsman of Men',parts:['Iron hounds','Kragath'],hp:[24,38],force:3,
    entry:'A horn sounds deep in the glacier. A hundred beasts come hurtling out of a wall of blowing snow, each with a dead rider nailed to the saddle. At their head on a wolf of blue iron rides the Huntsman, his cloak a long train of human hair.',
    intent:'His hounds pursue repeated attacks. Using the same blow twice costs 4 host while they live.',
    victory:'The great wolf rolls over the edge of the ice and tears half a mountain down with it. You catch the Huntsman by his streaming cloak. Before the eyes of his slaves you strike his head from his shoulders and hurl it after his beast. The men of Dyrra raise their spears to the White Fire.',
    spoil:'heroFang',
  },
  sea:{
    name:'Ul-Karad the Chain Bearer',parts:['Fire fleet','Ul-Karad','Furnace','Bolt throwers'],hp:[14,28,19,14],force:4,
    entry:'The sea parts for a mile before the flagship. Out of the boiling deep rise the shoulders of the admiral, great as headlands. He puts a bronze hand under his own fleet and lifts it to the height of the cliffs. At his word a thousand bows bend.',
    intent:'The furnace restores 3 strength to every standing sector after a blow. Break it first.',
    victory:'You stand on the back of his hand when his arm comes down. The sea rises in a red wall behind you. With both hands you drive the broken link of the chain into the tyrant’s throat. At your feet a thousand oar locks fly open. Over the rushing waters the freed sailors shout your name.',
    spoil:'heroAnchor',
  },
  spire:{
    name:'Ysra of the Empty Eyes',parts:['Plague wind','Ysra','Soul glass','Fallen knights','Tower of night'],hp:[14,29,13,12,14],force:4,
    entry:'One tower turns black from base to crown. Through a rain of men in bright armour a figure descends robed in the light of the dead. Each hand is a mouth, each word a blade of green fire.',
    intent:'Her soul glass steals one fire after every blow while it stands.',
    victory:'You drive her through the doors of the ninth tower into the blinding light beyond. Her robes tear in the gale. The spirits of the knights go whirling up into the sky and the naked bones beneath fly apart like sparks. Along the stair the great trumpets sound, one mighty voice after another.',
    spoil:'heroStar',
  },
  thorn:{
    name:'The Immortal Guard',parts:['Bodyguard','Lord of the Axe','Axe sworn','Blood altar'],hp:[17,31,17,22],force:4,
    entry:'At the foot of the citadel the headsman swings his axe. A prince of the forest falls. His blood courses along runnels in the rock, into the mouths of the dead. Ten thousand helms turn towards you as the slaughtered army rises again.',
    intent:'The blood altar raises one fallen sector with 6 strength each round. Destroy it to end the sacrifice.',
    victory:'A sword flashes past your cheek. It is the blade of the queen. Together you bring the headsman to his knees. You knock the axe from his hands. She speaks the names of her sons. In a single stroke their deaths are avenged.',
    spoil:'heroOak',
  },
  gate:{
    name:'The Maw of Armies',parts:['Talon bastion','The Maw','Onyx archers','Gate chains'],hp:[20,34,19,20],force:4,
    entry:'The gate closes on the first rank of the assault. From between the teeth comes the crash of men beating on iron. A mouth set in the very walls of night opens wide to engulf the host.',
    intent:'The jaws crush for 5 extra host on even rounds until the Maw falls.',
    victory:'The gate comes apart in your hands. Shields and broken swords pour out upon the steps. You turn the dying body of the Maw into a bridge and over it the hosts of the dawn storm into night.',
  },
  wyrm:{
    name:'Harak the World Wyrm',parts:['Jaws of winter','Jaws of fire'],hp:[46,46],force:5,
    entry:'Twin heads burst out of the coiling body of a dragon. Its wings are the colour of a starless sky. You hear Varkesh behind them, exhorting them to take your hearts alive.',
    intent:'Each head still alive gains 2 force per fallen head. A single wide blow can end them together.',
    victory:'For an instant the entire citadel is alight. Two severed necks pour a cataract of gold down the night. The dragon throws its broken wings wide, convulses and falls away into eternity. You turn to the throne.',
  },
  legion:{
    name:'The Kings in Chains',parts:['Shackle of fire','Shackle of bone','Shackle of glass','Shackle of blood','Shackle of iron'],hp:[18,18,18,18,18],force:4,
    entry:'Between you and the tyrant stand the kings of a thousand conquered worlds. The chains on their necks run to a single gauntlet on his fist. You see their eyes pleading as they raise their swords against you. Break the shackles. Set the dead loose on their master.',
    intent:'Every broken shackle turns another legion against the Black Sun. Gain 4 host per shattered sector.',
    victory:'The last shackle explodes. The host of the dead turns as one. Varkesh tears the dark sky open above him to escape them. You leap into the rift at his heels.',
  },
  king:{
    name:'Varkesh the Sun Eater',parts:['Crown of slaves','Varkesh','Sword of ruin','Shield of skulls'],hp:[26,55,22,22],force:5,
    entry:'At the summit of the world stands a man in black armour. His helm is open. He wants you to know his face.\n\n“I have killed a thousand kings,” says Varkesh. “Every one of them begged at the end. I made their children kneel and watch. Now four nations will see you die.”\n\nHe raises his sword. A disk of black flame opens across the sky.',
    intent:'The crown guards Varkesh from the last blow. The sword doubles its own force on even rounds.',
    victory:'Your blow shears through the black breastplate and splits the burning heart beneath. Varkesh seizes your throat. You lift him off his feet on the point of your weapon and cast him into the dark. His scream tears a hundred miles of earth asunder. The King of Slaughter is dead.',
  },
}
export const armaments={
  lance:['Lance of the First Rider','blade','Pierce 3 additional strength on your main target. Slaying a sector gives 2 fire.'],
  staff:['Sceptre of the High Stars','lore','Gain an extra fire with every advancing blow. Nova hits all sectors for 4 more.'],
  bow:['Bow of the Wind Lords','wild','Your volley also strikes the other flank. The wind guards your host for 2 each round.'],
  axe:['Siege axe of the Elders','craft','Breaking a sector grants an immediate 8 guard. Shield blows hit 5 harder.'],
  knives:['Blades of the Eclipse','guile','Hit the strongest enemy for 5 extra on any attack that breaks a sector. Open every battle with 3 fire.'],
  maul:['Hammer of the Titans','craft','Your blows shatter the guard of all enemies, dealing 2 extra damage to every sector. Each swing costs 1 host.'],
  horn:['Horn of the Unfallen','heart','Your whole line deals 1 more damage each round. Each rally restores 4 extra host.'],
}
export const armPower=c=>Math.floor(mastery(c,armaments[c.f.weapon][1])/2)+c.f.temper
export const weaponName=c=>c.f.armName||armaments[c.f.weapon][0]
export const relics={
  heroOak:{name:'Cuirass of the First Kings',slot:'body',traits:{guard:2,vigor:8,craft:2},desc:'An armour of living wood. Emerald veins pulse with the strength of ancient trees.'},
  heroFang:{name:'Fang of the White Fire',slot:'hand',traits:{might:3,blade:2,warmth:2},desc:'The iron wolf’s last tooth. Its edge burns white in the presence of a tyrant.'},
  heroAnchor:{name:'Gauntlet of Merethi',slot:'offhand',traits:{sail:3,guard:2,fire:2},desc:'A broken link of the chain that bound the Red Fire, hammered into a fist.'},
  heroStar:{name:'Star mantle of Ilionor',slot:'back',traits:{lore:2,spirit:4,speed:2},desc:'The silver pinions of the knights of the ninth tower.'},
  heroDiadem:{name:'Dawn Crown of Avarra',slot:'head',traits:{heart:3,vigor:12,guard:2,spirit:3},desc:'Set with the living fires of the dawn. A token of the eternal oath of Avarra.'},
  heroBlade:{name:'Godslayer',slot:'hand',traits:{blade:3,might:4,fire:3},desc:'The blade that ended the reign of Varkesh. No shadow falls upon it.'},
  heroWing:{name:'Thunder Roc',slot:'mount',traits:{speed:4,wild:2,haul:4,sight:2},desc:'Born among the nine towers. Its first flight carried you through the thunderheads.'},
  heroAsh:{name:'Ash of a kingdom',slot:'charm',traits:{focus:3,spirit:2},desc:'The last fire of a dead kingdom. There is no power that can rekindle it.'},
}
export const items=Object.fromEntries(Object.entries(relics).map(([k,v])=>[k,{...v,tags:'relic',value:70}]))
