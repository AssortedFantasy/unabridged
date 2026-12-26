// A name, private journal, public reputation and reusable gear sets. Real
// possessions only: changing outfits never duplicates or restores spent items.
import {past,trades} from './path/trades.mjs'
import {scene,actions as reputation,services} from './profile/rumour.mjs'
const group='Identity'
const slots=['head','body','hand','offhand','feet','charm','tool','back','mount']
const names=['First','Second','Third','Fourth']
const styles={
 anon:['Go unnamed','Hide your reputation on the old roads. Lose access to favours and challenges that rely on a name. Keeps you off the roll when you first join the Dawn Lancers.'],
 show:['Stand on your name','Let word of your deeds travel before you.'],
}
export const identities=[
 ['Sword of the marches','lists:champion','host:peace/host:victory/host:compact','fire:master'],
 ['Breaker of watches','heist:crown/heist:trial/heist:mercy','loop:tomorrow/loop:returned','bar:admitted'],
 ['Lamp of the drowned','below:rescue/below:abyss','deep:river/deep:divorce','fen:choir/fen:compact'],
 ['Sovereign of salt','sail:charted/sail:pilot','tide:govern/tide:admiral','road:merchant'],
 ['Friend to the unburied','after:raised/after:line','hall:ash/hall:drift/hall:deed','key:wake/key:ride/key:house'],
 ['Second sun','tower:split/tower:stars','void:flight','kite:round','words:graduate'],
 ['Steward of living things','plot:first','colony:step/colony:freight','pack:heir/pack:law','angle:ring'],
 ['Crowd favourite','cards:joined','arena:signed','stage:house','lists:sash'],
 ['Waykeeper','atlas:finish','hound:knot','crag:first'],
 ['The red judge','bar:admitted','host:peace/host:victory','heist:trial'],
 ['Songs for a new country','song:family/song:land','stage:company/stage:house','press:issue','library:reader/library:editor'],
 ['Hero of the common hearth','key:wake','core:home','feast:host/feast:crown/feast:star'],
 ['Of the old road','hound:child/hound:river/hound:king/hound:trees'],
 ['The divided','mirror:free/mirror:twins','dream:child/dream:charter'],
 ['Of the drowned clock','words:graduate','loop:tomorrow','logic:champion/logic:master'],
 ['The last astronomer','winter:team','void:flight','study:star'],
 ['Beloved of Fortune','inn:champion/cards:champion'],
 ['Grandmaster','lists:master/monk:fifth'],
 ['Pilgrim','shrine:saint/shrine:church'],
 ['War leader','host:marshal/host:victory'],
 ['The climber','crag:first'],
 ['The undefeated','arena:champion/lists:champion'],
 ['Master of the hunt','hunt:share/hunt:first'],
 ['The giant’s surgeon','marrow:whole/marrow:ace'],
 ['Destroyer of chains','gaol:escape/gaol:rescue'],
 ['Friend of wolves','pack:law/pack:heir'],
 ['A knight of barley','key:ride/key:wake/key:house'],
 ['The last of Avarra','hero:eclipse'],
 ['Slayer of the Black Sun','hero:slayer'],
 ['Rider of four lives','nomad:saga'],
 ['Keeper of the long kitchen','profile:kitchen'],
 ['The one who moved the sky','banner:fall','plateau:charter/glacier:lift'],
 ['The far neighbour','far:home','last:whole/river:beacon'],
 ['Champion of the rooftops','derby:roofs/tenement:cup'],
 ['Friend of the Two Pins','hostages:free'],
 ['Master of two herds','truce:stand','nomad:stud/nomad:herd'],
 ['Warden of the Fifth Cut','canal:fifth'],
 ['The ninth key','ball:open','ball:house']
]
function unlocked(c){
  return identities.filter(([, ...tasks])=>tasks.every(step=>step.split('/').some(c.done)))
}
function profile(c){
  const i=c.state.identity||{}
  const who=[c.name,i.title,c.job&&trades[c.job]?.name].filter(Boolean).join(' · ')
  const rows=[who]
  if(c.past)rows.push(past[c.past]?.[2])
  if(i.note)rows.push(i.note)
  rows.push(c.fame+' recorded deeds · '+Object.keys(c.state.seen).length+' places visited')
  if(i.anon)rows.push('You travel incognito on the old roads.')
  const doors=c.f.doors
  if(doors?.length)rows.push('The long kitchen · '+doors.map(k=>c.place(k).name).join(' ↔ ')+(doors.length===1?'. Hang the other door at a different friendly house or safe house for 1 wood.':'. Each crossing costs a loaf.'))
  if(c.f.porters)rows.push('Local guides for '+c.f.porters+' more road journeys.')
  for(const [at,day] of Object.entries(c.f.yards))if(day>c.day)
    rows.push('Your timber at '+c.place(at).name+' goes to repay losses. Collect again on day '+(day+1)+'.')
  return rows.join('\n\n')
}
function sets(c,add){
  const f=c.f
  for(let i=0;i<4;i++){
    const old=f.sets[i],defaultName=old?.name||names[i]+' outfit'
    if(old){
      const kept=Object.entries(old.gear).filter(([,k])=>c.state.bag[k])
      const missing=Object.keys(old.gear).length-kept.length
      add('use'+i,'Put on '+old.name,{group:'Loadouts',hint:kept.map(([,k])=>c.item(k).name).join(', ')+(missing?' · '+missing+' missing':''),hours:0},()=>{
        c.state.gear=Object.fromEntries(kept)
        c.log('You change into '+old.name+'.'+(missing?' Some pieces are missing.':''))
      })
    }
    add('set'+i,old?'Replace '+old.name:'Save current outfit '+(i+1),{group:'Loadouts',input:{label:'Outfit name',initial:defaultName,limit:30},hours:0},name=>{
      const gear=Object.fromEntries(slots.filter(k=>c.state.gear[k]).map(k=>[k,c.state.gear[k]]))
      f.sets[i]={gear,name:name||defaultName}
      c.log('You can now change into '+f.sets[i].name+' from Equipment.')
    })
  }
}
const home='go:green helm go:woods cut:2 cut:1 wait wait wait window go:green tell go:market buy:rope go:green go:woods home go:green'.split(' ')
const trip=(id,words)=>words.split(' ').map(k=>k.includes(':')||k==='rest'?k:id+':'+k)
const stride=trip('heist','go:market go:heistDen hire1 case enter to1 take to3 turn0 to4 take to3 to2 to0 out sell go:market')
const firstDoor=[
  'go:green','go:vine','go:steppe','nomad:carry',
  Array.from({length:4},(_,i)=>[i?['nomad:heir0']:[],Array(4).fill(['nomad:cross','nomad:answer2'])]),
  'nomad:out','go:vine','go:green','go:woods','wood','go:green','profile:stay','profile:hinge']
export default {
 id:'profile',title:'Name and reputation',needs:['heist','key','feast','path','nomad'],guide:{at:'inn',text:'Keep private notes, name your character and save outfits in Character.'},
 profile,scene,init:()=>({sets:{},titles:false,speaking:'',porters:0,echo:0,responses:{},closed:{},shelter:{},yards:{},doors:[]}),
 items:{
   prBone:{name:'Speaking knuckle',desc:'One of the old soldiers answers your questions.',tags:'bone relic',slot:'charm',traits:{spirit:3,lore:1}},
   prPattern:{name:'Gelding’s hinge',desc:'A pattern for a joint that can stand twice the load.',tags:'tool metal',slot:'tool',traits:{craft:1,might:2}}
 },
 modify(c){if(c.f.porters>0)return a=>{
   if(a.id.startsWith('go:')&&a.hours){a.hours=0;a.hint='Local runners guide you.';a.runners=true}
 }},
 after(c,a){
   if(a.runners)c.f.porters--
   if(!c.hp&&c.f.echo){
     c.f.echo--; c.heal(4)
     c.log('From the far bank someone shouts a refusal. You draw breath.')
   }
 },
 actions(c,add){
   reputation(c,add);services(c,add)
   const i=c.state.identity||{}
   if(c.f.titles){
     add('back','Back to identity',{hours:0,group},()=>{c.f.titles=false})
     const pick=label=>{c.state.identity={...i,title:label};c.f.titles=false;c.log(label?'You introduce yourself as '+c.name+', '+label+'.':'You let your name stand alone.')}
     identities.forEach(([title,...checks],n)=>{
       if(checks.every(x=>x.split('/').some(c.done)))add('style'+n,title,{hours:0,group},()=>pick(title))
     })
     if(i.title)add('plain','Set aside your title',{hours:0,group},()=>pick(''))
   }else{
     add('name',i.name?'Change name':'Choose a name',{group,hours:0,input:{label:'What are you called?',initial:i.name||'',limit:32}},answer=>{
       c.state.identity={...i,name:answer};c.log('You go by '+c.name+'.')
     })
     add('note','Write in your journal',{group,hours:0,input:{label:'Personal notes',initial:i.note||'',limit:2500}},answer=>{
       c.state.identity={...i,note:answer};c.log(answer?'You put the journal away.':'You clear your notes.')
     })
     const titles=unlocked(c).length
     if(titles)add('titles','Choose a title ('+titles+')',{group,hours:0},()=>{c.f.titles=true})
     const [label,hint]=i.anon?styles.show:styles.anon
     add('mask',label,{hint,group,hours:0},()=>{
       c.state.identity={...i,anon:!i.anon}
       c.log(i.anon?'You put your hood back.':'A change of posture, a limp and an accent picked up on the roads. Your shadow alone would know you.')
     })
   }
   sets(c,add)
 },
 tests:[
  {name:'a kitchen between two homes under a borrowed name',steps:[firstDoor,
    'go:market','go:pass','go:high','rest','rest','profile:stay','profile:hinge','profile:mask','profile:passage','profile:passage'],
    check:c=>c.at==='high'&&c.done('profile:kitchen')&&c.f.doors.join(' ')==='green high'&&c.has('wood')},
  {name:'the cook walks out on a protection racket',steps:[firstDoor,stride,
    'profile:firstloved','profile:stay','profile:hinge','profile:take','go:green','go:inn','profile:stay','profile:hinge','profile:passage'],
    check:c=>c.at==='green'&&c.f.closed.market&&c.f.doors.join(' ')==='green inn'&&!c.has('wood')},
  {name:'taking off a supper belt is no injury',steps:[
    'path:past','path:pastsiege','path:trainblade','path:takeward','profile:set0',
    'go:coreBoar','boar:name','boar:seatmouth','boar:match','boar:eat0','boar:eat3','boar:eat8','boar:eat9','boar:eat13',
    'go:inn','go:green','go:woods','go:corePit',Array(14).fill(['pit:free','pit:cut1','pit:pack']),
    'wear:coreBelt','rest','profile:use0','path:trainblade','path:takeedge','wear:coreBelt','rest','profile:use0'],
    check:c=>c.baseRank('blade')>=6&&!c.state.flags.path.bandage&&!c.state.flags.path.paid&&c.hp===20&&c.maxHp===20},
  {name:'one good turn pays for a bad one',steps:[home,stride,'profile:firstmaker','profile:teach','profile:surety','profile:ask',
    'path:past','path:pastsiege','path:trainblade','path:takeward','profile:house',
    c=>c.f.yards.market===c.day+5?'rest':'still owe six mornings',Array(17).fill('rest'),'profile:timber'],
    check:c=>c.f.closed.market&&c.f.shelter.market==='safe'&&c.count('wood')===3&&c.hp===c.maxHp},
  {name:'protection money closes the family door',steps:[home,stride,'profile:take','profile:teach'],
    check:c=>c.f.closed.market&&!scene(c)},
  {name:'a place at three tables',steps:[
    trip('key','turn ask go:green prints bait go:woods red sit go:green home up hush inside duck share roll wake'),home,
    trip('feast','go:market buy:wood buy:wood go:green go:vine go:feastHouse sign seat0 go:feastHearth addbread addfeastCurd cookfire serve go:feastHouse expand bed favor0'),
    trip('feast','seat1 go:feastHearth addfish addherb cookpot serve go:feastHouse bed rest rest turn0 turn1 laundry seat2 go:feastHearth addfeastCap addherb cookfire serve go:feastHouse bed rest rest'),
    'profile:titles','profile:style11'],check:c=>c.state.identity.title==='Hero of the common hearth'},
  {name:'take a name and keep an outfit',steps:[{id:'profile:name',answer:'Kitt'},'wear:knife',{id:'profile:set0',answer:'Fisher'},'remove:knife','profile:use0','go:green','go:market','sell:knife','profile:use0'],
    check:c=>c.name==='Kitt'&&c.f.sets[0].name==='Fisher'&&!c.wears('knife')&&!c.has('knife')},
  {name:'leave a note',steps:[{id:'profile:note',answer:'The rooms have no corners.'},'profile:mask'],check:c=>c.state.identity.anon&&c.state.identity.note.endsWith('corners.')}
 ]
}
