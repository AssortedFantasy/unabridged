import {bank,event,turn,season,where,route,fish,runs,migration} from './river.mjs'
import {award,known} from './tackle.mjs'
import {whole} from './creel.mjs'

// Catch measurements in cm count whether released, tagged or kept.
// Runs last 16 hours from the starting gun, even if the season changes.
const contests=[
  ['The Long Table','Bring in the greatest sum of three lengths. One fish per species.','Tovi',
    'Tovi draws his knife along the table. A clean strip appears under the grease. “First time the river thawed after the roads came back we had visitors from all over the place. People we thought we’d never see again, all hungry. That’s how long this table used to be.”',
    'Tovi chalks in the full length of your catch. On the far side old people read off the names of their dead, one to a place, and sit for a while in the company of friends.'],
  ['The Hay Round','Cover different banks. One point per bank, plus one per feeding lane used.','Nanette',
    'Nanette came on foot from beyond the hills, slept in the hay, woke up owned by a farmer. She’s run every race on the Orr since she won him back in the first one. “He writes once in a while. How are the crops. That sort of thing.”',
    'Nanette makes the slow circuit again, on your arm. With a little encouragement each person along the way remembers to bow.'],
  ['The Small Cup','Land the smallest three different species. Rank by total centimetres saved below 50 per fish.','Flit',
    'Flit owns the largest set of waders ever seen on the river. He has to have somebody behind him working a bellows. “Hook something small enough and you can put it right in the cup. And get its picture in the paper.”',
    'Your fish are set up in a tiny painted scene inside the gold cup, so latecomers can see what happened. The two men playing the part of you will be at it till midnight.'],
  ['Frost on the Guides','Release fish. Each new species scores its difficulty in stars. Double for a tagged return.','Penny',
    'The woman in the thick brown coat claims the chair under you by right of birth. “Keep it warm. I’m going in.” There are white scars climbing up her calves all the way to the knee.',
    'Penny gives you the little bell she wears to warn the men cutting ice. “I reckon you can hear this clear down in the holes.” Her knees give her a lot of trouble on the way out.']
]
const targets=[128,6,90,8]
function points(r){
  const vals=Object.values(r.scores)
  return vals.sort((a,b)=>b-a).slice(0,[3,12,3,99][r.s]).reduce((a,b)=>a+b,0)
}
function mention(r,x,b,released){
  const scores={...r.scores}
  if(r.s===1){
    scores['bank'+b.i]=1
    scores['lane'+x.swim]=1
  }else{
    const pts=[b.len,0,Math.max(0,50-b.len),released?x.diff*(b.tag?2:1):0][r.s]
    scores[x.id]=Math.max(scores[x.id]||0,pts)
  }
  return scores
}
export function live(c){
  return c.f.match&&c.f.match.end>c.hour
}
export function result(c,b,release){
  // A cast costs an hour. The fight and the decision in the net are
  // instantaneous, so a fish landed on the closing bell still counts.
  if(!c.f.match||c.hour>c.f.match.end)return ''
  const r=c.f.match
  const delta=points({...r,scores:mention(r,fish[b.id],b,release)})-points(r)
  return delta?' · +'+delta+' points':''
}
export function enter(c,x,b,released){
  const r=c.f.match
  if(!r||c.hour>r.end)return
  r.scores=mention(r,x,b,released)
  c.log('A small boy comes tearing off down the towpath. '+standing(c))
}
export function standing(c){
  const r=c.f.match
  if(!r)return ''
  const [title,,who]=contests[r.s]
  const score=points(r)
  return title+' · '+score+' points. '+who+' '+Math.min(r.goal,Math.ceil(r.goal*(1-Math.max(0,r.end-c.hour)/16)))+' now, '+r.goal+' at close. '+(live(c)?(r.end-c.hour)+'h left.':(score>r.goal?'Won.':'No ribbon.')+' Report to the stewards.')
}
export function league(c,add){
  const f=c.f,r=f.match
  const s=r?r.s:turn(c.hour)
  const [title,rules,who,intro,outro]=contests[s]
  if(!r){
    for(const hard of [false,true]){
      if(hard&&!f.ribbons.includes(s))continue
      const goal=hard?[186,9,112,12][s]:targets[s]
      add(hard?'expert':'race',(hard?'Challenge the champion':'Enter '+title),{hours:0,hint:'Beat '+goal+' in 16 hours. '+rules},()=>{
        f.match={s,hard,goal,scores:{},end:c.hour+16}
        c.log(intro+'\n\n'+rules+' Beat '+who+'’s '+goal+' to win. Return to the stewards on any bank for results.')
        f.tab=''
      })
    }
  }else{
    add('finish',live(c)?'Declare now':'Read the final board',{hours:0,hint:'Final score '+points(r)+'. '+(points(r)>r.goal?'Collect '+(r.hard?15:8)+' coin and a ribbon.':'Yield to '+who+'.')},()=>{
      if(points(r)>r.goal){
        const ribbons=r.hard?f.gold:f.ribbons
        if(!ribbons.includes(s))ribbons.push(s)
        c.give('coin',r.hard?15:8);c.xp('wild',2)
        c.log(outro+' You win '+(r.hard?15:8)+' coin and a '+(r.hard?'gold ':'')+season[s]+' ribbon.')
        c.mark('ribbon'+s,'Won '+title)
        if(f.ribbons.length===4&&!known(f,'mother')){
          award(c,'mother','Penny takes you down to the great chair. Unscrews the back and draws a rod out of the cane. “Used to be you couldn’t take a seat here without bringing your mother. Everybody brought this one in the end.”')
          c.give('angBell');c.mark('champion','All four ribbons of the Orr')
        }
        if(f.gold.length===4&&c.mark('gold','Gold in all four champion matches')){
          c.give('gem',4)
          c.log('When they walk you down to the chair, what looked like the entire crowd gets up off it. Under each leg they’ve set a jewel to keep you out of the wet.')
        }
      }else c.log(who+' takes the match. There’s a seat for you at the judges’ table while they make up the sandwiches.')
      f.match=null;f.tab=''
    })
    add('scores','Read the card',{hours:0,hint:rules},()=>{
      c.log(standing(c)+' '+rules+'\n\n'+(Object.entries(r.scores).map(([k,n])=>(fish[k]?.name||(k.startsWith('bank')?where(+k.at(-1)):['Reed edge','Seam','Bed'][+k.at(-1)]))+' '+n).join(' · ')||'No fish yet.'))
    })
  }
  for(let i=0;i<4;i++){
    const [name,rules,who]=contests[i]
    add('talk'+i,who+' · '+season[i]+(f.gold.includes(i)?' ★':f.ribbons.includes(i)?' ✓':''),{group:'Regatta calendar',hours:0,hint:name+'. Beat '+targets[i]+'. '+rules},()=>{
      c.log([
        '“The rope pike under the ferry, Mallet down by the mill and something long in the shade will do it. Mind you I’ve had a single salmon big enough. Needed a second boy for the other end.”',
        '“Three banks and three lanes leaves us level. Add another stop. Keep your worm. Under the willows even the axe fish take it.”',
        '“There’s an art to getting them small. Tie on their second favourite food instead of the first. Top of the river down to the loop you’ll find three little ones easy.”',
        '“The ring fish do best. Send one under a bank and come back round for it later. I’ve been known to start in Hay.”'
      ][i])
    })
  }
  const until=(event(c.hour)+1)*144-c.hour
  add('next','Camp until '+season[(turn(c.hour)+1)%4],{scheduled:true,hours:until,hint:'Pass '+until+'h. Time passes everywhere. Any match will close.'},()=>{
    c.log('The stewards let you share their tent. You put in some time unpicking the old dates on the ribbons.')
  })
}

// A given species may carry one of your stamped rings at a time. The
// traveller goes three hours per reach, turning back at the ends.
export function position(t,h){
  const n=Math.floor((h-t.at)/3)
  return 8-Math.abs(((t.i+t.dir*n)%16+16)%16-8)
}
export const visitors=(c,i=bank(c))=>Object.keys(c.f.tags).filter(k=>{
  const t=c.f.tags[k]
  return c.hour>=t.at+3&&position(t,c.hour)===i
})
export function ledger(c,add){
  const f=c.f
  for(let j=0;j<route.length;j++){
    const locals=Object.values(fish).filter(x=>x.i===j&&!runs.includes(x.id))
    const got=locals.filter(x=>f.book[x.id])
    add('album'+j,where(j)+' · '+got.length+'/'+locals.length,{hours:0,group:j<5?'Upriver':'Downriver',hint:got.map(x=>x.name).join(', ')||'No local records.'},()=>{
      c.log(locals.map(x=>entry(f,x)).join('\n\n'))
    })
  }
  const m=migration(c)
  add('migrants','Read the run book',{hours:0,group:'Downriver',hint:fish[m.id].name+' · '+where(m.i)+(m.blocked?' at the weir.':m.up?' going up.':' going down.')},()=>{
    c.log('One bank every eight hours, turning back after three days. The Long needle starts at the Eye and goes through the mill tail. The others start at sea and stack up at the Chair if the mill is shut.\n\n'+runs.map((id,i)=>season[i]+' · '+entry(f,fish[id])).join('\n\n'))
  })
  add('rings','Track ring fish · '+Object.keys(f.tags).length,{hours:0,group:'Downriver',hint:'Find your tagged fish at other banks, even in unfavourable conditions.'},()=>{
    c.log('A reach every three hours. They turn back at either end. A ring will draw them even out of season.\n\n'+(Object.entries(f.tags).map(([k,t])=>{
      const n=3-(c.hour-t.at)%3
      return fish[k].name+' · '+t.len+' cm at '+where(t.i)+'. '+(c.hour<t.at+3?'Hiding':where(position(t,c.hour)))+', then '+where(position(t,c.hour+n))+' in '+n+'h.'
    }).join('\n')||'No rings out.'))
  })
}
function entry(f,x){
  const r=f.book[x.id]
  return x.name+' · '+(r?r.n+' landed, best '+r.len+' cm at '+where(r.i)+'. '+x.text:'No record.')
}
export function record(c,x,b,choice,dir=0){
  const f=c.f, k=x.id,old=f.book[k],keep=['keep','ice','soup'].includes(choice)
  f.book[k]={n:(old?.n||0)+1,len:Math.max(old?.len||0,b.len),i:!old||old.len<b.len?b.i:old.i}
  const n=Object.keys(f.book).length
  c.xp('wild',old?1:2)
  if(!old)c.log('New entry in your river book. '+n+' of '+Object.keys(fish).length+' species.')
  else if(old.len<b.len)c.log('A new record by '+(b.len-old.len)+' cm.')
  if(b.tag){
    const t=f.tags[k]
    if(Math.abs(t.i-b.i)>=4){
      if(!f.longRing){f.longRing=true;c.give('angCompass');c.mark('ring','Recovered a ring four reaches from home')}
      c.log('The wardens verify your ring from '+where(t.i)+'. A bounty of six coin for the map. You can now pole the survey boat to any reach.')
      c.give('coin',6)
    }
    delete f.tags[k]
  }
  if(dir)f.tags[k]={i:b.i,at:c.hour,dir,len:b.len}
  if(keep){
    f.empty[k]=c.hour+(f.beds[b.i]?3:9)
    if(choice==='soup')c.log('The whole catch goes straight into the pot. The shoal scatters.')
    else if(choice==='ice'){c.give(whole(x));c.log('The whole catch goes into the ice drawer. Use the gutting board at any reach. The shoal scatters.')}
    else {c.give('fish',meat(b));c.log('You pack '+meat(b)+' fish for the road. The shoal scatters.')}
  }else{
    f.freed[k]=(f.freed[k]||0)+1
    c.log(dir?'The notch in the ring points '+(dir===1?'downriver.':'upstream.'):'You support it in the current until it takes its own weight.')
    if(f.freed[k]===1){c.give('coin',2);c.log('Two coin for the first live drawing of the species.')}
  }
  if(n>=12&&!known(f,'ear'))award(c,'ear','The lighterman has heard of your collection. He sends his own reel up in a packet of wet sand.')
  if(n===Object.keys(fish).length&&c.mark('folio','Drew every fish in the Orr')){
    c.give('angBook');c.give('gem',5)
    c.log('The king’s printer sends back a proof and five hard diamonds. Where you had left a space opposite the last drawing she has set a tiny portrait of you, measured to the nearest inch.')
  }
  if(Object.keys(f.freed).length===Object.keys(fish).length&&c.mark('alive','Let every species on the Orr swim home')){
    c.give('angScale')
    c.log('One day your line comes up with a little mirror hanging from the end. Wherever you go it shows you the river, looking back.')
  }
  enter(c,x,b,!keep)
  f.battle=null
}
export const meat=b=>Math.min(5,Math.ceil(b.len/36))
