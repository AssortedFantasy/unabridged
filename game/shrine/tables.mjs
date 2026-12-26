// Sweeting's miracles can persist through a change of faith. Only the
// written rule can service the tables. Deliveries never trigger a vow.
const recipients=[
  ['the labourers','wood','ore','Every pair of hands at this table is resting palm up as if the work of the day were still being weighed.'],
  ['the brides','cloth','oil','A party has come to see about a wedding. By the time the bowls are down there has been a change of plan. They mean to have two.'],
  ['the scholars','ink','herb','The little ones sit with their chins on their slates, waiting. You can tell by the careless grace of the lettering on the boards that the teacher is hungry too.']
]
const find=c=>c.f.tables.find(t=>t.at===c.at)
const place=(c,t)=>c.place(t.at).name
// Each unclaimed gift can go to a Chapter House account instead. Even a
// table laid during a one-way journey can be struck from the guest book.
const shares=['stores','trust','learning']
const account=[0,2,1]
const farewell=[
  'A man in a paper cap takes a plane to the edge of the board. Shavings come curling out of the book, smelling of new houses.',
  'The last woman to go takes the cloth for a veil. On the way out she stops to help another woman unpick hers.',
  'The last two pupils stay behind and scrub the board. When they stand it on end there is a whole term of sums on the underside.'
]
function recall(c,ask){
  const f=c.f
  if(f.open!=='tables'){
    ask('listtables','Find or recall a table',0,{hint:'Check the gifts. You can give them to the Chapter House and take up a table from anywhere.'},()=>{
      f.open='tables'
      c.log(f.tables.map(t=>place(c,t)+' · '+recipients[t.i][0]+' · '+(t.gifts.join(', ')||'empty')).join('\n'))
    })
    return
  }
  for(const t of f.tables){
    const i=t.i,a=account[i],n=Math.min(t.gifts.length,30-f.goods[a])
    const result=t.gifts.length?' · give up '+t.gifts.join(', ')+' for '+n+' '+shares[i]:''
    ask('recall'+i,'Recall '+recipients[i][0]+' from '+place(c,t)+result,0,{hint:'Pack up the table. No healing or devotion refund.'},()=>{
      f.tables=f.tables.filter(v=>v!==t)
      f.goods[a]+=n
      c.log(farewell[i]+(n?'\n\nMaya enters the gifts in her book. +'+n+' '+shares[i]+'.':''))
    })
  }
}
export function tables(c,ask){
  const f=c.f,here=find(c)
  if(f.tables.length)recall(c,ask)
  if(f.open==='tables')return
  ask('breakfish','Break a fish into loaves',1,{cost:{fish:1},hint:'Two bread and 4 health.'},()=>{
    c.give('bread',2);c.heal(4);c.log('The flesh parts at a touch. In the middle of each half you find a small hot loaf, still wearing a few scales.')
  })
  if(!here){
    if(f.tables.length<3)for(const [i,[who,bread,fish,story]] of recipients.entries()){
      if(f.tables.some(t=>t.i===i))continue
      ask('lay'+i,'Set a table for '+who,2,{hint:'Keep up to three tables. Bread sent here yields '+bread+'. Fish yields '+fish+'. Serve from a different table.'},()=>{
        f.tables.push({at:c.at,i,gifts:[]})
        c.log(story+'\n\n'+(f.tables.length===1?'Set a second table somewhere else, then serve a meal from either place to feed the other.':'A hand reaches under the cloth. “Have you got the salt down your end?”'))
      })
    }
    return
  }
  if(here.gifts.length)ask('clear','Sit down with '+recipients[here.i][0],0,{hint:'Receive '+here.gifts.join(', ')+' and 3 health per gift.'},()=>{
    c.heal(3*here.gifts.length)
    for(const k of here.gifts)c.give(k)
    c.log(recipients[here.i][3]+'\n\nWhen the cloth comes off there are gifts tucked into the corners. You take '+here.gifts.join(', ')+'.')
    here.gifts=[]
  })
  else ask('packtable','Take up this table',0,{hint:'Remove the empty table. No devotion refunded.'},()=>{
    f.tables=f.tables.filter(t=>t.at!==c.at);c.log('You fold the long board lengthways and put it away in your sleeve.')
  })
  const targets=f.tables.filter(t=>t.at!==c.at&&t.gifts.length<2)
  for(const [k,n] of [['bread',1],['fish',2]])ask('serve'+k,'Serve '+k+' at the other tables',1,{
    cost:{[k]:1},disabled:targets.length?'':'Need another table with room for a gift.',
    hint:targets.map(t=>place(c,t)+' receives '+recipients[t.i][n]).join('. ')
  },()=>{
    for(const t of targets)t.gifts.push(recipients[t.i][n])
    c.log('You put the dish into the hands of the person sitting opposite you. When you look again it is already at '+targets.map(t=>place(c,t)).join(' and ')+'.')
  })
}
