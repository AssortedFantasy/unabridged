// The packet mouse of sail:packet couples three oars. The alternative
// home-built mouse follows regatta:echo. sail:show gives the parallel vane.
import {kick,plan,orders,flotilla,ids,brief,who,square,waters} from './pitch.mjs'
import {chart,call,outcome} from './live.mjs'
import {sides} from './club.mjs'
export const stages=[
  {team:0,targets:['B2','B3','B5'],name:'The school run',intro:'The bath children hang their bags from three pegs. “Leave the ball under each one for us. We’ll try to stop you.”',after:'At the last peg the mouse tries to get into the bag. There’s a ham sandwich in there, sawn in half to show two ragged pink edges.'},
  {team:1,targets:['A3','C4','B5'],name:'Meat round',intro:'The butcher has a black book of debts. Fetch the signatures while his sons are trying to play a game of keelball around you.',after:'Three wet signatures. The butcher fumes at the last one. “He owes me for three pounds of lard, and he signs with a little drawing of a fire.”'},
  {team:2,targets:['B1','A5','C4','B5'],name:'The late lamps',intro:'The lamp district in four little models on the pitch. Start by taking back your own doorstep. The others have the ball.',after:'A tiny light comes on in a tiny window. Behind it is a tiny lamp district. You have to look away.'},
  {team:5,targets:['A1','C1','B5','C5'],name:'Band rehearsal',intro:'Each delivery adds one more brass instrument to the band. The men in swimming drawers have promised to defend the town’s right to a quiet morning.',after:'On the last note the entire bridge springs two inches into the air. The bathers are carried shoulder high down the street with their hands over their ears.'},
  {team:4,targets:['A5','B1','C5','B5'],name:'Mail for the dyers',intro:'The old red silk comes out. There’s a sack of letters marked for each of the dye houses in turn. Red hands from the water reach for them.',after:'They march the letters to the dyers in person. The last of them asks for directions to a house that slid into the water eighty years ago. A swimmer goes out and waits to sign for it.'}
]
const compass='urdl',arrow='↑→↓←'
export function fleetStart(i,line){
  const {pitch,boats}=sides[stages[i].team]
  return {i,p:kick(pitch,[...line,...boats],+(i===2)),step:0}
}
export function signals(a,vane){
  const {i,p,step}=a,s=stages[i],r=plan(p,sides[s.team].style)
  const opts=[]
  function option(id,label,codes){
    const res=flotilla(p,codes,r)
    const hit=!res.carrier&&square(res.landing)===s.targets[step]
    opts.push({id,label,res,hit,next:{i,p:res.q,step:step+Number(hit)}})
  }
  for(let j=0;j<4;j++){
    for(const fan of vane?[1,0]:[1]){
      const codes=[0,1,2].map(k=>ids[k]+compass[(j+(k-1)*fan+4)%4]+'1')
      option((fan?'fan':'line')+j,codes.map((z,k)=>ids[k]+arrow[compass.indexOf(z[1])]).join(' '),codes)
    }
  }
  for(const o of orders(p,0))if(o.pass!=null)option(o.id,ids[o.i]+' '+brief(o),[o.id])
  return {r,opts}
}
export function mouseScene(f){
  const a=f.run
  if(!a)return 'The little pilot in her cage on the tiller. One signal for all three boats, or one throw instead. Deliver the ball in order, against a side playing ordinary keelball. '+f.mails.length+'/'+stages.length+' rounds cleared.'+(f.vane?' The rudder also lets you row in parallel.':'')
  const {i,p,step}=a,s=stages[i],r=plan(p,sides[s.team].style)
  return s.name+' · beat '+(p.beat+1)+'/16 · ball '+who(p)+' · rivals scored '+p.score[1]+'/2.\n'+chart(p)+'\n'+call(p,r)+'\nEnd with the ball on your side at '+s.targets.slice(step).join(' then ')+'. Ordinary goals reset positions.'
}
function row(c,add){
  const f=c.f,a=f.run,s=stages[a.i]
  const {opts}=signals(a,f.vane)
  for(const {id,label,res,hit,next} of opts){
    const g=id.startsWith('fan')?'Fan':id.startsWith('line')?'Parallel':'Throw instead'
    add('mouse'+id,label+' · '+outcome(res)+(hit?' · delivered':''),{hours:0,group:g},()=>{
      f.run=next
      const report=res.moves.map(m=>ids[m.i]+' '+brief(m)).join(', ')||'No clear stroke'
      c.log(report+'. '+(res.reply?ids[res.reply.i]+' '+brief(res.reply):'The red order drops out')+'. Ball '+res.finish+'.'+(hit?' Signed at '+s.targets[a.step]+'.':''))
      if(next.step===s.targets.length){
        f.run=null
        c.log(s.after)
        if(!f.mails.includes(a.i)){
          f.mails.push(a.i)
          c.give('coin',6);c.xp('wild',2)
          if(f.mails.length===3&&!f.vane){
            f.vane=true
            c.log('Jorry copies the working of a sea rudder from a picture. You can now order all three boats in parallel.')
          }
          if(f.mails.length===5){
            c.mark('carrier','Made every delivery on the Nine Nails run')
            c.give('regattaBag')
            c.log('Your bag has a divide down the length of it. Letters one side, sandwiches the other. The people at the packets on the Pear Sea know what it means.')
          }
        }
      }else if(res.q.beat>=16||res.q.score[1]>=2){
        f.run=null;c.log('The water takes the post. You can try the whole round again.')
      }
    })
  }
  add('mouseQuit','Abandon this round',{hours:0,group:'Post'},()=>{f.run=null;c.log('The pilot goes to sleep, nose under tail.')})
}
export function mouse(c,add){
  const f=c.f,group='Post on the water'
  if(f.run)return row(c,add)
  stages.forEach(({name,team,targets,intro},i)=>{
    if(i>=3&&!f.vane)return
    const field=waters[sides[team].pitch]
    add('round'+i,name+(f.mails.includes(i)?' · cleared':''),{group,hint:targets.join(' → ')+'. '+field.text},()=>{
      f.run=fleetStart(i,f.line)
      c.log(intro+' You have sixteen beats. Concede twice and the round is lost.')
    })
  })
  add('mouseCard','Check the delivery rules',{hours:0,group},()=>c.log('Signal one step apiece for 1, 2 and 3, in order. A blocked boat stays put. You can bump a rival to take the ball or spoil their call. Nobody on your team rests. Pass instead to move only the ball.\n\nDeliver in order. The ball needs to end the beat in your hands at the address. Rivals play ordinary keelball. When either side scores, the boats reset after counting deliveries. Finish within sixteen beats before they score twice. Clearing the first three rounds or bringing the playhouse rudder from the Magpie opens the other two.'))
  add('mouseOut','Put away the tiller',{hours:0,group},()=>{f.mouse=false;c.log('The tiller goes back in its cloth bag.')})
}
