import {cuts,names,roles,pairs} from './voices.mjs'
import {stock,cutScene,cutRoll} from './minutes.mjs'

const title = id => cuts[id].title
const has = (f,id) => f.heard.includes(id)
const letters = Object.keys(roles)
const ordinary = {hours:0,group:'Exchange'}
const file = {hours:0,group:'Casebook'}
const full = ids => ids.map(title).join(' + ')
const underline = id => names[cuts[id].who]+' · '+title(id)
const broken = (f,id) => cuts[id].seal && !f.lost.includes(cuts[id].seal) && !f.leave.includes(cuts[id].seal)
const may = {n:'mistake',s:'count',m:'terms'}
const pardon = {
  n:'“I remember where I got to in my own time, now. Yes. If you want to play it to them you can.”',
  s:'You hear a coin fall in a dish. “No sense giving them the bit of me I liked the best. It won’t help.”',
  m:'“I suppose the other people on that wire have a right to know who was listening. Well, go on.”'
}
const hurt = {
  n:'Nell drops her end of the tube. “You could have asked. I’d have enjoyed saying no.”',
  m:'“I should have watched I didn’t tell you anything you didn’t know. That was my fault.” Em takes the key to the pumps off its nail.',
  s:'Sid stops playing. The operator on the other shift writes a name down on the list of people he won’t play with. It’s yours.'
}
const tools = {n:'her hand on the brake',m:'her big pump',s:'his spare pedal'}
function betray(c,id){
  const f=c.f
  if(!broken(f,id))return
  const p=cuts[id].seal
  if(f.aid===p){
    f.aid=''
    if(p==='s'&&Object.keys(f.holes).length){
      f.holes={}
      c.log('Sid takes his pedal away. The cam is intact, but you will have to punch the overrides again.')
    }
  }
  f.lost.push(p); c.log(hurt[p])
}
export function play(c,id){
  const f=c.f
  f.cut=id
  if(!has(f,id))f.heard.push(id)
  c.log(underline(id)+'\n\n'+cuts[id].words)
}
const fresh = (f,id) => Object.entries(cuts[id].answers).filter(([,next])=>!has(f,next))
const margins = f => pairs.filter(([,,id])=>!has(f,id))
function listen(c,add){
  const f=c.f,id=f.cut,v=cuts[id],unheard=fresh(f,id)
  for(const [p,next] of unheard){
    const own=p===v.who
    const warn=!own&&broken(f,id)
    add('call'+p,own?'Play it back to '+names[p]:'Connect to '+names[p],{...ordinary,
      hint:(warn?'Break '+names[v.seal]+'’s confidence. '+(f.end?'Make amends on the roof. ':'Lose '+tools[v.seal]+'. '):'')+'Hear “'+title(next)+'”.'},()=>{
      if(warn)betray(c,id)
      play(c,next)
    })
  }
  // Ask the speaker instead of sending a private remark on the wire.
  for(const p of letters)if(!f.lost.includes(p)&&!f.leave.includes(p)&&has(f,may[p])){
    add('ask'+p,'Ask '+names[p]+' for permission',{...ordinary,hint:'Share all their private records freely.'},()=>{
      f.leave.push(p); c.log(pardon[p])
    })
  }
  const find=f.heard.filter(k=>k!==id&&fresh(f,k).length)
  if(find.length){
    // Direct jumps to open questions keep players out of filing menus.
    for(const k of find.slice(0,5))add('pick'+k,underline(k),{hours:0,group:'Unanswered records',
      hint:'Put on the spindle. Replies from '+fresh(f,k).map(([p])=>names[p]).join(', ')+'.'},()=>play(c,k))
    if(find.length>5)add('more','All unanswered records',{hours:0,group:'Unanswered records'},()=>{
      f.desk='leads';c.log('You stand the cylinders up on end to read the labels.')
    })
  }
  const open=margins(f)
  if(open.length)add('mix','Turn two records against each other',{...file,
    hint:'Remove common sounds. Ready pairs · '+open.filter(([a,b])=>has(f,a)&&has(f,b)).length+'.'},()=>{
    f.desk='mix'; c.log('Lay a cylinder on each spindle. Spin them in opposite directions. What they have in common will go away.')
  })
  add('archive','Read the cylinder index',{...file,hint:'Replay any statement. Check privacy and open replies.'},()=>{
    f.desk='archive'; c.log('The cheapest wax takes the deepest cut. With your nail you can feel the consonants.')
  })
}
function library(c,add){
  const f=c.f
  if(f.desk==='mix'){
    for(const [a,b,id,hint] of margins(f)){
      const miss=[a,b].filter(k=>!has(f,k))
      add('mix'+id,hint,{hours:0,group:'Second spindle',hint:full([a,b])+'. Private, even for sealed voices.',
        disabled:miss.length?'Missing '+full(miss)+'. '+miss.map(k=>lead(f,k)).join(' '):''},()=>{
        f.desk='';c.xp('lore',1);play(c,id)
      })
    }
  }else if(f.desk==='archive'){
    for(const [p,who] of Object.entries(names)){
      const n=f.heard.filter(k=>cuts[k].who===p).length
      if(n)add('shelf'+p,who+' · '+n,file,()=>{f.desk='shelf'+p;c.log('You turn to the page for '+who+'.')})
    }
  }else{
    const leads=f.desk==='leads'
    const records=f.heard.filter(k=>leads?fresh(f,k).length:cuts[k].who===f.desk.slice(-1))
    records.forEach((k,i)=>{
      const a=fresh(f,k)
      add('read'+k,underline(k),{group:i<7?'Records':'More records',hours:0,
        hint:(broken(f,k)?'Private. ':'')+(a.length?'Replies from '+a.map(([p])=>names[p]).join(', ')+'.':'No further replies.')},()=>{
        f.desk='';play(c,k)
      })
    })
  }
}
// Find a route through unrecorded answers to the first usable cylinder. No dependence
// on one fixed walkthrough. Do not reveal the contents of unheard records.
function lead(f,k){
  const pair=pairs.find(([, ,v])=>v===k)
  if(pair)return 'Use the second spindle for “'+pair[3]+'”.'
  const todo=[k],seen=new Set()
  while(todo.length){
    const to=todo.shift()
    if(seen.has(to))continue
    seen.add(to)
    for(const [key,{answers}] of Object.entries(cuts)){
      const dest=Object.keys(answers).find(p=>answers[p]===to)
      if(!dest)continue
      if(has(f,key))return 'Try “'+title(key)+'” with '+names[dest]+'.'
      todo.push(key)
    }
  }
  return ''
}

// The judgment on the person and the order on the premises are independent.
// Both are public and set permanent conditions in the lower exchange.
const sentences={
  life:['Confirm murder',['first','wait'],
    'Nell keeps the listening sentence for life. Confiscate her warder’s key to the deep line. One free brake each visit.',
    'The bench brings in the key on a little tray. Nell is to go down every day for the rest of her life and hear the last minute of her brother. The state will provide a replacement ear in case she wears either of hers out. She thanks them for taking that into consideration.'],
  shift:['Reduce to neglect',['red','wait'],
    'Nell goes home between shifts. Her prison wages buy a larger air drum in the lower room.',
    'She is to spend a year emptying ashes in the prison and sleep wherever she likes. “And where would you like?” the woman who signs her out asks her. It has been so long since anybody has put her a question of this kind that they have to keep the office open late.'],
  free:['Strike the confession',['cut','mistake'],
    'Nell walks free with back pay. She buys a bench above the theatre for cutting new voices.',
    '“We put the words back where we found them,” says the clerk, “and for the life of us we couldn’t get them to make a sentence.” Nell takes off her shoes. She wants to walk home and she wants to keep the shoes.'],
  owner:['Take the inheritance in settlement',['gift','refuse','seed'],
    'Nell goes free as owner of the act. She can keep anyone from staging it. Gain a share in eleven negatives.',
    'Nell is given a box of wax about as heavy as a baby. In the doorway she stops and changes her grip on it. She puts it under her arm the way you carry a book. “I can make him wait all winter now,” she says.']
}
const orders={
  same:['Keep the licence',[],
    'No public inquiry. Collect 8 coin from Em. The theatre keeps a live tap on all calls below.',
    'The borough approaches the matter of the licence with an open mind. Several envelopes go into it.'],
  safe:['Sever the fork',['bleed','line'],
    'All calls private. The new pipe clears two measures of water before each visit.',
    'A plumber saws out the fork. Two hundred people in the theatre hear the saw going backwards and forwards and, for a little while, think something very good is going to happen.'],
  house:['Charge the pianist',['pedal','house','bleed'],
    'Sid loses his job. Confiscate the pedal to patch a second beat on every turn. The hall goes dark.',
    'They carry the piano out first. Sid sits in his good suit with his hands on his knees. It looks exactly as if he were waiting for the first of the audience to cough.'],
  shut:['Revoke the licence',['grant','deed'],
    'Em loses the works. Take the master stop to bypass the last two beats of a visit. The works fall vacant.',
    'The forewoman lets the last lot of whites go round again, for the sake of watching it. At the door the pay clerk asks every woman what she is good at other than washing, starting with Em.'],
  hands:['Vest the works in the hands',['contract','terms','bill'],
    'Em loses the office. Operators take turns at the bellows. Stronger pumps, a private line and paid work.',
    'The hands elect a woman called Canary to take Em’s place. She was the little girl who could do all six bells. She calls the first meal of the new regime with a wooden spoon on an enamel jug.']
}
const fields=['sentence','order']
const records={sentence:sentences,order:orders}
const waiver=(c,id)=>id==='terms'&&c.done('silk:union')
const docket=c=>fields.flatMap(k=>records[k][c.f[k]]?.[1]||[]).filter(id=>!waiver(c,id))
export const verdict=f=>sentences[f.sentence][0]+' · '+orders[f.order][0]
function court(c,add){
  const f=c.f
  for(const field of fields){
    for(const [k,[label,req,hint]] of Object.entries(records[field])){
      const missing=req.filter(id=>!has(f,id)&&!waiver(c,id))
      const note=missing.length?'Need '+full(missing)+'. '+lead(f,missing[0]):''
      const before=req.length?'Evidence — '+full(req)+(req.some(id=>waiver(c,id))?' (mill union substitutes for Rent day)':'')+'. ':''
      add('file'+k,(f[field]===k?'Filed · ':'')+label,{hours:0,group:field==='sentence'?'Nell':'Long Laundry',hint:before+hint,
        disabled:note||(f[field]===k?'Already filed':'')},()=>{f[field]=k;c.log('Proposed — '+label+'. '+hint)})
    }
  }
  if(f.sentence&&f.order){
    const pub=docket(c),warn=pub.filter(id=>broken(f,id)).map(id=>names[cuts[id].seal])
    add('seal','Enter both orders permanently',{group:'Judgment',hours:1,
      hint:(warn.length?'Break confidence with '+[...new Set(warn)].join(', ')+'. ':'')+'Publish '+full(pub)+'. Open the punishment room.'},()=>{
        f.done=true; f.desk=''
        for(const k of pub)betray(c,k)
        c.mark(f.sentence,'Nell Pike · '+sentences[f.sentence][0])
        c.mark(f.order,'Long Laundry · '+orders[f.order][0])
        if(f.order==='same')c.give('coin',8)
        if(f.sentence==='owner')c.give('confessionBox')
        c.xp('heart',2)
        c.log(sentences[f.sentence][3]+'\n\n'+orders[f.order][3])
        c.log('On an errand of some delicacy the clerk takes you down to the punishment room. “Generally we can just stop the wheel when the sentence is up. But have a listen.”\n\nA man, well under water, is saying, “I should like to make a complaint.”')
        c.move('confessionPipe')
      })
  }
}
export function hearing(c,add){
  const f=c.f
  if(!f.start){
    add('take','Listen to the confession',{hours:0,hint:'Take the operator’s seat for Nell Pike’s appeal. Read or travel at your own pace.'},()=>{
      f.start=true
      c.log('Seven years ago they shut Nell Pike up for the death of her twin, Ames. Every morning since, they’ve played her the sound of his last minute in the scouring tank. Today a new bench will hear any part of the case you care to put on the wire.\n\nHer mother Em has rung up from the office. Sid, who was married to Ames, is at the theatre. You can hear the two of them breathing, waiting for you to let them in.')
      play(c,'first')
    });return
  }
  if(f.desk==='reels')return cutRoll(c,add)
  if(!f.desk){listen(c,add);stock(c,add)}
  else {
    if(f.desk==='bench')court(c,add)
    else library(c,add)
    add('close','Return to the exchange',file,()=>{f.desk='';c.log('Back on the spindle — '+underline(f.cut)+'.')})
  }
  if(!f.done&&f.desk!=='bench')add('bench','Draft the two orders',{...file,hint:'See the evidence each needs. Nothing is public until you enter judgment.'},()=>{
    f.desk='bench';c.log('Two questions for the bench. What to do with the girl? What to do with the house?')
  })
  if(f.done)add('down','Descend to the punishment room',{...file},()=>{c.move('confessionPipe');c.log('You take the little iron stair.')})
}
export function hearingScene(c){
  const f=c.f
  if(f.desk==='reels')return cutScene(c)
  if(!f.start)return 'The last operator has left you a list. Nell Pike, prisoner. Em Pike, her mother, owner of Long Laundry. Sid Haddo, husband of the dead man. The fourth name has been crossed out several times.'
  if(f.desk==='bench')return 'Choose one ruling on Nell and one on the laundry. You can alter either before judgment. Return to the exchange for more evidence.\n\n'+fields.map(k=>f[k]?records[k][f[k]][2]:'No ruling on '+(k==='order'?'the laundry':'Nell')+' yet.').join(' ')
  if(f.desk==='mix')return 'Any matched pair will run in private. You can get the records you need by connecting people on the exchange.'
  if(f.desk)return 'Your index holds '+f.heard.length+' recordings. You keep a copy whenever somebody answers.'
  const id=f.cut,v=cuts[id]
  return underline(id)+'\n\n'+v.words+'\n\n'+
    (broken(f,id)?'Private. '+names[v.seal]+' will withdraw help if you send this to somebody else. Playback to the speaker and the second spindle are safe. Permission needs “'+title(may[v.seal])+'”. ':
      v.seal&&f.leave.includes(v.seal)?'Cleared to share. ':'')+
    (fresh(f,id).length?'Connect this record for a reply. Only new answers light the board. ':f.heard.some(k=>fresh(f,k).length)?'Choose another unanswered record. ':'All lines quiet. ')+
    (f.done?'Judgment entered. '+verdict(f)+'.':'Draft orders to see what the court will accept.')
}
