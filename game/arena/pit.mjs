// The Pit. Public promises are voluntary, made before the first play.
// Crowd pressure is an ordinary match modifier, updated after each play.
// Simulated fixtures between other clubs never use it.
import {clubs,full,nick} from './people.mjs'
import {stars,worth,clamp,carrier,runners,total,boost} from './field.mjs'
import {back} from './club.mjs'
function wonByUs(g){
  if(g.pens?.fair!=null)return g.pens.fair===0
  const [a,b]=g.pens?.score||g.score
  return a>b
}

export const pit=()=>({
  thunder:0,shutouts:0,claims:0,kept:0,banner:'',headlineName:'',burns:{},slights:{},cuttings:[],
  whistleFound:false,bandDue:false,visitor:false,homecoming:'',mood:'',clubDebut:''
})
const terraces={
  siege:['Garrison','The first whistle has you looking for an exit under the stand. Two old soldiers notice. One makes room for you. The other comes to check which colour you wore.',
    'The old company drums you out. When you stop they stop. That is a lot more frightening.'],
  chart:['Compass','There’s a plan of the field on your contract. The rail has drifted three feet north of it. Maud takes one look at the pencil marks you’ve made and calls for the surveyor.',
    'Four voices split off from the roar to call the points of the compass. They’ll let you know exactly how far from home you are.'],
  mill:['Flywheel','The whole rail shudders when the chimney comes past. They’ve hammered the join shut on a pin too short to hold it. The groundsman sees your face. “You can fix it or you can run faster.”',
    'The mill hands rattle the bolt tins. This is what the inside of the wheel must sound like.'],
  cell:['Inmate','The gate man stops counting money. He pushes the box out of reach. “Thought I recognised the hands.” He won’t let you near the turnstile until Maud makes him.',
    'The visiting end have found a copy of the old charge. One line each. They have been practising.'],
  field:['Stubble','You run the turf through your fingers. Good topsoil. An acre of it here under the boots of people who could have bought your whole harvest for the price of their tickets.',
    'Down where the cheap seats touch the grass, they hold up one raw fist each.'],
  court:['Songbird','Fourteen thousand voices out by half a note. At a wedding you’d have brought the bride in on the next bar. Maud watches you do it with a whole stand instead.',
    'They sing the march from the wedding straight back at you at twice the speed. The visiting drummer breaks a stick trying to keep up.']
}
const calling={
  ward:['Shield line', 'Halve pressure from a hostile end.', 'You lock wrists at shoulder height. The noise breaks behind you.'],
  wolf:['Raid', 'After a steal, gain an extra notch of noise.', 'You whistle through your teeth. The outriders turn their horses at the back rail.'],
  edge:['Duel', 'Win a personal duel by tying the rival’s rating.', 'You scrape a line on the turf. One of theirs walks over and spits right on it.'],
  folio:['Copy', 'Gain one read by copying the order sheet.', 'You read the impression left by yesterday’s set plays in the soft page underneath.'],
  oracle:['Bones', 'A miss by either side reverses the mood once.', 'The ankle bones come up hollow side down. You won’t have to wait long.'],
  glass:['Sight', 'Read every call while the end is roaring for you.', 'Through your lens you can see the reflection of a hand signal in the captain’s eye.'],
  waste:['Sweep', 'A miss by either side gives your rebounder two breath.', 'You point out where every scrap of litter has ended up. That’s the way the ball will kick too.'],
  join:['Brace', 'Repairs give you a chant and a safer upper stand.', 'A peg through the split plank. You can let another two hundred in now.'],
  clock:['Split second', 'First score in each half moves the crowd an extra notch your way.', 'There’s a fraction of a breath when the rail runs dead. You call the count into the gap.'],
  palm:['Light fingers', 'After your first steal, earn an extra chant.', 'You pick a whistle out of the marshal’s top pocket and drop it to a boy in the end.'],
  barter:['A bigger gate', 'Collect double the prize for keeping a promise.', 'The concession men put your name on the barrels. If this comes off you get the empties too.'],
  salt:['Side entrance', 'A bad reputation never reduces the starting mood.', 'A little gate under the scales opens for just a moment. Half the pit come through it.'],
  field:['Ground eye', 'A completed run adds one notch even without scoring.', 'You take the outside line where the grass has been left a thumb longer.'],
  bear:['Pace', 'Everyone starts the second half with full breath.', 'You make the runners lie flat with their coats over their faces during the break.'],
  ford:['Give and go', 'First pass of a possession gains one extra notch.', 'The shape of a ford. You can see a way over if they’ll only pass it now.'],
  hand:['Touchline care', 'A foul against you restores three breath to your carrier.', 'Two fingers under the chin. “Keep listening to me. What did they call?”'],
  house:['Open doors', 'Start one notch up on the rail.', 'Two whole rows of people have slept under your roof. They turn their coats to your colours.'],
  oath:['Public word', 'A clean win earns double standing.', 'You say it twice. Someone at the back repeats it word for word. There’s no walking this back.']
}
const heckle={
  law:'“DON’T BOTHER WITH THE APPEAL. WE’VE SEEN YOUR HANDWRITING.”',
  salt:'“Get off the pitch. I could catch a better four with a bent pin.”',
  ice:'“Shivering already? Wait till you’re walking home.”',
  post:'“One stamp on the forehead and we can send you back in pieces.”',
  bones:'“We’ll leave a little chalk round you so the cleaners know where to start.”',
  glass:'“Your reflection’s asked for a transfer!”',
  tea:'“You came all this way to get done by the fucking Teapot.”',
  brass:'“For the love of God, somebody clock this lot out.”',
  night:'“I was here tomorrow. You were shit then too.”',
  crown:'“Take this off the menu. It’s gone off.”',
  eels:'“Lights out! Give the bastards a chance!”'
}
const hardNames=['Liar','Fraud','Bottle job','Big Mouth','Poor Bastard']
export const speaker=c=>c.f.headlineName||c.name
export function walkIn(c){
  const f=c.f
  if(!f.joined){
    const story=terraces[c.past]?.[1]||'The gate boy wants to know your name. He needs to be able to spell it in case the other end start asking who to blame.'
    return (c.done('lists:champion')?'Someone sticks out an arm with the three knots on it. “Clear the passage. Six Boards champion coming through.” ':c.fame>=15?'They know '+c.name+' at the turnstile. Your price is already up on the slate. ':'')+story
  }
  if(f.mood)return f.mood
  return ''
}
export function sign(c){
  const f=c.f
  f.clubDebut=c.past
  if(c.past==='siege'){f.drills+=2;return 'The old soldiers run you through their warm-up. Two drills.'}
  if(c.past==='field'){c.give('bread',2);return 'The ground crew have kept your share of the gate lunch. Two loaves.'}
  if(c.past==='chart'){f.board=true;return 'The surveyor leaves you his slate for the touchline.'}
  if(c.past==='mill'){f.marks+=2;return 'The groundsman pays two marks to take your name off the complaint.'}
  if(c.past==='cell'){f.stamp=true;return 'The gate man was on remand with you. The payroll he slips into your hand has Maud’s father’s name on it, twice.'}
  if(c.past==='court'){f.band=true;return 'The band have brought their own drum. You know them from the wedding round.'}
  return ''
}
function totalFouls(g){return g.teams[0].reduce((s,x)=>s+x.box.fouls,0)}
function records(g,id,side){return g.teams[side].find(x=>x.id===id)}
function line(g){
  const p=g.pit
  if(!p)return ''
  if(p.kind==='rival')return full(p.ours)+' '+worth(records(g,p.ours,0).box)+' v '+full(p.rival)+' '+worth(records(g,p.rival,1).box)+
    (p.ribbons?' · Ribbon stops '+p.ribbons.join('–'):'')
  if(p.kind==='margin')return 'Win by 4 · margin '+(g.score[0]-g.score[1])
  if(p.kind==='long')return 'Win with 2 long goals · '+g.teams[0].reduce((s,x)=>s+x.box.long,0)
  return 'Win clean · '+totalFouls(g)+' fouls'
}
export function verdict(g){
  return g.pit?line(g)+' · '+(keep(g)?'kept':g.pit.broken?'withdrawn':'broken'):''
}
export function pressure(g){
  const p=g.pit
  if(!p)return ''
  return '\nPit '+(p.noise>0?'+':'')+p.noise+' · '+line(g)+(p.broken?' · withdrawn':'')
}
function keep(g){
  const p=g.pit
  if(!p||p.broken||g.forfeit||!wonByUs(g))return false
  switch(p.kind){
    case 'rival':return worth(records(g,p.ours,0).box)+Number(p.job==='edge')>worth(records(g,p.rival,1).box)
    case 'margin':return g.score[0]>=g.score[1]+4
    case 'long':return g.teams[0].reduce((s,x)=>s+x.box.long,0)>=2
    case 'clean':return totalFouls(g)===0
  }
}
function shift(g,n){
  const p=g.pit
  p.noise=clamp(p.noise+n,-4,4)
  g.crowd[0]=p.start[0]+Math.max(0,p.noise)*3
  g.crowd[1]=p.start[1]-Math.min(0,p.noise)*(p.job==='ward'?2:4)
}
const nominee=g=>g.captain?'me':runners(g.teams[0]).find(x=>x.id===g.nominee)?.id||g.teams[0][0].id
function answer(h,p){
  if(!h)return '“Do me a favour. Put your mother on instead. At least she knows how to hold a baby.”'
  if(p.ribbons)return '“Left wrist. Keeps the throwing hand free.” Two old women in the front row have brought their sewing. They cut a strip in half and tie the ends round the two left wrists.'
  if(h.last==='kept')return '“I had to take the long road home last time. My mother lives on the short one.”'
  if(h.last==='withdrawn')return '“All the way to the end this time? Swear it.”'
  return '“I was hoping you’d ask. I still have a little space on the other boot.”'
}
function offer(c,kind,x,bound=false){
  const f=c.f,g=f.match
  const job=calling[c.job]?c.job:''
  const hero=nominee(g)
  const p=g.pit={kind,job,noise:0,broken:false,ours:hero,rival:x?.id||'',start:g.crowd.slice(),turn:false,
    loud:c.fame>=12||!!f.titles,anthem:f.banner||f.title,voice:speaker(c),half:false}
  if(bound)p.ribbons=[0,0]
  let n=Math.sign(f.thunder)+Number(job==='house')+Number(f.cups.past>0)
  if(f.burns[g.ids[1]])n--
  if(job==='salt')n=Math.max(0,n)
  shift(g,n)
  if(job==='folio')g.read++
  if(job==='join')g.surge[0]++
  f.claims++;g.menu=''
  const rival=clubs[g.ids[1]]
  c.log(p.voice+' takes the horn. '+line(g)+'.\n\n'+(p.rival?
    full(p.rival)+' snatches it back. '+answer(f.slights[p.rival],p):
    heckle[rival.id])+' '+(calling[job]?.[2]||'Every ticket stub in the pit goes up. You said it. They heard it.'))
}
export function prelude(c,g){
  const f=c.f,k=g.ids[1]
  if(f.burns[k])return 'Their captain has written '+f.burns[k].score+' on the backs of both hands. “Read it, '+speaker(c)+'. Out loud.”'
  if(f.transfers[k]&&g.teams[0].some(x=>x.id===f.transfers[k]))return 'They’ve hung '+full(f.transfers[k])+'’s old shirt upside down off the rail. Every touch is going to get it.'
  if(f.thunder<=-3)return 'The gate man calls you '+hardNames[Math.min(hardNames.length-1,-f.thunder-3)]+'. No one corrects him.'
  if(f.thunder>=4||f.streak>=4)return 'The first surge takes the iron gate clean off its pins. “'+speaker(c).toUpperCase()+'! '+speaker(c).toUpperCase()+'!”'
  if(f.games&&f.games%3===1)return heckle[k]
  return ''
}
export function startNoise(c,g){
  const f=c.f
  if(!g.n&&!g.pit)return 'Call your shot before the first play. A win and the promised feat pay 3 coin and 2 drills. Fail and the stand remembers. Each positive notch cuts rival odds by 3, each negative notch cuts yours by 4.\n\n'+
    'Standing '+f.thunder+' · '+(calling[c.job]?.slice(0,2).join(' · ')||'No special touchline advantage.')+'\n\n'+
    'Duel for '+full(nominee(g))+'. Points, runs, passes and rebounds count once, stops and assists twice. Subtract fouls and lost balls. '+(c.job==='edge'?'A tie is enough.':'Beat their rating.')+
    (runners(g.teams[1]).some(x=>f.slights[x.id])?'\n\nRibbons bind two old rivals. Whenever either carries the ball the other must defend, as long as both are on the field. Win the duel with a stop on your rival to take their ribbon.':'')
  return ''
}
export function pitActions(c,add){
  const f=c.f,g=f.match
  const give=(id,label,fn,hint='')=>add(id,label,{hours:0,hint,group:'The Pit'},fn)
  if(g.menu==='pit'){
    give('promiseClean','Promise a clean win',()=>offer(c,'clean'),'No fouls.')
    give('promiseFour','Promise to bury them',()=>offer(c,'margin'),'Win by at least four points.')
    give('promiseLong','Promise two long goals',()=>offer(c,'long'),'Win and score twice from range 3 or 4.')
    if(!g.captain)runners(g.teams[0]).forEach((x,i)=>{
      if(x.id!==nominee(g))give('nominate'+i,'Give '+full(x.id)+' the horn',()=>{
        g.nominee=x.id;c.log(full(x.id)+' climbs onto a beer crate. “Which one?”')
      },'Choose your duellist before calling anyone out.')
    })
    runners(g.teams[1]).forEach((x,i)=>{
      const h=f.slights[x.id],name=full(x.id),past=h?' · '+h.wins+'–'+h.loss:''
      give('duel'+i,'Call out '+name+past,()=>offer(c,'rival',x),'Win the game. '+full(nominee(g))+' must '+(c.job==='edge'?'match or beat':'beat')+' '+name+'’s rating.')
      if(h)give('ribbon'+i,'Tie ribbons with '+name,()=>offer(c,'rival',x,true),
        full(nominee(g))+' and '+name+' must guard one another. Same duel stakes.'+(h.ribbon?' Ribbon won.':' First ribbon earns two more drills.'))
    })
    give('quiet','Keep quiet',()=>{g.menu='';c.log('You put the horn down.')})
    return true
  }
  if(g.menu||g.pens)return false
  if(!g.n&&!g.pit)give('pit','Take the horn',()=>{g.menu='pit';c.log('The end hushes. Someone in the back is still whistling through a broken tooth.')},'Optional public promise. Risk a hostile crowd for money, drills and standing.')
  if(g.pit&&!g.pit.broken&&g.n>=g.half&&g.pit.noise<0){
    give('beg','Swallow your words',()=>{
      g.pit.broken=true;shift(g,-g.pit.noise)
      c.log('“I was talking shit.” You hear it come back in your own voice from the echo wall. The drumming stops. So does the pressure.')
    },'Lose one standing and the prize. End crowd swings.')
  }
  return false
}
export function chant(c,g){
  const f=c.f
  if(g.pit&&!g.pit.broken)shift(g,1)
  const caption=f.banner||f.title
  return '“'+caption.toUpperCase()+'!” '+(terraces[c.past]?.[2]||'The hoardings buckle. Copper and fists and feet. Nobody can hear the visitors’ calls.')
}
export function turnNoise(g){
  const p=g.pit,m=g.chart.at(-1)
  if(!p||p.broken||!m)return ''
  const ours=!m.s,was=p.noise
  let n=m.r==='goal'?(ours?2:-2):m.r==='foul'?(ours?1:-2):m.r==='steal'?(ours?-1:1):m.r==='miss'?(ours?-1:1):0
  if(p.rival&&m.id===p.rival)n+=m.r==='goal'?-1:m.r==='miss'?1:0
  if(p.job==='wolf'&&!ours&&m.r==='steal')n++
  if(p.job==='field'&&ours&&m.r==='run')n++
  if(p.job==='ford'&&ours&&m.r==='pass'&&g.age===1)n++
  if(p.job==='clock'&&!p.half&&m.r==='goal'){n++;p.half=true}
  if(p.job==='oracle'&&m.r==='miss'&&!p.turn){p.turn=true;n=-2*was}
  if(p.job==='palm'&&!ours&&m.r==='steal'&&!p.turn){p.turn=true;g.surge[0]++}
  if(p.job==='waste'&&!ours&&m.r==='miss')boost(carrier(g),2)
  if(p.job==='hand'&&ours&&m.r==='foul')boost(records(g,m.id,0),3)
  if(g.n===g.half){
    p.half=false
    if(p.job==='bear')g.teams[0].forEach(x=>boost(x,12))
  }
  shift(g,n)
  if(was<4&&p.noise===4)return 'The whole bank jumps. For a second there isn’t a foot on the ground.'
  if(was>-4&&p.noise===-4)return '“'+p.voice.toUpperCase()+' OUT!” They’ve got your own end doing it.'
  if(m.r==='goal'&&g.score[0]===g.score[1])return 'Level. You can hear the nails coming out of the boards.'
  return ''
}
function remember(f,t){
  f.cuttings.unshift(t);f.cuttings=f.cuttings.slice(0,8)
}
export function noiseResult(c,g){
  const f=c.f,k=g.ids[1],won=wonByUs(g),p=g.pit
  const diff=g.score[0]-g.score[1],mvp=stars(g.teams[0])[0],margin=g.score.join('–')
  const tag=speaker(c),against=clubs[k].name
  const broken=p&&!keep(g)&&!p.broken
  f.mood=''
  if(p){
    if(p.rival){
      const h=f.slights[p.rival]??={wins:0,loss:0}
      h[keep(g)?'wins':'loss']++
      h.last=keep(g)?'kept':p.broken?'withdrawn':'broken'
      if(keep(g)&&p.ribbons?.[0]&&!h.ribbon){
        h.ribbon=true;f.drills+=2
        c.log(full(p.rival)+' offers a wrist. “You’ll have to cut it. They pulled the knot tight with their teeth.” Two extra drills.')
      }
    }
    if(keep(g)){
      const n=p.job==='barter'?6:3
      f.kept++;f.drills+=2;c.give('coin',n)
      f.thunder=clamp(f.thunder+(p.job==='oath'&&!totalFouls(g)?4:2),-9,9)
      c.log('You take the horn again. You don’t have to say a word. “TOLD YOU SO! TOLD YOU SO!” '+n+' coin and two drills.')
      if(f.kept===3){c.mark('word','Kept three public boasts');c.give('arenaHorn')}
      if(p.rival&&f.slights[p.rival].wins===2)c.mark('feud','Outplayed an enemy twice in public')
    }else{
      f.thunder=clamp(f.thunder-(p.broken?1:p.loud?3:2),-9,9)
      c.log(p.broken?'They let you go with one point off your standing.':'“'+tag+' promised us '+(p.rival?'a man beaten':p.kind==='long'?'two from deep':p.kind==='clean'?'a clean win':'a slaughter')+'. Anyone seen it? Check under the benches!”')
    }
    remember(f,margin+' '+against+' · '+verdict(g))
  }
  if(!g.forfeit&&won&&f.burns[k]&&!broken){
    const old=f.burns[k]
    delete f.burns[k];f.marks+=2
    c.log('A strip of canvas comes loose and floats down over your head. The one that said '+old.score+'. They’ve cut your name out of it. Two marks from the travelling end.')
    c.mark('reckoning','Made a rival take down the score')
  }
  if(g.forfeit||broken||diff<=-6){
    f.burns[k]={score:margin}
    f.mood=against+' have hung the score outside their ground. '+margin+'. They’ve left room underneath for the next one.'
    if(diff<=-6&&!g.forfeit)c.log('You can see a boy taking his shirt off. No crying. He folds it once, twice, looks around for somewhere to put it and shoves it into the bin. Nobody sings on the way home.')
    if(p||diff<=-6)c.mark('disgrace','Saw your score hanging over the gate')
  }else if(!g.forfeit&&won){
    const comeback=g.chart.reduce(([us,them,low],m)=>{
      us+=m.s?0:m.pts;them+=m.s?m.pts:0;return [us,them,Math.min(low,us-them)]
    },[0,0,0])[2]
    if(!g.score[1])f.shutouts++
    if(g.pens||comeback<=-4||diff>=6||mvp.box.goals>=3){
      const noise=g.pens?'It goes in. Or it doesn’t. Either way you’re running before you can see the ball.':
        comeback<=-4?'Somebody screams the old deficit in your face. “'+(-comeback)+' DOWN. WE WERE '+(-comeback)+' FUCKING DOWN.”':
        mvp.box.goals>=3?full(mvp.id)+' disappears under three layers of screaming bodies. A boot comes sailing out.':
        'The away end is empty. You can still hear them trying to sing on the road.'
      c.log(noise+' A hand gets inside your collar. Your feet leave the turf. Up on shoulders. You can see straight over the wall.')
      f.mood='Someone has painted '+margin+' across the road in whitewash. Cartwheels carry it all the way down the lane.'
    }
  }
}
export function pitScene(c){
  const f=c.f
  if(f.screen!=='songs')return
  return 'The Pit · standing '+f.thunder+' · '+f.kept+'/'+f.claims+' boasts kept · '+f.shutouts+' shutouts\n'+
    'Shout · '+(f.banner||f.title)+' · name on the terrace · '+speaker(c)+'\n\n'+
    (f.cuttings.join('\n')||'Take the horn before a match’s first play to make a public promise.')+
    (Object.keys(f.burns).length?'\n\nScores hanging over the gate\n'+Object.entries(f.burns).map(([id,x])=>clubs[id].name+' '+x.score).join(' · '):'')+
    (Object.keys(f.slights).length?'\n\nCallouts · '+Object.entries(f.slights).map(([id,x])=>full(id)+' '+x.wins+'–'+x.loss+(x.ribbon?' (ribbon)':'')).join(' · '):'')
}
export function songs(c,add){
  const f=c.f
  if(f.screen!=='songs')return false
  for(const [key,label,normal] of [['title','Rename your side','Sootwings'],['banner','Write the chant',''],['headlineName','Choose a terrace name','']]){
    add('write'+key,label,{input:{label,initial:f[key]||'',limit:32},hours:0},answer=>{
      f[key]=answer||normal;c.log('The signwriter steps down. “Check the spelling before I put the oil on.”')
    })
  }
  back(c,add)
  return true
}

export const looseWhistle=f=>f.whistleFound||f.games>=2
export const clinic=f=>f.bandDue||f.games>=4
export const shadow=f=>f.visitor||f.games>=6
export function developments(c,g){
  const f=c.f
  if(!looseWhistle(f)&&g.chart.some(e=>e.r==='foul'))f.whistleFound=true
  if(!clinic(f)&&(g.pit||Object.keys(f.sore).length||g.type==='duel'))f.bandDue=true
  if(!shadow(f)&&(g.ids[1]==='glass'||g.pens||c.done('cards:double')))f.visitor=true
  if(looseWhistle(f)&&!f.warned&&!f.verdict){
    f.warned=true;c.log('In the laundry there is a whistle with two mouths. Maud takes a hammer to the padlock on the back room.')
  }
  if(clinic(f)&&!f.bandWarned&&!f.pledge){
    f.bandWarned=true;c.log('They’ve pawned the brass to pay for Kit’s knee. The band are waiting for you out back.')
  }
  if(shadow(f)&&!f.mirrorWarned&&!f.mirror&&!f.released){
    f.mirrorWarned=true;c.log('You catch a flicker of a seventh face in the dressing glass. There’s a contract nailed to the back of it.')
  }
  if(g.type==='sting'){
    const caught=g.chart.filter(x=>x.r==='foul'||x.r==='steal').length
    f.mould=true
    if(caught>=2||wonByUs(g)||['clock','folio','glass','oath'].includes(c.job)){
      f.stamp=true;c.log('Old Potts comes down to settle with the referee. The clerk reaches through the empty locker for his coat. You get the pay book first. Two columns, both paid, both signed W. Potts.')
    }else c.log('They see you coming. All Maud gets is the whistle. Enough to make a mould. Try again for the money book or get a copy elsewhere.')
  }
  if(g.type==='benefit'){
    if(wonByUs(g)){
      f.pledge='both';f.sore={};c.mark('benefit','Saved the band and paid for Kit’s knee')
      c.log('People are throwing money over the fence. When the notes run out the rings start coming off. Kit tears the front of her coat open to catch them. You’ve got both the surgeon and the band.')
    }else c.log('It takes Kit’s brother an hour to get enough out of the till to pay the visitors. There’s nothing left. Try again or choose who goes without.')
  }
}
export function gamble(c,add,start){
  const f=c.f
  const risk=c.past==='siege'||c.job==='hand'||c.past==='court'||f.kept>=2||c.fame>=20?0:2
  if(f.screen==='case'&&(!f.mould||!f.stamp)){
    add('sting','Set a trap at the works',{hours:2,hint:'Catch the whistle. Win or see two fouls or steals to catch the paymaster too. Copyists, witnesses, opticians and clockmakers can trace any payment.'},()=>{
      start(c,{id:'brass',type:'sting',law:'gale',sky:'dust',away:true})
    })
    if(!f.mould&&(c.past==='mill'||['join','waste','clock'].includes(c.job))){
      add('listen','Split the brass on the seam',{hours:0,hint:'Read the maker’s mark without a casting.'},()=>{
        f.mould=true;c.log('You tap the body with a key until you can hear the hollow where the solder ran out. Turn it sideways and press. Inside the mouth, on a paper-thin shim, the crooked W.')
      })
    }
    if(!f.stamp&&(c.done('press:issue')||c.job==='palm'||c.job==='barter'))add('lift','Lift the ledger off his desk',{hours:1},()=>{
      f.stamp=true;c.log(c.done('press:issue')?'You leave a copy of the Little Gull under the inkstand. A warning. They still don’t know which names you have.':'Your hand comes out of the open drawer with a book of figures. W. Potts. Every referee in the league has a second wage.')
    })
  }
  if(f.screen==='carefund'){
    add('benefit','Stake the gate on a benefit match',{hours:2,hint:'Pay '+risk+' marks for the ground. Start two down. Beat the King’s Kitchen for the clinic and band together. Lose the fee on defeat.',disabled:f.marks<risk?'Need '+risk+' marks':''},()=>{
      f.marks-=risk
      start(c,{id:'crown',type:'benefit',law:'sparks',sky:'rain',away:true,playoff:true})
    })
  }
  if(f.screen==='mirror'&&!f.glass&&(c.done('cards:double')||c.job==='glass'||c.job==='oracle')){
    add('double','Speak through the dressing glass',{hours:0,hint:'Invite the second player out of hiding here.'},()=>{
      f.glass=true;c.log('A palm appears in the silver. You hold your own hand perfectly still. When she realises what you are doing she takes a deep breath and waves.')
    })
  }
}
