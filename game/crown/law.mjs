// Optional constitutions from the Court of the Four Gates (bar). Read the
// sealed law only on adoption, then keep our own copy for local play.
// crown:envoy0..3 is a voluntary deposition from a living adult. Once
// made it survives their death and can be read in the corresponding estate.
import {lands,goods,gifts,powers,sub,adult,living,kinAt,person,idName,orders,short,spend,grant,free,quiet} from './common.mjs'

const laws={
  testament:['A right to name an heir','A named adult inherits ahead of every rival without a secession. You can also name a child and let the Commons govern until they come of age.'],
  electors:['A vote at every gate','Canvass for your nominee at the fiefs. A majority of three takes the crown without opposition and supplies an extra order at each refresh.'],
  ancestors:['A place for the dead','Visit a dead sovereign in the vault to appoint a regent. Their royal power replaces the living ruler’s. They can tutor children anywhere.'],
  service:['A crown for service','Royal adults who help win a battle can take the crown freely. They can also qualify by keeping watch at a double wall for six years.']
}
export const constitution=()=>({law:'',ghost:0,votes:[0,0,0,0],elected:false,envoys:[]})
export const regent=f=>person(f,f.ghost)
export const endorsed=(f,p)=>f.law==='electors'&&f.votes.filter(id=>id===p.id).length>=3
export const veteran=(f,p)=>f.law==='service'&&p.veteran
export const rightful=(f,p)=>f.law==='testament'&&p.id===f.heir||endorsed(f,p)||veteran(f,p)
export const lawText=f=>f.law?laws[f.law][0]+' · '+laws[f.law][1]+(f.law==='electors'?' Votes in land order · '+f.votes.map(id=>id?idName(f,id):'–').join(' / ')+'.':''):''
export function statute(c,add){
  const f=c.f
  const law=Object.keys(laws).find(k=>c.done('bar:'+k))
  if(!f.law&&law)add('adopt','Enact '+laws[law][0],{group:'The Four Gates',hint:laws[law][1]+' Permanent.'},()=>{
    f.law=law
    c.log('The new statute is read aloud at each of the four windows. In the outermost villages people come out of doors to hear it borne on the wind. '+lawText(f))
    grant(c,'statute','Brought the law of the Four Gates to the Yearwood')
  })
  if(f.ghost)sub(add,'release','Release '+idName(f,f.ghost)+' from the regency','Restore the reigning power.',()=>{
    f.ghost=0;c.log('The face in the mirror grows indistinct. The old chair swings round to face the people again.')
  },'The Four Gates')
}
export function nominee(c,add,p){
  const f=c.f
  if(p.age>=70){
    if(f.law==='ancestors'&&p.ruled&&p.id!==f.ghost)add('regent','Seat '+p.name+' as regent',{group:'The Four Gates',hint:'One order. '+powers[p.gift],disabled:orders(f)},()=>{
      spend(f);f.ghost=p.id
      c.log(quiet(f,'You put a hand mirror on the seat of the throne. On the other side of the glass '+p.name+' lays a long dead hand on the arm of the chair.'))
    })
    return
  }
  if(!adult(p)){
    if(f.law==='testament'){
      sub(add,'minor',f.heir===p.id?'Revoke the child’s claim':'Name '+p.name+' as child heir','If the throne falls vacant, the Commons govern until the child turns eighteen.',()=>{
        f.heir=f.heir===p.id?0:p.id;c.log(f.heir?'The child draws a sun with a crown upon it in the space reserved for a name.':'The child folds the document into a boat.')
      },'Succession')
    }
    const ghost=regent(f)
    if(ghost&&p.second<0&&p.gift!==ghost.gift)sub(add,'teach','Study with '+ghost.name,'Learn '+gifts[ghost.gift]+' as a second gift.',()=>{
      p.second=ghost.gift;c.log('The child practises in the mirror. The hand on the other side points out a little mistake.')
    },'The Four Gates')
    return
  }
  const i=p.land
  if(c.done('bar:justice')&&!c.done('crown:envoy'+i)&&!f.envoys.includes(p.id)&&!c.state.flags.bar?.probate?.law){
    const estate=['the Beacon','Flood Mill','the Garth','Salt Quay'][i]
    add('envoy','Send '+p.name+' to testify',{group:'The Four Gates',disabled:orders(f),
      hint:'One order. Take a poll at '+estate+' or clear one claim there. They return before the next division. One journey each.'
    },()=>{
      spend(f);f.envoys.push(p.id)
      c.mark('envoy'+i,'Sent a royal witness to '+estate)
      c.log(p.name+' comes back at moonrise with wet feet. “They want to know how many days you ought to have to change your mind about an inheritance.”')
    })
  }
}
export function canvass(c,add,i){
  const f=c.f,p=person(f,f.heir)
  if(f.law!=='electors'||!free(f,i)||!p||!adult(p)||f.votes[i]===p.id)return
  const cost=[0,0,0,0];cost[i]=p.land===i?0:2
  add('vote','Call a vote for '+p.name,{group:'The Four Gates',hint:'One order. '+(p.land===i?'Home candidate.':'Fund a procession for 2 '+goods[i]+'.')+' Replace any earlier pledge here.',
    disabled:orders(f)||short(f,cost)},()=>{
    spend(f,cost);f.votes[i]=p.id
    c.log('A boy goes through the crowd with the two bowls. He has to go back for a larger one for '+p.name+'. '+lawText(f))
  })
}
