// The beam reaches seven columns. Locations in .start and .bells use A1..G5.
const chart=(wave,name,team,start,bells,n,features,open,finish,extra={})=>{
  const m=Array(35).fill('.')
  for(const v of features.split(' ').filter(Boolean))m[v.charCodeAt(0)-65+7*(Number(v[1])-1)]=v[2]
  return {wave,name,team,start:start.split(' '),bells:bells.split(' '),n,map:m.join(''),intro:open,finish,...extra}
}
export const wrecks=[
  chart(0,'The light below',[0],'D1','D4',9,'B3# F3#',
    'Tay takes you down a shaft to the Lantern Sea. There is a light below. Every so often another light sets out from it and comes partway to the surface before turning back.',
    'The first passenger is an iron lung with a message pinned to it. KEEP COMING. Inside it, between gusts of warm air, you can hear a spoon turning in a cup.',
    {tip:'Fly Down three times, Hook, Up three times and Hook again. A diver can surface in any column.'}),
  chart(0,'Across the ribs',[0,1],'C1 E1','A4 G4',12,'C3# D3# E3# B3< F3>',
    'Two rescue suits slap the water together. One belt label reads LEFT HAND in a type you can read from either side of the glass.',
    'The new arrivals are a man and his looking glass. They stare at one another in frank astonishment for three parts of an hour.',
    {tip:'Send Left to spread apart first. One step is enough if you use the currents in row 3.'}),
  chart(1,'Under the stage',[2],'B1','E4',19,'A2# B2| C2# D2# E2# F2# G2# D3! D4> F4!',
    'Crook borrowed a suit from the theatre. Just visible under the paint on the front is a second name. Something scratched there with the sharp edge of a broken fingernail.',
    'On the other side of the gate there is a whole theatre. An audience of little glass tumblers, each set out on a square of decent carpet. Your passenger, the usher, checks your ticket.',
    {tip:'Crook opens the gate on Hook and takes passengers on Bell. At D4 the current can take him right under the boilers.'}),
  chart(1,'Counterweights',[3,4],'A1 G1','C4 D3',19,'B2# F3# C5! G4#',
    'A pair of weights on the same cord used to work the stage curtain. One of the hanging weights gives a very small wave.',
    'The lighter weight sits with you on the bench. He used to go up five times a night in his prime. The other won’t speak to you until you address him as an artist.',
    {tip:'Fern dives on Up. Barge dives on Right and goes left on Down. Get one passenger to safety before tackling the next if needed.'}),
  chart(2,'Shift change',[5,6],'A1 G1','C3 E3',13,'B3> F3< D2# D4! C1# E1#',
    'A bell rolls under the sea. For a long time nothing happens. Then a thousand tired people start getting up off the ground.',
    'They were made to go on shift one seat at a time. After the water rose nobody thought to wind the bell in the room where they went off.',
    {tip:'Vellum ignores alternate sideways moves. Haft reverses horizontal directions as soon as he takes a load. Hit the two currents from above.'}),
  chart(2,'The air lock',[7,8],'A1 E1','A4 E4',13,'A2| E2| B2# C2# D2# F2# G2#',
    'The public door is locked. A small brass plate above the service entrance requests that callers make as little noise as possible.',
    'Dorr’s first shop. The oilstone is worn hollow in the shape of a pair of hands. There is a cobbler’s last under the bench with a baby shoe on it.',
    {open:true,tip:'Neither can ring. The lock begins open. Get both out before the diving bell sweeps row 4 on the fifth beat.',tide:[0,0,0,0,4,0,0,3,0,2]}),
  chart(3,'The hives',[9,10],'B1 F1','B4 F4',12,'A3# B3| C3# D3# E3# F3| G3#',
    'The machinery down here is newer than anything at the Wheel Shed. On every flywheel a white pear blossom and the address of a tiny workshop in the Yearwood.',
    'Mina’s old mark. She built the pollinators to carry light between flowering trees at the bottom of the lake. Every year the fruit came in sweeter and the work rooms sank a little lower.',
    {tip:'Ring at the start and dive together. Cricket can hook on Up. Neither leaves a shut gate alive.'}),
  chart(3,'The overhead railway',[11,12],'C1 E1','A4 G4',21,'C2# E2# D4! B3< F3> D1#',
    'A bookcase of slate ledgers toppled when the railway went down. Something with a working lamp is caught underneath.',
    'A clerk holds out his hand for the next entry. Under OUTPUT the weights of hundreds of tons of pears. Under INPUT a long column of names. Dorr is on the last page, in pencil.',
    {tip:'Mother Thorn needs a bell to work her hook. Lime rises on Right when loaded. Split them by wedging one against a wall.'}),
  chart(4,'The long pool',[13,14],'B1 F1','D5 B4',23,'B3| F3| C3# D3# E3# D4<',
    'Down to the last landing, where a row of children’s hooks used to hang. Somebody has removed the hooks. The wet coats are still lying where they fell.',
    'The two messengers bring you an invitation to the opening of a railway that opened when Tay was seven. Pinned to it is a card in her own careful writing. SAVE ME A PLACE.',
    {tip:'Move on a third beat to make Song ring. The General repeats on Bell. The current at D4 goes left even when you try to rise through it.'}),
  chart(4,'Two fathers',[15,16],'C1 E1','C5 E5',17,'A3# B3# D3# F3# G3#',
    '“If he’s down there,” says Tay, “and I’ve already brought him home seventeen times, are you going to make me ask you to do it again?”',
    'The last passenger takes his helmet off. It is full of water. “You’ve grown,” he says. He has a completely ordinary little bald patch on the back of his head.',
    {tip:'Extra moves the wrong way on even beats. Use spare hooks to let those beats pass. Keep an eye on the danger rows.',tide:[0,0,0,0,0,2,0,0,0,0,0,0,4,0,3,0,2]}),
  chart(5,'Leave the lamp on',[0,1,3],'C1 E1 D1','A5 G5 D4',19,'C3# E3# B3< F3> D2|',
    'An extra fare has been waiting at the little ticket window all this time. Nobody has paid the ferryman to bring the light up.',
    'Through the lake rises a rectangle of kitchen light. From the black beach it looks like a door. Dorr turns the key and the steam of a pot of potatoes rolls out.',
    {tip:'Ring first. Separate the first pair, bring them home, then let the surface wall hold them still while Fern dives. Everyone can cross the same square.'})
]
export const groups=[
  {name:'The mirrored booth',ids:[0,1],best:1,text:'Two readers behind a muslin sheet. One was paid by the railway, one by the bank. All the badges came off together in the wash.'},
  {name:'A coat of green paint',ids:[2,3,4],best:1,text:'From a side room a smell of cheap paint. Tay has stripped the royal arms off three shoulders. Their new contracts begin at the waterline.'},
  {name:'Tin helmets',ids:[5,6,7,8],best:2,text:'You are in the changing room of a factory. The lockers have no doors. “It’s impossible to steal from people who have nothing,” says the foreman. Tay pockets his watch.'},
  {name:'Two sides of the lake',ids:[9,10,11,12],best:3,text:'Four readers have been selling each other the same railway ticket under four different names. All they need in order to board is a body.'},
  {name:'The last of the line',ids:[13,14,15,16],best:3,text:'You find these four in a display case of commercial instruments at the House of Shares. Admission sixpence. Permission to leave, by arrangement.'}
]


