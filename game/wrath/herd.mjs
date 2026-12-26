// The herd is a rotating party of five. A pair of moves per beast. The
// columns are call, Pace, Horn, Hide, Milk, then an optional distinctive rule.
// A dam born from the last fire never implies a survivor of Amar.
export const call=['Iron','Salt','Breath']
const move=(name,t,p,h,d,m=0,rule='')=>({name,t,p,h,d,m,rule})
const cow=(name,text,a,b)=>({name,text,moves:[a,b]})
export const stock={
  red:cow('Red Cow','An old cow with a sunspot on her side. Through it I see a little woman at a wheel striking sparks off a knife.',
    move('The long horn',0,1,6,1),move('Lead the way',2,4,1,4)),
  calf:cow('Little Knee','His legs go out at the corners like a card table. He makes his first sound on meeting me and follows it all the way round my leg.',
    move('Race the shadow',1,7,0,0),move('Under the belly',2,2,0,4,3)),
  stone:cow('Great Stone','There are so many ships carved in his forehead that I suspect him of having been an island.',
    move('Take the weight',0,0,3,8),move('Throw the ships',1,0,7,2)),
  cowrie:cow('Cowrie','A little white beast that walks with the forelegs of a man and the hind legs of a woman. A road of shells rattles under her feet.',
    move('The quick road',1,5,2,2),move('Walk backwards',0,2,2,4,0,'call')),
  nun:cow('Old Nun','I come upon her in the coldest part of the plain, licking warmth into the heart of an abandoned moon.',
    move('Give milk',2,1,0,2,6),move('Bring up the moon',0,4,4,0)),
  fox:cow('Red Fox','At the end of the first day a red bull climbs out of his own hide and hangs it on a hook. The two of us sit up late looking at it.',
    move('Dart',1,5,1,1,0,'twin'),move('Turn at bay',2,0,5,4)),
  snow:cow('White Back','A line of trees down the middle of her spine. In their shade a shepherd sitting with his flute broken across his knee.',
    move('Lower the forest',2,2,6,2),move('Go quietly',1,5,0,3,0,'milk')),
  sharp:cow('Sharp End','His right horn is the tusk of a much larger animal. I have a sound idea where the rest of it is.',
    move('Toss and catch',0,0,8,0,0,'echo'),move('Clear a path',1,4,4,1)),
  wheel:cow('Blue Wheel','She comes out of the fog upside down on the underside of a road. At my call the two roads come together with a noise like a clap.',
    move('Turn the road',2,6,0,2,0,'spin'),move('Right of way',0,3,3,3)),
  heart:cow('Two Hearts','He has a second little heart in the velvet of one ear. It beats twice for every beat of mine.',
    move('Between beats',1,3,1,3,3),move('Answer in kind',2,1,2,2,0,'return')),
  root:cow('Root of Thunder','The cow that ate the first tree of the first forest. When she gets up the ground gives under her like a green branch.',
    move('Unseat the ground',0,0,8,3),move('Deep water',2,3,0,4,4)),
  lace:cow('Tatterlace','The great sail of skin between his horns is all in holes. In the shape of each hole a different bird flies beside us.',
    move('Skip a river',1,7,1,1,0,'spin'),move('Wheel together',0,2,5,2,0,'call')),
  night:cow('The Black Milk','Where the white milk splashes from her udder a whole language goes up the sky in tiny pinpricks.',
    move('Night writing',2,4,4,1,0,'echo'),move('Starless',1,3,0,5,4)),
  blind:cow('The Blind One','A tongue of yellow flame curls out of his mouth and feels ahead of him for miles and miles.',
    move('Lick the sparks',0,1,4,4,0,'return'),move('Follow heat',1,5,3,1)),
  wish:cow('The Unwanted','A little wax calf with one feather growing at the base of each horn. His mother tells me to look after him. His mother has my face.',
    move('Bless the bite',2,3,3,3,0,'wish'),move('Bury the tooth',0,2,2,6,0,'echo')),
  moon:cow('Moon of the House','When I look her in the white of the eye I can see the doors of every house in which I have ever laid my head.',
    move('Bring the tide',1,7,2,3),move('Light a window',2,3,4,3,3)),
  wolf:cow('Wolf’s Heir','I put my thumb between her little teeth. There is room enough for the whole herd in there. She closes her lips very gently.',
    move('Open wide',0,2,8,2),move('Fold the teeth',2,4,2,4,0,'twin'))
}
export const founding=['red','calf','stone','cowrie','nun']
export const vows={
  wheel:['Let the white sun rise','Double Pace and Horn on the next stroke.','The light lengthens until there are two of everything in the field.'],
  mace:['Strike the road with his heart','Deal 10 Horn. Leave at least one point to finish with a beast.','The whole plain springs up under my hand. The enemy sways.'],
  flood:['Wade through the roof of the world','Recover 12 life and add 6 Hide to the next stroke.','My shoes run over the heads of the herd. In the shadow of the water they raise a great cry.']
}
export const traits={
  twin:'Add 4 Pace after the same call.',
  call:'Move the next beast in line to the rear too.',
  echo:'The same call twice gives another 5 Horn.',
  milk:'Recover 3 life on a stampede.',
  return:'Add Horn equal to the present attack.',
  spin:'Move the last beast to the front after the stroke.',
  wish:'Each different call in the last two adds 2 to Pace and Horn.'
}
export const teamName=(k,s)=>k==='dawn'?s.youth.name:stock[k].name
export function cardOf(k,side,s){
  if(k!=='dawn')return stock[k].moves[side]
  const [id,face]=s.youth.parents[side]
  return stock[id].moves[face]
}
export const base=m=>call[m.t]+' · '+m.p+' Pace, '+m.h+' Horn, '+m.d+' Hide'+(m.m?', '+m.m+' milk':'')+(m.rule?'. '+traits[m.rule]:'')
export const describe=k=>stock[k].text+'\n\n'+stock[k].moves.map(m=>m.name+' · '+base(m)).join('\n')
export const titles={
  pane:['Carry the empty window','Set the last beast aside. Clear this leg in three strokes to escape their life loss or suffer it twice. Other effects of hits still apply. The beast returns in front.','I open the little window over my head. The last beast in the line goes through it as easily as a thread through a needle. The whole weight of the sky comes down against the glass.'],
  house:['Open the seventh house','Raise the lesser of Pace and Horn to match the other, stopping just short of a finish.','Above us a little square of yellow light. Out of it the smell of baking bread. The beast that went by in daylight and the beast that broke the way open in the dark come shoulder to shoulder again.'],
  M:['Let Miri take the lead','She pins this attack to the ground. The next stroke takes no damage.','Miri slides down a hair of the bull’s mane with a pin like a lance in her little hand. “Head down!”'],
  Z:['Fly with Zet','Lift the two rear beasts to the front and give the next stroke +6 Pace.','Over the heads of the two laggards Zet opens a wing as long as the war was long.'],
  O:['Take Ossa’s breath','Supply the two missing calls for a stampede on any next stroke.','She looks out over the dark plain and blows two soft syllables into the space where the wind should be.'],
  B:['Ring the ox bell','Call the rear beast to the front. Heal 6.','The sky inside the bell gets out. For a little while two skies go on together.'],
  F:['Unroll the standard','Add 6 Pace and Horn to the next stroke.','I let the long hair of Amar float ahead of us. The whole herd raises its horns as one.'],
  lone:['Call out alone','Recover 8 life.','I give my cry to the furthest of the sleeping lights. The light comes awake and calls it back to me.'],
  ash:['Beat my coat against the air','The next attack does no damage and I add 5 Horn.','What comes out of the coat has no shape and makes no sound. It is all I have of the people I burned. I carry it between my hands until I have to let it go.']
}
