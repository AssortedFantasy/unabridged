import {start,plan,arrange,summary,field,docked,siteNames,sites,breeds} from './crown.mjs'
import {birthdayDoor} from './birthdays.mjs'
import {schoolDoor,logbook,plot} from './opposite.mjs'

// Each row gives a reef, the members that must feed together, and the
// event on success. Advance only when feeding. Landing delivers the party.
const journeys={
  milk:{
    title:'Milk teeth',
    start:'The keeper’s name is Paley. He has been posted a moon in lieu of six months’ wages. He reckons if he can get her weaned he can make a living taking people up to see the view.',
    legs:[
      ['Glade',[4],'The tooth cracks. A little girl in clogs steps out of the crack and offers you a turnip. Paley had forgotten the whole business of tenants.'],
      ['Loom',[0],'You anoint the new mountain with the juice of a white fruit. The girl draws a square on the hillside. This bit, she tells you, is for the school.']
    ],
    end:'Paley digs the old rates book out from under the winch. The girl enters her name in three letters. Kit. Then she draws the rain coming down on the roof of her house.'
  },
  post:{
    title:'The evening class',
    start:'Kit has a school site, a slate, a length of string and a bad opinion of teachers. “I want a night class. I haven’t got anybody to teach.” Collect a dark brood at the Bell Pasture and land it first.',
    legs:[
      ['Post',[1],'A single postbag, addressed to THE COUNTRY ABOVE MY HEAD. It is full of men and women in black coats with handkerchiefs tied round their books.'],
      ['Chime',[5],'The antlers make a soft landing for the new class. The oldest newcomer, a retired lighterman, has made a valiant attempt at his own name on both sides of his hat.']
    ],
    end:'On the way back Kit teaches all sixteen of them the letter I. “Come in the morning,” she says. “I’ll show you how to make yourself taller.”'
  },
  vows:{
    title:'A day and a night',
    start:'Two former sweethearts have found one another in Kit’s class. One will die if the sun reaches her. The other has never learned to breathe in the dark. They would like just one dance on the line between.',
    legs:[
      ['Loom',[4,5],'At the very narrowest point two front feet meet. The stags have raised their antlers to form a bower. Nobody at the wedding is quite sure where to stand.'],
      ['Dam',[2],'Someone throws the school slate. A white thread catches it before it can sail off into space. You run the thread back to the equator and pin the two houses together.']
    ],
    end:'The bride has thought of something. If two houses can meet across a line of silk, how far could you stretch a road? Kit draws a line between two dots. Paley starts cutting wood for the sleepers.'
  },
  spindle:{
    title:'Six black horses',
    start:'Four umbrellas hang upside down from the old mail rail. A copper wire joins them. The retired lighterman has invented a thunderstorm. He wants a team to draw it to his new home.',
    legs:[
      ['Chime',[5],'A pair of dark stags take the traces, their feet digging into the underside of the water.'],
      ['Post',[3],'Shuttles run out little strips of thunder. The umbrellas fill one after another. The handle of the last one kicks.'],
      ['Glade',[1],'Snow falls on the mountain. Kit’s first class in geography is devoted to finding it again.']
    ],
    end:'An hour later you are still shaking out your clothes. From now on you can carry weather in the lining of your coat.'
  },
  seal:{
    title:'A roof for the rain',
    start:'The iron rain has taken the roofs off a hundred houses. Beneath the clouds an old slater has stacked the last of the tiles. She has nowhere to lay them.',
    legs:[
      ['Cloud',[0],'The slater steps out of a cloud with a full hod. Every tile has a name scratched under the lip.'],
      ['Dam',[4],'You hold the stags in the falling iron. Each blow of a hoof knocks a nail into the new houses on the moon.']
    ],
    end:'From the pier, the roofs look like the scales of a silver fish. You cannot give them back the sky they lost. You can see, already, a kite in this one.'
  },
  flood:{
    title:'The drowned shift',
    start:'All the men made it out when the iron workings flooded. The pit ponies are still below. One of them has learned to open gates.',
    legs:[
      ['Chime',[3],'The ponies are swimming in circles round the last air pocket. The shuttles make a rope wide as a road.'],
      ['Cloud',[2],'Single file up a white ridge, an old grey at the rear. On the first patch of moon grass they all lie down and roll.']
    ],
    end:'There are horseshoes in the sky. Once a week the old miners come down to the lake with a pocketful of apples to see the teams.'
  },
  stitch:{
    title:'The long way round',
    start:'A band of travellers has spent weeks going round the mountain you stitched to the sky. Paley knows where they stop to boil the tea.',
    legs:[
      ['Loom',[3],'A shuttle finds a loop in the seam. You hang a brass kettle on it and get up steam.'],
      ['Cloud',[4],'There they are, all nine. The whole crowd could stand on the heel of your hand. At the sound of hammering they get up and run.'],
      ['Dam',[0],'The kettle blows its lid. The travellers have camped in a ring round the tea. They have no intention of getting out.']
    ],
    end:'You lend them a spoon to make a bridge to the village. By the time you come to get it back, somebody has built a toll house in the bowl.'
  }
}

const route=(m)=>journeys[m.route]
const target=([k,needs])=>siteNames[k]+' · '+needs.map(i=>breeds[i]).join(' + ')
function job(c){
  const {calf:m,sling:h}=c.f
  const r=route(m)
  if(!r)return ''
  const s=h?.stage||0
  return r.title+' · '+(s>=r.legs.length?'Surface intact.':r.legs.slice(s).map(target).join(' → ')+'. Feed in order on one dive.')
}
export function brief(c){
  const m=c.f.calf
  if(!m)return 'A brown paper parcel is eating the corner of the rates book. The keeper holds out a pen. “We’re going to need a name.”'
  if(m.view==='other')return logbook(c)
  if(m.view==='map')return 'Connect any two reefs with an extra two-way road while the moon is hitched. Standard pressure and air rules apply.\n'+(m.pin?'First end · '+siteNames[m.pin]:'Choose the first end.')
  return [plan(c),m.view?'':job(c),m.view||!m.road?'':'Moon road · '+m.road.map(k=>siteNames[k]).join(' ↔ '),
    !m.view&&m.twin?.active?'Opposite sphere set to sail with the moon.':''].filter(Boolean).join('\n\n')
}
export function reminder(c){
  const f=c.f,m=f.calf
  if(!m)return ''
  let task=job(c)
  if(!task){
    if(f.birthday)task='Return to Kit for her next birthday.'
    else if(m.twin?.active)task='Opposite sphere rigged.'
    else if(!m.done.includes('post'))task='Land dark broods and take on the evening class.'
    else if(!m.done.includes('vows'))task='Take on A day and a night to lay moon roads.'
    else if(!f.school)task='Visit Kit’s school.'
    else if(!m.twin?.end)task='Rig the opposite sphere.'
    else if(!m.done.includes('spindle')||f.end&&!m.done.includes(f.end))task='Ask Paley about the next passage.'
    else task=m.name+' carries the school.'
  }
  return 'Moon pen · '+task
}
export function underway(c,k){
  return summary(c,k)+(c.f.sling&&route(c.f.calf)?'\n'+job(c):'')
}
export function reefMeal(c,add,k,air,hull){
  const {calf:m,sling:h}=c.f
  if(!h)return
  if(c.done('below:school')&&!h.served){
    add('schoolbag',h.classroom?'Close the schoolbag':'Open the schoolbag',{hours:0,group:'The school',hint:'Once each dive, release one of Kit’s six specimens. Two families take its form.'},()=>{
      h.classroom=!h.classroom;c.log(h.classroom?'Six matchboxes, each with a neat label.':'You buckle the strap.')
    })
    if(h.classroom)for(let i=0;i<6;i++)add('class'+i,'Release '+breeds[i],{group:'The school'},()=>{
      const a=c.f.reefs[k].n,j=i>>1
      a[j]=Math.min(6,Math.max(0,a[j]+(i%2?2:-2)))
      h.served=true;h.classroom=false;c.log('A scrap of a school exercise book opens into a floating nursery. Under the glass the families are changing.')
    })
  }
  field(c,add,k,air,hull,fed=>{
    const leg=route(m)?.legs[h.stage]
    if(leg&&leg[0]===k&&leg[1].every(i=>fed.includes(i))){
      c.log(leg[2]);h.stage++
    }
  })
}
export function home(c,crash){
  const {calf:m,sling:h}=c.f
  if(!h)return
  const r=route(m)
  if(!crash&&r&&h.stage===r.legs.length){
    const id=m.route
    c.log(r.end)
    c.xp('wild',2);c.xp('heart');m.done.push(id)
    c.mark('moon'+id,r.title+' on the seventh moon')
    m.route=''
    if(id==='milk'){
      c.give('belowTooth')
      c.log('Kit gives you the milk tooth. Take it to Vale on the Unlit Landing. There is work for a moving mountain in the Half Light District.')
    }else if(id==='post'){c.give('belowGlass',2);c.log('Tuition comes to two moon glass.')}
    else if(id==='vows')c.log('At the moon pen you can now lay a direct road between any two reefs.')
    else if(id==='spindle'){c.give('belowWeather');c.log('The lighterman gives you a storm lining.')}
    else{c.give('belowBell');c.give('gem');c.log('Paley pays you with a bell and a precious stone.')}
  }
  docked(c,crash)
}

export function door(c,add){
  const m=c.f.calf
  add('pen','Visit the moon pen',{hours:0,group:'Drydock',hint:m?reminder(c):'Raise a tiny travelling moon alongside your sphere.'},()=>{
    c.move('belowPen')
    c.log(m?'On the other side of a small fence, the world turns.':journeys.milk.start)
  })
}
export const tenantItems={
  belowTooth:{name:'Moon’s milk tooth',desc:'A small mountain with a flat bottom. Bring it to the Unlit Landing.',slot:'charm',traits:{wild:1,spirit:2},tags:'stone light',value:15},
  belowWeather:{name:'Storm lining',desc:'A roll of thunder with four buttonholes. Turns with the wind.',slot:'back',traits:{rain:3,warmth:2,sail:1},tags:'cloth waterproof',value:22}
}
export function pen(c,add,channels){
  const f=c.f,m=f.calf
  const leave=()=>add('rail','Walk back to the launch rail',{hours:0},()=>{c.move('belowSlip');c.log('Water ticks down the rail.')})
  if(!m){
    add('namecalf','Open the parcel',{input:{label:'Name the new moon',initial:'Penny',limit:22},hint:'Opt into a travelling reef on future dives. You can leave it ashore at any time.'},name=>start(c,name))
    leave();return
  }
  if(m.view==='other')return plot(c,add,channels)
  if(m.view==='map'){
    for(const k of sites)if(k!==m.pin)add('pin'+k,siteNames[k],{hours:0,hint:m.pin?'Join to '+siteNames[m.pin]+'. Replaces any old road.':'Choose the first end.'},()=>{
      if(!m.pin){m.pin=k;c.log('You tap a pin into the chart.');return}
      m.road=[m.pin,k];m.pin='';m.view='';c.log('Between the two pins you stretch a length of silk. In the water beneath the pen the ends of a street meet with a soft bump.')
    })
    add('fold','Fold the map',{hours:0},()=>{m.pin='';m.view='';c.log('The pins come out.')})
    return
  }
  if(arrange(c,add))return
  leave()
  birthdayDoor(c,add)
  schoolDoor(c,add)
  const trade=(id,label,a,v,hint,fn)=>add('mill'+id,label,{group:'Keeper’s mill',hint:a+' amber, '+v+' velvet. '+hint,
    disabled:m.amber<a||m.velvet<v?'Not enough material.':''},()=>{
    m.amber-=a;m.velvet-=v;fn()
  })
  if(m.amber)trade('glass','Blow a day into glass',2,0,'One moon glass.',()=>{
    c.give('belowGlass');c.log('Paley tightens his lips and blows until the glass fills with afternoon.')
  })
  if(m.velvet)trade('cloth','Beat the nap off the velvet',0,1,'One cloth and one ink.',()=>{
    c.give('cloth');c.give('ink');c.log('Under the black nap, a bolt of fine white cambric.')
  })
  if(m.done.includes('milk')&&!m.blind&&!c.done('lantern:hand'))trade('blind','Build a travelling eclipse',2,2,'Invert one bed without the shadow box, or bring a second cutout to use with it.',()=>{
    m.blind=true;c.log('A strip of black sail runs once daily round the moon. The light catches on its ragged edge.')
  })
  for(const id of ['milk','post','vows','spindle',f.end]){
    if(!id||m.done.includes(id)||m.route===id)continue
    if(!m.done.includes('milk')||(id==='vows'&&!m.done.includes('post')))continue
    const r=journeys[id]
    add('carry'+id,'Take on '+r.title,{group:'Passages',hours:0,hint:r.legs.map(target).join(' → ')+'. Replaces your current passage.'},()=>{
      m.route=id;m.awake=true;c.log(r.start)
    })
  }
  if(m.done.includes('vows'))add('map','Lay a moon road',{hours:0,hint:'Join any two reefs while the moon is hitched.'},()=>{
    m.view='map';m.pin='';c.log('The map is drawn on the lid of a biscuit tin. A few islands shake off as you open it.')
  })
}
