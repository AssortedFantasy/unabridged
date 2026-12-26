// After supper: six tenants on a circular landing. A closed door blocks
// contact, heat, light and noise in both directions. Fittings travel with
// rooms. The night report is a snapshot; later refits never rewrite it.
import {bill,bins,stock,need} from './cast.mjs'

const people=['Nim','Pella','Fox','Hearn','Gell','Winnie']
const wishes=[
  ['warm','light','Pella'],
  ['warm','Nim','Fox'],
  ['quiet','light','Pella'],
  ['light','company','privacy'],
  ['warm','quiet','Hearn'],
  ['quiet','light','Gell']
]
const rooms=['Lookout','Bay','Sparrow','Kitchen','Chimney','Porch']
const faults=['hammer','snore','','','','lessons']
const circ=n=>(n+6)%6
const nbr=i=>[circ(i-1),circ(i+1)]
const loc=i=>(i+1)+' '+rooms[i]
const nights=[
  ['The first frost','The top floor has windows. The bottom floor has hot water. Pella introduces Fox. He paints little likenesses on watch covers. He has had to tell Nim twice what he is doing here.','123','456',4],
  ['A room to let','Gell’s son Hearn has put up a notice on the kitchen door. Furnished room, available when my mother dies. She reads it through twice. Overhead, repairs have closed the window in the Bay.','13','345',5],
  ['Double birthday','The district has sent round two cakes for Winnie. According to one set of papers she is twenty-nine. According to the other she is thirty-six. Neither is right. The dining room has borrowed two of the house radiators.','125','46',6]
]
const fixtures={
  stove:['Box stove','PPHH','Warm here and next door.'],
  lens:['Mirror shaft','FFBB','Light here and next door.'],
  hush:['Silent hinge','SSRR','Quiet here. No sound escapes.'],
  post:['Speaking tube','BH','Connect every room fitted with a tube. Carries voices, light and heat.']
}
export const housing=()=>({
  people:[0,3,5,2,4,1],select:0,doors:Array(6).fill(true),furn:Array(6).fill(''),
  nights:0,report:null,vow:'',lease:'',cake:'',full:0,nextRent:0
})
function links(h,i){
  const a=nbr(i).filter(j=>h.doors[j===circ(i+1)?i:j])
  if(h.furn[i]==='post')for(const [j,k] of h.furn.entries())if(k==='post'&&i!==j&&!a.includes(j))a.push(j)
  return a
}
const season=h=>nights[Math.min(h.nights,2)]
function wants(h,n){
  const req=[...wishes[n]]
  if(h.vow==='apart'&&n===0)req[2]='quiet'
  if(h.vow==='studio'&&n===2)req[0]='Nim'
  if(h.lease==='let'&&n===3)req[2]='warm'
  if(h.lease==='own'&&n===4)req[2]='light'
  return req
}
function test(h,i){
  const [, ,light,warm]=season(h),n=h.people[i],others=links(h,i)
  const reaches=k=>[i,...others].some(j=>h.furn[j]===k)
  const near=others.map(j=>people[h.people[j]])
  const values={
    warm:h.basket===i||warm.includes(String(i+1))||reaches('stove'),
    light:light.includes(String(i+1))||reaches('lens'),
    quiet:h.furn[i]==='hush'||!others.some(j=>faults[h.people[j]]&&h.furn[j]!=='hush'),
    company:near.length+Number(h.basket===i)>=2,privacy:!near.includes('Gell')
  }
  const goals=wants(h,n),met=goals.filter(k=>values[k]??near.includes(k))
  return {met,goals,yes:met.length>=2}
}
const scores=h=>h.people.map((n,i)=>test(h,i).yes?people[n]:'').filter(Boolean)
const rating=h=>scores(h).length+' content'
function describe(h,i){
  const {met,goals,yes}=test(h,i),n=h.people[i]
  return (i===h.select?'› ':'')+loc(i)+' · '+people[n]+' '+(yes?'✓':'×')+' · '+goals.map(k=>k+(met.includes(k)?' ✓':' ×')).join(', ')+
    (h.basket===i?' · Beam':'')+(h.furn[i]?' · '+fixtures[h.furn[i]][0]:'')+' · '+(h.doors[i]?'open':'shut')+' to '+(circ(i+1)+1)
}
export function landing(c){
  const f=c.f,h=f.house
  if(!f.supper)return 'Six keys on a nail. The tenancies begin after the charter supper in Bright Square.'
  if(h.report)return h.report+'\n\nThe tenants are waiting to hear what you think.'
  if(h.nights===3)return 'The Crooked Rooms · '+h.full+' perfect nights. '+ending(h)+'\n\n'+h.people.map((n,i)=>loc(i)+' · '+people[n]).join(' / ')+'. A share of rent every two days.'
  const [title,text,l,w,goal]=season(h)
  return title+' · '+rating(h)+' of '+goal+' needed. Two ticks make one content tenant.\n\n'+text+
    '\n\n'+h.people.map((_,i)=>describe(h,i)).join('\n')+
    '\n\nLight '+l.split('').join(', ')+' · warm '+w.split('').join(', ')+'. Neighbours through open doors count for names and company (two neighbours). Privacy means away from Gell. Nim, Pella and Winnie make noise next door.\n\n'+bins(f)
}
const choices=[
  [
    ['apart','Give Nim a room of her own','Nim will want quiet instead of Pella next door.','You ask Nim how she likes to sleep. She says on her back with her mouth open and the door shut. Pella has known this for a long time.'],
    ['studio','Keep a studio for two','Fox will want Nim next door instead of quiet.','Fox gives Nim a brass watch cover with a likeness of Pella on the inside. “I can get her eyes right if you can do the hair.” They sit shoulder to shoulder at the lathe.']
  ],
  [
    ['let','Turn the rent over to Hearn','Hearn swaps privacy for warmth. Future rents pay coin.','Hearn lets out the bottom half of the kitchen cupboard. The new tenant, a lamplighter, sleeps curled around the pipe. His rent feeds both mother and son.'],
    ['own','Let Gell buy her own room','Gell swaps Hearn for light. Future rents pay iron.','“I can afford my own name on a door,” says Gell. She takes the notice down. She can’t quite reach the nail. Hearn does it for her.']
  ],
  [
    ['one','Cut one cake for both ages','A second cake for the children. Take Winnie’s map.','Winnie shows the class how to count the years on a person by the creases in a hand. She has to borrow the winchman’s to get up to forty.'],
    ['two','Hold birthdays seven hours apart','Trade the second cake for a double-faced clock.','At the first party Winnie is old enough to know better. At the second the lights are put out in time to spare the neighbours. By morning the stairs are covered in blue footprints.']
  ]
]
function ending(h){
  return (h.vow==='studio'?'Nim and Fox have gone into business together. Pella sits for every portrait until they can do ears.':'Nim gives Pella the other key to her room. The first time Pella uses it is to put up a shelf.')+
    ' '+(h.lease==='let'?'Hearn collects a little more each month until his mother threatens to move out.':'Every Thursday, Gell invites her son to tea in her own room.')
}
function swap(h,i){
  const a=h.people.slice()
  a[h.select]=h.people[i];a[i]=h.people[h.select];return a
}
function toggle(h){
  const doors=h.doors.slice();doors[h.select]=!doors[h.select];return doors
}
export function tenants(c,add){
  const f=c.f,h=f.house
  if(!f.supper)return
  const i=h.select
  if(h.report){
    for(const [id,label,hint,text] of choices[h.nights])add(id,label,{hours:0,hint:'Permanent. '+hint},()=>{
      h[['vow','lease','cake'][h.nights]]=id;h.nights++;h.report=null;c.log(text)
      if(h.nights===3){
        c.give(id==='one'?'foundryMap':'foundryClock')
        c.mark('lodgers','Kept six tenants through the double birthday')
        h.nextRent=c.hour+48;c.log(ending(h)+' First rent in 48 hours. The fittings are yours again.')
        for(const k of h.furn)if(k)stock(f,fixtures[k][1])
        h.furn.fill('')
      }
    })
    return
  }
  if(h.nights===3){
    const n=Math.min(3,Math.floor((c.hour-h.nextRent)/48)+1)
    add('rent','Collect rent',{hours:0,hint:'Up to three periods. '+(h.lease==='let'?'Five coin each.':'One iron each.')+(h.basket!=null?' Beam brings a loaf each.':''),disabled:n>0?'':'Due in '+(h.nextRent-c.hour)+' hours.'},()=>{
      h.nextRent=c.hour+48
      if(h.basket!=null){c.give('bread',n);c.log('Beam trots in with the breakfast parcel. A very small bite has been taken out of one corner.')}
      if(h.lease==='let')c.give('coin',5*n);else c.give('iron',n)
      c.log('A little paper on the table reads “For the roof”. '+n+' periods paid.')
    })
    return
  }
  const good=scores(h),min=season(h)[4]
  if(h.basket!=null&&h.basket!==i)add('basket','Set Beam’s basket in room '+(i+1),{hours:0,hint:'Warmth and one neighbour here. '+rating({...h,basket:i})+'.'},()=>{
    h.basket=i;c.log('Beam goes twice round the basket and once round himself. '+rating(h)+'.')
  })
  add('night','Spend the night',{hours:8,disabled:good.length<min?'Need '+min+' content tenants.':'',hint:'Keep this arrangement for the night. All six content earns a five-coin tip.'},()=>{
    h.report='Slept well · '+good.join(', ')+'. '+[
      'In the morning Fox has put on Nim’s overalls by mistake. A silver screw falls out of one pocket. “I believe that belongs to you,” he tells Pella.',
      'A man carrying a fine black armchair has arrived at the Porch to see the room. Gell is sitting in the chair. Neither will budge.',
      'The bell goes twice for breakfast and nobody knows what day it is. There is a letter for Winnie under each door. All six have different stamps.'
    ][h.nights]
    if(good.length===6){h.full++;c.give('coin',5)}
    c.xp('heart');c.log(h.report)
  })
  add('door',(h.doors[i]?'Shut':'Open')+' door '+(i+1)+' to '+(circ(i+1)+1),{hours:0,hint:rating({...h,doors:toggle(h)})},()=>{
    h.doors=toggle(h);c.log('The latch clicks. '+rating(h)+'.')
  })
  for(const [j,n] of h.people.entries())if(i!==j){
    add('select'+j,'Select '+loc(j),{hours:0,group:'Select room'},()=>{h.select=j;c.log(describe(h,j))})
    add('swap'+j,'Swap with '+people[n]+' in '+(j+1),{hours:0,group:'Move '+people[h.people[i]],hint:rating({...h,people:swap(h,j)})},()=>{h.people=swap(h,j);c.log(rating(h)+'.')})
  }
  for(const [k,[label,s,desc]] of Object.entries(fixtures)){
    const current=h.furn[i]
    if(current&&current!==k)continue
    const furn=h.furn.slice();furn[i]=current?'':k
    const missing=need(f,s)
    add('room'+k,(current?'Return ':'Install ')+label,{hours:0,group:loc(i),hint:desc+' '+bill(s)+'. '+rating({...h,furn}),disabled:current||!missing?'':'Cast '+missing+'.'},()=>{
      h.furn=furn;stock(f,s,current?1:-1);c.log(rating(h)+'.')
    })
  }
}
