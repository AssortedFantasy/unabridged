// Country-scale physic. No time pressure outside pours. A practice overwrites
// neither a settlement nor a loaded patient while the player is away.
// Deeds :map0..7, :nightmilk, :inside/:door. The field circuit is opt-in
// via brewChart. A third party can read f.country.ways[i] (null, 0 or 1).
import {signs,signsOf,draws,next,families,saltId} from './signs.mjs'
import {lands} from './lands.mjs'
import {product} from './bench.mjs'
import {original,districts,fresh,pair,path,nature,label,levels,simulate,done,failed,rules,familyHelp} from './sluice.mjs'

export const chartItems={
  brewChart:{name:'Map on a spoon',slot:'offhand',tags:'silver tool',traits:{assay:2,lore:1},desc:'Equip to call on the countries you treated under Blue Pottle. Look in the map room for the rounds.'},
  brewBorder:{name:'Inch of frontier',tags:'glass blue material',value:6,desc:'A line of blue glass, warm at one end. Spend on the map room’s double boiler or bring to the Goose Witches.'},
  brewSurge:{name:'Physician’s sleeves',slot:'body',tags:'cloth linen garment',traits:{assay:2,craft:2,heart:2},desc:'Under a strong glass you can see life on both sides of the seam.'}
}
export const countryState=()=>({
  signed:false,kit:[...original],copies:[],editing:-1,ways:Array(8).fill(null),best:Array(8).fill(-1),
  days:Array(8).fill(0),game:null,screen:'',wet:null,first:-1,second:-1,order:null
})
const state=c=>c.f.country
const active=(s,i)=>s.ways[i]!==null
const count=s=>s.ways.slice(0,6).filter(x=>x!==null).length
const named=(c,k)=>c.item(k).name
const tape=b=>districts[b.id].pulses
const fill=c=>2+Number(!!c.f.fitted.brewHearth)+Number(!!c.f.child.road)+Number(!!c.state.bag.covenFeather)+Number(c.done('brew:papers'))
const signAt=i=>i%6
const medical=(s,i)=>lands[i].ways[s.ways[i]]
const known=(c,i,j)=>original[i]===j||c.f.book[''+i+j]||state(c).copies.includes(''+i+j)
const options=['strain','wall','reverse']
const accents={
  strain:['Strain','Clean everything lifted. No residue passes to the outlet.'],
  wall:['Dam','Stop the incoming tide at this pour’s outlet.'],
  reverse:['Reverse','Use the pipes backwards this turn.']
}
const award=(c,i,j)=>{
  const [, , ,drug,material]=lands[i].ways[j]
  return 'House call · '+named(c,drug)+' here or carry '+named(c,material)+' back to the map room. Boiler marrow moves '+(j?'backwards':'forwards')+'.'
}
const table=(q,i)=>signs[i]+' '+q[i]+'/5'
const current=b=>tape(b)[b.t]
const pourName=(b,kit,k)=>label(pair(b,kit,k))+(pair(b,kit,k)[0]===b.last||b.pet===4?' · link':'')
const motions=[
  ['Grow','Block one incoming point at each sign.'],
  ['Bite','Eat up to three at the inlet before pouring.'],
  ['Burn','Burn three in the hottest dish after pouring. Ties start at Root.'],
  ['Dart','Aim each unblocked point at the coolest dish. Ties start at Shell.'],
  ['Read','Count this pour as a link and recover one ink.'],
  ['Fold','Erase up to three spill, including this tide’s excess.']
]
const changeText=x=>x>0?'spill '+x:x<0?'recover '+(-x)+' spill':'no new spill'
const clever=b=>!b.spill&&b.links>=3
const extra=b=>b.spill<=1&&b.q[signAt(b.id)]<=3
function ready(c,i){
  const s=state(c)
  if(i===6)return c.done('coven:bird')&&!!c.items.covenPin
  if(i===7)return count(s)===6
  return count(s)>=[0,0,1,1,2,3][i]
}
export function clinicNote(c){
  const s=state(c)
  if(!s.signed)return ''
  if(s.game)return 'At the map room of Blue Pottle · '+lands[s.game.id].title+', '+s.game.t+'/'+tape(s.game).length+' tides.'
  return count(s)+'/6 countries treated. '+(!s.ways.some(x=>x!==null)?'Visit the map room at Blue Pottle.':'Equip Map on a spoon to call at '+lands.flatMap((d,i)=>active(s,i)&&ready(c,i)?[c.place(d.at).name]:[]).join(', ')+'.')+(s.order?' '+steam(c):'')+(s.wet?.end>c.hour?' Districts on the spoon · '+(s.wet.end-c.hour)+'h.':'')
}
export function clinicScene(c){
  const s=state(c),b=s.game
  if(!s.signed)return 'A tiny forest in a tray, the trees as fine as the hair in a paintbrush. “Mally,” says the woman holding the tray. “Physician to large bodies. That one’s Hartwood. It has a complaint.”'
  if(s.screen==='pipes'){
    const i=s.editing
    return i<0?'One pipe for each sign. Change the outlet by firing a pair at the Marriage Still or copying a sample here. All changes are free to undo.\n'+s.kit.map((j,k)=>label([k,j])).join('\n'):
      'Changing '+label([i,s.kit[i]])+'. Firing '+signs[i]+' first and the chosen outlet second adds that pipe to the cabinet.'
  }
  if(s.screen==='fold')return foldScene(c)
  if(!b)return count(s)+'/6 country visits. Mally fills your pen with '+fill(c)+' ink for each visit. Your new pipes come from the Marriage Still.\n'+s.kit.map((j,i)=>path([i,j])).join(' · ')
  const d=lands[b.id]
  if(failed(b))return 'Four points spilled over the rim. Mally tips the model back into its box. “Good thing that was the little one.” Undo or start afresh.'
  if(done(b))return [d.title+' · '+b.spill+' spilled · '+b.links+' links.',levels(b.q),d.turn,active(s,b.id)?'Already settled. Practice can still improve your record.':''].filter(Boolean).join('\n')
  return [
    d.title+' · tide '+(b.t+1)+'/'+tape(b).length+' · spill '+b.spill+'/4 · '+b.ink+' ink'+(b.accent?' · '+accents[b.accent][0]:'')+'.',
    levels(b.q),
    'Incoming · '+current(b).map(x=>signs[x]).join(' + ')+'. '+rules[b.id],
    b.pet>=0?c.f.child.name+' · '+motions[b.pet][0]+'. '+motions[b.pet][1]:'',
    b.last<0?'Lift stain before the tide. Up to 5 fits per dish. Four excess points in total ruin the model.':'Link from '+signs[b.last]+' for an extra lift and clean. '+b.links+' links.',
    'For the second settlement, finish with at most 1 spill and '+signs[signAt(b.id)]+' at 3 or less.'
  ].join('\n')
}
function pipes(c,add){
  const s=state(c),i=s.editing
  if(i<0){
    s.kit.forEach((j,k)=>add('inlet'+k,'Change '+path([k,j]),{hours:0,hint:familyHelp[nature([k,j])]},()=>{
      s.editing=k;c.log('The first sign stays put. Pick an outlet.')
    }))
    add('defaults','Fit the garden pipes',{hours:0,hint:'Restore all six original pipes. Keep your discoveries.'},()=>{
      s.kit=[...original];c.log('Six well-worn tubes, shaped after the six reagents in the garden.')
    })
    add('pipesDone','Close the pipe cabinet',{hours:0},()=>{s.screen='';c.log('The cabinet catches with a sigh.')})
    return
  }
  for(let j=0;j<6;j++){
    const have=known(c,i,j)
    const sample=Object.keys(c.state.bag).filter(k=>!c.wears(k)&&signsOf[k]?.[0]===i&&signsOf[k][1]===j)
      .sort((a,b)=>(c.item(a).value??100)-(c.item(b).value??100))[0]
    add('outlet'+j,(have?'Fit ':sample?'Copy '+named(c,sample)+' · ':'Learn ')+label([i,j]),{
      hours:0,hint:familyHelp[nature([i,j])]+(!have&&sample?' Consume this sample permanently.':''),
      cost:!have&&sample?{[sample]:1}:{},disabled:have||sample?'':'Fire the pair at the still.'
    },()=>{
      if(!have)s.copies.push(''+i+j)
      s.kit[i]=j;s.editing=-1;c.log('The new pipe runs '+path([i,j])+'.')
    })
  }
  add('backpipes','Keep this pipe',{hours:0},()=>{s.editing=-1;c.log('Nothing replaced.')})
}
function start(c,i){
  const s=state(c),d=lands[i]
  s.game=fresh(i,fill(c));c.log(d.speaker+' · '+d.intro)
  if(!count(s))c.log('Pour from a full dish towards an empty one. Read the predicted levels on each pipe. Keep the total spill under four until the end. A pipe needs one turn to cool. Spend ink to change a pour. You can undo all the way back.')
}
function settle(c,j){
  const s=state(c),b=s.game,i=b.id,d=lands[i],first=!active(s,i)
  s.game=null
  if(clever(b)&&s.best[i]<3){
    c.give('brewBorder');c.mark('link'+i,'A clean chain · '+d.title)
    c.log('Three or more links without a spill. The rim detaches in a strip of warm blue glass. You keep the inch of frontier.')
  }
  if(!b.spill)s.best[i]=Math.max(s.best[i],b.links)
  if(!first){c.log('The patient’s settlement stands. Mally puts your model away.');return}
  s.ways[i]=j
  c.log(d.ways[j][1])
  c.mark('map'+i,'Treated '+d.title);c.give('brewBorder');c.xp(j?'lore':'heart',3)
  if(!c.has('brewChart'))c.give('brewChart')
  c.log('A piece of the blue rim comes away. Equip Map on a spoon for daily calls at '+c.place(d.at).name+'. '+award(c,i,j))
  if(i===6){
    c.mark('nightmilk','Treated night milk')
    c.log('Mally asks if anyone has room for a seventh witch. She plays the spoons. Ask at Gander Pool.')
  }
  if(i===7){
    c.give('brewSurge');c.mark(j?'door':'inside',d.ways[j][0])
    c.log('You inherit Mally’s sleeves. '+(j?'No more borders are needed in the double boiler.':'Each finished order in the double boiler yields two doses.'))
  }
}
function therapy(c,add){
  const s=state(c),b=s.game,i=b.id,d=lands[i]
  if(!failed(b)&&!done(b)){
    for(let k=0;k<6;k++){
      const xy=pair(b,s.kit,k),r=simulate(b,s.kit,k),spill=r.spill-b.spill
      add('pipe'+k,pourName(b,s.kit,k),{
        hours:0,group:'Pour before the tide',hint:levels(r.q)+' · '+changeText(spill)+(failed(r)?' · model lost':'')+'. '+familyHelp[nature(xy)],
        disabled:b.used===k?'Cooling for this tide.':''
      },()=>{
        const {history,...last}=b
        s.game={...r,history:[...history,{...last,accent:'',pet:-1}]}
        c.log(path(xy)+' · '+levels(r.q)+' · '+changeText(spill)+'. '+(done(r)&&!failed(r)?'The last wave passes over the model.':''))
      })
    }
    const a=c.f.child
    if(a.road&&!b.helped)for(const m of new Set([a.body,a.mind,a.instinct,a.trait].filter(Number.isInteger))){
      add('doctor'+m,(b.pet===m?'Cancel · ':'')+motions[m][0],{
        hours:0,group:a.name+' · once per model',hint:motions[m][1]+' Works with ink.'
      },()=>{
        b.pet=b.pet===m?-1:m;c.log(b.pet<0?a.name+' settles in your lap.':a.name+' climbs onto the rim. '+motions[m][1])
      })
    }
    for(const a of options)add('accent'+a,(a===b.accent?'Cancel · ':'')+accents[a][0],{
      hours:0,group:'One ink on the next pour',hint:accents[a][1],disabled:!b.ink?'No more ink.':''
    },()=>{
      b.accent=b.accent===a?'':a;c.log(b.accent?accents[a][1]:'An ordinary pour.')
    })
    add('tides','Read the tide book',{hours:0},()=>{
      c.log(tape(b).slice(b.t).map((arr,t)=>(b.t+t+1)+'. '+arr.map(n=>signs[n]).join(' + ')).join('\n')+'\n'+rules[i])
    })
  }
  if(done(b)&&!failed(b)){
    if(active(s,i))add('finishMap','Record practice',{hours:0,hint:'The original country settlement stands.'},()=>settle(c,0))
    else d.ways.forEach(([text],j)=>add('settle'+j,text,{
      hours:1,hint:'Permanent. '+award(c,i,j)+(i===7?(j?' Free boiler crossings.':' Double boiler yield.'):''),
      disabled:j&&!extra(b)?'At most one spill and '+signs[signAt(i)]+' at 3 or less.':''
    },()=>settle(c,j)))
  }
  if(b.history.length)add('unpour','Undo a pour',{hours:0,group:'Model'},()=>{
    const last=b.history.pop();s.game={...last,history:b.history};c.log('The tide goes out again.')
  })
  add('againMap','Restart this model',{hours:0,group:'Model'},()=>start(c,i))
  add('abandonMap','Put away the model',{hours:0,group:'Model',hint:'Abandon this attempt. No effect on other settlements.'},()=>{
    s.game=null;c.log('Back to the shelves.')
  })
}
function book(c,add){
  add('examineMap','Ask Mally how to pour',{hours:0,group:'Apprenticeship'},()=>{
    c.log('“An illness in a country can be the size of a river. We treat it on the map first. Then, if you’re happy, I put the kettle on.”\n\nA pipe lifts up to three stain from the first dish, cleans one and sends the rest to the second. Follow the last outlet for a link. Lift and clean one more each. The same pipe cannot pour twice in a row. A pipe’s family changes the pour. Its hint predicts the result after the tide.')
    c.log(families.map((name,i)=>name+' · '+familyHelp[i]).join('\n'))
    c.log('After the tide each point over five spills out. Four spilled in all ruins the model. Three links and a clean finish without a single spill earn an extra frontier, once per country. You may practise later. Hearth, Beak’s completed papers, a travelling animal and a Farbank pinion add one ink each to a fresh model.')
  })
}
export function clinic(c,add){
  const s=state(c)
  if(!s.signed){
    add('maps','Take the little spoon',{hours:0,hint:'Treat countries on a model of the land. Free to practise. Time passes only on accepting a settlement.'},()=>{
      s.signed=true;c.log('Mally breathes on the bowl of the spoon. Down in Hartwood a mist gets up between the trees. “We can do worse than the illness, you know. We try it all out on the little one first.”')
    })
    return
  }
  if(s.screen==='pipes')return pipes(c,add)
  if(s.screen==='fold')return folding(c,add)
  book(c,add)
  if(s.game)return therapy(c,add)
  add('cabinet','Change the six pipes',{hours:0,group:'Apprenticeship'},()=>{s.screen='pipes';s.editing=-1;c.log('Each pipe is an ordered pair. Firing that marriage gives you the pattern. Some raw materials suit the cabinet too.')})
  if(s.ways.some(x=>x!==null))add('boiler','Use the double boiler',{hours:0,group:'Apprenticeship'},()=>{s.screen='fold';c.log('A little world in each vessel.')})
  if(active(s,6)&&c.items.covenPin)add('rideBack','Take the spoon to Gander Pool',{hours:0,group:'Apprenticeship'},()=>{
    c.move('covenPool');c.log('Mally slips the spoon between the two banks of a river. You climb out in the reeds.')
  })
  if(s.ways.some(x=>x!==null)&&!c.has('brewChart'))add('newspoon','Copy the spoon',{cost:{ore:1}},()=>{c.give('brewChart');c.log('Mally beats a new map on the back of a spoon.')})
  for(const [i,d] of lands.entries()){
    if(i===6&&!ready(c,i))continue
    const practice=active(s,i)
    add('model'+i,(practice?'Practise · ':'')+d.title,{hours:0,group:practice?'Practice models':'Waiting patients',
      hint:c.place(d.at).name+' · '+districts[i].pulses.length+' tides. '+(practice?medical(s,i)[0]+' · '+(s.best[i]<0?'No clean finish yet.':s.best[i]+' best clean links.'):rules[i]),
      disabled:ready(c,i)?'':'Treat '+[0,0,1,1,2,3,0,6][i]+' of the six countries first.'
    },()=>start(c,i))
  }
}
export function calls(c,add){
  const s=state(c)
  if(!s.signed||!c.wears('brewChart'))return
  for(const [i,d] of lands.entries())if(d.at===c.at&&active(s,i)){
    const [title,,,drug,mat]=medical(s,i),disabled=s.days[i]===c.day?'Already visited today.':''
    if(s.order)decant(c,add)
    const gift=s.best[i]>=3?2:1
    for(const how of [0,1])add('rounds'+i+how,how?'Return with '+gift+' '+named(c,mat):'Take '+named(c,drug),{
      group:'House call · '+title,hint:how?'Travel to the map room. Spend today’s visit.':'Stay here. Spend today’s visit.',disabled
    },()=>{
      s.days[i]=c.day;c.log(medical(s,i)[2]);c.give(how?mat:drug,how?gift:1)
      if(how)c.move('brewMapRoom')
    })
    if(s.best[i]>=3)add('border'+i,'Cut out an inch of frontier',{group:'House call · '+title,hint:'Use today’s visit to take a blue glass border.',disabled},()=>{
      s.days[i]=c.day;c.give('brewBorder');c.log('A flake comes off like the rind of a cheese. The map grows shut behind it.')
    })
  }
}

const strengths=[
  {heart:2,wild:1}, {blade:2,might:2}, {craft:2,fire:3}, {speed:3,sail:3},
  {lore:2,sight:2}, {guard:2,warmth:3}, {stealth:2,spirit:3}, {guile:2,focus:2}
]
function blend(a,b){
  const out={...strengths[a]}
  for(const [k,n] of Object.entries(strengths[b]))out[k]=(out[k]||0)+n
  return out
}
const traitText=t=>Object.entries(t).map(([k,n])=>'+'+n+' '+k).join(' · ')
export function countryBonuses(c){
  const wet=state(c).wet
  if(wet&&wet.end>c.hour&&c.wears('brewChart'))return blend(wet.a,wet.b)
}
// No per-hour tick. The kettle returns to its first pair every day.
function inside(c){
  const o=state(c).order,elapsed=c.hour-o.start
  const target=next(signAt(o.b),o.dir*(Math.max(0,Math.floor(elapsed/4)-1)%6))
  const xy=[signAt(o.a),target]
  return {xy,dose:product(xy),ready:elapsed>=4,hours:4-elapsed%4}
}
function steam(c){
  const s=state(c),o=s.order
  if(!o)return ''
  const {xy,dose,ready,hours}=inside(c)
  return (ready?'Ready · ':'In '+hours+'h · ')+dose.name+' · '+path(xy)+(ready?' · changes in '+hours+'h':'')+'.'
}
function foldScene(c){
  const s=state(c),o=s.order
  const a=o?o.a:s.first,b=o?o.b:s.second
  const wet=countryBonuses(c)
  const live=s.wet?.end>c.hour?'Districts on the spoon · '+(s.wet.end-c.hour)+'h · '+(wet?traitText(wet):'equip the spoon')+'.':''
  return [
    'Select two treated countries. The first sign stays fixed. The second arrives after four hours and steps once every four hours thereafter. Collect one product, or wear both countries for a day.',
    a>=0?'Skin · '+lands[a].title+' ('+signs[signAt(a)]+')':'',b>=0?'Marrow · '+lands[b].title+' ('+signs[signAt(b)]+')':'',
    o?steam(c):b>=0?'First draw · '+product([signAt(a),signAt(b)]).name+'.':'',live
  ].filter(Boolean).join('\n')
}
function decant(c,add){
  const s=state(c),o=s.order,{ready,dose,hours}=inside(c)
  const n=s.ways[7]===0?2:1,group='The double boiler',disabled=ready?'':'Ready in '+hours+'h.'
  add('drawmap','Draw '+n+' '+dose.name,{group,hours:0,disabled,hint:steam(c)+' '+dose.desc},()=>{
    c.give(dose.id,n);c.log('You hold a bottle to the little river mouth. '+n+' '+dose.name+'.');s.order=null
    c.mark('distill','Bottled the weather of a country')
  })
  add('wearmap','Wear the two countries',{group,hours:0,disabled,hint:traitText(blend(o.a,o.b))+' for 24h with the spoon equipped. Replaces previous districts.'},()=>{
    s.wet={a:o.a,b:o.b,end:c.hour+24};s.order=null
    c.log('You press two drops to the map. Now when you breathe in it is the air of two places. '+traitText(blend(o.a,o.b))+'.')
  })
}
function folding(c,add){
  const s=state(c),o=s.order
  const close=()=>{s.screen='';s.first=-1;s.second=-1}
  if(o){
    decant(c,add)
    const {ready,hours}=inside(c)
    add('boilwait','Wait for the '+(ready?'next':'first')+' draw',{scheduled:true,hours,hint:'Time passes everywhere.'},()=>{
      c.log('An entire cloud system goes by in the window.')
    })
    add('forecast','Read the six draws',{hours:0},()=>{
      c.log(Array.from({length:6},(_,k)=>'Hour '+(4+4*k)+' · '+product([signAt(o.a),next(signAt(o.b),o.dir*k)]).name).join('\n')+'\nStarted '+(c.hour-o.start)+' hours ago. Repeats every day until drawn.')
    })
  }else if(s.second<0){
    for(const [i,d] of lands.entries())if(active(s,i))add('pan'+i,(s.first<0?'Skin · ':'Marrow · ')+d.title,{
      hours:0,group:i<4?'Inner maps':'Outer maps',hint:signs[signAt(i)]+' · '+traitText(strengths[i])+(s.first>=0?' · '+(s.ways[i]?'backwards':'forwards')+' round the wheel.':'')
    },()=>{
      if(s.first<0)s.first=i;else s.second=i
      c.log('You unroll '+d.title+' over the vessel.')
    })
  }else{
    const a=s.first,b=s.second
    const batches=s.ways[7]===1?[['free','Open the little door',{}]]:[
      ['blue','Cross a glass border',{brewBorder:1}],
      ['earth','Pack with spent earth',{brewDross:2,[draws[signAt(a)]]:1}]
    ]
    for(const [id,text,cost] of batches)add('heat'+id,text,{hours:0,cost,hint:'First draw in 4h. Collect here or on a house call.'},()=>{
      s.order={a,b,dir:s.ways[b]?-1:1,start:c.hour}
      s.first=-1;s.second=-1;c.log(steam(c))
    })
  }
  if(s.first>=0)add('restartpan','Roll up both maps',{hours:0},()=>{s.first=-1;s.second=-1;c.log('The spoon is empty.')})
  add('lid','Leave the boiler',{hours:0,hint:'A hot boiler keeps running.'},()=>{close();c.log('You lower the lid.')})
}
