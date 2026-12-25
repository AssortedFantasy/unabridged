import {all,animals,habitats,lands,local,forms,senses,clocks,size,level} from './life.mjs'
import {number} from './field.mjs'
import {season} from '../weather/climate.mjs'

// The path through the cases matters as much as the individual records.
// Each audience rewards a different combination. A chain never counts a
// duplicate animal, even if it appears in several media.
const guests={
  school:['The village school','Two points per illustration, two for a local animal and three for each pair of neighbours in the food chain.',
    'Every girl in the front rank has a little green slate. The boys behind are supposed to look on. A pair of spectacles goes back and forth between the rows.',
    'At the door a small girl asks whether she can come back with her father. He never got as far as the other side of the river and would like to see what lives there.',
    'In the end they have made a list on the slates of every fly on the glass. The master takes the list away to mark it.'],
  press:['The illustrated weekly','Three points per photograph. Two more at quality 5+. Three per change of country between photos.',
    'Vesna, the picture editor, has a print of a lion folded in the lining of her hat. She holds it up in various attitudes to see how it would look on a page with your work.',
    '“We can put you on the cover. But you’ll have to tell us what it was doing before you took the picture. People always want to know that.”',
    'The lion goes back in the hat. “I have very little room. Each page needs to take my readers somewhere else.”'],
  college:['The winter college','Three points for a specimen, two for a study, two for a marked individual. A pair with different habits but the same sense gains three.',
    'A long file of elderly students in calfskin caps. Each is as anxious as a child for a seat near the glass. Their tutor has the white eyelashes of a very young mole.',
    'The tutor takes up a point of nomenclature. The discussion reaches the street, crosses it and can be heard again at supper in the Fox and Firkin.',
    'One of the old men drops asleep at the first corner. You dash off a little description for the file headed “Winter dormancy”.'],
  wardens:['The union of gamekeepers','Three points per marked animal, two for one from a refuge and four between two neighbours with a predator in the food chain.',
    'They stand with their hats cupped under their arms and their faces quite expressionless. One keeps withdrawing his hand from his pocket to feel the edge of a little book.',
    'At the end the eldest shows you the book. He has a name for each pair on his ground and a little red cross by the name of every animal he has had to take.',
    'Someone says it is a great shame the keeper of these cases has not had more experience in the field. You ask for the address of a good teacher.'],
  blind:['The listeners','Three points for a field account or a specimen. Two for animals of the night. Three for each change of dominant sense.',
    'A club from the lower town has arrived with the wet fur smell of half a dozen good dogs. They have sent word ahead. No bright windows, no music, please let them hear the descriptions read slowly.',
    'One of the women has lived her whole life without seeing the sea. She has made a row of waves in warm wax. “Is it like this?” The dog at her feet reaches over to sniff at the little grey hollows.',
    'You read as slowly as you can. After the third description a woman at the front asks very gently whether you might leave out the colours and tell her what the feet are doing.']
}
const media={study:'Field account',draw:'Drawing',plate:'Photograph',shed:'Specimen'}
const cart=['Entrance','River case','High window','Exit']
function label(f,p){
  if(!p)return 'empty'
  const q=f.book[p.id]
  return animals[p.id].name+' · '+media[p.key]+((p.key==='plate'||p.key==='draw')?' '+q[p.key]+'/6':'')
}
const caption=(f,p)=>{
  const b=f.book[p.id],a=animals[p.id]
  return label(f,p)+' · '+habitats[a.home][0]+'. '+(p.key==='plate'?b.motion+' in '+b.light+', '+forms[b.form]+' form. ':'')+(b.study?a.note:'Further study needed.')
}
function pair(a,b){return a.home===b.home&&(a.prey.includes(b.i)||b.prey.includes(a.i))}
function report(f,k){
  let last=null
  const lines=[],ids=new Set()
  let total=0
  for(const p of f.cases){
    if(!p){last=null;continue}
    if(ids.has(p.id)){lines.push('Repeat · 0');last=null;continue}
    ids.add(p.id)
    const a=animals[p.id],b=f.book[p.id],q=last&&animals[last.id]
    const is=x=>Number(p.key===x),local=['woods','green','quay','fen'].includes(a.home)
    let base=1,extra=0
    if(k==='school'){base+=2*(is('plate')+is('draw'))+2*Number(local);if(q&&pair(q,a))extra=3}
    if(k==='press'){base+=is('plate')*(3+(b.plate>=5?2:0));if(q&&q.home!==a.home&&last.key==='plate'&&is('plate'))extra=3}
    if(k==='college'){base+=3*is('shed')+2*Number(!!b.study)+2*Number(!!b.tag);if(q&&q.sense===a.sense&&q.guild!==a.guild)extra=3}
    if(k==='wardens'){base+=3*Number(!!b.tag)+2*Number(f.land[a.home].refuge);if(q&&pair(q,a))extra=4}
    if(k==='blind'){base+=3*(is('shed')+is('study'))+2*Number(a.clock==='n');if(q&&q.sense!==a.sense)extra=3}
    lines.push(a.name+' '+base+(extra?' + '+extra:''))
    total+=base+extra;last=p
  }
  return {total,why:lines.join(' · '),needed:ids.size<3?'Display at least three different animals.':''}
}
const pageSize=6
function list(f){
  return all.filter(a=>f.book[a.id]&&(!f.filter||a.home===f.filter)&&(!f.medium||f.book[a.id][f.medium]))
}
function shelf(c,add){
  const f=c.f
  const book=list(f),start=f.skip*pageSize
  if(f.choosing){
    for(const [i,k] of lands.entries())add('region'+k,habitats[k][0],{group:i<8?'Localities':'More localities',hours:0,hint:c.place(k).name+' · '+local[k].filter(a=>f.book[a.id]).length+' records'},()=>{
      f.filter=k;f.skip=0;f.choosing=false;c.log('A drawer labelled '+habitats[k][0]+'.')
    })
    add('clearFilter','Include every landscape',{group:'Index',hours:0},()=>{f.filter='';f.choosing=false;f.skip=0;c.log('You put the small maps together again.')})
    return
  }
  if(f.select){
    const a=animals[f.select],b=f.book[f.select]
    for(const [key,name] of Object.entries(media))if(b[key]){
      add('place'+key,'Hang '+name.toLowerCase()+' at '+cart[f.slot],{hours:0,group:'Arrange'},()=>{
        f.cases[f.slot]={id:a.id,key};c.log(caption(f,f.cases[f.slot]))
        f.slot=(f.slot+1)%4;f.select=''
      })
    }
    add('return','Back to records',{hours:0,group:'Index'},()=>{f.select='';c.log('The corners of the paper lie down again.')})
    return
  }
  for(const a of book.slice(start,start+pageSize))add('catalog'+a.id,a.name,{hours:0,group:'Records',hint:Object.keys(media).filter(k=>f.book[a.id][k]).map(k=>media[k]).join(', ')},()=>{
    f.select=a.id
    c.log(f.book[a.id].study?a.note:'A pencilled number, the date and the country.')
  })
  if(start>0)add('prev','Previous six',{hours:0,group:'Records'},()=>{f.skip--;c.log('A little cloud of dust.')})
  if(book.length>start+pageSize)add('more','Next six',{hours:0,group:'Records'},()=>{f.skip++;c.log('Blue paper sewn at one end.')})
  for(const k of ['',...Object.keys(media)])if(f.medium!==k)add('filter'+k,k?media[k]+' only':'Any medium',{group:'Index',hours:0},()=>{
    f.medium=k;f.skip=0;c.log('The assistant marks your place with a folded ticket.')
  })
  add('area','Choose a landscape',{group:'Index',hours:0},()=>{f.choosing=true;c.log('Sixteen drawers. A shoelace for a handle on each of them.')})
  for(const [i,n] of cart.entries())if(i!==f.slot)add('slot'+i,'Select '+n,{group:'Arrange',hours:0,hint:label(f,f.cases[i])},()=>{
    f.slot=i;c.log('Next exhibit goes to '+n+'.')
  })
  if(f.cases[f.slot])add('blank','Clear this case',{group:'Arrange',hours:0},()=>{f.cases[f.slot]=null;c.log('You slip the old label between the covers of the book.')})
}
function fair(c,add){
  const f=c.f,k=f.audience,g=guests[k]
  for(const [id,q] of Object.entries(guests))if(id!==k){
    const mark=report(f,id)
    add('invite'+id,q[0]+' · '+mark.total,{group:'Invitations',hint:q[1],hours:0},()=>{
      f.audience=id;c.log(q[2])
    })
  }
  const score=report(f,k)
  add('tour','Guide '+g[0],{group:'Tour',hours:3,disabled:score.needed,hint:'16 points for a commission. Once per audience. Earn 3 coin for repeat tours.'},()=>{
    const win=score.total>=16
    c.log(g[2]+' '+g[win?3:4])
    c.xp(win?'heart':'lore',win?2:1)
    if(win){
      if(!f.applause[k]){
        f.applause[k]=score.total;c.give('coin',12);c.give('wildsPlate',3)
        c.log('A commission for the touring exhibition. Twelve coin and three dry plates.')
        if(size(f.applause)===2){c.mark('guide','Opened a public museum in Hartwood');c.give('wildsSeal')}
        if(size(f.applause)===5){c.mark('tour','Sent an exhibition to every society');c.give('wildsCase')}
      }else{
        f.applause[k]=Math.max(f.applause[k],score.total);c.give('coin',3)
      }
    }
  })
}
function quiz(c,add){
  const f=c.f
  if(!f.exam){
    add('quiz','Take the keeper’s lesson',{group:'Schoolroom',disabled:number(f,'study')<3?'Three studies needed.':'',hint:'Name the animals behind three observations in a row.'},()=>{
      f.exam={right:0,ids:[]};ask(c)
    })
  }else{
    const t=f.exam,a=animals[t.answer]
    t.ids.forEach((id,i)=>add('answer'+i,animals[id].name,{group:'Whose habit?',hours:0},()=>{
      if(id===t.answer){
        t.right++;c.log('“Quite so.” '+a.name+' · '+a.note)
        if(t.right>=3){
          f.exam=null;c.xp('lore',3)
          if(c.mark('teacher','Taught a class to recognise three animals')){c.give('wildsDecoy');c.log('The children have carved you a little wooden animal. It has the ears of one creature and the feet of another. Try it on the trail.')}
        }else ask(c)
      }else{
        f.exam=null;c.log('“It was the '+a.name+'. Shall we try it again from the beginning?” '+a.note)
      }
    }))
  }
}
function ask(c){
  const f=c.f,t=f.exam
  const list=Object.keys(f.book).filter(id=>f.book[id].study)
  const pick=()=>list.splice(c.rand(list.length),1)[0]
  t.ids=[pick(),pick(),pick()]
  const options=t.ids.filter(id=>id!==t.answer)
  t.answer=c.pick(options)
  c.log('“Who writes this in the book of the woods?” '+animals[t.answer].note)
}
const menu={arrange:'Arrange the four cases',touring:'Invite a group',lesson:'Teach the school',library:'Read the local volumes'}
export function museumScene(c){
  const f=c.f,grid=f.cases.map((p,i)=>cart[i]+' · '+label(f,p)).join('\n')
  if(f.museum==='library')return c.place(f.volume).name+' · '+habitats[f.volume][0]+'\n'+local[f.volume].map(a=>a.name+' · '+(f.book[a.id]?.study?a.note:clocks[a.clock]+' · '+senses[a.sense])).join('\n')
  if(f.museum==='lesson')return f.exam?'Recognised '+f.exam.right+'/3. '+animals[f.exam.answer].note:'The children put their hands over their eyes while you read a note aloud. The first to name the creature gets to take the board rubber home for the night.'
  if(f.museum==='arrange'){
    const a=animals[f.select]
    if(a)return a.name+' · '+habitats[a.home][0]+'. '+(f.book[a.id].study?a.note:'No study yet.')+'\n\nHanging at '+cart[f.slot]+'.'
    return grid+'\n\nNext · '+cart[f.slot]+'. '+(f.filter?habitats[f.filter][0]:'Everywhere')+' · '+(media[f.medium]||'every medium')+' · '+list(f).length+' records.'
  }
  if(f.museum==='touring'){
    const r=report(f,f.audience),g=guests[f.audience]
    return grid+'\n\n'+g[0]+' · '+r.total+'/16. '+g[1]+' One base point per animal. Repeats count zero.\n'+r.why
  }
  return grid+'\n\n'+size(f.book)+'/256 animal files · '+number(f,'study')+' studies, '+number(f,'draw')+' drawings, '+number(f,'plate')+' photographs, '+number(f,'tag')+' marked, '+number(f,'shed')+' specimens. Commissions '+size(f.applause)+'/5.'
}
export function museum(c,add){
  const f=c.f
  if(!f.museum){
    for(const [k,title] of Object.entries(menu))add(k,title,{hours:0,group:'Natural history'},()=>{
      f.museum=k;f.select='';f.choosing=false
      c.log('You turn the key in the little brass lock on the door marked “'+title+'”.')
    })
    return
  }
  add('foyer','Return to the entrance',{hours:0,group:'Natural history'},()=>{
    f.museum='';c.log('The four cases face you again across the hall.')
  })
  if(f.museum==='arrange')shelf(c,add)
  if(f.museum==='touring')fair(c,add)
  if(f.museum==='lesson')quiz(c,add)
  if(f.museum==='library'){
    for(const [i,k] of lands.entries())if(k!==f.volume)add('volume'+k,habitats[k][0],{group:i<8?'Western volumes':'Eastern volumes',hours:0,hint:c.place(k).name},()=>{
      f.volume=k;c.log('The spine opens easily at the most popular page.')
    })
  }
}
