import {lands,gifts,person,living,sub,grant,addGoods,quiet,seat,adult} from './common.mjs'
import {skills} from './house.mjs'
import {towers} from './towers.mjs'

export const tree='crownTree'
export const towerRewards={
  crownDouble:{name:'Sword and shadow',desc:'A sword on both sides of the light.',slot:'hand',traits:{blade:2,stealth:2},tags:'weapon metal',value:32},
  crownSail:{name:'Sail of the west wind',desc:'A corner of the sky held down with lead shot.',slot:'back',traits:{sail:3,speed:1},tags:'cloth',value:30},
  crownBird:{name:'Herald starling',desc:'It will sing you all the news from yesterday if you ask.',slot:'charm',traits:{speech:2,sight:2},value:27},
  crownWeek:{name:'A week in a rose',desc:'Seven mornings are folded up in this flower. It will always be fresh.',slot:'charm',traits:{heart:2,vigor:6},tags:'flower',value:34}
}
export const treestate=()=>({oath:false,climb:null,cities:[0,0,0,0],mem:[],ending:'',reunited:false,kept:false,record:false})
const found=c=>c.state.flags.archive?.read?.includes('born')
const sample=[
  {id:-1,name:'Oren',age:42,gift:-1,second:-1},
  {id:-2,name:'Epp',age:18,gift:-1,second:-1}
]
const copies=[
  {id:-3,name:'Fia’s likeness',age:19,gift:0,second:2},
  {id:-4,name:'Iva’s likeness',age:46,gift:1,second:3}
]
const available=c=>[...sample,...(found(c)?copies:[]),...living(c.f)]
const who=(f,id)=>person(f,id)||[...sample,...copies].find(p=>p.id===id)
const ages=(f,t)=>t.team.map((id,j)=>who(f,id).age+(j?-1:1)*t.shift)
const teamlabel=(f,t)=>t.team.map((id,j)=>who(f,id).name+' '+ages(f,t)[j]+' · rung '+t.pos[j]+'/4').join(' / ')
const atop=t=>t.history.length===8
const near=t=>towers[t.i].echo.slice(0,2).every((v,j)=>v===t.pos[j])
const rung=(t,j)=>towers[t.i].path[j][t.pos[j]]
const seen=(f,t)=>t.history.some(h=>h.echo)||f.mem.includes(t.i)
const echo=t=>towers[t.i].echo.slice(2).join(' · ')
const left=t=>t.history.filter(h=>h.help).length
const allowance=f=>1+Math.min(2,f.horns)

function attempt(f,t,j,help=false){
  const p=who(f,t.team[j]),a=ages(f,t)
  const [dir,min,max,gift,name,prose]=rung(t,j)
  const sign=dir||((t.i===2?t.history.length:t.pos[1-j])%2?-1:1)
  const delta=help?0:6*sign, age=a[j]+delta, partner=a[1-j]-delta
  const ok=age>=min&&age<=max,open=skills(p).includes(gift)
  const reason=t.i===1&&t.pos[j]-t.pos[1-j]>=2?'Siege chain taut. Climb the other side.':
    Math.min(age,partner)<0||Math.max(age,partner)>=70?'Keep both climbers between 0 and 69.':
    help&&left(t)>=allowance(f)?'No antler steps left.':!help&&!ok&&!open?'Need age '+min+'–'+max+' or '+gifts[gift]+'.':''
  return {delta,reason,prose,label:(help?'Lift ':'Climb with ')+p.name+' · '+name,
    hint:(help?'No transfer or age gate. ':('Age '+min+'–'+max+' or '+gifts[gift]+'. '))+p.name+' → '+age+', '+who(f,t.team[1-j]).name+' → '+partner+'.'}
}
export function treeScene(c){
  const f=c.f,t=f.climb
  if(!t){
    return 'Oren has taken off his antlers. The gardener Epp is trying to get the grass stains out of his wedding coat.\n\n'+
      'Cities reached '+f.cities.filter(Boolean).length+'/4 · memories '+f.mem.length+'/4 · antler steps '+allowance(f)+' per climb.'+
      (f.ending?' '+f.ending:f.cities.filter(Boolean).length>=2?' The way to the wedding stands open.':' Reach two cities to see what happened at the wedding.')+
      (found(c)?' The West Bank account lets you climb with the women as they were.':' A chapter about Iva in the West Bank archive could change who can climb.')
  }
  const z=towers[t.i]
  if(t.team.length<2)return z.name+' · '+z.desc+'\n\nChoose two climbers. Their ages will change in opposite directions. The household below stays safe. Oren on the left and Epp on the right can reach every city unaided.'
  if(atop(t))return teamlabel(f,t)+'\n\n'+z.summit
  const gate=z.path.map((p,j)=>who(f,t.team[j]).name+' · '+p.map(([d,min,max,g,n],k)=>k<t.pos[j]?'✓':(d===1?'+':d===-1?'−':'')+min+'–'+max+' '+gifts[g]).join(' / ')).join('\n')
  return teamlabel(f,t)+'\n'+z.rule+' A step moves six years from one life to the other. Ages are checked after the transfer.\n\n'+gate+'\n\n'+
    (allowance(f)-left(t))+' antler steps left. '+(seen(f,t)?'Memory found.':'For a memory stand on rungs '+z.echo[0]+' and '+z.echo[1]+' together.')
}
function standard(c,add){
  const f=c.f,t=f.climb
  sub(add,'down','Go down to the Hall of Boughs',t?'Abandon this climb. Ages return to normal.':'',()=>{
    f.climb=null;c.move(seat);c.log('Epp shuts the little wicket behind you.')
  },'The wicket')
  if(t)sub(add,'camp','Return to the foot of the tree','Give up this climb.',()=>{f.climb=null;c.log('The rope comes down in a shining coil.')},'The wicket')
}
function finish(c,t,choice){
  const f=c.f,i=t.i,z=towers[i]
  if(!f.mem.includes(i)&&seen(f,t)){
    f.mem.push(i);c.log('You bring back a memory. '+echo(t))
    if(f.mem.length===4)grant(c,'rose','Brought back all four lost memories','crownWeek')
  }
  if(choice){
    f.cities[i]=choice
    c.log(z.offers[choice-1][2])
    const gain=[[0,6],[6],[],[0,0,5],[],[0,0,8],[0,0,0,5],[]][2*i+choice-1]
    addGoods(f,gain)
    const item=[null,null,'crownDouble',null,'crownSail',null,null,'crownBird'][2*i+choice-1]
    grant(c,'city'+i,'Reached '+z.name,item)
    if(f.cities.filter(Boolean).length===4)grant(c,'cities','Brought the four kingdoms of the branches to earth')
    c.xp(['wild','blade','guile','lore'][i],3)
  }
  f.climb=null
  c.log('The climbers slip from the rope. Their birthdays return to them.')
}
function climbing(c,add,t){
  const f=c.f,z=towers[t.i]
  if(t.history.length)sub(add,'unstep','Go back a rung','Undo the last step and recover any antler step used.',()=>{
    const h=t.history.pop()
    t.pos[h.j]--;t.shift-=h.shift
    c.log('The rope takes the weight. '+teamlabel(f,t))
  },'The ropes')
  if(atop(t)){
    if(f.cities[t.i])add('remember','Come home by the old stair',{hint:'Keep the memory if found.'},()=>finish(c,t,0))
    else for(const [k,[label,hint]] of z.offers.entries())add('choose'+k,label,{hint:hint+' Permanent.'},()=>finish(c,t,k+1))
    return
  }
  for(const help of [false,true])for(let j=0;j<2;j++)if(t.pos[j]<4&&(!help||left(t)<allowance(f))){
    const a=attempt(f,t,j,help)
    sub(add,(help?'lift':'step')+j,a.label,a.hint,()=>{
      const shift=help?0:j?-a.delta:a.delta
      t.pos[j]++;t.shift+=shift
      t.history.push({j,help,shift,echo:near(t)})
      c.log(a.prose+'\n\n'+teamlabel(f,t)+(near(t)?'\n\n'+echo(t):''))
    },help?'Antler steps':'The ropes',a.reason)
  }
}
function company(c,add,t){
  const f=c.f
  if(!t.team.length)sub(add,'pair','Tie Oren to Epp','Begin with the king at 42 and the gardener at 18.',()=>{
    t.team=[-1,-2];c.log('“Don’t look down,” he tells her. “I planted the thing,” Epp says.')
  })
  for(const p of available(c))if(!t.team.includes(p.id)){
    sub(add,'tie'+p.id,p.name+' · '+p.age,(p.gift<0?'No gift':skills(p).map(i=>gifts[i]).join(' + ')+' · ignores matching age gates.'),()=>{
      t.team.push(p.id);c.log(p.name+' knots the rope at the waist.')
    },t.team.length?'Second rope':'First rope')
  }
}
export function treeActions(c,add){
  const f=c.f,t=f.climb
  standard(c,add)
  if(t)return t.team.length===2?climbing(c,add,t):company(c,add,t)
  for(const [i,z] of towers.entries()){
    if(f.cities[i]&&f.mem.includes(i))continue
    sub(add,'climb'+i,z.name+(f.cities[i]?' · revisit':''),z.rule,()=>{
      f.climb={i,team:[],pos:[0,0],shift:0,history:[]};c.log(z.desc)
    },'The kingdoms in the branches')
  }
  for(const i of f.mem)sub(add,'echo'+i,towers[i].echo[2],'Recall the scene.',()=>c.log(echo({i})),'Memories')
  if(f.cities.filter(Boolean).length>=2)wedding(c,add)
}
function wedding(c,add){
  const f=c.f,iva=person(f,2),fia=person(f,1)
  if(!f.ending){
    const wed='On a branch over the wedding feast Iva and Oren are hurrying to get down before the cake is cut. Four children get in the way. One of them drops a shoe. The bridegroom jumps for it.\n\n“Missed,” says Oren at your elbow. He has been watching himself fall for twenty years.\n\n'
    sub(add,'look','Look down into the wedding','See the moment the Hunt began.',()=>c.log(wed+'“I tried to ride back through the years,” he says. “Every year I rode through was someone else’s.”'))
    add('catch','Reach out for Oren',{hint:'Keep him in the kingdom. He can open the royal roads at the hall.'},()=>{
      f.ending='Oren keeps the royal roads.'
      c.log(wed+'Your hand closes round his wrist. '+(adult(iva)?'Iva catches his other hand. Oren draws a long, ragged breath. Iva lets hers out.\n\nThey sit together a long time, dangling their legs over an empire.':'You bring him to Iva’s grave. He lies down beside her in his wedding coat. In the morning, when you go to fetch him, he asks you to show him the roads she built.'))
      grant(c,'home','Caught a king on the way down')
    })
    add('give','Pass the ladder up to the children',{hint:'Set the Hunt free. Gain a permanent extra order each council from the next refresh.'},()=>{
      f.ending='The children have the ladder.'
      c.log(wed+'This time his hand catches a rung. Four children come down in a rush, one after the other. The boy on the lowest rung holds out the little shoe to you. In the orchard below, the white horses tethered for the wedding turn into a cloud of moths and blow away.')
      grant(c,'ladder','Broke the White Hunt at its beginning')
    })
  }
  if(!f.reunited&&f.mem.length===4){
    add('week','Give Fia her lost week',{hint:'Let Fia spend those seven days with her baby, even if either has died. Keep the rose.'},()=>{
      f.reunited=true
      c.log('The baby’s fist knocks again on the side of the crib. This time the woman in the bed hears it. She gets up in her long shift and crosses the cold floor.'+
        (adult(fia)&&adult(iva)?'\n\nYou are still standing at the window when the two women come back to you hand in hand. “She had such funny hair,” Fia tells you. Her daughter makes a face.':'\n\nSeven days go by in the little room. When they are up, a woman in a long shift opens the door a crack and mouths thank you. You leave before the door shuts.'))
      grant(c,'week','Put back the week the historian could not give')
    })
  }
}
export function passage(c,add){
  const f=c.f
  if(f.turn<8)return
  add('oren',f.oath?'Pass through the white wicket':'Hear Oren’s account',{group:'The lost kingdom',hint:'Climb the kingdoms that grew up in the missing years.'},()=>{
    if(!f.oath)c.log('“I was halfway down when the old king of the Hunt offered me his horse. We had time to argue about the length of the stirrups. I took his place at the head of the Hunt.\n\n“I rode for a year among a thousand little lights. One evening a woman put a pie out to cool on the sill of one of them. A whole house in there.\n\n“I could get down off the horse all right.” He looks up into the branches. “If you go up there, take two ropes. Make sure there is someone at the other end to give you back your life.”')
    else c.log('You pass under a flowering thorn. In the sky above it a hundred little sails lean to the wind.')
    f.oath=true;f.climb=null;c.move(tree)
  })
}
