// The western rolls predate the Reversal. The school names are also the
// mark IDs, permanent licence keys, and initiators for inscriptions. 
// No optional item here is consumed or passed to c.has() by ID.
export const courses={
  survey:{
    name:'Land measure',teacher:'Bren Adset',school:'The Court of Rods',skill:'wild',sign:'sight',other:'dig',
    material:'stClay',tool:'stStaff',toll:'stone',work:'Retrace the disputed boundary',
    grant:'Read the ground, open military roads and work remote quarries.',
    story:'Bren was the last man paid to keep the boundary open. He had the common under his feet as a boy. The first time he measured it the winter feed came to seventeen acres. The next spring the same ground measured twelve. Nobody had moved a fence.',
    citation:'“A rod in the rent book runs from notch to notch. On the poor roll they measured from the end of the wood. I am the man who cut the notches.”',
    start:'Set a traverse from the south stone. The common lies inside the line. The parish claims twelve square rods, the tenant sixteen. The rent audit will admit either exact enclosure.',
    degree:'Bren files the area with every length still attached. Before noon, two shepherds turn up with their own rods.',
    deed:['atlas:finish','deep:atlas','vault:golden','road:road','logic:baskets','library:reportpear'],
    objects:['atPass','vaultScale','deepHorn','packBoots'],
    title:'Surveyor of the commons',
    before:'the old road grant',evidence:[
      ['ruin','Compare the chain holes','In the Keep wall you find a pair of sockets a yard apart. The later hole has been drilled through a name. You take a wet impression.'],
      ['high','Recover the old baseline','Along the lee of the ridge stand six posts cut to the same taper. A tax roll had called them milestones. They stand less than a long stride apart.'],
      ['steppe','Measure the fold under a house','The occupants agree to lift the house on its carrying poles. Under the centre of the hearth a boundary peg shows three inches of new wood.'],
      ['glass','Survey the forest line','The reflection shows a low bank on the far side of the silver birches. You measure its shadow twice, before and after a cloud has passed.']
    ],
    precedent:'Survey licence, Surveyor’s chain, mining atlas, mountain standard, rescue at the Short Line or the West Bank report on Pear Head.',
    travel:['ruin','high','steppe','glass','pass','red'],craft:['wood','ore'],tag:'stone'
  },
  law:{
    name:'Diplomatic',teacher:'Vera Ils',school:'Clerks of the Great Seal',skill:'guile',sign:'speech',other:'stealth',
    material:'stPounce',tool:'stSeal',toll:'paper',work:'Examine a disputed conveyance',
    grant:'Read grants, find paid briefs and obtain letters of safe conduct.',
    story:'Vera served the sealers during the migration. Each clerk was issued a shallow tray. At the end of a sitting every letter on the tray had to agree with every other. There was no such requirement on letters in the next tray.',
    citation:'“One day I found my father dead on one list and too old to take up arms on another. He was hauling my furniture across the ford.”',
    start:'A man who never owned a field has granted the fire meadow to the school. Establish which copy of the conveyance the court can use, then decide whose petition it supports.',
    degree:'You put your signature under Vera’s. In the margin the examiner writes the hour and the names of all three doors by which a person could have entered the room.',
    deed:['press:record','press:publisher','logic:hands','loop:witness','library:editor','school:graduate','library:reportplay'],
    objects:['pressDie','pressType','scPin','libFolio','lpPunch'],
    title:'Clerk under the greater seal',
    before:'a registered act',evidence:[
      ['market','Collate the toll receipts','The stallholders keep a second bundle of receipts, in order of rainfall. The ink on one clear day has washed away as if in a storm.'],
      ['court','Check the wax accounts','The foreman let his daughter carry the waste wax home for candles. A lump the size of an egg was all a sealer needed for a proclamation.'],
      ['ink','Read the master copy at low water','The last two witnesses signed with the same hook on the final letter. In the outer margin the stamp of a ferry house still shows salt.'],
      ['free','Question the porters on the stairs','The porters tell you who brought the desks up on the day of the grant. They also remember carrying them down again before the witnesses arrived.']
    ],
    precedent:'A press record, the hands of the Short Line, an inquiry at Little Sunday, a library editorship, a school diploma or the West Bank report on The Second Face.',
    travel:['market','free','court','ink','spire','vine'],craft:['ink','cloth'],tag:'book'
  },
  ward:{
    name:'Household physic',teacher:'Maret Voss',school:'The Night Wards',skill:'heart',sign:'vigor',other:'warmth',
    material:'stLinen',tool:'stMantle',toll:'wool',work:'Arrange four watches of care',
    grant:'Prepare travelling comforts, restore strength and maintain a private shelter.',
    story:'Maret is an old woman now. When the wells failed she was in charge of a night ward half the width of this room. Her report to the governor consists of a drawing of a door too narrow to admit a bed.',
    citation:'“If somebody says a place is empty, ask who looked under the stairs.”',
    start:'The ward shelters three households. One stove, one pair of attendants and four watches until the supply boat comes. Keep every household warm enough to remain.',
    degree:'Maret folds the sheet into a square and puts it inside her cuff. The next attendant to relieve her must return it in person.',
    deed:['kin:families','kin:home0','inn:feast','library:nursery','logic:breakfast','core:home','library:reportwell'],
    objects:['kinWheel','kinClasp','kinTable','innCup','innCordial'],
    title:'Fellow of the night wards',
    before:'the household record',evidence:[
      ['green','Walk the relief queue','A girl counts the bowls that go out and the spoons that come back. Nine spoons short. The cook hands you a list of houses.'],
      ['inn','Copy the lodging marks','On the underside of the settle old pencil crosses stand for a bed, a chest, a place by the door. A star meant somebody would sit with you all night.'],
      ['orchard','Ask the carers for their old tallies','They bring you the halves in a wooden tray. You can still pair the cuts over a gap of twenty years.'],
      ['still','Attend a winter distribution','Six doors down the bank a man asks for two coats. He explains that the first is for lying on and the second ought to be long enough to come over his head.']
    ],
    precedent:'Household care in the Yearwood, a feast at the inn, a nursery, a breakfast runner, bringing Rue home or the West Bank report on the Hare Penny.',
    travel:['green','inn','still','orchard','woods','vine'],craft:['cloth','herb'],tag:'cloth'
  },
  tide:{
    name:'Hydraulics',teacher:'Cam the Elder',school:'The River Table',skill:'wild',sign:'sail',other:'rain',
    material:'stMud',tool:'stBoots',toll:'shell',work:'Release the old flood',
    grant:'Call a pilot between river stations and gather fines from the banks.',
    story:'Cam has the left sleeve of his coat cut open to the elbow. He still wears the iron cuff of an indentured pilot. He was free of his contract by the time he had grown too big to take it off.',
    citation:'“There are thirteen locks in the valley. There were fourteen captains’ families on the pension. I was the extra one.”',
    start:'Reconstruct the water account on a slate. The lock keeper had seven watches to supply the lower ward and the mills before the river rose. Water in the head pond above six measures spills into the houses.',
    degree:'The pilot signs with a flat thumbprint dyed blue. His daughter takes the holding tank out the back and tips the whole river on the cabbages.',
    deed:['fen:run','fen:compact','deep:river','reef:city','reef:seal','tide:packet','sail:pilot','library:reportbowl'],
    objects:['fenBoat','fenPearl','reefLamp','deepShell','deepPearl'],
    title:'Licensed gauger of the Orr',
    before:'a pilot’s service',evidence:[
      ['quay','Read the engine marks','Two long scratches on a mooring post give the water level before and after the grain barges went down. Both stand above the flood line.'],
      ['fen','Sound the brick spillway','At the bottom of the channel the pole catches on a loop of iron. The winch was lowered under water with the gate.'],
      ['under','Follow the old bore','Cam marked the foot of each support with a knife. From the beach the cuts look level. Your counterweight shows a fall of half a hand in every yard.'],
      ['jade','Visit the sea wall cottages','The water reached the top hinge of every door. In the inland cottage the bolt was shot from outside.']
    ],
    precedent:'A fen passage, restored Orr, inhabited reef, a pilot’s relic, the hanging stair on the Pear Sea, the Knife Tide packet line or the West Bank report on the returning wedding bowl.',
    travel:['quay','fen','coast','rim','jade','under'],craft:['fish','salt'],tag:'water'
  },
  assay:{
    name:'The mineral art',teacher:'Hale Dorrin',school:'The Trial Furnace',skill:'craft',sign:'fire',other:'might',
    material:'stScale',tool:'stGloves',toll:'iron',work:'Prove a batch of fire iron',
    grant:'Reclaim metal, improve foundry yields and break a second seat into gear.',
    story:'Hale trained as a tester at Copper Delve. The first year they put him in charge, a batch of bad iron took the whole floor off a lift. The company gave his name to a small safety device. He left the same week.',
    citation:'“The sample kept in the safe came from the third pour. The numbers written under it always belonged to the first.”',
    start:'The old assay keeps no temperature figures. Judge the fire by the colour scale. The court needs a coupon at strength 6 or better with all its slag out. The tongs last eight moves.',
    degree:'The coupon breaks under the ninth blow. Hale puts one half in a cloth envelope for the court and gives you the other for the families.',
    deed:['logic:works','logic:designer','vault:union','vault:piece0','fire:master','deep:mill','library:reportdog'],
    objects:['lgDial','lgHeart','lgReed','vaultArt0','vaultArt1'],
    title:'Sworn tester of fire iron',
    before:'a foundry record',evidence:[
      ['mine','Chip the old lift rails','Under the fifth clamp is a run of pale metal the width of your thumb. It ends at the first bolt. The adjoining section bears another mark.'],
      ['brass','Inspect the charge boards','A row of demoted foremen below the pit office kept their own shift boards intact. One entry records an iron charge heavier than the furnace itself.'],
      ['red','Trace the fire pans','Candles stand upright in the slag. The smiths show you how to tell the age of a pan by the colour at the base of a wick.'],
      ['bone','Examine a shipment of lime','The crate has broken across the tenth rib. There is still a strip of greased paper under the lid with the maker’s thumbprint in red ochre.']
    ],
    precedent:'Three orders or all certificates on the Short Line, a union in Smallbeer, a mill under Copper Delve, factory work or the West Bank report on the copper roll.',
    travel:['mine','brass','red','bone','ruin','pass'],craft:['iron','ore'],tag:'metal'
  },
  star:{
    name:'The sidereal tables',teacher:'Ilse Sen',school:'The Long Meridian',skill:'lore',sign:'focus',other:'spirit',
    material:'stSoot',tool:'stLens',toll:'glass',work:'Set three astronomical rings',
    grant:'Step between night stations, outlast temporary changes and restore spent inscriptions.',
    story:'Ilse carries two certificates of birth. On the first her mother is twenty-nine. On the second she has been dead four years. For a time the family paid tax on both girls.',
    citation:'“The week the roads came back they changed the days of the month. Our calendar man took it upon himself to write a new column all the way down the page.”',
    start:'The old clock shows the flood on the same date as a total eclipse. Set the three rings from the lighthouse readings. Each has eight divisions. Movement carries the adjacent rings with it.',
    degree:'Ilse enters a thin vertical stroke beside the name of the second girl and gives her the rest of the page to herself.',
    deed:['loop:tomorrow','loop:mercy','words:graduate','words:flight','school:graduate','after:raised','library:reportnest'],
    objects:['lpPunch','wdQuill','afterMinute','afterLung','scPin'],
    title:'Reckoner of intercalary days',
    before:'a work of reckoning',evidence:[
      ['clock','Note the separation of the trains','The guard lends you a pair of watches. You set each to the sound from one rail. The smaller watch gains as long as the rails are visible.'],
      ['sky','Sight the lower limb','The hauliers clear a space at the foot of the ladder. You fix three lengths of thread against the moon and wait for the middle one to go black.'],
      ['veil','Watch the river through a pinhole','Every time the curtain opens the reflection of the sun has moved half a hand. The shadow of your awning has stayed fixed.'],
      ['frost','Read the lamp from the lower ledge','Behind the tower you can see, very faintly, the shadow of a second tower. Your tally begins when its light cuts out.']
    ],
    precedent:'A station saved or evacuated, a graduation at either school, a flying village, a reckoning relic or the West Bank report on the Blue Stair eggs.',
    travel:['clock','sky','veil','frost','sun','high'],craft:['ink','oil'],tag:'glass'
  }
}
export const ids=Object.keys(courses)
export const title=id=>courses[id].name
export const count=o=>Object.keys(o).length
export const licensed=(f,k)=>!!f.degrees[k]
export const active=(f,k)=>f.major===k||f.minor===k
export const holdings=(c,k)=>courses[k].objects.filter(id=>c.state.bag[id])
export const cited=(c,k)=>courses[k].deed.some(id=>c.done(id))||holdings(c,k).length>0
export const findings=(f,k)=>courses[k].evidence.filter(([place])=>f.records[k+place])
export const rate=(c,k)=>findings(c.f,k).length+(cited(c,k)?1:0)
export const menu=(add,group)=>(id,label,hint,action,disabled='',section=group)=>add(id,label,{group:section,hint,hours:0,disabled},action)
export const attrs=(t)=>Object.entries(t).map(([k,n])=>(n>0?'+':'')+n+' '+k).join(' · ')
export function chairs(k,secondary=false){
  const d=courses[k]
  const val=d.sign==='vigor'?secondary?3:6:secondary?1:2
  return secondary?{[d.sign]:val,[d.other]:1}:{[d.sign]:val,[d.other]:1,[d.skill]:1}
}
export const items={
  stClay:{name:'Impression clay',desc:'Fine grey clay from the foot of a boundary post.',value:2,tags:'earth stone reagent'},
  stPounce:{name:'Sandal pounce',desc:'Red writing sand, sold by the half ounce.',value:2,tags:'sand ink reagent'},
  stLinen:{name:'Ward flannel',desc:'A roll of boiled wool issued under the winter act.',value:2,tags:'wool cloth reagent'},
  stMud:{name:'Blue marl',desc:'A lump of fine mud that hardens under water.',value:2,tags:'stone water reagent'},
  stScale:{name:'Temper scale',desc:'A fold of lustrous flakes from the clean side of a forging.',value:2,tags:'metal iron reagent'},
  stSoot:{name:'Lamp soot',desc:'The residue of a full watch with all windows shuttered.',value:2,tags:'ink glass reagent'},
  stStaff:{name:'Adset’s folding rod',slot:'hand',traits:{sight:2,dig:1},desc:'Staff for measuring a broken slope.',tags:'wood staff survey',value:11},
  stSeal:{name:'Seal of precedence',slot:'charm',traits:{speech:2,guile:1},desc:'The clerk who carries this can speak before the panel rises.',tags:'metal seal book',value:15},
  stMantle:{name:'Winter ward coat',slot:'body',traits:{warmth:3,vigor:6},desc:'Two old blankets cut to the same pattern and stitched back to back.',tags:'cloth wool coat',value:14},
  stBoots:{name:'Caulker’s high boots',slot:'feet',traits:{rain:2,sail:2},desc:'Leather sealed along the instep.',tags:'water leather boot',value:12},
  stGloves:{name:'Assay gauntlet',slot:'offhand',traits:{fire:3,guard:1},desc:'Copper plates sewn onto the back of an oxhide glove.',tags:'metal leather shield',value:15},
  stLens:{name:'Eclipse glass',slot:'head',traits:{focus:2,spirit:1},desc:'Smoked glass in a fine frame of black iron.',tags:'glass metal lens',value:14},
  stRule:{name:'Engraver’s rule',slot:'tool',traits:{craft:1,focus:1},desc:'A portable frame. Wear to engrave your equipped goods in the field.',tags:'tool metal',value:15},
  stSheet:{name:'Paper of safe conduct',desc:'A sealed sheet that can cover a journey or a duty under a clerk’s warrant.',tags:'paper seal',value:5},
  stAmber:{name:'Coagulated amber',desc:'Stores a reserve of power for a personal inscription. Use in the field book.',tags:'reagent amber gem',value:4},
  stSilver:{name:'Charter silver',desc:'A thin sheet of darkened silver from the rolls. Required for mature transformations.',tags:'silver metal reagent',value:9},
  stRegister:{name:'The dispersed register',desc:'Names lost in the western returns. Bound with their corrections in the hands of the witnesses.',slot:'back',traits:{lore:1,heart:1,spirit:2},value:30,tags:'book cloth paper'}
}
