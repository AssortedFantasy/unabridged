// A six-person matching. Three escorts at most, never a timer. A pair
// commits at its destination, not when selected. The army never returns.
const people={k:'The old king',m:'Mira',q:'The Queen of Birds',f:'Fen',b:'Bron',o:'Little Odo'}
const short={k:'King',m:'Mira',q:'Queen',f:'Fen',b:'Bron',o:'Odo'}
const cast=Object.keys(people)
export const roadItems={
  bastionHalf:{name:'Half a brass horse',desc:'The other half still rocks, over the water.',tags:'brass metal toy',slot:'charm',traits:{heart:2,spirit:2},value:26},
  bastionTwine:{name:'The double apron',desc:'Reach into the back pocket and your hand comes out in front.',tags:'cloth garment',slot:'body',traits:{craft:2,guile:2},value:28},
  bastionEgg:{name:'Stone egg',desc:'A white rock that pecks at your pocket when you overlook something.',tags:'rock stone',slot:'offhand',traits:{sight:3,wild:1},value:25},
  bastionFeather:{name:'Plume of the last flight',desc:'The red at the tip is the colour of heron ink.',tags:'feather',slot:'head',traits:{speed:2,heart:2},value:30},
  bastionShoe:{name:'Shoes of the other Odo',desc:'You can follow their prints back two years.',tags:'leather',slot:'feet',traits:{stealth:3,focus:2},value:26},
  bastionKerchief:{name:'Sixfold kerchief',desc:'A mark in each corner and two on the fold. Only just enough room for everyone.',tags:'cloth',slot:'head',traits:{lore:2,heart:2},value:32},
}
const gift=item=>({item}),road=to=>({to})
// Public destination, project, argument on the road, settlement, service.
const rides={
  km:['glass','The nursery',
    'The old king can give a perfect description of his daughter’s nursery. Mira swears it was a green room. They have made a little wager.',
    'In the glass you see two rooms superimposed, green over yellow. In both a child is trying to reach the stirrup of a rocking horse. The king sits down on the grass. “You used to say up,” he says. She puts both hands out, and you help him lift her.',
    gift('bastionHalf')],
  kq:['red','The royal post',
    'They both want to sign a peace. Neither is willing to sit on a lower chair.',
    'At a roadside smithy they find two identical iron chairs, still red hot. They sign standing up. The old northbound post can leave the gate for the first time since the Reversal.',
    road('court')],
  kf:['fell','The room with no bells',
    'Every hour on the hour he wakes up and feels for his boots. Fen wants to show him a place on the other side of the fell.',
    'The wind in the heather swallows the striking of the hour. His head drops. Fen takes a cutting of heather and another and another, all the way home. By winter there is a little green hill on the roof of the Minster with a bed underneath it.',
    {hint:'Sleep under the heather in Glory for full health in one hour.'}],
  kb:['red','The long oven',
    'Bron is teaching the old king to put his face close enough to a loaf to hear the crust cracking. The trouble is the king keeps talking.',
    'He gets it at the twelfth attempt. The hairline crackle sounds exactly like a small fire, he says. He will pay for an oven that can feed a street. Bron says he can start by putting that wood over there.',
    {hint:'Take two free loaves each day at Glory.'}],
  ko:['glass','The high chaise',
    'Before he dies the king would like to see the rooftops of Twelve Towers from above. Odo knots a long rope to each arm of the chair.',
    'For a little while you and Odo run beside him, holding on. Then the feet on the chair, which are carved in the likeness of lion paws, lift clear of the grass. The first passenger on the Twelve Towers line waves his hat at the world.',
    road('spire')],
  mq:['fell','Apprentice to the birds',
    'Mira has applied to the army. The queen brings a washcloth, a pair of goggles and a very small bucket.',
    'The first task of a rider is to clean the bird from end to end. By noon there are two pairs of long legs sticking out of the same cloud of white feathers. Next morning Mira goes up with the mail to the moon.',
    road('sky')],
  mf:['red','Four notes through a wall',
    'One girl, one precentor and a small iron pipe. Fen thinks he can make a whistle that can be heard through a bombed house.',
    'They try it under a smithy. They try it down a well. On the fourth attempt they get a reply from the warm kennels. By the end of the day Mira and the girl there have taught one another a distress call.',
    {hint:'Two extra partner calls in Under the Door.'}],
  mb:['glass','The pocket trick',
    'Mira has been posting currant buns through to a small boy in the other world. She would like to know why all he gets is the currants.',
    'Bron kneels and looks under the window sill. A trail of crumbs goes off through the grass. A little later you catch the boy very thoroughly eating the evidence. His mother gives you an apron that passes back and forth quite freely.',
    gift('bastionTwine')],
  mo:['fell','A first clutch',
    'The two youngest members of the court have slipped away from a history lesson. They will be back as soon as the birds hatch.',
    'Odo pulls a warm egg out of his sleeve at supper. Mira has put in three days on this nest and knows perfectly well it is a stone. The look on her face when it taps back at her makes him fall clean off the wall.',
    gift('bastionEgg')],
  qf:['glass','The flight of mourners',
    'The queen would like to take her casualty list across the water. Fen has agreed to go with her if she will leave the trumpet at home.',
    'She reads the list on the west bank and Fen listens from the east. On the way back they stop at every house they pass and offer the families a seat on the new boat.',
    road('still')],
  qb:['fell','The flour road',
    'A bronze plaque has been proposed for the wall of the Ovens. Bron would rather have the weight in flour.',
    'The queen brings him a sack, then the whole side of a barn with the grain still stacked against it. There is now a flour convoy to the Sorrel Sea and a warm seat behind the last sack.',
    road('steppe')],
  qo:['red','Room for two',
    'Odo wants to show the queen why her birds always lift one foot on landing. She asks if somebody else can possibly do it.',
    'He draws round her foot on the flagstones. Beside it he draws a bird’s foot, the toes marked where her spurs catch. She takes the spurs off. The very first bird to take a clean step comes back to carry a second passenger.',
    {...gift('bastionFeather'),hint:'A second flight on the night of Under the Door.'}],
  fb:['fell','The strangers’ table',
    'A bench, a table and a little fire of sticks. Bron and Fen intend to feed everyone who comes over the wall this evening.',
    'For two hours the soup simmers undisturbed. Then a sheep puts its chin on the table, followed by a thousand more. Fen has to get on the table to see the shepherd. After supper she gives them the secret of a rich green broth.',
    {hint:'Turn one herb into three loaves at Glory.'}],
  fo:['red','The founders',
    'Fen has a great heap of broken bells. Odo proposes making little bells. They are looking for someone with a furnace.',
    'The first casting runs out under the mould. They chase it down the street with a shovel. By evening every hawk in the Mews has a little piece of the old Minster singing on its leg.',
    {hint:'Smelt one ore into one iron in Glory.'}],
  bo:['glass','The other boy',
    'Bron has seen somebody he knows, years younger, running along the far side of the road. He wants Odo to take a look.',
    '“That’s me,” says Odo. On the other side of the road the boy stops. He gives a solemn little bow and runs off barefoot. The shoes stay behind on the grass. They are considerably too big for Odo.',
    gift('bastionShoe')]
}
const pair=k=>k.split('').map(p=>short[p]).join(' & ')
const options=f=>Object.keys(rides).filter(k=>!k.split('').some(p=>f.rides.join('').includes(p)))
const benefit=(c,k)=>{
  const v=rides[k][4]
  return [v.item?'Keep the '+c.item(v.item).name+'.':'',v.to?'One-hour passage from Glory to '+c.place(v.to).name+'.':'',v.hint].filter(Boolean).join(' ')
}
export function rideNote(c){
  const f=c.f
  if(f.escort)return pair(f.escort)+' • take the road to '+c.place(rides[f.escort][0]).name+'. Return to Glory to change the pair.'
  if(f.rides.length===3)return 'The last three walks • '+f.rides.map(pair).join(', ')+'.'
  return 'Three last walks from Glory. '+(3-f.rides.length)+' left.'
}
export function destination(c){
  const k=c.f.escort
  return k&&c.at===rides[k][0]
}
export function roadScene(c){
  const f=c.f,k=f.escort
  if(destination(c))return rides[k][1]+' • '+rides[k][2]+' '+benefit(c,k)
  if(k)return rideNote(c)+' '+rides[k][2]
  if(f.rides.length===3)return rideNote(c)+' '+f.rides.map(x=>rides[x][1]).join(' · ')+'.'
  return 'The court of Glory has one last custom. Everyone who lived through the war takes a walk with someone else. Where they walk together they must build something together. Three pairs. Each person walks once.\n'+
    (f.rides.length?'Already walked • '+f.rides.map(pair).join(', ')+'. ':'')+(f.first?'Walking with '+people[f.first]+' • choose a companion.':'Choose someone to walk. You can change the pair until you help at their destination.')
}
const home={
  red:'Follow the road down from Glory.',
  glass:'Through Kettle Country to the Glass Marches.',
  fell:'Through Kettle Country to Houndfell.'
}
export function roads(c,add){
  const f=c.f,k=f.escort
  if(destination(c)){
    const [at,title,,story,v]=rides[k]
    add('build','Help with '+title,{group:'Glory • '+pair(k),hint:'Commit this pair permanently and return to Glory. '+benefit(c,k),hours:3},()=>{
      f.rides.push(k);f.escort='';f.first=''
      c.log(story)
      if(f.warn[0]==='buried'&&['qb','kb','fb'].includes(k))c.log('They take the first loaves to the people camping on the bank above the lost ford.')
      if(f.warn[1]==='buried'&&at==='red'&&['mf','fo'].includes(k))c.log('They hang a little bell over the crater where the great foundry stood. It rings there in the heat rising off the stone.')
      if(v.item)c.give(v.item)
      if(k==='qo')c.mark('double','Made room for two on the Queen’s heron')
      if(k==='mf')c.mark('pipe','Taught a rescue call that goes through walls')
      if(f.rides.length===3){
        c.mark('walks','Walked the court of Glory home')
        c.log('At the turning of the road the six turn to wave you on, two by two. You can still make them out from the battlements.')
        if(new Set(f.rides.map(x=>rides[x][0])).size===3){
          c.give('bastionKerchief')
          c.log('Each road has its witness. Six signatures, on your handkerchief for want of any paper.')
        }
      }
      c.move('bastionGlory')
    })
    return
  }
  if(c.at!=='bastionGlory')return
  if(k||f.first)add('cancel','Change the walkers',{hours:0,hint:'All uncommitted walkers return.'},()=>{f.escort='';f.first='';c.log('They sit back down on the step and wait for you.')})
  if(!k&&!f.first)for(const p of cast)if(options(f).some(x=>x.includes(p))){
    add('first'+p,people[p],{hours:0,group:'First walker',hint:options(f).filter(x=>x.includes(p)).map(x=>rides[x][1]).join(' · ')},()=>{
      f.first=p;c.log(people[p]+' puts on a travelling coat.')
    })
  }
  if(f.first&&!k)for(const x of options(f))if(x.includes(f.first)){
    const [at,title,story]=rides[x]
    add('pair'+x,people[x.replace(f.first,'')]+' • '+title,{hours:0,group:'Second walker',hint:home[at]+' '+benefit(c,x)},()=>{
      f.escort=x;c.log(story+' '+home[at])
    })
  }
  for(const x of f.rides){
    const [,, ,story,v]=rides[x]
    const group='In Glory'
    if(v.to)add('road'+x,'Ride to '+c.place(v.to).name,{group,hint:'One way on '+rides[x][1]+'.'},()=>{
      c.move(v.to);c.log(story)
    })
    if(x==='kf')add('sleep','Sleep under the heather',{group,hint:'Full health.'},()=>{c.heal(c.maxHp);c.log('A green ceiling, swaying in the wind.')})
    if(x==='kb'&&c.day!==f.loaves)add('loaves','Visit the long oven',{group,hint:'Two loaves, once a day.'},()=>{f.loaves=c.day;c.give('bread',2);c.log('Wrapped in the morning news. Two loaves.')})
    if(x==='fb')add('soup','Serve the hill broth',{group,cost:{herb:1},hint:'Three loaves for the road.'},()=>{c.give('bread',3);c.log('A long queue today. Three warm loaves for your trouble.')})
    if(x==='fo')add('cast','Work the new foundry',{group,cost:{ore:1},hint:'One iron.'},()=>{c.give('iron');c.log('You pour one bar in a mould shaped like a ladder.')})
  }
}
