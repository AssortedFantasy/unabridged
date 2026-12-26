// The school runs the exact field engine. It never settles a battle on the
// campaign map. Four courses, eight marks each. Only personal bests persist.
import {drill,towns} from './war.mjs'
import {leaders} from './winter.mjs'
import {fieldActions,fieldText,startField,arms} from './field.mjs'
const course=f=>leaders[f.course]?.name||'Open field'
const key=(f,i)=>4*i+f.course+1
const styles={
 rule:'The Regent sends a second trumpet.',
 boy:'The anchor child teaches a second Vault unless the net is up.',
 crew:'The crew can exchange the places of your outer ranks once in battle.',
 off:'The Queen offers one field hospital to mend every standing rank.'
}
const record=(f,i)=>f.book[key(f,i)]||0
export function schoolText(f){
 if(f.battle)return fieldText(f.battle)
 const h=f.hosts[f.sel]
 return [course(f)+' · '+h.name+' · '+h.line.map(k=>arms[k][0]).join(' / '),
  leaders[f.course]?.rule||'The war is over. Edra’s students play its battles with clay figures. They have added an attack on their own school at Peg.',
  styles[f.ruling]||'A ruling in Crown brings a patron to the school.',
  'Best scores · '+towns.map((t,i)=>t+' '+(record(f,i)||'–')).join(', '),
  'Score one for winning, one per beat saved, three per standing rank and three for each trumpet left. Win at all eight places for Edra’s field desk.'].join('\n\n')
}
const mark=(f,i)=>[0,1,2,3].some(n=>f.book[4*i+n])
function result(c,win){
 const f=c.f,b=f.battle,id=key(f,b.to)
 f.battle=null
 if(!win){c.log('The winning side gets to put the little tents away. The others must mend the broken figures.');return}
 const score=1+b.limit-b.t+3*b.horns+3*b.troops.slice(0,3).filter(u=>u.hp).length
 const improved=score>record(f,b.to)
 if(improved)f.book[id]=score
 c.log(towns[b.to]+' · '+course(f)+' · '+score+' marks.'+(improved?' Edra writes a new number beside your name.':''))
 if(towns.every((_,i)=>mark(f,i))&&c.mark('college','Won every field in Edra’s school')){
   c.give('bannerDesk')
   c.log('Edra lets down two tiny legs on the side of a box. “What every campaigning officer really needs,” she says, clearing her papers off it, “is a place to put a cup of tea.”')
 }
 if([0,1,2].every(k=>towns.some((_,i)=>f.book[4*i+k+1]))&&c.mark('masters','Defeated all three winter masters at the school')){
   c.give('gem')
   c.log('In the lid of the box is a tiny winter camp in violet crystal. Three fires still smoke in it.')
 }
}
function study(c,add){
 const f=c.f,b=f.battle
 if(!b.gift){
   if(f.ruling==='crew')add('swapPosts','Exchange the outer ranks',{group:'Patron',hours:0,hint:'Once. Swap how soon the front and rear ranks hear commands. Keep their positions and strength.'},()=>{
     const a=b.troops;[a[0],a[2]]=[a[2],a[0]]
     b.gift=true;c.log('The crew hands the drum over the heads of the listening soldiers.')
   })
   if(f.ruling==='off')add('medics','Open the field hospital',{group:'Patron',hours:0,hint:'Once. Restore all remaining ranks to full strength.'},()=>{
     for(const u of b.troops.slice(0,3))if(u.hp)u.hp=u.max
     b.gift=true;c.log('The white tent with the royal sign goes up. Edra replaces three battered figures.')
   })
 }
 fieldActions(c,add,result)
}
export function school(c,add){
 const f=c.f,h=f.hosts[f.sel]
 if(f.battle)return study(c,add)
 if(f.edit>=0)return drill(c,add,h)
 for(const [i,n] of towns.entries())add('test'+i,'Play '+n,{group:course(f),hours:1,hint:'A practice battle. '+(mark(f,i)?'Won in at least one course.':'Still needed for the desk.')},()=>{
   const b=startField(f,i,Number(f.ruling==='rule'),{leader:f.course,tough:f.course>=0})
   if(f.ruling==='boy'&&b.vault)b.vault++
   f.battle=b
   c.log('The two sides go to work setting out '+n+'. One of the students has made a little model of your hands.')
 })
 for(const k of [-1,0,1,2])if(f.course!==k)add('lesson'+(k+1),k<0?'Return to open field':'Study '+leaders[k].name,{group:'Course',hours:0,hint:k<0?'Ordinary garrisons.':leaders[k].rule},()=>{
   f.course=k;c.log('Edra brings out the figures for '+course(f)+'.')
 })
 for(const [i,v] of f.hosts.entries())if(i!==f.sel)add('use'+i,'Lead '+v.name,{hours:0,group:'Practice army',hint:v.line.map(k=>arms[k][0]).join(' / ')},()=>{
   f.sel=i;c.log('The students fetch the box marked '+v.name+'.')
 })
 add('arm','Arrange '+h.name+' ranks',{group:'Practice army',hours:0},()=>{
   f.edit=0;c.log('Swap ranks or change companies. The school has a full set, including the unattached garrisons.')
 })
 add('pack','Leave the school',{hours:0},()=>{f.school=false;c.log('Edra blows out the little braziers of the Kilns.')})
}
