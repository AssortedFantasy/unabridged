// A household keeps its old tenancy and rent. A second, living address works
// whenever its current ribs meet the chosen use. Work banks at most 3 tides.
import {names,nOf,pair,short} from './houses.mjs'
const families=[
  {
    k:'onion',rib:'G',story:'Pask has a red onion in one hand and a white one in the other. “One will go to seed and the other into a stew. I’ve got a bad feeling it ought to be the other way round.”',
    offers:[
      ['seed','Keep seed beds','herb',2,'The best onion goes to seed in a little clay cup. The stalk as it comes up makes a fine noise like a boot pulling loose from deep mud.'],
      ['kitchen','Open a soup boat','bread',2,'The children come round with wooden bowls. They say nothing until the last drop is gone. Then they complain at length about the onions.']
    ]
  },
  {
    k:'wage',rib:'L',story:'Tern has brought her eighteen new sisters to the bank. They would like to set up in business together. The first thing they do is get a man in to lay out the tables and pay him before he starts.',
    offers:[
      ['linen','Weave on the water','cloth',1,'The rolling of the house drives the shuttle. The cloth comes off the loom marked in broad stripes for weather and narrow stripes for passing boats.'],
      ['wax','Dip a line of candles','fenWax',1,'They hang rushes on the drying line. Tern stirs the pot at one end while the women pull at the other. The last of the light is just going when the new lamps come on.']
    ]
  },
  {
    k:'ferry',rib:'O',story:'Bite has given his father a room of his own. Every time a fare comes in, a small boy takes the penny up to the room for inspection. The slit under the door is just wide enough to return it.',
    offers:[
      ['post','Carry the post','fenTow',2,'The passengers on the late boat cheer as Bite takes the last rope off the buoy. Your own mail trips can run an extra beat.'],
      ['freight','Bring in the fish','fish',2,'Not a single passenger on the landing and a line of fish as long as an army. Father and son shake hands over the catch.']
    ]
  }
]
const owner=(f,i)=>f.banks?.lots[i].owner||''
const displaced=(f,i)=>['us','sale','lease'].includes(owner(f,i))
function local(f,i){
  return ({us:'You still collect on the old door. The new home will belong to them outright.',sale:'The cutters left only the shadow of the old door. They’ll want a bed on the new hull.',lease:'You sold the rents. Their landlord will have no claim on a house that grows.',house:'Their old place is secure.'})[owner(f,i)]||'They keep their old address.'
}
function ready(f,i){
  const b=f.slip.lots[i+1],x=families[i]
  if(!b)return 'Grow a house in '+names[i+1]+'’s slip.'
  if(nOf(b.code,x.rib)<2)return 'Grow at least two '+x.rib+' ribs.'
  if(displaced(f,i)&&!b.code.includes('B'))return 'The displaced family needs a bed.'
  return ''
}
export function houseWork(f,n=1){
  const s=f.slip
  if(!s)return
  families.forEach(({k},i)=>{
    if(s.gifts[k]&&!ready(f,i))s.landings[k]=Math.min(3,(s.landings[k]||0)+n)
  })
}
export function settleScene(c){
  const f=c.f,s=f.slip
  if(!s.done.onion&&!s.done.wage&&!s.done.ferry&&!s.done.reply)return 'No one has come to meet the mail yet. Bring back the red boot, the mourning shirts or the passenger without a coin.'
  const rows=families.map(({k,rib,story,offers},i)=>{
    if(!s.done[k])return ''
    const b=s.lots[i+1],g=offers.find(x=>x[0]===s.gifts[k])
    return names[i+1]+' · '+(b?short(b.code):'empty')+' · '+(ready(f,i)||'ready')+' '+local(f,i)+'\n'+(g?g[1]+' · '+(s.landings[k]||0)+'/3 tides.':story)
  }).filter(Boolean)
  if(s.done.reply)rows.push(s.promise?
    (s.promise==='live'?'The post swims under its own flag.':'The post holds one landing open for the evicted.'):
    'Valla is back on the landing. “We’ll be keeping the office. The thing is, who do we promise to take first?” She has a map covered in dates and a stack of rejected passage slips.')
  rows.push('One tide of work per successful mail trip, six pump strokes or day of charter stores collected. Three tides fit per family. Keep the house planted with the required ribs. First choices of work are permanent. Old rents stand.')
  return rows.join('\n\n')
}
export function settleActions(c,add){
  const f=c.f,s=f.slip
  add('backpost','Return to the post desk',{hours:0},()=>{s.mode='desk';c.log('The post flag rattles against its stick.')})
  families.forEach(({k,offers},i)=>{
    if(!s.done[k])return
    const g=s.gifts[k],group=names[i+1]
    if(!g)for(const [id,label,item,n,text] of offers)add('work'+id,label,{group,hint:n+' '+c.item(item).name+' per tide.'+(id==='post'?' An extra beat on every voyage.':'')+' Permanent.',disabled:ready(f,i)},()=>{
      s.gifts[k]=id;s.landings[k]=1;c.log(text)
      if(families.every(x=>s.gifts[x.k])){c.mark('moorings','Grew a second street for the families');c.give('fenAwl');c.log('The three families bring you a silver dibber. A little hole in the handle holds a single seed.')}
    })
    else if(s.landings[k]){
      const [,label,item,n]=offers.find(a=>a[0]===g)
      add('collect'+k,'Collect from '+group,{group,hint:label+' · '+s.landings[k]*n+' '+c.item(item).name+'.'},()=>{
        c.give(item,n*s.landings[k]);s.landings[k]=0;c.log(group+' leaves your share on a line at the top of the bank. The tide will not reach it there.')
      })
    }
  })
  if(s.done.reply&&!s.promise){
    add('livepost','Carry the cuttings first',{group:'The new post',hint:'Permanent. Send one extra working tide to every active house each time you return with mail.'},()=>{
      s.promise='live';c.mark('gardenpost','Set a green flag on the travelling post')
      c.log('The first little packets carry the seed of the old forest that grew here before there was water. Seven years from now each tree will be tall enough to climb.')
    })
    add('refuge','Keep a berth for the evicted',{group:'The new post',hint:'Permanent. Two extra berths on all voyages. Take in families at the public moorings.'},()=>{
      s.promise='room';c.mark('rooms','Held a place for the dispossessed')
      c.log('Valla writes the first name. The man whose name it is says there are two of them now. She writes another. “Come out of the rain. Both of you.”')
    })
  }
  if(s.promise==='room'&&!s.guests)add('guests','Plant a lodging house',{group:'The new post',disabled:(s.lots[0]?.code||'').includes('B')&&[0,1,2].some(j=>pair(s.lots[0].code,j))?'':'Grow a post house with a bed and any matched opposite pair.',hint:'Keep the office and every room already in use.'},()=>{
    s.guests=true;c.give('coin',8);c.give('fenPearl');c.log('The children from the boat spread out their blankets in the new rooms. By the time you get back to the office there is an envelope on the desk with eight coins and a little moon inside.')
  })
}
