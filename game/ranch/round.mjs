// The same yield calculation serves the byre, an entire walking circuit
// and paid overnight cover. Only personal collections benefit from carried
// tools. Relief gathers after feeding and never reaches into the bag.
import {breeds,traits,ready,rank,fields,page,go} from './base.mjs'

export function yieldAt(c,a,index,personal=true){
  const keys=breeds[a.breed].goods,key=keys[index%keys.length]
  const milk=key==='Milk'||key==='Cream'
  const gear=personal&&(milk&&c.wears('ranchMilkCan')||key==='Fleece'&&c.state.bag.clothShears>0)
  const n=1+Number(traits(a)[1]>=4)+Number(a.shape===6&&a.trust>=4)+Number(gear)
  return {key,id:'ranch'+key,n}
}
const put=(box,id,n)=>{box[id]=(box[id]||0)+n}
const contents=(c,box)=>Object.entries(box).map(([id,n])=>n+' '+c.item(id).name).join(' · ')
const issue=(c,box)=>{for(const [id,n] of Object.entries(box))c.give(id,n)}
const pay=n=>n+' coin'
export function rota(c){
  // One capable hand covers three adults. Knowledge of the herd lets
  // the keeper make better time than a stranger on their first watch.
  return Math.min(16,3*c.f.homes+Math.floor(rank(c,'heart','speech')/2))
}
export function handBack(f){
  if(!f.cover)return
  if(f.cover.left>0)put(f.parlour,'coin',f.cover.left)
  f.cover=null
}
export function coverDawn(c){
  const f=c.f,p=f.cover
  if(!p)return
  const queue=f.herd.filter(a=>a.bag&&ready(a)&&(!p.only||p.only.includes(a.id)))
  // Transient serial order survives sales, care stops and new calves.
  const ordered=[...queue.filter(a=>a.id>p.last),...queue.filter(a=>a.id<=p.last)]
  let n=0
  for(const a of ordered.slice(0,p.limit)){
    const cut=yieldAt(c,a,a.care,false)
    put(f.parlour,cut.id,cut.n)
    p.last=a.id;a.bag--;a.care++;n++
  }
  if(!n)put(f.parlour,'coin',1)
  p.left--;f.tallied+=n
  f.report+=' Kept '+n+' collections in the dairy.'
  if(!p.left||!f.watch)handBack(f)
}
function plan(c,all){
  const f=c.f,loads={},picked=[],lands=new Set()
  let pulls=0
  for(const a of f.herd){
    if(!ready(a)||!a.bag||f.only&&!f.only.includes(a.id))continue
    const n=all?a.bag:1
    picked.push([a.id,n])
    for(let i=0;i<n;i++){
      const batch=yieldAt(c,a,a.care+i)
      put(loads,batch.id,batch.n)
    }
    lands.add(a.land);pulls+=n
  }
  const pace=2+Number(rank(c,'craft','focus')>=5)+Number(rank(c,'heart','speech')>=6)+Number(c.trait('haul')>=3)
  // No field-change overhead once the hand knows its way around the gates.
  const gate=rank(c,'wild','speed')>=4?0:Math.max(0,lands.size-1)
  const hours=Math.min(pulls,Math.ceil(pulls/pace)+gate)
  return {picked,pulls,loads,hours}
}
function roundText(c,loads){
  const f=c.f,n=f.circuits
  if(n===1)return 'You set your pails upside down along the rail. At the first gate the clink of one against another brings the nearest head round. By the time you reach the end they are all looking up.'
  if(loads.ranchMilk&&c.wears('ranchMilkCan'))return 'The little iron catch gets a fleck of milk under it and will not close till you have scraped it out with a thumbnail. The milk below is still cool.'
  if(loads.ranchKemp&&loads.ranchFleece)return 'The short down and the long wool have to be kept apart. The wind sees to it that you spend a considerable time at the crossing gate teasing them free again.'
  if(loads.ranchEgg&&f.homes)return 'In the laying boxes a boy from the last house up the hill has left a little nest of very small white stones. On one he has drawn a crack and a head coming out.'
  if(c.trait('haul')>=3)return 'The last stage up the slope with a full load. You settle the straps, plant your heels and walk straight up. The old place where you used to stop is grown over.'
  return [
    'You walk the long way back along the ridge where you can keep an eye on all four fields. Where you walked the grass is almost white.',
    'A little line of puddles behind you from a hole in the bucket. All the small brown birds come down to drink.',
    'You wipe the last gate latch on your sleeve. The smell stays on it until the next time you put your arm in the bucket.'
  ][n%3]
}
function circuit(c,add,all,quick=false){
  const f=c.f,{picked,pulls,loads,hours}=plan(c,all)
  if(quick&&pulls<=1)return
  const n=picked.length
  add(all?'gatherall':'gatherone',(all?'Gather all':'One pass')+' · '+pulls+' from '+n+' head',{hours,group:'Working round',hint:contents(c,loads)||'Choose fit adults with collections ready.',disabled:n?'':'Nothing ready.'},()=>{
    for(const [id,k] of picked){
      const a=f.herd.find(x=>x.id===id)
      a.bag-=k;a.care+=k
    }
    issue(c,loads)
    f.circuits++;c.xp('wild',Math.min(3,pulls))
    c.log(roundText(c,loads)+'\n\n'+contents(c,loads)+'.')
  })
}
export function shortcut(c,add){
  circuit(c,add,true,true)
}
export function dairyScene(c){
  const f=c.f
  const picked=f.only?f.herd.filter(a=>f.only.includes(a.id)).map(a=>a.name).join(', ')||'Empty list':'All stock'
  return [picked+'. One pass takes one collection per fit adult. Gather all takes every ready collection. Stock feeds afterwards if the job crosses midnight.',
    f.cover?'Overnight cover · '+f.cover.left+' nights, up to '+f.cover.limit+' head per night. The hired list is fixed until you cancel.':f.homes?'Neighbours can cover up to '+rota(c)+' head per booked night.':'Sponsor a smallholder under Sale and retirement to arrange overnight cover.',
    Object.keys(f.parlour).length?'Waiting in the dairy · '+contents(c,f.parlour)+'.':''].filter(Boolean).join('\n\n')
}
export function collectStores(c,add){
  const f=c.f
  if(Object.keys(f.parlour).length)add('pickup','Collect from the dairy',{hours:0,group:'Working round',hint:contents(c,f.parlour)},()=>{
    const text=contents(c,f.parlour)
    issue(c,f.parlour);f.parlour={}
    c.log('The baskets stand in order of the names on the slate, each with a bit of string to show where the next one goes. '+text+'.')
    if(f.tallied>=12&&!c.done('ranch:neighbours')){
      c.mark('neighbours','Kept the yard going between households')
      c.give('ranchMilkCan')
      c.log('A second can at the back. On the lid someone has punched the names of the children who take the early watch. And under them, a much smaller name. Yours.')
    }
  })
}
export function rounds(c,add){
  const f=c.f
  circuit(c,add,false);circuit(c,add,true);collectStores(c,add)
  if(f.only)add('resetlist','Include the whole herd',{hours:0,group:'Roster'},()=>{f.only=null;c.log('You run the chalk down the whole length of the book.')})
  page(c,add,'roster','Mark animals','Include or exclude individuals from your rounds.','Roster')
  for(const [i,k] of fields.entries())if(f.herd.some(a=>a.land===i))add('list'+i,k+' only',{hours:0,group:'Roster',hint:'Select the animals standing here now.'},()=>{
    f.only=f.herd.filter(a=>a.land===i).map(a=>a.id)
    c.log('A mark beside each name in the '+k+' column. The mark stays with the animal if you move it.')
  })
  if(f.cover)add('recall','Stand down the night hand',{group:'Relief',hours:0,hint:'Return '+pay(f.cover.left)+' to the dairy. Keep the watch.'},()=>{
    handBack(f);c.log('You hang up the duplicate key on the inside of the dairy door.')
  })
  else if(f.homes){
    const left=f.watch
    add('cover','Hire overnight cover',{group:'Relief',hours:0,cost:left?{coin:left}:{},disabled:left?'':'Book nights under Pastures first.',hint:'One pass after grazing each midnight. Up to '+rota(c)+' selected adults in rotation. Pay one coin per night. Unworked nights refunded in the dairy.'},()=>{
      f.cover={limit:rota(c),left,last:0,only:f.only?[...f.only]:null}
      c.log('A smallholder comes in just as you’re leaving. You recognise the halter over her shoulder. The spare key goes off in a side pocket wrapped in a little piece of waxed cloth.\n\nShe’ll take one collection each from up to '+f.cover.limit+' fit adults a night. Pick up their output here. She brings her own tools.')
    })
  }
}
export function roster(c,add){
  const f=c.f
  f.herd.forEach((a,i)=>{
    const inList=!f.only||f.only.includes(a.id)
    add('mark'+a.id,(inList?'Exclude ':'Include ')+a.name,{hours:0,group:i<8?'Near byre':'Far byre',hint:breeds[a.breed].name+' · '+fields[a.land]+' · '+a.bag+' ready.'},()=>{
      if(!f.only)f.only=f.herd.map(x=>x.id)
      if(inList)f.only=f.only.filter(id=>id!==a.id)
      else f.only.push(a.id)
      c.log(a.name+(inList?' stays out of the next round.':' goes on the list.'))
    })
  })
  page(c,add,'rounds','Finish marking','Return to the working round.')
}
