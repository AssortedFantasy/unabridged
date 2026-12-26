// Sweeting's miracles can persist through a change of faith. Only the
// written rule can service the tables. Deliveries never trigger a vow.
const recipients=[
  ['the labourers','wood','ore','Every pair of hands at this table is resting palm up as if the work of the day were still being weighed.'],
  ['the brides','cloth','oil','A party has come to see about a wedding. By the time the bowls are down there has been a change of plan. They mean to have two.'],
  ['the scholars','ink','herb','The little ones sit with their chins on their slates, waiting. You can tell by the careless grace of the lettering on the boards that the teacher is hungry too.']
]
const find=c=>c.f.tables.find(t=>t.at===c.at)
const place=(c,t)=>c.place(t.at).name
export function tables(c,ask){
  const f=c.f,here=find(c)
  ask('breakfish','Break a fish into loaves',1,{cost:{fish:1},hint:'Two bread and 4 health.'},()=>{
    c.give('bread',2);c.heal(4);c.log('The flesh parts at a touch. In the middle of each half you find a small hot loaf, still wearing a few scales.')
  })
  if(!here){
    if(f.tables.length<3)for(const [i,[who,bread,fish,story]] of recipients.entries()){
      if(f.tables.some(t=>t.i===i))continue
      ask('lay'+i,'Set a table for '+who,2,{hint:'Keep up to three tables. Bread sent here yields '+bread+'. Fish yields '+fish+'. Serve from a different table.'},()=>{
        f.tables.push({at:c.at,i,gifts:[]})
        c.log(story+'\n\nSet a second table somewhere else, then serve a meal from either place to feed the other.')
      })
    }else ask('listtables','Find the tables',0,{hint:'Pack up an empty table in person to move it.'},()=>c.log(f.tables.map(t=>place(c,t)+' · '+recipients[t.i][0]+' · '+(t.gifts.join(', ')||'empty')).join('\n')))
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
