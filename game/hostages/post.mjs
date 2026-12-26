// The last flying career. Generate a reachable double delivery by flying a
// *single* ordinary line first, then hanging a royal and a private mailbag
// on it. Rerunning a route cannot move the bags. All winds and heights fit
// in four numbers per pass. No random calls during view or retries.
import {stroke,gate,mark,launch,count,flightActions,flightScene} from './flight.mjs'
const crown=['a','b','c','d','e']
const home=['f','g','h','i','j']
const towns=['the foot of the tower','the weather vane','the old thorn tree','the bell rope','the lamp in the attic']
const targets=['the oak', 'a lady’s glove', 'a kitchen fork', 'a coil of green glass', 'a bucket on a pole']
const ordinary=['The wild geese are setting off in the wrong direction.','The snow slides over the edge of the world in a single white sheet.','A washing line takes off with all the shirts.','A piebald shadow keeps pace with you.','A market has set up on a little sheet of ice.']
function dispatch(f){
  switch(f.post?.outcomes.length||0){
    case 0:return {
      name:'Letters to the missing',intro:f.fallen?.length?'The army has asked you to deliver the pensions of '+f.fallen.join(', ')+'. The soldiers’ families want the last letters too.':'A veterans’ supper. The two old commanders want to invite the officers. The cooks have addressed five letters to people who served on foot.',
      state:'pensions and prizes',free:'soldiers’ letters',
      both:f.fallen?.length?'At every door there is money from the king and a letter in the hand that last shut it. One woman takes the packet without opening either. She has a grown son who has never seen his father’s writing.':'A dozen children sit down on the far side of a trestle. They have come to see if the supper for officers is really as good as the stories say. It is.',
      office:'At the head table Hurran opens his mouth to thank the ranks. He closes it again when he sees the empty benches.',
      local:'They take the medals out of the old oak box and sell them to make up the money. The soldiers are in good spirits. By midnight the cavalry are trying to make the soup on horseback.'
    }
    case 1:return {
      name:'The birthday post',intro:f.children==='bound'?'Pip and Nim have stopped writing home. Two royal physicians have prepared a report on their health. Bay has torn a page out of a book for each of them.':'Nim wants his aunt to be paid for his keep. Pip would rather have five stamps and the address of every girl ever given as a hostage.',
      state:'maintenance orders',free:'postage stamps',both:'Aunt Linn hangs up the new sign over the stable. HOME FOR HORSES AND GIRLS. Pip makes her take it down. “What about boys?”',
      office:'A respectable allowance is paid in gold on the next birthday. Three quarters of it goes towards a uniform. The tailor grows rich, the post office closes at noon.',
      local:'Pip’s first correspondent is ninety-seven. In the third letter she encloses a pin from the old flight harness and an invitation to use her lake.'
    }
    case 2:return {
      name:'The open house',intro:'Some of the tenants of the new country sleep in their boots. They are still afraid of falling out. Eren wants to put down roots. The builders have asked for a forest. The tenants want the doors to open from the inside.',
      state:'forestry warrants',free:'latches',both:'The first tree goes up through the schoolroom floor in the middle of a writing lesson. A locksmith takes a small branch and cuts the first of the new keys. By summer every tree has one house and every person a key.',
      office:'The timber comes. A handsome fence goes up round the yard with an enormous iron bolt on the outside.',
      local:'The runners carry the latches back in their mouths. Nobody can afford doors. The children open the air in front of them with a click.'
    }
    default:return {
      name:'The evening round',intro:'Baskets at the top for official mail, little tin boxes underneath for the ordinary post. You can fill them both.',
      state:'tax returns',free:'news of the valley',both:'The five postmen leave as soon as you arrive. Even the last village will get an answer by morning.',
      office:'The king’s packet reaches its destination with every seal intact. A boy on the quay is still waiting for his letter.',
      local:'The assessors get an unexpected evening off. At every door a lamp is lit.'
    }
  }
}
function makeLine(c){
  let pos={a:3,b:3}
  const line=[]
  for(let i=0;i<5;i++){
    const wind={w:c.rand(3)-1,e:c.rand(3)-1,marks:[]}
    const who=c.rand(2)?'E':'B'
    const steer=[-2,-1,0,1,2][c.rand(5)]
    const {a,b}=stroke(pos,wind,steer?who:'E',steer)
    const first=c.rand(2)?'E'+a:'B'+b
    let second=first[0]==='E'?'B'+b:'E'+a
    if(a===b&&c.rand(2))second='D'+a
    if(Math.abs(a-b)===2&&c.rand(2))second='T'+(a+b)/2
    if((a-b)*(pos.a-pos.b)<0&&c.rand(2))second='S0'
    line.push([wind.w,wind.e,first,second])
    pos={a,b}
  }
  return line
}
function build(c){
  const f=c.f,p=f.post,d=dispatch(f)
  const delivery=r=>{
    const royal=count(r,crown),privateBags=count(r,home)
    const extra=p.marshal?1:0
    const state=royal+extra>=4,free=privateBags>=4
    return {royal,privateBags,state,free,perfect:royal+privateBags===10}
  }
  return {
    title:d.name,job:'Hit four of either kind to deliver it. Aim for both.'+(p.marshal?' The courier covers one missing seal.':'')+' A trade requires the higher pilot to end lower.',
    gates:p.line.map(([w,e,m,n],i)=>gate(w,e,ordinary[i],[
      mark(m,crown[i],'seal '+(i+1),'A seal falls into the basket by '+towns[i]+'.'),
      mark(n,home[i],'letter '+(i+1),'The private packet goes out to '+targets[i]+'.')
    ])),
    block:r=>!delivery(r).free&&!delivery(r).state?'Go round again for four matching deliveries.':'',
    report(r){
      const v=delivery(r)
      return 'Royal seals '+v.royal+'/5 · Letters '+v.privateBags+'/5. '+(v.perfect?'Every address served.':v.state&&v.free?'Both routes covered.':v.state?'No delivery of '+d.free+'.':'No delivery of '+d.state+'.')
    },
    hint(r){
      const v=delivery(r)
      return (v.state?'5 coin. ':'')+(v.free?'Two ink. ':'')+(v.perfect?'3 bonus coin.':'')+' Accept this outcome.'
    },
    resolve(r){
      const v=delivery(r),score=v.royal+v.privateBags
      p.record=Math.max(score,p.record)
      if(v.state)c.give('coin',5)
      if(v.free)c.give('ink',2)
      if(v.perfect){c.give('coin',3);c.mark('ten','Carried every letter on the two routes')}
      if(p.outcomes.length<3){
        p.outcomes.push(v.state&&v.free?'both':v.state?'office':'local')
        if(p.outcomes.length===3){
          c.mark('post','Flew the post between the two countries')
          if(p.outcomes.every(x=>x==='both')){
            c.give('hostagesPost')
            c.mark('round','Gave the country two working posts')
          }
        }
      }else p.day=c.day
      c.log(v.free&&v.state?d.both:v.state?d.office:d.local)
      p.marshal=false;p.line=null;p.open=false
    }
  }
}
export function postalScene(c){
  const p=c.f.post
  if(c.f.run)return flightScene(c,build(c))
  const d=dispatch(c.f)
  return d.name+'\n\n'+d.intro+'\n\nSeals · '+d.state+' / Letters · '+d.free+'. A clean run on the first three routes with both kinds delivered earns a post horn. Best delivery '+p.record+'/10.'
}
export function postalActions(c,add){
  const f=c.f,p=f.post
  if(!p?.open){
    if(f.final==='rift'||p?.day===c.day)return
    add('round','Open the flying post',{hours:0,group:'The flying ledge',hint:'Fly for both the court and its people. '+(p?.outcomes.length===3?'Daily delivery.':'Three calls, then daily rounds.')},()=>{
      f.post??={outcomes:[],record:0}
      f.post.open=true;c.log('They once carried one another’s letters past two sets of guards. Bay has a plan to put the post on wings.')
    })
    return
  }
  if(f.run)return flightActions(c,add,build(c))
  const group='The flying post'
  if(!p.marshal){
    for(const k of ['K','L'])if(f[k])add('rider'+k,'Hire a '+(k==='K'?'Kestel':'Latch')+' rider',{hours:0,group,hint:'Spend one backing. Cover one missing seal for this assignment.'},()=>{
      f[k]--;p.marshal=true;c.log('A rider pulls up under the cliff and holds out a hat.')
    })
  }
  add('dispatch','Take off with both bags',{group,hours:2,hint:'Every stop is reachable on the same flight. Keep the route until you accept a delivery.'},()=>{
    p.line??=makeLine(c);launch(c,'post')
    c.log('The first five hooks go up at the windows. The people with no windows use poles.')
  })
  add('closePost','Put the post aside',{hours:0,group},()=>{p.open=false;c.log('You put the untaken letters back in the box.')})
}

