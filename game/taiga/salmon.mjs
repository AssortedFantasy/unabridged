import {ice,house,ids,flow,short,addOnce} from './river.mjs'

// Swim against the very same directed branches the spill wings make.
// Each school can leave a living pair at any open nursery. Old redds stay
// inhabited and teach fry the route even after the next change of current.
export const salmonState=()=>({lens:false,run:null,redds:[],blind:[],runs:0,record:0,net:'tied',founders:false})
export const fishRules='Follow a tributary upstream. Bottom swimming costs its flow (up to 4). Otters hunt at depth 2+, and a shut net takes three. Leaping costs two and clears both, but eagles take two over open ground. Timber or fruit gives cover. A fish shelter stops all losses except exhaustion.\nSpend beyond your strength and lose two runners per missing point. Pause in a pool, fruit wood, old spawning bed or fish shelter to recover four once per place. Every stroke or pause moves the melt on one. After the ninth, the ice seals. Leave pairs on open nurseries or take them all to the Navel.'
export const fishLine=f=>f.run?'Sunbacks at '+short(f.run.pos)+' · '+f.run.n+' runners · '+f.run.power+'/9 strength · '+(9-f.run.turn)+' strokes left'+(f.run.pairs?' · '+f.run.pairs+' pairs settled':''):''
function start(c){
  const f=c.f,n=12+Math.min(6,f.redds.length)+(f.founders?2:0)
  f.run={n,power:9,pos:house,turn:0,pairs:0,rested:[],offered:false,loss:0,silver:false}
  c.log(f.runs?'The sting in your jaw is familiar now. As the water takes you, you can smell '+f.redds.length+' places where your sisters laid eggs.':
    'You lie on the bank and look through the scale. A penny in the water swells to the size of a shield. Your tongue flattens. You try to tell Ul, and the river runs through your head from side to side.\n\nIt is the most beautiful thing you have ever tasted. There is a part in it of the mud under your mother’s belly. You know how to get home.')
}
function strike(f,j,n,high){
  const r=f.run,{water}=flow(f)
  const cost=high?2:Math.min(4,n),covered=f.blind.includes(j)
  const danger=[]
  let lost=0
  if(!covered&&j<ice){
    if(high&&!['wood','grove'].includes(f.land[j])){
      lost+=2;danger.push('eagles −2')
    }
    if(!high&&water[j]>=2&&!f.redds.includes(j)){
      lost++;danger.push('otter −1')
    }
    if(!high&&j===10&&f.net==='tied'){
      lost+=3;danger.push('net −3')
    }
  }
  const debt=Math.max(0,cost-r.power)*2
  if(debt){lost+=debt;danger.push('exhaustion −'+debt)}
  return {n:Math.max(0,r.n-lost),power:Math.max(0,r.power-cost),danger}
}
const bites=[
  'The water here tastes of a thousand chipped teeth. A fine white meal between the stones. A hammer comes down like thunder.',
  'A wall from bank to bank. Fruit husks in a bag. A hundred little lights in the blue knots.',
  'A root the size of a tree tickles your flank. A stream runs into this one that is older than the fire in the sky.',
  'The smell of bears reaches you through the stone. Their claws, when they come, are the colour of the land above.',
  'Something moves beneath your belly. It is the light of day, coming up through the mountains.',
]
function finish(c,reason){
  const f=c.f,r=f.run
  f.runs++
  if(reason==='ice'){
    f.record=Math.max(f.record,r.n)
    if(r.n>=2){
      if(c.mark('run','Returned the sunbacks to the ice')){
        c.xp('wild',4);c.give('taigaLens')
        c.log('At the lip of the last fall you go through sideways. The light scalds you. The whole blue cliff is full of sunbacks, each suspended like a stroke of fire in bottle glass.\n\nThe first rises into the light to meet you. Then the cliff gets to its feet.\n\nYou wake holding a hard round lens from the eye of a dead fish. Ul says her mother called this the Walking Ice. At Drum Head you can still hear it moving.')
      }else c.log('Light closes over you. The taste of home is surprisingly ordinary. A little iron, a little mud, a little blood.')
      c.give('taigaRoe',Math.ceil(r.n/4))
      if(r.loss===0&&c.mark('silver','A shoal untouched from the salt to the ice')){
        c.give('taigaFin');c.log('When you wake your hands are webbed with silver. It comes off like a pair of gloves.')
      }
      c.log(r.n+' runners reached the ice. '+r.pairs+' pairs settled on the way.')
    }else c.log('The last runner turns and turns over the gravel. No answer. One can find the old way, but it takes two to open the ice.')
  }else c.log({
    taken:'A single white flash. In the shape of the last fish you see the shape of the bird that ate it.',
    shut:'A line of ice goes from bank to bank. The fish that are left will spend the winter under it.',
    release:'The smell of your own hands comes back first. The shoal goes on without you.',
    settled:'The last two nestle into the redd. There is no part of you left in the moving water.',
    shared:'You wake with the impression of a small blue knot on the tip of each finger. The rest of the run belongs to next spring.',
  }[reason]+' '+r.pairs+' pairs settled. Another shoal is gathering at the Hospice.')
  f.run=null
}
function stroke(c){
  const f=c.f,r=f.run
  f.pulse++;r.turn++
  if(r.n===0)finish(c,'taken')
  else if(r.pos===ice)finish(c,'ice')
  else if(r.turn>=9)finish(c,'shut')
}
function swim(c,j,high,step){
  const f=c.f,r=f.run
  r.loss+=r.n-step.n
  r.n=step.n;r.power=step.power;r.pos=j;c.move(ids[j])
  const text=j===ice?'A green circle over your head.':j===10&&f.net!=='tied'?
    (f.net==='cut'?'Blue ends trail loose in the current.':'The shadow of a net high out of the water. Your backs pass through the pattern of its knots.'):j===13||j===10?bites[j===13?0:1]:[
    bites[4],bites[3],bites[2],
    'The air has holes in it. You can see the thin legs of birds hanging through.',
    'You taste what the snow has carried down. Very far away, a mammoth has sneezed.',
  ][Math.floor(j/3)]
  c.log((high?'You come clear of the water. ':'Your belly scrapes the stone. ')+text+(step.danger.length?' '+step.danger.join(', ')+'.':''))
  stroke(c)
}
function settle(c,i){
  const f=c.f,r=f.run
  r.n-=2;r.pairs++;f.redds.push(i)
  if(f.land[i]==='ash')f.land[i]='grass'
  c.log('Two of you turn broadside to the current. Gravel flowers up around you. There will be red fish in this pool from now on. Each of the first six beds adds one runner to future shoals.')
  if(f.redds.length>=3&&c.mark('redds','Made three riverside nurseries live')){
    c.xp('lore',4)
    c.log('Three thin lines of scent. The bears know them too. Ul is waiting on the Hospice porch with a bundle of bells.')
  }
  if(!r.n)finish(c,'settled')
}
export function fishActions(c,add,i){
  const f=c.f,group='The salmon run'
  if(!f.journeys)return
  if(!f.lens){
    if(i===ice)add('listen','Lie with Ul on the blue ice',{group,hint:'Learn the sunback passage. Swim from the Hospice in the body of a shoal.'},()=>{
      f.lens=true;c.xp('lore',2)
      c.log('Something beats under your cheek. Closer than you thought. You wipe away your breath. A great fish hangs in the ice with the yolk sac still about its belly. Its heart moves twice while you watch.\n\n“Every spring the adults used to swim up here and wake them. The Reversal put the rivers back in their old beds. None of us knows the way any more. You got Gun through. Will you try this?”\n\nUl slips a scale the size of a little plate into your hand. Use it at the Birch Hospice, between crossings.')
    })
    return
  }
  const r=f.run
  if(!r){
    if(i===house)add('school','See through the scale',{group,hint:'Swim upstream in a shoal of '+(12+Math.min(f.redds.length,6)+(f.founders?2:0))+'. Nine strokes to reach the ice.'+(f.record?' Best arrival · '+f.record+'.':''),disabled:f.herd.length?'Finish the current crossing.':f.passenger?'Give the howdah seat back first.':''},()=>start(c))
    return
  }
  if(i!==r.pos){
    add('return','Return to the shoal at '+short(r.pos),{group,hours:2},()=>c.move(ids[r.pos]))
    return
  }
  if(i<ice&&f.pool.includes(i)&&!f.redds.includes(i)){
    add('spawn','Leave two on the gravel',{group,hours:0,hint:'A permanent spawning bed. No stroke spent.',disabled:r.n<2?'Need a pair.':f.logs.includes(i)?'Lift the log road first.':''},()=>settle(c,i))
  }
  const {edges,water}=flow(f)
  const choices=edges.filter(([,to])=>to===i)
  if(c.wears('taigaPaddles')&&i<ice&&water[i]>=3){
    for(const j of [i-1,i+1])if(Math.floor(j/3)===Math.floor(i/3)){
      const step=strike(f,j,1,true)
      add('side'+j,'Skim across to '+short(j),{group,hours:2,hint:step.n+' runners · '+step.power+' strength. One stroke.'},()=>swim(c,j,true,step))
    }
  }
  for(const [j,,n] of choices){
    for(const high of [false,true]){
      const step=strike(f,j,n,high)
      const hint=[step.n+' runners',step.power+' strength',...step.danger,f.pool.includes(j)&&!f.redds.includes(j)&&'nursery'].filter(Boolean).join(' · ')
      add((high?'leap':'swim')+j,(high?'Leap':'Swim')+' to '+short(j),{group,hint,hours:2},()=>swim(c,j,high,step))
    }
  }
  const sheltered=f.pool.includes(i)||f.blind.includes(i)||f.redds.includes(i)||f.land[i]==='grove'
  if((sheltered&&!r.rested.includes(i))||!choices.length){
    const gain=sheltered&&!r.rested.includes(i)
    add('eddy',gain?'Rest in the eddy':'Wait for a thread of water',{group,hours:2,hint:(gain?'Recover up to four strength. ':'No incoming stream. Change a spill wing upstream or wait. ')+'One stroke.'},()=>{
      if(gain){r.power=Math.min(9,r.power+4);addOnce(r.rested,i)}
      c.log('For a little while you face the water and let it pass.');stroke(c)
    })
  }
  if(!r.silver&&c.state.bag.winterHoney)add('honey','Float black honey downriver',{group,hours:0,cost:{winterHoney:1},hint:'The Garden’s bees open a memory of summer. Regain five strength, once per shoal.'},()=>{
    r.silver=true;r.power=Math.min(9,r.power+5);c.log('For the length of one kick there is sun on the bottom of the river.')
  })
  // A promise made on foot lets two fish go ahead up the actual channel.
  // Gifts to Ire are losses. Pairs living on the gravel are not.
  const upstream=f.will&&f.net==='tied'&&choices.some(([j])=>j===10)
  if((i===10||upstream)&&!r.offered&&r.n>=2&&f.net!=='shared')add('share',upstream?'Send two ahead to Ire':f.net==='cut'?'Give two runners to Ire':'Turn two runners into the blue net',{group,hours:0,hint:'Lose two runners. Feed the Net House and open the channel forever.'+(r.n===2?' Ends this run.':'')},()=>{
    const cut=f.net==='cut'
    r.n-=2;r.loss+=2;r.offered=true;f.net='shared'
    c.log(cut?'A little girl scoops two of you up in the skirt of her dress. Ire puts her hand over the child’s hands to show her how to hold on.':
      (upstream?'Two of you take the thread of water up to the waiting hands. ':'')+'The bodies thrash hard in the net. One of your hearts stops. Another. Above you a thread parts and the sky looks in. The woman has let go of the ropes.')
    if(!r.n)finish(c,'shared')
  })
  add('release','Let the shoal go',{group,hours:0,hint:'End this run. Keep every settled pair. Start again at the Hospice.'},()=>finish(c,'release'))
}
