import {posts,powers,postAt,flare,faces} from './world.mjs'
import {meeting} from './seventh.mjs'
import {fresh,bend,doors,joins,show,mate} from './fold.mjs'
import {shipping,voyageScene} from './friday.mjs'

// c.f.sheet is the printed public route map. The working strip lives on
// the press and has no effect until printed. Watches lock the public copy.
export const crease=()=>({part:0,work:fresh(),history:[],under:false,diverted:-1,run:null,ports:[],ending:'',records:[],pilot:false,supper:false,life:'',role:-1,signed:[],book:false,widow:''})
const plans=[
 {label:'Knock on the model',brief:'The Clay dog has swallowed a house key. Touch roofs 1 and 4. Fold the two left stacks over the rest.',roof:[[1,4]],
 text:'Hob’s tiny knuckles knock on the glass. You lift the paper cradle. A dog barks half a mile away. The key comes out through a hole in your cuff.\n\nAt the end of a piece of red string there’s a message. STILL MAKING GOOD TIME. FRIDAY WITHOUT FAIL. Gannet’s ship has been missing twenty years.'},
 {label:'Sound the drowned bell',brief:'Match cellars 2 and 5 and roofs 3 and 6 at the same time. Try folding a single stack over from the left before working underneath.',cellar:[[2,5]],roof:[[3,6]],
 text:'Two bells go off in your teeth. You can see the keel now. Between the tide mark and the curtain is a small boat of the kind used to show shipping movements in the office of the Admiralty. It has a kitchen. An extremely small person has burned the onions.'},
 {label:'Wind up the storm',brief:'Fit two one-way chutes at once, from 5 to 1 and from 6 to 2. To turn roofs into chutes you need stacks with their cellars showing. Two successive overfolds from the left are a good start.',chute:[[5,1],[6,2]],
 text:'Inrush of grey air, then rain in such small drops it gets through your skin. The little ship shoots out of a hole in the model at the speed of a bullet. You put your hand up.\n\nWhen you open your fist there’s a whole sea inside. You’re standing on the deck. A woman in a blue cap is walking towards you with her hand held out. “Mara. Relief captain. I’m glad you’re here.”'},
]
function matches(d,p){
 return Object.keys(d).every(k=>!p[k]||p[k].every(([a,b])=>d[k].some(([x,y])=>a===x&&b===y)))
}
const names=posts.map((p,i)=>i+1+' '+p.name).join(' · ')
export function pressScene(c){
 const f=c.f,h=f.crease
 if(h.run)return voyageScene(c)
 const d=doors(h.work),plan=plans[h.part]
 const stage=plan?plan.brief:h.ending?'Mara carries diplomatic bags for the three offices.':h.ports.length===3?'A mountain hangs above the roofs. Choose its home.':'Mara waits at the mooring ring. The ship sails on the current paper layout. Its routes need no public print.'
 return [stage+(h.supper&&!h.life?' Rose has '+h.signed.length+' witnesses. She needs three.':''),names,'Read each stack from the table up. ↑ roof up, ↓ cellar up. A fold turns the chosen stacks upside down. Touch ↑↓ for roofs, ↓↑ for cellars, matching arrows for a chute from roof to cellar.',
 'On the press · '+show(h.work)+'\n'+(joins(d)||'No stacks touching.')+' Folding '+(h.under?'under':'over')+'.',
 'Printed · '+(f.sheet?joins(f.sheet):'no changes to the Night Map')+'. Printed roofs let you step between drops. Cellars share escorts and open rescue routes. Chutes can draw patrols.'].join('\n\n')
}
function flatten(h){h.work=fresh();h.history=[];h.under=false}
export function printshop(c,add){
 const f=c.f,h=f.crease
 if(h.run)return shipping(c,add)
 meeting(c,add)
 const paper=h.work,d=doors(paper),plan=plans[h.part]
 const locked=f.due?'Wait for the current watch.':''
 if(plan)add('model',plan.label,{disabled:matches(d,plan)?'':'Make the listed contacts on the press.',hint:'Keep any public print. Return the model to flat.'},()=>{
   h.part++;flatten(h);c.xp('craft',2);c.log(plan.text)
   if(h.part===1){
     c.mark('crease','Folded the roofs of Twelve Towers')
     c.log('Print any folded sheet now to change the Night Map. An insert in the key shows a film booth in the Municipal Knee, above the Ninth Borough. It has a hole exactly this shape.')
   }
   if(h.part===3){c.mark('friday','Caught a lost ship in one hand');c.give('spySkiff')}
 })
 else shipping(c,add)
 for(let k=1;k<=paper.length/2;k++)for(const n of [k,-k]){
   const next=bend(paper,n,h.under)
   add('fold'+(n>0?'L':'R')+k,'Fold '+k+' from '+(n>0?'left':'right')+(h.under?' under':' over'),{hours:0,group:'Press',hint:show(next)+' · '+joins(doors(next))},()=>{
     h.history.push(paper);h.work=next
     c.log('The maples on the tabletop rustle as you lower the iron. '+joins(doors(next))+'.')
   })
 }
 if(paper.length>1)add('under',h.under?'Switch to folding over':'Switch to folding under',{group:'Press',hours:0},()=>{
   h.under=!h.under;c.log('The next fold goes '+(h.under?'under':'over')+' the resting stacks.')
 })
 if(h.history.length){
   add('unfold','Undo last fold',{hours:0,group:'Press'},()=>{h.work=h.history.pop();c.log('An entire garden springs back up.')})
   add('flat','Start with a flat map',{hours:0,group:'Press'},()=>{flatten(h);c.log('Warm wind blows out the last wrinkles.')})
 }
 if(!h.part)return
 const group='Public print'
 if(h.history.length)add('bind','Print these connections',{group,disabled:locked,hint:'Replace your public map until you print another or take it down. '+joins(d)},()=>{
   f.sheet=d;c.log('Through a keyhole you see the wrong district. The print will stay up until you replace it or take it down.')
 })
 if(f.sheet)add('strip','Take down the public print',{group,disabled:locked,hours:0},()=>{f.sheet=null;c.log('The long streets are long again.')})
 if(h.diverted!==f.round)for(const [x,y] of f.sheet?.chute||[]){
   const team=f.rivals.filter(r=>r.to===x-1&&!r.benched)
   if(!team.length)continue
   add('divert'+x,'Divert patrols from '+posts[x-1].name+' to '+posts[y-1].name,{hours:0,group,disabled:locked,hint:'Once per watch. Adds 1 tension. Moves '+team.map(a=>powers[f.rivals.indexOf(a)].rival).join(' and ')+'.'},()=>{
     team.forEach(a=>a.to=y-1);h.diverted=f.round;flare(f)
     c.log('The doors of the service lift open on the wrong floor. The patrols set up their barriers anyway. Check the Night Map.')
   })
 }
}
export function shortcut(c,add){
 const f=c.f
 if(!f.field||!f.sheet&&f.crease.life!=='living')return
 const i=postAt(c)
 if(i<0)return
 if(f.crease.life==='living'&&!f.challenged)faces.forEach((face,n)=>{
   if(n!==f.face&&n!==f.lost)add('paperFace'+n,'Wear '+face.name+' · '+f.doubt[n]+'/5',{hours:0,group:'A Common Air',hint:face.skill},()=>{
     f.face=n;c.log(face.old)
   })
 })
 if(!f.sheet)return
 const dest=mate(f.sheet.roof,i)
 if(dest<0)return
 add('roof','Cross roofs to '+c.place(posts[dest].place).name,{hours:0,group:'A Common Air'},()=>{
   c.move(posts[dest].place);c.log('Hob’s little brass hinge is big enough to sit on up here. You straddle it and drop into '+posts[dest].name+'.')
 })
}
