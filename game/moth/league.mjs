import {hearts,species} from './book.mjs'
import {rules,bout,start,ringScene} from './bout.mjs'
import {option,party,row,note,tag,fatigue,size,pet,show} from './life.mjs'

export const fixtures={}
const divisions=['At the foot of the bed','Specialty meetings','Breeders’ circuit','The long night']
function heat(name,intro,notes,rule,...team){return {name,intro,notes,team,rule}}
function cup(id,division,name,fee,condition,story,prize,rounds,other={}){
  fixtures[id]={id,division,name,fee,condition,story,prize,rounds,rule:'fair',...other}
}
const need=(id)=>f=>!f.won[id]?'Win '+fixtures[id].name:''
const titles=(f,k)=>Object.values(fixtures).filter(t=>f.won[t.id]&&t.division===k).length
const gates=n=>f=>size(f)<n?'Record '+n+' species':''
cup('beak',0,'Tea saucer singles',0,()=>'', 
  'A boy called Tern draws a ring round a saucer with a wet finger. “One familiar each. My Pip can take a fair knock. Mind the handle on the teapot.”',
  'Pip bows on its little hind legs. Tern gets a teaspoon and prises a bright ticket out of the sugar bowl. “The first one’s for the family album.”',
  [heat('Tern','Pip steps into the saucer and drags a teaspoon over to its corner.',[0,1],'fair',[18,'Pip',0,1])],
  {solitary:true,limit:10})
cup('nightcap',0,'The old nightcap',0,need('beak'),
  'Tern’s mother Jo used to ride in a circus on the back of a giant goose. In retirement she cuts nightcaps on the bias so her runners have room to stretch.',
  'Jo pins the cap to the curtain. “You’ll need a proper name for your stable. I called mine the Darlings of Disaster.” She has already sent your entry to the specialty meetings.',
  [heat('Jo','Something in the cap stands up and shakes out a glory of red feathers.',[3,3,4],'fair',[9,'Little Roar',1,3],[16,'Miss March',1,1])])
cup('porters',0,'Porters’ doubles',0,need('nightcap'),
  'A runner from each end of the street carries a sleeper to the next house. They have until the sleeper starts to snore to finish the match.',
  'The sleeper wakes at home. “Wonderful,” he says to his wife. “I was in a race and for once I could run.” The porters offer you a place on the midnight shift.',
  [heat('The older pair','Two brothers carrying a bed turn crabwise into the ring.',[2,4],'relay',[24,'Yolk',2],[22,'Cherry',1]),
   heat('The two Yens','Under a patchwork canopy, twin boys stop a moment to spell each other.',[1,3,5],'relay',[13,'Junior',2],[26,'Senior',2],[34,'Mother',2])])
cup('river',0,'The barge race',0,need('porters'),
  'Bedsteads laid end to end across the wharf. The two finalist coaches sit opposite each other with their feet in buckets of warm water. Your opposite number is Tern.',
  'Tern looks out at a barge sliding under a lamp. “Last time my dad went out on one of those he came back with two shadows. Mum lopped one off with her pinking shears. That’s how I got Pip.”',
  [heat('Tern','Pip has grown. There is a whole moon in the round little belly.',[1,4,5],'banquet',[18,'Pip',4,0,'s27'],[31,'Sister',3,5],[14,'The wharf',2,2])])
cup('funeral',1,'Slow procession',1,need('nightcap'),
  'In the town beyond the silk mills a cortege stops at every doorway. The oldest guest in each household picks the next opponent. Low speed acts first.',
  'The widow walks you to the gate. The funeral was for the last debt on her house. “I mean to bury the shovel tomorrow.”',
  [heat('Old Reed','A great domed roof comes round the corner draped in black.',[2,0,1],'slow',[12,'Saint Day',3,5],[17,'Undercroft',3,1]),
   heat('The pallbearers','A water pot and a whistling stone fall into step.',[1,3],'slow',[26,'Moss',3],[15,'Boiler',4],[8,'Thread',3])])
cup('paper',1,'Paper armour',1,need('nightcap'),
  'The rules forbid any ward more substantial than tissue paper. You have to be able to read a lamp through it at seven paces. Training a quick hitter pays off.',
  'The judge lets you keep the paper crown. It says, in great official letters, that the wearer may demand a single steeped plum at any refreshment stall on the premises.',
  [heat('Cress','A plume of folded paper touches the rafters.',[4,2],'paper',[10,'Change',3,4],[16,'Edges',3]),
   heat('The publishing house','A hundred fans applaud in perfectly even time.',[5,5,0],'paper',[35,'Crispin',3,5],[6,'Hush',3,3],[29,'Gone',3])])
cup('silk',1,'Two for the price of one',1,need('nightcap'),
  'The shopkeepers’ meeting is held in a room between two mirrors. Each matched note buys the bonus twice. Check the rival’s appetite before striking.',
  'The shopkeepers pay with two identical purses of coins. As you cross the threshold one goes flat and smooth under your hand. You put the little mirror away for a rainy day.',
  [heat('Two Madam Vales','One face in a red scarf, one in a blue.',[3,3,2],'double',[21,'Brisket',3],[27,'Glory',3],[8,'Knuckle',2]),
   heat('The cheap seats','An entire gallery of little round hats descends into the ring.',[4,2,5],'double',[28,'Peter',3],[14,'Small town',2],[33,'Old fire',4])])
cup('thorn',1,'The house of pins',1,need('nightcap'),
  'A field surrounded by needlewomen. Arriving runners pick up thorns that fire the next time they take a direct wound. Try a sweep or let venom do the job.',
  'They sew in a label with your initials and clear a space for the date of your next victory.',
  [heat('The night shift','A shirt grows teeth at every seam.',[3,4,1],'thorn',[34,'Scissor',3,1],[20,'Silver',3,5],[1,'Fisher',4,4])])
cup('weather',1,'The storm cellar',1,need('nightcap'),
  'Lightning at the end of every turn. With the doors shut the stewards can only see the match in a succession of brilliantly lit still pictures.',
  'At the prizegiving they show you a drawing of the decisive flash. Your face is terrible to see. Every hair on the back of your neck points in a different direction.',
  [heat('The weather service','A little wind gets up under the door.',[0,1],'storm',[4,'Cross',3],[13,'Supper',3]),
   heat('The dissenting forecast','One single dark cloud comes down the stairs.',[1,3,4],'storm',[17,'Deep',4],[7,'Throat',4],[31,'Hankie',4])],{limit:9})
cup('cold',1,'Winter quarters',1,need('nightcap'),
  'The fire has gone out in the dressing room. Resting runners regain no focus. This is where a patient tortoise earns its supper.',
  'The stove is lit again. You and the other coaches sit round it in stocking feet and discuss the great matches that will never be fought again.',
  [heat('The stove boys','Their trainer offers you the last hot chestnut in his pocket.',[1,2,3],'cold',[14,'Mayor',4],[2,'Seamus',4],[11,'Pierce',4])])
cup('still',2,'School of silence',0,f=>party(f).some(p=>p.generation===0)?'Only quilt-born runners':'',
  'The registrar examines every family tree with a glass. Only teams raised on the quilt. A match leaves no note if it uses a bonus. Pass on a signature that builds its own fuel.',
  'One little tree has put down roots in the register. The official raises her eyebrows and slides the whole book nearer to the sun.',
  [heat('The hill school','Two tutors come in barefoot, holding hands.',[0,2,4],'hush',[22,'Beet',2],[0,'Bread',2,5,'s21'])])
cup('cousins',2,'The family likeness',0,f=>party(f).length!==3||new Set(party(f).map(row)).size!==1?'Field three of one frame':'',
  'Any three hounds, any three kites, any one frame represented three times. The judge insists she can tell the whole family history from the set of a nose.',
  'She peers at your nose for a very long time. “Adopted,” she says at last, and makes out the ribbon for four.',
  [heat('The Cousins Fold','Three of the smallest mice you have ever seen go through an elaborate series of bows.',[1,1,2],'fair',[18,'Fred',3],[20,'Fern',3],[23,'Flake',4]),
   heat('The shell club','The judge disappears almost entirely behind her own team.',[2,3,1],'slow',[12,'Bill',3],[13,'Bell',4],[14,'Bowl',4])])
cup('native',2,'The lost six',0,f=>!party(f).some(p=>row(p)===note(p))?'Bring a native whose frame matches its heart':'',
  'The entry list has a space in each column for a missing native. Return one to a preserve or raise one on a quilt. At the end of each turn the wheel turns one note ahead.',
  'The six columns are filled for the first time in a hundred years. The old record keeper writes slowly, using all the space on the page.',
  [heat('The wheelwright','She hangs a tiny brass counterweight on the spoke of the wheel.',[4,3,2],'mill',[0,'Early',4],[28,'Late',4],[7,'Down',4])])
cup('inherit',2,'Perfect recall',0,f=>!party(f).some(p=>p.lesson)?'Bring a runner with a fourth move':'',
  'Any familiar with a fourth move can sponsor a team. Pay close attention to the first move. A failure to match costs three life.',
  'The mistress of the meeting gives you her notebook. Every page has different handwriting. Some of the letters are formed from prints of familiar feet.',
  [heat('The copyist','The copyist unrolls the first of a very long series of scrolls.',[0,3,5],'debt',[10,'Gilt',3,5,'s31'],[1,'Sunday',3,3,'s22'],[33,'Alas',3,1,'s14'])])
cup('level',2,'Plain blankets',0,gates(5),
  'Leave the exercises at the door. Both sides start with 20 life, 3 speed and no trained power. Temperaments, except for changes to speed and life, still apply.',
  'Two trainers who have never agreed on a single point agree that the tea was very good. The game, they both think, could have gone either way.',
  [heat('Jo','A clean blanket falls over the saucer.',[4,1],'fair',[4,'Oval',1,1],[3,'Saucer',1,3],[2,'Round',1,5])],{copy:true})
cup('watch',3,'The first watch',0,f=>!f.won.river||titles(f,1)<2?'Win the barge race and two specialty meetings':'',
  'The long meetings last until the last night watchman goes home. You regain just 6 life between heats, including sleeping runners.',
  'The watchman cuts you a key with a little pair of tongs. It turns in a lock somewhere behind the moon.',
  [heat('The first door','The three toll collectors are counting the hours in a little wooden dish.',[1,2,4],'paper',[21,'Sim',3],[31,'Lily',4],[16,'Sky',3]),
   heat('The elbow of night','At the turn of the stairs, a whole procession has stopped for a drink.',[2,0,4],'relay',[18,'Tim',4],[13,'Carrie',4],[26,'Bo',3]),
   heat('The last collector','He winds his watch down to the last second. The ticking stops.',[5,1,4],'hush',[35,'Wings',4],[17,'Moon',4],[23,'Owl',5])],{long:true})
cup('awake',3,'Wake the master',0,f=>!f.won.watch||titles(f,2)<2?'Win the first watch and two breeders’ meetings':'',
  'A hundred years ago the master of the house went to bed after losing a match. “Wake me,” he said, “when someone beats my dream.” Three heats. Restore 6 life between them.',
  'A hand comes up from the bed and turns down the sheet. A small boy yawns. “Did I miss the goose?” Jo brings in the photograph of herself in the circus. For the first time you notice who’s sitting behind her.\n\nShe sits beside him with the picture for a long time. Then she fetches Tern. “I’d like you to meet my big brother,” she says.',
  [heat('The goose','It is a very large goose indeed. Three familiar heads peer out from under one wing.',[3,0,1],'double',[9,'Orange',5],[8,'Green',4],[10,'Clear',4]),
   heat('The dreaming master','Behind the goose a child waves a paper sword.',[2,4,5],'thorn',[34,'Hook',4],[19,'Latch',4],[15,'Goose egg',5]),
   heat('The dream of losing','The last team wears the colours of your own house. A younger Jo stands on the other side of the ring.',[4,0,3],'mill',[28,'King',5,5,'s13'],[11,'Regret',5,1,'s4'],[35,'Late hour',5,4,'s0'])],{long:true})

export function ready(c,t){
  const f=c.f
  const tired=(t.solitary?party(f).slice(0,1):party(f)).find(p=>fatigue(c,p))
  return t.condition(f)||(tired?tired.name+' sleeps '+fatigue(c,tired)+'h':'')
}
export function leagueScene(c){
  const f=c.f
  if(f.page==='bout')return ringScene(f,fixtures[f.ring.id])
  if(f.page==='league')return 'The referee points out a small gilded hoop at the foot of the bed. A familiar can be knocked out here without so much as a bruise. A whole team may enter unless the invitation says otherwise.\n\n'+
    'Knock out all rivals. Spend focus to act. Your frame move always costs zero. A faster runner goes first. Either side can use the last three notes for bonuses. Switch once before acting, free of charge.'
  if(f.page==='fixtures')return divisions[f.division]+' · '+titles(f,f.division)+' titles here. Choose a bill to inspect the rivals and prizes. The first meeting is free.'
  if(f.page==='rules')return 'Frame moves are free. A heart art costs 1 focus and a signature costs 2. Capacity 4. Bench runners regain 1 each turn. Check the rival’s intended move and your speed. Change runners before acting to pass focus and choose an answer.\n\nA move eats the oldest matching note for its bonus, then leaves its own note, even if it didn’t eat. Anyone can use it, including the next opponent. A fourth note pushes the oldest off the rail.'
  const t=fixtures[f.fixture]
  return t.story+'\n\n'+t.rounds.map((r,i)=>'Heat '+(i+1)+' · '+r.name+'. '+rules[r.rule]+' '+r.team.map(([id,,n])=>species[id].name+' '+n).join(', ')+'.').join('\n')+
    '\n\n'+(f.won[t.id]?'Repeat purse 3 coin and one dust.':'First purse '+(6+t.division*3)+' coin, 2 dust and lunar silk.')+' Time limit '+(t.limit||24)+' turns per heat.'
}
export function prize(c,t,b) {
  const f=c.f
  if(t.back==='office'){f.challenge=true;c.log(t.prize);return}
  const first=!f.won[t.id]
  f.won[t.id]=(f.won[t.id]||0)+1
  c.give('coin',first?6+t.division*3:3);c.give('mothDust',first?2:1)
  if(first)c.give('mothSilk')
  c.log((first?t.prize:'Another victory. The house colours travel home untarnished.')+' You paid for '+b.paid+' combos.')
  c.mark('ring','Won a first meeting at Moth House')
  if(t.id==='awake'&&first){c.mark('master','Woke the master of Moth House');c.give('mothHour')}
  if(Object.keys(f.won).length===17)c.mark('crowns','Swept every meeting at Moth House')
}
export function league(c,add){
  const f=c.f,nav=(...a)=>option(c,add,...a)
  if(f.page==='bout'){bout(c,add,fixtures[f.ring.id],prize);return}
  if(f.page==='league'){
    divisions.forEach((name,i)=>nav('division'+i,name,'fixtures',()=>{f.division=i},titles(f,i)+' titles.'))
    nav('rules','Learn the rules','rules')
  }
  if(f.page==='rules'||f.page==='fixtures')nav('league','Choose a meeting','league')
  if(f.page==='fixtures'){
    for(const t of Object.values(fixtures).filter(t=>t.division===f.division))
      nav('bill'+t.id,t.name+(f.won[t.id]?' · won '+f.won[t.id]:''),'bill',()=>{f.fixture=t.id},t.story,t.condition(f),'Bills')
  }
  if(f.page==='bill'){
    const t=fixtures[f.fixture]
    add('fight','Enter '+t.name,{hours:t.rounds.length,cost:t.fee?{mothDust:t.fee}:{},disabled:ready(c,t),hint:'Pay the entry once. Losing or conceding forfeits the fee.'},()=>start(c,t))
    nav('fixtures','Other bills','fixtures')
  }
}

