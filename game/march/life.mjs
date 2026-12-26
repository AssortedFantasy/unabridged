import {clamp,ground,local,camp,daylight,housed} from './fields.mjs'
import {rations,food} from './stores.mjs'

export const freshBody=()=>({
  food:100,water:100,energy:100,chill:0,wet:0,fever:0,injury:0,gut:0,
  cups:3,dirty:0,meals:[],streak:0,awake:0,scar:0,
})
export const capacity=c=>3+(c.has('marchFlask')?2:0)+Math.min(4,Math.max(0,Math.floor(c.trait('haul')/2)))
export const room=c=>Math.max(0,capacity(c)-c.f.body.cups-c.f.body.dirty)
export const troubled=b=>b.food<25||b.water<25||b.energy<25||b.chill>50||b.fever>=40||b.injury>=40||b.gut>0
export const variety=b=>new Set(b.meals).size
export function meal(b,dish) {
  const [n,w,type,e,h]=dish
  b.food=clamp(b.food+n)
  b.water=clamp(b.water+w)
  b.energy=clamp(b.energy+e)
  b.chill=clamp(b.chill-h)
  b.meals.push(type)
  if (b.meals.length>4) b.meals.shift()
  if (type==='greens') b.gut=clamp(b.gut-8)
  if (type==='protein') b.injury=clamp(b.injury-5)
  if (type==='fruit') b.fever=clamp(b.fever-5)
}
export function bonuses(c) {
  const f=c.f
  if (!f.active) return
  const b=f.body
  const well=!troubled(b), diet=variety(b)
  return {
    focus:(well&&diet>=2?1:0)-(b.water<20?2:0),
    might:(well&&diet>=3?1:0)-(b.food<20?2:0),
    wild:well&&diet>=4?1:0,
    blade:b.energy<20||b.chill>=70?-1:0,
    craft:b.chill>=70||b.fever>=50?-1:0,
    speed:b.injury>=30||b.energy<25?-2:0,
    guard:b.food===0||b.water===0?-5:0,
    sight:b.energy<20?-1:0,
    heart:well&&f.named?1:0,
  }
}
export function stateLine(c) {
  const b=c.f.body
  return ['Food '+b.food,'water '+b.water,'energy '+b.energy,
    b.chill&&'chill '+b.chill,b.wet&&'wet '+b.wet,b.fever&&'fever '+b.fever,
    b.injury&&'strain '+b.injury,b.gut&&'gut '+b.gut,
    'flasks '+b.cups+(b.dirty?' + '+b.dirty+' raw':'')+'/'+capacity(c),
  ].filter(Boolean).join(' · ')
}
export const equipped=c=>['warmth','rain','guard','sight','speed','fire'].map(k=>k+' '+c.trait(k)).join(' · ')

// One weather observation, including a camp's actual fire lifetime and the
// direction of the wall. Use current state for both the readout and attrition.
export function exposure(c,h=c.hour) {
  const t=ground(c),w=local(c,h),p=camp(c)
  if (housed(c)) return {w,feel:19,wind:0,soak:0,roof:3,fire:true,inside:true,rest:14}
  const windbreak=p?.wall===w.direction
  const fire=(p?.fire??0)>h
  const roof=Math.max(p?.roof??0,t.key==='k'?1:0)
  const wind=clamp(w.wind-t.cover-(windbreak?4:0)-roof,5)
  const rain=Math.max(0,c.trait('rain'))+roof*2
  const soak=w.wet?Math.max(0,(w.storm?5:3)-rain)*4:0
  const warm=Math.max(0,c.trait('warmth'))
  const raw=w.temp-wind*2+(fire?15:0)+3*roof+(windbreak?3:0)
  const feel=raw<12?Math.min(15,raw+warm*4):raw
  const bed=Number(!!p?.mat)+Number(c.has('marchBlanket'))
  const rest=5+bed*3+roof*2+(fire?2:0)
  return {w,feel,wind,soak,roof,fire,inside:false,rest}
}
export function forecast(c) {
  const {w,feel,wind,soak,roof,fire,inside,rest}=exposure(c)
  const next=local(c,c.hour+6)
  return [inside?'Under cover.':w.kind+' '+w.temp+'° · wind toward '+w.direction+' '+wind+' · feels '+feel+'°'+(soak?' · +'+soak+' wet/h':''),
    !inside && ('In six hours · '+next.kind+' '+next.temp+'° toward '+next.direction+'.'),
    !inside && ('Roof '+roof+'/2'+(fire?' · fire '+(camp(c).fire-c.hour)+'h':'')+' · sleep up to +'+rest+' energy/h.'),
  ].filter(Boolean).join(' ')
}

function draw(c,b,report) {
  if (b.water<=38 && b.cups && c.f.autoWater) {
    b.cups--
    b.water=clamp(b.water+58)
    report.cups++
  }
  if (b.food>38 || !c.f.autoFood) return
  // Rotate the most recent food out if another ration is on hand.
  const packed=rations.filter(id=>c.has(id))
  const id=packed.find(id=>food(c,id)[2]!==b.meals.at(-1))??packed[0]
  if (!id) return
  c.take(id)
  meal(b,food(c,id))
  report.ate.push(c.item(id).name)
}
function advance(c,h,report,travel,sleep,nap) {
  const f=c.f,b=f.body
  const {w,feel,wind,soak,fire,inside,rest}=exposure(c,h)
  const day=daylight(h)
  const heat=inside?0:clamp(Math.floor((w.temp-24)/4)-Math.max(0,c.trait('fire')),6)
  const sand=day&&!inside&&['a','d'].includes(ground(c).key)&&!c.wears('marchVeil')
  const feet=travel&&!c.wears('marchShoe')&&!c.wears('marchCleat')
  const walking=travel?1:0
  b.wet=clamp(b.wet+soak-(fire?24:soak?0:heat?14:4))
  const cold=feel-Math.floor(b.wet/9)+(sleep&&c.has('marchBlanket')?5:0)
  const loss=cold<5?Math.min(18,Math.ceil((6-cold)/2)):0
  b.chill=clamp(b.chill+loss-(fire?16:cold>=10?9:cold>=5?3:0))
  b.food=clamp(b.food-(sleep?2:4+walking)-(b.chill>=50?2:0))
  b.water=clamp(b.water-(sleep?2:5+walking)-heat-(sand?3:0)-(b.gut>0?2:0)-(b.fever>=40?1:0))
  const load=f.walk?.load??0
  const strain=Math.max(0,load-Math.max(0,c.trait('haul')))
  if (sleep) {
    const pain=Number(b.chill>50)*3+Number(!!b.gut)*2+Number(b.injury>=30)*2+Number(!b.food||!b.water)*3
    b.energy=clamp(b.energy+Math.max(1,rest-pain))
    b.injury=clamp(b.injury-(fire||rest>=10?5:2))
    b.awake=0
  } else {
    const walkCost=walking*(2+strain+Number(feet&&b.injury>0))
    b.energy=clamp(b.energy-(nap?-8:4+walkCost+(b.fever>=30?2:0)+(b.chill>50?2:0)))
    if (!nap) b.awake++
  }
  if (b.chill>=60 && b.wet>=25) b.fever=clamp(b.fever+6)
  else if (b.chill>=80) b.fever=clamp(b.fever+4)
  else if (sleep&&b.water&&b.food&&cold>=5) b.fever=clamp(b.fever-(rest>=10?6:2))
  if (b.gut) b.gut=clamp(b.gut-(sleep&&b.water?4:1))
  draw(c,b,report)
  if (!b.food||!b.water||!b.energy||b.chill>=90||b.fever>=90) {
    const harm=Number(!b.food)*2+Number(!b.water)*3+Number(!b.energy)+Number(b.chill>=90)*3+Number(b.fever>=90)*2
    report.harm+=harm
    b.streak=0
  } else b.streak++
  if (b.streak===72 && c.mark('three','Walked three days without a breakdown')) report.news.push('Three full days without running dry or collapsing. The road no longer feels strange underfoot.')
}

// No tick hook. React only after the real cost and duration are known. No
// off-screen changes to anyone's food or other systems while switched off.
export function sustain(c,a,prev) {
  const f=c.f
  const hours=c.hour-prev.hour
  if (!f.active||!prev.flags.march?.active) return
  const b=f.body, was=prev.flags.march.body
  const eaten={'eat:bread':'bread','eat:fish':'fish','feast:eat':'feastLunch'}[a.id]
  if (eaten && c.items[eaten]) meal(b,food(c,eaten))
  if (!hours) return
  const report={cups:0,ate:[],harm:0,news:[]}
  const travel=c.at!==prev.at||a.id.startsWith('march:step')
  const sleep=a.id==='rest'||a.id==='march:sleep'||a.id==='march:bed'
  const nap=a.id==='march:nap'
  // A long calendar skip can mean months. Model the first three days, then
  // treat the rest as a single forced layover, never draining a whole larder.
  const end=Math.min(c.hour,prev.hour+72)
  const watches=hours>=24&&c.has('marchBlanket')&&!sleep
  for (let h=prev.hour;h<end;h++) {
    const offWatch=watches&&(h-prev.hour)%12>=8
    advance(c,h,report,travel,sleep||offWatch,nap)
    if (report.harm>=c.hp+5) break
  }
  const out=report.news
  if (watches) out.push('Eight hours on, four in the felt roll.')
  if (hours>72&&!report.harm) out.push('After the third day you live off local supplies.')
  if (report.cups||report.ate.length) out.push('On the road · '+[report.cups&&report.cups+' drinks',...report.ate].filter(Boolean).join(', ')+'.')
  if (report.harm) {
    const before=c.hp
    c.hurt(report.harm)
    out.push('Hard going. Lost '+(before-c.hp)+' health. Check food, water, energy, chill and fever.')
  }
  if (was.food>=25&&b.food<25) out.push('Food low. Eat from the road pack.')
  if (was.water>=25&&b.water<25) out.push('Water low. Drink or look for water.')
  if (was.energy>=25&&b.energy<25) out.push('Exhausted. Rest or catch your breath.')
  if (was.chill<50&&b.chill>=50) out.push('You are shaking. Get dry by a fire or head for a town.')
  if (was.fever<40&&b.fever>=40) out.push('Fever. Sleep warm with food and water, or brew tea.')
  if (out.length) c.log(out.join(' '))
}

// A cold eight hours can undo the whole core heal. Reuse the actual hourly
// model, including fire expiry, weather fronts and the order of automatic
// meals, against only the mutable pieces it needs. Do not touch the save,
// roll dice or award the three-day mark when the player opens a menu.
function night(c,nominal) {
  // Training adjusts the core action later in module order.
  const wild=c.baseRank('wild')
  const hours=c.job==='bear'&&wild>=6 ? (wild>=9?4:6) : nominal
  const old=c.f.body,b={...old,meals:old.meals.slice()}
  const held=Object.fromEntries(rations.map(id=>[id,c.count(id)]))
  const trial={
    ...c,f:{...c.f,body:b},mark:()=>false,
    has:id=>Object.hasOwn(held,id)?held[id]>0:c.has(id),
    take:id=>{held[id]--},
  }
  const report={cups:0,ate:[],harm:0,news:[]}
  for (let i=0;i<hours;i++) advance(trial,c.hour+i,report,false,true,false)
  const damage=Math.max(0,report.harm-clamp(c.trait('guard'),5))
  const danger=damage>=c.maxHp?'Likely defeat. ':''
  const effect=damage?danger+'Survival may cost '+damage+' health after healing.':'Recover health.'
  const why=[
    (b.chill>=90||b.fever>=90)&&'Get warm first.',
    (!b.food||!b.water)&&'Check rations and water.',
  ].filter(Boolean).join(' ')
  const hint=[effect,why,'Estimate after '+hours+'h · energy '+b.energy+', chill '+b.chill+'.',
    report.cups+report.ate.length?'Auto · '+report.cups+' drinks, '+report.ate.length+' rations.':'',
  ].filter(Boolean).join(' ')
  return {hint,damage,hours,why}
}
// The compact Rest button only exposes hints on hover. Put potential health
// loss in the scene too, including on a touch screen or inside a sub-menu.
export function restWarning(c) {
  const {damage,hours,why}=night(c,8)
  if (!damage) return ''
  return 'Rest ('+hours+'h) · '+(damage>=c.maxHp?'likely defeat':'up to '+damage+' health lost after healing')+'. '+why
}
export function modify(c) {
  if (!c.f.active) return
  const b=c.f.body
  return a=>{
    if (!a.hours) return
    if (a.id==='rest') a.hint=night(c,a.hours).hint
    if (a.hours>=6 && a.id!=='rest') a.hint+=(a.hint?' ':'')+'Road needs continue for '+Math.min(a.hours,72)+'h.'
    if(a.hours>=24) a.hint+=c.has('marchBlanket')?' Bedroll · 8h awake, 4h asleep. Check water and rations.':' Carry a felt bedroll to sleep in shifts, or pause survival.'
    else if ((a.id.startsWith('go:')||a.hours>=2)&&a.id!=='rest'&&
        (b.water<=6*a.hours&&!b.cups||b.food<=4*a.hours&&!rations.some(k=>c.has(k))||b.energy<=4*a.hours)) {
      a.hint+=' Risk of exhaustion or running short.'
    }
  }
}
