import {wards,works,ranks,armyCard,send,clear,hurt,board,sights,instructions,countFalls,resolve} from './wall.mjs'
import {whistle} from './partners.mjs'
const waves=[
  ['ram','stone','pike'],
  ['wing','sap','ox'],
  ['sap','pike','stone'],
  ['stone','ram','wing'],
  ['ox','wing','sap'],
  ['pike','stone','ram'],
  ['stone','pike','wing'],
]
const cries=[
  'The great herons come over the hill breast to breast. Behind them the sun breaks like a yolk. On the back of each sits a rider having considerable trouble keeping a lance upright.',
  'All the little trees below the orchard stand up. Under each one is a soldier with a pick.',
  'Above you, the king of Glory takes the field in his gold armour. Two men wheel his chair up to a window.',
  'Bron has made a batch of loaves with the handles baked right in, to hang from a belt. You can smell them from the wall.',
  'A woman with a long black braid goes by with her feet in the claws of a heron, firing up into the battlements. The Queen of Birds.',
  'The whole army falls still to listen. From very deep in the earth comes the familiar sound of a man clearing his throat.',
  'Glory rises a good six inches straight up. The bronze shoes on the high altar start walking on the spot.'
]
const people=['Bron the baker','Fen at the organ','Little Odo']
const aid=['Raising a wall adds 3 instead of 2.','An extra point of life allowed for quarter.','Sorties deal 4 instead of 3.']
const safe=f=>f.lines.map((l,i)=>l.saved?wards[i]+' away':l.lost?wards[i]+' trapped':wards[i]+' on duty').join(' · ')
const active=(f,i)=>!f.lines[i].saved&&!f.lines[i].lost
function north(f){
  return waves[f.turn].map((k,i)=>wards[i]+' '+ranks[k][0]).join(' · ')
}
function deploy(c){
  const f=c.f
  waves[f.turn-1].forEach((k,i)=>{
    const j=f.lines[i].lost?f.lines.findIndex(x=>!x.lost):i
    send(f.lines[j],k,f.turn>=6?1:3)
  })
  c.log(cries[f.turn-1])
}
export function scene(c){
  const f=c.f
  if(!f.phase)return 'A rider in white has shot a message through the chapel window. “Seven bells to pull down the crown of Glory. At the eighth your hill will stand.” The old king offers you his sword with both hands. “Stranger, I have twenty thousand people here. Take the wall.”'
  if(f.phase==='rig')return 'Fit one work on each ward. Selecting a mounted work swaps the two. All fire every bell. Lose two wards and the Heron Queen gets in. Only the bell moves the battle.\n\n'+f.lines.map((l,i)=>(i===f.eye?'› ':'')+wards[i]+' • '+works[l.work].join(' — ')+(l.work==='sling'?' Aim '+l.range+'.':'')).join('\n')+'\n\nFirst line, range 3 • '+north(f)
  const out=f.phase==='out'
  return (out?'Stride '+f.turn+' • take two wards to board. '+risks(f):'Bell '+f.turn+'/7 • hold two. '+safe(f)+' • '+f.stock+' loads of stone.')+
    '\n'+f.left+(f.left===1?' order':' orders')+' • life at range now → after the bell. Works shoot first. Then troops close toward 0 and strike.\n\n'+board(f,out)+
    (out?'\n\nYour reserves • '+(f.prison.map(k=>ranks[k][0]).join(', ')||'none')+'. One new column per ward per stride. Prisoners exempt.'+(f.lines.some(l=>l.guard)?' A guard absorbs one whole hit.':''):
      '\n\nQuarter given '+f.prison.length+(f.prison.length>=3?' • truce available.':'/3.')+(f.turn<7?' Next at '+(f.turn>=5?1:3)+' • '+north(f)+(countFalls(f.lines)?'. Fallen routes turn to the first standing ward.':''):' Last charge.'))+
    (out&&f.lines.some(l=>l.trapped&&!l.lost)?'\nCellar lifts • '+f.stock+' loads of stone. Rig before breaching.':'')
}
const risks=f=>['Rye ford','Bell foundry'].map((name,i)=>name+' '+(f.warn[i]||('at stride '+[5,8][i]))).join(' · ')
function order(c,add){
  return (id,label,hint,effect,disabled='',opts={})=>{
    const f=c.f
    if(!f.left)return
    add(id,label,{hours:0,group:'Orders • '+wards[f.eye],hint,disabled,...opts},()=>{f.left--;effect()})
  }
}
function wake(c,truce){
  const f=c.f,n=countFalls(f.lines)
  f.fall=n
  f.truce=truce
  const result=truce?'Raised a white feather above Glory':n>=2?'Saw the Heron Queen enter Glory':n?'Held the castle of Glory':'Kept all three wards of Glory'
  c.mark(truce?'parley':n>=2?'fallen':n?'held':'whole',result)
  c.log((truce?'Your prisoners bring their queen to the table. She has left her sword stuck in the orchard.':n>=2?'The queen rides into the chapel with six hundred lances behind her.':'The queen blows the long recall. The king leans from his chair to salute you.')+
    ' And then there is no hill.\n\nThere is a man. He is getting up off his knees. The castle sits upon his head like a crown. He pulls a beard of firs free of his belt and steps across the valley. Every iron thing in Glory rings to the tread, even the nails in your boots. You walk straight over the parapet.\n\nThe queen catches you on the saddle behind her. “The old kings gave him a road to march. There are towns on it now.”')
  for(const l of f.lines){
    l.trapped=l.lost&&!l.saved
    l.guard=!truce&&!l.lost&&!l.saved
    l.wall=l.lost?1:l.wall
    l.lost=false
    l.army=[]
    l.quiet=false
  }
  Object.assign(f,{phase:'out',turn:1,left:2,eye:0})
  c.log('The empty suits of armour man your own engines. Everything you left intact works against you. Breached walls have one last bar.'+(truce?' The queen knows the countersign to send away the guards.':' A guard at each standing, occupied ward will block the first blow.')+' Take two wards and board. The third will give you finer control of his feet. Warn the valley before he reaches it, or take command in time.')
  if(f.lines.some(l=>l.trapped))c.log('There are hands at the coal holes. The people who bolted themselves in are still under the floors.'+(f.stock?' “Those baskets take a load of stone,” says the queen. “Can we get a company under there to work the brake?”':' The lift baskets hang empty. All your stone went into the walls.'))
}
function inside(c,add){
  const f=c.f,i=f.eye,l=f.lines[i],act=order(c,add)
  const t=l.army[0]
  if(!l.saved)act('save','Send '+people[i]+' down','Evacuate this ward. Lose its aid now, gain a guide who can silence this work later. '+aid[i],()=>{
    l.saved=true
    c.log(['A hundred floury coats strung on a line down the cliff, like washing. Bron goes last of all, the yeast in a jar inside his coat.','Fen leaves a flagstone on the low C to give us courage and goes down backwards, still conducting.','The youngest birds have to be persuaded out with strips of raw liver. Odo has to be persuaded to follow them.'][i])
  })
  if(t){
    const hit=Math.max(1,4-c.trait('guard')-Number(c.rank('blade')>=3))
    const power=active(f,2)?4:3
    act('ride','Sally against '+ranks[t.k][0],power+' damage to the nearest for '+hit+' health.',()=>{
      c.hurt(hit);hurt(t,power);clear(l)
      c.log(t.hp>0?'You spike a wheel and fall back through a rain of white shafts. '+t.hp+' life left.':'A sudden rush of horses. By the time the archers on the ridge find the range you are inside again. The column is broken.')
    },c.hp<=hit?'Recover first.':'')
    const life=1+Number(active(f,1))+Number(c.wears('fireBell')||c.done('host:peace')||c.rank('heart')>=4)
    act('spare','Offer quarter to '+ranks[t.k][0],'Recruit the nearest at '+life+' life or less. Three companies can call a truce. A Stoke bell, peace at the muster or Heart 4 helps.',()=>{
      f.prison.push(l.army.shift().k)
      c.log(['First one small hand up. Then a blue scrap of linen. You open the wicket.','A woman passing in hands you a comb of horn and asks you to finish her braid. Neither hand will close.','The officers ask to speak with their queen. They swear she will come.'][Math.min(f.prison.length-1,2)])
    },t.hp>life?'Still at '+t.hp+' life.':'')
  }
  const extra=2+Number(active(f,0)||c.wears('fireSledge'))
  if(l.wall<6)act('repair','Raise the curtain','One load for +'+extra+' wall, up to 6. A Stoke sledge can replace Bron.',()=>{
    f.stock--;l.wall=Math.min(6,l.wall+extra);c.log('Mortar like hot butter. The curtain stands at '+l.wall+'.')
  },!f.stock?'No stone left.':'')
  if(!l.pit)act('dig','Dig a wolf pit','First ground troop reaching range 1 or closer takes 3 and skips its blow. Survives into the next siege if unused.',()=>{
    l.pit=true;c.log('Old straw, a skin of snow. Nobody coming uphill could see the join.')
  })
}
function outside(c,add){
  const f=c.f,l=f.lines[f.eye],act=order(c,add)
  if(!l.lost){
    if(l.trapped&&!l.lift)act('lift','Rig the cellar lift for '+people[f.eye],
      'Spend one load of stone. The first surviving ground column at range 1 or closer leaves the fight to evacuate this ward. Gain a guide. Rescue by the charge that breaches the wall.',()=>{
        f.stock--;l.lift=true
        c.log('You tip a cartload of rubble into the basket. The rope draws tight. Down below, somebody strikes the pipe twice.')
      },f.stock?'':'No stone left.',{group:'Cellars'})
    const launch=(k,d)=>{
      send(l,k,d)
      c.log(ranks[k][0]+' to '+wards[f.eye]+', range '+d+'. '+armyCard(k))
    }
    if(l.sent!==f.turn)for(const k of Object.keys(ranks))act('send'+k,'Send '+ranks[k][0],'Starts at 3. '+armyCard(k),()=>{
      l.sent=f.turn;launch(k,3)
    })
    for(const k of new Set(f.prison))act('free'+k,'Release '+ranks[k][0],'Old prisoners know the paths to range 1. '+armyCard(k),()=>{
      f.prison.splice(f.prison.indexOf(k),1);launch(k,1)
    },'',{group:'Old allies'})
    if(!l.quiet){
      const guide=l.saved||f.truce||c.wears('fireBell')||c.wears('hostPennon')||c.rank('guile')>=4
      act('silence','Call the armour off duty','Silence this work for one bell. Free of supplies with evacuees here, truce, Guile 4, Stoke bell or King’s pennon.',()=>{
        l.quiet=true;c.log('A hundred empty helmets turn away from the field to listen.')
      },'',{cost:guide?{}:{oil:1},group:'Ruses'})
    }
    if(l.pit)act('bridge','Bridge the wolf pit','Remove the ditch before the attack.',()=>{l.pit=false;c.log('Two orchard gates laid over the hole.')},'',{group:'Ruses'})
  }
  const [oven,church,mews]=f.lines
  if(oven.lost&&!oven.spent&&f.lines.some(x=>!x.lost&&x.guard))act('flour','Fire the flour chute','Blow flour into every remaining helmet. Strip all guards.',()=>{
    oven.spent=true
    for(const x of f.lines)x.guard=false
    c.log('A great sneeze of white dust. One by one the soldiers in the gallery remove their heads and tip the flour out. Nobody puts a head back on.')
  },'',{group:'Captured works'})
  if(church.lost&&!church.spent&&f.lines.some(x=>!x.lost))act('tocsin','Ring the office of sleep','Once. Silence all standing works this stride.',()=>{
    church.spent=true
    for(const x of f.lines)if(!x.lost)x.quiet=true
    c.log('Three falling notes. The engines fold up like the wings of enormous moths.')
  },'',{group:'Captured works'})
  if(mews.lost&&!mews.spent&&f.warn.includes(''))act('flock','Loose the whole flight','Warn every remaining settlement at once.',()=>{
    mews.spent=true;f.warn=f.warn.map(v=>v||'warned')
    c.log('A hundred shadowy crosses run down the road before the mountain. Every window opens.')
  },'',{group:'Captured works'})
  f.warn.forEach((v,i)=>{
    if(!v)act('warn'+i,'Fly to '+['Rye ford','the bell foundry'][i],'Get everyone clear before stride '+[5,8][i]+'.',()=>{
      f.warn[i]='warned'
      c.log(i?'The bell founders lead their deaf horses out two by two. They drive a single grateful note out of every bell they pass.':'You cut every ferry free. The ford goes downstream, flags flying.')
    },'',{group:'Valley'})
  })
}
export function siege(c,add){
  const f=c.f
  if(!f.phase){
    add('take','Take the wall',{hint:'Choose engines first. Only ringing a bell advances the siege. You can always leave.'},()=>{
      f.phase='rig'
      c.log('A page puts a small brass model of the castle in your lap. It sits on a velvet cushion. The cushion has ears.')
    })
    return
  }
  const out=f.phase==='out'
  sights(c,add,out);instructions(c,add)
  if(f.phase==='rig'){
    const l=f.lines[f.eye]
    for(const [k,[name,desc]] of Object.entries(works)){
      if(k===l.work)continue
      const other=f.lines.find(x=>x.work===k)
      add('fit'+k,'Mount '+name,{hours:0,group:'Works • '+wards[f.eye],hint:desc+(other?' Swap with '+wards[f.lines.indexOf(other)]+'.':'')},()=>{
        if(other)other.work=l.work
        l.work=k;c.log(name+' • '+desc)
      })
    }
    add('begin','Lower the portcullis',{hint:'Lock in your works for seven bells. Two orders each. Siege veterans get extra stone.'},()=>{
      Object.assign(f,{phase:'in',turn:1,left:2,stock:c.past==='siege'?5:3})
      deploy(c)
    })
    return
  }
  if(out&&countFalls(f.lines)>=2)add('board','Climb to the crown',{hint:'Stop the siege. Any valley folk still ahead escape. The third ward is optional.'},()=>{
    f.phase='walk'
    c.mark('crown','Boarded the marching castle')
    c.log('You come up through the trap on the high altar. Before you the old king is holding both his feet off the floor, weeping with the effort. “Help me,” he says. “I only meant to bow to you.”')
  })
  if(!out&&f.prison.length>=3)add('peace','Meet the Queen of Birds',{hint:'End this siege immediately by truce. All three works stay as they are.'},()=>wake(c,true))
  if(countFalls(f.lines)<3)add('bell',out?'Sound the charge':'Ring bell '+f.turn,{hours:2,hint:'Resolve the arrows shown. Any unused orders expire.'},()=>{
    const below=f.lines.map(l=>l.trapped)
    const fallen=resolve(f.lines)
    if(out)for(const [i,l] of f.lines.entries())if(below[i]){
      if(!l.trapped)c.log([
        'The basket comes up white with flour. Bron is last out, holding a mixing bowl against his belly. Under it, fast asleep, is a baby.',
        'They haul Fen up by the armpits. He has given away every stitch to the people shivering below. The queen lends him her coat.',
        'A little hand wedges the brake open for the last cage. The queen has to shout down the hole three times before Odo remembers to get in.'
      ][i]+' '+people[i]+' can guide you past the '+wards[i]+' work.')
      else if(l.lost)c.log(wards[i]+' • The ropes part. The cellars slide away into the water, windows still lit.')
    }
    for(const j of fallen)c.log(wards[j]+(out?' • One small white feather on the battlement. A hundred more come up behind it.':f.lines[j].saved?' • The riders enter empty streets.':' • The riders come pouring through. The people bolt the doors of the cellars from within.'))
    if(!fallen.length)c.log(out?'The mountain takes another stride. A river briefly loses its course.':'The stones stop falling. Still your flag.')
    if(!out&&(f.turn===7||countFalls(f.lines)>=2)){wake(c,false);return}
    if(out)[5,8].forEach((step,i)=>{
      if(f.turn===step&&!f.warn[i]){
        f.warn[i]='buried'
        c.log(i?'A heel comes down on the foundry. The whole valley sings.':'You see people trying to get a ferry off its mooring. Then only the bend of the river and a deep shining pool.')
      }
    })
    if(f.lines[f.eye].lost&&countFalls(f.lines)<3)f.eye=f.lines.findIndex(l=>!l.lost)
    f.turn++;f.left=2
    if(!out)deploy(c)
  })
  whistle(c,add,out)
  if(out)outside(c,add)
  else inside(c,add)
}
