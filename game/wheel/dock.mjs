import {parts,slots,trim,crewNames,stats,handbook} from './drive.mjs'
import {ships,drivers} from './courses.mjs'
import {jobs} from './race.mjs'

const details=(k,id)=>{
  const [,text,data]=parts[k][id]
  return text+(k==='rig'?'. Pull '+data.join('/')+'.':'')
}
export function design(f,build=f.build){
  const t=stats(build,f.crew,f.vets)
  return ships[f.boat]+' · '+Object.keys(slots).map(k=>parts[k][build[k]][0]).join(', ')+'. Trim '+build.trim+
    '.\nSpeed '+t.limit+' · grip '+t.grip+' · mass '+t.mass+' · timber '+t.wood+' · extra cooling '+t.cool+' · spring '+t.charge+'/'+t.capacity+
    '.\nPull '+t.sail.join('/')+' (calm, head, beam, tail, gale). Crew '+(f.crew.map(p=>crewNames[p]).join(' and ')||'none')+'.'
}
export function swap(f,add,k,run,group='Fitting bench'){
  for(const [id,[name]] of Object.entries(parts[k])) if(f.owned.includes(id)&&id!==f.build[k]){
    add('set'+id,'Fit '+name,{group,hint:details(k,id),hours:0},()=>run(id,name))
  }
}
const plans={
  ivory:['Bone slicks',{ore:2,oil:1},'Thin, smooth and very hard. You roll one along the table and catch it an inch short of Aunt Hester’s tea.'],
  twin:['Double truck',{wood:2,iron:1},'The rims share a pin. Hold one still and you can turn the other with a little finger.'],
  horn:['School horn',{belowBell:1},'You wind the bronze lip of the pilot’s bell into a spiral so tight that the sound runs out in single file.'],
  boat:['Uphill schooner',{rope:1,cloth:1},'A little of the Magpie’s sheer, with the bows raised for the surf. The hull is as happy in wet grass as it is at sea.']
}
export function shed(c,add){
  const f=c.f,s=f.shop
  const menu=(key,label,text)=>{
    add('open'+key,label,{hours:0},()=>{
      f.shop=key
      c.log(text)
    })
  }
  if(!s){
    for(const [k,label] of Object.entries(slots))menu(k,'Change '+label.toLowerCase(),parts[k][f.build[k]][0]+' fitted. '+details(k,f.build[k]))
    menu('trim','Shift ballast',trim[f.build.trim])
    menu('save','Plans and paint','Two sets of full-size plans hang on the wall, one above the other. There is room on the transom for a short name.')
    menu('make','Build a special part','A hand lathe and a hot pot of glue. The plans are open to anyone with the materials.')
    menu('learn','Read the driver’s notes','A grease stain covers the word CAUTION.')
    return
  }
  menu('','Return to the bench','A pencil mark for every change. The side of the boat looks like a music roll.')
  if(slots[s]){
    swap(f,add,s,(id,name)=>{
      f.build[s]=id
      c.log(name+' fitted. '+details(s,id))
    })
    const locked=Object.keys(parts[s]).filter(id=>!f.owned.includes(id))
    if(locked.length)add('look','Ask about other '+slots[s].toLowerCase()+' designs',{hours:0},()=>{
      const hints={cross:'test twice for Redjaw',leaf:'win the Crown',boat:'visit all seven ports of the Pear Sea, then build in the shed',mill:'test twice for Cold Iron',blue:'test twice for Morrow',church:'beat the Night Mail',ivory:'build in the shed',twin:'build in the shed',spring:'win the Reed Plate',jack:'win the Common Race',kite:'earn two stamps from each factory',horn:'bring a pilot’s bell from Thimble Drydock',hose:'win the Founders’ Chain'}
      c.log(locked.map(id=>parts[s][id][0]+' — '+hints[id]+'.').join(' '))
    })
  }
  if(s==='trim')for(const [id,text] of Object.entries(trim)) if(f.build.trim!==id)
    add('trim'+id,'Trim '+id,{hours:0,hint:text},()=>{
      f.build.trim=id
      c.log('You slide the sandbags along their little rails. '+text)
    })
  if(s==='learn')for(const [i,[label,text]]of handbook.entries())
    add('note'+i,label,{hours:0},()=>c.log(text))
  if(s==='save'){
    for(const id of ['A','B']){
      const draft=f.plans[id]
      add('save'+id,'Save current rig as '+id,{group:'Plans',hint:draft?'Replace your previous drawing.':'',hours:0},()=>{
        f.plans[id]={...f.build}
        c.log('You mark off the spars on the long edge of the paper.')
      })
      if(draft)add('load'+id,'Restore rig '+id,{group:'Plans',hours:0,hint:design(f,draft)},()=>{
        f.build={...draft}
        c.log('Every screw hole lines up first try.')
      })
    }
    for(const [i,name]of ships.entries())if(i!==f.boat)add('name'+i,'Paint '+name,{hours:0,group:'Transom'},()=>{
      f.boat=i
      c.log('White letters with a blue shadow. The painter throws the last of the blue into a bucket and takes it home for his front door.')
    })
  }
  if(s==='make') for(const [id,[label,cost,text]] of Object.entries(plans)){
    if(f.owned.includes(id)||id==='horn'&&!c.state.flags.below)continue
    const k=Object.keys(slots).find(k=>parts[k][id])
    add('make'+id,'Build '+label,{hint:details(k,id),hours:2,cost,disabled:id==='boat'&&!c.done('sail:charted')?'First survey all seven ports aboard the Magpie.':undefined},()=>{
      f.owned.push(id)
      c.log(text+' Fit it at the bench.')
      c.xp('craft',2)
    })
  }
}
const people={
  ma:['Two extra timber and one extra on repairs.','Three extra on repairs.','irons',
    'Hester has a score of boys and girls who call her Aunt. “The trick when a wheel comes off is to look where it’s going. There’s usually a bit more road in that direction.”',
    '“My sister had a child and I liked it so much I thought I’d have a whole shipyard of them. But they keep growing into people I have to take my hat off to.” Her hands have begun to shake. She wants to know if you can make a heavy landing without her.',
    'Hester takes off her hat to you. She pins it with an old brass nail to the beam above the bench. The next day a child hangs his little felt cap alongside. By evening there are twenty.'],
  kid:['One grip and a length on clean braked turns.','Two lengths on clean braked turns.','cut',
    'Finn is a runner. When you turn he hangs off the high side and runs on the road, and for a few seconds you have a ship that is also a horse.',
    '“The town has a race for the fastest man alive. I asked what part of me had to be on the road. They said both feet at some point, which sounded very promising.”',
    'He sets the world record for a man with a dead ship on his back. The certificate is very grand and very specific. The school offers him a post teaching running. He asks if he can do it in the winter.'],
  wind:['One spring at launch and one extra pull crossing the wind.','Two extra pull crossing the wind.','storm',
    'Velvet has made a living reading the shape of funerals. “A long procession means they think the weather will hold. A small one moving fast, well.” She takes two umbrellas everywhere, for promising young people caught out in the rain.',
    'It was her wife who could actually predict the weather. Now she would like to try one last forecast in her name. It involves a hearse and a very narrow strip of bare ground between two sheets of lightning.',
    'The local paper leads with the story of the bone-dry hearse. Under the photograph, in letters large enough to read without her glasses, are two names. The one with a black line round it is hers to keep.'],
  clerk:['One cooling and one length on every clean turn.','Two lengths on every clean turn.','rings',
    'Little Jud is the son of the chief judge. A grown man, and extremely tall. His father keeps a ruler by the door and takes an inch off it every birthday.',
    '“There’s a flag for every way you can lose a race. I lay awake the other night thinking of one for every way you can win.” He spreads a wash of red and blue flags across the floor.',
    'Jud puts the old rule book in the drawer. He assembles a dozen children in the yard to teach the new signals. The flags are too big for them so they work in pairs.']
}
const affection=(c,add)=>{
  const f=c.f
  for(const [k,[perk,veteran,trial,welcome,joke,end]]of Object.entries(people)){
    const on=f.crew.includes(k),name=crewNames[k]
    add('seat'+k,(on?'Rest ':'Bring ')+name,{hours:0,group:'Two crew seats',hint:perk+(f.vets.includes(k)?' Veteran bonus replaces the second effect. '+veteran:''),
      disabled:!on&&f.crew.length>=2?'Rest a crew member first.':undefined},()=>{
      if(on){
        f.crew=f.crew.filter(p=>p!==k)
        c.log(name+' joins the people sitting on the long table.')
      }else{
        f.crew.push(k)
        c.log(welcome)
      }
    })
    if(f.turns[k]&&!f.spoken.includes(k))
      add('supper'+k,'Sit down with '+name,{group:'Supper',hint:'Crew story. Finish one event together to hear it.'},()=>{
        f.spoken.push(k)
        c.log(joke+' Try '+({ma:'The Ten Ton Bet',kid:'Hundredth Mile',wind:'Window of the Storm',clerk:'Box the Compass'}[k])+' in the trials.')
      })
    if(f.spoken.includes(k)&&!f.vets.includes(k)&&f.trials.includes(trial))
      add('end'+k,'Bring '+name+' the results',{group:'Supper',hint:veteran},()=>{
        f.vets.push(k)
        c.log(end)
        c.xp('heart',2)
        if(f.vets.length===4){
          c.mark('family','Set four places at the long table')
          c.give('wheelPlate')
          c.log('You find a plate turned over at your place. All four have written you a note on the bottom, in glaze.')
        }
      })
  }
}
const offers={
  red:'In the Redjaw yard they drop a new hull twenty feet onto a pile of old ones. Bette listens to the impact. “You hear that? Like somebody clapping.”',
  mill:'At Cold Iron you have to leave your knife at the gate. It would leap right out of your pocket the minute they turned on the great north wheel.',
  blue:'Morrow still has one sailmaker. She sits in the sun in a blue dress with a thousand blue pins between her teeth. Ado holds out an embroidery hoop to sign.'
}
function factories(c,add){
  const f=c.f
  for(const [k,job]of Object.entries(jobs)){
    if(k===f.maker)continue
    add('sign'+k,'Test for '+drivers[k].yard,{hint:job.label+' Replaces current contract. Stamps stay.'},()=>{
      f.maker=k
      c.log(offers[k]+' Four coin per test. Two successful tests earn a part. Run in a normal heat or championship.')
    })
  }
  if(f.maker)add('resign','Go independent',{hours:0},()=>{
    f.maker=''
      c.log('You rub the lettering off with an onion.')
  })
  if(!f.memo&&f.starts>=2)add('memo','Read the shared invoice',{},()=>{
    f.memo=true
    c.log('The same line in all three books. “Weather rent, payable to the judge. Four hundredweights of wind, drawn from Long Street, the millpond and the laundry.” Nobody has seen a shirt move on Long Street for two years.')
  })
}
function inquiry(c,add){
  const f=c.f
  if(!f.justice){
    if(!f.arrangement)add('bribe','Buy Pike’s yellow handkerchief',{cost:{coin:6},hint:'Gain 5 lengths each championship race while the arrangement holds. Repayment required to testify.'},()=>{
      f.arrangement=true
      c.log('Pike stuffs the money into his boot. “The advantage of a flag is how far away a man can see it. The disadvantage is just the same.”')
    })
    if(f.arrangement)add('repay','Put back the purse money',{cost:{coin:2*f.favours},hint:'Give up your advantage. Costs two coin per favoured finish.'},()=>{
      f.arrangement=false
      f.favours=0
      c.log('The money goes into the injured runners’ tin. It is the first time anybody has ever had to empty it.')
    })
    if(!f.sworn)add('swear','Ask the marshals to testify',{disabled:!f.spoken.includes('clerk')&&!c.done('sail:inquest')?'Hear Little Jud’s story or expose the drowning list at Shingle Bay.':undefined},()=>{
      f.sworn=true
      c.log('The first marshal to swear the oath is blind. “I can hear when the flag goes up. There’s a tie at one corner and it knocks against the mast. I can hear when the carriages go by as well.”')
    })
    add('judge','Challenge the yellow flag',{disabled:f.arrangement?'Settle your debt first.':!(f.tape||f.sworn)?'Record a turn in the Chain or Crown, or find a witness.':!f.memo?'Read the shared invoice after two starts.':undefined},()=>{
      f.justice=true
      c.mark('judge','Unseated Judge Pike')
      c.give('coin',12)
      c.log('Pike straightens his tie. “Did you imagine that a regular wind came free of charge?” He resigns, painfully slowly, taking the time to dot every letter that can possibly take a dot. The fines are struck off. Under his great chair a staircase leads down to the weather works.')
    })
  }else if(!f.still){
    add('down','Descend into the weather works',{},()=>{
      f.still=[1,0,2]
      c.log('Three brass throats in the wall draw in the town’s wind. A cloth tied to each shows its direction. Set all three to OUT to let the town breathe. The gear teeth are one third of a turn apart.')
    })
  }else if(!f.weather){
    for(let i=0;i<3;i++)add('duct'+i,'Turn '+['street','pond','laundry'][i]+' vane',{hours:0,hint:'In → across → out → in. Also advances the vane to its right, if any.'},()=>{
      for(const j of [i,i+1])if(j<3)f.still[j]=(f.still[j]+1)%3
      c.log('The cloth snaps tight. '+vanes(f)+'.')
      if(f.still.every(v=>v===2)){
        f.weather=true
        c.mark('wind','Let the weather loose in Rimhaven')
        c.log('First a shirt, then a whole line of red flannel drawers takes flight. The millpond puckers from end to end. In the pits someone starts to whistle into a wind coming from the wrong direction. You know how to call a gust now, once a race.')
      }
    })
  }else if(!f.visitPike)add('visit','Visit the old judge',{},()=>{
    f.visitPike=true
    c.log('He has a little chair outside the laundry where he can watch the shirts. The laundress tells you he comes every morning to see who wins. At noon, when the last shirt is dry, she lets him blow the whistle.')
    c.give('cloth',2)
  })
}
const vanes=f=>f.still.map((v,i)=>['Street','pond','laundry'][i]+' '+['in','across','out'][v]).join(' · ')
export function tentScene(f){
  if(f.tent==='shop')return Object.keys(jobs).map(k=>drivers[k].yard+' '+f.stamps[k]+'/2').join(' · ')+'. '+(f.maker?'Current contract. '+jobs[f.maker].label:'Free agent.')
  if(f.tent==='judge'&&f.still)return vanes(f)
  if(f.tent==='crew')return 'Aboard · '+(f.crew.map(k=>crewNames[k]).join(', ')||'just you')+'. Finish an event together to hear a story at supper.'
  return 'The crockery gets finer the farther in you go. Down by the door they drink out of the tin mugs they take to work. At the back a man is teaching a child to raise a little yellow flag.'
}
export function tent(c,add){
  const f=c.f
  if(!f.tent) for(const [page,label]of Object.entries({crew:'Choose crew and share supper',shop:'Meet the manufacturers',judge:'Call on the judges'}))
    add('tent'+page,label,{hours:0},()=>{
      f.tent=page
      c.log(tentScene(f))
    })
  else {
    add('tables','Change tables',{hours:0},()=>{
      f.tent=''
      c.log('A shin knocks against the bench. The whole room rings.')
    })
    const visits={crew:affection,shop:factories,judge:inquiry}
    visits[f.tent](c,add)
  }
}
