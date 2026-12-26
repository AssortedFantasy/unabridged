// Each councillor has three demands. They vote for the WHOLE text when
// they get two. Replacing all clauses always reverses all five votes.
const seats=[
 ['White canons','Ground widows','010','101'],
 ['Lancers','Walking wounded','111','001'],
 ['Old blood','Fishwives','110','000'],
 ['Bird keepers','Ground nests','100','011'],
 ['Oven guild','Day labourers','011','100']
]
const rights=[
 [['Post','Carry royal warrants to distant lands for 13 coin apiece.'],['Ferry','Open four long flights from the pool.']],
 [['Mercy','Keep a free surgery by the pool.'],['Steel','Let the armoury dress you in live scales.']],
 [['Loaves','Pay the clerk three loaves per day.'],['Rent','Pay the clerk four coin per day.']]
]
const stops=['frost','jade','ink','clock']
const draft=f=>f.draft||'000'
const law=s=>rights.map((a,i)=>a[+s[i]][0]).join(' · ')
function votes(f){
 const s=draft(f)
 return seats.map(([name,other,p,q],i)=>{
   const old=f.depo[i]==='private'&&!(i===0&&f.verdict!=='regent')
   const ask=old?p:q
   const matches=[...s].filter((k,j)=>k===ask[j]).length
   return {name:old?name:other,ask,yes:matches>=2||f.whip===i}
 })
}
export function chamberText(c){
 const f=c.f
 if(f.charter)return 'The first charter of Vair · '+law(f.charter)+'\n\n'+rights.map((a,i)=>a[+f.charter[i]][1]).join('\n')+(f.mail?'\nYour warrant is due at '+c.place(f.mail).name+'.':'')
 const rows=votes(f)
 return 'One vote on all three clauses. Each bench wants two of its three demands. A public summons changed who speaks for that bench. Call in one letter to guarantee a vote. Three votes pass the charter.\n\nDraft · '+law(draft(f))+'\n'+rows.map((v,i)=>(v.yes?'Yes':'No')+' · '+v.name+(f.whip===i?' (promised)':'')+' · '+law(v.ask)).join('\n')
}
function pass(c,add){
 const f=c.f,rows=votes(f),s=draft(f),n=rows.filter(v=>v.yes).length
 rights.forEach((a,i)=>{
   const to=1-Number(s[i]),[name,desc]=a[to]
   const alt=s.slice(0,i)+to+s.slice(i+1)
   const count=votes({...f,draft:alt}).filter(x=>x.yes).length
   add('clause'+i,'Replace '+a[s[i]][0]+' with '+name+' · '+count+(count===1?' vote':' votes'),{group:'Revise',hours:0,hint:desc},()=>{f.draft=alt;c.log('The scribe draws a fine line through the old words. '+desc)})
 })
 for(let i=0;i<5;i++)if(f.sent.some(k=>k.includes(i))&&(!rows[i].yes||f.whip===i)){
   add('whip'+i,(f.whip===i?'Release ':'Bind ')+rows[i].name,{group:'One favour',hours:0,hint:'Only one bench can owe you a vote at a time.'},()=>{
     f.whip=f.whip===i?-1:i;c.log('An intercepted letter makes its way along the back of a bench. The speaker gets up and clears her throat.')
   })
 }
 add('enact','Seal the charter · '+n+'/5',{disabled:n>=3?'':'Three votes required.',hint:'Permanent. '+rights.map((a,i)=>a[s[i]][1]).join(' ')},()=>{
   f.charter=s;c.mark('charter','Gave Vair its first written charter');c.xp('lore',2)
   c.log('They make five impressions, each in a different colour of wax. The last is made with the webbed foot of a newly hatched bird. The whole chamber rises to let the infant leave.')
 })
}
export function chamber(c,add){
 const f=c.f
 add('outBench','Back to the pool',{hours:0},()=>{f.inHouse=false;c.log('A great cheer goes up. The afternoon sun has caught the roof again.')})
 if(!f.charter)return pass(c,add)
 const [travel,arms,pay]=f.charter
 if(!f.collected||f.collected<c.day)add('collect',pay==='1'?'Collect four coin':'Collect three loaves',{hint:'Once each day at the pool. No arrears.'},()=>{
   f.collected=c.day;c.give(pay==='1'?'coin':'bread',pay==='1'?4:3);c.log('A little bag comes up through the floor on a string.')
 })
 if(arms==='0'&&c.hp<c.maxHp)add('surgeon','See the palace surgeon',{hint:'Recover all health.'},()=>{c.heal(c.maxHp);c.log('The surgeon takes the whole of the hurt out in a single stitch.')})
 if(arms==='1'&&!f.scales)add('armour','Grow a coat of scales',{},()=>{c.give('royalScales');f.scales=true;c.log('You dip the frame in molten silver. The scales grow into the shape of your body and stop just short of your skin.')})
 if(travel==='1'){
   for(const id of stops)add('flight'+id,'Take the ferry to '+c.place(id).name,{hours:0,group:'Free passage'},()=>{
     f.inHouse=false;c.move(id);c.log('The swan taxis slowly to the end of the pool. The rest of the journey passes in a rush of air.')
   })
 }else if(!f.mail){
   const id=stops[(f.jobs||0)%stops.length]
   add('post','Carry a warrant to '+c.place(id).name,{hint:'Collect 13 coin there. No deadline.'},()=>{f.mail=id;f.inHouse=false;c.log('The warrant entitles the bearer to order the weather to improve. The weather is entitled to refuse.')})
 }
}
export function post(c,add){
 const f=c.f
 if(c.at===f.mail)add('serve','Read Vair’s warrant to the wind',{hint:'Collect 13 coin.'},()=>{
   f.mail='';f.jobs=(f.jobs||0)+1;c.give('coin',13);c.log('From a patch of sky directly overhead comes a small, very clear refusal. The local agent pays you exactly as agreed.')
 })
}
