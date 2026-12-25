// No added locations. One contextual entry per place while the player
// is a millwright or holds a Craft calling. The live body gives bonuses
// only while worn AND eligible. A change of trade preserves templates.
// Public items millerFrame (body), millerProof, millerPlug, millerpin,
// millerwire, millercord, millerpane. Deeds :mill :join :waste :clock,
// :fit :body :alphabet :complete :seven :fine :apart :partners :limbs.
// :together means Mott shared the ferry trial and needs no reconciliation.
import {eligible,places,role,titles,jobs} from './miller/notes.mjs'
import {items,record,bonuses,allStudies,wiring,wiringText,stockRoom,stockText,body,bodyText,pose,profile} from './miller/rig.mjs'
import {offer,proof,proofText,todo,taskHint} from './miller/proof.mjs'
import {mott} from './miller/master.mjs'
import {tests} from './miller/tests.mjs'

const relevant=c=>places[c.at]&&eligible(c)
const categories={local:'Local work',rig:'Routing',stock:'Small stock',body:'Body',proof:'Current proof',manual:'Method'}
const fresh=(c,k)=>!c.f.studies[k].includes(c.at)
const options=c=>[...(c.job&&jobs.slice(1).includes(c.job)?[c.job]:[]),...(c.past==='mill'?['mill']:[])]
const next=c=>options(c).map(k=>todo(c,k)).filter(Boolean).join(' ')
function summary(c){
  const f=c.f
  return allStudies(f)+' places · '+f.notes.length+'/15 movements · '+f.proved.length+' proofs · '+f.exact+' exact. '+next(c)
}
function manual(c){
  return 'Each lever reverses its wired effects. Pull the same lever twice to return to the start. To go from grip + reach to grip, reverse only reach. To exchange grip for reach in one pull, wire both to one lever.\n\nWork back from the brief. Start at neutral. Write down what must change for each position, then put those changes on the available levers. Keep effects on more than one lever if needed. Reset and rewire as often as you like. Leaving ends a test.\n\n'+({
    join:'Join bevels totalling seven in Small stock. Use a stop to hold one effect still on the next pull.',
    waste:'Local studies give you bypass scraps. Spend a scrap to reverse one effect directly.',
    clock:'Wind the practice drum in Small stock. Spend an interval for one extra stroke.'
  }[c.job]||'')+(c.past==='mill'?' A millwright can apply the local study once instead of another technique.':'')+'\n\nTwo different proofs let you build your own wearable body. Try the bowl at the inn and the bucket on the green. Field studies supply fittings.'
}
const text={local:summary,rig:wiringText,body:bodyText,stock:stockText,proof:proofText,manual}
function change(c,k){
  const f=c.f
  f.page=k;f.index=-1;f.socket=-1;f.blank=''
  c.log(text[k](c))
}
function local(c,add){
  const f=c.f
  mott(c,add)
  for(const k of options(c))if(fresh(c,k)){
    const s=places[c.at],note=s[k]
    add('study'+k,note.label,{group:titles[k],hint:note.see+' Learn '+pose(s.pose)+'.'},()=>record(c,s,k))
  }
  offer(c,add)
  if(f.lastRoutes)add('retain','Recall last successful routing',{group:'Drawings',hours:0,hint:profile(f.lastRoutes)},()=>{
    f.routes=f.lastRoutes.slice();c.log(profile(f.routes))
  })
  if(f.notes.length)add('motions','Read the movement catalogue',{group:'Drawings',hours:0},()=>{
    const missing=Array.from({length:15},(_,i)=>i+1).filter(i=>!f.notes.includes(i))
    c.log((missing.length?'Outstanding studies:\n'+missing.map(i=>{
      const at=Object.keys(places).find(k=>places[k].pose===i&&c.state.seen[k])
      return pose(i)+' · '+(at?c.place(at).name:'look further afield')
    }).join('\n'):'All fifteen movements recorded.')+'\n\nThree different sites give capacity for three effects per lever. Seven allow four.')
  })
}
function shut(f){
  f.open=false;f.index=-1;f.socket=-1;f.test=null;f.problem='';f.page='local';f.blank=''
}
export default {
  id:'miller',title:'The Second Skeleton',items,needs:['path'],
  guide:{at:'inn',text:'With the millwright past or a Craft calling, study movements, build working arms and design a body you can wear.'},
  init:()=>({open:false,page:'local',index:-1,socket:-1,studies:{mill:[],join:[],clock:[],waste:[]},notes:[],edges:[],ticks:[],reserve:0,stops:0,offcuts:0,tuition:0,
    routes:[1,2,4,8],lastRoutes:null,blueprints:[],proved:[],exact:0,problem:'',test:null,
    terms:'',end:'',collected:0,live:0,built:false,attach:[-1,-1,-1,-1],spares:[],bodyName:'',complete:false}),
  bonuses,
  scene(c){
    if(!relevant(c))return
    const f=c.f,k=role(c)
    if(f.open)return text[f.page](c)+(f.page==='rig'&&f.problem?'\n'+taskHint(c,f.problem):'')
    if(fresh(c,k))return places[c.at][k].see
    if(c.at==='inn'&&c.past==='mill'&&!f.end)return !f.met?'You recognise the broken bolt under the table.':todo(c,'mill')||'Mott waits by the vice.'
  },
  journal(c){
    if(!eligible(c))return
    const f=c.f
    if(f.terms||f.met||f.proved.length||f.notes.length){
      const t=next(c)
      if(t)return t
      if(c.past==='mill'&&!f.end)return 'Settle with Mott at the Fox and Firkin.'
      if(!f.built)return 'Complete two proofs and bring wood and iron to a mechanic’s bench to build a body.'
    }
  },
  actions(c,add){
    if(!relevant(c))return
    const f=c.f,k=role(c)
    if(!f.open){
      add('open',titles[k]+' · '+(fresh(c,k)?places[c.at][k].label:'Open the bench'),{hours:0,hint:'Study this place, take a job, or adjust the frame.'},()=>{
        f.open=true;f.page='local'
        c.log((fresh(c,k)?places[c.at][k].see+' ':'')+summary(c))
      })
      return
    }
    if(f.test)return proof(c,add)
    for(const [id,label] of Object.entries(categories))if(id!==f.page&&(id!=='proof'||f.problem))add('page'+id,label,{group:'Mechanic’s bench',hours:0},()=>change(c,id))
    add('close','Close the bench',{group:'Mechanic’s bench',hours:0},()=>{
      shut(f);c.log('You roll up the drawings.')
    })
    const fn={rig:wiring,stock:stockRoom,body,local,proof}[f.page]
    if(fn)fn(c,add)
  },
  after(c,a,s){
    if(!c.f.open)return
    if(c.at!==s.at||!eligible(c)||a.id.startsWith('path:take'))shut(c.f)
  },
  tests,
}
