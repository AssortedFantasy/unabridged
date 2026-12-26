// Skin, marrow, optional natural sediment. Only consumables go here. The
// optional items need no imports. Look them up through the bag, never c.has
// on absent modules. Powers and machines each own their finished product ids.
export const signs=['Root','Fang','Flame','Wing','Eye','Shell']
export const wheel=signs.join(' → ')+' → Root'
export const next=(n,d=1)=>(n+d+6)%6
export const label=([a,b])=>signs[a]+' / '+signs[b]
export const initials=['R','F','L','W','E','S']
export const symbol=n=>['sprout','canine','light','pinion','pupil','whorl'][n]
export const draws=['brewKnot','brewMolar','brewFly','brewDown','brewLens','brewShuck']
export const names=['Fever knot','Drowned tooth','Hotfly','Gander down','Ant glass','Little widow']
export const plants=[
  'A lump in a willow switch, tender and painfully hot.',
  'A long canine tooth, soft and fibrous at the root. Nobody has seen the other end of the dog.',
  'It sheds a red spark every three or four wingbeats. The very old ones can hover.',
  'The feather curls round a drop of water. You could step on it.',
  'A hard clear lens. Hold it over a trail of ants to see them hunting much bigger game.',
  'The black whorl is full of windows. Turn it to your ear and you can hear the moon coming up.'
]
export const materials={
  ...Object.fromEntries(draws.map((id,i)=>[id,{name:names[i],desc:plants[i]+' A reagent at Blue Pottle.'}])),
  brewDross:{name:'Spent earth',desc:'The grey sediment of a marriage. At Blue Pottle it turns the wheel. At the Pelican it takes any form at all.'},
  brewMoth:{name:'Muslin moth',desc:'One of the library moths at Blue Pottle. Their taste runs to fresh ink and the law of witnesses.'},
  brewOil:{name:'Oil of lynx',desc:'A clear oil in which the image of everything is still sharply visible after dark. The kitchen of Blue Pottle takes it in trade.'},
  brewStar:{name:'Salt of absence',desc:'Settles out of the water under a departing boat. A rare binder at Blue Pottle.'}
}
export const signsOf={
  brewKnot:[0,2],brewMolar:[1,0],brewFly:[2,3],brewDown:[3,5],brewLens:[4,1],brewShuck:[5,4],
  bread:[0,1],fish:[1,3],herb:[0,0],wood:[0,2],ore:[5,4],salt:[5,5],rope:[3,4],cloth:[3,0],
  oil:[2,0],ink:[4,2],iron:[2,5,'Shell'],gem:[4,4,'Eye'],knife:[1,2],
  brewMoth:[3,4,'Eye'],brewOil:[2,4,'Flame'],brewStar:[5,3,'Wing'],
  fenWax:[0,2,'Flame'],fenPearl:[4,5,'Shell'],
  covenFeather:[3,4,'Wing'],brewBorder:[5,4,'Eye'],
  deepPearl:[5,2,'Flame'], deepShell:[5,3,'Wing'],cragPearl:[4,5,'Eye'],
  belowGlass:[4,2,'Eye'], belowBallast:[5,4,'Shell'], belowBell:[5,3,'Wing'],
  feastFig:[0,4,'Root'],feastGrape:[0,1,'Fang'],feastCurd:[5,0,'Root'],feastCap:[0,5,'Shell'],
  feastRose:[1,2,'Root'],feastSnow:[0,5,'Root'],feastDate:[4,0,'Eye'],feastPear:[0,3,'Wing'],
  feastMussel:[5,2,'Shell'],feastOnion:[4,5,'Eye'],feastJam:[5,0,'Fang'],feastBrine:[5,1,'Shell'],
  feastSour:[1,4,'Eye'],feastLunch:[0,2,'Root'],
  huntHorn:[1,2,'Fang'],huntShell:[5,2,'Shell'],huntSinew:[3,1,'Wing'],huntGall:[1,4,'Eye'],
  huntGold:[2,1,'Flame'],huntMilk:[0,5,'Root'],huntSalt:[5,1,'Fang'],
  packMeat:[1,0,'Fang'],packPelt:[5,1,'Shell'],packBell:[3,5,'Wing'],packBiltong:[1,5,'Fang'],
  plotEgg:[5,3,'Root'],plotHoney:[0,3,'Root'],plotPepper:[2,1,'Flame'],plotMilk:[0,0,'Root'],
  plotReed:[3,0,'Wing'],plotGlass:[4,0,'Eye'],plotPie:[5,0,'Root'],plotCordial:[0,2,'Root'],
  sailScale:[5,4,'Shell'],silkFlag:[3,3,'Wing'],silkLace:[5,0,'Shell'],
  kiteBone:[3,1,'Wing'],kiteGlass:[2,0,'Flame'],kitePenny:[5,3,'Wing'],
  voidGlass:[5,2,'Shell'],voidSpore:[0,3,'Root'],voidPearl:[4,3,'Eye'],
  afterMinute:[4,3,'Wing'],afterSeed:[5,0,'Root'],afterLung:[3,0,'Wing']
}
export const inBag=c=>Object.keys(c.state.bag).filter(id=>Object.hasOwn(signsOf,id) && c.has(id))
export const saltId=i=>'brew'+signs[i]
export const families=['Salt','Cordial','Mercury','Glass','Sulphur','Vice']
export const salts=[
  ['Seed green','The pellet divides on the end of your spatula. The two halves strain towards each other.'],
  ['Dog red','Along the lip of the vessel, a fringe of little teeth bites through a cork.'],
  ['Fired gold','It settles in pale yellow leaves. A spoonful gives out the heat of an open hearth.'],
  ['Pigeon blue','You must scrape it off the ceiling with the end of a pole.'],
  ['Milk white','On inspection each speck shows you another, much smaller speck of yourself.'],
  ['Soot black','You catch it hardening under its own weight. For a moment you are holding up a mountain.']
]
export const glass=[
  ['Trellis','brewTrellis','Hang a tray of two extra charges behind the furnace. Queue up to three identical batches at once.','Delicate verticals. Each crossbar supports an entire reflection of the room.'],
  ['Rasp','brewRasp','Strip the first skin to expose its marrow instead. No charge.','A short fishbone. Each tooth will take off exactly one layer of skin.'],
  ['Hearth','brewHearth','Turn either used sign once forward or back without spent earth.','A ring of blue fire suspended in a lump of ice.'],
  ['Swift','brewSwift','Carry a little still anywhere. Open it from the travelling case.','The glass is hollow. Ten thousand pores connect it to the sky.'],
  ['Prism','brewPrism','Exchange the two working signs just before firing.','A left-handed man hands you a right-handed glove. You both laugh.'],
  ['Stopper','brewStopper','Save the second skin in place of its marrow. No charge.','A single round tear. Everything outside it moves slower and slower until you put it down.']
]
export const blanks=[...salts.map(([name,text],i)=>({
  id:saltId(i),name:name+' · '+signs[i],desc:'A pure salt of '+signs[i]+'. Spend at the Pelican or bind it into a living loop.',text
})), ...glass.map(([name,id,desc,text])=>({name:name+' glass',id,desc:'Fit at Blue Pottle. '+desc,text}))]
export const signNotes=[
  'Root begins when two things which touched will go on touching given the choice. Cradle, hearth, infection, the habit of pushing the door even after it has lost its catch.',
  'Fang makes a mark that cannot be rubbed out. The marriage cut in an apple, the spotted leaf, the seam in the rock where a worm ran a long time before the ooze hardened.',
  'Flame passes from one thing to the next and leaves a difference behind. A spillage, a blush, all work, most kinds of laughter.',
  'Wing crosses distances. A letter is Wing while it travels. When it reaches a hand it belongs to Eye. An unopened letter in a desk, say in a widow’s desk, can remain on the wing for years.',
  'Eye lets one thing stand for another. Portraits, promises, money and most of the inside of a skull. Catch your own Eye in a silver bowl and it will look like a spot of mould.',
  'Shell separates things forever, or until someone splits it. The first wall, the first law against killing and the membrane of an egg were the same invention.'
]
