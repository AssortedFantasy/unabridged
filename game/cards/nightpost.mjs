// Joining three addresses splices three four-card packets into one reverse
// deck. The cuts you make in one district therefore rewrite later deals.
import {make} from './turnover.mjs'
import {inspections} from './backs.mjs'
import {face} from './battle.mjs'
import {home} from './people.mjs'
export const blankPost=()=>({draft:[],route:[],delivery:[],rides:0,at:-1,letter:'',last:0})
const post={
  vine:['M3 I2 G5 M1','pair full load','000','The marriage book',
    'A bride writes to a daughter who has yet to be born. “Tell them about the wasps under the table. Do not let this account be all silk.”',
    'Your first customer is a little old woman in a summer dress. “My mother’s writing,” she says. A wasp emerges from a fold. She laughs and puts it in her purse.'],
  mine:['I4 I2 Q4 M12','load face load','001','A pay envelope',
    'Three men have put their last week’s wages into one envelope. They can’t think what else to do with money made in the dark.',
    'Far below the surface the three have paid for a small patch of sunshine. It lies on a seat at the cage stop. People take turns sitting in it with their eyes shut.'],
  still:['G1 G5 G3 G9','back small level','002','The probate order',
    'Somebody was buried in a borrowed coat. The tailor would like the tacking stitches back. A man has to live.',
    'The tailor backs away from the parcel, which has a bad temper. He measures it up from a distance. “It’s grown.”'],
  sky:['O1 Q3 I3 M3','small pair back','010','A list of heights',
    'From the foot of the stair a woman has been measuring the progress of her child for twelve years. Those last few inches interest the astronomers.',
    'The line at the top of the list corresponds exactly with the high tide mark on the moon. The little girl ducks her head to come in.'],
  brass:['C5 I1 O9 C1','level fleet load','100','An alarm clock',
    'Take a clock to the foundry that made it. It has acquired an extra second. The proprietor is quite sure he would have charged for it.',
    'Not one person has moved in the great hall. Then the second passes and out they come. A thousand black faces, each with a little smile cut out of it.'],
  jade:['O5 G2 M2 Q7','fleet full small','200','A sealed bottle',
    'Here is a bottle addressed to the sea. Somebody failed to put the message in. You can hear the water it was meant to float in.',
    'The woman at the gate empties the bottle into a teacup. Ten ships, afloat all those years, touch the sides simultaneously.'],
  veil:['Q2 G1 C4 I3','hard back face','000','A slip of the tongue',
    'The packet is quite light and will insist on calling you by the wrong name. Under no circumstances should you answer it.',
    'Under the velvet a mother and son have each been repeating half of a word to the customs officer. You deliver the missing bit. They rush into one another’s arms.'],
  bone:['I5 M1 Q1 G4','pair level hard','020','The last tooth',
    'The tooth has a message written inside it. It is very old. So is the tongue that will be able to read it.',
    'The white arches close like a fist. When they open again there is a saucer with a very small silver coin on it. Your receipt.'],
  clock:['Q1 O3 C9 M4','face small fleet','011','A week in arrears',
    'The whole seven days are addressed to a tired man asleep on platform three. No one has dared wake him up to sign for them.',
    'He stirs just long enough to receive your package and roll it up under his head. “On Monday,” he says, smiling just a little.'],
  draughtsCourt:['M3 I2 G5 M1','full pair face','000','A player’s answer',
    'An answer from a reader of the Bolster column. Inside the letter somebody is playing the same two moves again and again.',
    'Pearly reads so slowly you think she might be crying. “My father used to play this way,” she says, folding it into a square. The movement inside the letter stops.']
}
const ports=c=>Object.keys(post).filter(k=>k!=='draughtsCourt'||c.state.flags.draughts)
const label=(c,k)=>c.place(k).name
const line=(c,ks)=>ks.map(k=>label(c,k)).join(' → ')
const cleared=(g,i)=>g.played.slice(i*3,i*3+3).filter(m=>m.ok).length
export function postProgress(g){
  return g.parcels.map((k,i)=>post[k][3]+' '+cleared(g,i)+'/3').join(' · ')
}
export function postScene(c){
  const p=c.f.verso.post
  return 'Choose three stops. Each supplies four backs in order and sets three inspections. Pass two of three in a district to put its stop on the route. Earn at least two stops to keep a new line.\n'+
    (p.draft.length?'Proposed · '+line(c,p.draft):'No addresses yet.')+
    (p.route.length?'\nCurrent · '+p.letter+' · '+line(c,p.route):'')+'\nDelivered '+p.delivery.length+'/'+ports(c).length+'. First delivery at each stop pays 5 coin and two proofs.'
}
export function postMenu(c,add){
  const r=c.f.verso,p=r.post
  if(p.route.length)add('rvride','Ride '+p.letter,{hours:0,hint:line(c,p.route)+'. Leave at any stop. First launch each day free.',
    cost:p.last===c.day&&!c.done('cards:public')?{coin:3}:{}},()=>{
    p.last=c.day;p.rides++;p.at=-1;r.page='river';deliver(c,p)
  })
  if(p.draft.length<3)for(const [i,k] of ports(c).entries()){
    if(p.draft.includes(k))continue
    const [cards,plan,twist,msg]=post[k]
    const hint=plan.split(' ').map((x,j)=>inspections[x][0]+['',' (+1)',' (−1)'][+twist[j]]).join(' · ')
    add('rvaddress'+k,label(c,k),{group:i<5?'Local post':'Far post',hours:0,hint:msg+'. '+hint},()=>{
      p.draft.push(k)
      c.log(post[k][4]+'\nPacket · '+cards.split(' ').map(face).join(' / '))
    })
  }else{
    add('rvdispatch','Run the night post',{hours:2,input:{label:'Name this line',initial:'The afterthought',limit:34},hint:'Decide after bell nine whether to replace your existing line. Face · '+r.stock+'.'},answer=>{
      const parcels=p.draft.slice()
      const g=r.game=make(c,'knot',{parcels,letter:answer||'The afterthought',plan:parcels.flatMap(k=>post[k][1].split(' ')),
        twist:parcels.flatMap(k=>Array.from(post[k][2],i=>r.mate==='finch'?0:+i))})
      const deck=parcels.flatMap(k=>post[k][0].split(' '))
      for(const b of [g.b,g.base]){b.hand[1]=deck.slice(0,4);b.draw[1]=deck.slice(4)}
      if(c.done('cards:double')){g.begin.cuts++;g.cuts++}
      c.log('“'+g.letter+'”. '+line(c,parcels)+'. Each address needs two safe passages in its own three bells. The backs are in packet order.')
    })
  }
  if(p.draft.length)add('rvshorten','Take off the last address',{hours:0},()=>{
    c.log('Set aside '+post[p.draft.pop()][3].toLowerCase()+'.')
  })
}
export function postSign(c,add,g){
  const r=c.f.verso,p=r.post
  const route=g.parcels.filter((k,i)=>cleared(g,i)>=2)
  add('rvopen','Register '+g.letter,{hours:0,disabled:route.length<2?'Earn at least two stops':'',
    hint:line(c,route)+(p.route.length?' · Replaces '+p.letter:'')},()=>{
    r.game=null;p.draft=[];p.route=route;p.letter=g.letter;p.at=-1
    c.mark('nightpost','Opened a line of the night post')
    c.log('The pilot learns '+line(c,route)+' off by heart. A small crowd of letters gathers at the first landing.')
    if(route.length===3&&!c.done('cards:through')){
      c.mark('through','Carried the night post without missing a stop')
      c.give('cardsPouch')
    }
  })
}
function deliver(c,p){
  const k=p.route[++p.at]
  c.move(k)
  if(!p.delivery.includes(k)){
    p.delivery.push(k)
    c.give('coin',5);c.f.proofs+=2;c.log(post[k][5])
    if(k==='draughtsCourt')c.mark('answer','Brought Pearly a letter from home')
    if(p.delivery.length===9){
      c.give('gem',2);c.mark('addresses','Delivered nine packets of the night post')
    }
  }else c.log('A fresh bag of post for '+label(c,k)+'.')
}
export function postTravel(c,add){
  const p=c.f.verso.post
  if(!p||p.at<0||p.route[p.at]!==c.at)return
  const next=p.route[p.at+1]
  add('rvnext',next?'Sail on to '+label(c,next):'Sail back to the Silver Thimble',{hours:0,group:'Night post',hint:'Take the next boat now or leave the route by travelling elsewhere.'},()=>{
    if(next)deliver(c,p)
    else{p.at=-1;c.move(home);c.log('The last card slips neatly under the door of the Silver Thimble.')}
  })
}
export function after(c){
  const p=c.f.verso?.post
  if(p&&p.at>=0&&c.at!==p.route[p.at])p.at=-1
}
