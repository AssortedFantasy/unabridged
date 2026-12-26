// Distinct approaches to the sovereigns. A completed approach becomes a
// permanent beachhead, so defeat at a sovereign never forces a replay.
// A player may leave to change weapons, party or calling at any time
// before committing to the Black Sun.
import {weather} from '../weather/climate.mjs'
import {names,missions,foes,mastery,trait,troop,has,deed,chosen,option,join,cap,title,band} from './common.mjs'
import {full} from './muster.mjs'
import {begin} from './battle.mjs'

const posted={
  winter:['frost','Bring down the lead wolf','The host gains 4 guard at the start of every battle.','Hold back every burning for 2 extra rounds.'],
  sea:['coast','Sunder the Red Chain','All your blows deal 2 extra damage to the target.','A free thunderbolt at each new front in the last assault.'],
  spire:['sky','Climb the Golden Stair','Begin every battle at the Black Sun with 2 extra fire.','The thunder roc can take you over the first siege battle.'],
  thorn:['woods','Break the ring of death','Raise your maximum host by 5.','The forest queen replaces 10 host after each victory at the Black Sun.'],
}
export const rewards=(c,id)=>posted[id][2]+' Greater feat — '+posted[id][3]
const allies={
  winter:['winter:unbroken','wyrm:accord','crag:home','pack:kin','glacier:one'],
  sea:['sail:hatch','song:coast','tide:admiral','reef:truce'],
  spire:['kite:anchor','void:flight','mask:mile','tower:stars','plateau:charter'],
  thorn:['guild:family','colony:herd','core:home','hunt:cradle','forest:circuit'],
}
export const secret=(c,id)=>c.past==='chart'||chosen(c,'aerial')||deed(c,...allies[id])
export const weatherAt=(c,id)=>weather(c,posted[id][0])
export const call=(c,...keys)=>keys.includes(c.job)
const contexts={
  winter:{
    siege:'You have heard that horn before the last onset. A hundred riders in the open. The rest will be lying under the snow.',
    field:'The dark lines on the ice are the old furrows. The sanctuary stands by the river at the end of them.',
    chart:'Your old map marked this place with a running wolf. Now you see the shape of it, a whole ravine cut through the ice.',
    court:'You know the tune of the riders’ lament. It tells the pursuers their kin are already slain. The sound coming out of the sanctuary is an answer.',
  },
  sea:{
    mill:'You know how a millstone breaks. Put a wedge into a turning wheel and the whole engine will tear itself apart. The admiral has built an engine a mile long.',
    cell:'Below you a man in chains holds out the two fingers that signal a stolen key. You have an army in the hold of the enemy ship.',
    court:'An oarsman is singing the vows of a groom in the last hour before the battle. Others take it up, one prisoner after another. An entire fleet is keeping time to that voice.',
    field:'Even here in the red swell the gulls feed on floating grain. They wheel in formation above the mouth of a hidden channel.',
  },
  spire:{
    chart:'The line you traced with a finger across the ceiling of the world rises beneath your boots. Somewhere on its far side is a kingdom your people never knew.',
    court:'The dead men are singing a single long note. As you come closer you hear the harmony above it. The bright voices of the living, high in the towers.',
    mill:'The wheels of the lift are still turning. The stars on their rims pass beneath your hands as if you stood once more at the old mill.',
    siege:'You have climbed a ladder under fire. In this place the men who fell from the top of it are climbing back up to meet you.',
  },
  thorn:{
    field:'At the edge of the clearing you sink to your knees and take the black soil in your hand. If the evil here is driven out, there will be a harvest.',
    siege:'In the pattern of the fires you see the break in their siege lines. Beyond it the light of a solitary lamp shines from the tower.',
    cell:'In your hour of disgrace a stranger covered your face. Here, above you, the condemned men wear the same black cloth. You give the order to attack.',
    mill:'Each executioner’s axe runs in a groove between pillars. One blow in the right place will split a pillar all the way down.',
  },
}
export function arrival(c,id){
  const f=c.f
  f.area=id;f.panel='landing';f.breach=false
  const mark=allies[id].find(k=>c.done(k))
  const acclaim=f.nameless?'At a word from the outriders every seventh lance goes up. A man with a tally stick on the enemy parapet breaks it across his knee.':
    mark?'A cry goes up among the king’s riders. “'+title(c)+'! We heard of you even here.” They bear a standard worked in gold with the image of your deed. '+c.state.marks[mark].title+'.':
    c.fame>=25?'Even the wounded get to their feet. All across '+names[id]+' your standard is known. The enemy sounds the alarm.':
    'The enemy does not know your colours. You have a few precious moments before they learn your name.'
  c.log(missions[id][2]+'\n\n'+acclaim+' '+(contexts[id][c.past]||''))
}
function placeText(c,id){
  const f=c.f,w=weatherAt(c,id)
  if(f.breach)return 'The road is open only for this expedition. Challenge the sovereign now or complete the approach for a permanent foothold.\n\n'+foes[id].name+'. '+foes[id].intent
  if(f.opened[id])return 'Your standard flies over the captured ground. '+(f.great.includes(id)?posted[id][3]:'The greater feat can still be won by taking the approach again.')+'\n\n'+foes[id].name+'. '+foes[id].intent
  return missions[id][1]+'\n\n'+rewards(c,id)+'\nWind '+w.wind+'/5 · '+w.kind+' · '+w.temp+'°C.'
}
function launch(c,id,flank=false){
  const f=c.f
  f.panel='battlefield'
  switch(id){
    case 'winter':f.op={gap:flank?5:9,pace:1,lead:14,archers:true,turn:0};break
    case 'sea':f.op={at:flank?2:0,storm:0,links:[true,true],turn:0,chains:0};break
    case 'spire':f.op={height:flank?4:0,wings:5,ward:0,wind:0,turn:0,egg:false};break
    case 'thorn':f.op={left:[0,0,0,0],move:0,turn:0,fallen:[],cut:0};break
  }
}
function secure(c,greater,line,bonus={}){
  const f=c.f,id=f.area
  f.breach=false
  if(!f.opened[id]||greater)f.opened[id]=bonus
  if(greater&&!f.great.includes(id)){
    f.great.push(id)
    c.mark('great'+id,'Won the greater feat of '+names[id])
    if(id==='spire')c.give('heroWing')
  }
  f.op=null;f.panel='landing'
  c.log(line+'\n\n'+(greater?'Greater feat! '+posted[id][3]:'The road to '+foes[id].name+' lies open.'))
}
function rout(c,reason){
  const f=c.f
  f.host=0;f.panel='routed';f.op=null
  c.log(reason+' The warriors of '+band(c)+' fall back through the storm. Return to the Rise to muster again.')
}
function landing(c,add){
  const f=c.f,id=f.area,a=f.opened[id]||(f.breach?{}:null)
  if(a){
    option(add,'challenge','Challenge '+foes[id].name,'Begin the battle. '+(a.cut?'Open with '+a.cut+' damage. ':'')+(a.guard?'Extra guard '+a.guard+'. ':'')+(a.fire?'Extra fire '+a.fire+'.':''),
      ()=>begin(c,id,a),'The enemy')
  }
  if(!a||!f.great.includes(id)){
    option(add,'advance',posted[id][1],f.breach?'Secure the foothold before you go.':a?'Try again for the greater feat. Your previous victory stands.':'Take the field. Defeat here allows another expedition.',()=>launch(c,id),'Advance',{hours:1})
    if(secret(c,id))option(add,'flank','Strike from the hidden approach','Gain ground before the first clash. Your old maps, allies or deeds show the road.',()=>{
      launch(c,id,true)
      if(id==='thorn')f.op.cut=2
      c.log('By the light of a single star you lead the host down through the cloud. The first enemy sentry dies with the horn still slung across his back.')
    },'Advance')
    if(!a)option(add,'storm','Storm the road head on','Sacrifice 14 host. Skip the approach for this expedition only. No greater feat for storming.',()=>{
      f.host-=14;f.breach=true
      c.log('Through a rain of burning iron the host breaks the shield line and pours through the defile. Behind you the two halves of the enemy line are already wheeling inwards. Withdraw and the way will close.')
    },'Advance',{disabled:f.host<=14?'Need more than 14 host':'',hours:2})
  }
}
const chaseMoves=['The pack wheels.','Wolves race for the refuge.','Hounds scatter among the drifts.','The Huntsman fires into the ranks.','The riders turn and charge.']
function chase(c){
  const f=c.f,o=f.op
  const w=weatherAt(c,'winter')
  const frost=(w.frost||w.snow)&&trait(c,'warmth')<2&&!call(c,'bear')
  const n=o.turn%5
  const speed=[1,4,2,2,0][n]
  const hurt=(o.archers?3:0)+(frost?2:0)+(n===4?4:n===3?2:0)
  return {speed,hurt,n}
}
function winterText(c){
  const o=c.f.op,{speed,hurt,n}=chase(c)
  return 'Close the gap while the wolf pack has at least 5 leagues left to the sanctuary for the greater feat. Each exchange you move first. If you catch them, they cannot reply.\n\nGap '+o.gap+' · pace '+o.pace+'/7 · distance left '+o.lead+'. '+chaseMoves[n]+' Next reply — '+speed+' leagues, '+hurt+' host. '+(o.archers?'Archers alive.':'Archers silenced.')
}
function winter(c,add){
  const f=c.f,o=f.op,{speed,hurt}=chase(c)
  const extra=Math.min(2,Math.floor((mastery(c,'wild')+trait(c,'speed'))/5))
  function ride(k,label,advance,acceleration,damage,line,hint,opts={}){
    const gap=o.gap-advance,pace=cap(o.pace+acceleration,1,7)
    option(add,k,label,hint+' Move '+advance+', pace → '+pace+'. '+(gap<=0?'Catch the wolf now.':'Reply costs '+damage+' host.'),()=>{
      c.log(line)
      if(k==='hunters')o.archers=false
      if(k==='dart')f.stock.bolt--
      if(gap<=0){
        const great=o.lead>=5
        c.xp('wild',2);secure(c,great,great?'You leap from the saddle with the chain of your bridle in both hands. You wrench the great beast from its feet. In the valley below you every soul in the sanctuary is still alive.':'Your mount smashes into the pack at the gates. You drive it back into the snow, though the stones of the outer wall are stained with blood.',great?{guard:10,cut:6}:{guard:4})
        return
      }
      o.gap=gap+speed;o.pace=pace;o.turn++;o.lead-=speed;f.host-=damage
      if(f.host<=0||o.lead<=0)rout(c,'The pack sweeps past the last defenders and closes on the sanctuary.')
    },'The hunt',{hours:1,...opts})
  }
  ride('spur','Spur the lion',o.pace+2+extra,2,hurt,'The great cat’s claws plough up a torrent of ice.','Gain speed.')
  ride('leap','Leap the crevasse',o.pace*2+extra,-3,hurt+2,'The earth opens below you. Ice shatters under the lion’s hind feet as you land.','Spend your speed on a long jump.')
  if(o.archers)ride('hunters','Ride down the archers',o.pace+1,1,0,'The archers turn in time to see the foremost lion take their captain in its jaws.','Silence the bows, evade all harm this turn.')
  if(f.stock.bolt)ride('dart','Hurl a thunderbolt',o.pace+7,0,0,'A spear of lightning leaps ahead of your riders and splits the glacier to the roots.','Spend one thunderbolt.')
  if(call(c,'wolf','bear','field')||troop(c,'Thane')||has(c,'nomadSun','packBoots'))ride('herd','Drive the herds before you',o.pace+5,2,0,'From every ridge there comes a torrent of white antlers. A living river cuts across the wolf road.','Your knowledge of beasts and winter breaks the pack.')
}
function tide(c){
  const o=c.f.op,w=weatherAt(c,'sea')
  const sign=[1,1,0,-1,-1,0][o.turn%6]
  const guns=[1,3,4,2,0,1,2][o.turn%7]
  const burn=Math.max(0,7-Math.min(5,trait(c,'fire'))-Number(call(c,'ford'))*2)
  return {sign,guns,burn,wind:w.wind}
}
const shipNames=['The cliff','West link','Heart of the chain','East link','The whirlpool']
function seaText(c){
  const f=c.f,o=f.op,{guns,burn,sign,wind}=tide(c)
  return 'A fleet of fire ships bars the way. Break the links at 1 and 3, then strike at 2. After each move the current carries you one more step unless you anchor or strike. The storm shifts every hour.\n\n'+
    shipNames.map((n,i)=>(o.at===i?'YOU · ':'')+i+' '+n+((i===1||i===3)&&!o.links[(i-1)/2]?' (broken)':'')).join(' / ')+
    '\nCurrent '+(sign>0?'east':sign<0?'west':'slack')+' · wind '+wind+'. Guns on '+guns+' (lose '+burn+' host). Every exchange costs 1 more host.\nRescue both slave crews before breaking the links for the greater feat. '+o.chains+'/2 freed.'
}
function sea(c,add){
  const f=c.f,o=f.op,{guns,burn,sign,wind}=tide(c)
  const pilot=call(c,'ford','salt','glass')||trait(c,'sail')>=2||troop(c,'Vala')
  function steer(k,label,to,line,effect,extra=0,safe=false){
    const hit=1+extra+(to===guns&&!safe?burn:0)
    option(add,k,label,'Finish on '+to+' · lose '+hit+' host.',()=>{
      f.host-=hit;o.turn++;o.at=to;c.log(line)
      if(f.host<=0)return rout(c,'A wall of burning oil sweeps the decks.')
      effect?.()
    },'At the helm',{hours:1})
  }
  for(const dir of [-1,1]){
    const label=dir===1?'east':'west',k=dir===1?'e':'w',next=o.at+dir
    if(next<0||next>4)continue
    steer(k,'Sail '+label,cap(next+sign,0,4),'The iron ships draw abreast. You feel the beat of their oars through the wood of your hull.')
    if(sign||pilot)steer(k+'pin','Grapple one step '+label,next,'A grapnel takes hold of the chain and the warship surges against the current.',null,pilot?0:2,pilot)
    if(wind>=2&&o.at+2*dir>=0&&o.at+2*dir<=4)steer(k+'run','Run two steps '+label,o.at+2*dir,'The storm fills your sails and the prow lifts high above the foam.',null,0,true)
  }
  steer('hold','Hold under cover',o.at,'You crouch under the iron bulwark as burning shot howls overhead.',null,0,true)
  if(o.at===1||o.at===3){
    const j=(o.at-1)/2,done=o['rescued'+j]
    if(o.links[j]){
      if(!done)steer('board','Board and liberate the oarsmen',o.at,'The first slave turns his oar into a weapon. A roar passes from bench to bench as the captives turn on the lash bearers.',()=>{
        o['rescued'+j]=true;o.chains++;c.xp('heart')
      },0,c.past==='cell'||call(c,'palm','ward','oath'))
      steer('smash','Break the link'+(done?'':' without boarding'),o.at,'You bring the ram down on the chain. Its recoil tears the masts from the enemy flagship.',()=>{o.links[j]=false},0,c.past==='mill'||call(c,'join','clock'))
    }
  }
  if(o.at===2&&!o.links.some(Boolean))option(add,'release','Hurl the chain into the deep','Begin the assault on the high admiral.',()=>{
    const great=o.chains===2
    secure(c,great,great?'With a roar the freed oarsmen lean to the stroke. A hundred ships rear out of the trough together and drive their rams through the last link. The chain falls away like a burning serpent.':'The chain falls in a torrent of sparks. Far out at sea a giant turns his head towards you.',great?{fire:5,cut:10}:{fire:2})
  },'At the helm',{hours:1})
}
const stones=[0,2,4,5,7,10,12,14,15,18,19,21,24]
function gale(c){
  const f=c.f,o=f.op,w=weatherAt(c,'spire')
  const blow=[1,2,-1,3,-2,0,2,-1][o.turn%8]
  const cost=w.storm?6:w.snow?4:2
  const loss=Math.max(0,cost-Math.min(4,trait(c,w.frost?'warmth':'rain')))
  return {blow,loss}
}
function spireText(c){
  const o=c.f.op,{blow,loss}=gale(c)
  return 'The broken stair reaches the upper towers at height 24. Land on the gold steps. If you miss, fall back to the last solid step below the landing and lose 5 host. Each exchange also costs '+loss+' to the storm. Jump from the very edge of the wind to ride it.\n\n'+
    'Height '+o.height+' · lift '+o.wings+'/7 · wind '+(blow>0?'+':'')+blow+'. Steps ahead — '+join(stones.filter(n=>n>o.height))+'.\n'+
    (o.egg?'The egg beats with the heart of a storm.':'Claim the egg of the thunder roc at height 12 for the greater feat.')
}
function spire(c,add){
  const f=c.f,o=f.op,{blow,loss}=gale(c)
  const rider=call(c,'wolf','glass','clock')||trait(c,'speed')>=3||chosen(c,'aerial')
  function fly(k,label,n,price,line){
    const to=cap(o.height+n,0,24),end=[...stones].reverse().find(s=>s<=to)
    const spill=to!==end
    const hurt=loss+(spill?5:0)+(k==='claw'?3:0)
    option(add,k,label,'Land at '+end+(spill?' after a fall':'')+'. '+(price>0?'Spend '+price+' lift. ':'')+'Lose '+hurt+' host.',()=>{
      c.log(line);f.host-=hurt;o.turn++;o.wings=cap(o.wings-price,0,7);o.height=end
      if(f.host<=0)return rout(c,'The wind tears apart the harness of the foremost riders. The rest turn to catch them as they fall.')
      if(o.height===24){
        c.xp('lore',2)
        secure(c,o.egg,o.egg?'The shell shatters. The newborn roc catches you as the stair falls away and climbs on wings a mile wide. Above the storm you hear the voices of the last towers hailing the rider of the thunder.':'On the last step a knight catches you by the arm. He lifts his horn and its note goes flying the length of heaven.',o.egg?{cut:10,guard:8}:{guard:5})
      }
    },'The ascent',{hours:1,disabled:price>o.wings?'Not enough lift':n<=0&&k!=='perch'?'Adverse wind':''})
  }
  fly('wing','Ride the wind',4+blow,2,'A cry like tearing metal comes from below. The wings of your host fill with the breath of the storm.')
  fly('bound','Leap two heights',2,1,'You spring from the stone as it shatters, your spear a living bolt of light.')
  fly('claw','Climb to the next step',stones.find(n=>n>o.height)-o.height,0,'The claws of the lion bite into gold. The scouts haul up the first line.')
  fly('perch','Gather lift (+5)',0,-5,'Riders form a shield around the lion while its breast swells against the storm.')
  if(rider)fly('dive','Fly four heights in formation',4,1,'You turn into the gale in perfect unison. As the wind breaks, you rise on its back.')
  if(o.height===12&&!o.egg)option(add,'egg','Lift the egg from the lightning nest','Renew all lift. The roc may carry your army over the first gate in the final battle.',()=>{
    o.egg=true;o.wings=7
    c.log('Your hand enters the heart of the lightning. It turns transparent in the blaze. You seize the egg and draw it out to the sound of a thunderclap that shatters the clouds.')
  },'The nest',{hours:1})
}
// The enemy can only reinforce one front at a time. An executed prince
// costs the greater feat but doesn't end the liberation of Vathara.
const formations=['West gibbet','Stag gate','Root vault','East gibbet']
const pattern=[1,3,2,0,2,1,0,3]
const wall=(c,n)=>[5,8,7,6][n]-(c.f.op.cut||0)
const targets=c=>[0,1,2,3].filter(n=>c.f.op.left[n]<wall(c,n))
function threatened(c){
  const o=c.f.op,at=pattern[o.turn%pattern.length]
  return targets(c).includes(at)?at:targets(c)[0]
}
function thornText(c){
  const o=c.f.op
  return 'Break four lines before the axe falls. Lord and rider strike together. Your last champion must rest one round. The enemy removes 2 progress from the threatened front after your blow unless it has fallen.\n\n'+
    formations.map((v,i)=>v+' '+(targets(c).includes(i)?o.left[i]+'/'+wall(c,i):'free')).join(' · ')+
    '\nThreat — '+formations[threatened(c)]+'. Striking '+formations[o.move]+'.\n'+
    (o.turn>=8?'The prisoner is dead. Avenge him.':'Save the last prince by breaking all lines within '+(8-o.turn)+' rounds.')
}
const leaders={
  Adara:[6,4,2,4],Rann:[3,8,2,2],Vala:[4,2,3,6],Iram:[3,2,7,3],
  Sen:[6,3,5,5],Aethra:[2,6,7,2],Thane:[5,3,3,6],Orsha:[2,8,7,2],
}
function thorn(c,add){
  const f=c.f,o=f.op,i=o.move,threat=threatened(c)
  for(const n of targets(c))option(add,'front'+n,'Attack '+formations[n],'Choose the front for the next charge.',()=>{o.move=n},'Direct the assault',{disabled:i===n?'Selected':''})
  const skill=['blade','craft','guile','heart'][i]
  const trade=call(c,'edge','ward','join','hand','house','oath')
  const bonus=Math.min(3,Math.floor(mastery(c,skill)/4))+Number(trade)
  const cost=trait(c,'guard')>=2?2:3
  for(const k of [...f.party,'alone']){
    const force=(leaders[k]?.[i]||3)+bonus
    const breaks=o.left[i]+force>=wall(c,i)
    option(add,'charge'+k,k==='alone'?'Lead the attack yourself':'Charge with '+k,skill+' · '+force+' force. '+(breaks?'Break the line. ':'')+'Lose '+cost+' host.',()=>{
      o.last=k;o.turn++;o.left[i]+=force;f.host-=cost
      if(f.host<=0)return rout(c,'The executioners drive great iron stakes into the line and throw the vanguard back.')
      if(o.left[threat]<wall(c,threat))o.left[threat]=Math.max(0,o.left[threat]-2)
      c.log((k==='alone'?title(c):k)+' drives a wedge into the enemy. '+(breaks?'The line breaks at the '+formations[i]+'.':'The blood guard close ranks behind the charge.'))
      if(!targets(c).length){
        const great=o.turn<=8
        c.xp(skill,2)
        secure(c,great,great?'You leap onto the scaffold and catch the axe in both hands. The prince tears his arms free of the bonds. For the first time since the war began the queen sees one of her sons ride out of battle alive.':'The queen herself takes up the broken banner. She points to the headsman and the whole forest shakes with the cry of vengeance.',great?{guard:16,fire:2}:{guard:4})
      }else{
        if(o.turn===8)c.log('The axe descends. A great cry of grief rings through the forest.')
        if(breaks)o.move=targets(c)[0]
      }
    },'Break the circle',{hours:1,disabled:k===o.last?'Resting this round':''})
  }
}
const fields={winter,sea,spire,thorn}
const descriptions={winter:winterText,sea:seaText,spire:spireText,thorn:thornText}
export function realmText(c){
  const f=c.f
  if(f.panel==='routed')return 'The host is scattered. Recall your champions at the Rise. Captured ground remains yours.'
  return names[f.area]+' · host '+f.host+'/'+full(c)+'.\n\n'+(f.panel==='landing'?placeText(c,f.area):descriptions[f.area](c))
}
export function realms(c,add){
  const f=c.f
  if(f.panel==='landing')landing(c,add)
  if(f.panel==='battlefield')fields[f.area](c,add)
}
export function claimed(c){
  const f=c.f,id=f.area,d=foes[id]
  f.won.push(id);c.give(d.spoil);c.mark('free'+id,'Overthrew '+d.name+' in '+names[id])
  c.xp('blade',3);c.xp('heart',2)
  c.log(d.victory+'\n\n'+names[id]+' is free. Its people give you the '+c.item(d.spoil).name+'. '+posted[id][2]+(f.great.includes(id)?' '+posted[id][3]:''))
}
