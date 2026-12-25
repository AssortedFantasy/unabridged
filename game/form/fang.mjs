// A swarm is both player and labour force. Each five-hour brood yields
// three adult companies plus diet bonuses. Pupae mature on the road.
import {wounded,action,cash,diet,moment,towns,travel,price,route,hint} from './body.mjs'
import {grade,hand,tact} from '../brew/matter.mjs'
import {has} from './vat.mjs'
const names=['Crown','Hand','Nose','Gullet']
const roles=[
  'Each pair adds one Heart and Speech. With three, some wear human expressions for you. The first daily payment of at least 4 coin draws back half its value up to 8.',
  'Each adds Might and one Blade per pair. Three or more add one Guard and bring home an extra bar when smelting.',
  'Each adds Sight and Stealth. Two or more rob a cart on every third new public road. Each road counts once a day, in either direction.',
  'Each adds one hour of stamina between losses. A pair can grow a new company while you sleep.'
]
const total=b=>b.parts.reduce((a,x)=>a+x,0)
// A small swarm can cross roads in no time. The cart on a road is the
// same one in both directions until dawn. Keep partial progress overnight.
const cart=(b,from,to,day)=>{
  if(!route.includes(from)||!route.includes(to))return
  const road=[from,to].sort().join(':')
  if(b.cartDay===day&&b.roads.includes(road))return
  return road
}
const cargo=to=>({
  woods:'wood',fen:'herb',mine:'ore',coast:'salt',pass:'oil',market:'cloth',still:'ink'
})[to]||'fish'
const arrangement=b=>names.map((k,i)=>k+' '+b.parts[i]).join(' · ')
const dietTags='meat herb food fish animal grain sugar honey poison bait insect fungus leather root fruit'
function clutch(c,id){
  return Math.min(7,2+grade(c,id)+(has(c,id,'meat fish insect bait poison')?2:0)+(c.rank('wild')>=5?1:0))
}
// Employed pairs still belong to their role, even while a brood hatches.
const capacity=(b,i)=>b.work?.i===i?2:4
function addYoung(b,n){
  const old=total(b)
  for(let j=0;j<n&&total(b)<(b.work?10:12);j++){
    const slots=b.parts.map((n,i)=>n<capacity(b,i)?n:Infinity)
    const i=slots[b.favour]===Infinity?slots.indexOf(Math.min(...slots)):b.favour
    b.parts[i]++
  }
  return total(b)-old
}
function loss(c,b,n){
  const start=total(b)
  for(let j=0;j<n&&total(b)>2;j++){
    const i=b.parts.indexOf(Math.max(...b.parts))
    b.parts[i]--
  }
  if(start>total(b))c.log('A little black heap in the bed of your shirt. '+(start-total(b))+' companies lost. '+total(b)+'/12 remain. Lay eggs under Body.')
}
const trades=[
  ['Carry thoughts for a stranger','Crown',0,
    'The woman on the bench has a paper bag of apple cores and a terrible stammer. She points to a gentleman coming up the steps. You take that small company of beetles which knows how to arrange itself into a listening face and set it on her sleeve.',
    'For the first time in forty years they have had a conversation which required no one to wait in the passage. On your return the woman is crying and pushing an apple into each of your hands.',
    {coin:11,bread:3}],
  ['Go down the drain','Hand',1,
    'A groom has dropped a little leather purse down the drain. He will pay handsomely to have it back before his employer gets wind of it. Your stronger ones go down carrying lead shot. It takes a surprising amount of weight to sink one of you.',
    'At the bottom there is treasure from all over the city. They’ve brought the purse and three very good rings. The groom kisses each ring and puts it back in the purse.',
    {coin:8,iron:2,gem:1}],
  ['Find the other end of the rope','Nose',2,
    'Where the carters park there’s a little dog that howls all night. Somebody has bitten out its tongue. You send your keenest mouths under the boards to find what it smells.',
    'It is a litter of five running to fat on stolen scraps from the kitchens. There’s a rope round one small neck, come loose at the other end. The company bring it to you. Nobody asks for the pups.',
    {rope:2,fish:4,brewMolar:2}],
  ['Tend the sleepers','Gullet',3,
    'The medicine makes a person very thirsty. The men in the long ward have been told to call out for a drink, but their tongues are so swollen they can hardly breathe. You leave your patient ones at the ends of the beds.',
    'The nurse is asleep with her heels on the stove bar. You tuck your little ones behind your tongue. There’s something of the flavour of each patient there, faint and very salty.',
    {herb:5,formMilk:2}]
]
export default {
  title:'The many mouths',short:'Beetles',
  offer:'A colony in your clothes. Reassign four kinds of beetles for different traits or send them to work. Heart −2 before Crown bonuses. Long work and injuries cost companies. Feed eggs to replace them. A small swarm slips along roads for free.',
  birth:'She gives you one last spoonful of water. When you try to say thank you the water drops through the spaces in your throat. Then you say it again, in a hundred voices so small she has to put her cheek right up to yours. One of your feet gets out through a hole in the sock and runs to the door.',
  init:()=>({parts:[2,2,2,2],favour:1,age:0,brood:null,work:null,served:[],paid:0,track:0,from:null}),
  stats(c,b){
    const [h,x,s,g]=b.parts
    return {heart:-2+Math.floor(h/2),speech:Math.floor(h/2),might:x,blade:Math.floor(x/2),guard:Number(x>=3),sight:s,stealth:s,guile:s>=3?2:s>=1?1:0,haul:g-2,craft:x>=2?1:-1}
  },
  view(c,b){
    return total(b)+'/12 companies · '+arrangement(b)+'. '+b.age+'/'+(5+b.parts[3])+' work hours before a loss. Lose one more for taking damage. Larger groups go first. At four companies or fewer, linked roads take one hour less.'+(b.parts[2]>=2?' Cart tracks '+b.track+'/3. Each public road counts once per day.':'')+'\n\nHatch first into '+names[b.favour]+'. '+(b.brood?b.brood.n+' young due in '+(b.brood.due-c.hour)+'h. ':'Feed the colony to start a brood. ')+(b.work?'Two '+names[b.work.i]+' places reserved. Collect in '+c.place(b.work.at).name+(b.work.due<=c.hour?' · ready.':' · '+(b.work.due-c.hour)+'h left.'):'Find jobs in towns.')
  },
  change(c,b){
    const small=total(b)<=4,nose=b.parts[2]
    if(small||nose>=2)return a=>{
      if(!travel(a))return
      if(small)price(a,'Through cracks',-1)
      const to=a.id.slice(3)
      if(nose>=2&&cart(b,c.at,to,c.day))hint(a,b.track===2?'Cart · bread, '+c.item(cargo(to)).name+' and '+(nose-1)+' coin':'Cart tracks '+(b.track+1)+'/3')
    }
  },
  tick(c,b,from,to){
    if(b.brood&&b.brood.due<=to){
      const n=addYoung(b,b.brood.n)
      c.log('A dry noise under your arm. '+n+' young companies joining you. '+arrangement(b)+'.')
      b.brood=null
    }
    if(b.work&&from<b.work.due&&b.work.due<=to)c.log('A single beetle walks the length of your tongue and comes to rest under the top lip. The job is done. Collect your workers from '+c.place(b.work.at).name+'.')
  },
  after(c,b,a,p){
    const [h,x,,g]=b.parts
    if(a.id==='rest'){
      if(g>=2&&addYoung(b,1))c.log('Enough food in the gullet for a new company. You take in the shape of the room through its eyes.')
      b.age=0
    }
    if(h>=3&&(a.cost.coin||0)>=4&&c.day!==b.paid){
      b.paid=c.day;c.log('The face comes together handsomely at the right instant. Your change · '+cash(c,{coin:Math.min(8,Math.floor(a.cost.coin/2))})+'.')
    }
    if(x>=3&&a.id==='smelt'){c.give('iron');c.log('Your hands divide and work both ends of the mould. An extra iron bar.')}
    if(travel(a)&&p.flags.form.body.parts[2]>=2){
      const day=1+Math.floor(p.hour/24),road=cart(b,p.at,c.at,day)
      if(road){
        if(b.cartDay!==day){b.cartDay=day;b.roads=[]}
        b.roads.push(road)
        if(++b.track===3){
          b.track=0
          c.log('You draw back a little breath through the nose. Bags, boxes and one very surprised horse. The foragers bring '+cash(c,{bread:1,[cargo(c.at)]:1,coin:p.flags.form.body.parts[2]-1})+'.')
        }
      }
    }
    if(action(a))b.age+=a.hours
    const cost=Math.floor(b.age/(5+g))+Number(wounded(c,p)&&a.hours>=0&&!a.id.startsWith('wear:')&&!a.id.startsWith('remove:'))
    b.age%=5+g
    if(cost)loss(c,b,cost)
  },
  act(c,b,add){
    if(!b.brood&&diet(c,add,'lay','Feed and lay eggs',dietTags,'Meat, insects, plants or food. Hatch after five hours, sooner with Wild 4. Twelve companies at most.',
      k=>clutch(c,k)+' companies. New growth goes first to '+names[b.favour]+'.',k=>{
        const n=clutch(c,k),hours=c.rank('wild')>=4?3:5
        b.brood={n,due:c.hour+hours};c.log('You take the food to pieces. Under your shirt a cluster of glistening eggs swings from the web of little legs. '+n+' companies developing.')
      }))return
    if(b.from!==null){
      const i=b.from
      add('loose','Cancel rearrangement',{hours:0,group:'Society'},()=>{b.from=null;c.log('You shake out your cuffs.')})
      for(const [j,title]of names.entries())if(j!==i)add('place'+j,'Move one to '+title,{group:'Society',hours:0,hint:roles[j],disabled:b.parts[j]>=capacity(b,j)?(b.work?.i===j?'Two places reserved for returning workers.':'Full.'):!b.parts[i]?'Source empty.':''},()=>{
        b.parts[i]--;b.parts[j]++;b.from=null
        c.log('For a moment the world looks completely strange. '+arrangement(b)+'.')
      })
      return
    }
    for(const [i,title]of names.entries())add('source'+i,'Move from '+title+' · '+b.parts[i],{group:'Society',hours:0,hint:roles[i],disabled:!b.parts[i]?'Empty.':''},()=>{
      b.from=i;c.log('You put your mouth to the collar and whistle. One company comes to the surface.')
    })
    add('favour','Favour '+names[(b.favour+1)%4]+' at hatching',{hours:0,group:'Society'},()=>{
      b.favour=(b.favour+1)%4;c.log('You warm a spot in the lining near the '+names[b.favour]+'.')
    })
    if(b.work){
      const {i,due,at}=b.work
      add('pay','Recall workers in '+c.place(at).name,{group:'Piecework',disabled:c.at!==at?'Meet them on site.':c.hour<due?'Wait '+(due-c.hour)+'h.':''},()=>{
        b.work=null;b.parts[i]+=2
        c.log(trades[i][4]+' Received '+cash(c,trades[i][5])+'.')
        if(!b.served.includes(i))b.served.push(i)
        c.xp(i%2?'craft':'heart',2)
        if(b.served.length===4)moment(c,'society','Found a use for every mouth','When they come up from the last job the workers are carrying rolled strips of paper in their mouths. Every strip bears a different name. You have to sit by the roadside for a long time, thinking what to do about this. In the end you give them a pocket each in your coat.')
      })
    }else if(towns.includes(c.at)){
      for(const [i,[title,role]]of trades.entries()){
        const d=Math.max(3,10-Math.floor((i%2?hand(c):tact(c))/2))
        add('send'+i,title,{group:'Piecework',hint:'Leave two '+role+' companies for '+d+'h. They keep their places until you return.',disabled:b.parts[i]<2||total(b)<4?'Need two of this kind and four in all.':''},()=>{
          b.work={at:c.at,i,due:c.hour+d};b.parts[i]-=2
          c.log(trades[i][3])
        })
      }
    }
  }
}
