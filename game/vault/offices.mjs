// Ordered by station number. Each road is a concession made with an existing
// partner, not a claim on the entire public atlas destination. Names, histories,
// apprenticeship requirements, route hazards and local cases live together.
export const towns=[
  {place:'mine',name:'Smallbeer',parent:-1,region:'pass',
    head:'Bela Coal',length:0,
    intro:'The road office is over the pie shop. Behind the counter is a strip of stitched hide. The first section shows a hill and a well. On every subsequent piece somebody has drawn an outline of the same hill, a little smaller, receding into the distance.'},
  {place:'fell',name:'Houndfell',parent:0,length:2,grade:'bog',head:'Tavy Hedd',
    nation:'the Lluth drovers',import:'Yoke',needs:['Pin','Rope'],want:'food',returns:{wood:4,meals:3},favour:'wild',
    intro:'Tavy Hedd and his father drive teams for the Lluth, a fellowship of dwarves whose women own the pack animals. Read the mark on a mule from the tail forward. The first cut says who feeds her. The second says who may sell her. The third, much the deepest, names the woman she is to return to if the sale goes badly.',
    history:'Before the soldiers came the common road was thirty beasts wide. The old width still shows on the steep ground, where grass grows shorter on the compacted earth. One army wintered here sixty years ago. The army went home. Its hedges are still here.',
    lesson:'You spend two mornings taking the collars off tired mules. Tavy shows you the bare patch under the left shoulder of every animal on the downhill turn. You move the buckle an inch.',
    case:'A girl brings a mule down to the office with two long cuts on the ear and no third. She wants the third mark to be her own. Her mother has bought a loom on the expectation that this mule will be sold outright.',
    choices:[
      ['Finance the loom',{wood:3},'harness','The loan goes on the loom. The girl keeps the mule for as long as it takes to pay off the timber. Tavy counts up the years on his fingers and looks rather pleased.','Porters carry three extra units everywhere.'],
      ['Test the army deed',{drawings:2},'common','There is a little map sewn into the back of the deed. It shows a siege line twelve miles to the north. The drovers pull down the hedges in an afternoon. The mule comes up for sale on better terms.','Convoy risk at Houndfell falls by five in rain.'],
      ['Buy the mule',{meals:2},'team','The agreement says the girl is to lead your teams. The next morning it is the mother at the head of the column. She has sold the loom back and taken her daughter’s place.','Gain twelve coin and a pair of ash collars.']
    ]},
  {place:'vine',name:'Red Cantons',parent:0,length:3,grade:'river',head:'Helle Brin',
    nation:'the Rivallers',import:'Cord',needs:['Cloth','Tile'],want:'herb',returns:{silk:3,ale:2},favour:'heart',
    intro:'Helle wears a blue scarf in a room full of red cloth. “The sign of a woman between contracts.” Her people, the Rivallers, were boat dwellers before the river shifted. Their neighbours used to call them water dwarves, long after half the families had married into the human vineyards. Nowadays most work the looms.',
    history:'The old canal follows the boundary between two cantons. The mill on the north bank paid a wage in copper, the south in tow. Every Saturday the ferryman used to take a waterman’s share from each. He charged the dead as well. There was only one cemetery.',
    lesson:'Every length of red tow comes with a short scrap wound round the outside. Helle makes you pick out each broken strand until you see that the scrap is a record of the entire weaving.',
    case:'At the ferry a funeral has stopped. The two bearers in front have paid. The men behind put down the litter and turn out their pockets. The ferryman has pulled out an old copper measure with a notch in it for a child.',
    choices:[
      ['Pay a yearly rent',{wares:2},'ferry','The ferryman agrees to take every crossing on account. Halfway over he starts singing. It takes Helle a long time to realise that he knows the name of the man in the coffin.','The cantons send an extra two ale with each return.'],
      ['Build another landing',{blocks:4,wood:3},'landing','The planks go in under the windows of the north mill. A week later you notice every Saturday crossing is now made from the new side, at half the old rate.','All river works require one less load of stone.'],
      ['Make the company the ferryman',{gears:1},'tariff','The first receipts are excellent. Then your own team come through carrying a stillborn boy in a box and you pay both fares out of your pocket.','Tolls earn three more coin here. Local trust falls.']
    ]},
  {place:'free',name:'Lorn',parent:2,length:3,grade:'river',head:'Amzi Qadar',
    nation:'the Long Wharf clerks',import:'Brass',needs:['Dial','Bell'],want:'dye',returns:{gears:2,glass:2},favour:'guile',
    intro:'“Write my name how you please,” says Amzi. “You need the one the guild uses for my father.” Amzi signs the name twice, in the long square hand of the north-shore dwarves and the running letters of the shore where he was born. Every house on Long Wharf has two sets of books.',
    history:'During the salt famine the city let foreign houses sell by their own weights. Three brothers made a living carrying a single heavy scale from shop to shop just ahead of the inspector. Their grandchildren run the guild.',
    lesson:'You copy out a book of exchange by hand. At the back, under the last sum, a list of dock labourers paid a half share for being born on the wrong bank.',
    case:'An old woman with a large wicker purse brings in twelve weights. All twelve have passed the assay. There is more than a spoonful of difference between the heaviest and the lightest. She would like the difference back on forty years of flour.',
    choices:[
      ['Settle in flour',{meals:8},'bread','She accepts in the name of the lane. At the door she gives the youngest porter a list of addresses and tells him to start at the top of the hill while he’s fresh.','New local contracts everywhere earn one extra trust.'],
      ['Cast a common weight',{iron:3},'weight','They cast it in the market where the flour sellers can see. A child sent to buy bread has as much right as the mayor to ask for the weight.','Sale prices rise by two throughout the network.'],
      ['Hire her for the assay',{ale:2},'audit','She is eighty-one. The guild clerk serves her tea and fetches the wrong ledger on purpose. She sets her cup on it and waits.','Collect twenty coin and learn to audit the treasury.']
    ]},
  {place:'frost',name:'Pale Reach',parent:1,length:4,grade:'pass',head:'Eru Sova',
    nation:'the Sovan kindreds',import:'Felt',needs:['Box','Wick'],want:'fuel',returns:{salve:3,meals:4},favour:'wild',
    intro:'Eru is small even by dwarf reckoning. She has a deep scar on each cheek, the old Sovan sign that a child has survived a winter without milk. The people asleep round the stove are her cousins, several by adoption, one by a wager on the depth of the snow.',
    history:'The winter route was first marked by widows bringing their dead south for burial. A bundle of clothing on a post meant the next shelter held fuel. The king’s survey took down all the bundles as a measure against fever.',
    lesson:'Eru pours boiling tea into your boots before you pull them on. The inner skins come away clean. You make a pair that will come away without the tea.',
    case:'The summer burial ground is full. A row of little mounds under a strip of rocks closes the line of the new road. Among the name boards you recognise the old writing of Smallbeer.',
    choices:[
      ['Turn the road uphill',{blocks:5},'summit','An extra turn in the mountain and the survey is good. On the first clear day you notice the new road is a perfect windbreak for the strip of graves below.','Better shelter on every high pass.'],
      ['Cut a winter crypt',{iron:2,wood:3},'crypt','The Sova take the first watch and you take the last. At dawn comes a thin line of mourners with new name boards under their arms. Each bears two sets of letters.','A permanent two beds at the gate for returning kin.'],
      ['Offer the old route back',{silk:2},'markers','You put the bundles up again. Eru takes the skin off a sleeping bag and hands it to you to hold while she ties the tags.','Receive two extra pieces of Double felt on each return from the Pale Reach.']
    ]},
  {place:'brass',name:'Ninth Borough',parent:3,length:4,grade:'bog',head:'Gannet White',
    nation:'the Nine Court moulders',import:'Coke',needs:['Leaf','Pin'],want:'ore',returns:{iron:3,ore:4},favour:'craft',
    intro:'Gannet runs a boarding house on the seam of the old furnace district. Bed and broth cost a day’s wage. The door of the kitchen is always open. “If a man can’t pay for his bed,” he says, “he’s just the man I want on my night shift.”',
    history:'Among the first to work here were quarry dwarves from the ruined south. Few of their children speak the language. You hear it in the warning shouts when the metal comes, and in the particular long oath they use to accept a faulty casting.',
    lesson:'A week of spoiled work lies in a heap beside the moulds. You learn to find a bubble under smooth metal with one tap of the small hammer. Gannet teaches you the old oath.',
    case:'A boarder has been burned. You see her through the thin partition dressing her foot. A slate by the door shows nine days’ debt. Gannet says if he strikes out one name he will have to strike out the lot.',
    choices:[
      ['Pay off the house',{wares:3},'hours','The boarders take a vote on their first free night. By a majority of three they decide to keep the kitchen open, and to pay whoever sits up.','All returning caravans bring two additional meals.'],
      ['Build a ward',{glass:2,salve:2},'clinic','A young Sovan healer moves into the window room. The next thing you hear is that she has taken the slate off its nail and is making a list of the people who sleep in the beds by turns.','Each watch one injured dwarf gets extra care.'],
      ['Lease the moulds',{gears:2},'rent','Gannet takes his rent in fit castings. His ledger survives the winter. So do the long hours. When the boarders see the stamp on your new iron they set the bars down in the road.','Receive two more iron per return at a cost in trust.']
    ]},
  {place:'jade',name:'Jade Estuary',parent:3,length:5,grade:'river',head:'Sulan Daya',
    nation:'the Mudbank towns',import:'Gum',needs:['Rope','Shutter'],want:'salt',returns:{pitch:4,caps:3},favour:'lore',
    intro:'Sulan is a dwarf of the third town on the east bank. His grandparents speak as the first islanders did, with the tongue just behind the teeth. Sulan speaks the language of the river pilots, who name a place by how many tides it takes to get there.',
    history:'A flight of stone steps goes up out of the river and ends in midair. The whole customs house was carried inland on rollers after the last flood. A pilot still sits on the top step at low water with the rates on a little board.',
    lesson:'You wade out twice a day to read a stick graduated in hand spans. On the fourth day the stick is gone. Sulan makes you find the channel by the flavour of the mud.',
    case:'Somebody has copied the board and set it up at the next bend. Each pilot claims to charge at the old customs house. Both produce an identical wet book from inside their shirt.',
    choices:[
      ['Watch the step at night',{ale:1},'chart','A small boat comes out before dawn. A girl in it takes a copy of the board to learn her numbers by. Her father moved the school with the customs house. She rows back before the toll is due.','Draw one design on every return.'],
      ['Move the steps ashore',{blocks:6},'dry','The pilots lift off one stone at a time until only the bottom one is left. A woman steps off a boat and takes a seat on it. “My sister,” says the first pilot. “Collects for the town.”','Mudbank convoys unload in one less watch.'],
      ['Teach the pilots to print',{drawings:3},'bills','Each house receives a printed ticket in both languages. The town girl takes hers to the shipyard and asks what it would cost to build a boat with her name on the side.','Local debts clear. Each return earns six extra coin.']
    ]},
  {place:'steppe',name:'Grass Sea',parent:4,length:5,grade:'steppe',head:'Adra of the Blue Tent',
    nation:'the Daur fold camps',import:'Hide',needs:['Bell','Box'],want:'cloth',returns:{meals:8,silk:2},favour:'blade',
    intro:'Adra has stopped the whole train in a hollow. The nearest pasture is a mile away. “One of the little ones is being born.” You ask if it is a foal. Adra gives you a level look. “I should hope so. He has already got two feet.”',
    history:'Daur families have camped at this hollow for the better part of four hundred years. The rolls say the land is empty. Until last spring a household of fewer than ten adults could not put its name on a grant, and in the hollow ten adults make three kitchens.',
    lesson:'You sleep on the ground with a lead rope tied between two fingers. The animal does less damage to you than you expected. By the third morning she comes looking for your hand.',
    case:'A grant in your name arrives by post. Thirty miles of grazing in the heart of the hollow. You put the paper on the ground and Adra holds down the corners with handfuls of old horseshoe nails.',
    choices:[
      ['Register the kitchens',{drawings:2},'names','You draw a dozen little triangles in the space for a single address. The clerk is still objecting when the three youngest women sign the grant with their own seals.','All Daur workers have a voice. One free trust at every other station.'],
      ['Cut the road out of it',{wood:4},'strip','The strip is just wide enough to turn a cart and put up two tents at night. There are no fences on it. At the first rain the horses are on the road for the good footing.','Grass Sea stages shorten by two watches.'],
      ['Take the grant',{gears:1},'pasture','The mares avoid the fence for a season. Then a foal goes under and the mothers bring it down. The lease money arrives in a neat white envelope every month.','Twenty-five coin. The camps remember the fence.']
    ]}
]
export const ports=towns.map(t=>t.place)
export const station=()=>({survey:false,opened:false,mode:'',trust:0,anger:0,road:0,
  shop:'',trained:false,rumour:false,case:'',exports:0,trips:0,
  supply:0,relief:-1,sold:{}})
export function charter() {
  return {
    stations:towns.map(station),money:18,at:1,log:[],round:0,convoys:[],serial:0,policy:'steady',taxes:0,
    edit:0,focus:0,rule:'',issue:'',decisions:[],van:null,law:'',career:''
  }
}
export const branches=L=>L.stations.slice(1).filter(r=>r.opened)
export const ready=(L,i)=>i===0||L.stations[i].opened
export const trained=L=>branches(L).filter(r=>r.trained)
export const chose=(L,key)=>L.stations.some(r=>r.case===key)
export const limit=(n,lo=0,hi=9)=>Math.max(lo,Math.min(hi,n))
export const trust=(r,n)=>r.trust=limit(r.trust+n)
export const unrest=(r,n)=>r.anger=limit(r.anger+n)
export const account=(L,msg)=>{L.log.unshift(L.round+' · '+msg);L.log.splice(20)}
export const modes={grant:'Crown grant',compact:'Local compact',branch:'Company office'}
