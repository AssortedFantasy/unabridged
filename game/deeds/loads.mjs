// Each load is a row of name, first/second stop (0/1), shape.
// Families are found in the county removal books, separate from leases.
export const moves=[
  ['The newlyweds','woods','fell',
    'Els and Blin have married their two itinerant puppet companies. The giants put up at Hartwood, the very little men at Houndfell. “If you can bring them all on one cart it will be the first time they’ve played together.”',
    [['Giant','0','I'],['Stage','1','O'],['Hands','0','D'],['Soldiers','1','D']],
    ['A giant head comes through the door. Its expression, as the dust sheet comes off, is one of almost human relief.',
     'An entire platoon marched up the hill from the back of the cart. On the count of three they all fall down dead. The wedding guests go wild.'],
    'Els offers two puppets to you. The soldier that led the charge. The giant that caught him. “I don’t want them to fight when I’m away.”',
    ['Give them a joint at the wrist','You fit a pin so that when one raises an arm the other does too. It takes some thought to teach them to shake hands.','pin'],
    ['Write two different endings','The children in Hartwood see a tragedy and those on the hill see a comedy. When they compare notes at the fair two bands of them decide to go on the road.','play']],
  ['A roomful of weather','quay','coast',
    'A woman who has lived all her life in a lighthouse is moving inland to the ferry. Her sister, who has never seen the open sea, takes over the light. A little of the old weather goes with each of them.',
    [['Fog horn','1','L'],['Blue stove','0','O'],['Windows','0','I'],['Signal flags','1','D'],['A breath','0','P']],
    ['She wipes the new window. “The other bank. Think of that. All these years at the glass and the first place I come I get to see the other bank.”',
     'Her sister has rigged up a little folding chair outside the lantern with a safety line going back to the kitchen. A fairly long line.'],
    'Each has sent the other a letter saying she is doing very well. The folds of the paper have gone soft with handling. Would you take a second pair of letters?',
    ['Carry the ones they cried over','The letters pass in midstream. After a week of rain you see two lights dancing out on the bar together.','letters'],
    ['Hire them a boat to meet halfway','They spend most of the day pulling at the wrong oars. When you come to fetch the boat it has a fine crop of new shoelaces on the mast.','boat']],
  ['School for dogs','mine','ruin',
    'The old master kept a pack of dogs to round up the schoolchildren in the morning. The children now work underground and want the dogs to go down and get them out at night.',
    [['School bell','0','T'],['Three beds','0','I'],['Abacus','1','L'],['Hutches','1','S'],['Soap','0','P']],
    ['The first dog down the incline brings up a cap. Then a shoe. Then a foreman with his trousers in shreds.',
     'The schoolroom fills again. Children bring their younger brothers and sisters in baskets. They have one question for the new master. Is he good with dogs?'],
    'The new master smells strongly of lamp oil. He tells you the mine has agreed to pay for lessons, provided there is no reading of contracts.',
    ['Teach sums in the dinner hour','The children learn multiplication on the packing slips. A girl of nine turns up a mistake the size of a small chapel.','count'],
    ['Send a dog for the contracts','It all comes down to whether a dog counts as a visitor. After four hours of argument they send out for a dog and ask him.','read']],
  ['A half share of the moon','high','sky',
    'Under the terms of the divorce the observatory is to be split equally. The smaller instruments to the Steps. The other half to the Blue Stair. They have signed in different colours of ink.',
    [['Meridian','1','I'],['Lens crate','0','O'],['Folding sky','1','S'],['Transit','0','T'],['Mouse','0','P']],
    ['“It was me who found the second moon,” says a man with a dustpan. “Ask either of them.”',
     'With half a telescope a woman looks down into the empty hole where her partner used to sit. Under her breath she is counting backwards in nines.'],
    'Both charts show a small unclaimed spot. The assistant has a piece of paper with the precise time it first appeared, and a letter from his mother asking when he expects to qualify.',
    ['Enter his discovery in his own name','The first thing the new astronomer does is hire a cleaner. The second is put a bowl of milk out on the sill.','glass'],
    ['Give all three a share of the sky','They make a round robin of the night. Every eight hours a different hand takes the notes. In the margin of the new chart is a drawing of the three pens.','three']],
  ['The stove on trial','free','court',
    'The stove was sold with the house but the fire inside it was on a lease of nine hundred years. The owner of the house sues the owner of the flame for the cost of the coal.',
    [['Three judges','1','I'],['Ash tray','0','D'],['Firebox','1','O'],['Settled law','0','T'],['Flue','0','L']],
    ['A boy with a sieve goes through the ashes looking for old money. “They used to throw wishes in like you do in a well.”',
     'The judges have brought their own legs. You help them down in order of seniority. The fire speaks first.'],
    '“Let the fire give its own account,” says the eldest. “Anybody know what language it speaks?” A girl in the front row puts up a blistered hand.',
    ['Let the girl interpret','She pokes the coals for a moment. “It would like to see a tree.” The hearing goes outside for the rest of the day.','trees'],
    ['Call in the old stokers','There is a song they all know about the same black horse. The fire takes the last verse and dies very quietly at the end.','embers']],
  ['The third child','fen','fell',
    'What was left of the shed behind number five has come apart. Under the floor there was a small room on wheels. Two bundles and three little beds. The last bed has never been slept in.',
    [['Running gear','1','T'],['Pallets','0','D'],['Sill','1','I'],['Cupboard','0','L'],['Dry sheets','1','O']],
    ['The first bundle comes apart at the knot. School slates, all with the same three sums on them. The second is full of little blue shoes.',
     'Rain goes upwards through the boards. A girl on the other side of the hill opens an eye. “You can put it right there. I’ll be up in a minute.”'],
    'There was a third child at number five. She had been put to bed in the room just as the hill began to move. “You can have the wheels,” she says. “I want the door.”',
    ['Hang the door on Houndfell','She opens it on a passage made of long grass. On the other side of the passage somebody is frying an egg. The smell fills the van.','door'],
    ['Give her the whole van','She turns the wheel with one small foot. The hill moves under it. On the other side of the hill she has been driving for fifty years and is ready to teach you everything she knows.','wheels']]
]

export const shapes={
  P:[[0,0]],D:[[0,0],[1,0]],I:[[0,0],[1,0],[2,0]],O:[[0,0],[1,0],[0,1],[1,1]],
  L:[[0,0],[0,1],[1,1]],T:[[0,0],[1,0],[2,0],[1,1]],S:[[1,0],[2,0],[0,1],[1,1]]
}
export function rotate(kind,n){
  let cells=shapes[kind]
  for(let i=0;i<n;i++){
    const h=Math.max(...cells.map(p=>p[1]))
    cells=cells.map(([x,y])=>[h-y,x])
  }
  return cells
}
const span=cells=>1+Math.max(...cells.map(p=>p[0]))
export function silhouette(cells){
  return Array.from({length:1+Math.max(...cells.map(p=>p[1]))},(_,y)=>
    Array.from({length:span(cells)},(_,x)=>cells.some(a=>a[0]===x&&a[1]===y)?'■':'·').join('')
  ).join(' / ')
}
// Fixed depth four. Rigid loads enter from the rear, sliding straight forward
// until any column reaches a previous piece. Overhangs leave real gaps.
export function slide(loads,w,cells,x){
  if(x+span(cells)>w)return null
  const tops=Array(w).fill(-1)
  for(const {tiles} of loads)for(const k of tiles)tops[k%w]=Math.max(tops[k%w],Math.floor(k/w))
  const y=Math.max(0,...cells.map(([i,j])=>tops[i+x]+1-j))
  if(cells.some(([i,j])=>j+y>=4))return null
  return cells.map(([i,j])=>x+i+w*(y+j))
}
export function access(loads,w,i){
  const l=loads[i]
  return !loads.some((q,j)=>i!==j&&q.tiles.some(t=>l.tiles.some(k=>k%w===t%w&&t>k)))
}
export function diagram(loads,w){
  const grid=Array(w*4).fill('·')
  for(const {id,tiles} of loads)for(const k of tiles)grid[k]=String(id+1)
  return 'Front · '+Array.from({length:4},(_,i)=>grid.slice(w*i,w*(i+1)).join(' ')).join(' / ')+' · Rear'
}
