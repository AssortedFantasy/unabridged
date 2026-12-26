import {who,names,near,keys} from './plan.mjs'

// A single shared night opens a door. The project on that door can later be changed.
// Check physical proximity, not which source won the rest/work calculation.
// A fitted bed or a second friend must never lock a story out.
export const doors={
  hn:['The chipped tooth',
    'Hall has been correcting the spelling of the dead. Nance thinks he should leave the stones as he finds them. “Would you fix that chip in my front tooth? Even if I told you I earned it?”',
    'Make a second impression on paper','Save the stories behind the mistakes',
    'The family ask for fourteen copies. On the fifteenth, upside down at the foot of the sheet, Hall signs his name for the first time.',
    'Nance loses an evening to the story of a man called HEN. “So why did they leave off the RY?” “They didn’t. He was a hen.”'],
  ht:['Stable practice',
    'There is a steady knocking in Tob’s room. A fist the other side returns each knock immediately, exact as a shoe on cobbles. Hall has got the hang of a trot.',
    'Distil spruce for Hall’s saws','Teach him to do a canter',
    'After twelve hours at the shoulders of a black pine, Hall can still open and close his fingers. Tob pours the last of the rub into his own boots.',
    'A young groom from down the valley joins in through the open window. They get six abreast on the turn.'],
  hm:['Offcuts',
    'Midge has found the little drawer where Hall puts the nails that come out of coffins. It is a very good grade of iron. It is a very full drawer.',
    'Set a price on old metal','Bury the drawer for a night',
    'The next of kin scrap bitterly over four bent nails. Midge brings her scales into the passage. Everyone goes home with an equal weight of wire.',
    'In the morning the dog has dug the drawer up again. Hall, who was frightened of what might be in it, laughs so hard that he strains something.'],
  ch:['The cold frame',
    'There is a sapling growing through the boards between them. “A pear, I think,” says Cherry. Hall has already laid out the cut for a rake handle.',
    'Coppice the little tree','Train the branches up the bedposts',
    'Cherry holds out her hand. She has sap on it and the start of a blister. “I want the first handle. My reach is longer than you think.”',
    'Four white flowers on Hall’s side, a nest of emerald chafers on hers. They begin to measure the height of spring.'],
  fh:['The patron',
    'Fair is taking down a plaster cast of his chest for a victory loaf. Hall remarks, a little too casually, that he used to model for the saints.',
    'Commission a run of holy buns','Set the two old champions to compare scars',
    'A nun buys a dozen. When she reaches the road she snaps off a handsome leg and eats it with her eyes shut.',
    'There is so much competitive undressing that the two men have to call you to help get the sleeves the right way round again.'],
  nt:['Scent of an audience',
    'Nance wants a perfume to go on the handbills. “Something to suggest a packed hall. People craning their necks to get in.” Tob says he can do sweat.',
    'Print a trial run in scented oil','Rehearse the sound of a crowd',
    'Rain brings out the second scent. Nance is halfway up the stile before she recognises the hot metal smell of a fresh ticket.',
    'They hum and rustle their clothes and, by degrees, both fall asleep. You have never heard an audience so reluctant to go home.'],
  mn:['A useful scandal',
    'A box of badly cast type has turned up. Every time Nance tries to print a capital I, it comes out as an extremely clear picture of the head of the toll office without his trousers.',
    'Melt down half and keep half','Work out who did it',
    'By the fourth order for wedding invitations, Midge is having to cast more of the faulty sorts.',
    'The trail ends at a little desk in the toll office. The man himself has a lisp. Nobody ever heard him say “I” quite right.'],
  cn:['Erratum',
    'Cherry points out, very quietly, that the hand in Nance’s cheap guide to setting bones has six fingers. Nance holds up her own hand. Cherry apologises.',
    'Draw new plates for the surgical college','Give each other a manicure',
    'When Cherry sees the plates she asks for an extra copy for the nursery. “It’s my hand. Nobody’s drawn my hand before.”',
    'Each nail comes out a different colour. The sixth is the soft blue of a wood pigeon’s egg.'],
  fn:['The bakehouse tenor',
    'Nobody believes Fair can sing. Nance has heard him through the wall. “Two octaves. No sense of time. Voice like a river going over the weir.”',
    'Sell the morning songs in penny sheets','Teach him to count a bar',
    'There is a queue outside for the second verse. Fair is having trouble finding a rhyme for cob.',
    'For weeks they count the bars aloud at breakfast. You catch yourself waiting for four before taking a bite.'],
  mt:['The dog’s name',
    'Tob calls the dog Trooper. Midge calls the dog Landlord. Both claim he answers. The dog is making short work of a slice of tongue.',
    'Send him to fetch things between shops','Find out what the dog calls them',
    'He can carry screws, bottles and all but the hottest rivets. Neither of them has worked out where he puts them.',
    'A short yelp for Tob. For Midge a low, sustained sound that she says means “mother” and Tob says means “cheese”.'],
  ct:['Whose garden',
    'Tob has been saving the seeds of Cherry’s night stocks and sowing them in other people’s gardens. “They don’t know they need it,” he says. “Wait till they get home tonight.”',
    'Set aside a bed for perfume','Take a walk round the neighbourhood',
    'The first bottle smells of coming home in time to see a light go on upstairs.',
    'Someone has set out windfall apples for them, each with a neat little bite in it. “High praise,” says Cherry, selecting one.'],
  ft:['Second helpings',
    'Tob finds a small loaf on the windowsill each morning. He has been putting it back on Fair’s side. The bread is getting remarkably hard.',
    'Try a batch of ships’ biscuit','Sit down together for the first slice',
    'It takes a full watch in a mug of hot tea to soften. Fair goes down to the river to find a captain with good teeth.',
    '“It’s just that feeding a man feels rather like giving him orders,” Tob says. Fair lets him cut the bread.'],
  cm:['The copper beech',
    'Cherry is offended by the copper leaves Midge has fixed to the sick tree. Over supper it comes out that she climbed all the way up to check the new growth.',
    'Order labels for the orchard','Go up the tree together',
    'The names stand bright all winter. You find the little dog has one of his own. Pyrus scelerata. The wicked pear.',
    'An hour later they come down, breathless, in the wrong boots. The tree will live, says Cherry.'],
  cf:['An old wound',
    'Cherry is the one who stitched the ear back on Fair’s old opponent. She would like him to know this was particularly difficult with the patient still wearing the belt.',
    'Teach sutures with a round of dough','Send a joint letter of apology',
    'They bake the practice loaves. Each contains a single red thread. By the third lesson Fair can make the seam disappear.',
    'The reply comes in a barrel of pickled onions. A very neat drawing of a particular thumb, pointing up.'],
  fm:['The little oven',
    'The dog has a small stove of his own. Midge says it is to teach him to be self sufficient. Fair has seen the paw marks on his own breadboard.',
    'Cast a shallow pan with a long handle','Set an extra place for the dog',
    'Whatever else you can say about him, the dog can turn out an excellent pancake.',
    'The dog prefers his bowl on the floor. Neither Fair nor Midge has the heart to move back up to the table.']
}
export const paired=f=>Object.values(f.pairs).filter(v=>v!=='open').length
function sharing(f,[a,b],v){
  return v==='care'?near(f.map,a,b):v==='trade'&&
    (near(f.map,a,b.toUpperCase())||near(f.map,b,a.toUpperCase()))
}
const next=(f,id,v)=>sharing(f,id,v)?'Spend a day at home to see what happens.':
  v==='care'?'Spend a day with their beds together.':'Spend a day with either bed beside the other’s workshop.'
export function meetings(c,r,lines){
  const f=c.f
  for(const [id,[title,,, ,trade,care]] of Object.entries(doors)){
    const [a,b]=id
    if(!r[a]||!r[b])continue
    if(!f.pairs[id]&&near(f.map,a,b)){
      f.pairs[id]='open'
      lines.push(names[a]+' and '+names[b]+' have been up talking. See Neighbours · '+title+'.')
    }else if(!f.used.includes(id)&&sharing(f,id,f.pairs[id])){
      lines.push(title+' · '+(f.pairs[id]==='care'?care:trade))
      f.used.push(id)
    }
  }
}
export function neighbourText(f){
  if(f.pair){
    const [a,b]=f.pair,d=doors[f.pair],v=f.pairs[f.pair]
    const follow=v==='open'?'':f.used.includes(f.pair)?d[v==='care'?5:4]:next(f,f.pair,v)
    return names[a]+' and '+names[b]+' · '+d[0]+'\n\n'+d[1]+(follow?'\n\n'+follow:'')+'\n\nTrade lets either work beside the other’s workshop ('+who[a].shop+' or '+who[b].shop+'). Care gives both rest when their beds touch. You can change this later.'
  }
  const pending=Object.values(f.pairs).filter(v=>v==='open').length
  const missing=keys.filter(k=>f.inn.includes(k)).flatMap(k=>keys.filter(v=>v>k&&f.inn.includes(v)&&!f.pairs[k+v]).map(v=>names[k]+' + '+names[v]))
  return 'Give two residents adjoining bedrooms for a day to hear their story. '+paired(f)+' arrangements · '+pending+' new.\n\n'+(missing.length?'Still to meet · '+missing.join(', '):'Everyone here has met.')
}
export function neighbours(c,add){
  const f=c.f
  if(!f.pair){
    for(const [id,v] of Object.entries(f.pairs)){
      const [a,b]=id
      add('pair'+id,names[a]+' + '+names[b]+' · '+doors[id][0],{hours:0,group:v==='open'?'New stories':v==='trade'?'Shared work':'Care',
        hint:v!=='open'&&!f.used.includes(id)?next(f,id,v):''},()=>{
        f.pair=id;c.log('Through the dividing wall you hear '+names[a]+' and '+names[b]+'.')
      })
    }
    return
  }
  const id=f.pair,[a,b]=id,d=doors[id]
  for(const [v,i] of [['trade',2],['care',3]])if(f.pairs[id]!==v){
    add(v,d[i],{hint:v==='trade'?'Trade · use either workplace.':'Care · rest together.'},()=>{
      f.pairs[id]=v;f.pair=''
      f.used=f.used.filter(k=>k!==id)
      c.log(names[a]+' and '+names[b]+(v==='trade'?' exchange shop keys. ':' mark the spot for a hatch on the plan. ')+next(f,id,v))
      if(paired(f)===15)c.mark('neighbours','Everybody knows everybody at the Crooked End')
    })
  }
  add('doors','Back to the other doors',{hours:0},()=>{f.pair='';c.log('You step out into the passage.')})
}
