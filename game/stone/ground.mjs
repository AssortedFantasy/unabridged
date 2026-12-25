// Each entry is a real inventory item, stone + the first field. An outcrop
// contains four bed materials followed by their four associated finds.
// Digits are workshop grades of hardness (1–9) and settling speed (1–5).
// They describe these particular lots, including their matrix and texture.
// Keep local names and field clues together. No dependency on other modules.
const beds=`
@mine|Widow’s Yard|Nett and the copper widows|+|2|A fresh slide has laid bare the green stains behind the old pay office. At the south gate a woman has written down the name of every man who went in the other way.
Quartz|Vein quartz|72|crystal quartz glass white|Milk-white ribs in the country rock. Hard enough to scratch a bottle.
Malachite|Ribbon malachite|43|ore cu green paint|Alternating dark and pale eyes. A promising stain over richer copper.
Hematite|Kidney ore|64|ore fe red paint|A red streak under a black skin. The miners rub the streak on a pay slip to say they dispute it.
Shale|Roof shale|31|rock shale gray|Falls in flat splinters and records every ripple of the old mud.
Pyrite|Brass cubes|64|crystal foolsgold yellow|Hard corners and bright faces. A bad bargain for a gold buyer.
Cuprite|Ruby copper|45|ore cu red|Against the light the little octahedra shine through like hot windows.
Magnetite|Lodestone|64|ore fe magnetic black|Dark grains that climb the teeth of a file.
Azurite|Chess blue|43|ore cu blue paint|Soft blue clusters fit for the ground of a painted shield.
@pass|The Drovers’ Cut|Kell and the salt carriers|-|1|White hoof marks cross a formation of queerly bent beds. Oxen stop to lick one narrow stripe.
Slate|Drovers’ slate|42|rock slate split gray|Squares off under the thumb along the old pressure planes.
Grit|Cartway grit|62|rock sandstone abrasive brown|A hard freestone with a good bite for steps in the wet.
Halite|Blue rock salt|21|mineral salt flux white|Clouds in the cubes turn a pale blue on the dark side.
Schist|Silver schist|42|rock split gray|Lies in ragged silvery layers like the leaves of a wet book.
Pencil|Slate pencil|32|rock slate black|Soft rods the drovers use to keep a count on the gate.
Garnet|Waystone garnet|73|gem abrasive red|Round dark seeds in the grit. A whole stream polishes itself on them.
Gypsum|Fishtail gypsum|21|mineral gypsum white|Twinned spearheads. Ground for the plasterers’ guild.
Mica|Stove mica|21|crystal mica split white|Flexible sheets for little windows very close to a flame.
@fen|The Rust Pans|Sedge parish|+|4|Half the pasture is fenced with rust. A turf cutter clears a cup of red water and shows you a silver-blue film coming back.
Peat|Cut peat|11|fuel peat black|Black blocks with stems and dead leaves sticking out of the ends.
Bog|Bog iron|43|ore fe brown paint|Birds nest in the pores under the thickest ledges.
Marl|Shell marl|21|clay lime white|Fossil shells crushed in soft mud. Sweetens sour fields.
Gley|Gley clay|11|clay gray|Cold grey clay with rusty tubes where reeds let the air in.
Jet|Candle jet|31|gem coal black|Takes a deep black polish. A bead scarcely weighs down its string.
Vivianite|Burial blue|22|mineral paint blue|Soft blades from the dark peat. They colour up in the open air.
Shell|Window shell|31|pearl shell white|A pale valve thin enough to see a face through.
Siderite|Spathic iron|43|ore fe brown|Honey-coloured rhombs. The smith buys them by weight.
@coast|Gull’s Stair|The Shingle Bay pilots|-|3|Six steps cut into an old high beach. When the tide is out the bottom step can be followed all the way under the chapel.
Chalk|Pilot’s chalk|21|rock chalk limestone lime white|Soft enough to mark a line on a wet door.
Shingle|Beach shingle|62|gravel stone gray|Worn even by the long west swell. Good drainage under a floor.
Greensand|Sea green earth|21|sand paint green|Soft green pellets in sand. Painters use the dull colour under flesh.
Sponge|Sponge limestone|32|rock limestone lime white|Regular little passages carry water through the rock.
Flint|Black flint|72|rock flint edge black|A waxy black heart inside the white skin. Shell-shaped breaks.
Amber|Strand amber|21|gem resin yellow|One of the larger drops contains the tip of a wasp’s wing.
Zircon|Dune zircon|74|gem yellow|A tiny heavy grain bright enough to find in a handful of sand.
Coral|Rose fossil coral|62|rock coral pink|The stars of the old colony show best on a wet cut.
@quay|The Unclaimed Bank|The Orr ferrymen|+|4|The river put this land here last spring. Three maps hang on the ferry post and none has a place for it.
Gravel|River wash|52|gravel stone gray|Pebbles in a useful range of sizes for road work.
Silt|Potters’ silt|11|clay brown|Fine enough to take the print of a moth’s wing.
Sand|White moulding sand|71|sand quartz glass white|A good clean sand for foundry moulds and window glass.
Cobble|Orr cobble|62|rock basalt gray|Strong little cushions of stone from the upper river.
Gold|Flour gold|35|ore au yellow|Soft specks flat as scales. A lively current can carry them a surprising way.
Ochre|Yellow ochre|21|earth paint yellow|The cleanest ochre gives the pale undercoat on a signboard.
Jasper|Blood jasper|72|gem quartz red|Spots and veins show red through waxy green.
Epidote|Split pistachio|63|crystal green|Elongated green faces with a bright glassy break.
@woods|The Burnt Ride|May Bole and the coppicers|-|2|Young birch stops abruptly at a black line in the ground. Below it trees lie side by side as flat as fish.
Lignite|Brown coal|11|coal fuel brown|Halfway between a log and a block of coal. You can still count the rings.
Loam|Brick loam|11|clay red|Red and sticky when wet. Wedges well with a handful of grit.
Sandstone|Fox sandstone|52|rock sandstone red|Takes a good curl on a carved leaf but sheds sand if left out in frost.
Spar|Nailhead spar|32|crystal calcite flux white|Flat little heads grow in the empty holes in the wood.
Woodstone|Stonewood|72|gem quartz brown|Silica has taken the place of wood, cell by cell.
Umber|Root umber|22|earth paint brown|Dark earth scraped off the bottom of the bed. Quick to dry on a panel.
Fireclay|Kiln clay|21|clay refractory gray|The pale hard layer under the seam. Used for the inside of a furnace.
Chalcedony|Ghost chalcedony|72|gem quartz gray|Mist caught in smooth knobs of stone.
@ruin|Orra’s Scarp|The pensioners of the keep|+|1|The west wall stands directly on the old working face. The enclosures beneath were once built to hold prisoners. Most now contain beans.
Lime|Course limestone|32|rock limestone lime white|The soft new face hardens a little after a summer on the wall.
Tufa|Spring tufa|31|rock limestone porous white|Light, full of reed holes. Useful in the top of a vault.
Chert|Ribbon chert|72|rock flint edge brown|Alternating dull and bright bands. Sparks under a steel.
Ball|Ball clay|11|clay white|Strong, sticky clay for binding a less forgiving body.
Dogtooth|Dogtooth calcite|32|crystal calcite white|Slanting white teeth line a crack under the walls.
Agate|Gate agate|72|gem quartz blue|Each ring fits the next exactly. From one end the eye follows you.
Fossil|Ram’s horn stone|42|fossil stone brown|A chambered shell split neatly along the coil.
Limonite|Honeycomb ore|43|ore fe yellow paint|Little dark cells around a mass of powdery yellow iron.
@high|The Step Below|Guide Pike’s winter school|-|2|Ice has cleaned the old rock to a polish. In one place a square mile of it lies on the wrong side of the valley.
Granite|Stair granite|72|rock granite gray|A close grey stone which rings cleanly under a hammer.
Gneiss|Folded gneiss|62|rock striped white|Black and white bands kink and double back. Wedges follow the folds.
Pegmatite|Giant’s granite|62|rock granite pink|A single crystal takes up the whole width of a hand.
Talc|Soapstone|12|rock talc white|Slippery and easy to shape. Used for cooking pots and tailors’ marks.
Beryl|Pale beryl|82|gem beryl green|A finger-long prism clear at both ends.
Kyanite|Knife blue|53|crystal refractory blue|Much easier to scratch in one direction than the other.
Tourmaline|Black tourmaline|73|gem black|Dense striations run from end to end like grooves on a column.
Nephrite|Mountain jade|63|gem jade green|Tough fibres lock together. A thin handle stands up to a lifetime of use.
@fell|The Ram Track|Three hill farms|+|2|The dry wall runs right through the drift. West of the wall the sheep walk in circles. East of it their fleeces stain red.
Basalt|Black trap|63|rock basalt black|Columns open at the joints. A dense stone for causeways.
Rhyolite|Shepherd’s felsite|62|rock red|A fine red ground with pale flecks. Used for the collars of millstones.
Breccia|Hound breccia|52|rock brown|Angular pieces of three hills cemented in a fourth.
Redbed|Sheep’s red|21|earth paint red|A deep dusty red. The hill farms use it to mark stock.
Olivine|Hill olivine|63|crystal green abrasive|Green sugary grains weather out of the black rock.
Amethyst|Heather amethyst|72|gem quartz purple|Short purple tips crowd the inside of a hollow stone.
Barite|Heavy spar|34|mineral flux white|The white plates are much heavier than they look.
Specular|Mirror ore|64|ore fe gray|Thin leaves flash like scales on a sea fish.
@sun|The Shifting Floor|The red bird keepers|-|1|As the dune advances it uncovers the same stretch of paved street every fourth year. An old doorway frames a cliff of salt.
Dune|Singing sand|71|sand quartz glass yellow|Dry rounded grains. A thin stream of them keeps good time.
Anhydrite|Dry spar|32|mineral gypsum white|A compact sulphate bed that crumbles at the wet margin.
Natron|Lake soda|21|mineral flux salt white|A pale crust bought by the glass houses.
Aeolian|Windstone|52|rock sandstone yellow|Layered in long sloping strokes recording the direction of the wind.
Carnelian|Ibis carnelian|72|gem quartz orange|A warm orange stone that shines like a lantern in a thin slice.
Rose|Sand rose|22|crystal gypsum pink|Windblown grit packed into the leaves of a pale flower.
Ulexite|Threadstone|21|crystal white|A bundle of fibres carries a small image to the upper face.
Libyan|Desert glass|62|glass gem yellow|Yellow glass in the middle of a bare plain, far from any kiln.
@vine|The Press Beds|The south terrace tenants|+|3|The cellar steps have worn to a smooth slide. Purple clay fills the joints and stains the oldest casks.
Oolite|Egg limestone|32|rock limestone lime yellow|Tiny round grains like a heap of fish eggs.
Dolomite|Vine dolomite|42|rock limestone flux gray|Fine grey sparkle on the fresh face. Keeps a sharp corner on a stair tread.
Terra|Vineyard earth|11|earth clay paint red|Sticky red earth in the pockets left as limestone dissolved.
Lacustrine|Lake chalk|21|rock chalk white|Old lake mud, quite white and light in the hand.
Rhodonite|Wedding stone|63|gem pink|Black lines cross a dense field of rose.
Celestine|Blue spar|34|crystal blue|Heavy pale crystals traded by the barrel to tower decorators.
Purple|Caput violet|32|earth paint purple|A brownish violet from the darkest seams. Good in wine shadows.
Travertine|Cellar travertine|32|rock limestone lime yellow|Wavy bands around flat empty spaces. Polish brings up a soft gold.
@free|Low Arcade|Four families of cellarers|-|3|Every new cellar here joins an older one. The rock below the paving holds the moulds of doors, shutters and one barmaid’s shoe.
MortarBed|Old lime rubble|31|gravel mortar lime white|Soft rubble ready to grade for fill. Many lumps have a thumbprint.
Cob|Cellar clay|11|clay brown|Fine clay from the drowned footings. A wet clod smells of old beer.
Culm|Cellar coal|21|coal fuel black|Loose black grains fallen through a dozen generations of coal holes.
Porphyry|Imperial porphyry|62|rock purple|Big pale crystals in a dense purple ground. Old paving fit to reset.
Window|Arcade cullet|52|glass green|Bottle bottoms, bubbles and all. The glass house takes it back.
Bronzes|Bell drippings|35|ore sn brown|Heavy spills from the old bell pits. Tin workers buy the lot for reworking.
Blacklead|Book graphite|11|mineral paint black|The writing goes straight from the stone to the page.
Serpentine|Arcade green|42|rock green|A soft mottled stone for the middle of a dry floor.
@under|The Coal Cathedral|The night shift|+|4|The old shaft comes up beneath the water. Air travels up one side of the cage and a little damp snow comes down the other.
Coal|Lantern coal|21|coal fuel black|A lustrous black seam with alternating bands of dull soft material.
Anthracite|Blind coal|31|coal fuel black|Hard bright pieces for a long steady fire.
Blackband|Blackband iron|33|ore fe black|A dark carbonate bed interleaved with fine coal.
Mudstone|Lamp mudstone|32|rock shale gray|A battered face dotted with the impressions of fern leaves.
Canary|Golden calcite|32|crystal calcite yellow|A transparent yellow stair on the inside of a coal ball.
Diamond|Lamp diamond|94|gem abrasive white|A tiny clear octahedron from an unexpected gravel pipe through the coal.
Sphalerite|Black jack|43|ore zn brown|Honey resin shine in a dark mass. The brass makers want it.
Galena|Cube lead|25|ore pb gray|Exceptionally heavy cubes. Kept sealed for the licensed metal house.
@court|The Old Steps|The masons’ hospital|-|2|At the end of the row the broken pillars are still attached to the hill. On a clear day the chisel marks match from one side of the square to the other.
Marble|Court white marble|32|rock marble white|A fine even sugar grain. Cheeks and eyelids hold the light.
Blackmarble|Mourning marble|32|rock marble black|A little white shell here and there interrupts the black.
Pinkmarble|Dawn marble|32|rock marble pink|A salmon blush grades to white across the width of the vein.
Alabaster|Curtain alabaster|21|rock gypsum white|Light passes through an inch of it. Keep indoors.
Spinel|Court spinel|83|gem red|Clean octahedra in the marble. Often set together with ruby.
Onyx|Seal onyx|72|gem quartz black|Straight white lines across black. Cut down to the line for a pale head.
Corundum|Wheel corundum|93|abrasive crystal gray|A gritty grey mass with little dark blue hearts. For the hardest wheels.
Satin|Satin spar|21|crystal gypsum white|Parallel fibres give the moving line of light in a turned bead.
@still|The Mourning Basin|The green carriers|+|4|The old shore is marked by a line of little votive hands. At low water you can see who held them.
Blackclay|Funeral clay|11|clay black|Almost black wet mud, fired for thin round bowls.
Diatom|White meal|11|earth abrasive white|A very fine pale powder from the little shells of the basin.
Linen|Paper shale|21|rock shale split brown|Leaf thin layers carry the ghosts of fish.
Phosphate|Bone nodules|53|mineral fossil brown|Brown knobs grown around small hard scraps of bone.
Opal|Basin opal|61|gem white|Colours move under the surface like sunlight on oil.
Pearl|River pearl|32|gem pearl white|A long irregular pearl with the shine of a fresh egg.
Leaf|Copper leaf fossil|42|fossil stone green|A whole leaf written out in copper stain, including the old insect bites.
Smithsonite|Pool calamine|44|ore zn green|Rounded pale green bosses on a heavy white base.
`
const further=`
@red|Bleeding Pans|Mother Leng’s candle works|-|1|Grey steam covers a strip of bare ground. Somewhere in it the village boys keep a bath hot for the smiths coming off shift.
Tuff|Pale hearth tuff|41|rock ash gray|Compact ash, easy to dress and comfortable under a bare foot.
Pumice|Footstone|61|abrasive rock white|Hard walls round thousands of bubbles. An unworn piece will float.
Scoria|Red cinder|52|rock gravel red|The honeycomb core of the flow. Makes a light fill.
Obsidian|Candle glass|52|glass obsidian edge black|Black glass with a translucent brown edge. A flake takes a finer edge than a sword.
Sulfur|Flower brimstone|21|mineral sulfur yellow|A sealed cake of yellow crystals from the licensed collectors. The dyers buy it for their mill.
Zeolite|Wheat spar|42|crystal white|Bundles of pale crystals look like little sheaves tied in the middle.
Sunstone|Ember feldspar|62|gem feldspar orange|A fiery flicker inside the grain. Cut across it for maximum flash.
Snowglass|Snowflake glass|52|glass obsidian white|White rosettes have grown in the glass from the inside out.
@frost|Tidewater Shelf|The keepers’ cousins|+|2|A dark stripe in the blue ice is full of stones from a coast you cannot see. Each bears one flat face where it lay under a moving mountain.
Till|Blue till|42|gravel stone gray|A grab of everything on the old road north. Most of the corners have been rubbed off.
Horn|Hornblende gabbro|63|rock black|Blunt black prisms and white spots. A heavy stone with a good polish.
GreenBed|Green slate|42|rock slate split green|A thin even green tile that throws off frost.
Siltstone|Seal siltstone|42|rock gray|The fine bedding parts ease work with a broad chisel.
Iceland|Double spar|32|crystal calcite white|Look at a line through the block and a second line appears beside it.
Labradorite|Northern lights|62|gem feldspar blue|From the right direction a broad blue and green flame crosses the stone.
Apatite|Shore apatite|53|crystal blue|Flat blue ends and a cloudy middle. Soft for a ring, splendid for a clasp.
Seraph|Wing chlorite|22|mineral paint green|Pale feathery marks in a dark green ground. Gives a cool muted green.
@brass|The Remnant Hill|The Ninth Borough mutual|-|3|The hill ends at shoulder height. A goods lift descends from an office and comes up with a little more of the hill on it.
Calamine|White zinc spar|44|ore zn white|Heavy white honeycomb over the dark sulphide beds.
Chalcopyrite|Peacock copper|44|ore cu yellow|Brass yellow with a rainbow skin. The metal house knows the yield of this seam by heart.
Cassiterite|Black tin|75|ore sn black|A weighty black sand. A little makes a whole crucible of copper behave differently.
Clayiron|Clay ironstone|43|ore fe gray|Iron carbonate nodules with cracks filled in by spar.
Willemite|Lamp zinc|53|ore zn green|Dull grains that shine green under the assay room lamp.
Bornite|Violet copper|34|ore cu purple|A newly broken face the colour of bread crust quickly wears a violet coat.
Wolfram|Wolf ore|45|mineral magnetic black|The old tin masters paid to have it taken away. Now the tool shops bid for it.
Manganese|Tree black|34|mineral mn paint black|Dark sprays on light stone. The glass houses use the black material to take colour out.
@spire|The Silver Stairs|The tower porters|+|2|So much of the mountain is in the towers that the old summit is now a cellar. Porters take the morning shift climbing down.
Lead|Plumber’s lead ore|35|ore pb gray|A dull band with shiny specks of silver. Sold sealed to a licensed house.
Silver|Horn silver|25|ore ag gray|Soft dark crusts with a waxy edge on the lead vein.
Fluorite|Tower fluor|43|crystal flux purple|Clear cubes in an ordered pile. The bottom ones are almost black.
Syenite|Pale syenite|62|rock granite pink|Closely packed feldspar blocks. Good foundations where there is damp.
Cerussite|Snow lead|35|ore pb white|A fan of dense white blades. Kept under glass until collection.
Wire|Wire silver|25|ore ag white|Twisted silver hairs grow in a narrow crack above the soft ore.
Rhodo|Raspberry spar|43|mineral mn pink|A banded pink carbonate. Decorators outbid the metal houses for it.
Moonstone|Stair moonstone|62|gem feldspar white|A floating blue light under a milky surface.
@jade|The Three Fans|The boat families|-|4|A different river arrives here each summer. Each one brings pebbles of a different colour. The boat families can tell a storm year by touch.
Serpent|Slick greenstone|42|rock green|A polished slip surface where a great slice of rock moved on another.
Jaderock|River jade|73|gem jade green|Only a glimpse of green through a weathered brown rind.
Clayball|Grey throwing clay|11|clay gray|Concentrated in little rolls between the stones. Very forgiving on a wheel.
Placers|Black river sand|53|sand ore fe magnetic black|A trail of iron sand on the inside of a bend.
Chrysoprase|Wax apple|72|gem quartz green|Clear sour green with a little brown stain at the edge.
Ruby|Pigeon ruby|93|gem red|A clear heart left over after miles in the river.
Sapphire|Boat sapphire|93|gem blue|A smooth barrel with a star just under the surface.
Platinum|White river metal|45|ore pt white|Dense grey flakes the pan keeps leaving behind with the gold.
@rim|The Wheel Pit|The wheelwrights’ hall|+|2|The first ship to winter here cut its own hauling track in the hill. The track has served as a trench for three generations of apprentices.
Millstone|Wheel grit|72|rock abrasive sandstone gray|A rough open texture with hard angular grains. Does not readily glaze over.
Emery|Black emery|94|abrasive mineral magnetic black|A mix of very hard grains and dark iron oxide. For grinding the finest tools.
Bauxite|Bean ore|32|earth refractory red|Soft round grains with a clay binder. The potters want a lining that survives repeated firings.
Feldspar|Wheel spar|62|crystal feldspar flux white|A pale block with two bright cleavage faces. Glass and glaze houses share the cartage.
Cairn|Smoke quartz|72|gem quartz brown|A tea-coloured prism with a nearly black point.
Hessonite|Cinnamon garnet|73|gem abrasive orange|A warm gold gem with a treacly shimmer.
Diaspore|Scattered spar|63|crystal refractory gray|Silvery flat slivers. The good lots are kept for furnace furniture.
Topaz|Wheel topaz|83|gem yellow|A clear cool yellow with a flat break. The setter puts a rim all the way round it.
@ink|The Bleach Fields|The scriveners’ dependants|-|3|The hill is scarred with little horizontal lines. From sea, on a bright day, it can be read all the way back to the Flood.
Kaolin|Letter clay|21|clay white|Fine white clay for porcelain and the surface of heavy paper.
Wad|Scribe’s black|21|earth mn paint black|Loose dark earth, much lighter than it looks.
Bolus|Sealing bole|11|earth clay paint red|Soft red clay. A very smooth bed for leaf gold.
Fuller|Fullers’ earth|11|clay gray|A soft clay with a strong appetite for grease.
Aventurine|Writing aventurine|72|gem quartz green|Minute bright scales in green quartz. The old ink slabs are made of it.
Staurolite|Cross stone|73|crystal brown|Two brown prisms intersect to make a blunt cross.
Citrine|Lemon crystal|72|gem quartz yellow|A patch of yellow at the tip of an otherwise clear point.
Soap|Chalk talc|12|earth paint white|Soft flakes, a little greasy. Gives a pale chalky ground to a washed wall.
@steppe|The Dry Well|Riders of the west common|+|1|Camp after camp has left a little ash in the lee of this low bluff. The ash layers are the nearest thing on the common to a written record.
Loess|Wind loess|11|earth clay yellow|Pale dust in a bank that stands in a near vertical face.
Caliche|Hoof hardpan|32|rock limestone lime white|A thin crust that rings under a galloping hoof.
Gypsand|Plaster sand|21|sand gypsum white|The sand blows into little ridges over the old well heads.
Ferric|Red panstone|43|ore fe red paint|Hard iron crust, red almost to the middle.
Fossilbone|Horse bone stone|43|fossil stone brown|The hollow centre has filled entirely with white spar.
Picture|Map jasper|72|gem quartz brown|Thin bands make a picture of a flat plain under a wide sky.
Tiger|Honey satin|62|gem brown|A band of light moves across the arched surface. A favourite with saddle makers.
Skyiron|Fallen iron|45|ore ni magnetic gray|A dense black shell over pale metal. The riders found it in a line across the grass.
@bone|The Tooth Beds|Litter carriers of the Rib Roads|-|2|The upper jaw is a public way. The rights to the lower jaw are divided amongst the children of a very large family.
Phosphor|Bone rock|53|mineral fossil white|A bed of small broken teeth. Harder than most of the enclosing rock.
Ivory|Petrified tusk|62|gem fossil white|The old growth lines are still visible in the stone.
Rustbone|Marrow iron|43|ore fe brown|Rust casts from the insides of the great hollow bones.
Sinter|White sinter|62|rock quartz white|A brittle crust with the marks of water spilling down the inside of a rib.
Turquoise|Bone turquoise|52|gem blue|The pale blue seams peter out against the first white fragments.
Variscite|Mint stone|42|gem green|Pale apple green with patches of chalk white.
Goethite|Velvet ore|54|ore fe paint brown|Dark plush on an iron crust. The powder gives a good earth brown.
Fireopal|Coal of the mouth|61|gem orange|A clear orange fire caught in a fragile stone.
@glass|The Mirror Slope|The lost orchard company|+|2|The nearest tree is half a mile away. The nearest root seems to be inches under your hand.
Silica|Mirror sand|71|sand quartz glass white|Exceptionally clean clear grains for the silvering works.
Perlite|Pearl glass|52|glass gray|A tiny curved fracture repeated over the whole piece. Light when fired.
Pitch|Pitch glass|52|glass black|A dull warm sheen like resin on a branch.
Whiteash|Orchard ash|21|earth flux white|White ash in a dry hollow where the old trunks stood.
Rockcrystal|Clear rock crystal|72|crystal gem quartz white|A piece clear enough to grind for a sighting glass.
Rosequartz|Orchard rose|72|gem quartz pink|Quiet cloudy pink. Best seen against something dark.
Ametrine|Dusk quartz|72|gem quartz purple|A yellow end and a purple end, with a clean line between.
Moss|Moss agate|72|gem quartz green|Tiny green branches in a clear pool. None were ever alive.
@orchard|The Buried Spring|The younger grafts|-|3|A row of trees has sunk into the soft earth. Their roots turn round something hard, a line of buried pots leading out of the orchard.
PipeBed|Pipe clay|11|clay white|A smooth white body for tiny moulded figures and long water pipes.
Drip|Dripstone|32|rock limestone lime white|Very thin nested cones in a thick cylinder.
Root|Root casts|32|fossil stone brown|A whole branching system replaced by a fine limestone paste.
Alluvium|Orchard gravel|52|gravel stone brown|Flat stones about the size of a pear pip. Easy to rake.
Amazonite|Green feldspar|62|gem feldspar green|Pale blue green crossed by a ladder of thin white lines.
Banded|Chestnut onyx|42|gem calcite brown|Honey and cream bands in a soft stone. A bowl glows in the hands.
Chrysocolla|Peacock green|32|ore cu blue paint|A turquoise crust, fine and even where it has replaced a root.
Brookite|Chestnut blades|54|crystal brown|Slender dark blades open to little orange windows in sunlight.
@sky|The Hanging Quarry|Swift catchers of the Stair|+|1|Everything that comes out of the hole has to be carried up a ladder. Between climbs the labourers put little stones on the rungs to reserve their places.
BlueBed|Blue marble|32|rock marble blue|A field of white marble with little patches of evening blue.
Lazuli|Lapis stone|52|gem paint blue|A deep plain of blue with a few gold spots of pyrite.
Whitegranite|Cloud granite|62|rock granite white|Light in colour and heavy on the back. A good stair stone.
Chlorite|Bird schist|32|rock split green|Leaves of dark soft green. The swifts find shelter between the layers.
Diopside|Swift green|63|gem green|Dark green points suspended in the white marble.
Sodalite|Ink blue stone|52|gem blue|Deep blue reticulated with a web of white veins.
Emerald|Stair emerald|82|gem beryl green|A bright green crystal with an orchard of little fractures inside.
Iolite|Sailor’s blue|72|gem purple|Dark blue along one direction and almost colourless from another.
@clock|The Weight Room|The horologists’ orphans|-|2|A plumb line hung against the cliff changes direction at the stroke of each hour. In the bottom of the pit the stone is very warm.
Nickel|Bell ore|44|ore ni gray|A heavy brassy sulphide in a dark vein. The clock shops buy its pale metal.
Chromite|Wheel black|54|mineral magnetic black|A hard black grain used for refractory work and polishing.
Quartzite|Face quartzite|72|rock quartz white|A single interlocking mass of hard quartz. Wears very slowly.
Carbon|Hour coal|21|coal fuel black|A seam so regular that the keeper uses the floor to count off hours.
Cobalt|Glassmakers’ ore|54|ore co blue|Sealed fragments with a smudge of blue enamel on the box. For the colour house.
Chrome|Green garnet|73|gem abrasive green|Brilliant green seeds at the margin of the black bed.
Rutile|Needle quartz|72|gem quartz yellow|Golden needles cross the clear host at every angle.
Andalusite|Hour cross|73|crystal refractory pink|Dark inclusions draw a cross right through the pale stone.
@veil|The Velvet Pit|The border wedding fund|+|2|Hired mourners come here after work to get the clay off their shoes. The man on the gate weighs the scrapings before he lets them go.
Redclay|Border red clay|11|clay red|Fires to a warm red orange. Robust enough for tiles.
Blende|Pale blende|43|ore zn yellow|Warm yellow grains in a dark host. Hard to tell from resin until weighed.
Blueearth|Dove earth|21|earth paint blue|A chalky blue sediment with just enough colour to cool a white wall.
Greenrock|Velvet trap|63|rock basalt green|Tight dark green rock. The local memorials are nearly black in rain.
Kunzite|Bridal pink|73|gem pink|A delicate lilac pink in the longer crystals. Worn on evening calls.
Morganite|Peach beryl|82|gem beryl pink|A fine pale stone with a ripe peach tint.
Aquamarine|Salt bride|82|gem beryl blue|Pale blue with a thread of green round the base.
Alexandrite|Two lamps|83|gem green|Green in the open, reddish under the lamps at the crossing.
`
export const shades=['red','orange','yellow','green','blue','purple','pink','white','black','brown','gray']
export const ground={},raw={},items={}
export const itemId=id=>'stone'+id
export const tagsOf=s=>s.split(' ').filter(Boolean)
export const color=tags=>shades.find(x=>tags.includes(x))||'gray'
export function define(id,name,desc,tags,value,extra={}) {
  const key=itemId(id)
  if(items[key])throw Error('Duplicate stone '+id)
  items[key]={name,desc,tags,value,...extra}
  return key
}
let last
for(const row of (beds+further).trim().split('\n')){
  if(!row)continue
  const [id,name,code,labels,info,desc]=row.split('|')
  if(id.startsWith('@')){
    last=id.slice(1)
    ground[last]={id:last,name,landlord:code,dip:labels==='+'?1:-1,wet:Number(info),desc,ids:[]}
    continue
  }
  const site=ground[last],slot=site.ids.length,hard=Number(code[0]),mass=Number(code[1])
  const tags=tagsOf(labels)
  if(tags.includes('rock')||tags.includes('gem'))tags.push('stone')
  if(tags.includes('ore')||tags.includes('crystal')||tags.includes('gem'))tags.push('mineral')
  if(tags.includes('gem'))tags.push('jewel','crystal')
  const value=tags.includes('gem')?Math.max(4,hard-1):tags.includes('ore')?(['au','pt','ag'].some(t=>tags.includes(t))?7:3):slot>=4?3:2
  const key=define(id,name,info+' '+site.name+'. Hardness '+hard+', wash '+mass+'.','material specimen '+tags.join(' '),value)
  site.ids.push(key)
  raw[key]={hard,mass,site:last,slot,color:color(tags),tags}
}
// A few additional exposures inside adventures. Always keep every
// specimen available independently of the original campaign.
function duplicate(id,at,name,desc,landlord){
  ground[id]={...ground[at],id,name,landlord,desc,region:at}
}
duplicate('crag3','high','The Schoolroom wall','A chalk diagram on the wall shows three kinds of joint. The fourth has split the diagram in two.','The guides’ class')
duplicate('winterSill','frost','Under the stumps','The trunks have held stones in their roots all the way from the edge of the other sky.','The people below the ice')
for(const s of Object.values(ground))if(s.ids.length!==8)throw Error('Bad stone bed '+s.id)


