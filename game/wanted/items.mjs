const item=(name,desc,tags,value,slot,traits)=>({name,desc,tags,value,...slot?{slot,traits}:{}})
export const items={
  wantedSlip:item('Clean extract','Six seals of the common roll. Enter this in evidence against a writ.','paper proof',3),
  wantedInk:item('Stamp ink','Lift a customs mark under Cover in The Hue and Cry. Make more at any street workshop.','ink dye',4),
  wantedCord:item('Court cord','A little weight at one end. Throw it for a free cast in a fugitive chase.','rope fiber',5),
  wantedPlate:item('Master plate','The long hound, the clipped ear. Print passes using stamp ink.','tool metal badge',18,'tool',{focus:1,craft:1}),
  wantedBoot:item('Runner’s shoes','The worker puts the softest leather next to the road.','leather garment',11,'feet',{speed:2,stealth:1}),
  wantedSkirt:item('Hawker’s coat','Two deep pockets and a list of prices stitched into the cuff.','cloth garment',13,'body',{haul:2,speech:1}),
  wantedGlass:item('Green spying glass','A flute of ground glass for reading the marks in the distance.','glass tool',14,'tool',{sight:2,focus:1}),
  wantedSpur:item('Rebel’s spur','A spur cut from a magistrate’s boot. Three courts after you at once.','metal',16,'feet',{speed:2,guile:1}),
  wantedScale:item('Advocate’s weights','Proof of a good argument. Each balances the other inside its little drawer.','tool metal',12,'offhand',{lore:1,focus:1}),
  wantedWrap:item('Sackcloth wrapper','A piece of very ordinary sacking. Wear it to line parcels at no cost.','cloth',6,'back',{stealth:1}),
  wantedStamp:item('Six-town stamp','Set down once on each of the country’s six forbidden wares.','metal badge',26,'charm',{guile:1,craft:1}),
  wantedLatch:item('Door string','On this end, a friendly hand.','fiber',8,'charm',{heart:1}),
  wantedToken:item('Coachman’s token','A pierced penny. Keep between your teeth when you need both hands for the reins.','metal pass',14,'charm',{speech:2,heart:1}),
  wantedStar:item('Deputy’s star','A pewter star for a living charge. Wear to get exact fugitive reports.','metal badge',10,'charm',{sight:1,speech:1}),
  wantedCloak:item('Marshal’s cloak','Kept one winter in each guardroom until it had a patch from every company.','cloth garment',20,'body',{guard:2,warmth:2,speech:1}),
  wantedSaddle:item('Common saddle','The charter saddle and the bay mare that goes wherever it goes.','leather',32,'mount',{haul:4,speed:2}),
  wantedKnuckle:item('Insurance ring','Take it off before shaking hands with a man you like.','metal',15,'hand',{might:2,blade:1}),
  wantedBell:item('Hand bell','Friends come running.','metal tool',15,'offhand',{heart:1,guard:1}),
  wantedCap:item('Tall hat of the Tallow House','Finer than the one on the king’s head.','felt garment',31,'head',{guile:1,speech:2}),
  wantedRing:item('Committee signet','Six lines of type on a small surface. A lens in the lid to read them.','badge metal',24,'hand',{lore:1,sight:2})
}
