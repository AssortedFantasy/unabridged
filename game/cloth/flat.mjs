import {book,word,brief,own,consume,wardrobe,row,picks,pager} from './book.mjs'
const sites=[
  ['North light','Curtain Drape Shade','A hanging keeps off the street. A heavy one costs two light.'],
  ['South light','Curtain Drape Shade','A hanging keeps off the sun. A heavy one costs two light.'],
  ['Bed','Blanket Coverlet Sheet Quilt','Cover the bed against the cold. A sheet stays cool.'],
  ['Headboard','Bolster Quilt Panel','Make the bed easier to sit up in or deaden noise.'],
  ['Floor','Kilim Rush','A rug takes the sound out of boots. A runner leaves the boards clear.'],
  ['Street wall','Panel Kilim Drape','A heavy hanging muffles the cart wheels.'],
  ['Wash table','Cloth Sheet Coverlet','A cleanable surface to eat or work on.'],
  ['Divider','Curtain Panel Shade','Separate the bed from the rest of the room.']
]
// Light, privacy, warmth, quiet, washability. These are household needs,
// not a single quality score. Taking a curtain down is sometimes progress.
function features(s,slot) {
  const k=s.k,heavy=['Kilim','Blanket','Drape','Panel'].includes(k)
  const lined=s.edge==='quilt'||s.fit==='lined'
  const light=['white','yellow','natural'].includes(s.ground)
  let l=0,p=0,w=0,q=0,h=0
  if(slot<2) {
    l=heavy?-2:-1
    p=k==='Shade'?1:2
    if(slot===1&&k==='Shade')w--
    if(heavy){w++;q++}
  }
  if(slot===2) {
    w={Blanket:3,Quilt:2,Coverlet:1,Sheet:0}[k]
    if(k==='Sheet')h++
  }
  if(slot===3){q++;w++}
  if(slot===4) {q+=heavy?3:1;w+=Number(heavy);h+=Number(!heavy)}
  if(slot===5){q+=2;w++;if(light)l++}
  if(slot===6){h+=2;if(light)l++}
  if(slot===7){p+=3;l--;q+=Number(heavy)}
  if(lined)w++
  if((s.warp==='linen'||s.weft==='cotton')&&(s.fast||s.ground==='natural'))h++
  return [l,p,w,q,h]
}
const scores=['light','privacy','warmth','quiet','wash']
function room(f) {
  const totals=[4,0,0,0,0]
  f.flat.forEach((r,j)=>{if(r)features(r,j).forEach((v,i)=>totals[i]+=v)})
  return totals
}
const sum=t=>t.map((v,i)=>word(scores[i])+' '+v).join(' · ')
const delta=t=>t.map((v,i)=>v?scores[i]+' '+(v>0?'+':'')+v:'').filter(Boolean).join(', ')
const tenants=[
  ['Sella, night baker',{privacy:2,quiet:2,light:-3},'“I get home when the carts are out. I can sleep through a row in the next room. One loose wheel on a cart and I have to get up again.”',
    'Sella arrives with flour on her face and a small breakfast wrapped in paper. When the greengrocer’s cart goes by she does not stir. Three loaves are waiting in the kitchen for you.'],
  ['Verin, miniature painter',{light:5,wash:2,warmth:-2},'“Give me enough light to tell a brown iris from a grey one. Don’t give me a fire. Heat takes the size out of the vellum.”',
    'For the first time you see how little of a face is needed to make a likeness. Verin pays in coin and two small sealed horns of ink.'],
  ['Ado, in convalescence',{warmth:4,privacy:3,wash:2},'“I can manage the stairs if I have a rest halfway. Mostly what I want is to wash without turning my back on a door.”',
    'Ado spends a long time with the basin. Next morning the sheets smell of the lemons his sister brought. She sends a packet of clean herbs.'],
  ['Nell and a nursing child',{quiet:3,privacy:3,warmth:2,light:3},'“It’s a choice between the drawers and the cradle at home. He sleeps in a drawer. When we move I shall want both.”',
    'Nell asks whether the flat can be had for a second week. The boy is awake. Both his hands are spread flat on the hanging, feeling for a raised line. Nell shows you a way to turn small hems.'],
  ['Four seamers',{light:5,wash:4,quiet:2},'“Give us a table where we can chalk on black. We brought our own irons.”',
    'The four come early and work without speaking until the light begins to fail. One of them has been unpicking the lapel of a man’s coat all day. There was money in the lining. She splits the commission with you.'],
  ['The two families',{quiet:5,privacy:5,warmth:4,wash:4},'“They say the top floor will be fit to live in again before the next hard rain. There’s my boy and his wife and the two little girls. We have bedding if we can dry it.”',
    'They arrive with a wet parcel of papers and a basket of food. The smaller girl makes a drawing of the roof as she remembers it. You take it across the lane to the carpenter. There is a good deal he can use in it.']
]
const wants=goals=>Object.entries(goals).map(([k,n])=>k+(n<0?' ≤ ':' ≥ ')+Math.abs(n)).join(' · ')
const fits=(totals,goals)=>Object.entries(goals).every(([k,n])=>n<0?totals[scores.indexOf(k)]<=-n:totals[scores.indexOf(k)]>=n)
export const flatInit=()=>({flat:sites.map(()=>null),site:-1,visit:false,tenants:[],stay:0,cushion:false,housing:'',flatPage:0,aim:-1,washed:false})
function progress(f,totals) {
  if(!tenants[f.aim])return ''
  const [name,goals]=tenants[f.aim]
  const short=Object.fromEntries(Object.entries(goals).filter(([k,n])=>!fits(totals,{[k]:n})))
  return name+' — '+(Object.keys(short).length?'still needs '+wants(short):'ready to receive')+'.'
}
export function flatScene(c) {
  if(c.at!=='clothFlat')return
  const f=c.f
  return sum(room(f))+'. '+f.tenants.length+'/6 households received.'+(f.stay>c.hour?' Room let for '+(f.stay-c.hour)+'h.':'')+
    (tenants[f.aim]?'\n'+progress(f,room(f)):'')+
    '\n\n'+sites.map(([label],i)=>label+' — '+(f.flat[i]?book[f.flat[i].k].name:'bare')).join(' / ')+
    (f.site>=0?'\n\n'+sites[f.site][2]+' Fits '+sites[f.site][1].split(' ').map(k=>book[k].name.toLowerCase()).join(', ')+'.':'')
}
function guests(c,add,direct=false) {
  const f=c.f,totals=room(f),act=row(add,'Guest book')
  for(const [i,[name,goals,ask,text]] of tenants.entries())if(!f.tenants.includes(i)) {
    const ok=fits(totals,goals)
    if(direct&&(!ok||i!==f.aim))continue
    act('tenant'+i,(ok?'Receive ':'Plan for ')+name,wants(goals)+(ok?'. Let the room for 12 hours.':'. Keep their request in view.'),()=>{
      if(!ok){f.aim=i;f.visit=false;c.log(ask+' Needs — '+wants(goals)+'.');return}
      f.stay=c.hour+12
      f.aim=-1;f.washed=false
      f.tenants.push(i)
      f.visit=false
      c.give('coin',6+i*2)
      if(i===0)c.give('bread',3)
      if(i===1)c.give('ink',2)
      if(i===2)c.give('herb',4)
      if(i===3){f.cushion=true;c.give('clothThimble')}
      if(i===4)c.give('coin',8)
      c.xp('heart',2)
      c.log(text+' The rent is '+(6+i*2)+' coins. You can change the room again when they leave.')
      if(f.tenants.length===6)c.mark('home','Received six households in the Show Flat')
    },'',ok?1:0)
  }
  if(!direct)act('leavebook','Return to the room','',()=>{f.visit=false;c.log('You close the book on the pencilled enquiries.')},'',0)
}
function changes(f,stats) {
  const after=room(f).map((v,i)=>v+stats[i])
  return (delta(stats)||'No change')+'. '+progress(f,after)
}
function shift(c,add,j) {
  const f=c.f,there=f.flat[j],act=row(add,'Move furnishings')
  const accepts=(i,r)=>!r||sites[i][1].split(' ').includes(r.k)
  for(const [i,here] of f.flat.entries()) {
    if(i===j||(!there&&!here)||!accepts(i,there)||!accepts(j,here))continue
    const rearranged=f.flat.slice()
    rearranged[j]=here;rearranged[i]=there
    const before=room(f),stats=room({flat:rearranged}).map((v,n)=>v-before[n])
    const label=there&&here?'Swap with ':there?'Move to ':'Bring from '
    act('shift'+i,label+sites[i][0],changes(f,stats)+' '+brief(here||there),()=>{
      f.flat=rearranged;f.site=-1
      c.log('You move the fittings between '+sites[j][0].toLowerCase()+' and '+sites[i][0].toLowerCase()+'. '+sum(room(f))+'.')
    })
  }
}
export function flat(c,add) {
  if(c.at!=='clothFlat')return
  const f=c.f,j=f.site
  const act=row(add,'Show flat')
  if(f.stay>c.hour) {
    if(f.washed){
      add('waitroom','Wait for the key',{group:'Show flat',scheduled:true,hours:f.stay-c.hour,hint:'Stay ends in '+(f.stay-c.hour)+'h.'},()=>c.log('You wait downstairs.'))
      return
    }
    add('housekeep','Wash the spare linen',{group:'Show flat',scheduled:true,hours:f.stay-c.hour,hint:'Pass the remaining stay. Receive two clean lengths of cloth.'},()=>{
      c.give('cloth',2);f.washed=true
      c.log('The last hanging dries in the stairwell. The housekeeper will leave the key on its nail.')
    })
    return
  }
  if(f.visit){guests(c,add);return}
  if(j>=0) {
    act('flatback','View the whole room','',()=>{f.site=-1;c.log('You stand in the doorway to see the whole room at once.')},'',0)
    shift(c,add,j)
    if(f.flat[j])act('lift','Pack up '+book[f.flat[j].k].name.toLowerCase(),changes(f,features(f.flat[j],j).map(n=>-n))+' Return to inventory. '+brief(f.flat[j]),()=>{
      own(c,f.flat[j]);f.flat[j]=null;f.site=-1
      c.log('You brush off the dust, fold with the face inwards and put the piece back in your pack.')
    })
    const available=wardrobe(c).filter(r=>sites[j][1].split(' ').includes(r.k))
    const p=picks(available,f.flatPage),put=row(add,sites[j][0])
    for(const r of p.entries) {
      const prev=f.flat[j]
      const stats=features(r,j)
      if(prev)features(prev,j).forEach((v,i)=>stats[i]-=v)
      put('place'+r.k,'Place '+book[r.k].name.toLowerCase(),changes(f,stats)+' '+brief(r),()=>{
        consume(c,r)
        if(prev)own(c,prev)
        f.flat[j]=r
        f.site=-1
        c.log('You take up the slack at the corners and stand back. '+sum(room(f))+'.')
      })
    }
    if(!available.length&&!f.flat[j])put('need','Read the furnishing list','',()=>{c.log('Cut one of these in the Bedroom or Household section. '+sites[j][1].split(' ').map(k=>book[k].name).join(', ')+'.')},'',0)
    pager(c,put,'flatPage',p)
    return
  }
  if(tenants[f.aim])guests(c,add,true)
  sites.forEach(([name,,help],i)=>row(add,'Place furnishings')('site'+i,name,help,()=>{
    f.site=i;f.flatPage=0
    c.log(help)
  },'',0))
  if(f.tenants.length<6)act('guest','Consult the guest book','Read exact requests. Each household pays once.',()=>{
    f.visit=true;c.log('The housekeeper keeps the book open for you while she scrapes last week’s candle grease off the table.')
  },'',0)
  const [l,p,w,q,h]=room(f)
  if(p>=2&&w>=2)act('nap','Sleep in the made bed','Restore health in three hours.',()=>{
    c.heal(c.maxHp)
    c.log('The street goes grey behind the cloth. You sleep with your hands open.')
  },'',3)
  if(f.tenants.length===6&&!f.housing)for(const [key,label,hint] of [
    ['guild','Lease to the sewing women','One free tape with each future sewn piece.'],
    ['beds','Keep a lodging house','Three coins per day of service, up to four days at once.']
  ])act(key,label,hint+' The fittings can still be changed.',()=>{
    f.housing=key;f.rentDay=c.hour
    c.mark(key,key==='beds'?'Opened lodgings over the yard':'Let the sewing women keep their table')
    c.log(key==='beds'?'You put a line of hooks up for wet boots. The first lodger comes from the far side of the river. He can point to his house through the window.':'At the first meeting the women agree to buy another iron and a bolt for the inside of the door. They weave a little tape at the end of each job to pay their share of the rent.')
  })
  if(f.housing==='beds'&&c.hour-f.rentDay>=24) {
    const n=Math.min(4,Math.floor((c.hour-f.rentDay)/24))
    act('rentpay','Collect lodging fees',3*n+' coins. Keep the room private and clean.',()=>{
      f.rentDay+=24*Math.floor((c.hour-f.rentDay)/24)
      c.give('coin',3*n)
      c.log('The housekeeper hands you a cloth purse. '+3*n+' coins after the washing bill.')
    },p<2||h<2?'Requires privacy and wash of at least two.':'')
  }
}
