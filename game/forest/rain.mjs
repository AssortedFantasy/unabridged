// The rafts are tied at six piers round a 17-mark backwater. An exactly
// closed circuit brings back the entire tow. No timers outside this loop.
import {river,amounts} from './river.mjs'
const piers=[
  [2,'the twins','Two old women on a plank are still playing dominoes. They refuse to lose the game over a little flood.','forestSeed',3],
  [5,'the tea shop','A jasmine smell and a cry from a back window. You make fast to the chimney.','herb',4],
  [6,'the public bath','Three swimmers get out and walk along the tightrope to your boat in nothing but their hats.','cloth',2],
  [9,'the granary','A shudder as the weight of an entire winter’s rice comes on the line.','bread',5],
  [11,'the lantern weaver','The weaver of lanterns has tied a small yellow light to every single strand of his net.','oil',3],
  [14,'the diving school','The school comes out of the water upside down. Everyone inside is perfectly all right.','forestPith',2]
]
const berth=i=>piers.find(([x])=>x===i)
const range=f=>7+2*Number(f.fate==='ship')
const home=(f,j)=>!j||f.fate==='pier'&&(j===16||j===1)
const count=f=>f.safe?.length||0
export function skyScene(c){
  const f=c.f,t=f.boat
  if(t){
    const targets=piers.map(([x,name])=>x+' '+name+(t.load.includes(x)?' ✓':'')).join(' · ')
    return 'Mark '+t.pos+' of 17 · '+t.left+' strokes left · '+t.load.length+' in tow. '+amounts(f)+'.\n\n'+targets+'\n\nMove by the flow of one branch. Land exactly at 0'+(f.fate==='pier'?' (or 16 or 1)':'')+' to keep the tow. Pass 16 to come around. An exhausted crew lets the houses drift back. Change flows at Bell between journeys.'
  }
  const quay=f.fate==='ship'?(f.lele?'Lele has put a chair on the prow of the Good November. Anyone who wants a turn at the wheel must first have a haircut.':'The Good November rides high on her marks. The harbourmaster keeps a chart of the bubbles rising from your air trees.'):
    f.fate==='pier'?'A pair of boys are racing the passenger car to Bell. From above you can see their feet beating faster and faster.':
    'The harbourmaster points through the water. “See that wreck at Keel? We’ve lost our only deep-water boat. Tie the windlass and the paddle wheel to her if you can.”'
  const captain=f.log&&!f.lele?' “Find Lele and tell her to come home.” Look for her at Fan.':f.lele&&f.fate!=='ship'?' An older woman in a yellow coat demonstrates the belly flop from a third-storey window.':''
  const houses=count(f)===6?'All six outlying houses have come home.':'Six houses broke loose in the flood. Brought home · '+(f.safe?.map(i=>berth(i)[1]).join(', ')||'none')+'.'
  const course=f.perfect?'':('\n\nThe backwater · '+amounts(f)+' · '+range(f)+' strokes. Moorings 2, 5, 6, 9, 11, 14. Home '+(f.fate==='pier'?'16, 0 or 1.':'0.'))
  return quay+captain+' '+houses+course
}
function finish(c){
  const f=c.f,t=f.boat
  const fresh=t.load.filter(j=>!f.safe.includes(j))
  for(const j of fresh){
    const [,, ,item,q]=berth(j)
    f.safe.push(j)
    c.give(item,q)
  }
  c.log(fresh.length?'The windows come on one by one. Your passengers unload '+fresh.map(j=>{const [,,,item,q]=berth(j);return q+' × '+c.item(item).name}).join(', ')+'.':'A surly keeper waves you through the dock.')
  if(f.safe.length===6&&!f.rescue){
    f.rescue=true
    c.mark('rescue','Towed a scattered town back together')
    c.give('coin',18)
    c.xp('heart',3)
    c.log('The two old women finish their game. A little boy runs all the way across town without getting his feet wet. The town gives you eighteen coin and free passage down in the rain.')
  }
  if(t.load.length===6&&!f.perfect){
    f.perfect=true
    c.mark('circuit','Brought six houses round the backwater in one tow')
    c.give('forestPearl',3)
    c.log('Every pontoon in the backwater moving together. A white wake runs perfectly round the world. You scoop up three pearls where it breaks against the dock.')
  }
  f.boat=null
}
export function sailing(c,add){
  const f=c.f,t=f.boat,group='The backwater'
  if(!t){
    if(!f.perfect)add('launch',f.rescue?'Try the six-house procession':f.fate==='ship'?'Take the Good November after the houses':'Take a towboat after the houses',{group,
      hint:range(f)+' strokes to return to '+(f.fate==='pier'?'16, 0 or 1':'0')+'. Touch a house to take it in tow. Bring back as many as you can.'},()=>{
      f.safe??=[]
      f.boat={pos:0,load:[],left:range(f),rudder:!!f.lele,back:true}
      c.log((f.fate==='ship'?'The Good November works her wheel free of the mud. Two strokes saved before you even get to the backwater.':'The entire backwater runs in a circle. The harbourmaster lends you three sets of oars, cut from different arms of the climbing river.')+(f.safe.length?' For the procession, returning households send their rafts back out, this time with dancing children on them.':''))
    })
    if(f.rescue)for(const id of ['jade','orchard','woods'])add('rain'+id,'Come down in rain at '+c.place(id).name,{group,hours:2,hint:'One way. Return through Jade.'},()=>{
      c.move(id)
      c.log('You put on a waterproof hat and step under a spout. The whole sky turns grey. Out you come with a handful of very small fish.')
      c.give('fish')
    })
    return
  }
  add('abandon','Return without a tow',{hours:0,group,hint:'Houses already safe from previous trips stay safe.'},()=>{
    f.boat=null
    c.log('You set the tow free and raise a small green sail to get back.')
  })
  const moves=new Set(river(f).flow.slice(3))
  moves.delete(0)
  const stroke=(q,label,ability)=>{
    const j=(t.pos+q+17)%17
    const p=berth(j),end=home(f,j)
    const msg=end?'Home with all on board.':t.left===1?'Out of strokes. Tow lost.':p&&!t.load.includes(j)?'Take '+p[1]+' in tow.':'Open water.'
    add('stroke'+(q<0?'b':'f')+Math.abs(q),label+' → '+j,{group:q<0?'Back water':group,hint:msg},()=>{
      t.pos=j
      t.left--
      if(ability)t[ability]=false
      if(end)return finish(c)
      if(!t.left){
        f.boat=null
        c.log('The current catches you with no stroke left. The tow slips. Next time the harbourmaster promises to lend you the same oars and a different crew.')
      }else if(p&&!t.load.includes(j)){
        t.load.push(j)
        c.log(p[2])
      }else c.log('All together now. The boat comes level with mark '+j+'.')
    })
  }
  for(const q of moves){
    stroke(q,'Pull '+q)
    if(t.back)stroke(-q,'Reverse once · '+q,'back')
  }
  if(t.rudder&&!moves.has(1))stroke(1,'Lele steers one mark','rudder')
}
export function glider(c,add){
  const f=c.f
  if(f.log&&!f.lele)add('pardon','Tell Lele the town wants her back',{group:'Good November',disabled:f.cross?'':'Speak with the people at Sun first.',hint:'Return with her to Sun. She can steer one short stroke per voyage.'},()=>{
    f.lele=true
    c.give('forestRudder')
    c.mark('glider','Carried a pardon to the woman who let out a sea')
    c.move('forestSun')
    c.log('She takes a long time doing up the buttons of her coat. “I kept thinking how disappointed they’d be. Losing the ship. Then I looked down. A river as wide as a road, full of little black heads. All those people on the other side.”\n\nShe straps you to her back. At the very top of the flight you can see the hump of the sea. It has no shore at all.')
  })
}
