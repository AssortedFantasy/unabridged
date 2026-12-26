// A body in reserve is a copy of a shape, never an item. The spare changes
// places with the adventurer during a real hunt, flight or barge trip.
// :duet grants that move, :chorus the Sunday pen, :unworn the final assembly.
import {stats,bulk,warm} from './common.mjs'
import {partNames} from './body.mjs'
import {wards,chapters,firstCast,group,friends} from './wards.mjs'
import {order,loadout} from './commands.mjs'
import {wardCount,bodyFrom,kitAt,coat,muster} from './battle.mjs'
const keys=['pin',...chapters,'loom']
const lives=f=>Object.values(f.wardRecord).flatMap(v=>v.saved)
const deaths=f=>Object.values(f.wardRecord).flatMap(v=>v.lost)
const settings=f=>[[-2,firstCast],[-1,f.parts],...f.imprints.map((v,i)=>[i,v])].filter(([,p])=>p)
const titles=i=>i===-2?'Loan body':i===-1?'Current shape':'Imprint '+(i+1)
const rungs=f=>chapters.filter(k=>f.wardRecord[k]).length
const assignments={
  nurse:{at:'mrNursery',name:'Beds for the empty',role:'nurse',req:'Armor 2 and song 1',ok:s=>s.armor>=2&&s.song>=1,
    start:'They want her to calm the newborn casts when they find out which half of the mirror they live on. She asks for some of her old gloves back.',
    end:'She has stuffed the gloves with soft new leaves. In each one a little cast, its head just poking out above the wrist, listens attentively to a story about how a woman grew a hand.',
    reward:'Get white sap and cool three fever once a day.'},
  chapel:{at:'mrEar',name:'An empty seat in the choir',role:'singer',req:'Song 3 and sight 2',ok:s=>s.song>=3&&s.sight>=2,
    start:'Sedge likes the back of the chapel, where the self-conscious people sit and the high notes reach you after everyone else has finished.',
    end:'A verse of the old travelling song, the year of the three bad rains. Halfway up the gallery Sedge’s voice parts company with her body. It is singing the verse that comes after. “Go ahead,” she says. “I’ll catch up.”',
    reward:'Change places twice per hunt, flight or voyage.'},
  builder:{at:'mrTable',name:'One more chimney',role:'mason',req:'Fang 3 and armor 2',ok:s=>s.fang>=3&&s.armor>=2,
    start:'A letter to the masons at Nine Chimneys, in a hand so new to pen and ink that it grasps the paper as well. She is offering to hold the bricks in her teeth.',
    end:'The chimney is a hollow column with a staircase wound round the outside. At the very top, her sleeves rolled up and her thumb the colour of a strawberry, Sedge sets the last brick in place. You can see the whole way to the Hall.',
    reward:'A permanent passage between Nine Chimneys and the Hall.'},
  visitor:{at:'parasiteAcre',name:'An afternoon at the picnic',role:'visitor',req:'Spring 2 and a rescued Sunday',ok:s=>s.spring>=2,
    start:'Sedge has a date with a woman who walks up to one corner of a tablecloth and then remembers the world is much bigger than it used to be. “What ought I to wear to a Sunday?”',
    end:'They play a game of catch with the smallest potato in the bowl. When the louse leaps out, Sedge laughs so hard she has to unscrew a knee and sit down for a bit. The little thing has taught her the trick of making one instant last twice as long.',
    reward:'A shortcut between the picnic and the Hall. A new trick for the clock.'}
}
export function wardLead(f){
  if(f.wardTwin)return 'Meet Sedge at '+({nurse:'the White Nursery',builder:'Nine Chimneys',chapel:'the Chapel of Lost Parts',visitor:'the Widow’s Acre'})[f.wardTwin]+'.'
  if(!f.wardRecord.pin)return ''
  if(!f.wardRecord.loom)return 'Hall of the Unworn · '+(rungs(f)<2?'outlying wards '+rungs(f)+'/2.':'the engine is open.')
  return 'Unworn · '+lives(f).length+' free. '+(f.wardReserve?'A spare body travels with you.':'Keep a spare body at the Hall.')
}
export function hallText(c){
  if(c.at!=='marrowHall')return
  const f=c.f,p=f.wardPanel
  if(p==='service')return '“I’m very good at three hundred different jobs,” says Sedge. “How can I find out which I like?”\n\nLend a copy of your current shape. Meet her at each workplace to see whether the job suits. She keeps all her connections. '+(f.wardTwin?wardLead(f):'')
  if(p==='helper')return 'Take one friend to the next ward. Their trick costs a command once per battle. They stay with you until dismissed.'
  if(p==='reserve'||p==='cast')return (p==='reserve'?'Keep a copy at your side. Swap once free in each hunt, flight or voyage. You keep your new shape. Each exchange puts the old one in reserve.':'Defend a ward in a copy of your chosen shape. The original is safe. Adjust your actual shape or imprints with Change shape.')+
    '\n\nArmor adds life. Spring 2 lets you step diagonally, 4 reaches two straight. Song and sight add one range at 2 and 4 to turning and pushing respectively. Every two fang add a cut.'
  if(p==='record')return Object.entries(f.wardRecord).map(([k,v])=>wards[k].name+' · free '+(v.saved.join(', ')||'none')+' · broken '+(v.lost.join(', ')||'none')+' · still at work '+(v.remain.join(', ')||'none')).join('\n')
  return [
    !f.wardRecord.pin?'Some of your old shapes have found work here. You recognise the gait of a pair of legs crossing the square. On the step of a tenement a woman wearing too many gloves is calling for help.':wardLead(f),
    coat(f)+' · '+loadout(kitAt(c))+' · '+friends[f.wardFriend][0],
    f.wardReserve&&'Spare · '+partNames(f.wardReserve),
    f.wardRecord.pin&&'Free '+lives(f).length+' · broken '+deaths(f).length+(rungs(f)<2?' · choose any two outlying wards to reach the engine.':'')
  ].filter(Boolean).join('\n\n')
}
export function complete(c,k,b){
  const f=c.f,s=wards[k]
  if(f.wardRecord[k]){
    c.log('A round of applause from the gallery. The original record stands.');return
  }
  f.wardRecord[k]={saved:[...b.saved],lost:[...b.lost],remain:b.foes.map(o=>o.name)}
  c.log(s.close(f.wardRecord[k]))
  c.mark('ward'+k,s.name+' · held for the unworn')
  c.xp(b.lost.length?'blade':'heart',2);c.give('mrSilk',1+b.saved.length)
  if(k==='pin'){
    c.mark('duet','Made a duet with a spare body')
    c.log('The glove women ask to walk with you. Leave a spare shape with them here and they can slip it on you in the middle of a hunt, a voyage or a flight.')
  }
  if(wardCount(f)===3){
    c.mark('chorus','Sang in the choir of the unworn')
    c.log('The workers sing together for the first time. Almost at once someone gets a line wrong. Sedge shows you how to put in a new note while the old one is still ringing. Somewhere in a clock, a little louse pricks up its ears.')
  }
  if(k==='loom'){
    c.mark('unworn','Raised the hand of the unworn')
    c.give('marrowGlove')
    c.log('The letter says “I would like a job where at the end of the day the rest of me can go home.” Lend Sedge a shape and find her work in the Hall.')
  }
  if(k==='sunday'){c.mark('egg','Took breakfast in an egg');c.give('marrowDoor')}
  if(lives(f).length>=8&&!f.wardVoice){
    f.wardVoice=true;c.give('marrowShuttle')
    c.log('Eight workers sit together on a bench and think very hard of the back and forth of a flying shuttle. It appears in the rafters. They lower it on strings for you to ride.')
  }
}
const leave=f=>{f.wardPanel=''}
const unlocked=(c,k)=>k==='haze'||(k==='bell'&&c.f.stock.length)||(k==='hook'&&c.done('parasite:brood'))||
  (k==='house'&&c.f.landed.length>0)||(k==='print'&&c.f.known.includes('mirror'))||(k==='key'&&Object.keys(c.f.results).length>0)
const locked={bell:'Raise a nursery companion.',hook:'Hatch the litter at the Widow’s Acre.',house:'Land a building by barge.',print:'Learn mirror scales.',key:'Resolve a hunt.'}

export function hall(c,add){
  if(c.at!=='marrowHall')return false
  const f=c.f,p=f.wardPanel
  const option=(id,label,hint,fn,disabled='',set=group)=>add('ward'+id,label,{hint,group:set,disabled,hours:0},fn)
  if(p){
    option('close','Return to the Hall','',()=>{leave(f);c.log('The hall is loud with shoes.')})
    if(p==='cast'||p==='reserve'){
      for(const [i,parts] of settings(f)){
        if(p==='reserve'&&i===-2)continue
        option('wear'+(i+2),titles(i)+' · '+partNames(parts),loadout(bodyFrom(c,parts)),()=>{
          if(p==='reserve'){f.wardReserve=[...parts];c.log('The little bundle opens briefly, takes a breath and folds itself away again.')}
          else{f.wardBody=i;c.log('The frame takes the impression of '+partNames(parts)+'.')}
          leave(f)
        },p==='reserve'&&!bulk(parts)?'Grow at least one part.':'')
      }
      if(p==='reserve'&&f.wardReserve)option('clear','Leave the spare here','Stop offering exchanges on expeditions.',()=>{
        f.wardReserve=null;leave(f);c.log('The women sit down with the spare and ask it what it would like to drink.')
      })
    }
    if(p==='helper')for(const [k,[name,text]] of Object.entries(friends)){
      option('help'+k,name,text,()=>{f.wardFriend=k;leave(f);c.log(name+' joins you.')},unlocked(c,k)?'':locked[k])
    }
    if(p==='record')for(const k of Object.keys(f.wardRecord)){
      option('drill'+k,'Drill · '+wards[k].name,order(wards[k])+'. No change to history.',()=>muster(c,k))
    }
    if(p==='service'){
      const s=stats(f)
      if(f.wardTwin)option('recall','Recall Sedge','Cancel this visit. Try any job again.',()=>{
        f.wardTwin='';c.log('A little later you hear her whistling at the foot of the stairs.')
      })
      else for(const [k,v] of Object.entries(assignments)){
        if(k==='visitor'&&(!c.items.parasiteLace||!c.done('parasite:lawn'))||f.appointments.includes(k))continue
        option('send'+k,v.name,c.place(v.at).name+' · '+v.req+'. '+v.reward,()=>{
          f.wardTwin=k;leave(f);c.log(v.start+' Meet her at '+c.place(v.at).name+'.')
        },v.ok(s)?'':v.req)
      }
    }
    return true
  }
  for(const k of keys){
    if(f.wardRecord[k]||k!=='pin'&&!f.wardRecord.pin||k==='loom'&&rungs(f)<2)continue
    option('begin'+k,wards[k].name,order(wards[k])+'.',()=>muster(c,k))
  }
  if(f.wardRecord.pin&&c.done('parasite:hands')&&!f.wardRecord.sunday)option('beginsunday',wards.sunday.name,order(wards.sunday),()=>muster(c,'sunday'))
  const menu=(k,name,hint)=>option(k,name,hint,()=>{f.wardPanel=k;c.log(name+'.')},'','The gallery')
  menu('cast','Choose a ward body','Use a loan, your active parts or a saved imprint.')
  menu('helper','Bring a friend','A once-per-battle trick from a friend in Ard or at the clock.')
  if(f.wardRecord.pin){
    menu('reserve','Keep a spare shape','A free change of shape in the middle of a hunt, voyage or flight.')
    menu('record','Read the roll or drill','Practice an old ward. The first outcome stands.')
  }
  if(f.wardRecord.loom&&Object.keys(assignments).some(k=>!f.appointments.includes(k)&&(k!=='visitor'||c.items.parasiteLace&&c.done('parasite:lawn'))))
    menu('service','Find work for Sedge','Lend her a copy of your current body. Meet her on the job.')
  return false
}
export function job(c,add){
  const f=c.f,k=f.wardTwin,v=assignments[k]
  if(v&&c.at===v.at)add('wardmeet','Meet Sedge the '+v.role,{group,hint:v.reward},()=>{
    f.appointments.push(k);f.wardTwin='';c.log(v.end+' '+v.reward)
    c.xp('heart',2);c.mark('work'+k,v.name+' with Sedge')
  })
  if(c.at==='mrNursery'&&f.appointments.includes('nurse')&&f.wardDay!==c.day)add('wardbeds','Change the little beds',{group,hint:'White sap and three fever off. Once a day.'},()=>{
    f.wardDay=c.day;c.give('mrSap',2);warm(c,-3);c.log('Sedge tells the old story until your hands have stopped shaking.')
  })
  for(const j of ['builder','visitor'])if(f.appointments.includes(j)){
    const to=c.at==='marrowHall'?assignments[j].at:c.at===assignments[j].at?'marrowHall':''
    if(to&&(j!=='visitor'||c.items.parasiteLace))add('wardroad'+j,'Take Sedge’s stair to '+c.place(to).name,{group},()=>{
      c.move(to);c.log('The new stair has a little landing halfway up, just big enough for one person to wait for another.')
    })
  }
}
export function duet(c,add){
  const f=c.f,r=f.flying||[f.hunt,f.run].find(x=>x?.active)
  if(!f.wardReserve||!r)return
  const count=f.appointments.includes('chapel')?2:1
  if((r.swaps||0)>=count)return
  add('wardchange','Exchange with the spare body',{group,hours:0,hint:partNames(f.wardReserve)+'. Keep the new shape, store the old. '+(count-(r.swaps||0))+' exchanges left this trip.'},()=>{
    const old=f.parts
    f.parts=f.wardReserve;f.wardReserve=old
    if(!bulk(f.parts))f.abroad=false
    r.swaps=(r.swaps||0)+1
    c.log('“My turn.” A soft body steps through you. You are wearing '+partNames(f.parts)+'.')
  })
}
