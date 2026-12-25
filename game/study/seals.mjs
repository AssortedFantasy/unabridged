// Binding format. 'item' means the inventory kind, not an individual
// instance. Patterns persist through a sale but only act on an equipped copy.
// The wearer chooses passive traits, triggers, gifts and terms independently.
// after() deliberately ignores equipment clicks, other menus and lethal blows.
import {courses,ids,title,attrs,licensed,count,menu} from './common.mjs'

export const events={
  road:['Cross a road','A normal journey via a public travel link, even if a pass makes it free.',(c,a)=>a.id.startsWith('go:')],
  trade:['Pay out','A timed action with a listed material or coin cost.',(c,a)=>a.hours&&Object.keys(a.cost).length],
  hurt:['Take a wound','Survive a loss of health, even in an action with its own local clock.',(c,a,p)=>c.hp<Math.min(p.hp,c.maxHp)&&c.hp>0],
  rest:['Wake from rest','The ordinary eight-hour rest action.',(c,a)=>a.id==='rest'],
  shift:['Complete a shift','An action taking at least two hours, excluding ordinary rest.',(c,a)=>a.hours>=2&&a.id!=='rest'],
  dusk:['See the sun set','Pass 18:00, including while resting.',(c,a,p)=>Math.floor((c.hour-18)/24)>Math.floor((p.hour-18)/24)],
  ink:['Make a discovery','Earn learned lore experience through an action.',(c,a,p)=>c.state.xp.lore>p.xp.lore],
  witness:['Reach a milestone','Receive a new entry in the chronicle of deeds.',(c,a,p)=>Object.keys(c.state.marks).length>Object.keys(p.marks).length]
}
export const terms={
  amber:['Amber reserve','Expend one stored charge. Refill at any time with coagulated amber. Passive traits persist on an empty reserve.'],
  silence:['Observance of silence','Only once per 12 hours. Lose 1 speech until the next possible use. No amber needed.'],
  iron:['Burden of iron','Only once per 6 hours. Lose 1 speed and 1 focus during that interval. No amber needed.']
}
const tolls={silence:{speech:-1},iron:{speed:-1,focus:-1}}
export const gifts={
  recover:['Comfort','Recover up to 5 health. Skips if already well. Cannot avert defeat.'],
  stock:['Condensation','Produce one reagent of the chosen school.'],
  pay:['Stipend','Receive 2 silver from the supporting house.'],
  study:['Instruction','Gain one experience in the school’s associated skill.'],
  sentry:['Night guard','Gain 2 guard and 2 warmth for 6 hours.',{guard:2,warmth:2}],
  grace:['Presence','Gain 2 speech and 1 heart for 6 hours.',{speech:2,heart:1}],
  labour:['Labour','Gain 2 might and 1 craft for 6 hours.',{might:2,craft:1}],
  bearing:['Bearing','Gain 2 sight and 1 wild for 6 hours.',{sight:2,wild:1}],
  strike:['Readiness','Gain 2 speed and 1 blade for 6 hours.',{speed:2,blade:1}],
  shadow:['Discretion','Gain 2 stealth and 1 guile for 6 hours.',{stealth:2,guile:1}],
  lucent:['Clarity','Gain 2 focus and 1 lore for 6 hours.',{focus:2,lore:1}],
  soul:['Devotion','Gain 3 spirit and 1 luck for 6 hours.',{spirit:3,luck:1}]
}
const extra={
  survey:['haul','speed','wild'],law:['luck','guile','heart'],ward:['guard','rain','heart'],
  tide:['speed','sight','wild'],assay:['guard','craft','blade'],star:['luck','stealth','lore']
}
const skills=['wild','guile','lore','blade','craft','heart']
const value=(g)=>g.trait==='vigor'?g.deep?8:5:g.deep&&!skills.includes(g.trait)?2:1
const cap=g=>3+(g.fit?1:0)+(g.deep?3:0)
const limit=c=>Math.min(7,1+Math.floor(c.baseRank('lore')/2)+(c.f.charter?1:0))
const name=(c,g)=>c.items[g.item]?.name||g.item
const physical=(c,g)=>c.wears(g.item)
const working=(c,g)=>g.on&&physical(c,g)
const enough=c=>c.at==='stForge'||c.wears('stRule')
const mode=(c,g)=>!g.on?'suspended':!physical(c,g)?'not worn':g.term==='amber'?g.reserve+'/'+cap(g)+' amber':g.next>c.hour?'bound for '+(g.next-c.hour)+'h':'ready'
const identified=(c,g)=>name(c,g)+' · '+title(g.k)+' · +'+value(g)+' '+g.trait+' · '+mode(c,g)
const effects=g=>[g.gift,g.second].filter(Boolean)
const preview=(c,g)=>[
  name(c,g)+' · '+title(g.k)+' · +'+value(g)+' '+g.trait+' while equipped and active.',
  events[g.event][0]+' · '+events[g.event][1],
  ...effects(g).map(k=>gifts[k][0]+' · '+gifts[k][1]),
  terms[g.term][0]+' · '+terms[g.term][1],
  g.term==='amber'?'Reserve '+g.reserve+'/'+cap(g)+(g.fit?' including a material match.':'.'):'',
  'Copies of an item share one pattern. Removing or suspending stops future responses. Timed benefits and obligations already incurred run to term.'
].filter(Boolean).join('\n\n')
const find=c=>c.f.glyphs.find(g=>g.item===c.f.inspect)
export function inlayText(c){
  const f=c.f,row=find(c), draft=f.draft
  if(f.page==='glyph') return preview(c,row)+'\n\nResponses · '+row.used+(row.deep?' · double setting':'')
  if(f.page==='seal')return preview(c,draft)
  if(f.page==='affix') return 'Second setting · '+name(c,row)+'\n'+preview(c,row)+'\n\nOne sheet of charter silver and one amber for the second response. Both will share a trigger and price.'
  if(f.page==='erase')return 'Withdraw the pattern from '+name(c,row)+'? Equipment is unharmed. The engraving and its charges are lost. Obligations remain until their due time.'
  if(f.page==='engravings')return [
    'Personal inscriptions · '+f.glyphs.length+'/'+limit(c)+'   Amber in hand · '+c.count('stAmber'),
    ...f.glyphs.map(g=>identified(c,g)+'\n'+events[g.event][0]+' → '+effects(g).map(k=>gifts[k][0]).join(' and ')),
    'Equip the item in Character first. The Engravers’ Court has benches. Wearing an engraver’s rule opens one in the field. A licence grants its family of traits. Capacity grows at even learned Lore ranks.',
    f.vows.length?'Outstanding obligations · '+f.vows.map(v=>terms[v.term][0]+' '+(v.until-c.hour)+'h').join(', '):'',
    Object.keys(f.grace).length?'In force · '+Object.entries(f.grace).map(([k,n])=>gifts[k][0]+' '+(n-c.hour)+'h').join(', '):''
  ].filter(Boolean).join('\n\n')
  if(f.page==='pick')return 'Choose equipped gear. One pattern per kind. A matching material adds an amber charge. Ordinary objects can take any school.'
  return [
    name(c,draft),draft.k&&title(draft.k)+(draft.fit?' · material match':''),draft.trait&&'+'+value(draft)+' '+draft.trait,
    draft.event&&events[draft.event][1],draft.gift&&gifts[draft.gift][1],
    'You can return to your inscriptions without spending anything.'
  ].filter(Boolean).join('\n\n')
}
export const engraverPages=['engravings','pick','family','trait','event','gift','term','seal','glyph','erase','affix']
export function engraving(c,add){
  const f=c.f, g=find(c), d=f.draft
  const action=menu(add,'Engravers')
  const go=(p,t)=>{ f.page=p;c.log(t) }
  const selection=(table,cb,except='')=>{
    Object.entries(table).forEach(([k,[label,hint]],i)=>{
      if(k!==except)action('choose'+k,label,hint,()=>cb(k), '',i<6?'Choices':'More choices')
    })
  }
  if(f.page==='engravings'){
    action('cut','Inscribe worn gear','You will see the cost before committing.',
      ()=>go('pick','You select the ironwork to hold the piece.'),
      !count(f.degrees)?'Earn a licence first.':!enough(c)?'Visit the Engravers’ Court or equip an engraver’s rule.':
      f.glyphs.length>=limit(c)?'Remove a pattern or increase your learned Lore.':
      !Object.values(c.state.gear).some(id=>!f.glyphs.some(g=>g.item===id))?'Equip something without an inscription.':'')
    f.glyphs.forEach((g,i)=>action('inspect'+i,identified(c,g),'See, suspend, refill or withdraw this pattern.',()=>{
      f.inspect=g.item;go('glyph','You check the line of the cut.')
    },'','Your patterns'))
    return
  }
  action('shelf','All inscriptions','Leave an unfinished design without charge.',()=>{
    f.draft=null;go('engravings','The register is in your hand.')
  })
  if(f.page==='pick'){
    Object.values(c.state.gear).forEach((id,i)=>{
      const item=c.item(id)
      if(!f.glyphs.some(g=>g.item===id))action('gear'+id,item.name,item.slot+' · '+(item.tags.join(', ')||'plain'),()=>{
        f.draft={item:id,on:true,used:0,next:0}
        go('family','Choose the authority for the mark.')
      },'',i<5?'Worn gear':'Other gear')
    })
    return
  }
  if(f.page==='glyph'){
    action('toggle',g.on?'Suspend the pattern':'Resume the pattern','Switch all benefits on or off. Does not erase obligations already incurred.',()=>{
      g.on=!g.on;c.log('The mark on '+name(c,g)+(g.on?' takes the light.':' is closed.'))
    })
    if(g.term==='amber'&&g.reserve<cap(g)){
      add('refill','Fill the amber reserve',{group:'Engravers',hours:0,cost:{stAmber:1},hint:'One amber refills the whole pattern.'},()=>{
        g.reserve=cap(g);c.log('The last fleck of cloud leaves the cut.')
      })
      if(f.degrees.star&&c.time>=18&&f.refillDay!==c.day) add('moon','Expose the setting to night light',{group:'Engravers',hint:'Refill one setting each evening after 18:00.'},()=>{
        f.refillDay=c.day;g.reserve=cap(g);c.log('The reserve clears from the inside out.')
      })
    }
    if(!g.deep)action('deepen','Open a second setting','Add a second gift on the same terms. Improve most passive traits.',
      ()=>go('affix','You check the outer rim for cracks.'),
      !enough(c)?'An engraver’s bench is needed.':g.used<3?'Let it answer three times first.':
      !licensed(f,'assay')&&c.rank('craft')<5?'Earn the mineral licence or bring Craft 5.':'')
    action('erase','Withdraw the pattern','Review the consequences.',()=>go('erase','You lift the blunt end of the cutter.'))
    return
  }
  if(f.page==='erase'){
    action('destroy','Erase the setting permanently','Lose the pattern and reserve. Keep the equipment.',()=>{
      f.glyphs=f.glyphs.filter(x=>x.item!==g.item)
      go('engravings','You run a burnisher over the scar until it shines.')
    })
    return
  }
  if(f.page==='affix'){
    Object.entries(gifts).forEach(([id,[label,hint]],i)=>{
      if(id===g.gift)return
      add('extra'+id,label,{group:i<6?'Second gift':'Other gifts',hint,cost:{stSilver:1,stAmber:1},hours:1,
        disabled:!enough(c)?'The work requires a bench.':''},()=>{
        g.deep=true;g.second=id;g.reserve=cap(g)
        go('glyph','Two pale lines lie side by side on '+name(c,g)+'.')
        c.mark('double','Set two powers to one obligation')
      })
    })
    return
  }
  const item=c.item(d.item)
  if(f.page==='family'){
    for(const k of ids)if(f.degrees[k]){
      const x=courses[k],fit=item.tags.includes(x.tag)
      action('bind'+k,x.name+(fit?' · match':''),[x.sign,x.other,...extra[k]].join(', '),()=>{
        d.k=k;d.fit=fit;d.reserve=cap(d)
        go('trait','First choose the constant benefit.')
      })
    }
  }else if(f.page==='trait'){
    const x=courses[d.k]
    for(const id of [x.sign,x.other,...extra[d.k]]) action('grant'+id,'+'+value({...d,trait:id})+' '+id,'Applies while worn, even with an empty amber reserve.',()=>{
      d.trait=id;go('event','Choose what calls the gift into use.')
    })
  }else if(f.page==='event') selection(events,k=>{d.event=k;go('gift','Choose the response.')})
  else if(f.page==='gift') selection(gifts,k=>{d.gift=k;go('term','Choose what you will owe.')})
  else if(f.page==='term') selection(terms,k=>{d.term=k;go('seal','Read the whole instrument before pressing the seal.')})
  else if(f.page==='seal'){
    const mat=courses[d.k].material
    const cost={[mat]:1,...(d.term==='amber'?{stAmber:1}:{})}
    add('engrave','Bind the inscription',{group:'Engravers',hours:1,cost,
      hint:'Applies to the equipped kind until withdrawn.',
      disabled:!physical(c,d)?'Equip the chosen gear first.':!enough(c)?'A bench is required.':
      f.glyphs.length>=limit(c)?'No free pattern slots.':''},()=>{
      d.born=c.state.turns
      f.glyphs.push(d);f.inspect=d.item;f.draft=null;f.page='glyph'
      c.xp('craft',2);c.log('The line darkens and sinks into '+item.name+'.')
      c.mark('engraved','Inscribed an article of working equipment')
    })
  }
}
function pay(c,g,k){
  const f=c.f,d=courses[g.k]
  switch(k){
    case 'recover':c.heal(5);return 'a measure of comfort'
    case 'stock':c.give(d.material);return c.item(d.material).name
    case 'pay':c.give('coin',2);return 'two silver'
    case 'study':c.xp(d.skill);return 'one '+d.skill+' experience'
    default:f.grace[k]=c.hour+6;return gifts[k][0]+' for six hours'
  }
}
export function respond(c,a,previous){
  const f=c.f
  if(!f.glyphs.length||c.hp<=0||a.id.startsWith('study:'))return
  // Snapshot all tests before granting anything. One response never counts
  // as a new wound, milestone or discovery for another pattern.
  const due=f.glyphs.filter(g=>working(c,g)&&previous.gear[c.item(g.item).slot]===g.item&&
    (g.term==='amber'?g.reserve>0:g.next<=c.hour)&&events[g.event][2](c,a,previous))
  for(const g of due){
    // A Keeper of the night ward may already have extended a gift past dawn.
    const list=effects(g).filter(k=>k==='recover'?c.hp<c.maxHp:(f.grace[k]||0)<c.hour+6)
    if(!list.length)continue
    if(g.term==='amber')g.reserve--
    else{
      g.next=c.hour+(g.term==='silence'?12:6)
      f.vows.push({term:g.term,until:g.next})
    }
    g.used++
    const notes=list.map(k=>pay(c,g,k))
    c.log(name(c,g)+' gives '+notes.join(' and ')+'. '+(g.term==='amber'?g.reserve+' charges left.':terms[g.term][0]+' for '+(g.next-c.hour)+'h.'))
  }
}
export function inlayBonuses(c,apply){
  for(const g of c.f.glyphs)if(working(c,g))apply({[g.trait]:value(g)})
  for(const v of c.f.vows)if(v.until>c.hour)apply(tolls[v.term])
  for(const k of Object.keys(c.f.grace))if(c.f.grace[k]>c.hour)apply(gifts[k][2])
}
export function age(c){
  const f=c.f
  if(f.vows.length)f.vows=f.vows.filter(v=>v.until>c.hour)
  for(const k of Object.keys(f.grace))if(f.grace[k]<=c.hour)delete f.grace[k]
}
