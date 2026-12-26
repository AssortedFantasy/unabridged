import {ground,raw,items} from './ground.mjs'
import {weather} from '../weather/climate.mjs'

export const noun=id=>items[id].name
export const list=ids=>ids.map(noun).join(', ')
export const catalog=Object.keys(ground).filter(at=>!ground[at].region)
export const science=c=>c.rank('lore')+Math.floor(c.trait('sight')/2)+2*Number(c.done('stone:map'))
export const human=c=>c.rank('heart')+c.trait('speech')
export const digit=(c)=>c.trait('dig')+Math.floor(c.trait('might')/2)
export const letters=['A','B','C','D']
export const freshPit=()=>({
  d:0,x:0,tenure:'',dues:0,water:0,roof:0,damage:0,timber:0,drain:0,work:0,cut:{},cores:[],done:false,
  picked:{},last:0,dispute:0,posted:false,inspected:false,
})
const claims={free:'perpetual deed',rent:'lease',shares:'cooperative',open:'charter',seized:'disputed claim'}
const sum=a=>a.reduce((n,x)=>n+x,0)
export const loc=s=>s.x+4*s.d
export const at=(b,d,x)=>((x-b.dip*d+(d===2?2:0))%4+4)%4
export const inPit=(f,at)=>f.plots[at]
export const title=(s)=>letters[s.x]+(s.d+1)
export const leased=s=>s.tenure==='free'||s.tenure==='open'||s.dues>0
export const sur=(p,d=p.d)=>p.cores.filter(n=>Math.floor(n/4)===d).length
const localWeather=(c,b)=>weather(c,b.region||b.id)
const trip=(s)=>s.roof>=5||s.water>=5||s.damage>=6
const shifts=(s)=>s.tenure?claims[s.tenure]+(s.tenure==='free'||s.tenure==='open'?'':' · '+s.dues+' shifts'+(s.after?' then '+s.after+' cooperative':'')):'hand samples only'
function notes(c,b,s) {
  const f=c.f,k=at(b,s.d,s.x)
  const know=s.cores.includes(loc(s))||sur(s)===4||science(c)>=6
  const info=know?list([b.ids[k],b.ids[k+4]]):'Unlogged. Take a core.'
  const drift=s.d===0?'shift '+(b.dip===1?'right':'left'):s.d===1?'reverse at the fault':'bottom level'
  return b.name+' · '+b.landlord+' · '+shifts(s)+'\n'+title(s)+' · '+info+' Next: '+drift+'. '+(s.cut[loc(s)]||0)+' cuts here.\nWater '+s.water+'/5 · strain '+s.roof+'/5 · spoil '+s.damage+'/6 · '+s.timber+' props · '+s.drain+' drains\n'+(f.gpage==='rights'?rightsText(c,b,s):f.gpage==='book'?surveyText(c,b,s):f.gpage==='wash'?washText(c):b.desc)+bankText(s)
}
export function shown(c){
  const f=c.f
  return f.office&&ground[c.at]&&f.here===c.at&&inPit(f,c.at)&&!(c.state.flags.crag?.fall&&c.at==='crag3')
}
export const fieldScene=c=>notes(c,ground[c.at],inPit(c.f,c.at))
function surveyText(c,b,s){
  const rows=[0,1,2].map(d=>(d+1)+' · '+letters.map((v,x)=>{
    const i=x+4*d,know=s.cores.includes(i)||science(c)>=6
    return v+' '+(know?noun(b.ids[at(b,d,x)]):'–')
  }).join(' · '))
  return rows.join('\n')+'\nSurface beds: '+list(b.ids.slice(0,4))+'. Trace minerals, same order: '+list(b.ids.slice(4))+'.\nLayers shift '+(b.dip===1?'right':'left')+' one column going down, wrapping A to D. The deepest row jumps two more at the fault. A complete section is four cores in one row.'
}
function rightsText(c,b,s){
  return s.done?'A public work here has given you a perpetual working charter. The owners will still stop you if the waste bank fills.':
    (s.longLease?'The workers hold the deed in trust. Your charter is permanent. The district still needs its public work.':
      s.tenure==='open'?'Your charter is permanent. The district still needs its public work.':
      s.tenure==='free'?'You own the working rights. A public work converts your deed to a charter. You can give the deed to the workers first.':
      'Surface cores belong to the finder. For bulk or deep work, earn shifts with the owners, pay rent or buy a deed. Complete a local contract for a permanent charter.')+'\n'+order(c,b,s)
}
function linkedItem(c,tag){
  return c.tagged(tag).find(id=>!c.item(id).slot&&id!=='key')
}
export function markFind(c,id){
  const f=c.f
  if(f.finds.includes(id))return
  f.finds.push(id)
  if(f.finds.length===12){c.mark('dozen','A pocket cabinet of twelve');c.give('stoneLoupe');c.log('A dozen distinct stones. The Register sends you a folding lens in a leather collar.')}
  if(f.finds.length===Object.keys(raw).length){
    c.mark('whole','Every specimen in the Stone Register');c.give('stoneMantle')
    c.log('You turn over the last card. A row of dates, as though each little stone had a birthday. The mantle for finishing the Register has a tiny pocket sewn into the lining for every one of them.')
  }
}
function core(c,b,s){
  const f=c.f,n=loc(s),k=at(b,s.d,s.x),id=b.ids[k]
  s.cores.push(n)
  c.give(id);markFind(c,id)
  c.xp('lore')
  c.log(title(s)+'. '+noun(id)+' with traces of '+noun(b.ids[k+4])+'. '+items[id].desc)
  if(sur(s)===4&&!s.posted){
    s.posted=true;f.sections.push(b.id);c.give('coin',4)
    c.log('A complete section. The survey office pays four coin for the column, initialled at both ends.')
    if(f.sections.length===4){c.mark('map','Four columns for the Stone Register');c.give('stoneClinometer');c.log('A new brass clinometer comes with your pay. You can now recognise bedding at a glance.')}
    if(catalog.every(at=>f.sections.includes(at))){c.mark('atlas','The country in section');c.give('coin',70);c.log('The first full edition sells out in an afternoon. Two towns offer to move a little to avoid the old slips.')}
  }
}
function fieldBook(c,add,b,s){
  const f=c.f
  const incomplete=letters.filter((x,i)=>!s.cores.includes(i+4*s.d)).length
  if(incomplete)add('section','Survey the rest of this level',{group:'Stratigraphy',hours:Math.max(1,incomplete*(science(c)>=3?1:2)),
    hint:'Take every remaining core. Four together earn 4 coin once here.'},()=>{
    const x=s.x
    for(let i=0;i<4;i++)if(!s.cores.includes(i+4*s.d)){s.x=i;core(c,b,s)}
    s.x=x
  })
  add('evidence','Copy notes for the inquest',{group:'Stratigraphy',disabled:!s.posted?'Complete a section':f.notes.includes(b.id)?'Already filed':'',
    hint:'File a signed section with the office.'},()=>{
    f.notes.push(b.id)
    c.log(({
      mine:'Nett checks each figure twice. “The old tunnel crosses a slate bed, yes? But you never reached the red clay? Good. Sign here.”',
      ruin:'There is a thumb mark in the wet clay round a hole under the keep. You press a paper against it and lift the whole print.',
      quay:'In the newest wash you find mortar with bits of painted plaster mixed through. The green spot on it could be part of a leaf.',
      court:'The dark bed under the Court contains little white shells, identical to those on the stolen step at the Register.',
    })[b.id]||'You take a second clean copy and give it to the people who use the ground. In return they put their mark on the first.')
  })
}
const towns={
  mine:['Brick','New pillars for the widows’ school','Nett refuses to put up a plaque. The masons put a little stone abacus above the door instead.'],
  pass:['Block','A weighing platform for drovers','Two herds that have not spoken for years have to share a queue. The first steer across is three stone light.'],
  fen:['Pipe','A drain that misses the reed beds','The water runs clear by the second morning. Whole blocks of turf drift away downstream.'],
  coast:['Lens','A light at the foot of Gull’s Stair','They can see the steps from a mile out at sea. The pilot who lost his boy there is first on duty.'],
  quay:['Tile','A dry floor for the ferry shed','There is a small argument over the boots rule. It is settled in favour of the barefoot children.'],
  woods:['Chime','A warning bell for the coppicers','The first alarm is a basket of pears catching light on the stove. Twenty people turn out for the practice.'],
  ruin:['Mortar','Repoint the pensioners’ wall','New lime in the joints and little pots of pennyroyal on the ledge. In winter they will miss the draught that kept the cheese good.'],
  high:['Glass','A wind screen for the pass','Behind the glass people can take their scarves off and recognise each other at last.'],
  fell:['Block','A bridge stone for the sheep wash','The first lamb across stops dead in the middle and has to be coaxed with a bag of salt.'],
  sun:['Jar','Water at the red bird gate','The keeper offers you the first drink. The birds line up on the rim for the last.'],
  vine:['Paver','Step stones for the presses','They fit the new steps with a little fall to one side. A child sets a cup under the lip at harvest.'],
  free:['Pipe','A sewer below the old theatre','On opening night nobody has to leave during the second act and the author takes it as a great compliment.'],
  under:['Chime','A fog bell for the night shift','A low note crosses the water. Boat after boat comes home, following the same long thread of sound.'],
  court:['Tile','A clean floor in the fracture ward','Wheels slip over it without a sound. A patient laid up all winter thinks the orderlies have learnt to fly.'],
  still:['Jar','Free urns for paupers','The potter puts a little picture inside every lid, in case anybody takes one off on the journey.'],
  red:['Brick','A permanent bath for the candle works','The first one in comes out a different colour to the one on the hiring papers.'],
  frost:['Lens','Rebuild the survey sight','The cousins get a line on the opposite coast. Theirs is the smallest of the four lights over there.'],
  brass:['Bearing','Rehang the goods lift','The two oldest porters go down the shaft together, holding hands all the way.'],
  spire:['Glass','A covered walk between towers','It has just enough give in it to tell you when someone is coming the other way.'],
  jade:['Paver','A landing that sits above the tide','On the first spring tide a little crab climbs up and looks thoughtfully across the new pavement.'],
  rim:['Bearing','Refit the cradle wheels','They send the oldest ship down the slope with a new crew of schoolchildren.'],
  ink:['Paper','A stock of good grounds for the letter school','At the end of the week the post office has to put out an extra sack.'],
  steppe:['Mortar','A clean lip for the dry well','The first rain comes to refill it. The riders come from three directions to see their horses drink.'],
  bone:['Chime','A bell at each end of the long road','People in trouble can call for a litter without having to drag themselves to the gate.'],
  glass:['Lens','An instrument for finding the true vine','On clear mornings the company can at last tell where to dig. The reflected orchard has moved out over the water.'],
  orchard:['Pipe','Reconnect the kitchen gardens','That evening the first green tips show through the new mud.'],
  sky:['Paver','A broad landing for the piano hauliers','Someone plays a single scale at the edge of the moon. A flock rises at each note.'],
  clock:['Bearing','An escapement for the children’s clock','Every hour the little brass man on top takes his hat off. The children have given him a name and a long bad history.'],
  veil:['Jar','A place for wedding money','Coins knocked through the slot come to rest on a bed of velvet. Even on the leanest days it sounds full.'],
}
function order(c,b,s) {
  const [id,label]=towns[b.region||b.id]
  return label+' · '+noun('stone'+id)+'.'
}
function rights(c,add,b,s){
  const f=c.f,group='Land rights',bargain=human(c)
  const permanent=s.tenure==='open'||s.tenure==='free'
  if(!permanent){
    const queue=s.tenure==='rent'&&s.dues>0
    add('labor','Give the owners a day',{group,hours:bargain>=4?4:6,hint:'Gain four cooperative shifts'+(queue?' after your lease':'')+'. Communal cuts reserve one unit of the main product for local use.'},()=>{
      if(queue)s.after=(s.after||0)+4
      else {s.dues=s.tenure==='shares'?s.dues+4:4;s.tenure='shares'}
      c.xp('heart')
      c.log('You work in the line, taking a loaded basket from the next pair of hands and passing it along. At supper they write your name in the owners’ book. Four more shifts.')
    })
    if(!s.dues)add('rent','Rent six shifts',{group,cost:{coin:Math.max(2,6-bargain)},hint:'Keep the entire yield. Deep access included.'},()=>{
      s.dues=6;s.tenure='rent'
      c.log(b.landlord+' put a limit round the claim in lime. “Within the line and below the ground. Mind the rights of way.”')
    })
    add('buy','Buy the working rights',{group,cost:{coin:Math.max(12,28-bargain*2-Number(s.posted)*4)},disabled:s.damage>2?'Reduce spoil to two':'',hint:'Permanent access. The house and surface belong to the original holders.'},()=>{
      s.tenure='free';s.dues=0;s.after=0
      c.log('On your half of the deed a little drawing shows a person underground. On theirs a person is standing on the surface. A strip of shared sky holds the pages together.')
      c.mark('deed','Bought the ground under someone’s feet')
    })
  }
  if(!s.done){
    const [id,label,text]=towns[b.region||b.id]
    add('works',label,{group:'Public works',cost:{['stone'+id]:1},hours:3,disabled:s.damage>2?'Repair the waste bank first':'',hint:'Deliver for eight coin, an open charter and a voice in the inquest.'},()=>{
      s.done=true;s.tenure='open';s.dues=0;s.after=0;f.works.push(b.id);c.xp('heart',2);c.give('coin',8)
      c.log(text+' The community gives you eight coin and its charter to work the ground.')
      if(f.works.length===3){c.mark('builder','Public works in three districts');c.give('stoneChain')}
      if(catalog.every(at=>f.works.includes(at))){c.mark('works','A public work in every district');c.give('stoneMayoral');c.log('The little chain has become too heavy to wear. It takes two children to carry the last links in procession.')}
    })
  }
  if(s.tenure==='free'&&!s.done&&!s.longLease)add('trust','Convey the deed to the workers',{group,hint:'Give up private title for a rent-free charter. Three trust deeds win an inquest vote.'},()=>{
    s.tenure='open';s.longLease=true;f.trusts.push(b.id);c.xp('heart',3)
    c.log('You sign on behalf of the people who will be working here fifty years from now. Somebody has drawn you in the margin, looking very old.')
    if(f.trusts.length===3)c.mark('trust','Lands held in trust')
  })
  if(s.reclaimed)plant(c,add,s)
}

// A reclaimed bank belongs to one district. Both uses draw down its actual
// meters, including when a full bank has shut the face. Changing works costs stock.
function bankText(s){
  if(!s.reclaimed)return ''
  if(s.bank==='cress')return '\nWatercress terraces · '+Math.min(s.water,s.damage)+' beds ready.'
  if(s.bank==='wall')return '\nRubble yard · '+Math.floor(s.damage/3)+' blocks ready.'
  return '\nReclaimed bank · choose a use under Land rights.'
}
function plant(c,add,s){
  const group='Reclaimed bank'
  for(const [id,stock,imported,name,hint,story] of [
    ['cress','stonePaver','quarryWhite','Lay out watercress beds','Turn each pair of water and spoil into a herb. Best on wet ground without drains.','Little green steps go all the way down to the cut. The first day, the children plant the letters of their names. By the end of the week they have run together into one very long name.'],
    ['wall','stoneBlock','quarryBlack','Bed a stone press','Press three spoil into one dressed block. Each block puts two strain on the roof.','The crew runs a chain from the winding engine to a box sunk in the bank. The groan from the other end tells you just how far the ground under your feet has been hollowed out.']
  ]){
    if(s.bank===id)continue
    for(const item of [stock,imported]){
      if(item===imported&&!c.state.bag[item])continue
      add(id+(item===stock?'':'Hill'),name+(item===stock?'':' with walking stone'),{group,hours:2,cost:{[item]:1},hint:hint+(s.bank?' Replaces the current work.':'')},()=>{
        s.bank=id;c.log(story)
      })
    }
  }
}
function harvest(c,add,s){
  const group='Reclaimed bank'
  if(s.bank==='cress'){
    const n=Math.min(s.water,s.damage)
    add('cresscut','Flood and cut the beds',{group,hint:'Remove '+n+' water and '+n+' spoil for '+n+' herb.',disabled:n?'':'Need both water and spoil.'},()=>{
      s.water-=n;s.damage-=n;c.give('herb',n)
      c.log('The dirty water runs through the new earth. A woman fills her cup at the bottom step and waits for you to take the first sip.')
    })
  }
  if(s.bank==='wall')add('press','Press the rubble into a block',{group,hint:'Three spoil for one dressed block. Adds two strain.',disabled:s.damage<3?'Need three spoil.':s.roof>3?'Bring down loose rock first.':''},()=>{
    s.damage-=3;s.roof+=2;c.give('stoneBlock')
    c.log('The weight of the hill comes down for a moment on the broken stone. A boy waits until your back is turned to scratch his mark on the block.'+(s.roof===5?' A steward shuts the face until you clear the strain.':''))
  })
}
function hazard(c,b,s){
  const w=localWeather(c,b)
  const rain=Number(w.wet&&s.d===0)
  const wet=Math.max(0,Math.floor((b.wet+s.d)/3)+rain-s.drain)
  const pressure=Math.max(0,1+s.d+Number(w.frost&&s.d===0)-s.timber)
  return {wet,pressure,w}
}
function management(c,add,b,s){
  const group='Ground support', skill=c.rank('craft')
  if(s.bank)harvest(c,add,s)
  if(c.f.bell.won['@'+b.id])add('rescue','Ride the rescue cage',{group,hint:'One hour to the Bell House at the Stone Register.'},()=>{
    c.move('stoneBell');c.log('Two strokes and a pause. The cage begins to turn in its guides.')
  })
  if(s.water)add('pump','Drain the cut',{group,hours:digit(c)>=2?1:2,hint:'Clear all water.'},()=>{
    s.water=0;c.log('Water comes out in a sullen red stream. A pair of boots surfaces. You decide against looking inside.')
  })
  if(s.roof)add('scale','Bring down the loose rock',{group,hours:skill>=2?1:2,hint:'Clear strain without taking material.'},()=>{
    s.roof=0;c.log('One piece comes down with a small dry sound and the rest follows all at once. You wait outside until the dust settles.')
  })
  if(s.damage){
    const id=linkedItem(c,'gravel')||linkedItem(c,'mortar')
    add('retire','Regrade and replant the bank',{group,hours:c.rank('wild')>=3?2:4,hint:'Clear all spoil. A first full bank earns a reclamation note.'},()=>{
      if(s.damage>=6&&!s.reclaimed){
        s.reclaimed=true;c.f.repairs++;c.xp('wild',2)
        c.log('The commoners sign a reclamation note. '+c.f.repairs+' banks restored. Lay out beds or fit a stone press here under Land rights.')
      }
      s.damage=0;c.log('You put the dark topsoil back over the pale. With the last of the rushes planted it looks almost like a field.')
    })
    if(id)add('fill','Lay a filter bed',{group,cost:{[id]:1},hint:'Clear all spoil quickly.'},()=>{
      s.damage=0;c.log('You run the overflow through a new bed of broken stone. Clear water reaches the common.')
    })
  }
  if(s.timber<3){
    const id=linkedItem(c,'wood')||'wood'
    add('brace','Fit a set of props',{group,cost:{[id]:1},hint:'Reduce strain gain permanently. Craft 4 buys two levels.'},()=>{
      s.timber=Math.min(3,s.timber+(skill>=4?2:1))
      c.log('The new set takes the weight. You can hear the slow creak right through the soles of your feet.')
    })
  }
  if(s.drain<2)add('culvert','Lay a permanent drain',{group,cost:{stonePipe:1},hint:'Reduce water gain by two.'},()=>{
    s.drain=2;c.log('The line falls gently under the floor. You hear the first drops far away at the other end.')
  })
}
const layer=(s,b)=>at(b,s.d,s.x)
const magnet=id=>raw[id].tags.includes('magnetic')
const stack=(arr,id,n)=>{if(n)arr[id]=(arr[id]||0)+n}
function rate(c,b,s){
  const k=layer(s,b),rich=(s.cut[loc(s)]||0)<2
  const share=Number(s.tenure==='shares')
  const n=1+Number(rich)+Number(c.trait('haul')>=2)+Number(s.d>0)+Number(s.tenure==='open'&&c.f.verdict==='district')-share
  const small=1+Number(s.d===2)+Number(science(c)>=4&&s.cores.includes(loc(s)))
  return {k,rich,n:Math.max(1,n),small}
}
function dig(c,add,b,s){
  const f=c.f,group='Extraction'
  const {k,n,small,rich}=rate(c,b,s)
  const {wet,pressure,w}=hazard(c,b,s)
  const id=b.ids[k],other=b.ids[k+4],logged=s.cores.includes(loc(s))||science(c)>=6
  const disabled=!leased(s)?'Arrange working rights':trip(s)?'Clear full water, strain or spoil meters':''
  const hard=raw[id].hard
  const cost=Math.max(1,Math.min(5,1+Math.floor(hard/3)+s.d-Math.floor(digit(c)/2)))
  const note=w.kind+' · water +'+wet+' · strain +'+pressure+' · '+(rich?'fresh':'worked')+'.'
  function incur(extra,dust){
    s.work++;f.worked++;if(s.dues)s.dues--
    s.cut[loc(s)]=(s.cut[loc(s)]||0)+1
    s.damage=Math.min(6,s.damage+dust)
    s.water=Math.min(5,s.water+wet)
    s.roof=Math.min(5,s.roof+pressure+extra)
    if(f.bell.post===b.id){
      if(f.bell.duty==='water'||f.bell.appeal==='day')s.water=0
      if(f.bell.duty==='roof')s.roof=0
      if(f.bell.duty==='spoil')s.damage=Math.max(0,s.damage-1)
      c.log('The district crew finishes its rounds. Water '+s.water+', strain '+s.roof+', spoil '+s.damage+'.')
    }
    if(trip(s))c.log('A steward puts a red board across the opening. Clear any full meters to resume working.')
    if(!s.dues&&s.after){
      s.tenure='shares';s.dues=s.after;s.after=0
      c.log('Your lease ends with this load. Next come the '+s.dues+' cooperative shifts you earned.')
    }else if(!leased(s))c.log('That was the last paid shift. The surface is still open for samples.')
  }
  add('quarry','Cut the bed'+(logged?' · '+n+' '+noun(id):''),{group,disabled,hours:cost,hint:note+' Spoil +1.'},()=>{
    const shared=s.tenure==='shares'
    incur(0,1)
    c.give(id,n);markFind(c,id)
    c.log('The split runs along the old joint. '+n+' '+noun(id)+' saved.'+(shared?' The keeper takes the offcuts for the district.':''))
  })
  add('trace','Pick out the seam'+(logged?' · '+small+' '+noun(other):''),{group,disabled:disabled||(!logged?'Take a core first':''),hours:cost+1,hint:note+' Spoil +2. Lore and depth improve recovery.'},()=>{
    incur(0,2)
    c.give(other,small);markFind(c,other)
    c.log('You spend an hour on a single handspan of the seam. '+small+' '+noun(other)+'. '+items[other].desc)
  })
  add('break','Break a mixed load',{group,disabled:disabled||(f.lots.length>=6?'Sort a tray first':''),hours:Math.max(1,cost-1),hint:note+' Extra strain +1. Spoil +1. High yield after sorting.'},()=>{
    const lot={}
    stack(lot,id,n+1);stack(lot,other,small+1)
    stack(lot,b.ids[(k+1)%4],1+c.rand(3))
    stack(lot,b.ids[4+(k+3)%4],1+Number(c.rand(4)===0))
    f.lots.push({source:b.id,lot});f.pan=f.lots.length-1
    incur(1,1)
    c.log('The brittle ground comes out in a mixture. You seal '+sum(Object.values(lot))+' fragments in a sorting tray. Open it at any survey site or the Register.')
  })
}
function inspect(c,add,b,s){
  const f=c.f,group='Survey'
  if(!s.cores.includes(loc(s)))add('core','Take a core at '+title(s),{group,hours:science(c)>=3?1:2,hint:'Free hand sample. Identify this bed and its associated find.'},()=>core(c,b,s))
  const k=layer(s,b)
  if(s.cores.includes(loc(s))&&s.d===0&&(!s.picked[k]||c.hour>=s.picked[k]+48))add('glean','Rake the surface for '+noun(b.ids[k+4]),{group,hours:3,hint:'One find here every two days. No claim required.'},()=>{
    s.picked[k]=c.hour;const id=b.ids[k+4];c.give(id);markFind(c,id)
    c.log('The rain and the work boots bring a little of everything to the top. You keep one '+noun(id)+'.')
  })
  if(leased(s))dig(c,add,b,s)
  else add('contract','Arrange working rights',{group,hours:0,hint:'Needed for bulk work and lower levels.'},()=>{f.gpage='rights';c.log(rightsText(c,b,s))})
  for(const [i,x] of letters.entries())if(i!==s.x) {
    const logged=s.cores.includes(i+s.d*4)||science(c)>=6,id=b.ids[at(b,s.d,i)]
    add('x'+x,x+(s.d+1)+(logged?' · '+noun(id):' · unlogged'),{group:'Traverse',hours:0},()=>{
      s.x=i;c.log('You carry the line over to '+title(s)+'. '+(logged?items[id].desc:'The face has no ticket yet.'))
    })
  }
  for(const d of [s.d-1,s.d+1])if(d>=0&&d<=2)add('d'+d,'Level '+(d+1),{group:'Traverse',disabled:d<s.d?'':!leased(s)?'Need working rights':sur(s)<1?'Log a core on this level':trip(s)?'Clear full meters':'',hint:d>s.d?'Deeper beds have more trace material.':'Up to a shallower level.'},()=>{
    s.d=d;c.log('You move the line to level '+(d+1)+'. '+(d===2?'The fault throws the whole section two columns sideways.':'The props give a little as you pass.'))
  })
  management(c,add,b,s)
}
export const opening=(c,add)=>{
  const b=ground[c.at],f=c.f
  if(!b||!f.office||c.state.flags.crag?.fall&&c.at==='crag3')return
  if(!shown(c)){
    add('visit','Survey '+b.name,{group:'Stone Register',hours:0,hint:b.desc},()=>{
      f.here=c.at;f.gpage='inspect'
      f.plots[c.at]??=freshPit()
      if(c.at==='quay'&&f.quayRight)f.plots[c.at].tenure='open'
      c.log('You put the surveyor’s line across the outcrop. Surface samples are free. Log each of the four faces to earn a survey fee.')
    })
    return
  }
  const s=inPit(f,c.at)
  for(const [g,label] of [['inspect','Work the face'],['book','Read the section'],['rights','Land rights'],['wash','Sort trays ('+f.lots.length+')'],['shut','Put the line away']]){
    if(g===f.gpage)continue
    add(g,label,{group:'Stone Register',hours:0},()=>{
      f.gpage=g
      if(g==='shut')f.here=''
      c.log(g==='book'?surveyText(c,b,s):g==='rights'?rightsText(c,b,s):g==='wash'?washText(c):g==='inspect'?'You mark the centre of '+title(s)+' with a little cross.':'You coil the line round your elbow and put the pegs away.')
    })
  }
  if(f.gpage==='inspect')inspect(c,add,b,s)
  if(f.gpage==='book')fieldBook(c,add,b,s)
  if(f.gpage==='rights'){rights(c,add,b,s);management(c,add,b,s)}
  if(f.gpage==='wash')wash(c,add)
}

const active=f=>f.lots[f.pan]
const grade=(c,id)=>noun(id)+' · '+raw[id].mass+' wash, '+raw[id].hard+' hard'+(magnet(id)?', magnetic':'')
export function washText(c){
  const f=c.f,a=active(f)
  if(!a)return 'No sorting trays. Break a mixed load at an outcrop with working rights.'
  return 'Tray '+(f.pan+1)+' of '+f.lots.length+' · '+ground[a.source].name+'\n'+Object.entries(a.lot).map(([id,n])=>n+' × '+grade(c,id)).join('\n')+'\nSplit into two trays or recover by hand. A single-grade tray with a single mineral can be tipped straight into your bag.'
}
function pop(f){f.lots.splice(f.pan,1);f.pan=Math.max(0,Math.min(f.pan,f.lots.length-1))}
// The rack can automate exactly the three tests available to a player.
// Equal fractions stay together in their original tray for backfill or hand sorting.
function runRack(c,add){
  const f=c.f,clean={},cuts=[]
  for(const tray of f.lots){
    const heaps=Object.groupBy(Object.keys(tray.lot),k=>[raw[k].mass,magnet(k),raw[k].hard<=4].join('/'))
    for(const ids of Object.values(heaps))if(ids.length===1){
      const k=ids[0]
      stack(clean,k,tray.lot[k])
      cuts.push([tray,k])
    }
  }
  const stock=Object.entries(clean).map(([k,n])=>n+' '+noun(k)).join(', ')
  add('screen','Run all trays over the rack',{group:'Concentrate',hours:0,
    hint:(stock?'Recover '+stock+'. ':'')+'Mineral mixtures with matching wash, magnetic and breaking tests stay in their trays.',
    disabled:cuts.length?'':'Only inseparable mixtures remain. Hand sort or backfill.'},()=>{
    for(const [tray,k] of cuts)delete tray.lot[k]
    for(const [k,n] of Object.entries(clean)){c.give(k,n);markFind(c,k)}
    f.batches+=cuts.length
    const current=active(f)
    f.lots=f.lots.filter(t=>Object.keys(t.lot).length)
    f.pan=Math.max(0,f.lots.indexOf(current))
    c.log('The boards shake out '+stock+'. '+(f.lots.length?'Still mixed · '+f.lots.length+' trays.':'All trays clear.'))
  })
}
export function wash(c,add){
  const f=c.f,a=active(f)
  if(c.at==='stoneWash'&&c.done('stone:sort')&&!c.has('stoneRack'))add('replaceRack','Replace the concentration rack',{group:'Recover',cost:{coin:10},hint:'Recover the screens, magnet and sorting boards.'},()=>{
    c.give('stoneRack');c.log('The mill hands find the ticket with your measurements. The new straps fit perfectly.')
  })
  if(!a)return
  if(c.has('stoneRack'))runRack(c,add)
  const all=Object.keys(a.lot)
  if(f.lots.length>1)for(const [i,x] of f.lots.entries())if(i!==f.pan)add('pan'+i,'Tray '+(i+1)+' · '+ground[x.source].name,{group:'Select tray',hours:0,hint:list(Object.keys(x.lot))},()=>{
    f.pan=i;c.log(washText(c))
  })
  function split(id,label,test,tool,story){
    const yes=all.filter(test),no=all.filter(k=>!test(k))
    if(!yes.length||!no.length)return
    const speed=Number(c.trait('focus')>=2||science(c)>=5||c.has('stoneRack'))
    add('split'+id,label,{group:'Concentrate',hours:1-speed,hint:'Lift '+list(yes)+'. Leave '+list(no)+'.',disabled:f.lots.length>=6?'Free a tray first':tool},()=>{
      const lot={}
      for(const k of yes){lot[k]=a.lot[k];delete a.lot[k]}
      f.lots.push({source:a.source,lot});f.pan=f.lots.length-1;c.log(story+' '+washText(c))
    })
  }
  if(all.length>1){
    for(const n of [...new Set(all.map(k=>raw[k].mass))])split('wash'+n,'Wash out grades '+n+' and up',k=>raw[k].mass>=n,'','You rock the shallow pan. The heaviest grains stay against the upstream lip.')
    split('mag','Lift magnetic grains',magnet,c.has('stoneMagnetite')||c.has('stoneRack')?'':'Keep a lodestone or a sorting rack','The dark grains stand on end before they come away.')
    split('dress','Break out soft inclusions',k=>raw[k].hard<=4,c.rank('craft')>=2||c.has('stoneRack')?'':'Craft 2 or a sorting rack','At a light pressure the softer material breaks out of the hard.')
  }
  function store(id,n){
    c.give(id,n);markFind(c,id);delete a.lot[id]
    if(!Object.keys(a.lot).length)pop(f)
    if(all.length===1){
      f.batches++
      if(f.batches===5){c.mark('sort','Five pure concentrates');c.give('stoneRack');c.log('The mill hands give you a set of close screens, a magnet and two sorting boards. You can now separate trays on the spot.')}
    }
  }
  for(const id of all){
    const n=a.lot[id]
    add('lift'+id,(all.length===1?'Tip out ':'Hand sort ')+n+' '+noun(id),{group:'Recover',hours:all.length===1?0:Math.max(1,all.length-Number(c.rank('craft')>=3)),hint:'Keep all '+n+' pieces.'},()=>{
      store(id,n);c.log('You wrap '+n+' '+noun(id)+' in rough paper and mark the place of origin.')
    })
  }
  if(all.length>1)add('bale','Sort everything by hand',{group:'Recover',hours:Math.max(2,all.length*2-Math.floor(c.rank('craft')/2)),hint:'Slow, full recovery. No pure trays credited.'},()=>{
    for(const id of all)store(id,a.lot[id])
    c.log('One heap for each ticket. You take home the entire load from '+ground[a.source].name+'.')
  })
  add('return','Backfill with this whole tray',{group:'Recover',disabled:!f.plots[a.source].damage?'No spoil to repair':'',hint:'Spend this tray to repair up to '+sum(Object.values(a.lot))+' spoil at its original site.'},()=>{
    const s=f.plots[a.source],n=sum(Object.values(a.lot))
    s.damage=Math.max(0,s.damage-n);pop(f)
    c.log('The carter takes your rejects back to the tip and packs them into the scar at the foot of the bank.')
  })
}
