// Families who survived as signs, inn names, workers' songs, routes on a map.
// A road is a two-letter domino. Play the same set many ways for different laws.
const families=[
 ['The cooper’s daughter','Start with ember and reach leaf.','My father was the landlord here. He used to say you could tell a traveller from a stranger by where they put their coat. I’ve been on that signboard seven years, you know. The fox is my own work.',p=>p.seq[0]===1&&p.seq.includes(2),
 'The girl steps backwards out of the paint. “Lettice,” she says, quite dazed at having said it.\n\nInside the Fox she reaches behind the door without looking. Her father has kept the little brass hook at the height of a ten-year-old’s shoulder.',
 'The girl on the sign repaints herself in bright colours. She borrows a little green for the eyes. Her father comes out of the smokehouse and looks up at her for a long time.\n\n“Lettice,” he says at last. “You’ve got my good brush up there.”',
 'A second helping','Free ink once a day at the Fox.','Earn 4 coin a day at the Fox from sign painters.'],
 ['The sky burial club','Make a closed circuit with at least two joins.','Three old men are holding on to one another by their belts in a great current of air. “We wanted our ashes put in the sky. God knows what order they took down at the office.”',p=>p.closed&&p.light>=2,
 'They come down in an undignified heap on the cricket pitch. The sight of one another after all this time sets them roaring with laughter. They’re going to do it again on Saturday.',
 'Someone fetches up a long string and three very big kites. The old men deal a hand of whist up there. Thirteen cards come fluttering down to you, face down to the last one.',
 'Old men on the wind','The club can turn a whole route round.','The kites can skip one broken join.'],
 ['The eel-wife','Put rain between two leaf lamps on different roads.','The fishwives used to warn their children about a woman who lived in the river with lampreys for fingers. They didn’t usually mention she was the best seamstress in the county.',p=>/2.*0.*2/.test(p.seq.join('')),
 'There is an eel standing up in the river. You take its cold hand, all five of its cold little hands. The tips of the old woman’s fingers put their noses out of the water and draw their first breaths.',
 'You turn the lining of the river inside out for her. Underneath, where all the running stitches show, it is very quiet. You thread her needle and leave her to her work.',
 'The lining of the Orr','Forage fish at fresh rain stops.','Gain cloth on closed loops with fresh stops.'],
 ['A battalion of one','Four or more roads. Ember at both ends, with a break in the line.','“Every time I disobeyed an order they put a copy of me on a charge. Sir, the cells are full of my insubordinate selves.” He produces an enormous roll call. Every name has been crossed out but the last.',p=>p.seq.length>=8&&p.seq[0]===1&&p.seq.at(-1)===1&&p.joints.includes(false),
 'The copies file past in silence, right up to the very last one. He winks. Now they all burst into song, and the birds get up from seventeen fields at once.',
 'You give him a whole street in the old garrison town. He puts a different coat on every day and walks down it returning salutes. On Sundays he commands the band.',
 'I disobey','Sail can carry a sixth road.','Take an iron bar each day at the Fox.'],
 ['The midwife’s lantern','Touch every sign in one journey.','A little round glow under a horn shade. At its centre, a figure carrying a dark gold pair of scissors. All the bells in the valley went off the night she disappeared.',p=>new Set(p.seq).size===5,
 'She cuts a way out of the lantern with the scissors. When the great cut sides fall apart, a hundred newborn voices fill the white morning with a healthy sound of outrage.',
 'She widens the beam. In every house a little mother flame grows long enough to light a candle. They will find her now when they need her. Everyone can see the way.',
 'The long scissors','Carry warm light. A journey heals 5.','Gain oil at fresh ember stops.'],
 ['The frost fair','Four joined roads in a row with snow somewhere along them.','Along the frozen river stand booths for lace, dentistry, sugared nuts, fortune telling, indoor sports, and, written in very small letters, another chance. There are people still waiting in this last queue.',p=>p.joints.some((_,i)=>p.joints.slice(i,i+3).filter(Boolean).length===3&&p.seq.slice(i*2,i*2+8).includes(3)),
 'The ice cracks beneath the booths and they all come gliding down the river. The last queue is a long time coming, as each person steps out of it to find the person they were meant to meet.',
 'You take the river to the fair instead. The young man in the last booth puts up a notice. “Now serving both banks.” The queue parts, and on the far side of it a child throws a snowball.',
 'After the thaw','The fair pays for fresh snow roads.','Turn a single road to snow.'],
 ['The buried ringers','A bell at each end, a circuit of five roads, no broken joins.','When the new roads surfaced they came up under the foundations of a church. The tower sank by its own height. The ringers have been trying to ring their way out. Can you hear the sixth bell? That’s me.',p=>p.seq.length>=10&&p.seq[0]===4&&p.seq.at(-1)===4&&!p.joints.includes(false),
 'Out of the earth rise the hands of a hundred men and women, pulling on their ropes. The tower comes up like a turnip. On top of it, in the spring sunshine, the little brass cock flaps its wings once, twice, and flies away.',
 'You hang the bell ropes from the foundations of the sky and set the church in the place of its own reflection. You have to dive to get married there. The ringers lend out weights.',
 'The sixth bell','Gain a gem on a perfect circuit with a fresh stop.','Sail can sleep at both ends of a road. Heal fully on each journey.']
]
export const passengers=families
export const name=(c,index)=>c.place(c.f.roads[index].k).name
export const helped=f=>Object.values(f.people).filter(Boolean).length
export function needs(f){
  return families.flatMap(([title],i)=>i<=helped(f)+1 && !f.people[i]?[title]:[])
}
export function caravan(c,add,p){
  const f=c.f,group='Inside the carriage'
  if(f.offer!=null){
    const i=f.offer,[title,,,,here,there,deed,a,b]=families[i]
    for(const [n,label,text,hint] of [[1,'Bring them back',here,a],[2,'Make a home on the road',there,b]]) {
      add('settle'+n,label,{group:title,hint,hours:0},()=>{
        f.people[i]=n; f.offer=null
        c.log(text)
        c.xp(n===1?'heart':'lore',3)
        c.mark('folk'+i,deed)
        c.give('houndToken')
        if(helped(f)===3)c.log('A girl in an old-fashioned hat knocks on the carriage window. She has a warrant for the arrest of a road. Speak to her at the Fox and Firkin.')
      })
    }
    return
  }
  if(f.guest!=null) {
    const [title,task,,ok]=families[f.guest]
    add('part','Let the passenger off for now',{group,hours:0,hint:'You can invite them again.'},()=>{
      f.guest=null
      c.log('The carriage is empty. The steps have been left down.')
    })
    if(ok(p)) add('carry','Carry the passenger through',{group:title,hours:1,hint:task+' Keep your current route.'},()=>{
      f.offer=f.guest; f.guest=null
      c.log('You draw the last mile gently out of the dog’s mouth, hand over hand. At the far end the passenger is holding on tight. There are two places in the world where they might still fit.')
    })
    return
  }
  families.forEach(([title,task,speech],i)=>{
    if(f.people[i]||i>helped(f)+1)return
    add('guest'+i,title,{group:'Invite aboard',hint:task,hours:0},()=>{
      f.guest=i; f.tab='road'; c.log(speech)
    })
  })
}
// A gate that has paid today stays empty even if its lamps change.
// Preview and settlement share the same departure-time account.
export function dividends(c,p,witnesses){
  const f=c.f,b=f.people,stops=[],goods={}
  let coin=0,fair=false
  f.road.forEach(({k},i)=>{
    if(f.paid[k]===c.day)return
    const lamps=p.seq.slice(2*i,2*i+2)
    let pays=p.closed
    if(p.closed){
      coin+=Number(!i||p.joints[i-1])+Number(witnesses.has(k))
      if(b[2]===2)goods.cloth=1
      if(b[6]===1&&!p.joints.includes(false))goods.gem=1
    }
    if(b[2]===1&&lamps.includes(0)){goods.fish=2;pays=true}
    if(b[4]===2&&lamps.includes(1)){goods.oil=1;pays=true}
    if(b[5]===1&&lamps.includes(3)){fair=true;pays=true}
    if(pays)stops.push(k)
  })
  if(fair)coin+=4
  if(coin)goods.coin=coin
  const summary=Object.entries(goods).map(([k,n])=>n+' '+c.item(k).name).join(', ')
  return {summary,collect(){
    for(const k of stops)f.paid[k]=c.day
    for(const [k,n] of Object.entries(goods))c.give(k,n)
    if(b[4]===1)c.heal(5)
    if(b[6]===2)c.heal(c.maxHp)
  }}
}
