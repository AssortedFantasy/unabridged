import {freshReed,read,editor,run,ink,show} from './reed.mjs'

// Row order is time. Every card tests the same strip against all its rows.
function card(id,name,feed,want,max,tools,story,tip,result) {
  return {id,name,feed:feed.split(' '),want:want.split(' '),max,tools,story,tip,result}
}
function perms(s){
  return s.length?[...s].flatMap(x=>perms(s.replace(x,'')).map(t=>x+t)):['']
}
export const lessons=[
 card('first','A pair of boots','2143','1243',2,1,
  '“Fit A,” says Daude. “Swaps the first two sacks. A pair of boots is the only thing that comes down this house one foot at a time.”',
  'A swaps the first two, B the middle two, C the last two. Fit A and release the load.',
  'A young porter steps into his boots in midair and hits the street running. Daude gives you the right half of a pear. There is a core on both sides.'),
 card('soot','Two more floors','3412 1324','3124 1243',3,1,
  'Two chimney sweeps break for lunch at once. Both want the sack in the second shaft sent all the way to the right. Every gate works on both rows.',
  'Start with B to get the second sack into the third shaft, then move it one more step.',
  'One basket comes back full of soot. There’s a palm print in it, barely an inch across. Daude puts the basket with the others. There must be fifty.'),
 card('weight','The public scales','3214 1423 2143','2314 1423 1243',2,3,
  '“Numbers are weights. Keep the lighter of the first two on the left, even if it’s there already.” Try Change gate type → Rise.',
  'Rise (+) orders a pair from small to large, Sink (−) from large to small. The first pair is A.',
  'By law, the water seller and the water buyer both get to keep a copy of the weight. A mole with very careful hands taps it out for them in a strip of lead.'),
 card('pair','Out of step','..24 ..42 ..13','..42 ..42 ..31',2,5,
  'Three rounds of drinks for the stonemasons. They sit facing one another on a swinging plank. The plank turns after each round. Leave the middle row alone.',
  'Fit Odd to the last two shafts. Dots are empty places. On the scales they count as 5.',
  'The last mug goes up full of small change. It comes back with a ladybird and a bright green leaf. Daude presses it between the pages of a book of street names.'),
 card('late','One breath late','4..1 2..3','...1 4..3 2...',2,6,
  'A tenant asks to hear the west bell an instant later. “I can’t hear both notes when they ring at once.” Change gate type → Hold. A hold delays one shaft.',
  'Hold A. First place comes out empty. The last bell comes through on an extra row.',
  'Three notes. In the interval between the last two a voice cries out “LINE CLEAR BELOW.”\n\nDaude turns the key to the underframe. “Gull Lane went through the bottom the night the roads came back. They’re still going. You fancy reaching after them?”')
]
export const specials=[
 card('clock','The crooked funeral','2134 3412 4321 1423','3142 1423 2314 2431',5,1,
  'A coffin must turn every corner on its journey home. All the mourners follow the same path, whichever door they come in by.',
  'In each row the first mourner walks all the way to the right. Then cross the first two places.',
  'In half the upper town people stand with their hats off while a man they could never stand goes past their windows one last time.'),
 card('cream','Skim the milk','.3.1 2.4. 4..1 ...2','3..1 2..4 4..1 ...2',3,3,
  'Vacancies must face the centre of the house. The milk bottles swing out.',
  'A dot counts as 5. Send heavy things to the middle from both sides.',
  'The cups come down with thick yellow moustaches. A little boy licks all twelve before pouring a drop.'),
 card('plank','Make a balcony','12.. 21.. ..43 ..34','2..1 .2.1 .43. 3.4.',5,5,
  'Four loads of trestles. Same shape at the lintel and the rail, joined by a dogleg.',
  'On odd rows swap A. On all rows walk the second place to the right. Finish with an even swap on A.',
  'A family opens the shutters to two more feet of living room. Before lunch a rocking horse is grazing on the new boards.'),
 card('choir','A single chord','4... .3.. ..2. ...1','.... .... .... 4321',6,6,
  'The charwomen of the Great Hall have one breath together before the kneeling begins. Send all four notes through at once.',
  'Count how many beats early each note is. You can fit the same kind of hold several times.',
  'Under the vast scraping of a hundred wooden chairs the note rises like a white cloth filling with wind. Several of the congregation play truant next week.'),
 card('chalk','A lesson in absence','4231 2341 1324','3..1 3421 2244 1.3.',5,6,
  'A mistress wants her pupils to see how two pockets can appear empty while still holding the same twelve stones.',
  'Delay A, cross the middle on odd rows, delay C. The first pair should rise.',
  'Four children walk into the school and five walk out. The smallest is the mistress’s own daughter hiding in the skirts of a friend.'),
 card('twin','The night nursery','1234 3412 4321 2143','.143 2412 3431 2413 2...',6,6,
  'The moon goes past the nursery twice. Put cool towels on each forehead at the second passing.',
  'Rise in the middle. Odd on A. Sink on C. Even in the middle. Last, hold the left edge.',
  'No one stirs. A porter down on the cobbles goes on making the little shushing sound for a long time after the last blind falls.'),
 card('all','The unfailing scales',perms('1234').join(' '),Array(24).fill('1234').join(' '),6,3,
  'The porters will own their scales outright if the whole town can agree on one cut that orders every possible arrival, lightest to heaviest.',
  'Rise on both outer pairs. Rise in the middle. Do those three things again.',
  'Daude runs the scales at a gallop. The weight of twelve towers, down to the last molar. The porters unbolt the old scales and carry them out into the street to be broken up for pans.')
]
export const trained=f=>!!f.best.late
function present(f,entry) {
  f.job={id:entry.id,reed:f.best[entry.id]?{...freshReed(),tape:[...f.best[entry.id]]}:freshReed()}
}
const find=f=>[...lessons,...specials].find(x=>x.id===f.job.id)
const ready=(a,b)=>a.join(' ')===b.join(' ')
export function counterScene(f) {
  if(!f.job){
    if(!trained(f))return 'Daude has had to cut her grey hair very short. The jaws of the machine close even when no one is working. “We weave the air here. Will you have a go?”'
    return 'The underframe is open for Gull Lane. Daude also takes special orders. '+specials.filter(x=>f.best[x.id]).length+' of '+specials.length+' cuts delivered. The scales contract alone will earn you a share in the house.'
  }
  const card=find(f),{reed}=f.job,result=run(card.feed,reed.tape)
  const n=card.feed.findIndex((row,i)=>result[i]!==card.want[i])
  const lines=card.id==='all'?'Ordered '+result.filter(s=>s==='1234').length+'/24. '+(n<0?'':('First miss   '+card.feed[n]+' → '+result[n]+'   need 1234')):
    'Shafts   ABCD   ·   Rows fall in order from left to right.\nIn   '+show(card.feed)+'\nOut   '+show(result)+'\nNeed   '+show(card.want)
  return card.name+'\n'+card.story+'\n\n'+lines+'\n'+read(reed,card.feed,card.max)+(ready(result,card.want)?'\nAll rows match.':'')
}
export function counter(c,add) {
  const {f}=c
  if(!f.job){
    if(!trained(f)){
      add('start','Take a turn at the reed',{hours:0,hint:'Five short jobs open the underframe. Earn 2 coin each.'},()=>{
        present(f,lessons.find(x=>!f.best[x.id]))
        c.log('The old woman has four fingers. “We call the shafts A, B, C and D.” She holds them out so you can see the ink on her knuckles.')
      })
      return
    }
    for(const entry of specials){
      const saved=f.best[entry.id]
      add('job'+entry.id,entry.name,{hours:0,group:'Special orders',
        hint:(saved?'Revisit · best '+ink(saved):'5 coin · '+entry.max+' gates')+(entry.id==='all'?' · win the porters’ share':'')},()=>{
        present(f,entry);c.log(entry.story)
      })
    }
    return
  }
  const card=find(f),reed=f.job.reed,first=!f.best[card.id],lesson=lessons.indexOf(card)
  add('release','Release the load',{disabled:ready(run(card.feed,reed.tape),card.want)?'':'Match every row first.',hint:first?(lesson===-1?'5 coin.':'2 coin.'):'Keep the shorter cut. No second fee.'},()=>{
    if(first||reed.tape.length<f.best[card.id].length)f.best[card.id]=[...reed.tape]
    if(first){
      c.give('coin',lesson===-1?5:2);c.xp('craft',lesson===-1?2:1)
      if(card.id==='late')c.mark('under','Heard the call from Gull Lane')
      if(card.id==='all'){c.mark('scales','Won the scales for the porters');c.give('loomShare')}
      if(specials.every(x=>f.best[x.id])){c.mark('house','Filled every order in the Drop House');c.give('loomThumb')}
    }
    c.log(card.result)
    f.job=null
    if(lesson>=0&&lessons[lesson+1])present(f,lessons[lesson+1])
  })
  if(lesson===-1)add('leave','Put this order back',{hours:0,hint:'Discard changes. Your best paid cut stays on file.'},()=>{
    f.job=null;c.log('You return the order to its hook.')
  })
  add('tip','Ask Daude for the cut',{hours:0,hint:'Reveals a solution. Full pay.'},()=>c.log('“'+card.tip+'”'))
  editor(c,add,reed,card.feed,card.max,card.tools)
}
