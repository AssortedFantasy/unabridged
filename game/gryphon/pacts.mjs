import {label} from './map.mjs'
import {charts} from './charts.mjs'

export const pacts={
  FM:['The arrears of childhood','The mill has finally spun Berwin’s back years. His daughter Doff is here with a pair of very sharp scissors.'],
  BM:['The long white room','The men in the bleaching sheds have been working since before the Reversal. Somebody padlocked the sluice on a day when the lye was up.'],
  VM:['An unfinished suit','A tailor called Small May has made a terrible mistake in the matter of a wedding.'],
  FW:['A body in the bell','Three founders come back from Wake with the same bag of stolen bronze. The bench has sent for you.'],
  BW:['The drowned gallery','The weight of Brine has punched through the roof of the burial vaults. There are mourners trapped under the water.'],
  VW:['Last dance','A widow has put on her best red boots. Her husband wants one last dance.'],
  FG:[charts.FG.name,charts.FG.intro],BG:[charts.BG.name,charts.BG.intro],VG:[charts.VG.name,charts.VG.intro]
}
export function sign(c,id,story=''){
  const f=c.f
  if(f.signed[id])return
  f.signed[id]=true;f.hearing=null
  c.mark('charter'+id,label(id)+' signed a charter')
  c.xp(id[1]==='W'?'heart':'lore',2)
  c.log((story?story+'\n\n':'')+label(id)+' signs. The road can be made again at any time.')
}
const years=[7,11,20]
const smiths=['Hob','Penn','Folly']
const bathers=['the torchbearers','the stonecutters','the family','the gravediggers']
function startDive(c){
  const f=c.f
  // One step costs one air plus one for each pair of rescued parties aboard.
  const air=16+(c.trait('haul')>=2||c.state.bag.kiteHarness?3:0)+(f.brine==='pardon'?2:0)
  f.hearing={id:'BW',air,z:0,speed:0,picked:[],trip:true}
}
export function begin(c,id){
  const h=c.f.hearing={id}
  if(id==='FM')h.pieces=[]
  if(id==='BM'){h.left=1;h.right=2}
  if(id==='FW'){h.start=c.rand(3);h.errors=0;h.tests=[]}
  c.log(pacts[id][1])
}
const allot=(h,who)=>h.pieces.reduce((s,w,i)=>s+(w===who?years[i]:0),0)
const age=h=>7+allot(h,'boy')
const depth=i=>(i+1)*2
const airCost=h=>1+Math.floor(h.picked.length/2)
const bells=i=>smiths.filter((_,j)=>i!==j).join(' and ')
const reading=(h,i)=>bells(i)+((h.start+1)%3===i?' · clear tone':' · dull tone')
export function hearing(c) {
  const f=c.f,h=f.hearing
  const lines=[label(h.id)+' · '+pacts[h.id][0]]
  switch(h.id){
    case 'FM':lines.push('Berwin has lived 45 years and looks seven. His body can take its missing years in three lengths, or his daughter can cut them for other uses.',
      'Age '+age(h)+' · King’s rest '+allot(h,'king')+' · Orchard '+allot(h,'wood'),
      years[h.pieces.length]?'Next length · '+years[h.pieces.length]+' years.':'The cloth is pinned. Check before you cut.');break
    case 'BM':lines.push('The wardens drew three teeth on each sluice. Raise both to 3 at once. Both wrap from 3 to 0. The west crank winds both by one. The east winds its own by two and lets the west fall one.',
      'West '+h.left+' · East '+h.right+'. The gears are dry. An oiler could turn them separately.');break
    case 'VM':lines.push('Small May’s bridegroom coat swore a binding vow on his behalf. It can walk and it is looking for a body. A marriage renounced by both parties would reduce it to harmless wool.',
      f.captive?'Dame Hester waits with her hands folded.':'The empty sleeve of a red riding habit hangs from a nail.');break
    case 'FW':lines.push('One founder is alive and must go back to Feast. The dead can put their hands through a sounding bell without damping it. A living hand dulls the note. Try the brothers in pairs.',
      ...(h.tests||[]).map(i=>reading(h,i)),
      h.errors?'You have already sent a dead man to Feast.':'The bailiff offers a gem for a correct first judgment.');break
    case 'BW':lines.push(h.trip?'Depth '+h.z+' · Speed '+h.speed+' (positive sinks) · Air '+h.air+' · Next move costs '+airCost(h)+'.':'Ride an inverted bell down and back. Start with 16 air, +3 for haul 2 or a Loft harness, +2 for sending the gaoler away on horseback.',
      'Stop exactly at depths 2, 4, 6 and 8 to collect the parties. Pick up at least two and come back to zero. More passengers cost air. A failed dive loses no one.',
      h.trip?'Aboard · '+(h.picked.map(i=>bathers[i]).join(', ')||'nobody'):'');break
    case 'VW':lines.push('He is a big man in a blue coat with a dandelion in the buttonhole. She looks past his shoulder at the men and women on the other bank.',
      '“If I untie my boots I’ll walk with him until morning. I’ll take the road he takes. If you know how to lead, you can keep us here.”');break
  }
  return lines.filter(Boolean).join('\n')
}

function birthdays(c,add,h){
  const f=c.f
  if(h.pieces.length<3)for(const [key,title,hint] of [
    ['boy','Restore Berwin','Age 18 lets him take the throne. At 30 he can train other riders too.'],
    ['king','Give his father sleep','Every length adds one leap in the last battle.'],
    ['wood','Grow the orchard','One royal bolt of silk per length at the first harvest.']
  ])add(key,title,{hours:0,hint},()=>{
    h.pieces.push(key)
    c.log(key==='boy'?'Doff holds the cloth up against him. “Stand still, Dad.”':key==='king'?'On the horizon an eyelid begins to droop.':'Apple scent comes up through the floor.')
  })
  if(h.pieces.length)add('unpin','Unpin a length',{hours:0},()=>{h.pieces.pop();c.log('Doff takes the pins out with her teeth.')})
  if(h.pieces.length===3)add('sew','Cut the years',{hint:'Permanent. Berwin will be '+age(h)+'.'},()=>{
    f.age=age(h);f.naps=h.pieces.filter(k=>k==='king').length
    const n=h.pieces.filter(k=>k==='wood').length
    if(n)c.give('gryphonBolt',n)
    sign(c,h.id,(f.age>=30?'A man with crow’s feet puts a hand on his daughter’s cheek. “All this time,” he says. “You’ve been looking after me.”':f.age>=18?'They could pass for brother and sister. Doff picks a red hair off his tunic and asks whether he’s eaten.':'Doff sets her father up on the workbench and sits beside him with her feet dangling. “You’ll grow the usual way now. I’ll wait.”')+(n?' They send you the first harvest in silk.':''))
  })
}

function bleaching(c,add,h){
  for(const [id,name,a,b] of [['left','Turn the west crank',1,1],['right','Turn the east crank',-1,2]]){
    const x=(h.left+a+4)%4,y=(h.right+b)%4
    add(id,name,{hours:0,hint:'West '+x+' · East '+y},()=>{
      h.left=x;h.right=y
      if(x===3&&y===3){
        c.give('salt',3);sign(c,h.id,'The gates rise together. In a river of winter coats the bleachers walk out, holding hands. It takes the better part of a day to get the salt out of their eyes.')
      }else c.log('The sluice boards shiver. A long ribbon of foam runs down your wrist.')
    })
  }
  add('oil','Free the clutch',{cost:c.rank('craft')>=3?{}:{oil:1},hint:'Open both gates slowly and save a bolt. Craft 3 saves the oil.'},()=>{
    c.give('gryphonBolt');sign(c,h.id,'Before they leave, the bleachers give you a bolt of white cloth. The last man through the door takes a great iron hammer to the gears.')
  })
}
function dive(c,add,h){
  if(!h.trip){
    add('lower','Climb into the bell',{},()=>{startDive(c);c.log('The hand that reaches up from the lake to guide you down is green with weeds.')})
    return
  }
  const i=bathers.findIndex((_,j)=>depth(j)===h.z)
  if(i>=0&&!h.picked.includes(i))add('take','Take '+bathers[i],{hours:0,hint:'At two parties each move costs 2. At four it costs 3.'},()=>{
    h.picked.push(i);c.log('Wet faces come up under the skirt of the bell. Somebody makes room.')
  })
  if(!h.z&&h.picked.length>=2)add('land','End the dive · '+h.picked.length+' parties',{hint:'Keep this result. Each rescue earns 3 coin. All four give a charm.'},()=>{
    c.f.parties=h.picked.length;c.give('coin',h.picked.length*3)
    if(h.picked.length===4)c.give('gryphonPearl')
    sign(c,h.id,h.picked.length===4?'They give you one pearl from the shroud. Across the lake you hear a cheer, faint and thin. The dead are glad to see the backs of you.':'The first people out volunteer to make the second trip. You pass the bell to them.')
  })
  for(const [id,title,d] of [['sink','Take ballast',1],['even','Coast',0],['rise','Blow ballast',-1],['haul','Haul on the rope',-2]]){
    const speed=Math.max(-3,Math.min(3,h.speed+d)),z=Math.max(0,Math.min(8,h.z+speed)),left=h.air-airCost(h)
    if(z===h.z&&(!h.speed||speed===h.speed))continue
    add(id,title,{hint:'Depth '+z+' · Air '+Math.max(0,left)+(left<0||!left&&z?' · forced up':'')},()=>{
      if(left<0||!left&&z){c.f.hearing={id:h.id};c.log('Your pilot tears the cork from the emergency flask. White bubbles fill the vault. Try again.');return}
      h.air=left;h.speed=z===8||z===0?0:speed;h.z=z
      c.log(z===0?'Daylight! The vaulted roof is blue again.':z===8?'The bell settles gently on the paving stones.':'A school of silver fish swims out through the gallery windows.')
    })
  }
  add('surface','Start a fresh dive',{hours:0},()=>{startDive(c);c.log('A new air bag goes into the crown of the bell.')})
}
export function hearingActions(c,add,open){
  const f=c.f,h=f.hearing
  if(h.id==='FM')birthdays(c,add,h)
  if(h.id==='BM')bleaching(c,add,h)
  if(h.id==='BW')dive(c,add,h)
  if(h.id==='VM'){
    open(c,add,'VM')
    if(f.captive&&f.heard)add('refuse','Give them the same pen',{hint:'Renounce the marriage together. Keep the coat.'},()=>{
      f.freed=true;c.give('gryphonCoat')
      sign(c,h.id,'Hester crosses out her name. Small May crosses out his. After a little thought they cross out the word “forever” and go down to the well for a drink.')
    })
    if(!f.captive&&f.heard&&f.signed.VW)add('ghost','Send a runner after Hester',{hint:'Have the dead write their own answer.'},()=>{
      f.freed=true;c.give('gryphonCoat');sign(c,h.id,'It comes back in a familiar stiff hand. “No.” The coat crumples like a sail in a dead calm.')
    })
  }
  if(h.id==='FW')for(const [i,name] of smiths.entries()){
    if(!h.tests?.includes(i))add('tone'+i,'Test '+bells(i),{group:'The great bell'},()=>{
      h.tests??=[]
      h.tests.push(i)
      c.log(reading(h,i)+'. '+[
        'Hob, left to himself, begins very quietly to sing the second part.',
        'Penn runs a finger along the edge of his collar. The other two have collars cut from the same bolt.',
        'Folly turns his back. There is a patch on his coat in the shape of a bird.'
      ][i])
    })
    add('blame'+i,'Send '+name+' home',{group:'Judgment',hint:'A mistake costs the gem.'},()=>{
    if(i!==(h.start+1)%3){
      h.errors++;c.log('The founder walks straight through the bailiff. One of the dead.');return
    }
    f.judge=!h.errors
    if(f.judge)c.give('gem')
    sign(c,h.id,name+' takes a long, shuddering breath. “I couldn’t bear to be without them.” The other two spread out their hands. For the first time you see that they are all holding the bag together.'+(f.judge?' The bailiff pays you a stone.':''))
    })
  }
  if(h.id==='VW'){
    add('walk','Let the widow go with him',{hint:'A road for the dead. Hester can answer letters from Wake.'},()=>{
      f.dance='walk';sign(c,h.id,'A young man in the crowd starts to cry. She hands him her red boots. “I’ll want these back, mind.” They make a figure of eight and vanish between the turns.')
    })
    add('lead','Lead the dance yourself',{hint:'Keep the widow here. Hester can still answer. Heart 3, a Crooked spur or a free lesson.',disabled:c.rank('heart')>=3||c.has('gryphonSpur')||h.lesson?'':'Learn the steps.'},()=>{
      f.dance='lead';sign(c,h.id,'The tune comes round to the beginning. Her husband lets go before the beat and goes on by himself. All winter she sends you apples wrapped in paper with the steps drawn on.')
    })
    if(!h.lesson)add('steps','Learn the widow’s steps',{},()=>{h.lesson=true;c.log('Heel and toe and round you go. Her boots are old enough to do it by themselves.')})
  }
  add('leave','Adjourn without signing',{hours:0,hint:'Start this charter again later.'},()=>{f.hearing=null;c.log('They leave a space for the two seals.')})
}
