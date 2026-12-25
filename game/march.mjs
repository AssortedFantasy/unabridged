// The Hungry Road. Opt in at green. Until then no non-menu actions or effects.
// marchPath is a private backcountry map. Public routes are never redirected.
// Exports march:len, garden/cart, ferry/lease, tools, names/lines, cattle/common,
// book, posts, three, help, host/crew. Materials and wearable gear in stores.
import {ground,inside,town,sheets,waterSource} from './march/fields.mjs'
import {freshBody,stateLine,equipped,forecast,sustain,modify,bonuses,variety,troubled,restWarning} from './march/life.mjs'
import {button,nav,drinkButton,kitchen,wrap} from './march/kit.mjs'
import {items,rations,food} from './march/stores.mjs'
import {outside,campText,huntText,fieldText} from './march/camp.mjs'
import {path,exits,chart,description,returnFrom,roadRisk,onTravel,status,chanceName,chanceText,respond} from './march/track.mjs'
import {committee,objectives} from './march/work.mjs'
import {tests} from './march/proofs.mjs'

function init() {
  return {
    active:false,started:false,body:freshBody(),autoFood:true,autoWater:true,panel:'closed',offset:0,
    walk:null,chart:{},visits:{},bearing:false,miles:[0,0,0,0],posts:[],cabins:[],camps:{},patches:{},hunt:null,book:[],
    chance:null,lastMeet:0,met:0,named:false,free:0,works:0,
    clues:[],fold:'',rescue:null,recovered:false,fruit:0,
    wash:'',gates:[false,false],chain:false,ship:false,spring:false,mara:false,shell:[0,0],relief:0,
    spine:'',bell:false,clock:0,crew:0,dug:[],rod:false,signal:false,savedTools:false,lastSlate:0,
    chalk:'',saltMap:false,herd:null,milkDay:0,finished:[],law:'',
  }
}
const restock=c=>rations.reduce((n,id)=>n+c.count(id),0)
const conditions=c=>{
  const b=c.f.body
  return [
    stateLine(c),forecast(c),
    'Recent meals · '+(b.meals.join(', ')||'none')+'. '+(troubled(b)?'Get well to regain food benefits.':variety(b)+' kinds. Two give Focus, three add Might, four add Wild.'),
    b.injury>0 && 'Strain · rest, splint or dress it. At 30 you lose speed and walking costs extra energy.',
    b.gut>0 && 'Bad gut · extra water cost. Eat greens, take bitter leaves or sleep.',
    b.fever>0 && 'Fever · sleep warm, eat fruit or brew tea. At 50 it costs Craft.',
    b.chill>=50 && 'Chill · eat hot food and dry off by a fire. At 70 it costs Blade and Craft. Cold and wet together lead to fever.',
    'Empty food, water or energy and chill or fever at 90 cost health each hour. Low energy and thirst impair Blade, Sight and Focus. Watch the weather when resting.',
  ].filter(Boolean).join('\n')
}
const first='The road wardens have piled the unclaimed packs on a bench. One has a child’s boot buckled to the flap. “There’s work off the old roads,” says the woman keeping the book. “A shepherd in the Fold. A roof sticking out of the sea. Two crews up on the slate. And those cattle will have to come through before the wells go.”'
const warning='Optional survival applies across the game. Every passing hour uses food, water and energy. Open country brings weather, road strain and illness. Neglect can cost health and cause defeat. Automatic supplies use only dedicated trail rations and flask water. Pause anytime in Road pack. Resume here with the same needs.'

function scene(c) {
  const line=panelText(c)
  if (!c.f.active) return line
  return [line,restWarning(c)].filter(Boolean).join('\n')
}
function panelText(c) {
  const f=c.f,p=f.panel
  if (!f.active) {
    if (c.at==='green'&&p==='ask') return (f.started?stateLine(c):first)+'\n\n'+warning
    return
  }
  if (p==='chart'&&f.walk) return chart(c)
  if (p==='rules'||p==='care') return conditions(c)
  if (p==='work'||['sew','metal','bush'].includes(p)) return [stateLine(c),equipped(c),
    'Towns and road posts give +1 to workshop checks. The six rat workshops add another. The cost shown uses unequipped materials. Refitting road gear yields one item and no Craft experience. Keep valuable gear on, or check before spending.'].join('\n')
  if (p==='notes') return [
    'Four districts · '+f.finished.length+' settled. Talk to the road committee at Brackenford Green when all are done.',
    ...objectives(f).map((text,i)=>sheets[i].name+' · '+f.miles[i]+'/49. '+text+' Enter at '+Object.values(sheets[i].gates).map(k=>c.place(k).name).join(', ')+'.'),
    f.posts.length+' road posts. Open three for a common warrant. Animals drawn '+f.book.length+'/8.',
    f.law==='host'&&'Keepers in charge. Every post offers indoor warmth.',
    f.law==='crew'&&'Paid crews. Collect timber once daily from Build shelter at any post.',
  ].filter(Boolean).join('\n\n')
  const short=p==='closed'
  const t=f.walk
  return [
    stateLine(c),
    short&&t&&status(c),
    short&&chanceName(c)&&'Beside the road · '+chanceName(c)+'. Open the road pack.',
    p==='main'&&forecast(c),
    p==='main'&&chanceText(c),
    p==='main'&&c.at==='green'&&f.finished.length===4&&!f.law&&'The road committee wants your vote. Choose a permanent settlement.',
    p==='settings'&&warning,
    p==='settings'&&'Auto-eat '+(f.autoFood?'on':'off')+' · automatic drinks '+(f.autoWater?'on':'off')+'. Both trigger at 38. '+restock(c)+' rations.',
    p==='settings'&&equipped(c),
    p==='water'&&'Clean water restores 58. The raw side needs boiling or filtering. Both sides share capacity. A double flask adds two slots. Every two Haul add one more, up to four.',
    p==='water'&&'Local source · '+waterSource(c)+'.',
    p==='eat'&&('Last four · '+(f.body.meals.join(', ')||'none')+'. '+restock(c)+' trail rations. Other food is used only when chosen. Eat directly, or use the kitchen to make preserved rations.'),
    p==='cook'&&'Trail rations travel well. Craft 4 adds one to a batch except toast. Hot meals also heal three health.',
    p==='shop'&&'Outfitter · Heart and Speech earn a discount.',
    (p==='build'||p==='camp')&&campText(c),
    (p==='camp'||p==='build')&&forecast(c),
    p==='range'&&fieldText(c),p==='hunt'&&huntText(c),
  ].filter(Boolean).join('\n')
}

function close(f) { f.panel='closed';f.offset=0 }
function park(f) {
  if (f.rescue?.carry) f.rescue.carry=false
  if (f.herd) f.herd.follow=false
  f.walk=null;f.bearing=false;f.hunt=null;f.chance=null
  close(f)
}
function off(c,add) {
  if (c.at!=='green') return
  const f=c.f
  if (f.panel!=='ask') {
    button(add,'ask',f.started?'Review survival mode':'Consider survival mode','Optional needs and backcountry travel. Read the rules first.',()=>{
      f.panel='ask';c.log(warning)
    },{group:'The Hungry Road'})
    return
  }
  button(add,'start',f.started?'Resume survival everywhere':'Enable survival everywhere','Applies to all adventures and can cause defeat. Pause in Road pack. Auto-eat and drink can be turned off separately.',()=>{
    if (!f.started) {
      c.give('marchBiscuit',2)
      c.log('You take down a pack. Two squares of watch bread and three full flasks. Put the red thread in the map at G4. The path to the Back Fold starts here, under Road pack.')
    } else c.log('The peg is where you left it. Survival resumes with the supplies and needs you had when you stopped.')
    f.started=true;f.active=true;close(f)
  })
  button(add,'decline','Keep survival off','Leave the pack here.',()=>{close(f);c.log('The warden makes room for you to pass.')})
}
function actions(c,add) {
  const f=c.f
  if (!f.active) return off(c,add)
  const p=f.panel
  if (c.at==='marchPath') path(c,add)
  if (p==='closed') {
    button(add,'pack','Road pack · '+restock(c)+' rations','Survival is on. Drink, eat, camp, leave the roads or pause survival.',()=>{
      f.panel='main'
      c.log('You set your pack between your feet and loosen the straps.')
    })
    return
  }
  nav(c,add,'closed','Shoulder the pack','Back to normal actions. Survival stays on.')
  if (p!=='main') nav(c,add,'main','Road pack','Water, food, shelter and survival settings.')
  if (p==='main') {
    drinkButton(c,add)
    wrap(c,add)
    nav(c,add,'water','Water and flasks','Refill, boil, filter and drink.')
    nav(c,add,'eat','Eat provisions','Choose any edible supplies in your bag.')
    nav(c,add,'cook','Cook and preserve','Hot meals and portable rations.')
    nav(c,add,'care','Rest and tend injuries','Warmth, sleep, tea and treatment.')
    if (!inside(ground(c))) {
      nav(c,add,'camp','Make camp','Build, set snares, dry food, light a fire.','Outdoors')
      nav(c,add,'range','Forage and follow tracks','Gather materials, hunt or draw animals.','Outdoors')
    }
    if (town(c)) nav(c,add,'shop','Buy trail supplies','Rations, bedding, water gear.','Outdoors')
    nav(c,add,'work','Make equipment','Use materials, tools and other goods.','Outdoors')
    nav(c,add,'notes','Read the road book','Expeditions, trailheads and unfinished work.','Outdoors')
    nav(c,add,'settings','Survival settings','Automatic food and water, gear and rules.','Survival')
    exits(c,add)
    respond(c,add)
    committee(c,add)
  }
  if (p==='settings') {
    for (const [field,tag] of [['autoFood','automatic rations'],['autoWater','automatic drinks']]) {
      button(add,field,(f[field]?'Stop ':'Allow ')+tag,'Only dedicated road rations and clean flask water. Other goods are never spent automatically.',()=>{
        f[field]=!f[field]
        c.log('You '+(f[field]?'loosen':'knot')+' the cord for '+tag+'.')
      })
    }
    nav(c,add,'rules','Check conditions','Weather, health penalties and treatment.')
  }
  if (p==='main'||p==='settings') button(add,'stopAll','Pause survival','Freeze all needs and remove bonuses and penalties. Resume at Brackenford Green.'+(f.walk?' Returns you to the road where you started this walk.':''),()=>{
    if (f.walk&&c.at==='marchPath') returnFrom(c)
    park(f);f.active=false
    c.log('You hang the pack on its peg. Survival is off. Return to Brackenford Green to resume.')
  },{group:'Survival'})
  kitchen(c,add,p)
  outside(c,add,p)
}

export default {
  id:'march',title:'The Hungry Road',init,items,actions,scene,bonuses,tests,
  guide:{at:'green',text:'Opt into hunger, thirst and exposure everywhere, then take the back roads with the wardens.'},
  places:{marchPath:{name:'The back roads',links:[],desc:c=>{
    const t=c.f.walk
    return t?sheets[t.i].name+' · '+t.id+' · '+(sheets[t.i].sites[t.id]?.[0]??ground(c).name)+'\n'+description(c):description(c)
  }}},
  modify(c) {
    if (!c.f.active) return
    const needs=modify(c)
    return a=>{
      needs(a)
      if (a.id.startsWith('go:')) {
        const n=roadRisk(c,a.id.slice(3),c.hour)
        if (n) a.hint+=(a.hint?' ':'')+'Rough road · +'+n*4+' strain.'
      }
    }
  },
  after(c,a,prev) {
    const f=c.f
    if (!f.active) return
    if (f.walk&&c.at!=='marchPath') park(f)
    if (!a.id.startsWith('march:')&&!a.id.startsWith('wear:')&&!a.id.startsWith('remove:')) close(f)
    onTravel(c,a,prev)
    sustain(c,a,prev)
  },
  defeat(c) {
    const f=c.f
    if (!f.active) return
    park(f)
    const b=f.body
    b.food=65;b.water=70;b.energy=80;b.fever=0;b.chill=0;b.wet=0;b.injury=0;b.gut=0;b.streak=0
    c.log('A woman at the inn sits beside you with a basin of hot water and a little broth. Your pack is dry. Survival is still on.')
  },
  journal(c) {
    const f=c.f
    if (!f.active) return
    return 'Survival on · '+stateLine(c)+'. '+(f.walk?objectives(f)[f.walk.i]:'Road pack for supplies and settings. Districts settled '+f.finished.length+'/4.')
  },
}
