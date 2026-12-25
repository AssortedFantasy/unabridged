// Palla's colonies. Each has an eight-beat score. Encounter choices persist
// in f.child.gates (kin or meat). Borrowed bodies can't die, keeper hp is
// independent. :born, :vein, :kin, :hunter, :free/:town/:flood are public.
import {signs,next,saltId} from './signs.mjs'
import {powers} from './powers.mjs'
import {tact} from './matter.mjs'

export const nurseryState=()=>({
  body:null,mind:null,taste:0,pulse:false,name:'',instinct:null,
  opened:false,gates:{},delve:null,end:'',road:false,studies:{},trail:[],named:false
})
const animals=[
  'A small brown deer with an intricate top of green horns. It tries to stand at once on legs so long they have to go into the far corners.',
  'A clean pink hound with two heads, one awake and one asleep. You see the sleeping one smiling at the sound of breaking glass.',
  'A long orange cat in a coat of hot hair. The hairs fall out, run a little way on the floor and go to sleep in a heap.',
  'A streak of grey jumps out of the egg. It hovers by your ear and, in the moment that it holds still, you see a very little horse.',
  'A naked animal like a young rat with an uncommonly wise face. Its eyelids are red and white chequered. Its hands are just like yours.',
  'A great round head on three black legs. It lowers itself gently into a saucer of warm water. You can see the cloud of yellow dust coming off its armour.'
]
const short=['Hart','Doubledog','Housecat','Air pony','Librarian','Tripod']
const minds=[
  'It tucks your thumb under its chin and begins to lick.',
  'Before you have a chance to stop it, it has eaten the label.',
  'It makes a determined attempt to light the lamp with its tail.',
  'It has somehow got inside the bellows and is riding them as they swell and fall.',
  'It is watching a mote of sun in a drop of water on Palla’s nose.',
  'The halves of the shell go on its head like a hat.'
]
const naming=[
  ['Aster','Give it the keeper’s first name','“My mother called me Aster before the spillage,” Palla says, rubbing her forehead. “Let’s give it another go.”'],
  ['Brass','Let it choose something to taste','It makes a slow circle round the nursery, sniffing as it goes, and puts its mouth round the handle of the door.'],
  ['Kitten','Let Senn choose','“We called everything Kitten in my house. Then if you whistled at the door they’d all come.”']
]
const actions=['Grow','Bite','Burn','Dart','Read','Fold']
const effects=[
  'Heal 4. A native Root adds 2.',
  'Deal 3 extra cuts, 5 with native Fang.',
  'Double the basic song or cut. Native Flame adds 2 to both.',
  'Leap over the next beat. Dodge up to 3 hurt, 5 if native.',
  'Sing 2 extra notes, 4 with native Eye.',
  'Block 6 hurt, 9 with native Shell. Keep unused armour for the next beat.'
]
// hp (cuts to disperse), accord (notes to befriend), [signs,pressure],
// special pressure law, paid rewards and permanent gifts on affinity.
const gates=[
  ['Teeth of the foregate',8,7,'00114231','12233122','Opening on the saucer',
    'At the corner of her mouth is a little palisade of milk teeth with a hundred small archers on the walk. They have scraped her laugh into a pile for winter.',
    '“If she runs away we’ll be carried off by the wind. We’re not high flyers.” You promise them a ride in her pocket and the line of archers comes down one at a time to bite a hole for a window.',
    'A clatter like plates falling off a dresser. Palla runs her tongue over the place. Those were her last milk teeth. You see that her mouth looks much older now.',
    'Gain two health at the start of every dive.','Bites deal one extra cut.'],
  ['The parish of wax',11,9,'42502435','24121432','The cockle stair',
    'A folding stair up the inside of the ear. A long low village of yellow cottages, each with a weathervane on the roof in the form of an open hand. The wind is the roar of Palla thinking.',
    'An old man takes out his false teeth to show you the danger. Each word she hears stays here, an echo in wax, forever. They’ve run out of places to put them. Your little animal helps clear a path out to the snail of the ear.',
    'The little cottages lose their roofs first, then their windows. Past a cloud of red tile dust the last builder leans on his mattock, watching the wind go through. Finally he takes his hat off and follows.',
    'Read always gains one extra note.','Burn always gains an extra cut.'],
  ['Stags in the marrow',12,10,'33122500','31252324','A leak at the knee',
    'The great animals graze in the sun of the thigh, their backs brushing the long curve of the vault. From a distance they look like branches breaking out of a bank of new snow.',
    'The lead stag bends his head. He is blind. To guide the herd out you must put a twig of the animal’s own horn between his teeth. The twig carries root all the way back to the door.',
    'One after another the great trees come down. A clean red wind from the hills where they used to graze. In the distance, the little grey city of the knee.',
    'Dart also heals 2.','Grow also deals two cuts.'],
  ['Turnpike of blood',16,12,'21034251','34352543','The toll gate',
    'Drovers drive red cattle through a narrow arch. The landlord is a huge white crab. A penny with a hole in it hangs from his claw. At every turn of the road, the same enormous roar ahead.',
    'The crab offers the penny to your animal. “The fare was paid a long time ago. The toll is just to keep people from finding out how big we are on the inside.”',
    'All the little gates go up at once. The red cattle surge into the road and the crab takes a last long ride on the horns of a bull.',
    'Keep one point of armour after every beat.','Matching the sign also deals two cuts.'],
  ['The lake on the eyelid',14,13,'44553210','24263545','The white beach',
    'The water is so clear that you can see your own head enormous in the sky over the little animal. An island the shape of a ring is approaching the shore. The circle in the middle opens. Teeth.',
    'The monster takes a great gulp. It is swallowing salt. “You think it is bad when she cries. You should be here when she holds it in.” The ring dissolves and the water tastes sweet.',
    'The sea goes out through the ring. Across the wet land something like a blind eel starts crawling towards the shelter of her nose. It has a voice like a rusty harp.',
    'Song has two notes in hand at the start.','Open every encounter with three cuts.'],
  ['Sister of the spring',20,18,'05234130','45462654','The glottis',
    'In the tower of Palla’s throat a woman is winding a rope round her arms. She is taking up the slack in it from all over the body. And she looks like Palla, with a band of gold across her forehead. “Don’t let her out. She’s bigger than she knows.”',
    'The rope slackens. “The last time we went out,” she says, “it took a barge to move what was left of the fields. If you can find a body to carry us all, I think we can try.”',
    'She lets herself down the rope till you see a face as big as a house at the bottom of the well. She slips into her own reflection and the cord comes out between your fingers as soft as a spider’s silk.',
    'Carry the city in procession.','Release the waters through the wall.']
]
const count=a=>Object.keys(a.gates).length
const native=(a,i)=>[a.body,a.mind,a.instinct,a.trait].includes(i)
const kin=(a,i)=>a.gates[i]==='kin'
const meat=(a,i)=>a.gates[i]==='meat'
const personal=a=>a.name+' · '+short[a.body]+' of '+signs[a.mind]+(a.taste?' (vice)':' (cordial)')
const race=a=>[0,1,2,3,4,5].filter(i=>native(a,i)).map(i=>signs[i]).join(', ')
function newRun(a,i){
  const max=11+(a.taste?0:3)+(kin(a,0)?2:0)+(a.body===5?2:0)
  const known=i===5?[...new Set(Object.values(a.last||{}))]:[]
  return {i,t:0,hp:max,max,armour:0,cuts:(a.taste?2:0)+(meat(a,4)?3:0),song:kin(a,4)?2:0,
    used:[0,0,0,0,0,0],boost:0,dew:false,known,last:null}
}
const scale=d=>gates[d.i]
// Colony memory, distinct from the animal's own fatigue. A familiar
// movement still heals and protects but cannot win by attrition. Match
// or oppose the posted sign to make them forget all other motions.
function pressure(d,t=d.t){
  const base=Number(scale(d)[4][t])
  if(t!==d.t)return base
  if(d.i===1)return base+(d.known?.length||0)
  if(d.i===2&&d.last===1)return base+3
  return base
}
function law(d){
  if(d.i===1)return 'In wax, every remembered motion adds one hurt.'
  if(d.i===2)return 'The herd charges after Bite. The next blow hits 3 harder.'
  if(d.i===3)return 'The crab pays for defence. Block a whole blow with a fresh motion for 3 notes.'
  if(d.i===4)return 'Every even beat reflects notes into cuts and cuts into notes.'
  if(d.i===5)return 'The sister learned your finishing motions from the other colonies.'
  return 'The teeth learn every move you make.'
}
function act(a,d,i){
  const g=scale(d),mark=Number(g[3][d.t]),bite=pressure(d),own=native(a,i)
  const read=d.known?.includes(i),reset=i===mark||i===next(mark,3)
  let song=i===mark?3:i===next(mark,3)?0:1
  let cuts=i===next(mark,3)?4:i===mark?0:1
  let armour=d.armour,heal=0,skip=1
  switch(i){
    case 0:heal=own?6:4;if(meat(a,2))cuts+=2;break
    case 1:cuts+=(own?5:3)+(meat(a,0)?1:0);break
    case 2:song=song*2+(own?2:0);cuts=cuts*2+(own?2:0)+(meat(a,1)?1:0);break
    case 3:armour+=own?5:3;skip=2;if(kin(a,2))heal+=2;break
    case 4:song+=(own?4:2)+(kin(a,1)?1:0);break
    case 5:armour+=own?9:6;break
  }
  if(meat(a,3)&&mark===i)cuts+=2
  if(d.i===3&&armour>=bite)song+=3
  if(d.i===4&&d.t%2===1)[song,cuts]=[cuts,song]
  if(read){song=0;cuts=0}
  if(d.boost){song+=2;cuts+=2}
  const hurt=Math.max(0,bite-armour)
  const over=d.cuts+cuts>=g[1]||d.song+song>=g[2]
  const hp=Math.min(d.max,d.hp+heal)-(over?0:hurt)
  return {song,cuts,armour:(i===5?Math.max(0,armour-bite):0)+(kin(a,3)?1:0),skip,hp,over,read,reset}
}
const unlocked=(a,i)=>i<3||i<5&&count(a)>=2||i===5&&a.gates[3]&&a.gates[4]
const complete=d=>d.cuts>=scale(d)[1]||d.song>=scale(d)[2]
function report(a,d){
  const g=scale(d)
  return a.name+' in '+g[0]+' · health '+d.hp+'/'+d.max+' · armour '+d.armour+' · cuts '+d.cuts+'/'+g[1]+' to scatter · song '+d.song+'/'+g[2]+' to befriend.'+
    (complete(d)?' Choose how to leave this place.':'\n\nBeat '+(d.t+1)+'/8 · '+Array.from(g[3]).slice(d.t).map((n,i)=>signs[n]+' '+pressure(d,d.t+i)).join(' → ')+'. Match to sing, oppose to cut. Finish first to avoid the blow. Native · '+race(a)+'.'+
      '\n\n'+law(d)+' Remembered motions score nothing. Match or oppose to clear the others. Remembered · '+(d.known?.map(i=>actions[i]).join(', ')||'none')+'.')
}
const arrive=[
  'Palla unlocks a cupboard under the eaves. “This is the last egg. When I was a girl my mother let me sit on one. I was so careful I hardly breathed. Do you remember how long an afternoon took when you were four?”',
  '“The one I sat on grew a golden line across its forehead. We switched places when my mother was asleep. I crawled out of that cupboard and the little girl crawled in. They didn’t notice for a week.”',
  '“They put her back of course. I lived in the garden until it got too cold. There is some reason to think all the folk round here have done the same thing once or twice. No, I’m not asking you to go into the cupboard.”',
  '“Inside me live a people who have been trying for years to get a message through. The small can go where we can’t. If the little one wants to it could slip in and ask them to let me out of the kitchen. I should like to visit my sister once before she dies.”'
]
export function room(c){
  const a=c.f.child
  if(!a.name){
    const pulse=a.pulse||c.done('brew:pulse')
    return 'Egg · '+(a.body===null?'Body needs a pure salt from the still.':short[a.body]+' body.')+
      (a.mind===null?' Mind needs a cordial or vice.':' '+signs[a.mind]+' mind.')+
      (pulse?' A pulse stirs inside.':' Find the pulse at the Pelican. With sun at Root, raise only Flame and Eye, then wind. Or bind opposed salts.')+
      '\n\nBody and mind give native signs for the journey inside Palla. A cordial adds 3 health, a vice 2 starting cuts. '+(a.opened?'':'Ask her about the egg.')
  }
  if(a.delve)return report(a,a.delve)
  return personal(a)+' · native '+race(a)+'. '+(a.end?'The little one can travel with you now.':!a.opened?'Ask Palla about the egg.':a.gates[5]?'The way to the spring is open. Speak with Palla.':
    'Inside Palla · '+count(a)+'/6. Any two outer colonies open the blood and the lake. Reach both to find the sister. Each encounter stands still while you are away.')+(a.trail.length?'\n\nField studies · '+a.trail.join(', ')+'.':'')
}
function enter(c,add,a,d){
  const g=scale(d),group=g[0]
  if(complete(d)){
    for(const [id,n,w,title]of [['kin',d.song,g[2],'Welcome the colony'],['meat',d.cuts,g[1],'Scatter the colony']]){
      const good=id==='kin'
      add(id,title,{group,disabled:n<w?'Fell short this time.':'',hint:'Permanent. '+g[good?9:10]},()=>{
        a.gates[d.i]=id;a.delve=null
        if(d.last!=null){
          a.last??={}
          a.last[d.i]=d.last
        }
        c.log(g[good?7:8]+'\n\n'+g[good?9:10])
        c.xp(good?'heart':'blade',3);c.give(good?'brewOil':'brewStar')
        if(d.i===5)c.mark('vein','Reached the spring in Palla’s throat')
        if(count(a)===6){
          const n=Object.values(a.gates).filter(k=>k==='kin').length
          if(n===6)c.mark('kin','Six colonies sang together')
          else if(!n)c.mark('hunter','Raised the hunter of six houses')
          else c.mark('change','Made a new country under Palla’s skin')
          c.give('brewSeed')
          c.log('All six in turn send out a little drop of gold. You touch them with the point of a knife and they run together into the seed of the next house. Plant it on the Green or in Stillwater.')
          if(new Set(Object.values(a.last||{})).size===6){
            c.mark('language','Taught the animal its own language')
            c.give('brewVoice')
            c.log('A very long silence. Then from your sleeve you hear your own name. “'+c.name+'.” Every syllable is a motion in the dark. The little animal had a different one to finish each visit. It puts them all together now. “I’d like to be called something else.” Ask in the nursery.')
          }
        }
      })
    }
  }else{
    for(const [i,title]of actions.entries()){
      const r=act(a,d,i), blocked=d.used[i]>d.t
      add('will'+i,title+' · '+signs[i]+(native(a,i)?' ★':''),{group,hours:0,
        disabled:blocked?'Recovers on beat '+(d.used[i]+1)+'.':'',
        hint:(r.read?'Remembered. ':'')+(r.reset?'Clears others. ':'')+'+'+r.song+' notes, +'+r.cuts+' cuts. '+(r.over?'Finishes before the blow.':r.hp<=0?'Return to nursery.':d.t+r.skip>=8?'Out of beats.':'Health → '+r.hp+', armour → '+r.armour+'.')
      },()=>{
        d.last=i
        d.known=r.reset?[i]:[...new Set([...(d.known||[]),i])]
        d.t+=r.skip;d.hp=r.hp;d.armour=r.armour;d.cuts+=r.cuts;d.song+=r.song;d.boost=0
        if(!native(a,i))d.used[i]=d.t+1
        c.log(a.name+' '+[
          'roots deep into the floor. A new layer goes on over the damage.',
          'shows the white of its teeth. The sound gets through to the kitchen.',
          'goes up in a sheet of light. By the time you can see again there is a black outline on the floor.',
          'passes very close under the stroke, vanishing for a moment and coming back on the other side.',
          'looks the nearest creature in the eye and tells it a story about where it comes from.',
          'shuts tight. The outside rings like a bell.'
        ][i]+' '+(r.read?'They have seen it before. ':'')+'+'+r.song+' notes, +'+r.cuts+' cuts.')
        if(!r.over&&(d.t>=8||d.hp<=0)){
          c.log((d.hp<=0?'You pull the cord at the first sign of real pain.':'The last sand runs out.')+' The little animal tumbles out into the open air. Palla knits the wounds together with her thumbnail. This colony will be waiting for you.')
          a.delve=null
        }
      })
    }
    if(!d.breathe&&d.known?.length&&d.t<7){
      const safe=c.job==='clock'||c.job==='bear'||c.job==='hand'
      add('pause','Still the breathing',{group:'Lifeline',hours:0,hint:'Make them forget everything. '+(safe?'Your trade saves the beat.':'Spend one beat and take 2 hurt.')+' Once per dive.',disabled:!safe&&d.hp<=2?'Too weak to hold still.':''},()=>{
        d.breathe=true;d.known=[];d.last=null
        if(!safe){d.t++;d.hp-=2}
        c.log(safe?'You let a long blank space into the rhythm. The little faces turn away. In the silence each is thinking about something quite different.':'You pinch the thread between two nails. In the dark, very still, an animal is trusting that you will let go.')
      })
    }
    if(!d.call)add('call','Call '+a.name+' by name',{group:'Lifeline',hours:0,disabled:tact(c)<3?'Need Heart + Speech 3.':'',hint:'Recover tired signs and block '+tact(c)+' hurt on this beat. Once per dive.'},()=>{
      d.call=true;d.armour+=tact(c);d.used.fill(0)
      c.log('You put your mouth to the thread and whisper. The animal’s ears go flat. At the other end of the world somebody knows it is there.')
    })
    if(!d.dew)add('dew','Anoint with lynx oil',{cost:{brewOil:1},hours:0,hint:'Restore health. +2 notes and +2 cuts on next move. Once per dive.',group:'Lifeline'},()=>{
      d.dew=true;d.boost=1;d.hp=d.max;c.log('One shining drop runs down the cord and lights up the walls on both sides of the road.')
    })
    add('law','Study the six motions',{group:'Lifeline',hours:0},()=>{
      c.log('Meeting the sign gives 3 notes, opposing it gives 4 cuts. Anything else gives 1 of each. Apply the motion below. The colony remembers it until you meet or oppose with another motion or still the breathing. Remembered motions still heal and defend but give no notes or cuts of their own. Native motions can repeat, others must rest through your next move.\n\n'+effects.map((t,i)=>actions[i]+' · '+t).join('\n')+'\n\nThe little animal keeps its last motion in each colony as a word. Six different words would be a language.')
    })
  }
  add('leave','Pull the cord',{group:'Lifeline',hours:0,hint:'Forget just this encounter. Start over at full health.'},()=>{
    a.delve=null;c.log('Palla winds the cord round a long wooden spool. At the end of it, '+a.name+' blinks at the kitchen light.')
  })
}
function begin(c,add,a){
  const f=c.f,group='The egg'
  if(a.body===null)for(const [i,n]of short.entries())add('body'+i,'Shape a '+n,{group:'Body',cost:{[saltId(i)]:1},hint:signs[i]+' · '+effects[i]+(i===5?' Two extra health.':'')},()=>{
    a.body=i;c.log('You feel the little '+n.toLowerCase()+' arranging itself round your hand inside the cloudy membrane.')
  })
  if(a.mind===null)for(const [s,row]of powers.entries())for(const [i,d]of row.entries())if(c.has(d.id))add('mind'+s+i,'Imprint '+d.name,{group:s?'Vice · two cuts':'Cordial · three health',cost:{[d.id]:1},hint:signs[i]+' · '+effects[i]},()=>{
    a.mind=i;a.taste=s;c.log('You rub a dose into the shell. Something inside begins to move in time with your breathing.')
  })
  if(!a.pulse&&!c.done('brew:pulse'))for(let i=0;i<3;i++)if(c.has(saltId(i))||c.has(saltId(i+3)))add('heart'+i,'Bind '+signs[i]+' to '+signs[i+3],{group:'Pulse',cost:{[saltId(i)]:1,[saltId(i+3)]:1},hint:'Alternate to a heartbeat at the Pelican.'},()=>{
    a.pulse=true;c.log('The two coloured halves meet, tighten and slacken. You hold your finger against the shell for a long while.')
  })
  if(a.body!==null&&a.mind!==null&&(a.pulse||c.done('brew:pulse')))for(const [i,[name,title,line]]of naming.entries())add('hatch'+i,title+' · '+name,{group,hint:'Hatch the animal. Body and mind become permanent.'},()=>{
    a.name=name;f.started=true;c.mark('born','Gave life to '+name);c.xp('heart',3)
    c.log('The first crack looks like a hair on the shell. Then the whole thing comes away in two clean pieces. '+animals[a.body]+' '+minds[a.mind]+'\n\n'+line)
  })
  if(a.body!==null||a.mind!==null||a.pulse)add('wash','Return the egg to water',{group,hours:0,hint:'Recover body salt and dose. Pulse stays. Change the shape before hatching.'},()=>{
    if(a.body!==null)c.give(saltId(a.body))
    if(a.mind!==null)c.give(powers[a.taste][a.mind].id)
    a.body=a.mind=null
    c.log('The material comes off in your hands. If the egg has a heartbeat it holds on to it.')
  })
}
const endings=[
  ['free','Walk Palla out in her own body','A body for one. Palla goes to Stillwater. The kitchens belong to Senn.',
    'The front door catches on her skirt. For one awful moment you think it has all been for nothing. Then she picks up the hem and steps over the sill.\n\nIn the long slow hours since her last journey her feet have grown to the size and shape of the kitchen floor. She walks on the water all the way to Stillwater.'],
  ['town','Carry the little country out together','Keep the living country. Its people lend a hand in the kitchen.',
    'For an hour a procession descends from the corner of Palla’s eye. Fifes and drums, a bier with a red cloth over it, a man who has never been outdoors and is trying to take in the whole sun at once. Your little animal carries the tail of the train.\n\nAt the door Palla turns round to the people and makes them a deep bow. “Do you mind if I come too?”'],
  ['flood','Take the roof off the kiln','Let the spring rise. The catch yields salt of absence and oil of lynx.',
    'Senn climbs up with a hammer and breaks the first tile. A blue column of water rises into the air, carrying tiles, mortar and a hawthorn bush so high that the leaves freeze. Out of it steps a young woman in a dress of gold foam.\n\nPalla’s last body lies in the hearth like a fallen tree. You find the spring coming up where her head was. Senn fetches a pair of buckets.']
]
export function nursery(c,add){
  const f=c.f,a=f.child
  if(a.delve)return enter(c,add,a,a.delve)
  if(!a.opened)add('talk','Ask Palla about the egg',{hours:0},()=>{
    f.started=true;a.opened=true;c.log(arrive.join('\n\n'))
  })
  if(!a.name)return begin(c,add,a)
  if(c.done('brew:language')&&!a.named)add('chooseName','Hear a name',{input:{label:'What will you call one another?',limit:32,initial:'Ours'},hours:0,hint:'Give the speaking animal a new name. A creature can only ask once.'},value=>{
    const old=a.name
    a.name=value||'Ours';a.named=true
    c.log('“'+a.name+'.” You each say it once. You knew it as '+old+' in a cupboard in a bottle house under a woman’s heart. Now it wants to know what is on the other side of your own. It spends a long time listening. “It’s all right,” it says at last. “There’s room.”')
  })
  if(f.bird.mother==='pupil'&&a.instinct===null)for(let i=0;i<6;i++)if(!native(a,i))add('teach'+i,'Teach '+actions[i],{group:'Ermine’s lesson',hint:'Permanently add a native sign. '+effects[i]},()=>{
    a.instinct=i;c.log('Ermine balances a spoon on the tip of her beak. With great dignity, '+a.name+' makes the same motion. They repeat the lesson until nobody has any doubt it will take.')
  })
  if(c.has('brewMap')&&a.trait===undefined)for(let i=0;i<6;i++)if(!native(a,i))add('trait'+i,'Learn wild '+signs[i],{group:'Seventh sign',hint:'Add one native motion. '+effects[i]},()=>{a.trait=i;c.log('You show the little one the drawing. With slow, precise gestures it repeats the lesson for you.')})
  if(!a.opened)return
  for(const [i,g]of gates.entries())if(!a.gates[i]&&unlocked(a,i))add('dive'+i,g[5],{group:'Inside Palla',hint:g[0]+' · '+g[2]+' notes or '+g[1]+' cuts. Safe to retry.'},()=>{
    a.delve=newRun(a,i)
    c.log('The little animal touches the gold stripe on Palla’s forehead and shrinks to the size of a pinhead. A thread runs between you.\n\n'+g[6])
  })
  if(count(a))add('roster','Recall the colonies',{hours:0},()=>{
    c.log(Object.keys(a.gates).map(i=>gates[i][0]+(kin(a,i)?' · kin. '+gates[i][9]:' · scattered. '+gates[i][10])+(a.last?.[i]!=null?' Last word · '+actions[a.last[i]]+'.':'')).join('\n'))
  })
  if(a.gates[5]&&!a.end)for(const [id,title,hint,line]of endings)if(id==='free'||(id==='town'?kin(a,5):meat(a,5)))add('end'+id,title,{group:'Leave the kitchen',hint:hint+' Permanent. You can finish other dives.'},()=>{
    a.end=id;c.mark(id,'Palla left the kitchen · '+(id==='town'?'procession':id==='free'?'alone':'spring'));c.xp('heart',2)
    c.log(line+'\n\nPalla leaves a drop of her blood in a saucer for your little one to visit the colonies. Take '+a.name+' on the road and find Palla and her sister at Stillwater.')
  })
  if(a.end&&!a.road)add('walk','Take '+a.name+' into the world',{hours:0,hint:'Find habitats at the old landmarks. Palla waits in Stillwater.'},()=>{
    a.road=true;c.log(a.name+' climbs on your shoulder, tests the purchase of its feet, and promptly falls asleep.')
  })
}

// :sister reunites the two Asters. :greenhouse or :farhouse selects the
// permanent home of the new lineage. :species is the complete field journal.
const trails=[
  ['woods','Bell oak','Put a cutting in the animal’s mouth','It bites down hard enough to bring the sap running out of its eyes. Under the bark of the branch is the little white outline of an animal in exactly the same pose. A bud that would have been a head.','wood'],
  ['coast','Dog whelks','Watch a communal hunt','It is the longest hunt you have ever seen. When you come back from a walk the hunters have just reached the bottom of a limpet. Your little one comes home with a new understanding of patience.','fish'],
  ['mine','Furnace door','Open the red door a fraction','In the light beyond the door a little figure in a coat of sparks waves at you with the end of a burning stick. The animal waves back. A tiny black handprint on the inside of the iron door.','ore'],
  ['pass','Wool road','Let it smell the other side','All the smells of the other side of the high road have travelled folded very small inside the wool. The little animal attacks a tuft caught on the fence and tears out a whole valley.','cloth'],
  ['ruin','Saint’s helmet','Look down the visor together','At the bottom of the helmet are the remains of a bird’s nest. The animal climbs down among the eggshells. From the top it looks exactly like a saint in a little round boat.','ink'],
  ['quay','Hull barnacles','Let it hold on to the chain','When the chain comes up it is coated with tiny houses, each with a red bolt on the door. As the shadow of the ferry moves over them, one of the doors opens. Then all the others.','rope']
]
export function outside(c,add){
  const a=c.f.child
  if(!a.end)return
  if(c.at==='brewHouse'&&a.stock!==c.day){
    const out={free:['coin',7,'Senn has been doing very well out of visitors to the kitchen. A little pot of money sits under the old pan.'],town:['brewMoth',2,'At the foot of the stairs a company of archers are bringing in an enormous moth. You offer to help with the other one.'],flood:['brewStar',1,'Senn has rigged an oil trap above a tray of dry salt. When you look down into the hot spring you see your own bottomless eye.']}[a.end]
    add('stock','Collect the kitchen share',{hint:'Daily · '+out[1]+' '+c.item(out[0]).name+(a.end==='flood'?' and oil of lynx.':'.')},()=>{
      c.give(out[0],out[1]);if(a.end==='flood')c.give('brewOil')
      a.stock=c.day;c.log(out[2])
    })
  }
  if(a.road){
    for(const [i,[place,topic,label,line,id]] of trails.entries())if(c.at===place&&!a.studies[place])add('trail'+i,label,{group:a.name+' · '+topic,hint:'Learn '+signs[i]+' in the wild. Recover one pure salt.'},()=>{
      a.studies[place]=true;a.trail.push(topic)
      c.give(saltId(i));c.give(id,native(a,i)?3:1);c.xp('wild',2)
      c.log(line+' '+a.name+' has found '+c.item(saltId(i)).name+' and '+(native(a,i)?3:1)+' '+c.item(id).name+'.')
      if(a.trail.length===6){
        c.mark('species','Found six wild relations of a made animal')
        c.give('brewMap');c.log('Your field book is full of cousins. Every one of the six signs has a creature waiting to come out of it. The little animal looks over your shoulder and makes the mark of a seventh sign on the paper. Take the book to the nursery to learn one more native motion.')
      }
    })
    if(c.at==='still'&&!a.sister)add('sister','Call on the two Asters',{hint:'Take '+a.name+' to Palla and her sister.'},()=>{
      a.sister=true;c.mark('sister','Had tea with the two Asters')
      c.give('brewOil',2);c.give('brewStar',2);c.xp('heart',2)
      c.log('The old woman on the couch has a seam of gold under each eye. They are just alike. She puts her hand flat on the seat and your animal goes to sit on it.\n\n“Which one was it, then?” says Palla. “Which one had to sit in the cupboard?”\n\nHer sister thinks for a long while. “I don’t suppose she got round to writing that down. Here. I have her ring.” She puts it on Palla’s finger and turns it slowly round. The inside is engraved with dozens of little names.\n\n“Do you remember any of the others?” Palla asks.\n\nThey stay on the couch till morning, trying out the names. The little animal looks up at every one.')
    })
  }
  if(c.has('brewSeed')&&['green','still'].includes(c.at)){
    const local=c.at==='green'
    add('plant','Plant the seed of the next house',{cost:{brewSeed:1},hint:local?'Permanent nursery here. Gather garden reagents daily instead of rare salts at Stillwater.':'Permanent nursery here. Gather rare reagents daily instead of garden supplies on the Green.'},()=>{
      a.house=c.at;c.mark(local?'greenhouse':'farhouse','Planted a lineage in '+c.place(c.at).name)
      c.log(local?'Before the children have finished drawing a line round the ground, the first little noses push up through the turf. Kit is down on her knees helping them out with a teaspoon.':'The first egg opens as the boat comes to take a passenger across. The passenger has just time to put out his hand. You see a streak of gold run up his sleeve and shelter in the hollow of his throat.')
    })
  }
  if(a.house===c.at&&a.day!==c.day)add('litter','Visit the young animals',{hint:'Daily · '+(c.at==='green'?'One of each kitchen reagent.':'One lynx oil, muslin moth and salt of absence.')},()=>{
    a.day=c.day
    for(const id of c.at==='green'?['brewKnot','brewMolar','brewFly','brewDown','brewLens','brewShuck']:['brewOil','brewMoth','brewStar'])c.give(id)
    c.log('Someone has been giving them presents. They have formed an opinion of what presents are, and solemnly give you a handful of the things they love the most.')
  })
}
