// One source for the stock list, recipes, in-game shopping lists and
// reverse lookups. Inputs are held tags, + means all and / means any.
// A leading digit is a quantity. = marks a specific shared inventory ID.
import {define,itemId,raw,items,ground} from './ground.mjs'
export const rooms={
  smelt:'Metal house',alloy:'Alloy bench',kiln:'Clay & kiln',glass:'Glass house',
  masonry:'Stone cutting',colour:'Colour mill',metal:'Wire & sheet',kit:'Field tools',finish:'Fine work',
}
const patterns={
  smelt:'252',alloy:'364',kiln:'143',glass:'253',colour:'132',masonry:'231',metal:'351',kit:'425',finish:'142'
}
const data=`
@smelt
Copper|Lake copper|metal copper red|6|cu fuel|3|An ingot soft enough to dent on the way home. Planish into sheet or mix with tin.
Tin|Pewterer’s tin|metal tin gray|6|sn fuel|3|A pale rod that creaks in the hand. The assay mark is a mouse.
Zinc|Tower zinc|metal zinc gray|5|zn fuel|3|A dull white cake for the brass bench and the roofers.
Leadbar|Plumber’s lead|metal lead gray|5|pb fuel|2|A sealed return from the licensed house. The glaziers buy the bars by weight.
Iron|Bar iron|metal iron gray|6|fe/=ore fuel|3|A rough square bar from the public hearth. For blacksmiths’ work.
Silverbar|Register silver|metal precious silver white|12|ag fuel|4|There is a little mark in the corner of the bar where the assayer took a bite.
Goldbar|Orr gold|metal precious gold yellow|13|au fuel|4|A small flat button. One face bears an impression of the cloth used to tip it out.
Nickelbar|White nickel|metal nickel gray|7|ni fuel|4|The useful pale metal in many hard-wearing white alloys.
Platin|Heavy white metal|metal precious platinum gray|14|pt 2fuel|5|Very little to look at on the counter. It pulls a coat pocket right out of shape.
Cobaltbar|Blue-house cobalt|metal cobalt gray|8|co fuel|4|A stamped piece from the colour house. The name comes from the glass.
@alloy
Brass|Arcade brass|metal alloy brass yellow|11|metal+copper metal+zinc|3|A warm gold colour under the file. For sight rings, keys and temple plates.
Bronze|Statuary bronze|metal alloy bronze brown|12|metal+copper metal+tin|3|A deep brown alloy. Holds a sharp mould line even on a little figure.
Steel|Blister steel|metal alloy steel iron gray|10|metal+iron coal/charcoal|4|The cut end has an even grain. Tool steel for a hard wearing edge.
Bellmetal|Choir bronze|metal alloy bronze bell yellow|16|2metal+copper metal+tin|4|A hard ringing metal. Handle with care after casting.
Pewter|Bright pewter|metal alloy pewter white|13|metal+tin metal+copper|2|A white metal that picks up even the mould maker’s thumb marks.
Electrum|River electrum|metal precious alloy electrum yellow|25|metal+silver metal+gold|5|Paler than gold. The ferrymen once struck their own coins from it.
Whitebrass|White brass|metal alloy brass white|17|metal+brass metal+nickel|5|A pale tough alloy for the rims of instruments that travel by sea.
Redgold|Red gold|metal alloy precious gold pink|18|metal+gold metal+copper|4|Pink as the shell of a shrimp. Makes a good setting for a cold blue stone.
Toolsteel|Deep steel|metal alloy steel iron black|15|steel mn/metal+nickel|5|A resilient spring steel. The flattened end springs back into shape when the smith lets go.
Billon|Worn silver|metal alloy billon gray|15|metal+silver metal+copper|3|Part silver, part red metal. The portraits on old coins wear to the colour of sunburn.
@kiln
Brick|Kiln brick|ceramic brick block red|5|clay fuel|1|A solid red header with a shallow frog on the broad side. Needed at Widow’s Yard and the baths.
Tile|Slip tile|ceramic tile blue|6|clay paint/pigment fuel|2|The slip lies deeper in the hollows. A cool blue line around the edge.
Pipe|Salt-glazed pipe|ceramic pipe brown|6|clay salt/fuel|2|A socket at one end, a lip at the other. Useful for permanent drainage.
Jar|Wide jar|ceramic vessel jar brown|5|clay fuel|1|The firing left two finger marks on the foot. Big enough for half the household grain.
Crucible|Black crucible|ceramic vessel refractory black|9|clay refractory/abrasive fuel|3|A thick lipped vessel for carrying a melt across the floor.
Porcelain|Porcelain shell|ceramic porcelain white|12|clay+white feldspar quartz|4|A little light shines through the bottom where the wall is thinnest.
Faience|Blue faience|ceramic tile blue|9|quartz cu flux|3|Under the blue skin a heart of pure white grains. Good for beads and little faces.
Slab|Biscuit panel|ceramic tile white|6|clay chalk/gypsum|2|A pale absorbent ground for a first coat of colour.
@glass
Glass|Crown glass|glass pane white|7|sand flux/lime fuel|2|A clear round pane with a thick bull’s eye in the middle.
Lens|Ground lens|glass lens tool white|9|pane/quartz+crystal abrasive|3|Good enough for the top of a lamp and the bottom of a telescope.
Bottle|Blue neck bottle|glass vessel blue|9|glass co/cu/paint|2|The neck is just long enough to loop two fingers around it.
Mirror|Silvered glass|glass mirror white|18|pane metal+silver|4|A clear image in a deep frame with the date set into the back.
Smalt|Glass blue|pigment dye powder blue|10|glass co/metal+cobalt|4|Intense blue grit for a thick bed of colour. The finest dust is much paler.
Rubyglass|Ruby glass cane|glass red|14|glass metal+copper fuel|4|A warm line of light caught in a transparent rod.
Mosaic|Mosaic cubes|glass tile green|8|glass abrasive|2|A packet of small cubes sorted by the depth of the colour.
Enamel|Cloisonné frit|glass enamel luxury blue|11|glass pigment|3|A blue enamel that draws into the corners of a little silver cell.
@masonry
Block|Dressed block|stone block gray|5|rock|1|A square bed, a rough face and a tiny chiselled hook to mark the top.
Paver|Kerbed paver|stone block tile gray|5|rock/gravel|1|Shallow cuts across the face keep feet from slipping.
Mortar|Lime mortar|mortar powder white|6|lime/limestone sand/gravel|2|Fine mortar for worn joints. A small bag carries a long way.
Plaster|Casting plaster|gypsum powder white|5|gypsum|1|A quick-setting powder that takes an impression of every line of the hand.
Lintel|Hard lintel|stone block gray|9|granite/basalt wood|3|Squared and slung for lifting. The dead weight of it scares the carters.
Whet|Honing stone|stone abrasive gray|6|sandstone/abrasive|1|A dressing stone for a fine edge, flat on one face and round on the other.
Inlay|Marble inlay|stone marble tile white|9|marble abrasive|3|Close fitting slivers for a tabletop or a funeral portrait.
Split|Roof tiles|stone slate tile gray|6|split/slate|1|A bundle graded by the note each one makes under the hammer.
Cameo|Shell cameo|jewel luxury art white|15|gem/shell abrasive|4|A shallow head turned in a pale oval. The back still shows the original rind.
Face|Table cut jewel|gem jewel luxury white|15|gem abrasive|4|A polished table surrounded by flashes of light. For work in a close setting.
@colour
Red|Quarry red|pigment dye powder red|5|paint+red|1|A deep brick red. A little shows through even a heavy top coat.
Yellow|Cart yellow|pigment dye powder yellow|5|paint+yellow|1|The road colour, easy to see on a wet afternoon.
Green|Cool earth green|pigment dye powder green|5|paint+green|1|A quiet green for the shadows of a face or the underside of a leaf.
Blue|Mountain blue|pigment dye powder blue|7|paint+blue|2|Brilliant blue in a fresh coat. Put the largest grains into the last layer.
Black|Writing black|pigment dye powder black|5|paint+black/coal/charcoal|1|A soft black that will take a thin line.
White|Plaster white|pigment dye powder white|5|paint+white/chalk/gypsum|1|A dry white. Keep extra for the points of light in the eyes.
Brown|Winter umber|pigment dye powder brown|5|paint+brown|1|An earth brown that brings a deep warmth to the first coat.
Violet|Orchard purple|pigment dye powder purple|6|paint+purple/pigment+blue pigment+red/paint+purple|2|A deep purple with a dark reddish edge where the brush turned.
Rosepaint|Wild rose lake|pigment dye powder pink|7|pigment+red/flower chalk/pigment+white|2|A soft pink in a white body. The youngest sitters get it on their cheeks.
Orange|Hot orange|pigment dye powder orange|7|pigment+yellow pigment+red|2|A high bright colour for sparks, stripes and the backs of foxes.
Ash|Weather grey|pigment dye powder gray|7|pigment+black pigment+white|2|An even grey to test the strength of other colours against.
Paper|White coated paper|paper white|6|paper/fiber/cloth chalk/clay|2|A smooth bright sheet sized for the smallest writing.
@metal
Wirecoil|Drawn wire|metal wire brown|8|metal|2|A coil fine enough for wire work, strong enough to sew up a bucket.
Plate|Planished plate|metal sheet gray|8|metal|2|Move a lamp over it and you can see where every blow fell.
Leafgold|Gold leaf|metal gold precious sheet luxury yellow|19|metal+gold paper/cloth|4|A book of gold so thin a strong word could scatter a week’s work.
Bearing|Bronze bearing|metal bronze tool brown|15|bronze/brass abrasive|3|The two halves turn quietly on an oiled shaft.
Chime|Small alarm bell|metal bell yellow|15|bronze/brass/=iron clay|3|A sharp clear note that goes a long way over still water.
Rivets|Iron rivets|metal fastener gray|7|metal+iron/steel|1|A bag of blunt square rivets, all from one length of rod.
Buckles|Pierced buckles|metal buckle luxury yellow|13|brass/bronze|3|Two matched buckles with a strip of daylight down the middle.
Foil|Silver foil|metal silver sheet white|16|metal+silver|3|A thick foil for the backs of mirrors and the beds of dark stones.
@kit
Hammer|Wall hammer|tool hammer|10|metal+iron wood|2|A broad face and a long pick. Makes short work of weathered rock.
Chisel|Stone point|tool chisel|11|steel/metal+iron abrasive|2|A square shaft and a hardened point. Cuts neatly below the first skin.
Pan|Brass pan|tool pan|14|brass/metal+copper|2|A lip turned high on one side for washing a concentrate in running water.
Tongs|Long fire tongs|tool|12|metal+iron wire|3|The jaws close true even at arm’s length.
Glassknife|Knapped knife|tool knife blade|10|edge wood|2|A clean edge in a plain wooden grip with a thumb rest.
Boots|Studded quarry boots|footwear|15|metal+iron leather/cloth|3|The soles have a second row of studs round the heel.
Mask|Fine work visor|tool|16|lens cloth/leather|3|A ground circle over the stronger eye, a shutter over the other.
Shelter|Mica hood|garment|14|mica cloth/fur|3|You can see the fire through the front flap while keeping the sparks off your face.
Belt|Sample belt|tool|14|buckle cloth/leather|3|Four padded rolls ride out of the way of a climbing harness.
Compass|Dipping needle|tool survey|18|magnetic metal+brass/wire|4|An iron needle on a horizontal axle. Measures the pull of the ground.
Lamp|Shutter lamp|tool light|14|glass metal oil|3|A bright flame behind two doors. The little handle stays cool.
Brooch|Wedding brooch|jewel luxury|19|precious gem|4|Two leaves hold a little stone between them. A date goes on the back.
@finish
Windowlight|Processional window|art glass luxury|27|pane glass+red metal+lead/wire|4|A window in a carrying frame. The people behind it walk through moving patches of light.
Reliquary|Enamel box|art enamel luxury|29|enamel wire precious|5|Blue cells full of flowers and a hidden spring under the foot.
Animals|Garden chessmen|art stone luxury|22|marble+white marble+black|4|All the pieces are animals. The longest argument was about which way the owls should move.
Torq|Twisted collar|art jewel luxury|32|wire precious gem|5|The heads are left blunt. A little ring slides from one end to the other.
Pitcher|Wedding pitcher|art ceramic luxury|24|porcelain pigment|4|From one side a face in profile. From the other a pair of birds mating on a roof.
Sunplate|Table of the year|art bronze luxury|28|bronze sheet/gold wire|4|A plate of the seasons with little moveable arms and the birthdays of all the saints.
Vein|Vein portrait|art stone luxury|21|marble/slate pigment|3|A pattern picked out by following the natural marks in a stone. No two sitters need share a face.
Plaque|Glazed house sign|art ceramic luxury|17|tile enamel/pigment|3|The owner’s mark in the centre, a few spare spaces around the edge for whoever comes next.
`
export const equipment={
  Hammer:['hand',{dig:2,might:1},'dig'],Chisel:['tool',{dig:2,focus:1},'focus'],
  Pan:['offhand',{focus:2,luck:1},'luck'],Tongs:['tool',{fire:2,craft:1},'fire'],
  Glassknife:['hand',{blade:1,stealth:2},'blade'],Boots:['feet',{guard:1,speed:1},'speed'],
  Mask:['head',{focus:2,sight:2},'focus'],Shelter:['head',{warmth:2,fire:2},'warmth'],
  Belt:['back',{haul:3},'haul'],Compass:['tool',{sight:2,lore:1},'sight'],
  Lamp:['offhand',{sight:3},'sight'],Brooch:['charm',{speech:2,heart:1},'speech'],
}
export const recipes={}
const inventory=[
  ['Loupe','Register lens','A tiny folding lens earned for twelve different specimens.','tool lens',8,'tool',{sight:2}],
  ['Clinometer','Brass clinometer','The office reward for four complete sections.','tool survey',14,'offhand',{lore:1,dig:1}],
  ['Chain','Works chain','Three links from three grateful committees.','chain medal',16,'charm',{speech:2}],
  ['Mayoral','Hall chain','A silver link for each public work in the country.','chain medal luxury',90,'charm',{speech:3,heart:2}],
  ['Mantle','Collector’s mantle','The stitched plan of an entire country.','garment luxury',120,'body',{haul:5,warmth:3,lore:2}],
  ['Rack','Concentration rack','After five pure trays the mill hands equip you to separate by magnet, hardness and weight instantly.','tool',10],
  ['Rule','Nett’s rule','An ivory slip worn smooth at zero. Awarded in the mining inquest.','tool survey',16,'offhand',{focus:2,dig:2}],
  ['Apron','Master’s apron','Each stitch holds the colours of an old commission.','garment luxury',34,'body',{craft:2,guard:1}],
  ['Tablet','Travelling tablet','Records the colours of any stone in daylight.','tool',15,'offhand',{lore:1,focus:2}],
]
for(const [id,name,desc,tags,value,slot,traits] of inventory)define(id,name,desc,tags,value,slot?{slot,traits}:{})
let room
for(const row of data.trim().split('\n')){
  if(row.startsWith('@')){room=row.slice(1);continue}
  const [id,name,tags,value,cost,skill,desc]=row.split('|')
  const gear=equipment[id]
  const key=define(id,name,desc,(gear?'':'material ')+tags,Number(value),gear?{slot:gear[0],traits:gear[1]}:{})
  const inputs=cost.split(' ').map(s=>({qty:Number(s[0])||1,any:s.replace(/^\d/,'').split('/').map(t=>t.split('+'))}))
  recipes[key]={id,key,room,inputs,diff:Number(skill),shape:patterns[room].split('').map(Number)}
}
export const fits=(id,tags,input)=>input.any.some(opt=>opt.every(term=>term.startsWith('=')?term.slice(1)===id:tags.includes(term)))
export const requirement=r=>r.qty+' '+r.any.map(g=>g.join(' + ').replace(/^=/,'')).join(' or ')
const sourceIndex={}
for(const [id,i] of Object.entries(items)){
  for(const [key,r] of Object.entries(recipes)){
    if(id!==key&&r.inputs.some(x=>fits(id,i.tags.split(' '),x)))(sourceIndex[id]??=[]).push(key)
  }
}
export const applications=id=>sourceIndex[id]||[]
export function pages(c,add,list,show,amount=7){
  const f=c.f,n=Math.max(0,Math.min(f.p||0,Math.ceil(list.length/amount)-1))
  list.slice(n*amount,(n+1)*amount).forEach(show)
  for(const d of [-1,1])if(n+d>=0&&(n+d)*amount<list.length){
    add(d>0?'next':'prev',(d>0?'Next':'Previous')+' · '+(n+1)+'/'+Math.ceil(list.length/amount),{group:'Pages',hours:0},()=>{
      f.p=n+d;c.log('Page '+(f.p+1)+' of '+Math.ceil(list.length/amount)+'.')
    })
  }
}
function candidates(c,r,output) {
  return Object.keys(c.state.bag).filter(k=>k!==output&&!c.item(k).slot&&fits(k,c.item(k).tags,r))
    .sort((a,b)=>(c.item(a).value||3)-(c.item(b).value||3))
}
function bill(c,r,manual=false){
  const cost={},missing=[]
  const lines=r.inputs.map((input,i)=>{
    const options=candidates(c,input,r.key),pick=manual&&c.f.picks[i]
    return {input,options,choices:options.includes(pick)?[pick]:options}
  })
  // A red clay can also be the only available pigment. Back up before
  // declaring a design impossible. There are at most three ingredients.
  function fill(i){
    if(i===lines.length)return true
    const line=lines[i],n=line.input.qty
    for(const id of line.choices)if(c.count(id)>=(cost[id]||0)+n){
      line.id=id
      cost[id]=(cost[id]||0)+n
      if(fill(i+1))return true
      if(!(cost[id]-=n))delete cost[id]
    }
    return false
  }
  if(!fill(0))for(const line of lines){
    const {input,choices}=line
    const id=line.id=choices.find(k=>c.count(k)>=(cost[k]||0)+input.qty)
    if(!id)missing.push(requirement(input))
    else cost[id]=(cost[id]||0)+input.qty
  }
  return {cost,lines,missing}
}
// Wire and plate may be reshaped into one another, never multiplied.
const reclaimed=(r,cost)=>r.id==='Wirecoil'&&cost.stonePlate||r.id==='Plate'&&cost.stoneWirecoil
const missingText=missing=>missing.length?'Need '+missing.join(', '):''
const names=c=>id=>c.item(id).name
function source(c,input,output){
  const matches=Object.keys(raw).filter(id=>fits(id,c.item(id).tags,input))
  const made=Object.keys(recipes).filter(id=>id!==output&&fits(id,c.item(id).tags,input))
  const here=matches.slice(0,3).map(id=>c.item(id).name+' ('+c.place(raw[id].site).name+')')
  const shops=made.slice(0,3).map(id=>c.item(id).name+' ('+rooms[recipes[id].room]+')')
  return requirement(input)+' — '+([...here,...shops].join(', ')||'try the Cloth Market or a craft guild')
}
function preview(c,r) {
  const f=c.f,{lines,cost}=bill(c,r,true)
  return c.item(r.key).name+' · '+rooms[r.room]+' · difficulty '+r.diff+' · value '+items[r.key].value+'\n'+c.item(r.key).desc+
    '\nMaterials: '+lines.map(({id,input})=>id?input.qty+' '+c.item(id).name:'need '+requirement(input)).join(', ')+
    (f.pick>=0?'\nChoose '+requirement(lines[f.pick].input)+'.':reclaimed(r,cost)?'\nReshape finished wire or plate piece for piece. Choose other stock to attempt the master’s marks.':'\nMatch three marks for an extra piece or better equipment. The shop keeps a jig for the last materials you mastered on this design.')
}
export const wornBonuses=c=>{
  if(!c.f.expert.length)return
  const effects={}
  for(const id of Object.values(c.state.gear))if(c.f.expert.includes(id)&&c.state.bag[id]){
    const trait=equipment[id.slice(5)][2]
    effects[trait]=(effects[trait]||0)+1
  }
  return effects
}
const hot=r=>['smelt','alloy','kiln','glass','metal','kit'].includes(r.room)
function process(c,r,excellent) {
  const f=c.f,first=!f.made.includes(r.key)
  let n=1
  if(excellent){
    if(f.fire?.stock)f.jigs[r.key]=f.fire.stock
    if(equipment[r.id]&&!f.expert.includes(r.key)){
      f.expert.push(r.key);c.log('Your maker’s mark is accepted. All your '+items[r.key].name+' pieces gain 1 '+equipment[r.id][2]+' when worn.')
    }else n++
    if(!f.proven.includes(r.room)){
      f.proven.push(r.room)
      if(f.proven.length===4){c.mark('trial','Masterpieces in four trades');c.give('stoneApron');c.log('Four different shops have stamped your apron. From now on the masters leave you a space at the front bench.')}
    }
  }
  c.give(r.key,n)
  if(first){f.made.push(r.key);c.xp('craft',Math.min(3,r.diff))}
  if(first&&f.made.length===12)c.mark('busy','A dozen trades in one hand')
  f.fire=null
  c.log((excellent?'On the marks. ':'')+n+' '+items[r.key].name+'. '+items[r.key].desc)
}
const duration=(c,r)=>Math.max(1,r.diff+1-Math.floor(c.rank('craft')/2))
const meter=(r)=>hot(r)?'heat':'pressure'
function benchText(c){
  const f=c.f,a=f.fire,r=recipes[a.id]
  return items[a.id].name+' · '+meter(r)+' '+a.level+' · '+a.left+' moves left\nTargets: '+a.targets.map((n,i)=>i<a.hit?'✓'+n:n).join(' → ')+'\nLand exactly on each target in order. Start from your last reading. If moves run out you still keep the ordinary piece.'
}
function finish(c,add){
  const f=c.f,a=f.fire,r=recipes[a.id]
  for(const [i,name,n] of [['push',hot(r)?'Blow hard':'Strike',3],['ease',hot(r)?'Bank':'Tap',1],['cool',hot(r)?'Vent':'Lift',-2],['cold',hot(r)?'Douse':'Release',-4]]){
    const to=a.level+n
    add('adjust'+i,name+' · '+(n>0?'+':'')+n,{group:meter(r),hours:0,disabled:to<0||to>7?'Keep between 0 and 7':'',hint:'Move to '+to+'.'},()=>{
      a.level=to;a.left--
      if(to===a.targets[a.hit])a.hit++
      if(a.hit===3)process(c,r,true)
      else if(!a.left)process(c,r,false)
      else c.log('New '+meter(r)+' '+to+'. Next target '+a.targets[a.hit]+'.')
    })
  }
  add('stop','Finish an ordinary piece',{group:'Bench',hours:0},()=>process(c,r,false))
}
export function shopText(c) {
  const f=c.f
  if(f.fire)return benchText(c)
  if(f.recipe)return preview(c,recipes[f.recipe])
  if(f.room)return (rooms[f.room]||'Ready to make')+'. Choose a design to see its sources and select the actual materials.'
  return 'Nine shops share this yard. Every design accepts matching materials from your travels. Equipment stays out of the furnaces.\n'+f.made.length+' designs made · '+f.proven.length+'/9 shops mastered.'
}
const select=(c,r)=>{
  Object.assign(c.f,{pick:-1,picks:{},recipe:r.key,room:r.room,p:0})
  c.log(preview(c,r))
}
export function shop(c,add) {
  const f=c.f
  if(f.fire)return finish(c,add)
  if(f.recipe){
    const r=recipes[f.recipe],{lines,cost,missing}=bill(c,r,true)
    if(f.pick>=0){
      const p=f.pick,input=lines[p].input
      pages(c,add,lines[p].options,id=>{
        add('choose'+id,c.item(id).name+' ×'+c.count(id),{group:'Choose material',hours:0,hint:c.item(id).desc,disabled:c.count(id)<input.qty?'Too few':''},()=>{
          f.picks[p]=id;f.pick=-1;f.p=0;c.log(preview(c,r))
        })
      })
      add('cancel','Keep current material',{group:'Bench',hours:0},()=>{f.pick=-1;f.p=0;c.log(preview(c,r))})
      return
    }
    const disabled=missingText(missing),hours=duration(c,r)
    add('make','Make one '+items[r.key].name,{group:'Bench',hours,cost,disabled,hint:'Use the listed materials for a guaranteed result.'},()=>process(c,r,false))
    const steps=Math.max(4,7-Math.floor(r.diff/2)+Math.floor((c.rank('craft')+c.trait('focus'))/3))
    const stock=lines.map(l=>l.id).join('/'),rework=reclaimed(r,cost)
    if(!disabled&&!rework&&f.jigs[r.key]===stock)add('jig','Make two with the saved jig',{group:'Bench',hours:hours+1,cost,
      hint:'Repeat the master’s marks on the same stock in one operation.'},()=>process(c,r,true))
    add('trial','Work to the master’s marks',{group:'Bench',hours:hours+1,cost,disabled:disabled||(rework?'Use fresh metal for a double yield.':''),
      hint:'Match '+r.shape.join(' → ')+' in '+steps+' moves. '+(equipment[r.id]&&!f.expert.includes(r.key)?'Gain +1 '+equipment[r.id][2]+' while equipped.':'Make two for one.')},()=>{
      f.fire={id:r.key,targets:r.shape,left:steps,hit:0,level:0,stock}
      c.log(benchText(c))
    })
    for(const [i,l] of lines.entries())if(l.options.length>1)add('pick'+i,'Choose '+requirement(l.input),{group:'Substitute',hours:0},()=>{
      f.pick=i;f.p=0;c.log('You lay the alternatives out side by side. Equipment stays on its hook.')
    })
    add('where','Locate materials',{group:'Bench',hours:0},()=>c.log(r.inputs.map(input=>source(c,input,r.key)).join('\n\n')))
    add('back','Choose another design',{group:'Bench',hours:0},()=>{f.recipe='';f.p=0;c.log(rooms[r.room]+'.')})
    return
  }
  if(f.room){
    const designs=Object.values(recipes).filter(r=>f.room==='ready'?!bill(c,r).missing.length:r.room===f.room)
    pages(c,add,designs,r=>{
      const {missing}=bill(c,r)
      add('plan'+r.id,items[r.key].name+(missing.length?'':' · ready'),{group:'Designs',hint:r.inputs.map(requirement).join(', ')+'. '+items[r.key].desc,hours:0},()=>select(c,r))
    })
    add('shops','All workshops',{group:'Bench',hours:0},()=>{f.room='';f.p=0;c.log('You go back to the main yard.')})
    return
  }
  for(const [k,label] of Object.entries({...rooms,ready:'Ready to make'})){
    add('room'+k,label,{group:['kit','metal','masonry','colour','finish'].includes(k)?'Handwork':'Fire & stock',hours:0},()=>{
      f.room=k;f.p=0
      c.log(k==='ready'?'The factor sorts the patterns you can attempt with what you have. Most require two different materials.':'The foreman makes room for you at the '+label.toLowerCase()+'.')
    })
  }
}
