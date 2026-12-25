import {camp,ground,inside,local,site,openCamp,supplies,ingredients,clamp,heat,aid,directions,daylight} from './fields.mjs'
import {button,nav} from './kit.mjs'
import {goods} from './stores.mjs'
import {exposure,meal,room} from './life.mjs'

const names={deer:'red hind',grouse:'blackcock',fish:'river trout',hare:'leveret',duck:'reed duck',fox:'white fox',goat:'ridge goat',lark:'sand quail'}
const size={deer:4,goat:4,fox:3,hare:2,grouse:2,duck:2,fish:2,lark:1}
const trace={
  deer:'Two pointed slots and a great dark splash of urine.',
  grouse:'Three long toes in a fan, with a second smaller print in between.',
  duck:'A little triangle of flattened reeds. An oily ripple goes out from it.',
  fish:'A tail pushes through the skin of the water as a fly goes down.',
  hare:'Paired marks and a scattering of round black pellets.',
  fox:'A neat line of prints as straight as the mark of a cord.',
  goat:'Two small moons at the edge of a crumbling shelf.',
  lark:'A grey streak passes very low over the ground.',
}
export const patch=c=>c.f.patches[site(c)]
function mutate(c) {
  return c.f.patches[site(c)]??={until:0,cuts:0,till:0,study:false}
}
function browse(c) {
  const p=patch(c),t=ground(c),w=local(c)
  const count=p?.until>c.hour?p.cuts:0
  const swift=c.rank('wild')>=3||c.trait('sight')>=2
  const life=t.bag.slice()
  if (w.season==='spring'&&['p','f','m','h'].includes(t.key)) life.push('Egg','Sorrel')
  if (w.season==='summer'&&['p','f','h'].includes(t.key)) life.push('Honey','Berry')
  if (w.season==='autumn'&&['p','f','o'].includes(t.key)) life.push('Apple','Nut','Fungus')
  if (w.season==='winter'&&w.frost) life.push('Ice')
  if (w.wet && ['f','p','h'].includes(t.key)) life.push('Fungus')
  const until=24+Number(w.frost)*24
  return {life:[...new Set(life)],count,swift,until,max:(w.frost?2:3)+Number(!!p?.study)+Number(c.f.fold==='garden')}
}
function harvest(c,what,n) {
  const {count,until}=browse(c)
  const p=mutate(c)
  if (!count) p.until=c.hour+until
  p.cuts=count+1
  c.give(goods(what),n)
  c.xp('wild')
}
export function huntText(c) {
  const h=c.f.hunt,t=ground(c),w=local(c),p=patch(c)
  if (h) return [
    'Following a '+names[h.game]+' · distance '+h.range+' · alarm '+h.alert+'/5 · skill needed '+difficulty(c,h)+'.',
    'You need to close to 1 for a knife, 2 for a sling or 0 to catch by hand. A failed cast costs the trail. Draw the animal in your book instead at range 1.',
    'Wind toward '+w.direction+'. The animal is '+h.dir+' of you. '+(w.direction===h.dir?'Your scent is blowing straight at it.':'The wind favours a quiet approach.'),
  ].join('\n')
  if (!t.game) return 'There is no open ground here.'
  if (p?.till>c.hour) return 'The local game has scattered. Try another place or wait '+(p.till-c.hour)+' hours.'
  return trace[t.game]+' Signs of '+names[t.game]+'.'
}
function difficulty(c,h) {
  const w=local(c)
  return Math.max(1,size[h.game]+h.range+Math.floor(h.alert/2)+Number(w.fog)+Number(!daylight(c.hour))-h.learn)
}
function quarry(c,add) {
  const f=c.f,p=patch(c),t=ground(c),w=local(c),h=f.hunt
  if (!t.game) return
  if (!h) {
    button(add,'trail','Pick up the trail','A short stalk. Watch the wind. Leaving the area loses the trail.',()=>{
      f.hunt={game:t.game,at:site(c),dir:c.pick(directions)[0],range:3,alert:0,learn:0}
      c.log('You move softly over the ground, looking down through a slim gap between your fingers. '+trace[t.game])
    },{hours:1,disabled:p?.till>c.hour?'No sign left.':''})
    return
  }
  const up=w.direction===h.dir
  const silent=c.trait('stealth')>=2 || c.rank('wild')>=5
  function finish(delay) {
    mutate(c).till=c.hour+delay
    f.hunt=null
  }
  function alert(n) {
    h.alert+=n
    if (h.alert>=5) {
      finish(6)
      c.log('A short rush and the sudden emptiness of the ground. The trail is gone.')
    }
  }
  if (h.range) {
    const noise=(up?3:1)-Number(silent)
    button(add,'creep','Stalk one length','+ '+noise+' alarm.',()=>{
      h.range--
      c.log('You roll the sole of your foot over each stone before you put any weight on it.')
      alert(noise)
    },{hours:1})
    button(add,'run','Rush two lengths','Raise alarm by 3. Costs 8 energy.',()=>{
      h.range=clamp(h.range-2)
      f.body.energy=clamp(f.body.energy-8)
      c.log('You go in a low rush, hardly breathing.')
      alert(3)
    })
    if (c.tagged('bait').length || c.has('bread')) {
      const price=supplies(c,['bait|bread'])
      button(add,'lure','Lay a lure','The animal comes a length closer. −1 alarm.',()=>{
        h.range--
        h.alert=clamp(h.alert-1)
        c.log('Nothing for a long while. Then a little movement at the edge of your vision.')
      },{...price,hours:1})
    }
  }
  button(add,'watch','Work round to leeward','Two hours. −2 alarm and permanently reduce this stalk’s difficulty by one, up to three.',()=>{
    h.alert=clamp(h.alert-2)
    h.learn=clamp(h.learn+1,3)
    h.dir=directions[(directions.findIndex(d=>d[0]===local(c,c.hour+2).direction)+2)%4][0]
    c.log('You get the animal between you and the wind. For the first time you catch its smell.')
  },{hours:2})
  const skill=1+c.rank('wild')+Math.floor(c.rank('blade')/2)+Math.max(0,c.trait('focus'))+Number(c.wears('marchSling'))
  const max=c.wears('marchSling')?2:c.has('knife')||c.trait('might')>1?1:0
  const d=difficulty(c,h)
  button(add,'take','Take the shot','Your skill '+skill+' against '+d+'. '+(skill>=d?'Certain.':'The animal will get away.'),()=>{
    if (skill<d) {
      finish(8)
      c.log('There is a quick change of direction just before the end. You will remember that next time.')
      c.xp('wild')
      return
    }
    finish(36)
    const many=size[h.game]>2
    c.give(h.game==='fish'?'fish':'marchHaunch',many?3:1)
    if (many||h.game==='hare') c.give('marchHide')
    c.xp('wild',2)
    c.log('The work of getting close took longer than the kill. You stay to dress the '+names[h.game]+' and wrap the meat in clean leaves.')
  },{hours:1,disabled:h.range>max?'Close to '+max+' first.':''})
  if (h.range<=1) {
    button(add,'record','Draw the animal alive','Study this place. One extra harvest every cycle. Record all eight animals for a field guide.',()=>{
      const p=mutate(c)
      p.study=true
      finish(10)
      c.xp('lore',2)
      c.log('A charcoal sketch, a line in the margin about the shape of the foot. Then you creep away back the way you came.')
      if (!f.book.includes(h.game)) f.book.push(h.game)
      if (f.book.length===8 && c.mark('book','Drew eight animals in the field')) {
        c.give('marchFlag')
        c.log('The district search parties take copies of the book. For your trouble they send you a square of red rescue cloth. Your diagrams grant an extra measure on every forage.')
      }
    },{hours:1})
  }
  button(add,'let','Leave the animal alone','Put away your sling.',()=>{f.hunt=null;c.log('You stand very still and let the animal go on its way.')})
}
export function fieldText(c) {
  const {count,max,until}=browse(c)
  const missing=Object.keys(names).filter(k=>!c.f.book.includes(k)).map(k=>names[k])
  return [
    ground(c).name+' · '+(max-count)+' gathers left. '+(count?'Returns in '+(patch(c).until-c.hour)+' hours.':'Grows back after '+until+' hours.'),
    'Drawn '+c.f.book.length+'/8.'+(missing.length?' Still to see · '+missing.join(', ')+'.':''),
    c.f.hunt?'You have an active trail.':'Follow the local sign for game or make a study to improve this patch.',
  ].join('\n')
}
function gather(c,add) {
  const {life,count,max,swift}=browse(c)
  nav(c,add,'hunt','Read animal sign','Hunt, bait or keep a field guide.')
  const surplus=Number(c.f.book.length===8)
  const worn=count>=max?'This patch needs time to grow back.':''
  for (const [i,k] of life.entries()) {
    const id=goods(k)
    const amount=1+surplus+Number(swift&&(k==='wood'||k==='Reed'||k==='Stick'||k==='Moss'))
    button(add,'gather'+k,c.item(id).name+' ×'+amount,'Gather in this patch.',()=>{
      harvest(c,k,amount)
      c.log('You wrap the '+c.item(id).name.toLowerCase()+' loosely and put it at the top of your pack.')
    },{group:i<6?'Gather':'In season',hours:1,disabled:worn})
  }
  if (life.length>2) button(add,'range','Search a wider circle','Use one gather for two random finds. Wild 3 or Sight 2 adds a third.',()=>{
    const [a,b,d]=[c.pick(life),c.pick(life),c.pick(life)]
    harvest(c,a,1+surplus)
    c.give(goods(b))
    if (swift) c.give(goods(d))
    c.log('At the bottom of your sack · '+[a,b,...(swift?[d]:[])].map(k=>c.item(goods(k)).name).join(', ')+'.')
  },{hours:2,disabled:worn})
}

export function campText(c) {
  const p=camp(c),h=c.hour
  return [
    'Shelter here · '+[aid(c)&&'public refuge',p?.wall&&'windbreak for '+p.wall,p?.mat&&'rush beds',p?.roof===1?'lean-to':p?.roof===2?'storm tent':'',
      p?.post&&'road post',p?.stone&&'stone hearth',p?.fire>h&&(p.fire-h)+'h of fire'].filter(Boolean).join(', ').replace(/^$/,'open ground')+'.',
    p?.rack&&'Smoker · '+(p.rack<=h?'ready':(p.rack-h)+'h left')+'.',
    p?.snare&&'Loop · '+(p.snare<=h?'sprung':(p.snare-h)+'h left')+'.',
    'Sleep restores up to '+exposure(c).rest+' energy per hour. Permanent works stay at this spot.',
  ].filter(Boolean).join('\n')
}
function build(c,add) {
  const t=ground(c),f=c.f,p=camp(c),w=local(c),craft=c.rank('craft')
  const task=(id,title,hint,req,h,fn,text,why='',group='Shelter')=>{
    const cost=supplies(c,...req)
    button(add,id,title,hint,()=>{
      fn(openCamp(c))
      c.xp('craft',h>1?2:1)
      c.log(text)
    },{...cost,hours:h,disabled:why||cost.disabled,group})
  }
  if (!p?.wall) task('wall','Raise a windbreak','Shelters from winds blowing toward '+w.direction+'. Can be turned later.',[['wood|reed|stick']],1,
    q=>{q.wall=w.direction},'You set the foot well down into the ground and heap dry rubbish against it.')
  else if (p.wall!==w.direction) button(add,'turn','Swing the wall','Point it against the current wind.',()=>{
    p.wall=w.direction
    c.log('You swing one end round like a heavy gate and brace it against the wind.')
  },{hours:1,group:'Shelter'})
  if (!p?.mat) task('mat','Stuff a mattress','Permanent +3 energy per hour asleep.',[['moss|reed|wool|cloth|leaf']],1,q=>{q.mat=true},
    'You ease yourself down on the springy surface to try it for size.')
  if (!p?.roof) task('lean','Rig a lean-to','Roof 1. Reduces rain, wind and cold. Good in a hurry.',[['wood'],['fiber|cloth|reed|leather']],1,
    q=>{q.roof=1},'You crawl under the low roof and knock a place in the floor for your elbow.')
  if (p?.roof!==2) task('tent','Pitch a storm tent','Roof 2. Better shelter and sleep. Counts as cover for an open fire.',[['marchSheet|canvas|waterproof'],['rope|fiber'],...(p?.roof?[]:[['wood']])],craft>=3?1:2,
    q=>{q.roof=2},'The cloth lifts and pulls hard against the cords. For the first time in hours you can hear yourself breathing.')
  if (!p?.stone) task('stone','Set a stone hearth','Safe in storms. Each firing burns 4 hours longer.',[['stone|ore|brick',2]],2,
    q=>{q.stone=true},'You set two stones on end and lean a third against the back.')
  if (!p?.post) task('post','Open a road post','Needs a roof, bedding and a fire going. Makes clean water available, adds Craft 1 to workshop checks and shelters other walkers.',[['marchBoard',2],['rope|fiber']],3,
    q=>{
      q.post=true
      f.posts.push(site(c))
      c.xp('heart',2)
      if (f.posts.length===3) {
        c.mark('posts','Established three open shelters')
        c.give('marchPass')
        c.log('A common road warrant arrives on the first carrier to pass. Towns now owe you a free meal and water each day.')
      }
    },'You saw a square out of the plank at head height. Anyone coming up the path can see the light through it.',
    !p?.mat||!p.roof||!heat(c)?'A roof, bedding and heat first.':'','Common road')
  if (p?.post && (p.paid??0)<c.day && c.day>1) {
    button(add,'dues','Empty the traveller’s box','One daily collection. Better hospitality attracts more custom.',()=>{
      const n=1+Number(p.roof===2)+Number(p.stone)+Math.floor(c.rank('heart')/3)
      c.give('coin',n)
      p.paid=c.day
      c.log('A folded piece of paper, with '+n+' coins tied up in it. “Thank you for the light.”')
    },{group:'Common road'})
  }
  if (p?.post && f.law==='crew' && f.works!==c.day) button(add,'boards','Collect the crew’s planks','Two planks and rope daily, shared by all posts.',()=>{
    f.works=c.day
    c.give('marchBoard',2)
    c.give('rope')
    c.log('They keep the planks stacked on their narrow edges, clear of the damp ground.')
  },{group:'Common road'})
}
function fire(c,add) {
  const p=camp(c),w=local(c),roof=p?.roof??0
  const skilled=c.rank('wild')>=2||c.has('marchFlint')||c.trait('fire')>=1
  const hard=w.storm&&!p?.stone&&roof<2
  for (const [k,t,fuel,hours] of [
    ['wood','Wood fire','wood|stick|fuel',6],['oil','Oil lamp','oil|wax|resin',4],['coal','Coal fire','coal|charcoal',12],
  ]) {
    const cost=supplies(c,[fuel])
    const wet=w.wet&&!p?.stone&&!roof&&k==='wood'
    const n=hours+Number(!!p?.stone)*4+Number(c.rank('wild')>=4)*2-(wet?2:0)
    button(add,'light'+k,t+' · '+n+'h','Refuel up to 48h. A flint or Wild 2 speeds lighting.',()=>{
      const q=openCamp(c)
      q.fire=Math.min(c.hour+48,Math.max(q.fire,c.hour)+n)
      c.log('You blow very gently under the flame until it can stand by itself.')
    },{...cost,hours:skilled||heat(c)?0:1,disabled:hard?'Need a stone hearth or storm tent in this wind.':p?.fire>=c.hour+48?'Already banked for two days.':cost.disabled,group:'Fire'})
  }
  const cost=supplies(c,['wood',2])
  button(add,'char','Bank charcoal','Two bundles of long-burning coals. Needs a burning fire.',()=>{
    c.give('marchCoal',2)
    c.log('You turn the hot sticks into a trench and tuck them in with wet earth.')
  },{...cost,hours:2,group:'Fire',disabled:cost.disabled||(!heat(c)?'Light a fire.':'')})
}
function outwork(c,add) {
  const p=camp(c),t=ground(c)
  if (!p?.snare && t.game) {
    const bait=supplies(c,['bait|grain|berry|nut'])
    button(add,'snare','Set a spring loop','Use bait. Ready in six hours. The loop is reusable.',()=>{
      openCamp(c).snare=c.hour+6
      c.log('You put the trigger against the run and back away, smoothing out your prints.')
    },{cost:{...bait.cost,marchTrap:1},disabled:bait.disabled,hours:1,group:'Lay by'})
  }
  if (p?.snare) {
    button(add,'spring','Take in the loop','Bring back your loop and its catch.',()=>{
      p.snare=null
      c.give('marchTrap')
      c.give(t.game==='fish'?'fish':'marchHaunch')
      if (['deer','hare','fox','goat'].includes(t.game)) c.give('marchHide')
      c.xp('wild',2)
      c.log('A tuft of fur caught on the wire. The shape beneath the grass lies very still.')
    },{disabled:p.snare>c.hour?'Ready in '+(p.snare-c.hour)+' hours.':'',group:'Lay by'})
  }
  if (!p?.rack) {
    const cost=ingredients(c,['marchJerky'],['meat|fish',2])
    button(add,'rack','Hang meat in the smoke','Convert two cuts into five dry strips. Needs six remaining hours of fire.',()=>{
      openCamp(c).rack=c.hour+6
      c.log('You split the meat with the grain and suspend each strip on its own little hook.')
    },{...cost,disabled:cost.disabled||((p?.fire??0)<c.hour+6?'Need six hours of fire.':''),group:'Lay by'})
  } else button(add,'smoke','Take down the strips','Collect five dry strips.',()=>{
    p.rack=null
    c.give('marchJerky',5)
    c.log('They bend just enough to fold into the bag.')
  },{disabled:p.rack>c.hour?'Ready in '+(p.rack-c.hour)+' hours.':'',group:'Lay by'})
}
export function outside(c,add,panel) {
  if (inside(ground(c))) return
  if (panel==='hunt') quarry(c,add)
  if (panel==='range') gather(c,add)
  if (panel==='build') build(c,add)
  if (panel==='camp') {
    fire(c,add)
    nav(c,add,'build','Build shelter','Wind, fire, bedding and a roof. Open a permanent post.')
    nav(c,add,'work','Make equipment','Tools, field gear and clothing.')
    outwork(c,add)
  }
}
