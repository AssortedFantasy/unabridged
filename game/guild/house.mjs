// The eight sites are a ring round the kitchen. Store a room to leave its
// site free without sacrificing the investment. Only placed rooms work.
import {rooms,sites,gear,advanced,traits,near,built,roomsHere,pause,link,named,ready,bond,list} from './common.mjs'
export const plans=c=>sites.map((s,i)=>s+' — '+(rooms[c.f.ring[i]]?.[0]||'vacant')).join('\n')
export function plan(c,add){
  const f=c.f
  if(f.page==='plan'){
    sites.forEach((s,i)=>link(c,add,'site'+i,s+' · '+(rooms[f.ring[i]]?.[0]||'vacant'),'site',rooms[f.ring[i]]?.[2]||'Build here.',i<4?'From the north':'From the south',{slot:i}))
    return
  }
  const i=f.slot,id=f.ring[i]
  link(c,add,'plan','Return to floor plan','plan')
  if(id)add('store','Put '+rooms[id][0]+' in storage',{hours:1,hint:'Keeps the furnishings. Bonuses stop until reinstalled.'},()=>{
    f.ring[i]='';c.log('A family of mice leaves in a stately procession behind the barrows of furniture.')
  })
  for(const [j,[k,[name,cost,hint]]] of Object.entries(rooms).entries()){
    if(k===id)continue
    const has=f.owned.includes(k),there=f.ring.indexOf(k)
    add('build'+k,(there!==-1?'Swap in ':has?'Install ':'Build ')+name,{
      group:j<6?'Workrooms':'Common rooms',hint:(there!==-1?'Trades places with '+sites[there]+'. ':id?'Stores '+rooms[id][0]+'. ':'')+hint,
      cost:has?{}:cost,hours:has?1:3,
    },()=>{
      if(there!==-1)f.ring[there]=id
      f.ring[i]=k
      if(!has){f.owned.push(k);c.xp('craft',2)}
      pause(c,'plan')
      c.log(name+' opens on the '+sites[i].toLowerCase()+' side of the house. '+hint)
      if(roomsHere(c)===8)c.mark('roof','Gave every room in the old brewery a purpose')
    })
  }
}
export function equipment(c,add){
  const f=c.f
  link(c,add,'roll','Issue gear on the roll','roll','Choose a member to outfit.')
  link(c,add,'rack','Draw or return your own kit','rack','Move gear between your inventory and the rail.')
  if(f.focus)link(c,add,'back','Return to '+f.focus,'member')
  for(const [id,[name,cost,v,hint]] of Object.entries(gear)){
    if(id==='banner')continue
    const master=advanced.includes(id)
    add('make'+id,'Make '+name,{cost,hours:2,group:master?'Locksmith':'On the bench',hint:traits(v)+'. '+hint,
      disabled:master&&!built(c,'forge')?'Build the locksmith':''},()=>{
      f.rail.push(id);c.xp('craft',2);c.log('You hang the new '+name+' on the peg rail. Issue it from a member’s page on the roll.')
    })
  }
  const special=[
    ['listsSword','pike','Copy the balance of the champion’s sword'],
    ['knFold','boots','Copy the stitching of the knight’s cloak'],
    ['roadFan','brace','Trace the hinges of the fan'],
    ['wdQuill','seal','Take an impression from the quill'],
    ['deepHorn','cross','Trace a spiral from the deep'],
    ['kiteGlass','beetle','Test the beetle on storm glass'],
    ['heistPardon','fist','Model the glove on a pardon'],
    ['stageMask','quill','Steal an inflection from a mask'],
  ]
  for(const [k,id,label] of special)if(c.state.bag[k]&&!f.pattern.includes(k))add('copy'+id,label,{group:'Pattern book',hint:'Free '+gear[id][0]+'. Keeps the original. Once.'},()=>{
    f.pattern.push(k);f.rail.push(id);c.log('You set the original beside the piece you made. A very different purpose, the same grace. '+gear[id][0]+' goes on the rail.')
  })
}
export const laws={
  share:['Equal shares','Each success also raises trust. Company takes two extra coin per success.'],
  scout:['Finders’ rights','Successful parties bring another set of local goods. Add one hour to every leg.'],
  rescue:['Rescue service','A miss costs one fewer hour of recovery per point of shortfall, down to two. The first miss does not break a perfect contract. No bonus for margin.'],
}
export const chairs=['Clerk','Steward','Warden','First among equals']
const next=[
  ['Win two contracts',c=>c.f.wins>=2,'Avice lifts a heavy brass stamp from the bottom drawer. “Your turn.” You try it on a letter to the king. When you lift it there’s a little print of a dog. You’ll have to answer all the mail now.'],
  ['Resolve two country disputes and open four rooms',c=>Object.keys(c.f.country).length>=2&&roomsHere(c)>=4,'The guilds of the Orr send the customary sword. Avice has you hang it low, where the kitchen girls can get at it for cabbages. A new word goes up beside your name. Warden.'],
  ['Finish three ruins, settle three private errands and keep eight rooms open',c=>c.f.ruins.length>=3&&named(c).filter(k=>c.f.people[k].end).length>=3&&roomsHere(c)===8,'On the appointed morning you find every cup in the house turned upside down. At noon each person lifts theirs to show a bean. A white bean would have sent you back to the foot of the table. You count twice, looking for white. They have to tell you it’s over.'],
]
export function council(c,add){
  const f=c.f,n=next[f.rank]
  if(n)add('advance','Stand for '+chairs[f.rank+1],{group:'Election',disabled:n[1](c)?'':n[0],hint:['Set a standing rule for new jobs.','Gain +1 steel for all parties on future jobs.','Take the old pennant for the peg rail (+2 all).'][f.rank]},()=>{
    f.rank++;c.mark('chair'+f.rank,'Elected '+chairs[f.rank]+' of the Adventurers’ Guild');c.log(n[2]);c.xp('heart',3)
    if(f.rank===3)f.rail.push('banner')
  })
  if(f.rank)for(const [k,[name,hint]] of Object.entries({...laws,none:['Ordinary pay','No special rule.']})){
    add('rule'+k,name,{group:'Standing rule',hint:hint+' Applies to future parties only.',disabled:f.law===k?'In force':''},()=>{
      f.law=k;c.log('The chairs scrape back. Avice writes the decision on a slate in the hall. '+hint)
    })
  }
  for(const [id,h] of Object.entries(f.people)){
    if(h.lead<2||h.office||!ready(c,id))continue
    add('badge'+id,'Promote '+id+' to road captain',{group:'Officers',hint:'After two wins in command. Adds 1 to all tests they lead. Grants one emergency rally in the ruins if they join.'},()=>{
      h.office=true;c.log('Avice cuts a bright button off her own greatcoat. '+id+' stands very still while you sew it on.')
    })
  }
  if(!f.rank||!named(c).some(id=>f.people[id].lead>=2))add('read','Read the articles',{hours:0},()=>c.log('Win two jobs to stand for steward and write the standing rule. Two wins in command qualify any adventurer for promotion. Road captains gain one on every test they lead and a rally in the deep ruins.\n\nA country dispute comes up when the first letters arrive from a successful contract there. Bring the country’s second trouble to an end to uncover the old ruins.'))
}
export function home(c,add){
  const f=c.f,all=named(c),sick=all.filter(k=>f.people[k].until>c.hour),here=all.filter(k=>ready(c,k))
  const group='Housekeeping'
  add('sleep','Sleep in your own bed',{hours:6,group,hint:'Full health. Pack a fresh loaf once daily.'},()=>{
    c.heal(c.maxHp)
    if(f.lastBed!==c.day){f.lastBed=c.day;c.give('bread');c.log('In the bread bin there’s a little round loaf wrapped in yesterday’s handbills.')}
    c.log('Against the ceiling, the shadow of the pear tree. You can tell the hour of night by which branch is reaching in.')
  })
  const stone=c.done('guild:stone')
  add('kitchen','Serve the common table',{hours:2,group,hint:'Earn 3 coin and '+(stone?'two loaves from the old stone':'a loaf')+'. Every third shift earns a twist of salt.'},()=>{
    f.shifts++;c.give('coin',3);c.give('bread',stone?2:1);c.xp('heart')
    if(!(f.shifts%3))c.give('salt')
    c.log(c.pick(['A young man with a torn purse lingers till the room is empty. You put him to work and pay him in hot rolls.','Avice raps a ladle on the table until all the warring parties have put their weapons in the umbrella stand.','The inn has sent over a sack of onions. You tell each other sad stories while you chop.']))
  })
  if(sick.length){
    const ward=near(c,'still','beds')
    add('cure',ward?'Open the steam baths':'Dress wounds for '+sick[0],{group,cost:ward?{}:{herb:1},hint:'Finish recovery for '+(ward?list(sick):sick[0])+'.'},()=>{
      for(const k of ward?sick:sick.slice(0,1))f.people[k].until=c.hour
      c.log('The steam fills the hall. You can tell who’s feeling better by the singing.')
    })
  }
  if(built(c,'still'))add('brew','Bottle three field doses',{group,cost:{herb:near(c,'still','pantry')?1:2},hint:'Take anywhere to heal 5 health at once.'},()=>{
    c.give('guildTea',3);c.xp('craft');c.log('All the bitterness of a meadow boiled down to three little brown bottles.')
  })
  if(built(c,'stage')){
    add('benefit','Stage a benefit for the house',{hours:2,group,disabled:!here.length?'Everyone away':f.show===c.day?'Once daily':'',hint:'One coin per available performer, plus one per resolved errand among them.'},()=>{
      f.show=c.day
      const n=here.length+here.filter(k=>f.people[k].end).length
      c.give('coin',n);c.xp('guile',2);c.log(here[0]+' takes a bow. From the rafters, on a long string, a little wooden moon descends and hits the boards. It’s meant to. '+n+' coin at the door.')
    })
    if(near(c,'stage','pantry'))add('feast','Hold a company feast',{group,cost:{fish:1,bread:2},hours:3,disabled:!here.length?'Everyone away':'',hint:'+1 trust for '+list(here)+'.'},()=>{
      for(const k of here)bond(c,k)
      c.log('The fire goes out and someone fills the room with candles stuck in onions. Avice stands at the head of the table and offers a toast to the person doing the washing up.')
    })
  }
}
