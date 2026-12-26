import {has,top,outcome,once,prompt,reveal,award} from './thread.mjs'
import {things} from './noon.mjs'

export const intro='All of Towpath hangs down from the sea by the stems of its lamps. Steps lead up to the undersides of boats. A whale passes overhead with scarcely a hand’s breadth to spare. Lin the postwoman turns her cap back to front to read the route stitched into the lining.'
// The currents share a single rack during a visit. An outer law is as good as
// a local one. Blank cells are empty boats, so every stroke is reversible.
const origin='...B.C..A'
// A parcel stays in Noon's hands until posted. Waking up one layer
// preserves that frame, including its chalk mark. No duplicated objects.
const addresses={wash:[1,'top centre'],yard:[3,'middle left'],cot:[5,'middle right'],office:[7,'bottom centre']}
function parcel(f){
  if(top(f).unloaded)return
  const noon=f.nights.find(v=>v.id==='D')
  if(!noon?.hand)return
  const [name,,dest]=things[noon.hand]
  if(dest===noon.room)return
  const [square,where]=addresses[dest]
  return {noon,name,dest,square,where,stamped:f.postmarks?.includes(noon.hand)}
}
const start=p=>p?'..PB.C..A':origin
const rows=['top','middle','bottom'], columns=['left','centre','right']
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]]
function shift(s,i,forward) {
  const [a,b,d]=lines[i]
  const out=[...s]
  ;[out[a],out[b],out[d]]=forward?[s[d],s[a],s[b]]:[s[b],s[d],s[a]]
  return out.join('')
}
const port=[
  'A  ·  Amber. An invitation to the first dance after the sea goes away. The guest of honour, the old lamplighter, has never had his feet on a floor.',
  'B  ·  Blue. A packet of glass eyes for the harbour wall. In each is a miniature of the sky in good weather.',
  'C  ·  Carmine. A woman’s letter to the woman she will be in thirty years. The writing is very round and careful. The name is Lin.'
]
const aligned=s=>[0,4,8].map((n,i)=>s[n]==='ABC'[i])
const completed=s=>aligned(s).every(Boolean)
const print=s=>[0,3,6].map(i=>[...s.slice(i,i+3)].map(x=>x==='.'?'–':x).join('    ')).join('\n')
export function scene(c) {
  const f=c.f,n=top(f),p=parcel(f),s=n.rack||start(p)
  if(!p&&outcome(f,'R'))return outcome(f,'R')==='send'?'There is a wooden dance floor under the sea. One couple is still going round, leaning a little to allow for the current.':'In the perfectly dry post office three seals in a dish of sand are dreaming of water.'
  if(!p&&f.posted) return 'Two deliveries made. The last boat is waiting outside a little shuttered house with a hatbox on the step. The addressee is here beside you, afraid to go in.'
  if(!f.route)return 'Nine white boats swing on the tide under the glass panes of the sorting rack. Lin is holding her cap out to you.'
  return 'Sorting rack · '+(n.strokes||0)+' strokes\n'+print(s)+'\n\nPut A at top left, B dead centre, C bottom right. Each current wraps at the edge. Three gulls move a row right. Three rains move a column down. Break either to reverse it.'+
    (p?'\n\nP · '+p.name+' to '+p.where+(p.stamped?' · pin collected.':'. Send it separately or line up all four at once for a door pin.'):completed(s)?' All boats are home. Send them now.':'')+(f.learntWake&&!f.posted?'\nFrom the start — bottom right, right down, middle right, left down.':'')
}
export function actions(c,add) {
  const {f}=c,n=top(f),p=parcel(f),s=n.rack||start(p)
  const ask=once(c,add,'Lin’s round'), doIt=prompt(add,'The sorting rack')
  ask('pen','Ask why Towpath is upside down','“Did you never have that? When the sea came in and your mother told you it was the sky to save you being frightened? I got it that way round so early I’ve never been able to shift it.” Lin nods towards the whale. “It’s a clear day. You can see for miles up there.”')
  ask('touch','Feel along the keel of the whale','A single ivory nail holds the whale up. The head is engraved with a little picture of five people in four beds, with the fifth person moving fast between them. You can feel the bruising on the great animal where the cap of the nail presses.')
  if(has(f,'T')&&f.touch&&!f.gifts.R)doIt('peel','Eat the nail','Everything is food. Free the whale.',()=>{
    reveal(c,'R','Like the first bite of a winter apple. As the whale comes away she turns a slow half circle. In the grave hollow of her belly four children have made a bed for the little sister they’re trying to dream. A blanket, a buttercup, a hot brick for her feet. No sooner have they left than a fifth hand comes wandering out and gathers in the flower. You know the child’s delight in finding a thing the right size for her hand.')
  })
  if(!f.gifts.R&&f.touch&&!has(f,'T')) ask('ivory','Test the nail with your teeth','It might come out if Everything were food. Think about a tooth three times. Lin is sure the animal wants down.',{hours:0})
  if(!p&&outcome(f,'R')) {
    ask('linAfter','Ask what happened to the other post','“When the waters went back down they left a tide mark on everything in Towpath. If it’s above the mark we charge land rates and if it’s below we charge sea. Some people have made a good living altering the height of letter boxes.”')
    return
  }
  if(!f.posted||p) {
    ask('route','Read the cap','“Every boat left in this post office has a letter or a hole in it,” Lin says. “Shift a whole column down on the rain and the bottom boat comes out at the top. Get a gull to tow a row to the right and it comes round at the left. Three of an image will do it. Keep shifting till you’ve got all three letters at their stops at once.”')
    if(!f.route)return
    if(p&&f.posted)doIt('unload','Leave the parcel with Noon','Continue Lin’s story. Try the post again on another visit.',()=>{
      n.unloaded=true
      c.log('Lin crosses out the address. “Well, we’ll always be passing.”')
    })
    ask('manifest','Read the waybills',port.join('\n\n'))
    if(!completed(s)&&(c.trait('focus')>=2||c.rank('lore')>=3||c.trait('sail')>=2)) {
      const goal='A...B...C'
      const target=[0,4,8].find(j=>goal[j]!==s[j])
      const src=s.indexOf(goal[target])
      doIt('tow','Tow boat '+s[src]+' across the shallows','Swap it with the boat on its mark in one stroke. Requires a steady eye or knowledge of the tide.',()=>{
        const out=[...s];out[src]=s[target];out[target]=s[src]
        n.rack=out.join('');n.strokes=(n.strokes||0)+1
        c.log('In the thin line between two incoming waves you see a little strip of sand. Lin throws you a loop and together you haul the two boats across.')
      })
    }
    ask('learntWake','Study yesterday’s wake','The four brightest lines through the weed give you Lin’s route. Bottom row right. Right column down. Middle row right. Left column down. Always working from the opening rack. A gull and rain in different layers would let you do it without stopping for breath.')
    if(p&&s[p.square]==='P')doIt('parcel','Post the '+p.name+' to Chance House','Move to the delivery room in Noon’s dream. Wake one layer at a time to get back.',()=>{
      p.noon.room=p.dest
      n.rack=s.replace('P','.')
      c.log(p.noon.hand==='child'?'“Can I put the stamp on myself?” She wants it on her forehead. As the boat sets off for the rent office she leans over to admire herself in the water.':'Lin puts the '+p.name+' on the scales. “With the bearer, then.” For a moment your other body is very light. It arrives at the right door with both hands full.')
      if(completed(s)&&!p.stamped){
        ;(f.postmarks??=[]).push(p.noon.hand)
        c.give('dmHinge')
        c.log('Four boats abreast. Lin uncouples them and lets you keep the pin.')
      }
      c.log('Wake back to Noon to finish the delivery.')
    })
    if(!f.posted&&completed(s))doIt('dispatch','Send out all three letters','See who comes to the last door.',()=>{
      f.posted=true
      if(n.strokes<=4)c.mark('tidy','Cleared the sorting rack in four strokes or fewer')
      c.log('The line of lamps goes out one at a time as the lamplighter sets off for the dance. A great amber eye in the harbour wall opens onto a sky a little bluer than heaven. The last boat runs straight up to a familiar door. Lin crooks her finger through the string of the hatbox. “I lived here with my girl when she was very small.”')
    })
    for(const [k,list,from,a,b] of [['G',rows,0,'right','left'],['R',columns,3,'down','up']]){
      for(const forward of [true,false]) {
        if(!has(f,forward?k:k.toLowerCase()))continue
        for(const [i,place] of list.entries()) {
          const j=i+from, next=shift(s,j,forward)
          if(next===s)continue
          const dir=forward?a:b
          const spots=aligned(next).filter(Boolean).length
          add('move'+j+(forward?'a':'b'),'Move '+place+(from?' column ':' row ')+dir,{group:'Current · '+dir,hours:0,hint:spots+' of 3 letters will be home.'},()=>{
            n.rack=next;n.strokes=(n.strokes||0)+1
            c.log((from?'Rain walks down the line on its long legs.':'A gull takes the painter in its beak and pulls.')+(completed(next)?' Three little bells ring under the water.':' The boats change places with scarcely a sound.'))
          })
        }
      }
    }
    if(n.strokes) doIt('empty','Return the boats to their starting places','Clear this attempt.',()=>{
      n.rack=start(p);n.strokes=0;c.log('Lin tilts the rack and the boats pour back upstream.')
    })
    return
  }
  ask('carmine','Have Lin read the letter','“Dear Lin. By the time you get this Sal will be old enough to see it. Tell her about the baby and the letters. Teach her to swim before you borrow the boat. If she is small for her age like we were, let her stand up high to post a letter herself. All love from your younger self.”\n\nLin looks at the piece of paper for some time. “She’s grown a lot since I sent that. She has a little printing press on the Lettered Coast. She thinks her brother’s still alive.”')
  if(!f.carmine)return
  ask('infant','Ask about Sal’s brother','“He lived long enough for her to get used to him. We went up in the boat to get him baptised. He died at the baths and on the walk back someone suggested I tell her he’d gone to sea.” Lin leans over and inspects the hatbox. “I wrote to her from him for thirty years. I made him a botanist. It was the sort of career I fancied for him.”')
  if(!f.infant)return
  ask('bundle','Look inside the hatbox','Over two hundred letters tied up with worn green silk. The drawings are remarkable. Fruits that float by means of little air bladders. An orchard whose trees link arms at night. “We both liked getting them,” Lin says unexpectedly. “She wrote most of these ones.”')
  if(!f.bundle)return
  doIt('send','Open the door and go in with her','Lin will take the letters and the truth to Sal on the Lettered Coast.',()=>award(c,'R','send','You go in. The rocking chair is still rocking. You hear Lin give a short, nervous laugh at something the empty room has said. Then, speaking to a child too small to reach the letter box, she begins to tell the truth.'))
  doIt('seal','Put the hatbox on the outgoing boat','Lin will write a last letter from the botanist. The correspondence goes into print.',()=>award(c,'R','seal','You hold the boat level while Lin settles the box where the spray won’t reach it. The last flower the botanist sends home is a little thing that grows on other people’s tombs. For the illustration he has done his best to get all the names right.'))
}
