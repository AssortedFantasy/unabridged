// Varkesh's last assault. Only a main blow spends a round. Time outside
// the adventure never burns a nation. Thresholds, sacrifice and retreat
// all announce their irreversible cost before a player commits.
import {domains,names,foes,option,tab,whole,kept,living,title,band,crown,rise,chosen,join} from './common.mjs'
import {champions,epithet,loadout,full} from './muster.mjs'
import {trades} from './glory.mjs'
import {begin,omen} from './battle.mjs'
import {claimed} from './realms.mjs'

const death={
  winter:'The light goes out beneath the glacier. The white cities of Dyrra rise a hand’s breadth from their foundations, then break against the underside of the ice. A mountain of flame closes over them. The last horn of the riders sounds once and is cut short.',
  sea:'At Merethi the sea rises into the sky. From the exposed abyss come the burning hands of Varkesh. They close around the islands. You can hear the death cry of the fleet even above the clash of the swords.',
  spire:'The golden stair of Ilionor falls out of heaven. Nine blazing towers come rushing down across the sky. Where the golden kingdom stood, a great rent opens on a darkness without end.',
  thorn:'In Vathara a fire runs up the veins of the trees. The stone giant lifts the cities on its shoulders to the sky. For one last instant the people see the light. Then the Black Sun takes them all.',
}
const risen={
  winter:'Down from Dyrra ride the kings of the glacier at the head of a host clad in the snow of the high mountains. They lay a crown of ice at your feet.',
  sea:'Every mast in Merethi bears your banner. The islanders cast torches onto the waves and the ocean is a river of gold from shore to shore.',
  spire:'The bridges of Ilionor blaze high over the world. On the golden steps a generation of children raise their swords to you.',
  thorn:'In the forest of the First Kings the queen takes your face between her hands. “Even in the hour of my death,” she says, “I will remember the day you came.”',
}
const order=['gate','wyrm','legion','king']
const doomed=(f,n)=>f.order[n]
const limit=(f,n)=>[10,14,18,22][n]+(f.great.includes('winter')?2:0)+f.grace-(f.hard?3+n:0)
export const schedule=f=>f.order.map((k,i)=>names[k]+(keptIn(f,k)?' at '+limit(f,i):' lost')).join(' · ')
const keptIn=(f,k)=>!f.burned.includes(k)
const threatened=f=>doomed(f,f.burned.length)
const next=f=>limit(f,f.burned.length)
export const warning='Crossing commits this campaign to a single final assault. Any realm consumed is lost forever. At zero host, defeat or flight, all four realms and everyone marching with you die. No second attempt. Your character survives and can keep exploring the world.'
export function warText(c){
  const f=c.f
  if(f.panel==='confirm')return warning+'\n\n'+schedule(f)+'. A final killing blow on the appointed round saves the realm. Supplies and cries are free. The clock does not run in real time. '+omen(c)
  if(f.panel==='altar')return 'One companion can give their life to hold back the darkness. Gain 4 rounds and restore your host to full. The companion is permanently lost. Only one sacrifice in the entire assault.'
  if(f.panel==='honour')return 'Every warrior on the ridge sees you draw the old power into your hand. You have one act of glory for the entire siege. Use it where you will.'
  if(f.panel==='abandon')return 'Turn your back on Avarra and the whole people will perish. Every champion in your host will fall. This ends the campaign forever.'
  if(f.assault)return 'Black Sun · round '+f.round+' spent. '+names[threatened(f)]+' will burn after round '+next(f)+'. Remaining realms — '+join(whole(c).map(k=>names[k]))+'.'
  return 'The Black Sun draws near. Varkesh stands beyond the Maw of Armies, the World Wyrm and the Kings in Chains. The host must overcome them in one assault.\n\n'+
    'Order of destruction — '+schedule(f)+'. Move a realm to the end to protect it longer. Only blows count towards the limit.'+
    (f.great.includes('spire')?(f.fly?' Your roc will fly over the Maw.':' You will fight the Maw.'):'')+' '+omen(c)+'\n\n'+warning
}
export const warn=c=>{
  const f=c.f
  if(!f.assault||f.round+1<next(f))return ''
  return whole(c).length===1?' LAST REALM FALLS.':' '+names[threatened(f)]+' WILL BURN.'
}
function ruin(c,id){
  c.f.burned.push(id)
  c.mark('lost'+id,'Witnessed the destruction of '+names[id])
  c.log(death[id])
}
function finish(c,end){
  const f=c.f
  f.end=end;f.assault=false;f.panel='end';f.war=null
  if(c.at===crown)c.move(rise)
  if(end==='eclipse'){
    const fallen=f.party.filter(k=>living(c,k))
    f.dead.push(...fallen)
    c.mark('eclipse','Last survivor of the fall of Avarra')
    c.give('heroAsh')
    c.log('The Black Sun closes over the sun of Avarra. You see '+join(fallen)+' turn to face the end together. Their last strength goes into a single thrust that casts you clear of the dark.\n\nYou strike the mountain alone. Beyond the lip of the world there is nothing left. In your hand is a fistful of warm ash. Far out in the void you hear Varkesh laughing.\n\nThe war is over. The dead will not return.')
    return
  }
  c.give('heroBlade');c.mark('slayer','Slew Varkesh on the height of the Black Sun')
  c.xp('blade',4);c.xp('heart',4)
  const all=!f.burned.length
  if(all){
    c.give('heroDiadem');c.mark('dawn','Saved every realm of Avarra')
  }else c.give('heroAsh')
  if(f.hard)c.mark('legend','Defeated the Black Sun at the height of its power')
  const victory=title(c)+(epithet(c)?', '+epithet(c):'')
  c.log('The Black Sun begins to fall. You stand on the broken throne above the living world, holding the sword of the fallen god. The stone splits beneath you. You plunge the blade to the hilt into the wounded star.\n\n“FOR AVARRA!”\n\nThe light breaks through in spears a thousand leagues long. It strikes the mountain and the sea. It strikes the lifted faces of the living. The darkness of Varkesh is torn away from the sun.\n\nAcross the heights of the world a multitude takes up a single name. '+victory+'!')
  c.log(whole(c).map(id=>risen[id]).join('\n\n')+'\n\n'+(all?'Your companions set the Dawn Crown upon your brow. All of Avarra kneels before the wielder of Godslayer.':'In the heart of the triumph, the banners of '+join(f.burned.map(id=>names[id]))+' pass before you in silence. Their ash is yours to bear. You raise Godslayer to the light for them.'))
  if(f.dead.length)c.log('One rider is missing. You fasten the torn pennon of '+f.dead[0]+' to the staff of your banner. It will fly above every living champion as long as there is a wind in the world.')
}
export function disaster(c){
  const f=c.f
  if(!f.assault)return
  for(const id of whole(c))ruin(c,id)
  finish(c,'eclipse')
}
function strike(c,id){
  const f=c.f
  if(f.great.includes('sea'))f.stock.bolt++
  begin(c,id,f.won.includes('spire')?{fire:2}:{})
}
function commit(c){
  const f=c.f
  f.assault=true;f.round=0;loadout(c);c.move(crown)
  c.log('You give the signal. '+band(c)+' rises in one terrible wave. The nations of Avarra watch you go and the sky beneath your feet is red with banners.\n\nAbove the roaring of the host you hear your own voice. “Let every tyrant who looks upon this day know how his reign shall end!”')
  if(f.great.includes('spire')&&f.fly){
    c.log('Through the hail of arrows comes the thunder roc. Its wings beat the storm back into the sky. The jaws of the gate snap shut on empty air as the host goes hurtling over the walls.')
    strike(c,'wyrm')
  }else strike(c,'gate')
}
export function respond(c,elapsed,won){
  const f=c.f,w=f.war
  if(f.host<=0){
    if(f.assault)return disaster(c)
    f.war=null;f.panel='routed'
    c.log('The host breaks under the weight of the charge. Your champions carry you from the field. The sovereign still lives. Muster at the Rise and return.')
    return
  }
  if(!f.assault){
    if(won)claimed(c)
    return won
  }
  if(elapsed)f.round++
  if(won&&w.id==='king'){
    c.log(foes.king.victory);finish(c,'victory');return
  }
  if(f.round>=next(f)){
    ruin(c,threatened(f))
    if(!whole(c).length)return finish(c,'eclipse')
  }
  if(!won)return
  c.log(foes[w.id].victory)
  const heal=Number(f.great.includes('thorn'))*10+Number(chosen(c,'choir'))*5
  if(heal){
    f.host=Math.min(full(c),f.host+heal)
    c.log('Reinforcements break through the storm. The host regains up to '+heal+'.')
  }
  strike(c,order[order.indexOf(w.id)+1])
}
export function council(c,add){
  const f=c.f
  if(f.panel==='confirm'){
    option(add,'vow','Cross into the Black Sun · no return',warning,()=>commit(c),'Take the final oath',{hours:1})
    tab(c,add,'siege','Hold back and revise the plan')
    return
  }
  tab(c,add,'council','Return to the Rise')
  tab(c,add,'confirm','Read the final oath','Review the permanent stakes before committing.')
  if(f.great.includes('spire'))option(add,'fly',f.fly?'Face the Maw on foot':'Fly over the Maw','The thunder roc can bypass the first battle.',()=>{f.fly=!f.fly})
  option(add,'hard',f.hard?'Return to the normal siege':'Challenge the ascendant tyrant',f.hard?'Restore ordinary force and deadlines.':'Each enemy sector gains 2 force. The realms burn sooner. Earn the highest honour in victory.',()=>{f.hard=!f.hard})
  for(const k of f.order.slice(0,-1))option(add,'last'+k,'Shield '+names[k]+' until last','Others move one place closer to destruction.',()=>{f.order=[...f.order.filter(x=>x!==k),k]},'Array the defences')
}
const tales={
  siege:['Hold the line alone','Gain 35 guard and 5 fire.','The drums are beating across the snow. You step before the line and set your shield against the iron tide. This time the wall will hold.',(f,w)=>{w.guard+=35;w.fire+=5}],
  field:['Reap the armies of night','Strike every living sector for 12.','Your hands close on the haft as they did in the last golden summer. You swing in a vast bright arc. The harvest of the night falls before you.',(f,w)=>{w.hp=w.hp.map(n=>Math.max(0,n-12))}],
  mill:['Break the engine of the sun','Delay all destruction by 4 rounds.','You know the note a bearing sings before it shatters. You drive your spear between the teeth of the engine. The sky itself staggers and the Black Sun shudders to a halt.',f=>{f.grace+=4}],
  cell:['Lead an uprising','Restore host to full and renew every living war cry.','You call to the prisoners in the depths. Their answer comes like thunder through the rock. Armed with their chains the captives rise to meet you.',(f,w,c)=>{f.host=full(c);f.used=[];w.cry=false}],
  court:['Sing the vow of the undying','Raise the host to full and fire to 9.','Again you sing the words of the dying. From the furthest reaches of the sky comes a song in reply. Every living warrior lifts a sword.',(f,w,c)=>{f.host=full(c);w.fire=9}],
  chart:['Lead the host between the stars','Delay destruction by 2 rounds and gain two thunderbolts.','Where the map ends you set the course yourself. Along the margin of the heavens you ride, the spears of the storm gathering in your hand.',f=>{f.grace+=2;f.stock.bolt+=2}],
  other:['Raise your standard','Gain 2 rounds and restore 15 host.','Your pennon has been torn to ribbons. You lift it high in the light of the enemy. Every eye turns to the place where you stand.',(f,w,c)=>{f.grace+=2;f.host=Math.min(full(c),f.host+15)}],
}
export function lastChoice(c,add){
  const f=c.f,w=f.war
  if(f.panel==='battle'){
    if(w.sub)return
    if(!f.glory)tab(c,add,'honour','Invoke your legend','One act from your past or renown. No round spent.','Final powers')
    if(!f.dead.length)tab(c,add,'altar','Hear the champions’ last vows','Consider a permanent sacrifice for 4 more rounds.','Final powers')
    tab(c,add,'abandon','Consider retreat','Retreat will cause total defeat. Review before deciding.','Final powers')
    return
  }
  tab(c,add,'battle','Return to the battle','No time lost.')
  if(f.panel==='abandon'){
    option(add,'flee','Abandon Avarra forever',warning,()=>disaster(c),'Total defeat')
  }else if(f.panel==='altar'){
    for(const k of f.party)option(add,'give'+k,'Accept the sacrifice of '+k,champions[k].vow+' '+k+' dies forever. Restore host and gain 4 rounds.',()=>{
      f.dead.push(k);f.grace+=4;f.host=full(c);f.panel='battle'
      c.mark('fallen'+k,'Bore witness to the sacrifice of '+k);c.log(champions[k].fall)
    },'Last vows')
  }else if(f.panel==='honour'){
    for(const [id,act,group] of [['legacy',tales[c.past]||tales.other,'Your past'],['calling',trades[c.job],'Your calling']]){
      if(!act)continue
      option(add,id,act[0],act[1]+' Uses the only act of glory.',()=>{
      f.glory=true;act[3](f,w,c);f.panel='battle';c.log(act[2])
      f.host=Math.min(full(c),f.host)
      w.guard=Math.min(40,w.guard)
      if(w.id==='king'&&w.hp[0]&&!w.hp[1])w.hp[1]=1
      if(!w.hp[w.aim])w.aim=w.hp.indexOf(Math.max(...w.hp))
      respond(c,false,!w.hp.some(Boolean))
      },group)
    }
    if(c.fame>=15)option(add,'renown','Call the banners of your victories','One act of glory. Gain 1 thunderbolt per 10 deeds (up to 5), and restore 12 host.',()=>{
      const n=Math.min(5,Math.floor(c.fame/10))
      f.glory=true;f.stock.bolt+=n;f.host=Math.min(full(c),f.host+12);f.panel='battle'
      c.log('From every world that knows the name of '+title(c)+' comes an answer. '+n+' spears of thunder fall at your feet.')
    },'Renown')
  }
}
export function endingText(c){
  const f=c.f
  if(f.end==='eclipse')return 'The night of Avarra has no end. Beyond the last stair the Black Sun hangs in a heaven empty of stars. The tale of '+band(c)+' ends here.'
  return title(c)+', Slayer of the Black Sun. '+(f.hard?'The ascendant tyrant has fallen. ':'')+'Victorious in '+f.round+' rounds.\nFree realms — '+join(whole(c).map(k=>names[k]))+'. Lost — '+join(f.burned.map(k=>names[k]))+'. Fallen champions — '+join(f.dead)+'.'
}
export function epilogue(c,add){
  const f=c.f
  for(const k of f.party)option(add,'honour'+k,living(c,k)?'Hail '+k:'Remember '+k,champions[k].role,()=>{
    c.log(living(c,k)?champions[k].song:f.end==='eclipse'?champions[k].vow+'\n\nThe wind goes over the place where '+k+' fell.':champions[k].fall)
  },'The roll of heroes')
  for(const id of domains)option(add,'look'+id,'Look towards '+names[id],kept(c,id)?'Free.':'Destroyed.',()=>c.log(kept(c,id)?risen[id]:death[id]),'The far kingdoms')
}
