// Exports huntLodge off pass. huntHorn, huntShell, huntSinew, huntGall, huntGold,
// huntSalt and huntMilk. Milestones hunt:first, hunt:cradle, hunt:crown<country>,
// hunt:share and one of hunt:wall/mint/nursery/court/common.
// Passage exports hunt:passage, ringroad, charter (20 households), kin0/1/2, families, allSigns,
// spate, fourLights, whiteDog and fullPunt. Wildlife readers can inspect
// flags.hunt?.passage?.sites?.[at] for grass, wolves, birds and beetles.
import {beasts,countries} from './hunt/beasts.mjs'
import {arms,coats,packs,stock,stockItems,armory,ranges,rank} from './hunt/arms.mjs'
import {count,seen,census,danger,change,season,settlement,density,roles,tend} from './hunt/land.mjs'
import {traits,begin,fightScene,fight} from './hunt/fight.mjs'
import {lead,hearing,office,roadside,claimant,weaken,verdict,returned} from './hunt/ule.mjs'
import {tests} from './hunt/routes.mjs'
import {enrich,goods,bench,pattern,forecast} from './hunt/field.mjs'
import {campID,campPlace,campScene,passageBoard,trackLead} from './hunt/passage.mjs'
import {rangeGoods} from './hunt/range.mjs'
import {advance} from './hunt/bands.mjs'
import {gifts} from './hunt/kinship.mjs'
import {floodTick} from './hunt/flood.mjs'

const lodge='huntLodge'
const places={
  [campID]:campPlace,
  [lodge]:{name:'The Long Kennel',links:['pass'],
    desc:'Wet wool, black tea and five enormous fireplaces. An old woman with a boar spear is shoeing a three-legged dog. Over the lintel someone has written “Bring the other hunters home.”'}
}
for(const land of Object.values(countries))places[land.place]={name:land.name,links:[],desc:land.desc}

const meals={
  cold:['Cold lunch',{},'No cost.'],
  honey:['Honeycomb',{bread:1},'One extra breath.'],
  soup:['Onion soup',{herb:1},'Three extra beats before escape.'],
  pepper:['Peppered fish',{fish:1},'One extra power on hits.'],
  broth:['Bone broth',{salt:1},'One extra block with Hold guard.']
}
const menu=(f,page)=>{f.page=page}
const field=h=>countries[beasts[h.id].home]
function camp(c) {
  const f=c.f
  return arms[f.weapon].name+' '+rank(f)+' · '+coats[f.coat][0]+' · '+packs[f.pack][0]+' · '+meals[f.meal][0]+
    '. '+seen(f)+' species. Next census in '+(3-f.wins%3)+' hunts.'+(f.veteran?' Red writs · sweeps track your last distance.':'')
}
function charge(f) {
  const cost={...packs[f.pack][1]}
  if(f.pact!=='common')for(const [k,n] of Object.entries(meals[f.meal][1]))cost[k]=(cost[k]||0)+n
  return cost
}
function page(c) {
  const f=c.f,b=beasts[f.writ],land=countries[f.land]
  switch(f.page){
    case 'outfit':return 'Choose a pattern to pair a hunting share with any suitable material from your bag. Wear the finished piece from Character, even away from the lodge. Craft 4 cuts two hours from each job.'
    case 'pattern':return pattern(c)
    case 'claims':return hearing(c)
    case 'ranges': return 'Ulla has coloured the ranges by the number of coffins needed in a hard year. Start on the common. Two local species bring out the crown.'
    case 'list': return land.desc+' '+land.hazard+' '+census(f,land.id)+'.'
    case 'census': return census(f,land.id)+'. Stocks run from 0 to 4. Scarce food or abundant predators reduce a stock. Abundant food or scarce predators help it grow. Absent stocks need reintroduction.'+
      (f.rangers[land.id]?' Your keeper watches '+beasts[f.rangers[land.id]].name+'.':'')
    case 'prep': return b.name+' · '+(b.hp+danger(f,b.id)*3-(b.id==='founder'?4*returned(f):0))+' life. '+b.report+' '+traits[b.trait]+'\n\n'+
      land.hazard+' '+forecast(c,land).report+'. '+packs[f.pack][2]+' '+meals[f.meal][2]+' Provisions spent on departure.'
    case 'arms':return arms[f.weapon].moves.slice(0,rank(f)).map(([name,zones,,, ,note])=>name+' ('+[...zones].map(i=>ranges[i]).join(', ')+'). '+note).join(' ')+
      (rank(f)===3?' '+arms[f.weapon].master:'')+' '+coats[f.coat][2]+
      '\n\nGrazers give horn, diggers scale, hunters gut, thieves gall and crowns marrow. Forge with the first share, ore for the second technique and iron for mastery.'
    case 'book':return 'The hide goes here, the head there, the names of your friends along the bottom. The page on how to be afraid has worn clean through.'
    default:return f.wins?'Ulla noses through the day’s reports. “Choose your trouble.”':'“I’m Ulla. Coin for a clean kill or a safe capture. Better still if you can teach them to live here.” Start with the plough sow on Harebell Common.'
  }
}
function scene(c) {
  const f=c.f,h=f.h
  if(c.at===campID)return campScene(c,f.passage)
  if(c.at===lodge)return camp(c)+'\n\n'+page(c)
  if(!h||c.at!==field(h).place)return claimant(c)
  if(h.phase==='fight')return fightScene(c)
  const b=beasts[h.id]
  if(h.phase==='take')return b.name+' · '+(h.live?'asleep':'dead')+'. '+b.anatomy.map((p,i)=>p.name+(h.parts[i]?' intact':' broken')).join(', ')+'.'
  const a=forecast(c,field(h))
  return b.report+'\n\n'+(h.stage<2?(h.stage?'Which feeding sign?':'Which trail?')+' A good pick buys one more beat in the fight. A mistake costs 2 health.':'Choose your opening distance. Close → reach → far. The beast attacks after you each beat. Dodge or fully block its attacks to read it for live capture, or aim for the body to kill it. '+a.report+'. '+a.label+' ('+a.need+'). '+a.desc)+
    ' '+field(h).hazard+' Time left '+(h.until-c.hour)+' hours. Rest loses the trail.'
}
function flee(c,text) {
  c.log(text+' The kennel dogs lead you back to Ulla.')
  c.f.h=null;c.move(lodge)
}
function start(c) {
  const f=c.f,b=beasts[f.writ],pack=countries[b.home].pack
  f.h={id:b.id,phase:'trail',stage:0,clues:0,hide:false,danger:danger(f,b.id),herd:pack.some(id=>id!==b.id&&count(f,id)>=3),
    until:c.hour+10,order:[c.rand(3),c.rand(3)],marked:false}
  c.move(field(f.h).place)
  c.log('You wrap your provisions in a sheet of yesterday’s news and set off. '+b.report)
}
function finish(c,live) {
  const f=c.f,h=f.h
  h.phase='take';h.live=live
  if(!live&&h.id!=='founder')change(f,h.id,-1)
  c.xp(live?'heart':'blade',3)
  c.log(live?'You throw the weighted net on the intake of a breath. It settles like a blanket. The heartbeat under your palm slows.':
    'A last breath blows the dust out of the grass. The dogs gather round you without a sound.')
}
function done(c,key) {
  const f=c.f,h=f.h,b=beasts[h.id],first=!f.records[b.id],pay=4+b.slot+h.danger*2+(first?3:0)+(f.pact==='mint'?4:0)
  const record=f.records[b.id]??={dead:0,live:0,free:0,best:99}
  record[h.live?'live':'dead']++
  if(key==='free')record.free++
  record.best=Math.min(record.best,h.beat+Number(!h.live))
  f.wins++;c.give('coin',pay); c.xp('wild',2)
  c.mark('first','Earned the Long Kennel’s first share')
  if(h.live)c.mark('cradle','Brought a great beast in alive')
  if(b.slot===4)c.mark('crown'+b.home,'Answered the writ for '+b.name)
  c.move(lodge); f.h=null; f.page='list'; f.pack='kit'; f.meal='cold'
  c.log('Ulla pays you '+pay+' coin. “Write the last part down while it still hurts.”')
  if(f.wins%3===0){
    if(f.pact==='mint'){
      const stock=field(h).pack.filter(id=>count(f,id)>0)
      if(stock.length){
        const prey=c.pick(stock)
        change(f,prey,-1);c.log('The mint collects its share from '+beasts[prey].name+'.')
      }
    }
    season(c)
  }
  if(first&&f.wins===1)c.log('Ulla opens the old claims book. Ask her about the sixth share.')
}
function stalk(c,add) {
  const f=c.f,h=f.h,land=field(h),b=beasts[h.id]
  if(h.stage<2){
    const j=h.stage
    for(let i=0;i<3;i++){
      const off=(i+3-h.order[j])%3
      const other=off?beasts[land.pack[(b.slot+off*(j+1))%5]]:b
      add('trail'+i,other.signs[j],{group:'Read the ground',hint:h.marked||c.rank('wild')+c.trait('sight')>=6?other.name:''},()=>{
        h.stage++;h.marked=false
        if(!off){h.clues++; c.xp('wild'); c.log('Nip gives one wag without taking his nose off the ground. You gain a beat before the beast can get away.')}
        else {const before=c.hp;c.hurt(2); c.log(other.name+' saw you first. You lose '+(before-c.hp)+' health getting clear. The dogs pick up the scent again.')}
      })
    }
    const white=c.done('hunt:whiteDog')
    if(!h.marked)add('study',white?'Call the two dogs':'Consult the hound',{hours:white||c.rank('lore')>=3?0:1,hint:'Identify each sign.'},()=>{
      h.marked=true;c.log(white?'The white dog runs the line while Nip waits at the fork. You can tell by the pitch of the answer whether it is safe to follow.':'Nip sniffs each mark and points a brown nose at the right entry in the book.')
    })
  }else{
    if(!h.hide)add('blind',land.ambush,{cost:h.clues===2||c.rank('guile')+c.trait('stealth')>=3||c.wears('huntFolded')?{}:{wood:1},hours:c.rank('craft')>=5?1:2,hint:'Stun the beast for the first beat.'},()=>{
      h.hide=true;c.log('You settle into cover and let the little birds get used to you.')
    })
    for(const [i,r] of ranges.entries())add('open'+i,'Engage · '+r,{hours:0,group:'Approach',hint:'Waiting or resting during a fight loses the beast.'},()=>{
      h.pos=i;h.front=forecast(c,land);begin(c,h);weaken(f,h)
    })
  }
}
function out(c,add) {
  const h=c.f.h
  if(!h||field(h).place!==c.at)return
  if(h.phase==='take'){
    if(h.id==='founder')verdict(c,add)
    else settlement(c,add,done)
    return
  }
  if(h.phase==='trail')stalk(c,add)
  else fight(c,add,finish,flee)
  add('flee','Withdraw to the lodge',{group:'Retreat',hours:1,hint:'Forfeit provisions and pay.'},()=>flee(c,'You give the long whistle.'))
}
const lessons={
  feet:['Drawing a beast','You start each beat at one of three distances. Read what the next sweep will cover. A step changes distance by one and usually restores breath. Rolling crosses two distances but costs breath. If you do neither, consider blocking.'],
  steel:['Where to hit','Body hits cost the beast full life. Hit a part to wound it and deal half the life damage. A broken part wastes the beast’s turn whenever it would strike with it, even on the very beat it breaks. Stuns also spend a beat of the rotation.'],
  tag:['Using the cradle','You know enough to throw the net when you have read both parts and filled the readings tally. To read, make a live attack miss or block all its damage. Even a body attack counts towards the tally. A decoy saves time. Release gets you milk and one forge share.'],
  field:['Making a living','Read the report before following prints or feeding signs. If you get both right, build a free blind. Pack supplies cost goods each hunt. Gear is yours forever. Rest here before a writ. A hunt lost in the field costs its preparations.'],
  land:['Looking after the range','Culling abundant animals keeps them from eating up the country. More than two means a tougher hunt and more pay. At zero a species stays away until the nursery or a keeper brings it back. Every third writ changes the stocks together.']
}
function house(c,add) {
  const f=c.f
  function open(id,label,next,fn=()=>{},hint='',disabled='',group='Kennel'){
    add(id,label,{group,hours:0,hint,disabled},()=>{menu(f,next);fn();c.log(label+'.')})
  }
  if(f.page==='home'){
    open('board','Read the writs','ranges')
    open('arms','Fit weapons and coats','arms')
    open('outfit','Make travelling gear','outfit')
    open('book','Read the hunters’ manual','book')
    if(f.wins)add('trade','Buy ore and iron',{cost:{coin:9},hours:1,hint:'One ore, one iron.'},()=>{
      c.give('ore');c.give('iron');c.log('Ulla gives you the bag from the Delve, still warm from the mule’s back.')
    })
  }
  if(f.page==='ranges')for(const land of Object.values(countries))
    open('range'+land.id,land.name,'list',()=>{f.land=land.id},census(f,land.id),seen(f)<land.need?'Record '+land.need+' species':'','Writs')
  if(f.page==='list'){
    const land=countries[f.land],k=land.pack.filter(id=>f.records[id]).length
    for(const id of land.pack){
      const b=beasts[id],r=f.records[id],n=count(f,id)
      open('writ'+id,b.name+' · '+roles[b.slot]+' · '+density[n],'prep',()=>{f.writ=id},
        c.item(stock[b.slot]).name+'. '+(r?'Taken alive '+r.live+', killed '+r.dead+', best '+r.best+' beats. ':'' )+b.report,
        !n?'Raise stock at the nursery':b.slot===4&&k<2?'Record two local species':'','Writs')
      if(r?.free)add('notes'+id,'Read about '+b.name,{hours:0,group:'Field notes'},()=>c.log(b.release))
    }
    open('census','Manage stocks','census')
    open('board','Change range','ranges')
  }
  if(f.page==='census'){tend(c,add,f.land);open('back','Back to writs','list')}
  if(f.page==='prep'){
    add('start','Leave on the hunt',{cost:charge(f),hours:1,hint:'Provisions apply to one hunt. Return here to change them after a retreat.',
      disabled:count(f,f.writ)?'':'The last of this species has gone. Change quarry or restore its stock.'},()=>start(c))
    open('back','Change quarry',f.writ==='founder'?'claims':'list')
    for(const [kind,table,group] of [['pack',packs,'Pack'],['meal',meals,'Kitchen']])
      for(const [id,[name,cost,hint]]of Object.entries(table))if(id!==f[kind])
        open(kind+id,name+(Object.keys(cost).length&&!(kind==='meal'&&f.pact==='common')?' · '+Object.keys(cost).join(', '):' · free'),'prep',()=>{f[kind]=id},hint,'',group)
  }
  if(f.page==='arms')armory(c,add)
  if(f.page==='outfit'||f.page==='pattern')bench(c,add)
  if(f.page==='book')for(const [id,[name,text]]of Object.entries(lessons))add('read'+id,name,{hours:0},()=>c.log(text))
  office(c,add,open)
  if(f.page!=='home')open('home','Back to Ulla','home')
}
export default {
  id:'hunt',title:'The Long Kennel',needs:['atlas','path','ranch'],places,items:{...stockItems,...goods,...rangeGoods,...gifts},enrich,
  guide:{at:'pass',text:'Take a hunting writ at the Long Kennel or follow migrating rag oxen on the white road.'},
  init:()=>({page:'home',land:'Fold',writ:'',weapon:'spear',weapons:{spear:1},coat:'bare',coats:['bare'],pack:'kit',meal:'cold',
    records:{},stocks:{},rangers:{},h:null,season:0,wins:0,pact:'',veteran:false,
    end:'',joined:false,dossier:{},met:[],passage:null}),
  scene,
  actions(c,add){
    if(c.at===lodge)house(c,add)
    else if(c.f.h)out(c,add)
    else roadside(c,add)
    passageBoard(c,add)
  },
  tick(c,from,to){
    advance(c,to)
    floodTick(c,c.f.passage,to)
    const h=c.f.h
    if(!h)return
    if(c.at!==field(h).place){c.f.h=null;return}
    if(h.phase==='fight'||(h.phase==='trail'&&(to>=h.until||to-from>=8)))flee(c,'Time closes the track.')
  },
  after(c,a){
    const p=c.f.passage
    if(p?.follow!=null){
      // A trait may have shortened the wait by an hour. Don't move the
      // camp later if the player chooses to do something else in that hour.
      p.follow=null
      c.log('You finished the watch early. The herd hasn’t moved yet. Follow again to leave with it.')
    }
  },
  defeat(c){c.f.h=null},
  journal(c){
    const f=c.f
    if(f.h)return beasts[f.h.id].name+' · '+({trail:'Follow tracks and feeding signs.',fight:'Read both parts for capture, or strike to kill.',take:'Choose the guild share.'})[f.h.phase]
    return [f.wins&&lead(c),trackLead(c,f.passage)].filter(Boolean).join(' ')||undefined
  },
  tests
}

