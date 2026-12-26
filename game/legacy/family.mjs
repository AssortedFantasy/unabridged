import {role,talent,held,has,nav,turn,project} from './basin.mjs'
import {lives,kid,life,memory} from './lives.mjs'

export const careers=Object.keys(role)
export const tool={wright:'craft',sound:'sight',host:'heart',scribe:'speech'}
const work={
  wright:'A boat made of offcuts circles the table on a string. “If I cut this one in half, each of us could have a boat.”',
  sound:'Down through the silent rooms. A shoelace snags on a nail. You wait to see if you will be needed. You aren’t.',
  host:'You take a pot of soup from one end of the lake to the other. By the last house it has been refilled four times.',
  scribe:'The clerk gives you an hour in a pile of rejected petitions. You leave with a pen, a headache and a very good case.'
}
export function openLife(f){
  f.visits=[];f.mail=!!f.post;f.chain=false
  f.kin=f.kin||''
  f.pupils=life(f).slice(0,2).map(r=>r[1])
  f.trust=[0,0]
  if(held(f,5))f.work++
  if(f.customs.includes('fires'))f.work++
}
export function status(f){
  return f.head+', '+(32+8*(f.t%4))+' · '+role[f.trade]+(f.kin?' with '+f.ally+' ('+role[f.kin]+')':'')+' · '+[0,1].map(i=>kid(f,i)+' '+f.trust[i]).join(' · ')+'.'
}
export function childText(f){
  const crew=[...new Set([f.trade,f.kin,f.oldTrade].filter(Boolean))]
  const support=f.twins?'The other child will stay.':'The other child stays at '+(f.customs.includes('cups')?2:4)+' trust.'
  return 'Children aged '+(f.t%4*8)+'\n'+[0,1].map(i=>kid(f,i)+' · '+role[f.pupils[i]]+' · '+f.trust[i]+' trust. '+life(f)[i][2]).join('\n')+'\n\nThe chosen heir keeps their trade.'+(f.t<19?' At 4 trust they start with an extra project.':'')+' At 6 they improve the travelling key. '+support+'\n\n'+crew.map(k=>role[k]+' · '+talent[k]).join('\n')
}
export function children(c,add){
  const f=c.f
  if(f.t%4===0)return
  if(f.mail)for(let i=0;i<2;i++)for(const k of careers)if(k!==f.pupils[i]){
    add('post'+i+k,'Write for '+kid(f,i)+' · '+role[k],{group:'Etty’s post',hint:'Change trade without an outing. '+talent[k]},()=>{
      f.pupils[i]=k;f.mail=false;c.log('An embossed certificate arrives with the morning milk.')
    })
  }
  if(f.lesson)return
  for(let i=0;i<2;i++)for(const k of careers){
    const n=kid(f,i),trust=has(f,'host')||c.rank('heart')>=5?4:2
    project(c,add,'learn'+i+k,n+' · '+(k===f.pupils[i]?'practise as ':'become ')+(k==='scribe'?'an ':'a ')+role[k],'+'+trust+' trust for '+n+'. One outing per turn. '+talent[k],()=>{
      f.pupils[i]=k;f.trust[i]+=trust;f.lesson=true
      c.log(n+' comes with you. '+work[k])
    },0,'',held(f,1)||f.customs.includes('forget')?0:1,n)
  }
}
export const heirText=f=>'A little fire in the stove on a cold morning. The younger hands are waiting to be shown where you keep the matches.\n\n'+childText(f)+(f.words?'\n\nYour letter reads “'+f.words+'”':'')
const letters=[
  'When you hear ice moving in the dark, light a lamp for the boats.',
  'If anybody says they knew me when I was a child, ask for proof.',
  'The best knives are still behind the stove.',
  'There was a time when I wanted this house for myself. I’m glad I didn’t get it.',
  'If you hear someone knocking at the door in the middle of the night, it might be me.'
]
const stays=(f,i)=>f.twins||f.trust[1-i]>=(f.customs.includes('cups')?2:4)
export const gift=(f,i)=>'Inherit '+role[f.pupils[i]]+(f.trust[i]>=4&&f.t<19?' and an extra project':'')+(f.trust[i]>=6?'. Key gains +1 '+tool[f.pupils[i]]:'')+'. '+kid(f,1-i)+(stays(f,i)?' lends '+role[f.pupils[1-i]]+'.':' goes away.')
export function will(c,add){
  const f=c.f,g=Math.floor(f.t/4)
  add('write','Leave a letter',{hours:0,input:{label:'What should the next keeper know?',limit:128,initial:f.words||letters[g]}},answer=>{
    f.words=answer||letters[g];c.log('You tuck the letter under the lid of the key box.')
  })
  for(let i=0;i<2;i++)add('heir'+i,'Leave the house to '+kid(f,i),{hint:'Advance eight years. '+gift(f,i)},()=>{
    const name=kid(f,i),stay=stays(f,i),other=kid(f,1-i),trade=f.pupils[i],close=f.trust[i]>=4
    f.twins=false
    const record={head:f.head,trade:f.trade,words:f.words||letters[g],choice:i,stay,skills:f.pupils,trust:f.trust,rooms:f.line.slice(),wood:f.wood}
    f.book.push(record)
    if(f.trust[i]>=6){
      const k=tool[trade];f.inlay[k]=Math.min(4,(f.inlay[k]||0)+1)
      c.log(name+' files a new notch on the travelling key. '+k+' '+f.inlay[k]+' while worn (limit 4).')
    }
    if(!g){c.give('legacyKey');c.mark('heir','Passed the house to the first heir')}
    c.log('On the last morning you take the lamp down to the water and clean it very thoroughly. When you come back '+name+' is in your chair.\n\n'+(stay?other+' puts a second chair beside it.':life(f)[1-i][3]))
    f.head=name;f.trade=trade;f.ally=other;f.kin=stay?f.pupils[1-i]:'';f.words='';f.page='home'
    turn(c)
    if(close)f.work++
    if(f.t<20)openLife(f)
    else{
      c.mark('century','Kept a house for a hundred and sixty years')
      c.give('legacySpoon');c.xp('heart',4)
      c.log('You step out of the Yearwood. The forked twig that caught at your elbow on the way in has not yet sprung back. In your hand a silver spoon is still warm from the washing up.\n\n'+name+' will look after the house. There is time now to finish any business in the basin.')
    }
    c.log('To '+name+', from '+record.head+' — “'+record.words+'”')
    if(c.state.flags.village?.mile)c.log('Until '+(f.t===20?'you give the house its final use':'the first decision at home')+', you can refuse the inheritance in '+record.head+'’s pages of the family book.')
  })
}
export function history(f,i){
  const r=f.book[i],l=lives[i]
  const heir=l[r.choice][0],other=l[1-r.choice][0]
  const succession=r.steward==null?heir+' inherited the house. '+(r.stay?other+' stayed on.':l[1-r.choice][3])
    :heir+' refused the house. '+other+' took the chair.\n\n'+heir+' left this for '+other+' — “'+r.invited.note+'”'
  return r.head+', '+role[r.trade]+' · years '+i*32+'–'+(i+1)*32+'. Left '+r.wood+' timber.\n\n'+f.story.slice(4*i,4*i+4).map((v,j)=>'At '+(32+j*8)+'. '+memory(i*4+j,v)).join('\n\n')+'\n\n'+r.head+' to '+heir+' — “'+r.words+'”\n\n'+succession+(r.died?'\n\nDied aged 87. '+(r.stone||r.rite||''):'')
}
export const keyText=f=>'Travelling key · '+(Object.entries(f.inlay).map(([k,v])=>k+' +'+v).join(', ')||'no inlay yet')+'.'
export function archive(c,add){
  const f=c.f
  f.book.forEach((r,i)=>nav(c,add,'read'+i,'Read '+r.head+'’s pages'+(!r.invited&&!r.outcome?' · open claim':''),'r'+i))
}
