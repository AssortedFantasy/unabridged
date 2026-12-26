import {skills,rooms,hues,cloth,folk,name,age,old,picked,prose,child,lines,squares,change,combined,forecast,budget,record,ranking,trades,scrap} from './common.mjs'
import {danger,finishWord} from './promises.mjs'
import {table} from './table.mjs'
import {nel,boy} from './kids.mjs'
import {pair,bena} from './together.mjs'
import {trips,destinations} from './away.mjs'

const tales={table,n:nel,p:boy,pair,b:bena}
const agenda={
 n:['Wolves','A loose tooth','A missing hen','The swimming lesson','A whistle','The shears','Forty years','A dancing dog','Housewarming'],
 p:['First laugh','No','The plughole','Biting words','Deep water','Baskets','Spider races','An assumed name','Further study'],
 pair:['Introductions','Ambush','The shell','The midsummer dance','A paying audience','Going away','The parrot','A fight','Measurements'],
 b:['Ankles','The missing towel','A good feeling','The commission','A day off','Part time','Halfway','The plans','Closing time']
}
const visit=(f,id)=>({n:{n:1},p:{p:1},b:{b:1},pair:{pair:1}}[id]||{})
const wants=(f,k)=>(k==='n'?'rhvhvr':'hvrrvh')[f.leaf%6]
function extra(f,k){
  const h=wants(f,k)
  const e={[k+h]:f.rooms.includes(h)?3:1}
  if(f.pair>=4&&!old(f,'n'))e[(k==='n'?'p':'n')+h]=1
  return e
}
function rota(f){
  const list=[['self','Share the laundry',{}],['pay','Do extra washes',{jar:3}],['b','Keep the mornings for Bena',{b:2}]]
  for(const k of ['n','p'])if(!old(f,k))list.push([k,name(f,k)+' studies '+skills[wants(f,k)],extra(f,k)])
  return list
}
const rotaNow=f=>rota(f).find(([id])=>id===(f.rota||'self'))
const title=f=>'Leaf '+(f.leaf+1)+'/9 · '+f.left+' Sunday'+(f.left===1?'':'s')+' · Savings '+f.jar+' · Kinship '+f.pair+'/8 · Drawings '+f.b
export const family=f=>child(f,'n')+'\n'+child(f,'p')
export function album(f){
  const l=lines(f.quilt)
  return squares(f.quilt)+'\n'+l.warm+' warm lines · '+l.bright+' bright lines\n\n'+f.quilt.map(({t,m},i)=>
    (6+i*2)+' & '+(i*2)+' · '+t+(m?' — “'+m+'”':'')).join('\n')
}
function explanation(c,k){
  const f=c.f
  const key=f.careers[k]||ranking(f,k),j=trades[key]
  return name(f,k)+(f.careers[k]?' chose ':' leans toward ')+j.job+' in '+c.place(j.at).name+' ('+skills[key[0]]+', then '+skills[key[1]]+').'
}
export function growingScene(c){
  const f=c.f
  if(!f.call)return '“Want to share a house?” Bena is standing up to her knees in a copper bath, a baby at her breast. “I run these baths. My brother used to help raise the children. Now he’s off to cut stone. I could use another parent.”\n\nHere in the Yearwood a life fits between two rings of a tree. Eighteen years can pass in the Row in a few days on the outer clock. The family grows only when you sew a square of the quilt. Come and go as you please.'
  if(!f.boy)return '“He was born in the damson harvest,” says Bena. “His sister wants to call him Pudding. Save him, ¤.”'.replace('¤',()=>f.call)
  const id=f.page||'table'
  const base=title(f)+'\n'+family(f)
  if(f.trip)return base+'\n\nPicnic packed for '+c.place(f.trip).name+'. Travel there from the Yearwood, or unpack here.'
  if(picked(f,'table')<0||tales[f.page])return base+'\n\n'+name(f,id)+' · '+prose(f,tales[id](f).text)
  if(id==='quilt')return base+'\n\n'+album(f)+'\n\nSew one memory, left to right. Three alike in a line keep the travelling baths warm. Three different buy time. Rows, columns and diagonals count. Sewing closes this leaf. Unused Sundays pass quietly.\n\n'+preview(f)
  if(id==='rota')return base+'\n\nChoose how to spend the spare mornings this leaf. A matching room triples study. At kinship 4 the other child copies a point while both are under eighteen.\n\n'+preview(f)
  if(id==='house')return base+'\n\nTwo empty stalls behind the baths. Fit one out to triple a child’s matching study on the rota. Pay from savings or bring materials from outside. Rooms travel with the baths later.\n\nFitted · '+(f.rooms.map(h=>rooms[h]).join(', ')||'none')
  if(id==='trip')return base+'\n\nOne outing per destination. Follow the roads with your picnic. Nobody grows older while you’re away. St Virga’s welcomes graduates back with their families. A surveyor’s chain opens a longer walk.'
  if(id==='book')return base+'\n\n'+['n','p'].map(k=>explanation(c,k)).join('\n')+'\n\nAt eighteen each chooses a trade by the two strongest skills in order. Ties favour Roaming, Voice, Hands for Nel and Hands, Voice, Roaming for '+f.boy+'. Trust helps them confide in you as adults. Kinship helps them share work. At 4 and 8 drawings Bena improves the travelling baths.\n\n'+album(f)
  return base+'\n\n'+preview(f)+'\n\n'+(f.left?'Spend a Sunday with someone, fit a room or take a trip. ':'')+'Sew one memory to live through the next two years.'
}
function preview(f){
  const [id,label,e]=rotaNow(f)
  const parts=['Rota · '+label+' · '+(id==='self'?(f.leaf===8?'A last afternoon off':'4 Sundays next leaf'):forecast(f,e))]
  for(const k of ['n','p'])if(age(f,k)===16)parts.push('At eighteen · '+name(f,k)+' → '+trades[ranking({...f,...Object.fromEntries(Object.entries(e).map(([k,x])=>[k,f[k]+x]))},k)].job)
  return parts.join('\n')
}
export function menu(c,add,id,label,hint='',group='The house'){
  add(id,label,{hours:0,group,hint},()=>{c.f.page=id;c.log(label+'.')})
}
export function back(c,add){
  add('back','Back to the kitchen',{hours:0},()=>{c.f.page='';c.log('The kettle is just coming to the boil.')})
}
function sew(c,s){
  const f=c.f
  const [k,,e]=rotaNow(f)
  finishWord(c)
  change(f,e)
  f.quilt.push({...s,m:f.custom})
  f.custom='';f.scraps=[];f.left=k==='self'?4:3;f.rota='';f.page='';f.leaf++
  c.log('You stitch in a piece of the year. '+s.t+'.\n\n'+prose(f,[
    '', 'He walks. The gate latch goes up another foot.',
    'Nel gives him her old boots. He puts them on the other way round to fool the hunters.',
    'The two front teeth come out within a week. His sister teaches him to spit through the gap.',
    'The two children can carry a full wash tub between them. Nobody tells the customers about this.',
    'There’s a new mark on the doorpost. Nel has to stand on tiptoe now to kiss Bena on the forehead.',
    'The old bed goes to §. For weeks he sleeps right up against the wall, leaving room.',
    'By midsummer you can no longer tell whose voice it is calling to you from the yard.',
    'His school things go to the swimmers. You find a celluloid comb and a dead beetle in the lining of his satchel.',
    'Jory brings the horses. Bena, grey at the temples now, makes one last circuit of the empty baths. “Give me a hand, ¤. We have a living to make.”'
  ][f.leaf]))
  for(const who of ['n','p'])if(age(f,who)===18){
    const job=trades[f.careers[who]=ranking(f,who)]
    c.mark(who+'Grown',name(f,who)+' came of age')
    c.log(name(f,who)+' takes work as a '+job.job+' in '+c.place(job.at).name+'. '+(who==='n'?'“I’ll still come home on Sundays.”':'“Can I come with you for the first few stops?”'))
  }
  if(f.leaf===9){
    c.give('cradleQuilt');c.xp('heart',2)
    c.mark('family','Eighteen years on Damson Row')
  }
}
function quilt(c,add){
  const f=c.f
  add('caption','Embroider a line for later',{hours:0,hint:f.custom||'Optional. Write on the back of this square.',input:{label:'Words to keep',limit:65,initial:f.custom}},s=>{f.custom=s;c.log(s||'You leave the back plain.')})
  for(const [i,s] of f.scraps.entries()){
    const {warm,bright}=lines([...f.quilt,s])
    add('sew'+i,'Sew '+cloth[s.h].toLowerCase()+' · '+s.t,{hours:2,hint:(danger(f)?'Break a promise, lose 2 trust. ':'')+'Close this leaf. Quilt will have '+warm+' warm and '+bright+' bright lines.'},()=>sew(c,s))
  }
}
function house(c,add){
  const f=c.f
  if(f.rooms.length<2)for(const [h,item,rank] of [['h','wood','craft'],['r','rope','wild'],['v','ink','lore']]){
    if(f.rooms.includes(h))continue
    const price=c.rank(rank)>=3?2:4
    for(const out of [false,true]){
      add('fit'+h+(out?'Goods':''),'Fit '+rooms[h].toLowerCase()+(out?' with supplies':' from savings'),{cost:out?{[item]:1}:{},hint:'One Sunday. Boosts '+skills[h]+'. '+(out?'Use one item.':'Costs '+price+' savings. '+rank+' 3 halves the usual price.'),disabled:out?'':budget(f,{jar:-price})},()=>{
        if(!out)f.jar-=price
        f.doneToday.push('room');f.rooms.push(h);f.left--;scrap(f,h,rooms[h]);f.page=''
        c.log({h:'Two tiny hammers hanging beside your own. You make a solemn promise to keep the good saw sharp.',v:'The letter blocks spell BATHS. The children print HATS on the towels.',r:'The first one home has a passenger. In a week you have three pigeons.'}[h])
        c.xp(rank)
      })
    }
  }
  for(const h of f.rooms)add('clear'+h,'Dismantle the '+rooms[h].toLowerCase(),{hint:'Free a stall. No refund.'},()=>{f.rooms.splice(f.rooms.indexOf(h),1);c.log('The children rescue the best bits before you cart it away.')})
}
export function growing(c,add){
  const f=c.f
  if(!f.call)return add('stay','Join the family',{input:{label:'What will the children call you?',initial:'Pip',limit:22},hint:'Become a parent alongside Bena. You decide when the years pass.'},s=>{
    f.call=s||'Pip';c.log('You take the baby. Bena gets out of the tub and goes straight to bed. Nel busies herself making a sign for your door.')
  })
  if(!f.boy)return add('baby','Choose the baby’s name',{hours:0,input:{label:'His name',initial:'Sol',limit:20}},s=>{f.boy=s||'Sol';c.log('Nel gives the name a trial shout from the top of the stairs. It carries.')})
  if(f.trip)return
  const id=picked(f,'table')<0?'table':f.page
  if(f.page)back(c,add)
  if(tales[id]){
    for(const [i,a] of tales[id](f).answers.entries()){
      const e=combined(visit(f,id),a.e)
      add('say'+i,a.label,{hours:id==='table'?0:1,hint:forecast(f,e)+'. '+cloth[a.h]+' patch.',disabled:budget(f,e)},()=>record(c,id,i,{...a,e}))
    }
  }else if(id==='quilt')quilt(c,add)
  else if(id==='house')house(c,add)
  else if(id==='trip')trips(c,add)
  else if(id==='rota')for(const [k,label,e] of rota(f))add('give'+k,label,{hours:0,hint:k==='self'?(f.leaf===8?'An afternoon off.':'4 Sundays instead of 3 next leaf.'):forecast(f,e)+(f.leaf===8?'.':'. 3 Sundays next leaf.')},()=>{f.rota=k;f.page='';c.log('You pencil it in. You can change the rota until the last stitch.')})
  else if(!id){
    if(f.left){
      for(const k of folk)if(picked(f,k)<0)menu(c,add,k,name(f,k)+' · '+agenda[k][f.leaf],'One Sunday. '+forecast(f,visit(f,k))+' before choices.','Sundays')
      menu(c,add,'house','Fit out the stalls','Spend a Sunday to improve study.','Sundays')
      if(destinations(c).length)menu(c,add,'trip','Take a picnic','Spend a Sunday somewhere else.','Sundays')
    }
    menu(c,add,'rota','Set the weekly rota','Reserve more family time, earn savings or give someone private lessons.')
    menu(c,add,'book','Read the family book','See likely trades, ties and past years.')
    menu(c,add,'quilt','Sew a memory and pass two years','Choose a patch. You may come back before sewing.')
  }
}
