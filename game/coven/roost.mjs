import {stations,stores,roundNote} from './round.mjs'

// Only public hubs. Remote calls can't land a player inside a gated place.
const yieldAt={
  woods:'wood',fen:'herb',pass:'oil',mine:'ore',ruin:'iron',quay:'fish',coast:'salt',
  free:'cloth',vine:'bread',high:'rope',sun:'oil',fell:'wood',under:'fish',court:'ink',
  sky:'rope',still:'herb',clock:'iron',rim:'salt',jade:'herb',steppe:'bread',frost:'ore',
  red:'iron',glass:'ink',spire:'cloth',ink:'ink',bone:'salt',orchard:'wood',veil:'cloth',brass:'iron'
}
const cap=f=>3+Number(f.found)+Number(f.fate==='leave')
const special=(c,at)=>c.item(yieldAt[at]).name
const ready=(c,r)=>Math.max(0,Math.min(3,Math.floor((c.hour-r.since)/24)))
export const outside=c=>c.f.circle&&c.wears('covenPin')&&stations.includes(c.at)
export const onWing=c=>c.f.wing===c.at
export function viewRoosts(c){
  const f=c.f
  return [roundNote(c),stores(c),'Roosts '+f.roosts.length+'/'+cap(f)+' · '+f.tides+'/6 tides. Each empty nest catches one parcel per day, up to three.',
    ...f.roosts.map(r=>c.place(r.at).name+' · '+ready(c,r)+' '+special(c,r.at))].filter(Boolean).join('\n')
}
export function roosts(c,add){
  const f=c.f, home=c.at==='covenPool', here=f.roosts.find(r=>r.at===c.at)
  if(!home&&!onWing(c)){
    add('open','Open the Goose pin',{hours:0,hint:roundNote(c)+' '+stores(c),group:f.circle},()=>{
      f.wing=c.at;c.log('Two blue eyes open in the metal.')
    })
    return
  }
  const short=f.tides?'':'Catch a tide at Gander Pool, or ask Kiel to sing.'
  const close=()=>{f.wing='';f.menu=''}
  const fly=(id,at,n)=>{
    add(id,'Fly to '+c.place(at).name,{group:'Goose flight',hours:0,hint:n?'Spend one tide.':'Your shadow knows the way.',disabled:n?short:''},()=>{
      f.tides-=n;close();c.move(at);c.log('The first few yards, you have to run like a fool, flapping your arms. Then the ground gives way.')
    })
  }
  if(!home){
    for(const pair of f.streets)if(pair.includes(c.at)){
      const end=pair.find(k=>k!==c.at)
      add('cross'+end,'Cross to '+c.place(end).name,{group:'Streets of shade',hours:0,hint:'Free in either direction.'},()=>{
        close();c.move(end);c.log('For a moment both towns lie against each other like leaves pressed in a book.')
      })
      add('unpick'+end,'Unpick street to '+c.place(end).name,{group:'Streets of shade',hint:'Lose this connection. Build another between roosts at Farbank.'},()=>{
        f.streets=f.streets.filter(p=>p!==pair);c.log('The shadow of a street curls up and blows away.')
      })
    }
    // Always a way to get back to the hall, even for the first visit to each station.
    if(!f.tides)add('trudge','Follow the geese to Gander Pool',{hours:3,hint:'No tide needed.'},()=>{
      close();c.move('covenPool');c.log('They walk in single file. The smallest goes last and waits whenever you stop.')
    })
    else fly('pool','covenPool',1)
    if(!here)add('nest','Set a roost · '+special(c,c.at),{
      cost:{wood:1},hint:'Gather a parcel each day here. Fly to this post from other stations.',
      disabled:f.roosts.length>=cap(f)?'Full. Dismantle a roost at Gander Pool.':''
    },()=>{
      f.roosts.push({at:c.at,since:c.hour});c.log('A young goose tries out the new platform, bouncing on its feet. It will collect '+special(c,c.at).toLowerCase()+'.')
    })
    if(!f.tides&&here)add('wave','Sleep under the roost for a tide',{hours:4},()=>{
      f.tides=1;c.log('When you wake, the tide is in.')
    })
  }else{
    add('tide','Wade out for two tides',{hours:c.rank('wild')+c.trait('sail')>=4?1:3,disabled:f.tides>=6?'Already full.':''},()=>{
      f.tides=Math.min(6,f.tides+2);c.log('You coax the water up the legs of your trousers, wring it out into a bottle and cork it.')
    })
    if(c.state.bag.fenWax&&f.tides<6)add('wick','Light a lamp on the pool',{hours:0,cost:{fenWax:1},hint:'Fill all six tides.'},()=>{
      f.tides=6;c.log('In the black water the flame has a tail half a mile long. It swims straight to you.')
    })
  }
  for(const r of f.roosts){
    const name=c.place(r.at).name,local=r===here, n=ready(c,r),fare=local||f.fate==='leave'||here&&f.verdict==='law'?0:1
    if(!local)fly('fly'+r.at,r.at,1)
    if(n)add('call'+r.at,'Collect '+n+' '+special(c,r.at)+' · '+name,{hours:0,group:'Parcels',hint:fare?'Spend one tide.':'Free collection.',disabled:fare?short:''},()=>{
      f.tides-=fare;c.give(yieldAt[r.at],n)
      r.since=c.hour-(c.hour-r.since)%24
      c.log('The birds knot up your parcel in the discarded veil of a bride.')
    })
    if(home)add('drop'+r.at,'Dismantle · '+name,{group:'Abandon a post',hint:'Lose any waiting parcels. Recover the wood.'},()=>{
      f.roosts=f.roosts.filter(q=>q!==r);c.give('wood');c.log('A storm of wings. The pole comes back polished smooth.')
    })
  }
  add('fold',home?'Leave the roosts':'Close the Goose pin',{hours:0},()=>{close();c.log('A brief ruffle of feathers.')})
}
