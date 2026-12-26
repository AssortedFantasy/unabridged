import {bill,need,stock,bins} from './cast.mjs'

const commissions=[
  ['The pear stairs','SSSSHH','The pear sellers are tired of carrying baskets up all nine floors.','The stairs walk down to meet the porters. In the afternoon a whole class of children comes to ride them.','foundryStilts'],
  ['A room on the river','FFFPPR','An exile is allowed to live on neither bank. Help her float an old tramcar between.','At supper time a bright little square appears on the water. In it you can see her hand going up to pull the blind.','foundryKeel'],
  ['Quiet at the icehouse','BBBBRR','The men on the river drag are losing their voices calling up from below the floes.','The icehouse wins three prizes at the handbell trials and sends you an entire haddock in a block of ice.','foundryCall']
]
const letters=[
  ['Nim’s reply','“How many of you?” Nim writes. The answer comes in red pencil on the back of a funeral bill. “Eight hundred and thirty. They buried seven hundred of us. Don’t let on about the others until I’ve told them what an inheritance is.”'],
  ['The pear census','In the dark they have kept count by the baskets. One pear a day for the living. Half for a baby. A full one for the woman who feeds it. The book includes a man called Pine Top who lived into his nineties on the allowance for a baby.'],
  ['A request from her wife','“Nim, will you find a home for a very old dog? His name is Beam. He has been down here so long he will only walk in circles. You’ll know him by the white bit.” There follows an ink print of a nose.'],
  ['The burial society','“The Company says a machine could write any of these letters. We need a body with a pulse to step off a wagon and count us. Send yourself. Wear the blue dress, the one with a pocket for everything. Love, Pella.”']
]
export const office=()=>({read:0,orders:[],delegate:'',welcome:false})
export function next(f){
  if(!f.pours)return 'Pour a charge at the casting floor.'
  if(!f.team.length)return 'Assemble your first pony in the stable.'
  if(!f.loads&&!f.mail)return 'Run pickups ADH for sixteen pulses at the dispatch drum to bring back charges.'
  if(!f.mail)return 'Letters come from E. Try BEFG on one pony and C on another, both clockwise.'
  if(f.read<4)return 'Read the post in the wages office · '+f.read+'/4 read, '+(f.mail-f.read)+' waiting.'
  if(!f.delegate)return 'Choose who goes down at the wages office.'
  if(!f.welcome)return 'Ride the cage down from the wages office.'
  if(f.laws.length<3)return 'Charter · '+f.laws.length+'/3 articles settled. Call on neighbours in Bright Square or go to the speaking table.'
  if(!f.supper)return 'Share the charter supper in Bright Square.'
  return f.house.nights<3?'Settle six tenants in the Crooked Rooms off Bright Square.':'The charter stands. Collect rent at the Crooked Rooms.'
}
export function wages(c){
  const f=c.f
  return next(f)+(f.pours?'\n\n'+bins(f)+' · '+f.feed+' charges.':'')
}
export function pay(c,add){
  const f=c.f
  if(f.pours)for(const [i,[title,s,needText,text,id]] of commissions.entries()){
    if(f.orders.includes(i))continue
    const missing=need(f,s)
    add('order'+i,title,{group:'Outside orders',disabled:missing?'Need '+missing+'.':'',hint:needText+' Spend '+bill(s)+' for '+c.item(id).name+' and 5 coin.'},()=>{
      f.orders.push(i);stock(f,s,-1);c.give(id);c.give('coin',5);c.xp('craft')
      if(i===2)c.give('fish')
      c.log(text+' You keep a working model · '+c.item(id).name+'.')
      if(f.orders.length===3)c.mark('neighbours','Equipped the river wards of the Borough')
    })
  }
  if(f.read<4&&f.mail){
    const [title,text]=letters[f.read]
    add('post',title,{hours:0,hint:'Read the next letter from the platform.',disabled:f.mail<=f.read?'Bring another letter from E.':''},()=>{
      f.read++;c.log(text)
      if(f.read===3)c.give('foundryBeam')
    })
  }
  if(f.read===4&&!f.delegate){
    for(const [id,label,hint,text] of [
      ['Nim','Take Nim in the cage','Nim can speak for her household. Pella will hear of the burials immediately.','“Seven years.” Nim puts her blue dress on over the top of her overalls. “If she has somebody else I shall say I have too.”'],
      ['registrar','Bring the registrar','Bring a witness to establish the residents’ rights. The Company learns who is alive.','The registrar wraps his tools in oilcloth. He carries a tiny mirror to test for breath. He has never had occasion to use it on an entire town.'],
      ['alone','Go alone','Keep the names private. Take a return ticket for the dog.','Nim gives you a paper packet of pepper and a comb. “She will have missed these two things in about equal measure.”']
    ])add(id,label,{hours:0,hint},()=>{f.delegate=id;c.log(text)})
  }
  if(f.delegate)add('descend','Ride down to Neverday',{hint:'The cage returns here.'},()=>{
    c.move('foundryBelow')
    if(!f.welcome){
      f.welcome=true;c.mark('alive','Counted the living below the Ninth Borough')
      c.log('The roof of the cage goes by a line of lamps and drops through the floor of a kitchen. A man takes his feet off it without looking up from his paper. The last thirty yards are in daylight. A thousand mirrors take turns at the mouth of a shaft.\n\n'+({
        Nim:'Pella and Nim shake hands. There is a silence which nobody present will ever forget. Then Pella begins, “You’re standing on the dog.”',
        registrar:'The registrar sets up his folding desk and takes the first name. By the time he finishes writing it the queue has gone round the square twice.',
        alone:'“She thought of pepper!” Pella makes the dog walk a straight line on the tiles, backwards. “If you turn him around at just the right moment he can go anywhere.”'
      })[f.delegate])
    }else c.log('The cook lifts his feet for you.')
  })
}
