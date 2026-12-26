import {prose,change,scrap,forecast,home} from './common.mjs'
// The college accepts a visit without enrolment. Graduates bring scPin.
// Visiting a station already mapped for atlas also teaches independent travel.
export function destinations(c){
  const f=c.f
  const places=[
    ['vine','v','The guest book',{nv:1,pv:1,b:1},
      'Every wall in the Cantons means a new way to say hello. You keep a dictionary on the back of your hand.','Nel interviews the wall builders. § would like to know which language they swear in if a stone falls.'],
    ['glass','r','Bare feet in the sky',{nr:2,pr:1},
      'Nel waves at the children overhead. One sits down to watch the baby kick.','For the only time in their lives they walk on the sky. You keep a frightened eye on their reflections in the grass.'],
    ['quay','h','A rope end',{nh:2,ph:1},
      'Nel learns a bend that won’t slip. You use it to tie the baby to your chest.','When the great rope goes slack the ferryman lets them mend it. They sit on opposite sides passing a shuttle back and forth.'],
    ['woods','r','A strip of bark',{pr:2,nr:1},
      'He falls asleep with his eyes wide open on the bright leaves passing overhead. Nel shows you how to pull the hood forward.','They learn to whistle through grass. The sound follows you for miles after the lesson should by rights be over.'],
    ['free','v','A model house',{pv:2,nv:1,jar:2},
      'You sing outside the tobacconist’s shop. The baby makes a grab for the smoke. The crowd throws money at Nel.','Nel plays a great lady at a window. § plays the window. The tobacconist asks if they’d come again tomorrow.'],
    ['coast','h','A chalk castle',{ph:2,pair:1},
      'An entire fortified village goes up around his sleeping head.','They build two sand kingdoms. It takes five waves to join them and another three to make them disappear.']
  ]
  if(c.state.flags.school){
    const grad=c.done('school:graduate')
    places.unshift(['scHall','v','Silver thread',grad?{nv:2,pv:2,b:2,pair:1}:{nv:1,pv:1,pair:1},
      grad?'The staff remember you. They borrow the pram for a practical in getting a prisoner out of gaol.':'The baby is deeply moved by the professional mourners. They try to match his volume.',
      grad?'An old student’s privilege. Each child may try one lesson. By supper they have ransomed a turnip and escorted it safely out of gaol.':'Nel wants to know why there are so many doors. § wants to know why there are so many locks.'])
  }
  if(c.state.flags.atlas?.finish)places.push(['sky','r','A wing feather',{pr:2,nr:2,pair:1},
    'The swifts come down close to look at the newest member of the Survey.','They measure the distance between two stars with the chain. You get the same answer twice, which you have never managed yourself.'])
  return places.filter(([at])=>!f.trips.includes(at))
}
export function trips(c,add){
  const f=c.f
  for(const [at,h,t,e] of destinations(c))add('visit'+at,'Set out for '+c.place(at).name,{hours:0,hint:forecast(f,e)+'. '+t+'. Walk there and take the outing for one Sunday.'},()=>{
    f.trip=at;f.page=''
    c.log('Bena folds up a parcel of sandwiches. Travel to '+c.place(at).name+' and spend a Sunday there, or call it off at the Row.')
  })
}
export function away(c,add){
  const f=c.f
  if(!f.trip)return
  if(c.at===home){
    add('cancel','Unpack the picnic',{hours:0,hint:'Cancel the outing at no cost.'},()=>{f.trip='';c.log('You have a picnic under the kitchen table instead.')})
    return
  }
  if(c.at!==f.trip)return
  const [at,h,t,e,early,late]=destinations(c).find(([at])=>at===f.trip)
  add('picnic','Spend Sunday with the children',{hint:forecast(f,e)+'. Return to Damson Row afterwards.'},()=>{
    f.doneToday.push('trip');f.trips.push(at);f.trip='';f.left--
    change(f,e);scrap(f,h,t)
    c.xp('heart')
    c.log(prose(f,f.leaf<2?early:late))
  })
}
