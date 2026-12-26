// One active front, as many sectors as the foe requires. All transformations
// are computed on small combat values, never on a cloned game. Buttons show
// the actual outcome. The parent settles victory, collapse and the sun clock.
import {foes,arm,trait,mastery,chosen,troop,armPower,weaponName,option,sum,title,join} from './common.mjs'
import {champions,fire,full,firstGuard,cargo,inventory} from './muster.mjs'

const strongest=arr=>arr.indexOf(Math.max(...arr))
const living=hp=>hp.flatMap((n,i)=>n?[i]:[])
const broken=hp=>hp.filter(x=>!x).length
const target=(hp,i)=>hp[i]?i:strongest(hp)
const tally=hp=>hp.join('/')
export const rules='Destroy every sector. A living sector strikes the host after your blow. Its current force is in brackets. Broken lines cannot attack. Any guard left over carries through the battle. After two consecutive Shield walls the enemy can go round them. Use a different blow to secure your flanks. Host lost carries into the next battle.\n\nChange target freely. Gain fire with ordinary blows. Spend it on Nova or Godsplitter. You can call one champion and use one supply between blows. Neither takes a round. Normal rest restores your personal health only. Host at zero means defeat.'
export function begin(c,id,boost={}){
  const f=c.f,d=foes[id],hp=[...d.hp]
  if(chosen(c,'shadow'))hp[strongest(hp)]-=6
  if(boost.cut)hp[strongest(hp)]=Math.max(1,hp[strongest(hp)]-boost.cut)
  const banned=id==='king'?signature(c):''
  f.war={id,hp,turn:0,guard:firstGuard(c)+(boost.guard||0),fire:Math.min(9,fire(c)+(boost.fire||0)),aim:strongest(hp),
    last:'',where:-1,cry:false,stock:false,sub:'',skill:false,banned,formation:chosen(c,'aerial')}
  f.panel='battle'
  c.log(id==='thorn'&&f.great.includes(id)
    ?'The prince rides past you with the rope still round his wrists. “There!” He points with both hands. The headsman has turned the sluice beneath the scaffold. All the blood of the earlier killings flows back through the stone. Ten thousand helms turn towards you.'
    :d.entry)
  if(banned)c.log('“I have seen you fight, '+title(c)+'. Look on the faces of the fallen.” Every skull on the tyrant’s shield speaks the name of your deadliest art. '+moves[banned][0]+' is bound until you break the shield.')
  if(id==='king'&&f.nameless)c.log('Six names come out of the mouths of the skulls. Six dead warriors kneel on the stones. Varkesh shakes his shield. The seventh mouth keeps opening and closing as you ride straight at him. Every blow is yours to use.')
}
function incoming(c,w,hp=w.hp){
  const d=foes[w.id]
  return hp.map((v,i)=>{
    if(!v)return 0
    let n=d.force+Number((w.turn+i)%2===0)+Number(c.f.assault&&c.f.hard)*2
    if(w.id==='gate'&&i===1&&w.turn%2)n+=5
    if(w.id==='wyrm')n+=2*broken(hp)
    if(w.id==='king'&&i===2&&w.turn%2)n*=2
    return n
  })
}
export function combatText(c){
  const f=c.f,w=f.war,d=foes[w.id],force=incoming(c,w)
  const foesAt=d.parts.map((name,i)=>name+' '+(w.hp[i]?w.hp[i]+' ('+force[i]+')':'—')).join(' · ')
  let prompt='Force in brackets. Clear all sectors. Free supply and war cry between blows.'
  if(w.sub==='cries')prompt='Once per champion per expedition. '+(f.used.length?'Spent — '+join(f.used)+'.':'All ready.')
  if(w.sub==='supply')prompt=inventory(c)+'.'
  const ward=w.banned&&w.hp[3]?' The shield binds '+moves[w.banned][0]+'.':''
  if(w.walls>=2)prompt+=' Flanks exposed. Another Shield wall lets attacks bypass guard.'
  const fleet=chosen(c,'aerial')?(w.formation?' Sky fleet ready.':' Shield wall or Rally reforms the fleet.'):''
  return d.name+' · round '+(w.turn+1)+'. '+d.intent+ward+fleet+'\n'+foesAt+'\n\n'+
    title(c)+' · '+weaponName(c)+' +'+armPower(c)+' · target '+d.parts[w.aim]+'.\nHost '+f.host+'/'+full(c)+' · guard '+w.guard+' · fire '+w.fire+'/9. '+prompt
}
const moves={
  strike:['Drive the attack','Strike your target and build 2 fire.'],
  volley:['Rain of spears','Hit your target and the next standing sector. Gain 1 fire.'],
  shield:['Shield wall','Strike and build guard. Gain 1 fire. After two walls, change blows or be flanked.'],
  feint:['Vanish in the clash','A swift cut. Silence the strongest reply. Gain 1 fire.'],
  rally:['Rally the host','Restore host as you strike. Spend 1 fire.',1],
  nova:['Nova','Consume all fronts in starfire. Spend 5 fire.',5],
  cleave:['Godsplitter','A single devastating blow. Spend 4 fire.',4],
}
const signature=c=>c.f.nameless?'':Object.keys(c.f.repertoire).sort((a,b)=>c.f.repertoire[b]-c.f.repertoire[a])[0]||''
export const omen=c=>c.f.nameless?'The shield of Varkesh cannot bind a nameless rider.':signature(c)?'The shield of Varkesh will bind '+moves[signature(c)][0]+', your most used blow in the outer kingdoms. Shatter the shield to use it again.':''
const cuts={
  strike:'You drive into the heart of the enemy. Behind you, a thousand beating wings.',
  volley:'At your word the spears go up like a sunrise over a forest of iron.',
  shield:'Shields lock around you. The impact shakes the peaks of the world.',
  feint:'The enemy turns to meet your charge. You are already behind them.',
  rally:'You tear the banner from its broken shaft and lift it in both hands. All along the shattered line the wounded rise.',
  nova:'The fire of the stars pours through you. You open your fist and a wave of white flame rolls out across the firmament.',
  cleave:'The sky breaks along the path of your blow. For a hundred leagues below you a line of fire blazes on the earth.',
}
function outcome(c){
  const f=c.f,w=f.war
  return {hp:[...w.hp],guard:w.guard,fire:w.fire,host:f.host}
}
function hit(o,i,n){o.hp[i]=Math.max(0,o.hp[i]-n)}
const all=(o,n)=>o.hp.forEach((_,i)=>hit(o,i,n))
// Only the death of the Crown permits a finishing blow on Varkesh.
function shieldKing(w,o){
  if(w.id==='king'&&o.hp[0]&&!o.hp[1])o.hp[1]=1
}
function finish(c,o,before=broken(c.f.war.hp)){
  if(c.f.war.id==='legion')o.host+=4*(broken(o.hp)-before)
  o.host=Math.max(0,Math.min(full(c),o.host));o.guard=Math.min(40,Math.max(0,o.guard));o.fire=Math.min(9,Math.max(0,o.fire))
  return o
}
function attack(c,key){
  const f=c.f,w=f.war,aim=w.aim,d=foes[w.id],x=armPower(c)
  const o=outcome(c),p=key==='strike'?2:1
  const cost=moves[key][2]||0
  o.fire+=cost?-cost:p+Number(arm(c,'staff'))
  if(key==='strike')hit(o,aim,10+x+Math.floor(mastery(c,'blade')/2))
  if(key==='volley'){
    const n=6+Math.floor(x/2)+Math.floor(mastery(c,'wild')/3)+Number(troop(c,'Vala'))*2
    const ids=living(w.hp),at=ids.indexOf(aim)
    if(w.formation)all(o,n)
    else for(const i of new Set([aim,ids[(at+1)%ids.length],arm(c,'bow')?ids[(at+ids.length-1)%ids.length]:aim]))hit(o,i,n)
  }
  if(key==='shield'){
    hit(o,aim,5+x+5*Number(arm(c,'axe'))+4*Number(troop(c,'Orsha'))+4*Number(chosen(c,'sappers')))
    o.guard+=10+Math.floor(mastery(c,'craft')/2)+Math.min(5,trait(c,'guard'))
  }
  if(key==='feint')hit(o,aim,7+Math.floor(x/2)+Math.floor(mastery(c,'guile')/2))
  if(key==='rally'){
    hit(o,aim,4+Math.floor(x/2))
    o.host+=7+Math.floor(mastery(c,'heart')/2)+Number(arm(c,'horn'))*4+Number(c.past==='court')*5
  }
  if(key==='nova')all(o,8+Math.floor(x/2)+Math.floor(mastery(c,'lore')/3)+4*Number(arm(c,'staff')))
  if(key==='cleave')hit(o,aim,25+x+Math.floor(mastery(c,'blade')/2))
  if(troop(c,'Adara')&&w.hp[aim]<d.hp[aim])hit(o,aim,2)
  if(troop(c,'Sen')&&w.where===aim)hit(o,aim,4)
  if(arm(c,'lance'))hit(o,aim,3)
  if(arm(c,'horn'))all(o,1)
  if(arm(c,'maul')){all(o,2);o.host--}
  if(f.won.includes('sea'))hit(o,aim,2)
  shieldKing(w,o)
  if(broken(o.hp)>broken(w.hp)){
    if(arm(c,'knives'))hit(o,strongest(o.hp),5)
    if(arm(c,'axe'))o.guard+=8
    if(arm(c,'lance'))o.fire+=2
    if(troop(c,'Iram'))o.host++
    if(chosen(c,'sappers'))o.host+=2
  }
  shieldKing(w,o)
  if(!sum(o.hp))return finish(c,o)
  if(w.id==='sea'&&o.hp[2])o.hp=o.hp.map((n,i)=>n?Math.min(d.hp[i],n+3):0)
  if(w.id==='spire'&&o.hp[2])o.fire--
  if(w.id==='thorn'&&o.hp[3]&&o.hp.includes(0))o.hp[o.hp.indexOf(0)]=6
  const force=incoming(c,w,o.hp)
  if(key==='feint')force[strongest(force)]=0
  const harm=Math.max(0,sum(force)-2*Number(troop(c,'Rann'))-2*Number(arm(c,'bow')))
  if(key==='shield'&&w.walls>=2)o.host-=harm
  else {o.host-=Math.max(0,harm-o.guard);o.guard=Math.max(0,o.guard-harm)}
  if(w.id==='winter'&&o.hp[0]&&w.last===key)o.host-=4
  return finish(c,o)
}
function special(c,k){
  const w=c.f.war,o=outcome(c),i=w.aim
  switch(k){
    case 'Adara':hit(o,i,12);o.fire+=2;break
    case 'Rann':o.guard+=22;break
    case 'Vala':all(o,7);break
    case 'Iram':o.host+=22;break
    case 'Sen':{
      const j=strongest(o.hp);hit(o,j,Math.ceil(o.hp[j]/2));break
    }
    case 'Aethra':o.fire=9;hit(o,1,8);break
    case 'Thane':all(o,5);o.guard+=10;o.fire+=2;break
    case 'Orsha':hit(o,i,18);hit(o,strongest(o.hp),6);break
    case 'life':o.host+=16+Number(chosen(c,'choir'))*6;break
    case 'bolt':hit(o,i,14);break
    case 'ward':o.guard+=15;break
    case 'horn':o.fire+=5;break
  }
  shieldKing(w,o)
  return finish(c,o)
}
const preview=o=>'Enemy '+tally(o.hp)+' · host '+o.host+' · guard '+o.guard+' · fire '+o.fire+(o.host<=0?' · DEFEAT':sum(o.hp)?'':' · victory')
function apply(c,o,key,line,respond){
  const f=c.f,w=f.war
  if(key){
    if(key==='shield'&&w.walls>=2&&sum(o.hp))line+=' The enemy pours around both ends of the wall, straight into your exposed ranks.'
    w.walls=key==='shield'?(w.walls||0)+1:0
    if(!f.assault)f.repertoire[key]=(f.repertoire[key]||0)+1
    if(key==='volley')w.formation=false
    if(chosen(c,'aerial')&&(key==='shield'||key==='rally'))w.formation=true
    w.turn++;w.last=key;w.where=w.aim;w.cry=false;w.stock=false
  }
  w.hp=o.hp;w.fire=o.fire;w.guard=o.guard;f.host=o.host;w.sub=''
  const fell=foes[w.id].parts.filter((_,i)=>!w.hp[i]&&!(w.fallen||[]).includes(i))
  w.fallen=w.hp.flatMap((v,i)=>v?[]:[i])
  w.aim=target(w.hp,w.aim)
  c.log(line+(fell.length?' Broken — '+fell.join(', ')+'.':'')+'\n'+preview(o)+'.')
  respond(c,Boolean(key),!sum(w.hp))
}
// A legend may change more than combat values (stores, cries or deadlines).
// Resolve the resulting position just like a free cry, including broken chains.
export function invoke(c,act,respond){
  const f=c.f,w=f.war,before=broken(w.hp)
  f.glory=true;f.panel='battle'
  act[3](f,w,c)
  const o=outcome(c)
  shieldKing(w,o)
  apply(c,finish(c,o,before),'',act[2],respond)
}
function freeMoves(c,add,respond){
  const f=c.f,w=f.war
  option(add,'back','Return to battle','',()=>{w.sub=''},'Commands')
  if(w.sub==='supply')for(const [k,[name,hint]] of Object.entries(cargo)){
    const o=special(c,k)
    option(add,'burn'+k,name+' ×'+f.stock[k],hint+' '+preview(o),()=>{
      f.stock[k]--;w.stock=true
      apply(c,o,'',name+'!',respond)
    },'Supplies',{disabled:!f.stock[k]?'None left':''})
  }
  if(w.sub==='cries')for(const k of f.party){
    if(f.dead.includes(k))continue
    const h=champions[k],o=special(c,k),again=f.used.includes(k)
    const repeat=f.assault&&f.party[0]===k&&!f.recalled
    option(add,'cry'+k,k+' · '+h.cry,h.use+' '+preview(o),()=>{
      if(again)f.recalled=true;else f.used.push(k)
      w.cry=true;apply(c,o,'',k+'! '+h.cry+'!',respond)
    },'War cries',{disabled:again&&!repeat?'Already sounded':''})
  }
}
export function duel(c,add,respond,warn){
  const f=c.f,w=f.war,d=foes[w.id]
  if(w.sub)return freeMoves(c,add,respond)
  w.hp.forEach((hp,i)=>{
    if(hp)option(add,'aim'+i,'Target '+d.parts[i]+' · '+hp,'Change the focus of your attack without spending a round.',()=>{w.aim=i},'Choose a target',{disabled:i===w.aim?'In your sights':''})
  })
  const risk=warn(c)
  for(const [k,[name,hint,cost=0]] of Object.entries(moves)){
    const o=attack(c,k)
    const end=!sum(o.hp)&&w.id==='king'&&o.host>0
    const danger=f.assault&&o.host<=0?' TOTAL DEFEAT.':!end?risk:''
    const blocked=k===w.banned&&w.hp[3]
    const info=k==='shield'&&w.walls>=2?'Flanked. Any reply ignores your guard.':k==='volley'&&w.formation?'The fleet hits every sector. Shield wall or Rally reforms it.':hint
    option(add,'hit'+k,name,info+' '+preview(o)+danger,()=>apply(c,o,k,cuts[k],respond),'Round '+(w.turn+1),{hours:1,disabled:blocked?'Break the Shield of skulls':cost>w.fire?'Need '+cost+' fire':''})
  }
  option(add,'cries','Champion’s war cry','Free. One per champion, one between blows.',()=>{w.sub='cries'},'Commands',{disabled:w.cry?'Used this round':''})
  option(add,'supply','Spend supplies',inventory(c)+'. One between blows.',()=>{w.sub='supply'},'Commands',{disabled:w.stock?'Used this round':''})
  option(add,'rules','Review the battle plan','',()=>c.log(rules),'Commands')
}
