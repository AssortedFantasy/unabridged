import { legacy, end, complete, built, has } from './layers.mjs'

const short=['harbour','ovens','lake','mills']
const ranges=[[4,5],[3,4],[0,1],[3,4]]
const flood=(f,q)=>f.flow[q]>ranges[q][1]
const dry=(f,q)=>f.flow[q]<ranges[q][0]
const bad=(f,q)=>dry(f,q)||flood(f,q)
const targets=f=>short.map((n,q)=>n+' '+f.flow[q]+' ('+ranges[q].join('–')+')').join(' · ')
const calamities=[
  ['The great boilers in the harbour run out of water. The empty ring bolts sing as the fire takes hold of the steps.','The wave comes over the steps. You can see down the street, through deep green water, to where the lamplighter waits for a break in the weather.'],
  ['The new Queen splits down the middle. A crack runs through every house in the eastern quarter.','The new Queen slumps to the ground in a pile of mud and her children follow one after another.'],
  ['','The wall bursts under the weight of the lake. Behind the advancing front of hot salt a perfectly smooth road is visible on the bed of the lake.'],
  ['The belts hang loose. The last batch of bread comes up mottled with mildew.','The wheels spin so fast the grain catches fire. In a minute the whole city smells of burning toast.']
]

export function waterScene(c,q) {
  const f=c.f
  if(f.tide)return (f.flow[1]===4?'The hard Queen reigns from a throne of fired clay.':'The soft Queen has already been reworked twice.')+
    ' '+['The rings on the steps are hot to the touch.','A crowd is making its way up the Queen’s side to present petitions.','All the salt cutters are down in the old bed of the lake, filling their baskets.','All over the mill yard the children are up to their eyes in flour.'][q]
  return 'Before the breach · send all twelve measures through the gates. Safe amounts in brackets. '+targets(f)+'.\n'+
    ['You can test the flood here at any time. The broken wall will mend until everyone lives.','The eastern gate drains two measures to harbour. A small cross-pipe can send one to the mills. Ot can tell you what the water means for her child.','The eastern gate admits seven measures, the western five. You can empty every channel and begin again here.','The mill race drains three measures to harbour. Three mills leave enough heat for a bathhouse. Four will grind a winter’s flour.'][q]
}

export function water(c,q,a) {
  const f=c.f,v=f.flow
  if(q===0&&f.name&&!f.paint)a('paint','Trace the twins’ names on the harbour steps','Carry exclusive treaty rights into the Unbuilt Town. Stone buildings stand north and west, Reed east and south.',()=>{
    f.paint=true
    c.log('Water is painted on the step below Sky. The letters are the height of a child. Farther up, Sky is below Water. Up and up the steps they go, changing places every summer, the letters getting smaller and neater until they are very old indeed.')
    const terms=f.phrase.flatMap((owner,i)=>owner===2?[]:[['Stone','Reed'][owner]+' brings '+['food','heat','roads'][i]])
    c.log(terms.length?'Under the last two names you find the treaty, copied into the harbour dues. In the Unbuilt Town each bank owes the same services wherever you raise one of its buildings. '+terms.join('. ')+'.':'Under the last two names you find the treaty, copied into the harbour dues. Beside each right, a pair of thumbprints in the same small space. No bank owes a service on its own.')
    c.xp('lore',2)
  },1,'The river twins')
  if(!f.tide){
    function send(id,k,n,desc) {
      a(id,'Send '+n+' to '+short[k],desc,()=>{
        v[q]-=n;v[k]+=n
        c.log(desc+' '+targets(f)+'.')
      },0,'Sluice gates',v[q]<n?'Need '+n+' in the '+short[q]:'')
    }
    if(f.wall.includes(2)&&q<2)send('sip',1-q,1,'Children pass the water carefully from hand to hand along the steps.')
    if(q===2){
      send('east',1,7,'You turn a wheel and hear the dry whisper of pots rubbing against one another.')
      send('west',3,5,'A strip of cloth travels the length of the mill race in less than a second.')
      if(built(f,3,2)||has(c,'sailScale')||f.leak)send('drip',0,1,'A crack the length of a finger, draining straight into the harbour.')
      else a('leak','Drill a relief hole','Divert single measures straight to the harbour.',()=>{
        f.leak=true;c.log('You wedge the point in and turn it until a fine spray of hot water comes back in your face.')
      },2,'Sluice gates','',{iron:1})
    }
    if(q===1){
      send('chute',0,2,'The water flows north between the pot houses. Their doors flap open one by one.')
      send('pipe',3,1,'The dividing wall sighs as a length of rusted pipe takes the pressure.')
      if(!f.ot)a('ot','Ask what Ot is making','What the water means for the Queen.',()=>{
        f.ot=true
        c.log('“You’ve never seen a birth? She’s my first. Seven old queens go into a new one, ground up very fine. If the hot water stands four cubits deep she’ll set, just as you see her. Little fists and all.”\n\nOt digs a thumb deep into the baby’s chin. “Three cubits, she’ll take the shape of whoever handles her. I know what I’d choose. I’d like her to be able to smile.”')
      })
      if(built(f,2,1)||c.rank('craft')>=3)send('pump',2,1,'A potter’s bellows pumps against the head of the lake.')
    }
    if(q===3){
      send('race',0,3,'A thousand pulleys turn at once. The picture on the racing belts is of an animal at full gallop.')
      if(complete(f,1)||f.miller)send('bypass',0,1,'You turn the fourth millstone aside. The little pipe below lets out a scalding trickle.')
      else a('miller','Ask the miller about a bypass','Trade a loaf for the plan of the buried channel.',()=>{
        f.miller=true;c.log('“Blow the dust off the millstones. Count to four. Mind, you’ll have to take the weight of the wheel on your back.”')
      },1,'Back channels','',{bread:1})
    }
    if(q===0){
      const failed=[2,1,3,0].find(i=>bad(f,i))
      a('break',failed==null?'Let the flood through':'Test the failing gates',failed==null?
        'Set the water levels permanently. '+(v[1]===4?'The Queen will harden.':'The Queen will remain soft.'):'See what fails. No harm or loss of work.',()=>{
        if(failed!=null) {
          c.log(calamities[failed][+flood(f,failed)]+' You pull on the ring of the bottom step. The whole flood rattles back up the hill like a set of blinds.')
          f.drowned|=1<<failed
          return
        }
        f.tide=true
        c.log('The lake makes a dash for the sea. On the steps you brace yourself against a solid mass of green. A knocking from very far below. The first of a procession of parcel boats is trying to get out of the mud.')
        c.log(v[1]===4?'The Queen opens a pair of quite unalterable eyes. “That is enough water,” she says. It remains the law of this place for two hundred years.':'The Queen smiles. Someone immediately takes hold of the corners of her mouth to straighten them. She bites, to her mother’s delight.')
        legacy(c,1,0);legacy(c,1,1);legacy(c,1,v[3]===3?2:3)
        if(v[1]===4)c.give('hsShard')
        else c.give('hsClay')
        end(c,1,'tide','Carried a lake through a city')
      },1,'The breach')
    }
    if(v[2]!==12)a('drain','Return all water to the lake','Keep discoveries and permanent alterations to gates.',()=>{
      f.flow=[0,0,12,0];c.log('You turn the small clay model of the city upside down over the lake.')
    },0,'Sluice gates')
  } else {
    if(q===2&&!built(f,1,2))a('hearth','Build a boiler','Supply the missing heat for the bathhouse.',()=>{
      c.log('Tin cups go round the steaming room. The salt cutters pat the grit out of their hair.');legacy(c,1,2)
    },2,'After the flood','',{ore:2,oil:1})
    if(q===3&&!built(f,1,3))a('flour','Share the first winter’s bread','Let the mills run through the cold months.',()=>{
      c.log('The millers knead pieces of your loaves into the dough as a pledge of good water.');legacy(c,1,3)
    },2,'After the flood','',built(f,4,3)?{}:{bread:2})
    if(q===0&&!f.boat)a('boats','Open the smallest parcel boat','See what was carried down under the harbour.',()=>{
      f.boat=true
      c.log('A dark little room, full of tin soldiers in straw. The captain has a head made of fur. A slip under his arm says WHEREVER YOU HAVE HAD TO GO, COME BACK IN PEACE.')
      c.give('hsCaptain')
    })
    if(q===1&&!f.firstLaw)a('law','Climb the Queen to hear a petition','Bring Ot’s story to its conclusion.',()=>{
      f.firstLaw=true
      c.log(f.flow[1]===4?'Ot, now as grey as the clay under her nails, is asking for an alteration to the royal hands. “It is very tiring,” she says, “to be held so tight.” There is a sound like a pot falling off a shelf. The Queen has broken off one of her own fingers. She gives it to her mother to keep.':'Her daughter is a different woman on every step. Fair, forgiving, vindictive, bald. Ot comes down the stair with her apron full of the pieces of the girl she can still recognise. “Sometimes I put her together for a day,” she tells you. “We go fishing.”')
      c.xp('heart',2)
    })
  }
}
