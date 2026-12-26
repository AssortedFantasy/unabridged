// Optional double shifts are available again each day. Each row is
// [title, reason, first minimum, second minimum, payment, response].
// The two routes may share no volunteers. Preserve the hot basket puzzle
// by pooling the one imported provision between the crews.
const shifts=[
 ['A table in the sun','A group of bird painters keeps to the cool side of the chimney. Across the roof their young apprentices want cold sandwiches. At most 1 heat for the apprentices.',
  ['Apprentices',9,5,-1],['Painters',4,5,3],{coreDye:3,coin:7},
  'The apprentices turn their bread round and round. Each paints the bird they mean to capture in flight in a mixture of jam and pickle. The youngest eats half of hers and paints it over.'],
 ['At the bell','A new agreement between the glaziers and the master. A hot pot of tea waiting for them when they come off work. A full breakfast on the same bell for those going on.',
  ['Off duty',5,7,5],['On duty',8,3,1],{corePearl:2,coin:9},
  'The bell rings. The newcomers lean all the way out into the morning. The old shift sits on their heels and holds hot cups to their faces. “We always thought they were so much older,” one of the boys whispers.'],
 ['A day of weddings','Two couples are getting married at once. One has a very large family and the other has invited the whole of the city brass band. The band will want a lot of tea.',
  ['Band',6,9,5],['Family',7,3,4],{coreSheet:2,coin:10},
  'The band starts a tune very slowly indeed. Apart from the piano player, nobody has ever tried a waltz on a swinging platform before. Four wedding guests take their first dance lessons together in the air.'],
 ['The sitters','Their first morning. Half the crew are looking after the children and the others have gone to work. At noon they will change places. Cool the little ones’ breakfast to at most 1 heat.',
  ['Nursery',7,5,-1],['Workers',6,7,5],{coreHare:2,coin:12},
  'Lis ties a hammock between the windows. Her daughter puts the smallest one in it and, very carefully, turns the whole thing round so he can see the sky.']
]
export function chooseShifts(c,add){
 const f=c.f
 shifts.forEach(([name,why,,,goods],i)=>{
  add('twice'+i,name+(f.shifts.includes(i)?' · served':''),{hours:0,group:'Double shifts',hint:why+' '+payment(c,goods),disabled:f.shiftDay===c.day?'One double shift each day.':''},()=>{
   f.plan={job:7,dual:i,id:'',path:[],bag:false,boat:c.wears('supperBoat'),other:[],side:0,loaded:0};c.log(why)
  })
 })
}
function payment(c,goods){return Object.entries(goods).map(([id,n])=>n+' × '+c.item(id).name).join(', ')}
function goal([name,food,cups,heat]){
 return name+' · '+food+' portions · '+cups+' cups · '+(heat<0?'≤1':heat)+' heat'
}
function reaches([,food,cups,heat],{a,b,r}){
 return a>=food&&b>=cups&&(heat<0?r<=1:r>=heat)
}
export function shiftInfo(c,basket,desc){
 const f=c.f,p=f.plan,[,why,a,b,goods,answer]=shifts[p.dual],goals=[a,b]
 const current=goals[p.side],spare=goals[1-p.side]
 const other=basket(f,p.other,p.side===p.loaded?'':p.id)
 const ok=p.path.length>=2&&p.other.length>=2&&reaches(current,basket(f))&&reaches(spare,other)
 return {ok,text:why+'\n'+goal(current)+'\n'+goal(spare)+' · '+desc(other),title:spare[0],finish(){
  c.log(answer+' '+payment(c,goods)+'.')
  for(const [id,n] of Object.entries(goods))c.give(id,n)
  f.shiftDay=c.day;f.plan=null;f.window=false;c.xp('craft',2)
  if(!f.shifts.includes(p.dual)){
   f.shifts.push(p.dual)
   if(f.shifts.length===4){c.mark('shift','Served every double shift over Twelve Towers');c.give('supperBell');c.log('Lis hands you a little dinner bell. The clapper hangs from a thread of children’s hair.')}
  }
 }}
}
