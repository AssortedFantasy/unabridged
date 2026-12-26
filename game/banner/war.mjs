import {arms,stat,startField} from './field.mjs'
import {brief,captured,disarmed,leaders,officer,recruit,winterActions,won as recruited} from './winter.mjs'
export const towns=['Peg','Kilns','Choir','Mews','Apples','Chain','Crown','Keels']
const ready=['bill','horse','bow','ox','sling']
const grants=['','gun','witch','roc','bear','gun','','roc']
const despatch=[
  '',
  'The first gate opens into a drying shed. Three thousand black pots hum with the sound of your own drums. A potter beats a fourth note with her palm and far away an army stops.',
  'The daughters of Choir keep their hair so short that the raindrops on their scalps shine like little crowns. They sing a blanket over each side of the field.',
  'Under the straw lies an egg twenty feet across. Through the grey shell you can see its heart moving. The grooms have harnessed a cartload of running water to make it think it is still at sea.',
  'For the first time you set foot among the pears of Apples. The fruit falls up, toward home. A child on the hillside flings her arms around an old stump every time she sneezes.',
  'Behind the gunners a team of blind mill horses is walking by touch along a great iron link. At the far end the link is stretching out into fine gold wire.',
  'You cut down the bedsheets hiding the windows of Crown. From the town square you can see clear through the palace and out the other side, to a blue star taking up half the heavens.',
  'A whole forest of upright ships. The mainmast of each one runs down into a well. Even in the dark the water is climbing it, noisily, hand over hand.'
]
export const roster=()=>[
  {name:'Ash',pos:0,line:['bill','bow','horse'],wins:0},
  {name:'Hearth',pos:0,line:['ox','horse','bow'],wins:0},
  {name:'Fawn',pos:0,line:['horse','sling','bill'],wins:0}
].map(h=>({...h,used:false,rode:false}))
export const partner=(f,i)=>i<4?4+(i+4-f.angle)%4:(i+f.angle)%4
const paths=(f,i)=>[(i&4)+((i+1)%4),(i&4)+((i+3)%4),partner(f,i)]
const guarded=(f,i)=>f.hosts.some(h=>h.pos===i)
const defend=(f,i)=>guarded(f,i)||f.forts.includes(i)
const broken=(f,[a,b])=>f.own[a]||f.commanders[f.promise]===a||!paths(f,a).includes(b)
export function warn(f){
  const choices=[]
  for(let i=0;i<8;i++){
    if(f.own[i])continue
    for(const j of paths(f,i))if(f.own[j])choices.push([i,j])
  }
  const score=([a,b])=>(b?20:0)-(defend(f,b)?10:0)+((a*3+b+f.day)%8)
  choices.sort((a,b)=>score(b)-score(a))
  f.raids=choices.slice(0,1)
  if((f.day>=4||f.commanders.length)&&choices.length){
    const more=choices.find(([a,b])=>a!==choices[0][0]&&b!==choices[0][1])
    if(more)f.raids.push(more)
  }
  if(f.commanders.length)for(const a of f.commanders)if(a>=0){
    const raid=choices.find(([i,j])=>i===a&&!f.raids.some(([x,y])=>x===a||y===j))
    if(raid)f.raids.push(raid)
  }
}
const overview=f=>f.hosts.map((h,i)=>(i===f.sel?'► ':'')+h.name+' at '+towns[h.pos]+(h.used?' · spent':h.rode?' · marched':' · ready')).join('\n')
const fronts=f=>f.raids.map(([a,b])=>towns[a]+' → '+towns[b]+' · '+(broken(f,[a,b])?'cut off':guarded(f,b)?'guarded':f.forts.includes(b)?'fortified':b?'will fall':'lose 2 heat')).join('\n')
const barred=f=>f.commanders.length&&disarmed(f)<2
const sealed=f=>barred(f)||f.own.slice(4).filter(Boolean).length<2&&!f.own.slice(1,4).every(Boolean)
const income=f=>2+Number(f.own[1])
// The officer at the fire hands over the keys when peace is signed, before
// dusk raids. Count that handover once, even if we spared this town before.
function terms(f){
  const joining=f.promise>=0?f.commanders[f.promise]:-1
  const holdings=f.own.filter(Boolean).length+Number(joining>=0&&!f.own[joining])
  const witnesses=f.spared.length+Number(joining>=0&&!f.spared.includes(joining))
  const officers=disarmed(f)+Number(joining>=0)
  return {joining,holdings,witnesses,ready:holdings>=5&&witnesses>=2&&(!f.commanders.length||officers>=2)}
}
export function settlement(f){
  const {joining,holdings,witnesses,ready}=terms(f)
  return (ready?'Call a truce now':'Truce')+' · '+holdings+'/5 towns · '+witnesses+'/2 witnesses'+(joining>=0?' including '+towns[joining]+' at signing':'')+'.'
}
export function map(f){
  const node=i=>(f.own[i]?'':'+')+towns[i]+(f.forts.includes(i)?'▴':'')
  return ['Watch '+f.day+' · heat '+f.heat+'/10 (+'+income(f)+') · '+(f.order?'council spent':'one council order'),
    [0,1,2,3].map(i=>node(i)+' ↕ '+node(partner(f,i))).join('\n')+'\nEnemy + · fort ▴. Both columns loop. Sky on right moves down one each watch.',
    overview(f),'Enemy at dusk\n'+fronts(f),
    f.commanders.length?brief(f,towns):'',f.promise>=0?towns[f.commanders[f.promise]]+' joins at dusk or at signing.':'',
    settlement(f),
    sealed(f)?'Unseal Crown with two sky towns or the whole ground column.':'Crown lies open. Take it to end the invasion.'].filter(Boolean).join('\n\n')
}
function dusk(c){
  const f=c.f
  for(const [a,b] of f.raids){
    if(broken(f,[a,b]))c.log('The ladders at '+towns[a]+' reach empty air.')
    else if(guarded(f,b))c.log('Your host sees the attack off at '+towns[b]+'.')
    else if(f.forts.includes(b)){
      f.forts=f.forts.filter(x=>x!==b)
      c.log('Your barricade burns at '+towns[b]+'. The streets are safe.')
    }else if(b===0){
      f.heat=Math.max(0,f.heat-2)
      c.log('They put snow down the chimneys at Peg. Lose up to two heat.')
    }else{
      f.own[b]=false
      c.log(towns[b]+' falls. The doors are marked with a blue hand.')
    }
  }
  completeTerms(c)
  f.day++
  f.angle=(f.angle+1)%4
  f.heat=Math.min(10,f.heat+income(f))
  for(const h of f.hosts)h.used=h.rode=false
  f.order=false
  f.sel=0
  warn(f)
  c.log('The posts of the great tent creak. A fresh town comes overhead. Watch '+f.day+'.')
}
// General peace can come before dusk while another host is negotiating.
export function completeTerms(c){
  const f=c.f
  if(f.promise>=0){
    const i=f.commanders[f.promise]
    f.own[i]=true
    if(!f.won.includes(i))f.won.push(i)
    if(!f.spared.includes(i))f.spared.push(i)
    c.log(towns[i]+' sends its keys and a witness to the turning post.'+(grants[i]?' You can now raise '+arms[grants[i]][0]+'.':''))
    recruit(c,f.promise);f.promise=-1
  }
}
export function fireCouncil(c,add){
  const f=c.f
  if(f.order)return
  const act=(id,label,cost,hint,effect)=>add(id,label,{group:'Council · once this watch',hours:0,
    hint,disabled:f.heat<cost?'Need '+cost+' heat':''},()=>{
    f.heat-=cost;f.order=true;effect()
  })
  for(const k of [1,-1])act(k===1?'turn':'back','Turn sky '+(k===1?'down':'up')+' · 2 heat',2,
    'Shift ladders immediately. Break cross attacks. The ordinary turn still follows at dusk.',()=>{
    f.angle=(f.angle+4+k)%4;c.log('Inside the black stove three little dragons throw their weight against the axle.')
  })
  const p=f.hosts[f.sel].pos
  if(!f.forts.includes(p))act('wall','Barricade '+towns[p]+' · 1 heat',1,'Stop one unguarded attack after you leave.',()=>{
    f.forts.push(p);c.log('The children at '+towns[p]+' find you some old ploughs. You train the blades toward the open sky.')
  })
  if(!f.extra)act('flare','Cast two trumpets · 3 heat',3,'Two extra mass orders next battle.',()=>{
    f.extra=2;c.log('The little bells come away from the mould sounding a note like a door kicked in.')
  })
  if(c.done('host:postmirror')){
    const h=f.hosts[f.sel]
    if(!h.used)for(let j=0;j<f.own.length;j++)if(f.own[j]&&j!==p&&!paths(f,p).includes(j)){
      add('glass'+j,'Carry '+h.name+' to '+towns[j],{group:'Ladder feather · council order',hours:0,hint:'Through the glass to a distant holding. Keep your march and attack.'},()=>{
        h.pos=j;f.order=true
        c.log('Nine thousand pairs of socks form a long grey road to '+towns[j]+'. Nobody wants to know who knitted them.')
      })
    }
  }
  if(f.hosts[f.sel].used)act('double','Force a second march · 4 heat',4,'Refresh your selected army.',()=>{
    const h=f.hosts[f.sel];h.used=h.rode=false;c.log('Thin soup and a little dragon fire. '+h.name+' will march again.')
  })
}
export function settle(c,won,after){
  const f=c.f,b=f.battle,h=f.hosts[f.sel]
  f.battle=null
  h.used=true
  if(!won){
    c.log('At the third long note your scattered ranks assemble at '+towns[h.pos]+'. Their drummers are all present. You give them the rest of the watch off.')
    return
  }
  const i=b.to
  captured(c,b,paths,towns)
  h.wins++
  h.pos=i
  f.own[i]=true
  if(!f.won.includes(i)){
    f.won.push(i)
    c.xp('blade',2)
    c.log(despatch[i]+(grants[i]?' You can now raise '+arms[grants[i]][0]+'.':''))
  }else c.log('The old banners come down from the rafters at '+towns[i]+'.')
  if(b.result==='gate'&&b.troops.slice(3).some(u=>u.hp)&&!f.spared.includes(i)){
    f.spared.push(i)
    c.log('Their colours are still flying. Both sides come up the road together. '+towns[i]+' will send a witness to the parley.')
  }
  if(h.wins===2)c.log(h.name+' takes the ash wreath. All its ranks gain one starting strength.')
  if(i===6)after(c,'storm')
}
export function drill(c,add,h){
  const f=c.f
  for(let j=0;j<3;j++)if(j!==f.edit)add('rank'+j,'Change rank '+(j+1)+' · '+arms[h.line[j]][0],{group:h.name+' · drum order',hours:0},()=>{
    f.edit=j;c.log('Rank '+(j+1)+' hears a call '+(j?j+' beat'+(j>1?'s':'')+' late.':'at once.'))
  })
  for(const k of new Set([...ready,...(f.school?grants:f.won.map(i=>grants[i])).filter(Boolean),...(c.done('host:pewter')?['tin']:[])])){
    const ix=h.line.indexOf(k)
    if(ix===f.edit)continue
    add('raise'+k,(ix>=0?'Swap with ':'Raise ')+arms[k][0],{group:'Rank '+(f.edit+1),hours:0,hint:stat(k)},()=>{
      if(ix>=0)h.line[ix]=h.line[f.edit]
      h.line[f.edit]=k
      c.log(h.name+' · '+h.line.map(x=>arms[x][0]).join(' / ')+'.')
    })
  }
  add('done',f.school?'Return to the school':'Return to map',{hours:0},()=>{f.edit=-1;c.log('The drummers rest their sticks.')})
}
export function campaign(c,add,after){
  const f=c.f,h=f.hosts[f.sel]
  if(f.edit>=0)return drill(c,add,h)
  if(!h.used)for(const i of paths(f,h.pos)){
    if(f.own[i]&&h.rode)continue
    const aid=f.hosts.filter(a=>a!==h&&paths(f,i).includes(a.pos)).length
    const horns=1+aid+f.extra+Number(c.done('host:peace'))+Number(recruited(f,1))
    const officerHere=leaders[officer(f,i)]
    const locked=i===6&&sealed(f)
    add('to'+i,(f.own[i]?'March to ':'Attack ')+towns[i],{group:h.name+' at '+towns[h.pos],hours:1,
      hint:f.own[i]?'One friendly march before attacking. Stay to repel a raid.':horns+' trumpet '+(horns===1?'call':'calls')+' with '+aid+' supporting '+(aid===1?'army':'armies')+'. '+(officerHere?officerHere.name+' · '+officerHere.rule:'Spends this army for the watch.'),
      disabled:locked?(barred(f)?'First win over two winter officers.':'Hold two sky towns or all four ground towns.'):i===f.commanders[f.promise]?'Negotiations in progress.':''},()=>{
      if(f.own[i]){
        h.pos=i;h.rode=true;c.log(h.name+' straggles into '+towns[i]+' by the washerwomen’s gate.')
      }else{
        f.battle=startField(f,i,horns-1,{wind:f.day%5,leader:officer(f,i),tough:!!f.commanders.length})
        f.extra=0
        c.log(h.name+' faces '+towns[i]+'. A thousand soldiers in each line. Orders travel at the speed of sound.')
      }
    })
  }
  for(const [i,v] of f.hosts.entries())if(i!==f.sel)add('host'+i,'Take '+v.name+' at '+towns[v.pos]+(v.used?' · spent':''),{group:'Other armies',hours:0,hint:v.line.map(k=>arms[k][0]).join(' / ')},()=>{
    f.sel=i;c.log(v.name+' reports. '+v.wins+(v.wins===1?' victory.':' victories.'))
  })
  add('arm','Change '+h.name+' ranks',{group:'Command',hours:0,hint:h.line.map(k=>arms[k][0]).join(' / ')},()=>{
    f.edit=0;c.log('One company of each arm per host. The ranks can exchange places at will.')
  })
  const {joining,ready}=terms(f)
  if(ready)add('parley','Call a truce at the turning post',{hours:2,group:'Command',hint:(joining>=0?towns[joining]+' joins before the raids. ':'')+'Two witnesses and five holdings. End the war with Crown still standing.'},()=>after(c,'truce'))
  add('end','End watch '+f.day,{hours:6,group:'Command',hint:fronts(f).replaceAll('\n','. ')},()=>dusk(c))
  fireCouncil(c,add)
  winterActions(c,add,paths,towns)
  add('manual','Ask Marshal Edra for orders',{group:'Command',hours:0},()=>{
    c.log('“Each host can march once on our colours and attack once. Leave an army at a threatened town or attack the source, even from behind. Two neighbours can lend their trumpets to a third army, even after their march. The sky turns at dusk after the raids.”\n\n“Take Crown, or reach the far gate and Strike while some enemy ranks still stand. Do that at two different towns and hold five towns in all. Their survivors will hear us out.”'+(f.commanders.length?'\n\n“In winter, win two officers as well. A town won by treaty also sends a witness. If the last one is at our fire, we can sign before the raids.”':''))
  })
}
