import {at,side,loc,home,mill,herd,mouth,route,lane,names,label,board,moves,address} from './river.mjs'
import {mature} from './herd.mjs'
import {addressBook} from './district.mjs'

export const here=f=>side(at(f.p,f.t))
export function skis(c){
  return !c.f.driving&&(c.f.skates||!!c.state.bag.cragLace||c.trait('speed')>=2)
}
export const lift=c=>!c.f.wheel&&(c.f.lift||c.done('crag:school'))
export const aim=c=>{
  const f=c.f
  return f.target??(!f.outcome?(!f.driving?herd:76):!f.town?mouth:null)
}
const stride=f=>!f.driving&&f.projects[3]
export const pilot=c=>route(c.f.p,c.f.t,aim(c),skis(c),lift(c),c.f.face,stride(c.f),c.f.cleared)
export const dest=(p,t,cleared)=>label(p,cleared)+' · '+loc(p,t)
function hint(c){
  const f=c.f, q=aim(c)
  if(q==null)return ''
  const path=pilot(c)
  return 'Pilot to '+dest(q,f.t)+(f.face?' ('+f.face+' arrival)':'')+' — '+(!path?'no route.':!path.length?'here.':path.length+' beats. Next, '+path[0][1].toLowerCase()+'.')
}
export function survey(c){
  let f=c.f
  return [
    'Beat '+f.t+' · '+dest(f.p,f.t,f.cleared)+' → '+loc(f.p,f.t+1)+' if you stay. '+(skis(c)?'Skating. ':'')+hint(c),
    f.driving?'The herd follows on foot. Nettle nips your thumb every time you stop. Choose a shelter at Cattle fair, Butcher or Tongue.':'',
    f.menu==='map'?board(f.t,f.cleared)+'\n\nNext beat · '+board(f.t+1,f.cleared):'',
    f.menu==='chart'?'The pilot uses your current gear. Pick a landmark to follow it. A name stays with its piece of ice even when it turns under.':'',
    f.menu==='chart'?addressBook(f):'',
    f.menu==='help'?'Face north. Across the river from south to north lie Birch, Horse and Cloud. Birch flows east one place every beat, Horse east two, Cloud west one. Walk or jump FIRST. Your new slab carries you after you land. The last sky column to the east is 9. Drift beyond it and the river curls under, returning west along the cave ceiling. The west end at 1 folds the same way. Cloud does it all backwards. All numbers run from west to east.\n\nOnly actions marked in beats turn the belts. Ride to turn without walking. You can always call the catapult to return. Skates permit diagonal crossings and long jumps over boulders.':''
  ].filter(Boolean).join('\n\n')
}
export function advance(c,p,beats=1){
  const f=c.f, was=here(f)
  f.t+=beats;f.p=p
  mature(f,was,here(f))
  if(was!==here(f)){
    if(!f.under&&here(f)==='cave'){
      f.under=true
      c.mark('fold','Crossed the lip of the river')
      c.log('As the world tips forward a few loose stones roll over the edge beside you. The sky goes brown and low. People with lamps in their mouths swarm up a rock on the north shore. They have their own sun down here, a tiny red point moving along a catenary of black iron.')
    }else c.log(here(f)==='sky'?'Sky! Your shadow comes running up to meet you.':'The cave turns over you like a hood.')
  }
  c.log('Beat '+f.t+' · '+dest(f.p,f.t,f.cleared)+'.')
}
export function controls(c,add){
  const f=c.f, group='Ice pilot'
  function menu(id,title,kind,hint){
    add(id,title,{group,hours:0,hint},()=>{f.menu=kind;c.log(title+'.')})
  }
  if(f.menu==='chart'){
    menu('back','Close the chart','','Keep your current bearing.')
    for(const [k,name] of Object.entries(names)){
      if(name==='Boulder')continue
      let p=Number(k)
      add('aim'+p,name+' · '+loc(p,f.t),{hours:0,group:'Chart · '+['South','Birch','Horse','Cloud','North'][lane(p)]},()=>{
        f.target=p;f.menu='';f.face='';c.log(hint(c))
      })
    }
    return
  }
  if(f.driving)for(const p of [76,55,mouth])if(aim(c)!==p){
    const delivery=p===76?'18 coin and a chance to buy back the greys.':p===55?'25 coin and a false insurance claim.':'6 coin, cheese riding and extra calls at Horn.'
    add('drive'+p,'Steer the herd to '+label(p),{group:'Droving',hours:0,hint:delivery+' Set a bearing only.'},()=>{
      f.target=p;f.face='';c.log(hint(c))
    })
  }
  if(f.menu)menu('back','Close the sheet','')
  else {
    menu('chart','Set the pilot','chart','Locate any landmark on either face.')
    menu('map','Read both faces','map','Positions now and one beat ahead.')
    menu('help','Learn the folds','help','How to read the river.')
  }
  if(f.target!=null)add('clear','Resume the main trail',{hours:0,group},()=>{f.target=null;f.face='';c.log(hint(c)||'The compass rests.')})
  if(f.target!=null&&lane(f.target)%4!==0){
    for(const s of ['sky','cave'])if(f.face!==s)add('want'+s,'Arrive on the '+s+' face',{group,hours:0},()=>{f.face=s;c.log(hint(c))})
  }
  if(c.state.bag.winterTongs)for(const [k,n] of Object.entries(names)){
    const q=Number(k)
    if(n!=='Boulder'||f.cleared.includes(q)||here(f)!==side(at(q,f.t))||Math.abs(lane(q)-lane(f.p))+Math.abs(at(q,f.t)-at(f.p,f.t))!==1)continue
    add('break'+k,'Lift boulder at '+loc(q,f.t),{group,hint:'Use window tongs. Permanently open this slab to foot traffic. One ore.'},()=>{
      f.cleared.push(q);c.give('ore');c.log('You squeeze the bright fingers together. Behind the boulder are a dozen more, much smaller. These you can carry.')
    })
  }
  for(const [id,dir,q] of moves(f.p,f.t,skis(c),lift(c),stride(f),f.cleared)){
    add(id,dir+' · '+label(q,f.cleared),{group:dir.startsWith('South')||dir.startsWith('North')?'Cross · one beat':'Along · one beat',hint:loc(q,f.t)+' now → '+loc(q,f.t+1)+' on arrival.'},()=>advance(c,q))
  }
  if(lane(f.p)%4&&!f.wheel){
    if(!f.driving&&(c.done('glacier:choir')||c.done('glacier:call')&&names[f.p]==='Lamp')){
      const q=address(lane(f.p),17-at(f.p,f.t),f.t)
      if(label(q,f.cleared)!=='Boulder')add('fly','Call a bird across the fold',{group,hint:'One beat. Land at '+dest(q,f.t+1,f.cleared)+'.'},()=>advance(c,q))
    }
    let n=1
    while(side(at(f.p,f.t+n))===here(f))n++
    if(n>1)add('curl','Ride to '+side(at(f.p,f.t+n))+' · '+n+' beats',{group,hours:n,hint:dest(f.p,f.t+n)},()=>advance(c,f.p,n))
  }
  const path=aim(c)!=null?pilot(c):null
  if(path?.length>=(f.projects[6]?1:2)&&!f.driving&&!f.wheel&&(f.outcome||c.done('atlas:finish')||f.town)){
    add('coast','Follow the pilot · '+path.length+' beats',{group,hours:f.projects[6]?Math.ceil(path.length/2):path.length,hint:dest(aim(c),f.t+path.length)+' via '+path.map(m=>m[1].toLowerCase()).join(', ')+'.'},()=>{
      // A sky-to-sky shortcut can spend several beats under the lip.
      const q=aim(c)
      if(!f.under&&side(at(q,f.t+path.length))==='sky'&&path.some((m,i)=>side(at(m[2],f.t+i+1))==='cave')){
        f.under=true;c.mark('fold','Crossed the lip of the river')
        c.log('Halfway there the pilot takes you under. For a few beats you can see a city hanging by its ankles. Then the sky comes back.')
      }
      advance(c,q,path.length)
    })
  }
}
const towns={
  0:'A lady with half a beard makes a little cave in each loaf for the butter to live in. Blue smoke lies on the ice in rings.',
  4:'The south bank screams once at the beginning of each new beat. Eleven fellers draw out the handles of the great bellows and wait.',
  8:'In the washed stones you can see the first five seconds of each day, repeating. The whistler comes here to watch his wife wake up.',
  10:'A rose enormous enough to stand in is shedding its petals onto a lake of pitch. The tips go black at once.',
  13:'A boatman sits at a wet table. His boat has bare feet and is powdered with crumbs of rock.',
  17:'A forest grows upside down in the damp. Three sets of initials on the trunks, one above the other. Each year the water has been a little higher.',
  18:'Fishermen pry apart the keel of a barque for the green oak still growing between the ribs.',
  22:'A sail of braided intestines spins the stone that presses oil from last century’s whales. Ys, the miller’s son, has done the accounts on the back of his hand.',
  26:'A single wick burns down to the far side of the world.',
  29:'Prints in the frost where a hundred people have been squeezing last year’s grapes to see if they’re ready.',
  32:'An old tusk rises almost vertical, scored with the tracks of visiting chisels.',
  38:'Tarry water slops over the rim of a barrel. At the bottom a half circle of yellow eyes watches the sky turn.',
  40:'A pensioned bull stands very still. A whole town of grasshoppers springs out of his coat when you touch him.',
  43:'A country church on runners, the high windows blacked out with tallow. A lot of people coming and going through a hole in the sanctuary floor.',
  45:'Someone has carved the living face of a girl into the side of a tusk. She yawns when a shadow falls across her.',
  50:'A hundred little goldfish turn over the coals in their bellies.',
  52:'A yard of salt gleams where the ice has rubbed a piece of ocean bare.',
  55:'Mere the butcher takes the little finger off her glove, puts it in a drawer and sharpens a pencil. She smells of carnations.',
  57:'The shadows of the paired tusks look like a fork in a road.',
  59:'A bored boy turns the crank on a little press. It prints a single line in purple ink. WATER RISING.',
  63:'Girls with silver legs are dancing in the silver fire.',
  66:'Every bit of grit here has been licked clean of salt.',
  71:'A little black punt is tethered to a brass wheel that turns very slowly. The bottom is papered in money.',
  72:'The way out sags under a great thumb of blue ice. Somewhere behind it a wolf is visiting a paddock.',
  76:'A row of frozen ropes goes on for a mile. One boy has stepped over onto the wrong side and is being auctioned to his very drunk father.',
  80:'Bronze lungs, half buried in the bank, sending a low noise down through the rock.',
  82:'Water runs up the wall, carrying flecks of tin. Someone filled a boot from this fountain and it walked away.',
  85:'A little wet city shaped like a tongue, with a street running down the middle. Water is coming up through the drains. A boy is selling journeys to the surface in a paper hat.',
  89:'The desks face the open water. Beyond them a woman in a gold mask is teaching forty children how to swim.'
}
export function placeText(c){
  const f=c.f
  if(f.p===mouth&&Object.keys(f.houses).length===9)return 'A yellow ladder stands in the water where the city used to be. A row of children with lanterns sits watching the river come to the top of the last rung.'
  return f.p===herd&&!f.driving&&!f.outcome?
    'Twelve white brutes the size of hayricks, tied by a single shoelace to a thirteenth. A girl in a sweater is asleep with her arm inside the mouth of the smallest.':
    towns[f.p]|| (here(f)==='sky'?'Every stone has cut a little wake in the surface.':'The dark here has a gentle rain in it.')
}
export function trade(c,add){
  const f=c.f,p=f.p
  if(p===home||p===mill){
    if(!f.skates)add('shoes','Rivet on skating blades',{cost:{iron:1},hint:'Diagonal jumps and long strides when travelling without cattle. Borrow a pair at the oil mill for a shift’s work.'},()=>{f.skates=true;c.log('The blades have teeth like a child’s milk teeth.')})
    if(!f.skates&&p===mill)add('shift','Earn blades at the oil mill',{hours:4,hint:'Skate diagonally and jump boulders without cattle. The belts stay put.'},()=>{
      f.skates=true;c.xp('craft',1);c.log('You go all the way up to the shoulder to pull a knot of lace out of the press. A wedding dress. Ys gives you your blades and asks if you would mind putting it back.')
    })
  }
  if(p===herd&&!f.driving&&!f.outcome)add('wake','Put your hand in beside hers',{hours:0,hint:'Take charge of the herd. You can still call the catapult. The herd will wait here.'},()=>{
    f.driving=true;f.target=null;f.face=''
    c.log('A great tongue moves against your palm. The girl starts up. “Did they send you? Tell them Coe’s dead. Tell them she went down a hole and that’s the lot.”\n\nShe looks about twelve and she’s been paid a full adult’s wage to lose thirteen cows. The butcher on Cloud offered the money. The children under the ice need their milk. The cattle fair on the north wall needs them for the sale. Take them where you will. Coe will walk with you.')
  })
  if(f.driving){
    const end=(id,name,text,reward,mark)=>{
      add(id,name,{hint:'Settles the herd here. '+reward+' coin. Coe stays with you.'},()=>{
        f.outcome=id;f.driving=false;f.target=null;f.face=''
        c.mark(id,mark);c.give('coin',reward);c.xp('heart',2);c.log(text+'\n\n'+(id==='milk'?'“Look down through that window,” says Coe. “You should know how deep it’s got.”':'“Come down to Tongue,” says Coe. “You should know how deep it’s got.”'))
      })
    }
    if(p===76)end('fair','Put the cattle up for sale','Coe buys the little one with her wages. They give her a slip with its weight on and a green rosette. She pins it on you.',18,'Brought the strays to market')
    if(p===mouth)end('milk','Turn them loose in the city','A woman with cherry-red hands brings out the milking stool she brought as a girl from the surface. The whole street smells of warm hay.',6,'Gave the city a dairy')
    if(p===55)end('hide','Give Mere the lead','Mere slips a finger through the lace and walks the herd up a ramp. At the top a gang of boys is waiting to paint them brown. “She did promise,” Coe says. “For the insurance.”',25,'Made a herd disappear')
  }
  if(p===mouth&&!f.town&&f.outcome)add('town','Visit the street under the flood',{hint:'Meet the families of Tongue. Opens a permanent lift between the middles of both walls and their caves.'},()=>{
    f.town=true;f.lift=true;f.target=null;f.face='';c.mark('town','Walked the drowned street')
    c.log('The woman with the gold mask reaches down through a window and undoes an iron catch. You hang by your knees and look in. Water up to the cornice. Children’s books bob against the plaster.\n\n“Come tonight. Bring the ice pilot.” She gives you the key to the wall buckets. You can now drop between sky and cave at column five of either wall.')
  })
}
