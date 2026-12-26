import {works} from '../wright/local.mjs'
// Piers at numbered joints. Articulated beams carry uniform dead load and
// point loads. At every half-bay step record peak reaction and twice moment.
// Sites, in rail order, give engineer:span0..3. A passed design remains in
// service while experimenting. Each certificate entry holds the actual draft.
export const spans=[
  {name:'Milk Gap',bed:[0,9,12,0,10,8,0],bill:14,par:10,
   cargo:['millers’ gig',[3]],heavy:['stone train',[6,0,5]],
   intro:'From the hoof to the fetlock. A single spoke rolls out of the fog, knocks against the stranded gig and falls into the cut. There go the rest of its wheels. “At least we know where the other end is,” says Kitto. Try fir on piers 2 and 4.',
   fall:'A night watchman blowing the all-clear swallows his whistle. He is still making a small noise at the infirmary.',
   pass:'The miller’s daughters run on ahead, the gig behind with their father and a great many empty churns. The white stuff at the bottom of the gap is fog.',
   hard:'The stationmaster bawls for a train as though there might be one under the bed. In the distance comes an answering whistle. Someone has kept a head of steam for twenty years.'},
  {name:'Dyer’s Leap',bed:[0,6,9,0,0,13,7,0],bill:19,par:15,
   cargo:['dye wagon',[4,2]],heavy:['ore skips',[5,5,5]],
   intro:'An indigo river seven bays broad. The centre must stay clear for sails. Low piers may need boots. Dyers drop little balls of yarn from the bank to trace the current. As they spin out, you see each one is tied to a finger.',
   fall:'A blue splash up to the height of the cathedral roof. In the new west window Christabel the Clean bears a striking moustache.',
   pass:'A midwife comes across on a borrowed bicycle. She’s crying so hard she has to get off and walk. “I did the circuit three nights running. He’d have been all right if I could have come straight over.”',
   hard:'Ore showers over the back of the last skip. A little of it turns in the water and swims upstream. The divers are going to be furious.'},
  {name:'Comb Viaduct',bed:[0,11,0,8,5,0,11,0,0],bill:23,par:18,
   cargo:['glasshouse',[3,4,3]],heavy:['ambulances',[5,0,6,4]],
   intro:'Eight bays through the long black hairs of the dew comb. Lice the size of bear cubs eat everything but the hardest timber. A woman in a canvas jacket spends all morning scraping their boat-shaped eggs off your scaffolding.',
   fall:'A louse makes off with a valuable bolt, holding it in two arms like a baby.',
   pass:'The hanging hospital rolls through the treetops. Here in the long ward the patients can see through the glass to where the other side of the world begins, a long way down.',
   hard:'All through the night you see little rectangles of lamplight swinging on the underside of the bridge. On the return journey nurses bang out the bed linen.'},
  {name:'The Unbuckling',bed:[0,8,0,0,12,0,0,7,9,0],bill:29,par:21,
   cargo:['ropewalk',[4,0,3,3]],heavy:['bell foundry',[7,0,7,3]],
   intro:'A gap through the brass fittings of the yoke. Two arches must span three bays apiece. The teamsters say they can feel a breeze on their ankles. A twenty-mile buckle has just moved a finger’s breadth.',
   fall:'For a moment you see a complete bridge in the air, quite still, the piers left standing on the ground. Then the deck doubles up like a carpenter’s rule.',
   pass:'Out on the last yard of track somebody has scratched TODAY WE WENT AROUND THE NECK. You climb down and add the date.',
   hard:'At the very highest point the casting pit rings like a bell. A great deal of snow falls off the horns into summer.'}
]
const beams={
  fir:['fir',1,1,7], chain:['chains',2,0,11], plate:['plate',2,2,20], rib:['shed horn',3,1,31]
}
export function blank(s) {
  return {posts:s.bed.map(()=>0), deck:s.bed.map(()=>'fir')}
}
const r=n=>Number(n.toFixed(2))
const runs=d=>d.posts.map((p,i)=>p||i===0||i===d.posts.length-1?i:-1).filter(i=>i>=0)
export function trial(s,d,axles) {
  const joints=runs(d), peaks=[], N=s.bed.length-1
  let bill=0
  for(let j=0;j<joints.length-1;j++){
    const a=joints[j], b=joints[j+1], [name,cost,weight,limit]=beams[d.deck[a]]
    peaks.push({label:name+' '+a+'–'+b,a,b,weight,limit,peak:0})
    bill+=cost*(b-a)
    if(a)bill+=d.posts[a]===2?4:2
  }
  const supports=joints.slice(1,-1).map(a=>({label:'pier '+a,a,limit:s.bed[a]+(d.posts[a]-1)*7,peak:0}))
  function stamp(p,v,pos) {
    if(v>p.peak){p.peak=v;p.pos=pos}
    if(p.failed==null && v>p.limit+1e-6)p.failed=pos
  }
  for(let pos=0;pos<=N+axles.length-1;pos+=.5){
    const load=Array(N+1).fill(0)
    for(const span of peaks){
      const {a,b,weight:w}=span, L=b-a
      let A=w*L/2, B=A
      const points=[]
      axles.forEach((t,i)=>{
        const x=pos-i-a
        if(x<0||x>L||(!x&&a))return
        A+=t*(L-x)/L
        B+=t*x/L
        points.push([x,t])
      })
      load[a]+=A
      load[b]+=B
      for(let x=.5;x<L;x+=.5){
        let bend=A*x-w*x*x/2
        for(const [p,t] of points)if(p<x)bend-=(x-p)*t
        stamp(span,2*bend,pos)
      }
    }
    for(const p of supports)stamp(p,load[p.a],pos)
  }
  const all=[...peaks,...supports],bad=all.filter(p=>p.failed!=null).sort((a,b)=>a.failed-b.failed)
  return {bill,all,bad,ok:!bad.length}
}
function gauges(record){
  const {bad,all}=record
  return (bad.length?'Over limit: ':'Safe. ')+(bad.length?bad:all).map(p=>p.label+' '+r(p.peak)+'/'+p.limit).join(' · ')
}
export const bridgeInit=()=>({site:-1,edit:-1,drafts:spans.map(blank),bridges:[0,0,0,0],cheap:[0,0,0,0],certs:[null,null,null,null],heavy:false})
export const rating=(f,i)=>['open cut','road','rail'][f.bridges[i]]
const spare=c=>works(c,'lift')+Number(!!c.f.quarry)+Math.max(c.f.bolts?2:0,c.rank('craft')>=4?1:0)+(c.f.motors?.[0]?1:0)
const limit=(c,s)=>s.bill+spare(c)+(c.f.parishes?.[2]===0?2:0)
export function bridgeScene(c){
  const f=c.f,i=f.site,s=spans[i]
  if(!s)return 'Kitto has built four models from the auction catalogue of his old school. “Break as many as you like. The only thing we can’t give you back is the time.” Each road opens a new route. Test heavy loads to carry trains.'
  const d=f.drafts[i],cargo=f.heavy?s.heavy:s.cargo,t=trial(s,d,cargo[1])
  const posts=s.bed.map((v,j)=>!v?null:j+' '+(d.posts[j]?d.posts[j]===2?'booted':'built':'bare')+' ('+(v+(d.posts[j]===2?7:0))+')').filter(Boolean)
  return s.name+' · '+rating(f,i)+' in service · Draft '+t.bill+'/'+limit(c,s)+' crowns · Economy medal ≤'+s.par+' on road or rail.\n\n'+
    'Piers by joint and bearing limit: '+posts.join(', ')+'. Ends 0 and '+(s.bed.length-1)+' stand on rock. Other joints must stay clear.\n\n'+
    'Deck: '+t.all.filter(p=>p.b).map(p=>p.label).join(', ')+'. Load: '+cargo[0]+' ('+cargo[1].join(' / ')+'). '+gauges(t)+'.'
}
export function bridgeActions(c,add){
  const f=c.f,i=f.site,s=spans[i],g='Bridge works'
  function act(id,label,hint,cb,extra={}){
    add(id,label,{hours:0,group:g,hint,...extra},cb)
  }
  if(!s){
    spans.forEach((site,k)=>act('span'+k,site.name+' · '+rating(f,k)+(f.cheap[k]?' · medal':''),site.cargo[0]+' to open, '+site.heavy[0]+' for rail.',()=>{
      f.site=k;f.heavy=!!f.bridges[k];f.edit=-1;c.log(site.intro)
    }))
    if(!f.bolts)act('bolts','Donate two iron bars','Permanent +2 crowns to each site. Replaces +1 at Craft 4.',()=>{
      f.bolts=true;c.log('Kitto threads the ends and screws the bars together. “We can pull these out again. No more sending a lad down to burn out the pins.”')
    },{cost:{iron:2},hours:1})
    return
  }
  const d=f.drafts[i],cargo=f.heavy?s.heavy:s.cargo,t=trial(s,d,cargo[1]),joints=runs(d)
  act('spans','Return to the four models','All drafts kept.',()=>{f.site=-1;c.log('Kitto pins your drawing to the rafters.')})
  if(f.edit>=0){
    const j=f.edit
    for(const [k,[name,cost,w,l]] of Object.entries(beams)){
      const alt=trial(s,{...d,deck:d.deck.map((b,x)=>x===j?k:b)},cargo[1])
      act('beam'+k,'Lay '+name+' from '+j+' · '+cost+'/bay','Weight '+w+' per bay, bend limit '+l+'. Bill '+alt.bill+'. '+gauges(alt),()=>{
        d.deck[j]=k;f.edit=-1;c.log('Kitto pins a slip of '+name+' to the uprights.')
      })
    }
    act('beamback','Leave the beam alone','',()=>{f.edit=-1;c.log('You check the abutments again.')})
    return
  }
  act('load','Switch to '+(f.heavy?s.cargo:s.heavy)[0],f.heavy?'Road test.':'Rail test. A rail certificate also covers the road.',()=>{
    f.heavy=!f.heavy;c.log('Kitto fills a string of tiny wagons with shot.')
  })
  act('cross',t.ok?'Build and certify the '+(f.heavy?'railway':'road'):'Send the proof load to destruction',t.ok?'Keeps your highest certificate. No personal expense.':'The crew will jump clear. Draft and working bridge stay safe.',()=>{
    if(!t.ok){
      const p=t.bad[0]
      c.log('With the lead axle at '+p.failed+', '+p.label+(p.b?' snaps. ':' goes under. ')+s.fall)
      if(!f.wreck){f.wreck=true;c.xp('craft');c.log('Kitto lets you keep the pieces. The live dials show where to strengthen the next attempt.')}
      return
    }
    const rank=f.heavy?2:1
    if(rank>=f.bridges[i]){
      if(rank>f.bridges[i]||t.bill<f.certs[i].bill)f.certs[i]={...structuredClone(d),bill:t.bill}
      f.bridges[i]=rank
    }
    if(!f.cheap[i]&&t.bill<=s.par){
      f.cheap[i]=1;c.give('coin',4)
      c.log('Four silver back on the job. Kitto punches a medal from the lid of his snuff tin.')
      if(f.cheap.every(Boolean)){c.mark('economy','Four bridges under the estimates');c.give('oxRule')}
    }
    if(c.mark('span'+i,'Spanned '+s.name)){c.xp('craft',2);c.give('iron');c.log(s.pass)}
    if(f.heavy&&c.mark('rail'+i,'Heavy rail over '+s.name)){c.xp('craft');c.give('coin',5);c.log(s.hard)}
    c.log('The clerk files the bill for '+t.bill+' crowns. '+s.name+' rated for '+rating(f,i)+'.')
  },{hours:t.ok?4:1,disabled:t.ok&&t.bill>limit(c,s)?'Cut '+(t.bill-limit(c,s))+' crowns. Try a tackle yard, Kitto or the ram.':''})
  s.bed.forEach((v,j)=>{
    if(!v)return
    const n=(d.posts[j]+1)%3
    const draft=structuredClone(d)
    draft.posts[j]=n
    if(n===1)draft.deck[j]=d.deck[joints.filter(x=>x<j).at(-1)]
    const next=trial(s,draft,cargo[1])
    act('pier'+j,['Pull pier ','Drive pier ','Boot pier '][n]+j+' · '+['−4','+2','+2'][n],(n?'Bearing '+(v+(n-1)*7)+'. ':'Join under the left beam. ')+'Bill '+next.bill+'. '+gauges(next),()=>{
      f.drafts[i]=draft;c.log(['The caisson comes up full of outsize tadpoles.','A few firm strokes seat the pile.','Kitto drives an iron shoe over the foot of the pile.'][n])
    },{group:'Piers · drive, boot, pull'})
  })
  joints.slice(0,-1).forEach((j,m)=>act('deck'+j,'Change '+beams[d.deck[j]][0]+' '+j+'–'+joints[m+1],'Compare four materials.',()=>{
    f.edit=j;c.log('Kitto lays out the samples. The shed horn is translucent, streaky as a fingernail.')
  },{group:'Deck'}))
  if(f.certs[i])act('recall','Recall best '+rating(f,i)+' drawing','Replaces this draft.',()=>{
    const {bill,...copy}=structuredClone(f.certs[i]);f.drafts[i]=copy;c.log('You copy the plan for '+bill+' crowns.')
  },{group:'Drawings'})
  act('fresh','Start the drawing over','Bare fir between the abutments.',()=>{f.drafts[i]=blank(s);c.log(s.intro)},{group:'Drawings'})
  act('loads','Read Kitto’s field book','Costs, bend and thrust.',()=>{
    c.log('“Bend goes up roughly as the square of the length under the weight of a beam. Halving the span is better than doubling the timber. Chains carry their own weight back to the rock. Plate is strong but heavy. Horn grows in the shape of an arch. Collect the cast rings in spring.”\n\nThe model moves a load half a bay at a time. The dials remember each pier’s worst downward thrust and each beam’s worst bend (twice the moment) against their limits. A boot adds 7 bearing. Costs come out of a separate grant for each cut. The mill’s ram adds 1 crown to every grant.')
  },{group:'Drawings'})
}
