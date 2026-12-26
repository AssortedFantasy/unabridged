import {weather} from '../weather/climate.mjs'
import {families,cap,exposure,kill,logBook} from './bands.mjs'

// The signs are observations a drover can repeat, not a roll against a skill.
// Distant behaviour, traces and the view at calf height corroborate one another.
// Historical notebooks accrue even when the animals move before a diagnosis.
export const causes={
  crust:['A load-bearing crust','Break a crooked track',
    'The cows walk steadily. The little ones come after them in bursts, each lifting both front legs together, then standing with its eyes closed.',
    'A large print punches through a white shelf to the grass. Around it lie four or five much shallower dents. A broken white rim shines at the top of each.',
    'By the time a calf puts its weight on the crust its hind feet are in its mother’s print. The front feet go through at different moments. There are raw lines on the shins.',
    'You cut a winding trench across the hard skin. The cows take the short way over. The calves file through the trench, hardly lifting their knees.',
    'Weight matters twice. A good crust saves a light animal the work of sinking. A middling one takes its full weight and then breaks. Today it is worse to be small.'],
  wind:['A broken scent line','Lead them under the lee',
    'On the open slope the entire head of the column swings from side to side. In the little folds of ground the cows hold their heads still.',
    'Down hangs from a thorn on the lower side of a fold. On the upper lip all the grass has been combed flat in one direction.',
    'One young cow turns her open nostrils towards the flank of the next. A gust takes the smell away. She starts wildly although she can still see the other cow.',
    'You walk the low side of the ridge. In the still air of the trench their breath hangs together in a single white rope.',
    'A familiar animal can be seen from a great distance. To be recognised in the press of a moving crowd it seems it must be smelt as well.'],
  ford:['A moving bottom','Stake the upstream gravel',
    'A pale tongue extends from the bank into the current. A bull steps on it, checks violently and backs up. The next bull tests exactly the same place.',
    'The toes go in pointing forward. They come out pointing downstream. The river has rubbed away the marks between them.',
    'One hoof goes down. The light-coloured gravel slides under it for a full handspan. The cow brings the foot up at once and lets the calf lean on her.',
    'You break off a willow switch where the gravel holds firm. A second switch goes a few yards upstream. Between the two they find a footing.',
    'The shallowest part is a fan of gravel washed down in the last spate. The deeper line over the old bed is firm. Last year’s safe crossing may be the first place to fail.'],
  noise:['Contact calls lost','Stop the iron wheels',
    'When a wagon goes by the new mothers stand facing the road. The older ones look back, necks arched, mouths half open.',
    'Every time the wheel cuts across the hoof marks the little tracks stop. Straight lines become short restless circles in the dust.',
    'You can feel a calf calling through the soles of your feet. The iron rims beat at just the same rate. The calf’s dam is calling from the wrong side of the road.',
    'You hold the carts for the length of a single song. A mother crosses at a trot, touches a mouth with her nose and turns back with her calf at heel.',
    'The calf’s call has a pause in the middle. With the iron beating in the gap the dam runs three yards past her own child. The old road had a strip of turf for the wheels here.'],
  wire:['A low barrier','Lift the bottom strand',
    'Every adult steps high in the same place. The little ones turn and follow a long line you cannot see from the ridge.',
    'Tufts of winter coat hang at knee height between two dead stakes. The short hairs have little kinks in them at quite regular intervals.',
    'Under the blown grass there is a length of rusting wire just high enough to catch a knee. A small animal cannot put its head under without kneeling.',
    'You get your shoulder under the lowest wire and work the staple free. It comes up with a slow singing noise. The young go through nose to tail.',
    'What a grown animal steps over may divide the country in two for a calf. A few inches of daylight changes the direction of an entire herd.'],
  wolves:['A testing pack','Keep the rear guard together',
    'The tail of the column draws up into a compact crescent. At intervals a single animal makes a short, stiff-legged run out towards the trees.',
    'Four long-toed prints side by side, with a single file coming in at an angle. No rush, no deep marks, the lines keeping pace with the herd.',
    'A grey dog with yellow eyes comes level with a limping cow, trots beside her for ten breaths and drops back. Another takes its place. They are waiting to see who falls away.',
    'You walk at the speed of the slowest cow. The crescent closes. After a time the grey backs fall away into the bracken.',
    'The wolves had several chances to run at a calf. They kept furthest from the young while those young were close to their mothers. One animal outside the crescent changes the odds.'],
  burn:['A hot seam','Probe for cold ash',
    'On the burn the animals follow a strip of dull ground. Bright grey patches that look quite bare are avoided even by the calves.',
    'One hoof mark makes a small blue hole in the ash. At the bottom of the hole a root glows. A line of such roots runs under the ground.',
    'The cow’s eyes water. She paws aside a little grey powder. For a second a red line runs up a buried root as air gets to it.',
    'You test the earth with a green branch and mark the cool ground with black sticks. A hundred feet follow the marks without touching the bright patch.',
    'Roots can go on burning underground after the rain puts out the top fire. The first animal through leaves a hole for the draught. The next one meets a hotter fire.'],
  dogs:['Loose yard dogs','Send the children for their dogs',
    'Short chases keep breaking out on the house side of the herd. Every few minutes the same black shapes run back to the roofs and begin again.',
    'Broad round pads, one heel turned out. A child’s boot crosses from one side of the trail to the other. Both sets of prints go home together.',
    'A short length of chain knocks against a white chest. This dog has seen a cow before. It keeps trying to get the lead cow to turn through a gate that is no longer there.',
    'Three small whistles. Two of the dogs come at once. You lead the third back by his chain. The children promise to wait until the last calf has passed.',
    'The old herding dogs were asked to turn stock at the wall. The wall has been gone for two generations of dogs. Each new litter learns where to turn from the previous one.'],
  thirst:['Brine mistaken for water','Open the freshwater seep',
    'The herd keeps returning to a damp place at the foot of a bank. Each animal spends a great deal of time there with its muzzle just above the ground.',
    'A line of crystals marks the high water of a shallow pool. Little holes scratched along the bank fill very slowly with clear water.',
    'A tongue touches the pool and curls away. Further up the bank a calf sucks on the grass roots. When you bend a stem down, a clear bead rolls along it.',
    'You clear the spring mouth above the salt line. It takes a long time to fill a hoof print. The older cows wait at the lip of the pool.',
    'A green rim can hide a salt pan. A freshwater seep above the upper tide line keeps a narrow strip of grass going through the dry months. The young know where it breaks surface.'],
  tide:['A closing beach','Use the upper strand',
    'The cows in front are hurrying, those behind still grazing. Two files of birds go up from the wet sand at successively shorter intervals.',
    'The water has reached the last set of prints. A narrow, dry run of shingle goes over the point, just above a wrack line full of flies.',
    'Small waves come round both sides of a flat stone. The sand between is disappearing a foot at a time. A calf noses the spray and sneezes.',
    'You put a white cloth on the shoulder of the shingle bank. A cow climbs up to smell it and the whole line turns after her.',
    'There are two clocks on the strand. The calves stop to graze at the falling tide mark. A new tide coming round the point behind them has far less distance to cover.']
}
const keys=Object.keys(causes)
const records=['Across the herd','At the track','Alongside']
const viewpoint=['Watch from the bank','Measure the prints','Move in beside a cow']
const readCost=(c,i)=>[
  c.past==='chart'||c.job==='glass'||c.trait('sight')||c.rank('lore')>=3?1:2,
  c.past==='mill'||c.job==='field'||c.trait('dig')||c.rank('craft')>=3?1:2,
  c.past==='field'||c.job==='wolf'||c.trait('stealth')>0||c.rank('heart')>=4?1:3
][i]
function recognition(c,p,b){
  if(p.seen[c.past]||!c.past)return
  const r=b.issue
  p.seen[c.past]=true
  if(c.past==='siege'){
    b.fear=cap(b.fear-1)
    c.log('You wait for a gap in the sound of big feet. It is the way you learnt to move in a packed street when the shield line went through. For once you make the gap wider and let the little ones pass. The herd settles.')
  }else if(c.past==='mill'){
    r.help++
    c.log('You can hear a wheel running hot even over the sound of the herd. You get the pin drawn before the bearing seizes. A drover wipes his black hands on his shirt and offers you a place on the cart. One extra help.')
  }else if(c.past==='field'){
    r.meal+=2
    c.log('A good haystack needs a dry foot. Under this one the grass has gone sour for the depth of a hand. You cut high, save the sound top and leave the yellow bottom. Two more feed.')
  }else if(c.past==='court'){
    b.trust=cap(b.trust+1,5,-3)
    c.log('At the weddings you could get a whole room breathing at the same speed. You sing the first four notes and find the cows already there waiting at the pause. They let you come nearer.')
  }else if(c.past==='cell'){
    p.pay+=4
    c.log('Someone has ruled a second column under “wastage” and put the night men’s pay in it. You know the trick. Out comes the extra page. The tallyman pays four coin to keep you quiet.')
  }else if(c.past==='chart'){
    c.log('You turn the notebook to face the way the herd is going. The apparent curve in the front rank is a straight line seen in perspective. This makes sense of the other signs. '+causes[r.sign][0]+'.')
    r.identified=true
  }
}
const addFact=(p,id,b)=>{
  const item=p.studies[id]??={evidence:[],right:0,pages:[],bands:[]}
  if(!item.bands.includes(b.i))item.bands.push(b.i)
  if(!item.pages.includes(b.at))item.pages.push(b.at)
  return item
}
export function knowledge(p){
  return Object.values(p.studies).filter(x=>x.right).length
}
export const trust=b=>b.trust>=3?'comes to hand':b.trust>=1?'tolerant':b.trust<0?'shies off':'wary'
const timeLeft=(c,b)=>b.depart-c.hour
const startle=(c,b,q)=>{
  const w=weather(c,b.at)
  const noise=(w.wind>=3||w.wet?-1:0)+Number(b.fear>=3)+Number(b.trust<0)
  return Math.max(0,1+noise-c.trait('stealth')-Number(c.rank('heart')>=4)-Number(q.posts.includes('blind')||q.accord==='watch')-Number(b.trust>=2))
}
export function observations(c,p,b){
  const q=p.sites[b.at],r=b.issue,x=exposure(c,p,b)
  const a=causes[r.sign]
  const clue=r.reads.map(j=>records[j]+' — '+a[j+2]).join('\n')
  return families[b.i].desc+' '+b.lead+' · '+trust(b)+'. '+timeLeft(c,b)+'h to departure.'+(r.relief?' '+r.relief+'.':'')+
    '\n\nAt departure expect '+x.food+' feed for '+x.hungry+' needed. Grazing takes '+x.grazing+' grass.'+(x.aid?' '+x.aid+'.':'')+' Danger '+x.pressure+' + shortage '+x.shortage+' − help '+x.defence+'. '+(x.loss?'Likely loss '+x.loss+'.':'No losses expected.')+
    '\n\n'+(clue||'Read one or more signs before acting. An accurate response raises trust and protects the herd. A wrong one raises fear. One answer per halt.')+
    (r.decided?'\n\n'+a[0]+'. '+a[6]:r.identified?' '+a[0]+'.':'')
}
export function observe(c,add,p,b,back){
  const q=p.sites[b.at],r=b.issue,sign=r.sign,a=causes[sign]
  if(!r.decided){
    for(let i=0;i<3;i++)if(!r.reads.includes(i)){
      const alert=i===2?startle(c,b,q):0
      add('look'+i,viewpoint[i],{group:'Sign',hours:readCost(c,i),hint:'Record a field observation.'+(alert?' Close approach raises fear by '+alert+'.':''),
        disabled:timeLeft(c,b)<=readCost(c,i)?'No time before departure':''},()=>{
        r.reads.push(i)
        if(!r.watch){
          r.watch=true;p.watch++;p.tally.seen++;b.studies++;q.watches++;p.pay++
          if(!b.ties.includes(q.id))b.ties.push(q.id)
          c.xp(['lore','craft','heart'][i],2)
          recognition(c,p,b)
        }
        const record=addFact(p,sign,b)
        if(!record.evidence.includes(i))record.evidence.push(i)
        c.log(a[i+2])
        if(alert){b.fear=cap(b.fear+alert);c.log('One of the cows tosses her head. The movement runs along the file.')}
        if(r.reads.length===3){
          b.trust=cap(b.trust+1,5,-3);p.pay+=2
          c.log('Putting the three accounts side by side you can see it clearly. '+a[0]+'.')
        }
      })
    }
    if(r.watch){
      // No random failure. The two decoys come from the same neighbourhood
      // of ideas as the answer and the ordering depends on the halt.
      const offsets=[0,1+b.i,4+b.i]
      const offered=offsets.map(n=>keys[(keys.indexOf(sign)+n)%keys.length]).sort()
      for(const answer of offered)add('answer'+answer,causes[answer][1],{
        group:'One intervention',hours:1,hint:causes[answer][0]+'. '+(r.reads.length===3&&answer===sign?'Supported by all three signs.':'')},()=>{
        r.decided=true;r.choice=answer
        if(answer===sign){
          const record=addFact(p,sign,b);record.right++
          r.help+=3;b.fear=cap(b.fear-2);b.trust=cap(b.trust+1,5,-3)
          if(sign==='thirst'||sign==='crust')r.meal++
          if(sign==='wolves'||sign==='dogs')r.den=true
          p.tally.saved++;b.rescue++;p.pay+=2;c.xp('wild',2)
          c.log(a[5]+' '+a[6])
          if(knowledge(p)===5)c.mark('reader','Read five dangers on the white road')
          if(knowledge(p)===10){if(c.mark('allSigns','Read all ten dangers on the white road'))c.give('huntLedger')}
        }else{
          b.fear=cap(b.fear+1);b.trust=cap(b.trust-1,5,-3)
          c.log('Nothing changes except the distance between you and the animals. You ask the old drover to walk it with you again. '+a[6])
        }
      })
    }
  }
  if(r.watch&&!r.halt)add('slow','Call a long halt',{group:'Herd',hours:1,hint:'Delay departure 5h. Calm the herd. One per stop.'},()=>{
    b.depart+=5;r.halt=true;b.fear=cap(b.fear-1)
    c.log('A horn note held until your breath gives out. Here and there a youngster begins to fold its legs.')
  })
  if(r.watch&&!r.traded){
    const foods=[...new Set(['bread',...c.tagged('grain'),...c.tagged('hay')])].filter(k=>!c.wears(k))
    const page=Math.ceil(foods.length/4),i=(r.fodderPage||0)%page
    if(page>1)add('moreFodder','More fodder · '+(i+1)+'/'+page,{group:'Herd',hours:0},()=>{
      r.fodderPage=(i+1)%page;c.log('The drover lifts the next sack onto the scale.')
    })
    for(const k of foods.slice(i*4,i*4+4)){
      const n=c.item(k).tags.includes('hay')||c.done('ranch:trained')?4:2
      add('fodder'+k,'Trade '+c.item(k).name+' for hay',{hours:1,cost:{[k]:1},group:'Herd',
        hint:'Add '+n+' feed before grazing. One trade per band at this halt.'},()=>{
        r.meal+=n;r.traded=true
        c.log('The drover weighs out the hay and scatters it in small heaps, far enough apart to give each small mouth a chance.')
      })
    }
  }
  if(r.watch&&!r.escort&&c.trait('speech')+c.rank('heart')>=4)
    add('bring','Ask for quiet hands',{hours:2,group:'Herd',hint:'Heart and speech 4. Two help and less fear.'},()=>{
      r.escort=true;r.help+=2;b.fear=cap(b.fear-1)
      c.log('You ask three people who have carried newborn calves before. They accept without speaking. The quiet does as much good as the extra hands.')
    })
  if(r.watch&&!r.hunted)back('take','Consider the meat share','take')
}
export function takeScene(p,b){
  return 'One animal can keep a scattered camp together through a week of hunger. The cows remember who came to the killing ground. Taking a guide also costs a part of the route memory.\n\n'+
    b.adult+' adults, '+b.calf+' calves, '+b.old+' elders. Any kill permanently removes an adult from this passage.'
}
export function take(c,add,p,b){
  const r=b.issue,q=p.sites[b.at]
  const block=b.adult<=4?'Below the breeding reserve':r.hunted?'Share already taken':''
  for(const [kind,title,desc]of [
    ['bull','Take a trailing bull','Three meat, a hide and a horn. Raises fear by 2 and lowers trust by 2.'],
    ['guide','Accept the guide’s price','One old cow for 16 coin. Lose a guide and the learned route. Fear +3, trust −3.'],
    ['share','Divide a share with the camp','Give up the meat to feed the drovers. Keep a hide and gut. Gain their support. Fear +1.']
  ]){
    add('cull'+kind,title,{group:'One animal',hours:3,hint:desc,
      disabled:block||(kind==='guide'&&!b.old?'No guide for sale':'')},()=>{
      kill(p,b,1,true);r.hunted=true;q.noise+=2;q.bones=cap(q.bones+1)
      if(kind==='guide'){
        b.old--;b.known={};b.lastWalk=[];b.fear=cap(b.fear+3);b.trust=cap(b.trust-3,5,-3);c.give('coin',16)
        c.log('The buyer wants the lower jaw for a collector of very old teeth. In the evening the herd comes back along the track and stands for an hour where her feet stopped.')
      }else if(kind==='bull'){
        b.fear=cap(b.fear+2);b.trust=cap(b.trust-2,5,-3);c.give('huntRation',3);c.give('huntHide');c.give('huntHorn')
        c.log('The party works until the heat leaves the body. The hollow horn holds enough water to wash your hands. You have taken a life and must carry as much as you can of it.')
      }else{
        b.fear=cap(b.fear+1);p.votes.camp=(p.votes.camp||0)+1;c.give('huntHide');c.give('huntSinew')
        c.log('The households send up a bowl each. When there is only the eldest herder left he takes a spoon, scrapes the pot clean and sits down to eat.')
      }
      p.menu='ground';c.xp('blade',2);logBook(p,b.name+' · one meat share at '+c.place(q.id).name+'.')
    })
  }
}

