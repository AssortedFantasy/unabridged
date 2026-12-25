import {stats,has,menu,learn,shock,warm,list} from './common.mjs'

// Every run down the gut has two intertwined choices: which buildings to lift
// off the island and which channels can bear the draught. The manifest does
// not touch the inventory until launch. A rescue remains a rescue on defeat.
const buildings=[
  ['Smokehouse',2,'Adds two food to each new run.','The old fish smoker takes his chimney off like a hat so the building will go under the bridge.'],
  ['School',3,'The children scout one reach ahead.','All the children carry their chairs on their heads. The teacher carries the long white line she used to draw on the board when it was time to begin.'],
  ['Dry dock',4,'Two extra hull on each run.','You float a dry dock by rolling it over. For the first time anyone can remember the underside of the village is clean.'],
  ['Apothecary',2,'Each safe landing yields two herbs.','Little drawers full of damp seeds rattle at every step. The apothecary is counting the coughs between rattles.'],
  ['Bell house',3,'The return bell scares off the gulls.','The bell has the names of all the missing on its rim. You can hear the names in the note after the note.'],
  ['Last steeple',5,'Safeguard the original charter.','A ladder all the way up into the dark. You cut the bell ropes and lower the tower one shadow at a time.']
]
const river=[
  // port [kind,base], starboard [kind,base], drift description
  [['steam',2],['gull',2],'Steam to port. A pair of hungry gulls over the far bank.'],
  [['reef',3],['mill',1],'A reef of tiny bones. Beyond it the slow work of a mill wheel.'],
  [['eddy',1],['reef',2],'A quiet pool opens under the eye of a dead whale.'],
  [['gull',3],['steam',3],'Three gulls squabble over a brass button. The button is still on its owner.'],
  [['mill',2],['eddy',2],'A hot backwater where they used to take sick people to be cured.'],
  [['steam',3],['reef',3],'The heels of the river kick up long white spurs of foam.']
]
const cargo=f=>f.load.reduce((n,i)=>n+buildings[i][1],0)
const carries=c=>5+Number(has(c.f,'bladder'))+Number(c.f.pet===0)+Number(has(c.f,'fists'))+Math.min(3,Math.floor(c.trait('haul')/2))
const safe=(f,i)=>f.landed.includes(i)
const manifest=f=>list(f.load.map(i=>buildings[i][0]))
const reach=(r,n=0)=>river[r.map[r.step+n]]
const startHull=f=>8+2*Number(safe(f,2))+Number(has(f,'bark'))
function toll(c,side) {
  const f=c.f,r=f.run,s=stats(f)
  const [kind,size]=reach(r)[side]
  const talent={
    reef:s.armor+Number(has(f,'hooks')),
    gull:s.song+Math.floor(c.trait('speech')/2)+10*Number(safe(f,4)),
    mill:s.fang+Math.floor(c.trait('might')/2),
    steam:s.spring+Math.floor(c.trait('fire')/2)+3*Number(has(f,'fins')),
    eddy:s.sight+Math.floor(c.trait('sail')/2)
  }[kind]
  const hit=Math.max(0,size+Math.floor(cargo(f)/3)-talent)
  const meals=kind==='eddy'?2:1
  return {kind,hit,meals,loss:hit+2*Math.max(0,meals-r.food)}
}
export const startGut=()=>({hull:false,run:null,load:[],landed:[],voyages:0,rule:'',pan:[],dish:[],boil:0,fruit:[],retreat:false})
export function gutText(c) {
  const f=c.f,r=f.run
  if(c.at==='mrStove') {
    if(r?.active) return 'Reach '+(r.step+1)+'/5 · Hull '+r.hp+'/'+r.max+' · Food '+r.food+' · '+manifest(f)+'\n'+reach(r)[2]+(safe(f,1) && r.step<4?' Next · '+reach(r,1)[2]:'')+'\n\nStarvation costs 2 hull per missing meal, included in estimates. Armor beats reefs, song scares gulls, fang cuts mills, spring clears steam and sight finds eddies.'
    return 'Nine Chimneys slides a little nearer the grinding teeth every year. Pilot Seth is trying to move the village to the other bank. “Load a house or two and take the downstream current. It goes all the way round if you keep left at the liver.”'+(f.hull?'\n\nRelocated '+f.landed.length+'/6 · Manifest '+manifest(f)+' · Weight '+cargo(f)+'/'+carries(c)+'.':'')
  }
  if(c.at==='mrTable') return (f.landed.length?'On the safe bank · '+list(f.landed.map(i=>buildings[i][0]))+'.':'The people of the village have taken to sleeping in their boots.')+(f.landed.length===6 && !f.rule?' The charter is dry enough to read.':'')
  if(c.at==='mrPot') return stewText(f)
}
function sail(c,add) {
  const f=c.f,r=f.run
  const row=menu(c,add,'Down the throat')
  for(const side of [0,1]) {
    const {kind,meals,loss}=toll(c,side)
    row('oar'+side,(side?'Starboard':'Port')+' · '+kind,'Lose '+loss+' hull. Spend '+meals+' food.',()=>{
      r.food=Math.max(0,r.food-meals)
      r.hp-=loss
      c.log(loss?'The boards complain. Water comes up between your toes.':'For a moment you could balance a penny on the gunwale.')
      if(r.hp<=0) {
        r.active=false
        warm(c)
        c.log('The barge catches between two teeth. Seth pulls the emergency cord. The houses bob back upstream on bladders of pigskin, leaving you to walk home. Load preserved.')
        shock(c,4)
      } else if(++r.step===5) {
        r.active=false
        f.landed.push(...f.load)
        const pay=3+cargo(f)*2
        c.give('coin',pay)
        if(safe(f,3)) c.give('herb',2)
        c.give('mrSap',2)
        f.load=[]
        f.voyages++
        c.log('The new bank smells of thyme. You moor under a bunch of red grapes the size of wherries. The village pays '+pay+' coin.')
        c.xp('wild',3)
        warm(c,-1)
        if(f.landed.length===6) {
          c.mark('raft','Moved Nine Chimneys house by house')
          c.log('The new settlement wants you at the charter reading. Call at Nine Chimneys through the Pot District.')
        }
      }
    })
  }
  if(r.hp<r.max) row('patch','Caulk a seam','Restore four hull.',()=>{
    r.hp=Math.min(r.max,r.hp+4)
    c.log('You pull the wet thread through your teeth to make it stick.')
  },{cost:{mrSilk:1}})
  row('feed','Break bread on deck','Add three food.',()=>{
    r.food+=3
    c.log('Seth cuts the slices thick enough to stand on end.')
  },{cost:{bread:1}})
  row('beach','Cut back upstream','End the run safely. Keep your manifest.',()=>{
    r.active=false
    c.log('You set every line at once. The houses pull you home by the chimneys.')
  })
}
const flavors=[
  ['crab',2,0,'A little crab lifts both pincers as if surrendering.'],
  ['rose',0,2,'Only the red part. The white goes to the pigs.'],
  ['tongue',1,1,'This is a very old word. Try not to chip it.'],
  ['tear',0,-1,'It falls the wrong way up, from the fire into the pot.']
]
const orders=[
  ['The barber',2,2,'His razor has got into the habit of shaving things he hasn’t been paid for. He wants a dinner that will put it to sleep.','The razor makes a soft sawing snore in its case.'],
  ['A nursemaid',4,1,'The children are hungry now that the trees have lost their sugar.','She turns two pockets inside out. Each holds a sleeping child as pink and wrinkled as a new radish.'],
  ['The captain',1,5,'There used to be a sea outside Ard. The captain would like to remember it without so much of the salt.','The captain sits a while looking out at nothing. “Yes. There it goes.”'],
  ['A pair of newlyweds',5,3,'They have brought one bowl, one spoon and enough appetite for the whole company.','The spoon gets bent into a serviceable ring.'],
  ['The god',3,0,'An order scratched into the paving stones from underneath. Very plain, it says.','People hold on to their hats. A great contented noise settles the dust on the tongue.']
]
const taste=f=>[1,2].map(n=>Math.max(0,f.pan.reduce((v,i)=>v+flavors[i][n],0)+(n===1?f.boil:-f.boil)))
function stewText(f) {
  if(f.dish.length===orders.length) return 'Five bowls turned upside down to show the work is finished. Ard takes a much gentler interest in food now.'
  const [name,salt,sweet,line]=orders[f.dish.length]
  const [a,b]=taste(f)
  return name+' · '+line+'\n\nOrder · Salt '+salt+' / sweet '+sweet+'. Your pot · Salt '+a+' / sweet '+b+'. Contents '+list(f.pan.map(i=>flavors[i][0]))+' ('+f.pan.length+'/4). Each turn of heat trades one sweetness for salt. Flavors cannot fall below zero.'
}
function kitchen(c,add) {
  const f=c.f, make=menu(c,add,'The long spoons')
  if(f.dish.length===orders.length) {
    make('mess','Collect a cook’s share','Make two bread and two healing herbs.',()=>{
      c.give('bread',2);c.give('herb',2)
      c.log('The spoon is almost too long to carry. You and the cook take an end each and swing.')
    },{hours:3})
    return
  }
  const [a,b]=taste(f),[,salt,sweet,,line]=orders[f.dish.length]
  if(f.pan.length<4) flavors.forEach(([name,x,y,text],i)=>make('flavor'+i,'Add '+name,'Salt +'+x+', sweet '+(y<0?'':'+')+y+'.',()=>{
    f.pan.push(i)
    c.log(text)
  },{hours:0}))
  if(b>0) make('boil','Turn up the heat','Convert one sweet to one salt.',()=>{
    f.boil++
    c.log('A bubble rises to the top and opens its eye.')
  },{hours:has(f,'furnace')?0:1})
  if(f.boil>0 || a>0 && (has(f,'kiln') || has(f,'furnace'))) make('coolpot','Cool the pot','Convert one salt to one sweet.',()=>{
    f.boil--
    c.log('You give it a turn in the opposite direction.')
  },{hours:0})
  if(f.pan.length) {
    make('pour','Empty the pot','Start over for free.',()=>{
      f.pan=[];f.boil=0
      c.log('There is never a shortage of hungry pigs.')
    },{hours:0})
    const off=Math.abs(a-salt)+Math.abs(b-sweet)
    make('serve','Ladle out a bowl','Exact match, or within one with an oil throat. Gain food and sap.',()=>{
      c.log(line)
      f.dish.push(f.pan); f.pan=[]; f.boil=0
      c.give('bread',2);c.give('mrSap',2);c.xp('craft',2)
      warm(c,-2)
      if(f.dish.length===orders.length) c.mark('chef','Fed the god of shelter')
    },{disabled:off>Number(has(f,'furnace'))?'Adjust the flavors':''})
  }
}
export function gut(c,add) {
  const f=c.f
  if(c.at==='mrPot') kitchen(c,add)
  if(c.at==='mrStove') {
    if(f.run?.active) return sail(c,add)
    const a=menu(c,add,'Pilot Seth')
    if(!f.hull) return a('hull','Take charge of a house barge','Body capacity +1. Carry buildings to safe ground.',()=>{
      f.hull=true
      c.log('He ties the tiller to the base of your spine. “Use your hips when you turn. These birds will fly straight on till the end of the world if you let them.”')
    })
    for(const [i,[name,n,perk,text]] of buildings.entries()) if(!safe(f,i)) {
      const packed=f.load.includes(i)
      a('load'+i,(packed?'Unload ':'Load ')+name+' · '+n,perk,()=>{
        if(packed) f.load=f.load.filter(x=>x!==i)
        else f.load.push(i)
        c.log(packed?'The lines go slack.':text)
      },{disabled:!packed && n+cargo(f)>carries(c)?'Over capacity':'',hours:0})
    }
    const max=startHull(f)+Math.floor(c.rank('craft')/3),food=6+2*Number(safe(f,0))+Number(has(f,'kiln'))+2*Number(c.wears('mrTin'))
    a('launch','Run five reaches',max+' hull, '+food+' food. Lose 4 health or less if wrecked. Empty runs earn 3 coin.',()=>{
      f.run={active:true,step:0,max,hp:max,food,map:Array.from({length:5},()=>c.rand(river.length))}
      c.log('They knock away the props and the island falls into the river.')
    },{disabled:cargo(f)>carries(c)?'Unload a building first':''})
  }
  if(c.at==='mrTable' && f.landed.length===6) {
    const a=menu(c,add,'The charter')
    if(!f.rule) for(const [key,label,hint,line] of [
      ['citizen','Read the clause on sanctuary','Permanent asylum. Soothe Ard at the chimneys.','“No guest shall outstay their welcome.” The ploughmen stand and take off their caps. All afternoon children tack little blue signs to the gates. Each gives the number of beds in the house.'],
      ['depart','Read the clause on passage','Open a crossing to the Rib Roads.','Seth has one more line to throw. You feel the pull on your spine and the awful weight of a whole village coming with you. The road opens like an eye.']
    ]) a(key,label,hint,()=>{
      f.rule=key
      c.mark(key,'Read the '+(key==='citizen'?'sanctuary':'passage')+' clause at Nine Chimneys')
      c.log(line)
    })
    else if(f.rule==='citizen') a('asylum','Rest at the sanctuary','Full health, clear fever, two bread.',()=>{
      warm(c,-6);c.heal(c.maxHp);c.give('bread',2)
      c.log('The little sign says three beds. The farmer puts a fourth in the kitchen, up against the wall so the fire can warm it.')
    },{hours:3})
    else a('lane','Walk out by the charter road','Rib Roads',()=>{
      c.move('bone')
      c.log('At the end of the road you come to a stile. Past it a queue of pigs blinks in the sun.')
    })
  }
}
