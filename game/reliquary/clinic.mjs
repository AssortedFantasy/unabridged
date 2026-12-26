import {chain,name,fingers} from './hand.mjs'
import {setGrip,grip} from './bench.mjs'
import {returnBox,deposit} from './inquest.mjs'

export const clinic='reliquaryArms',vault='reliquaryKiln'
export const items={
  reliquaryCollar:{name:'Living collars',tags:'ceramic tool',slot:'tool',traits:{wild:1,focus:1},desc:'Two leads made of living clay. Tune at the common table in Smallbeer to let the tin dogs bark, trade places or return home.'},
  reliquarySlip:{name:'Miracle slip',tags:'clay ceramic medicine',value:2,desc:'A rolled sheet of wet white clay. Under pressure it forms a new skin. Supplies the Spare Arms in Kettle Country.'},
  reliquarySplint:{name:'Isbel’s live splint',tags:'ceramic tool',slot:'offhand',traits:{focus:2,craft:1},desc:'The bell ringer’s missing arm. When you work it falls in with your motions, perfectly steady.'},
  reliquaryCrutch:{name:'Hopping crutch',tags:'ceramic tool',slot:'tool',traits:{speed:2,might:1},desc:'A tall white bird’s leg. The spurs dig in on a hill.'},
  reliquaryPalm:{name:'The hand that catches fire',tags:'ceramic armor',slot:'hand',traits:{fire:3,guard:1,spirit:1},desc:'Nell Stack glazed it with a little flame inside, to teach it what to do.'},
  reliquaryCoat:{name:'Ambulance red',tags:'cloth garment',slot:'body',traits:{vigor:5,heart:2},desc:'With long sleeves so that even the tips of your fingers may keep warm.'},
}
export function learn(c,k){
  if(!c.f.known.includes(k)){
    c.f.known.push(k)
    c.log('New finger · '+name(k)+'. '+fingers[k][1])
    if(c.f.known.length===Object.keys(fingers).length)c.mark('palmistry','Every finger of Saint Isbel')
  }
}
export function enter(c,mode){
  const f=c.f,max=15+(f.glaze?3:0)+Math.min(3,c.trait('fire')+Math.floor(c.rank('craft')/3))
  f.run={mode,stage:0,max,hp:max,haul:0,cart:8+(f.linen?4:0),escort:f.escort.slice(),hard:f.hard,doors:[],beds:0,patch:false}
  if(f.paws&&c.state.bag.vaultWhistle){
    f.run.paws=c.done('vault:tinFrost')?2:1
    f.run.hinge=!!c.state.bag.vaultValve
    f.run.trained=c.done('vault:tinBolt')
  }
  f.menu=''
  c.move(vault)
  c.log({
    trial:'The judge lays two left hands on the bench. Neither belongs to her. “Take a turn each. Remember this is a demonstration.”',
    arm:'Nell sets your clay body on the slope. You feel the wheels turning under your feet. There is a tooth tucked away inside your tongue for cracking soft metal.',
    root:'The women’s ward is in the roots of the mountain. At the bottom of a long white shaft, hands big and small pass you gently from one to the next.',
    convoy:'The chalk line is the whole width of the hospital train. Keep clear. You put a little row of black bunting at the front so the homeward dead can find it.',
  }[mode])
}
const remember=[
  'Nell takes the first pair of hands, turns them over to read the mark and lets out an oath that would raise blisters. “Kip, I can see you wriggling in there.” A potter with no hair on his head gradually climbs out from between them. He’s been dreaming of throwing the same jug since the mountain closed.',
  'This pair of hands won’t come apart. Kip sits beside the stove, a wet rag in his lap, and worries at them for hours. In the end a voice says quite distinctly, “Oh, leave it, Kip.” Two women unroll themselves from the clay. Both wear the livery of the same bad hotel.',
  'The next patient is a hand and nothing more. It goes up to the wall and plays the scales on a patch of plaster. Nell pulls up a chair. They play a little duet. “Always wanted a pianist in the house.”',
]
export function bank(c){
  const r=c.f.run,f=c.f
  returnBox(f,r)
  deposit(c,r)
  if(r.haul){c.give('reliquarySlip',r.haul);c.log('Brought up '+r.haul+' miracle slip.')}
  if(r.purse){
    c.give('coin',r.purse)
    c.log('Nell washes the pennies in vinegar. On one side a man is going into the hospital. On the other, the same man is coming out a foot shorter.')
  }
  if(r.beds){
    if(r.fetched&&c.mark('catch','A tin dog carried a living hand home')){
      c.log('The tin dog comes back from the hospital without a head. Where it ought to be is the hand of a little woman with a broom. She puts her thumb to her lips and whistles. The head trots in, looking pleased with itself.')
    }
    for(let i=0;i<r.beds;i++){
      c.log(remember[f.beds]||'A bed comes up in the lift. Everyone puts down their works in progress to help.')
      f.beds++
    }
    c.mark('awake','Brought a patient out of the firing lanes')
    c.xp('heart',2)
  }
  if(r.safe){
    for(const key of r.safe)if(!f.welcomed.includes(key)){
      f.welcomed.push(key);c.give('gem')
      c.log('Cherry asks the attendant to show him the sign. They sit up together late into the night. He leaves you a jewel under the saucer.')
    }
  }
  f.b=null;f.run=null;f.menu='';c.move(clinic)
}
export function graduate(c){
  const f=c.f,r=f.run
  bank(c)
  if(r.mode==='trial')return
  if(r.mode==='arm'&&!f.pin){
    f.pin=true
    c.mark('bell','Silenced the bell at the arm school')
    c.give('reliquarySplint')
    c.log('The bell falls. It is full of copper pennies, green with age, and one white arm. The arm catches Nell by the throat. She stands absolutely still. Two fingers under her jaw, one near the ear. A pulse check.\n\n“Bet?” she says. Then, to you, “My wife used to work downstairs.”')
    c.log('Nell bolts on a fourth joint and fits the white arm to your own as a splint. The way below the school is open.')
  }else if(r.mode==='root'&&!f.spoke){
    f.spoke=true
    c.mark('night','Made a night visit below the arm school')
    c.log('At the back of the ward stands the original mould of Saint Isbel’s left arm. A woman at the stove wipes her nose on her wrist. She has Nell’s portrait on a chain round her neck.\n\n“Take a message for me, will you? Tell my wife I can’t walk out. I’m distributed over too many people.”')
    c.log('You find Bet at every bed. Her hands on a fevered forehead, her knuckles white on the lever of the pump. Out of the empty air a hundred mouths tell you at once to fetch a stretcher.\n\nNell sets the dining room for a very large party.')
  }else if(r.mode==='convoy'&&!f.home){
    f.home=true
    c.mark('home','Brought all of Bet Stack home to dinner')
    c.give('reliquaryCoat')
    c.log('The first part of Bet to reach the table is the appetite. Three serving dishes go back for more. Nell puts her ear to each empty plate until she hears someone ask very quietly for a second helping of the little onions.\n\n“Here you are,” she says, and kisses the rim.\n\nIt takes a month of dinners to get the voices to agree where Bet should sit. Nell gives you her ambulance coat. She means to take the winter off.')
  }else{
    c.give('coin',3+2*r.hard)
    c.log('Nell pays out the hospital purse. The hands go down in the lift again, each in its own little tin bath.')
  }
  if(r.hard>=2)c.mark('hard','Walked out of a white kiln')
  c.xp('lore',2)
}

const snippets=[
  ['Ask about the broken fingers','“Every time Saint Isbel made a miracle they broke off one of her fingers. Proof, see. Took it home, put it in a silver box. By the time she got here she had a whole cartload.” Nell stretches the fingers of her left hand. “You could still see the white marks where the new ones grew.”'],
  ['Ask why a hospital needs artillery','“Once you could get good money for a hand that shoots. Field surgeons used to make up orders when there was a war on. Then we had a bad winter.” She spits a cherry stone into the grate. “Put twelve hundred men on the rack here without so much as a scratch on them. They got their money.”'],
  ['Ask about the clay shells','“Water hollows out a glove of clay. Put your own hand in. Can you feel my hand through it? Now go a mile away and try. These new models will walk for you. When yours breaks, keep breathing.”'],
  ['Talk about Bet','“I’d have gone down after her the day the mountain closed. I did try.” Nell unbuttons her collar. White clay runs up to her chin. “Clay doesn’t work through clay. Someone has to keep their flesh.”'],
  ['Sit and listen for Bet','A draught lifts the tablecloth. Through a gap you can see Nell’s feet. Another pair has joined them. White, completely bare. Nell has hooked her heel around one of them.'],
]
export function status(f){
  if(f.menu==='shop')return 'Lay slip over a wire frame. Nell will fire anything for you if you help her stoke. Wax from Candle Fen survives the hottest kiln. You can also line it with oil and cloth.'
  if(f.menu==='talk')return 'Nell Stack, joint fitter. She keeps a sliver of every collarbone she has set inside her pipe case.'
  return [(f.home?'The dining room is full. Bet has been teaching the patients how to play spoons.':f.spoke?'The ambulance train is ready. Bet needs a whole ward to travel in.':f.pin?'A lift under the bell leads to the ward where Nell’s wife used to work.':'Nell offers you a clay body and a hand assembled from the relics of Saint Isbel. Break the sentries in three lanes to get at the bell. Only the clay is at risk.'),
    grip(f)+' · '+f.known.length+' of '+Object.keys(fingers).length+' patterns'+(f.beds?' · '+f.beds+' beds saved':'')+'.',
    f.hard?'Extra firing · All sentries +'+f.hard*2+' shell.':''].filter(Boolean).join('\n\n')
}
export function hub(c,add,start){
  const f=c.f,slip='reliquarySlip'
  const menu=(id,label,hint,group='The Spare Arms')=>add(id,label,{hours:0,group,hint},()=>{f.menu=id;c.log(label+'.')})
  if(f.menu){
    add('back','Back to the firing step',{hours:0},()=>{f.menu='';c.log('Nell slips the copper cover back on.')})
    if(f.menu==='talk'){
      for(const [i,[label,text]] of snippets.entries())if(i<3||i===3&&f.pin||i===4&&f.home){
        add('talk'+i,label,{hours:0},()=>c.log(text))
      }
      return
    }
    const make=(id,label,n,cost,hint,text,fn)=>add(id,label,{cost:{[slip]:n,...cost},hint,group:'In the kiln'},()=>{
      c.log(text);fn();c.xp('craft')
    })
    if(!f.glove)make('glove','Fit a wider glove',5,{},'One more finger in every grip.','The new turnbuckle pokes out of the back of the glove like an extra thumb.',()=>{f.glove=true})
    if(!f.glaze){
      const finish=()=>{f.glaze=true}
      make('glaze','Fire a double skin',3,{oil:1,cloth:1},'+3 shell on every descent.','The cloth burns away, leaving the pattern of its weave.',finish)
      if(c.state.bag.fenWax)make('wax','Wax a double skin',1,{fenWax:1},'+3 shell on every descent.','The wax swims in the fire like an eel. A whole second skin rises to the top.',finish)
    }
    if(f.spoke&&!f.linen)make('linen','Pad the rails',2,f.beds>=2?{}:{cloth:1},'+4 starting stretcher shell. Two beds saved supply the cloth.','The laundry sends up a roll of very old blankets. You find betting slips tucked into the seams.',()=>{f.linen=true})
    if(!c.has('reliquaryPalm'))make('palm','Fire a palm guard',4,{iron:1},'Hand · fire +3, guard +1, spirit +1.','You feel the little flame inside following the movements of your wrist.',()=>c.give('reliquaryPalm'))
    if(!c.has('reliquaryCrutch'))make('crutch','Make a hopping crutch',2,{wood:1},'Tool · speed +2, might +1.','The white bird hops out of the mould and stops just short of the wall.',()=>c.give('reliquaryCrutch'))
    if(!f.known.includes('pearl')){
      if(c.state.bag.fenPearl)make('echo','Listen to a Talking pearl',1,{},'Learn Pearl. Keep the jewel.','The pearl tells you about bodies with no bones. A crescent of shell grows in your palm.',()=>learn(c,'pearl'))
      make('shell','Imitate a pearl',3,{salt:1},'Learn Pearl. Aim through beds, powder and tills.','You roll the grit between your palms. It takes a long time for the first note to sound.',()=>learn(c,'pearl'))
    }
    add('sell','Sell two sheets to the clinic',{cost:{[slip]:2},hint:'3 coin.'},()=>{c.give('coin',3);c.log('They cut the clay into strips to pack in first aid boxes.')})
    return
  }
  const run=(mode,label,hint)=>add(mode,label,{hint,group:'The firing step'},()=>{enter(c,mode);start(c)})
  run('arm','Descend the arm school','Three lanes. Keep the finger patterns even if you break.')
  if(f.pin)run('root','Enter the root hospital','Four lanes. Tracing hands can fire your own grip back at you.')
  if(f.spoke){
    run('convoy','Escort the ambulance train','Three lanes. Get the stretcher to 11 in each. Attendant · '+chain(f.escort)+'.')
    if(f.hand.length&&chain(f.hand)!==chain(f.escort))add('teach','Teach your grip to the attendant',{hours:0,hint:chain(f.hand)+'. Fires every even turn in later train lanes.',group:'The firing step'},()=>{f.escort=f.hand.slice();c.log('The attendant repeats the movement twice, slowly, then so fast you can hardly see it.')})
  }
  if(f.pin)add('heat','Set kiln to '+['ordinary','red','white'][(f.hard+1)%3],{hours:0,hint:'+2 or +4 sentry shell on red or white. Earn as much extra coin on repeats.',group:'The firing step'},()=>{
    f.hard=(f.hard+1)%3;c.log('Nell works a damper with her foot. Extra shell per sentry · '+2*f.hard+'.')
  })
  setGrip(c,add)
  if(c.state.bag.vaultWhistle){
    const two=c.done('vault:tinFrost')
    add('dogs',f.paws?'Leave the dogs at the shop':'Bring '+(two?'Brass and Pepper':'Brass')+' into the lanes',{hours:0,group:'Smallbeer',
      hint:f.paws?'Stop firing from the rafters.':'Choose a dog as the starting point of your shot. Each runs 2 spaces after each turn.'},()=>{
      f.paws=!f.paws
      c.log(f.paws?'Nell crouches to listen to the clockwork. “That’s a Smallbeer movement. Hasn’t changed a note in three generations.”':'The dog climbs into a nest of oily rags.')
    })
    if(f.first&&!c.has('reliquaryCollar'))add('collars','Fire living collars',{cost:{reliquarySlip:1},group:'Smallbeer',hint:'Two charges per search under the common table.'},()=>{
      c.give('reliquaryCollar')
      c.log('The leads keep trying to coil up together. Nell threads them through the eye of a needle. “Take these to Rind. She owes me for a hat.”')
    })
  }
  menu('talk','Sit by Nell','Ask about the relics.')
  if(f.first)menu('shop','Work the kiln','Extra joints, armour and trade. You have '+c.count(slip)+' miracle slip.')
}
