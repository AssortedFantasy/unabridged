// The second gift can become a second royal power under one condition:
// the living sovereign has to let another adult share real responsibility.
// The bearer stays in their fief and can be moved. If the two cease to
// share a home, the linked reign pauses until they are reunited.
import {gifts,powers,partner,adult,kinAt,idName,orders,short,spend,quiet,grant,free} from './common.mjs'

const stories={
  '01':['The sheaf of swords','By sunrise every scythe in the field is polished bright. At a single whistle the whole line turns to face the road. Nothing moves on that road all summer.'],
  '02':['The floating harvest','The barges are lashed together with ropes of twisted straw. The first field to drift past the customs house is red with poppies.'],
  '03':['The milky way','Two people walk out into the fields with an apron full of stars. That winter when the snow comes down you can still see where the seed fell.'],
  '12':['The sea horse','The first horse through the surf has a green mane, the second a tail like a fish. They gallop round the walls fast enough to dry the stones.'],
  '13':['The knight of evening','For just one instant, as a hand goes to the hilt of every sword in the hall, you can see the whole night sky reflected in the steel.'],
  '23':['The boat in the moon','A sailor drops a little silver hook into the bowl of water. Above the trees the moon shivers and moves a little closer to the shore.']
}
export function secondCourt(c,add,p){
  const f=c.f
  if(f.king!==p.id||p.second<0||!adult(p))return
  const key=[p.gift,p.second].sort().join('')
  const [name,text]=stories[key]
  const tutors=kinAt(f,p.land).filter(q=>adult(q)&&q.id!==p.id&&q.gift===p.second)
  if(!tutors.length){
    add('share','Share the throne · '+name,{group:'Second gift',hours:0,disabled:'Bring an adult with first gift '+gifts[p.second]+' to the sovereign’s fief.',hint:powers[p.second]},()=>c.log('There is still a place to fill.'))
    return
  }
  for(const q of tutors)if(f.bearer!==q.id){
    add('twin'+q.id,'Share the throne with '+q.name,{group:'Second gift',
      hint:'One order, 2 stars. While both live together in a free fief without a regent, also use '+gifts[p.second]+'. '+powers[p.second],
      disabled:orders(f)||short(f,[0,0,0,2])||(!free(f,p.land)?'Free this fief first.':f.ghost?'Release the dead regent first.':'')
    },()=>{
      spend(f,[0,0,0,2]);f.bearer=q.id
      c.log(quiet(f,name+'\n\n'+text+'\n\n'+p.name+' moves a little to the left. '+q.name+' sits down in the space on the right.'))
      grant(c,'paired','Gave a second gift a seat on the throne')
    })
  }
}
export function jointTitle(f){
  const q=partner(f)
  return q?' With '+q.name+' · '+powers[q.gift]:f.bearer?' The second chair of '+idName(f,f.bearer)+' is vacant.':''
}
