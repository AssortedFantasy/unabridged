import {wards} from './linen.mjs'
import {coords} from './folds.mjs'
import {bless,gods} from './vows.mjs'

// Three shifts per ward, in order Dawn, Noon, Night. Within a ward
// neighbours share a stair, even between banks. Outside it use a shift road.
const ward=k=>Math.floor(k/3)
export const house=k=>wards[ward(k)].people[k%3]
const bank=(l,k)=>l.town[ward(k)][k%3]
const shift=k=>['Dawn','Noon','Night'][k%3]
const address=(l,k)=>house(k)+' ('+coords(bank(l,k))+' · '+shift(k)+')'
const streets=Array.from({length:18},(_,i)=>i)
const may=(l,a,b)=>ward(a)===ward(b)||a%3===b%3&&bank(l,a)===bank(l,b)
const windows=[
  'A slate propped up in front of a fish. Every so often it gets the answer and the master, in high good humour, taps the side of the bowl with his ring.',
  'The new ice is stamped with a picture of a mountain. A man with a fine plane is shaving off the peak to put in a girl’s drink.',
  'An old woman has shut up the front of the shop to sell fish through the back at much lower prices. She claims not to be in the least related to the woman round the front.',
  'Two small men in large hats go up and down among the geese. They are taking a census. No goose, so far, has admitted to living here.',
  'Children hold a little parcel to the window. The string begins to move between their hands. Below, a child walks home at the pace of a kite.',
  'They have filled a cracked bell with soil. Somebody has planted an entire onion in it, with the root up. It is doing very well.',
  'At the shop door six identical blue plates cool on a board. The painter has left his thumbprint on each patch of white sky. Six little clouds the colour of flesh.',
  'Half a dozen men with their beards tied up in knots are conducting a vigorous argument about drainage. A towel goes by at head height.',
  'There is a black boot on every peg and behind each boot a smaller black boot. The children sleep in the cart on the theory that you can lose half a street getting them dressed.',
  'A bullock is gently encouraged to try an apple. The man puts it out on the end of a fork and makes the sound of another bullock enjoying an apple.',
  'When the cloud goes over, the pan with the weights in it rises. The man in charge listens to a long and vehement complaint about the poor light.',
  'At the far end a boy sleeps in a hollow in the straw. The straw, when it stirs, is the great fair tail of the ox standing over him.',
  'A man is trying to get his arm out of a sleeve. Three women, who two minutes ago were strangers to one another, are giving it their full attention.',
  'The clerk says “Order.” It comes back very softly, with quite a different meaning. Somebody in the visitors’ bench asks for a small beer.',
  'A low murmur. In the window above you two hands are turning the pages of a storybook, a large hand forward and a small one back.',
  'A little cloud of white thread goes up from the stalls. When it settles half the ladies in the square have their pockets sewn shut.',
  'The porter is taking the names of the wedding guests and weighing them against the presents. Somebody has had the presence of mind to bring a large stone.',
  'The curtains are shut. From under the bed comes the quiet clicking sound of a child trying on a pair of grown shoes.'
]
const errands=[
  {name:'A cold supper',from:0,to:2,max:3,needs:[1],
    goal:'Take a fish from school through the Ice Room to Molly’s. Three stops.',
    start:'“A very bright scholar,” says the teacher, putting the fish into your hands. “Grieves me to part with him.” The scholar opens a repeated round mouth at the word ice.',
    end:'You get there just as the pan comes off the stove. The fish sits down at the counter and orders a plain supper of worms and potato. “Went to school with her sister,” he explains through a mouthful. He leaves the ice for you.',
    item:'shIce',title:'Delivered a scholar to supper'},
  {name:'Bells for the living',from:3,to:5,max:5,needs:[0],
    goal:'Take the geese through the Fish School to the Bell Tent. Use no more than one stair between shifts.',
    start:'The geese come out single file. The last goose keeps a little distance from the others. If you turn off too often you will lose her.',
    end:'The sound is like a man blowing across the top of a bottle. The last goose lays her long head on the empty bell rope. You are reminded of the way someone you love will still put out a hand for the railing long after they’ve had to take the stair out.',
    item:'shGander',title:'Brought the last goose to the bells'},
  {name:'The committee sits',from:7,to:6,max:8,needs:[8,1],
    goal:'Visit the Fire Station, then the Ice Room. No Dawn building before the ice. Finish at Enamel Works.',
    start:'A procession of pink old men outside the baths, each in a towel, each carrying a hot brick. It is time to find out who has been stealing the heat out of the water.',
    end:'The answer is the painter. His mother is ninety years old, the rooms over the works are cold, the price of a sack of wood goes up every month. The men put the bricks down one by one round her bed. Then they go home and turn up the fire under the bath.',
    item:'shTile',title:'Carried a little heat upstairs'},
  {name:'Six a.m.',from:9,to:11,max:10,needs:[0,3,6,12,15],
    goal:'Collect a morning at all six Dawn buildings. Finish at the Stable.',
    start:'The ox has had one day off in his life. Today he wants six. A girl with mud up to the knees gives you a bucket for them. “In case it’s wet.”',
    end:'A fine morning. A sad one. A busy one. A morning before a journey. A morning when the person you love calls your name in a voice blurred with sleep. A perfectly ordinary morning. He takes that one first.',
    item:'shPail',title:'Bought a week of mornings'},
  {name:'A word in private',from:14,to:13,max:8,needs:[12],
    goal:'Take a petition through the Linseed Mill to Echo Court. Have it heard on both banks.',
    start:'There is somebody standing on the end of your thumb. “I’d like to put in a word about the murderer,” says the creature. “Who, for what it’s worth, had a mother too.”',
    end:'The clerk has to get his glass out. The petition in full: I HAVE HER SHOES. SHE HAD SIX FEET. I WOULD LIKE THEM BURIED ALL TOGETHER.\n\nThe usher makes a hole in the soft white sand and covers it with the pad of his thumb. On the place the ink of his print lasts for a very long time.',
    item:'shGlass',title:'Attended the burial of six shoes'},
  {name:'The very long veil',from:15,to:17,max:18,needs:streets.slice(0,15).concat(16),
    goal:'Walk every address from Lace Market to Bridal Chamber. Eighteen stops, no repeats.',
    start:'There is no end to the bride’s veil. It starts in the cot she slept in as a baby and runs through every street in which she ever lived, ending, it is hoped, where her wife is waiting with a pair of good scissors.',
    end:'Someone opens the door a little way. “Oh thank God,” says a voice. Snip. The weight of the cloth leaves your hands. From every house in the city, out of the highest window, a little flag goes up for the people who hereafter will be allowed to shut the door.',
    item:'shVeil',title:'Ran a veil through every street'}
]
export const streetGifts={
  shIce:{name:'School ice',tags:'ice crystal',desc:'A peak in a box. Keeps a sprat for the cat at the Broad Lip. The kitchens will pack it for you before every voyage.'},
  shGander:{name:'Last goose quill',slot:'tool',tags:'feather tool',traits:{speech:1,focus:2},desc:'The point is soft enough to take dictation on an egg.'},
  shTile:{name:'The hot brick',slot:'offhand',tags:'ceramic brick',traits:{warmth:3,fire:2},desc:'The committee of the baths will never miss it. Stands in for Heat at the boatbuilder’s oven of Small Portions.'},
  shPail:{name:'Pail of good mornings',slot:'offhand',tags:'vessel',traits:{vigor:6,haul:2},desc:'Dip a finger in and a day breaks somewhere.'},
  shGlass:{name:'The usher’s glass',slot:'tool',tags:'glass tool',traits:{sight:3,lore:1},desc:'At this scale every letter of the law looks hand drawn.'},
  shVeil:{name:'Veil of the Second City',slot:'back',tags:'lace silk cloth',traits:{heart:2,stealth:3},desc:'There are eighteen ways to pin the train. Every one has its own ladies’ committee.'}
}
const crossed=(l,path)=>new Set(path.map(k=>bank(l,k))).size>1
function issue(l,i,path){
  const e=errands[i]
  if(i===1&&path.filter((v,j)=>j&&path[j-1]%3!==v%3).length>1)return 'Only one change of shift.'
  if(i===2&&path.at(-1)%3===0&&!path.includes(1))return 'No Dawn before the ice.'
  if(i===2&&path.at(-1)===1&&!path.includes(8))return 'Fire Station first.'
  if(path.at(-1)===e.to){
    if(e.needs.some(k=>!path.includes(k)))return 'Still have calls to make.'
    if(i===4&&!crossed(l,path))return 'Visit both banks.'
  }
  return ''
}
function reach(c,l,i){
  const a=l.walk.path.at(-1)
  if(may(l,a,i))return true
  return l.walk.ferry&&!l.walk.used&&a%3===i%3
}
export function streetScene(c){
  const l=c.f.linen,w=l.walk
  if(!w)return 'Walk an errand to collect an ordinary day for a boy too big to go out. Within a ward take a stair to either other building. Between wards use the same shift on the same bank. No repeats.\n\n'+l.walks.length+'/6 errands · '+l.pages.length+'/18 windows seen. Bring Lem three errands and all six wards.'
  const e=errands[w.i],seen=w.path
  const left=e.needs.filter(k=>!seen.includes(k))
  return address(l,seen.at(-1))+' · '+seen.length+'/'+e.max+' stops. '+e.goal+
    '\n\n'+(left.length?'Still to visit: '+left.map(k=>address(l,k)).join(', ')+'. ':'')+'Finish at '+address(l,e.to)+'.'+(w.i===4&&crossed(l,seen)?' Both banks heard.':'')+
    (w.ferry&&!w.used?' Sweeting can carry you across banks on the same shift once.':'')+
    '\n\n'+seen.map(house).join(' → ')
}
function finishWalk(c,add,l,w,e){
  add('errandfinish','Complete '+e.name,{hint:'Receive '+streetGifts[e.item].name+'. Restore 4 devotion to '+gods[wards[w.i].god].name+'.'},()=>{
    const k=wards[w.i].god
    bless(c,4,k);l.walks.push(w.i)
    l.pages=[...new Set([...l.pages,...w.path])]
    l.walk=null;c.give(e.item);c.xp(gods[k].skill,2)
    c.mark('errand'+w.i,e.title)
    c.log(e.end+'\n\nIn the street a small figure with very large feet has been watching. As you turn he passes through a wall.')
    if(w.i===4&&c.done('shrine:ear'))c.log('The coroner from the Tenant’s Ear is waiting for you at the gate. She signs a question you don’t understand, smiles and holds out a tiny black armband for your thumb.')
  })
}
export function streetsActions(c,add){
  const l=c.f.linen,w=l.walk
  add('stitches','Climb up to the Back Wash',{hours:0,hint:'Your current walk will wait.'},()=>{
    c.move('shLaundry');c.log('One stitch, another, and you are up above the market.')
  })
  add('streetmap','Read the shift timetable',{hours:0,hint:'See all the buildings on each road. Stairs stay within one ward.'},()=>{
    const live=streets.filter(k=>l.town[ward(k)])
    const lines=['Dawn','Noon','Night'].flatMap((name,j)=>[-1,-2].flatMap(side=>{
      const on=live.filter(k=>k%3===j&&bank(l,k)===side)
      if(!on.length)return []
      return [name+' · '+coords(side)+' — '+on.map(k=>house(k)+(w?.path.includes(k)?' ✓':'')).join(', ')]
    }))
    c.log(lines.join('\n')+'\n\nStairs within each ward\n'+wards.flatMap((row,i)=>l.town[i]?[row.people.join(' / ')]:[]).join('\n'))
  })
  if(!w){
    for(const [i,e] of errands.entries()){
      if(l.walks.includes(i))continue
      const missing=[...new Set([e.from,...e.needs,e.to].map(ward))].filter(j=>!l.town[j])
      add('errand'+i,e.name,{group:'Errands',hint:e.goal,hours:0,disabled:missing.length?'Lift '+missing.map(j=>wards[j].title).join(', ')+'.':''},()=>{
        l.walk={i,path:[e.from],ferry:c.done('gospel:hare'),used:0}
        c.log(e.start+'\n\n'+windows[e.from])
      })
    }
    return
  }
  const e=errands[w.i],last=w.path.at(-1)
  if(last===e.to)finishWalk(c,add,l,w,e)
  else if(w.path.length<e.max)for(const k of streets){
    if(!l.town[ward(k)]||w.path.includes(k)||!reach(c,l,k))continue
    const ferry=!may(l,last,k)
    add('street'+k,(ferry?'Ferry to ':'To ')+house(k),{group:'Streets',hours:0,hint:wards[ward(k)].title+' · '+shift(k)+' · '+coords(bank(l,k)),disabled:issue(l,w.i,[...w.path,k])},()=>{
      w.path.push(k)
      if(ferry)w.used=w.path.length
      c.log((ferry?'For a few feet the sheet is wet with milk. A pale fin bears you up.\n\n':'')+windows[k])
    })
  }
  if(w.path.length>1)add('backstep','Retrace one step',{hours:0},()=>{
    if(w.used===w.path.length)w.used=0
    w.path.pop();c.log('You retrace your steps to '+house(w.path.at(-1))+'.')
  })
  add('stopwalk','Put the errand aside',{hours:0,hint:'Reset this walk to the start. You can rehouse buildings again.'},()=>{
    l.walk=null;c.log('You leave a note on the door. Somebody on the other side begins to play the piano.')
  })
}
