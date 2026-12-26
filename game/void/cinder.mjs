import {place} from './flight.mjs'
import {start,v} from './routes.mjs'

// Columns read surface first. Side profiles preserve relative dates even
// after a destructive cut. Only fine excavation saves the actual object.
const sites=['School','Well','Kiln']
const layers=[
 [
 ['Tin','a tiny desk','There is a trough for ink and a trough for the tail. On the underside someone has carved a very good picture of a teacher caught short on the way to the privy.'],
 ['Tin','a terra-cotta shoe','A cast of an infant’s foot with ten long toes. On the heel in the flattest possible letters, I TOOK MY FIRST STEPS AT SEA.'],
 ['Reed','a mat of waymarks','At first you think these are tally sticks. Laid end to end they trace a river right down to the little spit of sand where the Orr Ferry runs aground in summer.'],
 ['Shell','a blackboard','Your breath lifts the chalk. A cross section of a small round world. Sharp end outwards in the pass, broad end in the valley. In the margin, a little hooked tooth.']
 ],
 [
 ['Reed','a winding sheet','Seven hundred fine tubes cross the chest. The sleeper could have breathed through any of them. Under the cloth you find the hollow impression of two ears as big as parasols.'],
 ['Reed','a water toy','A king on a tiny throne at the bottom of a cup. The deeper you dip him the more extravagantly he waves. The crown comes off at three fathoms.'],
 ['Shell','a well rope','A coil of brass hair descending into the planet. On every link the same instruction is printed. FEEL FOR THE SECOND HEART.'],
 ['Shell','a tuning fork','A single long prong. The answering prong, as you discover when you strike it against your boot, is the entire city.']
 ],
 [
 ['Tin','a pay envelope','Two flakes of silver. Three days deducted for the death of a parent, one added back for use of the body as a mould.'],
 ['Shell','a door lintel','Egg after egg goes under a toothed wheel. Each comes out with a green avenue running pole to pole and a yellow sun the size of your thumbnail.'],
 ['Shell','a pair of forceps','Cold and very heavy. The points open to the width of a mountain pass. You put them down rather carefully.'],
 ['Shell','a copper bath','The floor slopes into a dimple which would fit the continent across the sea. They did the small worlds here, the ones you could carry with a team of oxen.']
 ]
]
const count=f=>f.dig.reduce((a,x)=>a+x,0)
const proofs=f=>new Set(f.finds.map(([a,b])=>layers[a][b][0]))
const light=f=>f.shade?6:4
const names=['Shell','Reed','Tin']
// Preview exactly what could still be saved if every remaining cut were
// brushed. Show the stakes without identifying objects still underground.
function loss(f,jet=-1){
  const eras=f.finds.map(([i,j])=>layers[i][j][0])
  for(const [i,beds] of layers.entries())for(const [era] of beds.slice(f.dig[i]+(i===jet?2:0)))eras.push(era)
  const missing=names.find(era=>!eras.includes(era))
  return missing?'No '+missing+' finds left':eras.length<6?'Only '+eras.length+' finds left':''
}
const side=f=>sites.map((s,i)=>s+' '+(f.dig[i]?layers[i].slice(0,f.dig[i]).map(x=>x[0]).join(' / '):'uncut')).join(' · ')
const held=f=>f.finds.map(([a,b])=>layers[a][b][1]).join(', ')
function cut(c,i,blast) {
  const f=c.f
  const depth=f.dig[i]
  const charge=depth>=2?2:1
  if (blast) {
    const cuts=layers[i].slice(depth,depth+2)
    f.dig[i]+=cuts.length; f.heat++
    c.log('A burst of steam. '+cuts.map(([era,what])=>'Through the cloud you see '+what+' dissolve into '+era+' grit.').join(' ')+' You sift out a lump of pressure glass.')
    c.give('voidGlass')
  } else {
    const [era,what,detail]=layers[i][depth]
    f.dig[i]++; f.heat+=charge
    f.finds.push([i,depth])
    c.xp('lore',1)
    c.log(sites[i]+', cut '+(depth+1)+'. In the '+era+' bed you uncover '+what+'. '+detail)
  }
  if(f.dig[i]===4) {
    c.log(['Below the school the stone is engraved with the number of every child born in the long dusk. The last number is still going up.','At the foot of the well you hear an animal turn in its sleep. A spoon falls off a shelf somewhere in the next valley.','A brick stair descends beneath the sill of the kiln. At its foot a brass notice hangs from a single pin. VISITORS MUST HAVE THEIR DATES IN ORDER.'][i])
  }
}
export default {
  init:()=>({dig:[0,0,0],heat:0,finds:[],order:[]}),
  items:{voidFork:{name:'One-pronged fork',desc:'The other prong is buried under Cinder. It can sound through anything that was made there.'}},
  places:{
    voidRim:place('Cinder • The line of dusk','On the sunward side of the fence, a sea of molten lead. On the night side, a glacier of frozen air. Between them a ribbon of stone wide enough for a street and a Sunday market runs all the way round the world. At the nearest stall a woman made of soot is selling her own footprints.','voidDig','voidGlacier'),
    voidGlacier:place('The white wind','A blue glacier creeps towards the day and boils away in a tremendous standing cloud. You can see old winds pitched at dreadful angles inside the ice. A handrail runs up to a little flat with towels.'),
    voidDig:place('The half-buried town','A school, a well and an industrial kiln, all stopped up with vitrified ash. On the far side of the street the same three buildings stand upside down where the heat has turned the rock to mirror.'),
    voidOven:place('The low oven','A round brick room under the kiln. The floor is covered in small green and blue eggs. The crackle on their shells divides up the land into parishes. A man in a clean apron splits one open into a cup, looks at it through his spectacles and begins to weep.')
  },
  scene(c){
    const f=c.f
    if(c.at==='voidDig') return side(f)+' (top down). Heat '+f.heat+'/'+light(f)+'. Deep cuts add 2, shallow cuts and steam add 1. Cool with glacier air. Steam destroys the finds in up to two layers but leaves the section readable.\n\n'+(f.dated?'You dated the town.':('Oldest first · '+(f.order.join(' → ')||'no dates set')+'.'))+' Finds kept '+f.finds.length+'/12, spanning '+proofs(f).size+' cultures.'
    if(c.at==='voidRim' && f.cinder) return {
      school:'In the new school a row of soot children are practising their letters on one another’s backs.',
      sell:'The stallholders are selling little slivers of land by the hundredweight. Each one comes with a deed and a free municipal goat.',
      ice:'The glacier is advancing over the dig. They say the market will be indoors by winter.'
    }[f.cinder]
  },
  actions(c,add){
    const f=c.f
    if(c.at==='voidRim') {
      if(!f.cinder)add('soot','Ask the woman about her prints',{hours:0},()=>{
        f.soot=true
        c.log('“My name is Senn. I used to be a chimney fire up on the ridge. I came down here to study my ancestors.” She hands you a print. Hot. “Each time we bake a world a little goes up the chimney. We’re that bit. If we could show the town was always occupied, through all three civilisations, we could get a charter. Keep me a find from each, will you? And three others to show we’ve roots.”')
      })
      if(f.cinder)add('soot','Find Senn in the market',{hours:0},()=>{
        c.log({
          school:'A child runs up to Senn and wipes the sums off her sleeve. “I keep the marks on my back now,” she tells you. “Harder for them to reach.”'+(f.fork?'':' She keeps a tuning fork at the dig in case you need it.'),
          sell:'Senn is kneeling at the edge of her stall, printing a line of tiny feet in the dust. A man in a fine hat measures each set against his papers. “That province went with the lake,” he says. She brushes the prints away.',
          ice:'Senn holds the sole of her shoe against the glacier. In the ice opposite her print a second print appears. Very small. She takes off the other shoe.'
        }[f.cinder])
      })
      const safe=f.mitt||c.trait('fire')>=2
      add('fuse','Catch a drop of the bright sea',{hours:c.rank('craft')>=3?1:3,hint:'Gain pressure glass. A bare hand takes 3 harm. The ice mitt or Fire 2 protects it.'},()=>{
        c.give('voidGlass')
        if(!safe)c.hurt(3)
        c.log(safe?'Lead spatters your gear. You shake a bead of cooled glass into your bag.':'The drop burns its way through three layers of skin. You flick it out with your nail. In the cool air it turns to purple glass.')
      })
    }
    if(c.at==='voidGlacier') {
      if(!f.mitt)add('mitt','Pull on a frozen gale',{},()=>{
        f.mitt=true; c.xp('wild')
        c.log('Your hand goes into a little whirlwind. It whirls round your knuckles, colder on the outside than the in. The towels turn out to be cut in just the right shape to bind it on.')
      })
      if(!f.shade)add('shade','Rig an awning over the dig',{cost:{cloth:1},hint:'Increase heat limit to six.'},()=>{
        f.shade=true
        c.log('You anchor a length of cloth to a stiff sea breeze and unroll it all the way back to town.')
      })
      add('wind','Thaw out a summer afternoon',{hours:2},()=>{
        f.heat=0; c.heal(4)
        c.log(c.pick(['A gust of hot sweet air and the sound of someone calling the cows in. On Cinder?','A very tired bee struggles out. It tastes your sleeve and makes straight for the day side.','A little funnel of scented wind. There was a laundry here once. You recognise the smell of soap.'])+' The heat drains out of your tools.')
      })
    }
    if(c.at==='voidDig') {
      if(f.heat)add('cool','Release glacier air',{hours:f.mitt?1:3,group:'Excavation'},()=>{
        f.heat=0
        c.log('Blue frost forms on your lashes and on the lip of the trench. As it melts it takes the heat away.')
      })
      sites.forEach((s,i)=>{
        const d=f.dig[i]
        if(d===4)return
        for(const fast of [false,true]){
          const delta=fast||d<2?1:2
          const last=fast&&!f.cinder&&!loss(f)&&loss(f,i)
          const hint=last?'Permanently rules out Senn’s school. '+last+' after this cut.':fast?'Gain pressure glass. Destroy '+(d===3?'one find.':'two finds.'):'Keep one find.'
          add((fast?'jet':'dig')+i,(fast?'Steam ':'Brush ')+s+' · +'+delta+' heat',{hours:fast||c.trait('dig')?1:2,group:'Excavation',hint,disabled:f.heat+delta>light(f)?'Cool the tools first':''},()=>cut(c,i,fast))
        }
      })
      if(f.finds.length)add('tray','Examine the finds',{hours:0},()=>{
        c.log('In your tray, '+held(f)+'.\n\n'+f.finds.map(([a,b])=>layers[a][b][0]+' · '+layers[a][b][2]).join('\n\n'))
      })
      if(!f.dated && count(f)>=2) {
        for(const era of names)if(!f.order.includes(era))add('date'+era,'Place '+era+' '+['first','second','last'][f.order.length],{hours:0,group:'Date the town',hint:'Deepest beds are oldest. Compare the three columns.'},()=>{
          f.order.push(era)
          if(f.order.length<3)return c.log('You thread the '+era+' potsherd on the wire.')
          if(f.order.join()!==names.join()){
            c.log('The sherds repel one another so violently that the wire springs out of your hands. You find it in the well. Look for Reed over Shell and Tin over Reed.')
            f.order=[]
          }else{
            f.dated=true; c.xp('lore',2)
            c.log('Shell under Reed under Tin. The sherds slide together into the shape of a little egg cup. The men of Shell made the worlds, Reed wrapped them and Tin sent them out to walk. Three great industries, thousands of years apart.')
          }
        })
      }
      if(!f.cinder)add('down','Go below the kiln',{disabled:f.dig[2]<4?'Clear the kiln':!f.dated?'Set the dates':''},()=>{
        c.move('voidOven'); c.log('You pin the little cup to your coat. A turnstile advances three thousand years.')
      })
      if(f.cinder==='school'&&!f.fork) add('fork','Borrow the school tuning fork',{hours:0},()=>{
        c.give('voidFork'); f.fork=true
        c.log('Senn hands over the prong. “Bring it back by the end of the world.”')
      })
    }
    if(c.at!=='voidOven') return
    add('up','Return to the dig',{},()=>{c.move('voidDig'); c.log('In the mirror across the street the man goes on crying.')})
    if(!f.oven) add('apron','Ask what went wrong',{},()=>{
      f.oven=true
      c.log('“Soft boiled,” says the man. “An entire province, soft boiled.” He is a recording. You can put a hand right through him. In the cup, a castle and a little town with the flags out.\n\nYou wait until he winds down. His apron bears the arms of Saint Orra, back to front. On the reverse you find the first instruction for opening Black. PRESS THE BLUNT END. You copy it into the flight book.')
    })
    else {
      const resolve=(id,label,hint,disabled,msg,act)=>add(id,label,{hint:'Final. '+hint,disabled},()=>{
        f.cinder=id; act(); c.xp('heart',2)
        c.mark('cinder','Settled the title to the egg works')
        c.log(msg); c.move('voidRim')
      })
      resolve('school','Endow Senn’s school','Give the collection to the soot folk. Borrow their fork at the dig.',loss(f)||(proofs(f).size<3||f.finds.length<6?'Preserve six finds including all three cultures':''),'The charter curls a little at the edges when Senn signs it. The first lesson takes place that night. The children call out the names of their three grandmothers until they’re hoarse.',()=>{f.soot=true})
      resolve('sell','Auction the eggs','Take 22 coins. The market will carve them up.','','A fellow with a saw buys the entire lot. You watch him open a world. There is a little hiss as all the weather comes out. The strip with the best fishing goes to the man in the front row.',()=>c.give('coin',22))
      resolve('ice','Turn the glacier into the oven','Seal the worlds in ice. Save a coil of brass and three pieces of pressure glass.','','Frost rimes the man’s moustache. Under a foot of ice his cup stops shaking. You take the scrap from the sluice and come up ahead of a great blue wave.',()=>{c.give('iron',2);c.give('voidGlass',3)})
    }
  },
  tests:[
    {name:'the last Tin bed',steps:[start('Cinder'),v('go:voidDig jet0 jet2 jet2 dateShell dateReed dateTin down apron ice soot')],check:c=>c.f.cinder==='ice'&&!c.f.soot&&loss(c.f)==='No Tin finds left'},
    {name:'a charter for soot',steps:[start('Cinder'),v('soot go:voidGlacier mitt wind go:voidRim fuse go:voidDig dig0 dig1 dig2 cool dig0 dig1 dig2 cool dig2 dig2 dateTin dateReed dateShell dateShell dateReed dateTin tray down up down apron school go:voidDig fork wear:voidFork')],check:c=>c.f.cinder==='school'&&c.state.gear.tool==='voidFork'},
    ...['sell','ice'].map(id=>({name:'oven '+id,steps:[start('Cinder'),v('go:voidDig jet2 jet2 dateShell dateReed dateTin down apron '+id+' board tank')],check:c=>c.f.cinder===id&&c.f.tank}))
  ]
}
