// Reputation in the lane is deliberately local. A visitor may have lied at
// the Firkin. The book can agree, disagree or simply leave the line blank.
// No hidden inspection of the character’s past affects a sealed ballot.
import {age,alive,adults,bond,person,name,record,join,act,jobName,trades,houses} from './common.mjs'
export const histories={
  siege:[15,5,'the siege','“Did you eat the bread?” Tom asks. The question seems to be a test. At the far side of the desk Aubrey is slipping a hand over an old burn on the wrist.',
    '“That sound they make with the bread,” says Tom. “You hear it too.” The first person to take your hand has a grip like a trap. The last person at the table gets up and leaves before it reaches them.',
    'Aubrey says the last time a person in uniform knocked here it was to take a man’s good boots off his feet in the snow.',
    'You put down the number of pairs of boots the levy took and ask the youngest person there to check the addition. Someone is laughing. You wait until the laughing stops.',
    'watch','singer'],
  chart:[3,8,'the town marked with a comma','Luce has found the corner of your town on a map. She has transferred it to the back of her hand. Every few minutes she closes a fist over it to keep it safe.',
    'A child wants to know if you can make them appear on a map. Several people who have always preferred the present arrangement want you to know that the child has no authority.',
    'Jo has seen what happens on the day the map is published. The first sign of it is an assessor with a measuring chain.',
    'You take down the distances from one door to another in a unit everyone agrees on, the length of Luce’s stride. Only the people at the table can read it.',
    'scribe','driver'],
  cell:[9,12,'the square and the coat','The clerk lays out the ink and then sees your face. For a second a room full of people looks out of the same window. You are quicker than any of them at finding a dry place for your sleeve.',
    '“Do I get to put in my side of it as well?” says Clem. Suddenly there are three or four people at the table wanting to know if you’ll begin a second column.',
    'Elias has a question about the key to the records cupboard. He rather pointedly addresses it to the person beside you.',
    'You draw up a little form of receipt. One copy for the householder and one to remain under the eye of somebody the householder trusts. The clerk asks you to draw another dozen.',
    'smith','scribe'],
  mill:[2,1,'the wages you refused','The maltster at the rate table takes a quick look at your hands. She wants to know if the millwright ever got the use of his back. She’s too polite to ask about his hand.',
    '“I’d have turned you out too,” says the old voice by the stove. Em puts a hand over the other hand that rests on the end of the stick. “That’s why there’s an empty place beside you now, Mam.”',
    'The ratepayers who hire help are afraid you’ll set a new price for work. They are divided over whether it will be too high or nothing at all.',
    'You lay a rule along the old ledger. Every stroke it touches where the income line is blank is a day somebody worked for love. You count out what that comes to in silver.',
    'malt','smith'],
  field:[13,14,'the spoiled harvest','Grace puts a little twist of paper in front of you. It contains a few heads of clean barley. She says she knows a person who likes to have that in a pocket when it rains.',
    'The first person to ask you when the rain stopped is told that the rain has been falling ever since. May, who has a market stall and an acute sense of the price of things, starts a list of what it would take to feed this lane through a second black year.',
    'May has a question she has never dared ask Grace. If the food ran out, which of the two of them would be the last to know?',
    'One mark for everybody who eats here. A second for anyone with another place to go. The difference is the answer to May’s question. The room goes very quiet.',
    'mud','hawk'],
  court:[16,10,'the wedding where you sang','Rill puts her mouth close to your ear. “They say you can carry a promise for somebody who can’t speak. How far can you take one?”',
    'The clerk stops in the middle of the names. She has remembered that particular marriage. With just the three of you standing there she whispers both halves of the vow to see if she’s still got the tune.',
    'Harry wants to know if a promise made for somebody else still counts when the person who made it can’t recognise themselves in it any longer.',
    'One at a time you let them make the words their own. Someone’s voice gives out before the end and somebody else, without being asked, takes up the same note.',
    'singer','nurse']
}
// A profession changes what a pupil can learn in a single day. A family
// trade survives a subsequent change of career, just like any other lesson.
export const tutors={
 ward:['watch','Face the latch, not the knock. You teach the child how to let a frightened person hear who’s there before the door opens.'],
 wolf:['driver','You teach the route by the places where a horse will suddenly shy. The white milestone by the bog. The wash on the line outside the smithy.'],
 edge:['watch','You turn over a contract. “Who eats while you work? Who pays when you’re hurt?” Your pupil asks for a pen.'],
 folio:['scribe','You set out a clean sheet and a dirty one. The first is for making a mistake on. It is some time before the lesson takes.'],
 oracle:['nurse','You practise counting the pulse without letting the person see you count. A knucklebone goes from one pocket to another on the tenth beat.'],
 glass:['smith','A ground glass shows where the file is biting unevenly. The pattern looks like little waves against a sand bank.'],
 waste:['dyer','You unpick the sleeves. Two pieces for a collar, six for a quilt. The wad of blue thread left on the table will dye another sleeve.'],
 join:['smith','Two planks held edge to edge against the light. All morning neither of you says a word. The last thin line of light goes out.'],
 clock:['malt','You take down the little clock that lives above the mash tun and let your pupil put a week of lost minutes back into it.'],
 palm:['hawk','“If you’re showing me a purse you should know where your other hand is.” A moment later your own purse is back on the table.'],
 barter:['hawk','Sell the same heel of bread to a person who’s hungry and to one who’s keeping ducks. Your pupil thinks the duck keeper ought to pay more.'],
 salt:['driver','You draw the legal route and the easy one. It takes the rest of the day to agree on a road you could both be happy about.'],
 field:['malt','The thinnest grain will float. You go through the sieveful and show which ones you’d keep even if they did.'],
 bear:['nurse','A pair of stockings on the flue. A pot of hot water where a sleepy hand can find it. How to give a tired person one more hour of peace.'],
 ford:['mud','A straw in the stream, a bright nail on the bridge. Your pupil is the first to notice that the water’s going the other way under the wall.'],
 hand:['nurse','“Ask permission before you turn the sheet down.” You have the child practise saying it to you, again and again, until it sounds like a real question.'],
 house:['singer','You give the best song to the quietest voice. By the last chorus you can hear everything it has to say.'],
 oath:['scribe','The words the witness heard and the words the speaker meant. You leave space in the margin for both.']
}
export const bio=()=>({sign:'',status:'',stated:'',former:'',stamped:0,reform:false,affair:'',knownBy:'',row:0,kind:0,face:0,arrears:0,subscribed:0,cover:0})
export const publicWord=c=>c.state.flags.inn?.word==='open'
export const alias=c=>c.state.flags.inn?.alias||c.name
const actual=c=>histories[c.past]
const chair=act('Your entry')
export const observer=c=>{
  const f=c.f
  if(f.status==='name'&&f.sign!==c.name&&f.sign!==alias(c))return true
  if(f.status==='other')return publicWord(c)||c.fame>=f.stamped+5
  return f.status==='name'&&c.state.flags.inn?.word==='deny'
}
export const bookName=c=>c.f.sign||alias(c)
export function entrance(c){
  const h=actual(c),inn=c.state.flags.inn
  if(!h)return c.name==='Wayfarer'?'The line for the new clerk is blank.':'The wet ink on the first page spells out '+c.name+'. Somebody has been expecting you.'
  if(inn?.word==='deny')return '“'+alias(c)+'?” They have brought the name over from the Firkin. There is a second hand at work on the page underneath.'
  if(inn?.word==='quiet')return 'A folded scrap comes over the desk. “I know about '+h[2]+'. They don’t. Tell them only what you please.”'
  return h[3]+(publicWord(c)?' The story got here from the Firkin before you did.':'')
}
export function entryScene(c){
  const f=c.f,h=actual(c),tr=tutors[c.job]
  let s=f.sign?'In the book · '+f.sign+' · '+({name:'open record',other:'other name',blank:'sealed record'})[f.status]+'.':entrance(c)
  if(observer(c)&&!f.reform)s+='\n\nSomeone has brought up the other story. Opposing ratepayers will use the discrepancy until you answer it.'
  if(f.status==='name'&&h&&!f.reform)s+='\n\n'+h[5]
  if(f.status==='blank')s+='\n\nOnly the keeper of the record can break the seal. The room will judge what you do here.'
  if(f.status==='other'&&!observer(c))s+='\n\nThere is room for an old name under the new. A public story or five more deeds could bring the two together.'
  if(tr)s+='\n\nYour calling can teach '+jobName(tr[0])+'s by demonstration, free of materials. Old apprentices keep what you taught them when you change trades.'
  if(f.cover)s+='\n\nA private guarantee stands behind '+f.cover+' weekly settlements.'
  return s
}
function speak(c,status,sign){
  const f=c.f,h=actual(c)
  f.status=status;f.sign=sign||c.name;f.stated=c.past;f.former=c.job;f.stamped=c.fame;f.reform=false
  if(status==='blank'){
    c.log('You put the slip face down on the desk. It goes into the little tin box with the other sealed entries. The clerk gives your name as “'+f.sign+'” and asks if there is anything about the roof you need to know.')
  }else if(status==='other'){
    c.log('The clerk reads out “'+f.sign+'”. She has made it a statement by the time anybody can think of asking the obvious question. A few people glance towards the door of the Firkin.')
    c.xp('guile',2)
  }else{
    if(h){
      const a=person(f,h[0]),b=person(f,h[1])
      if(a)bond(a,2)
      if(b)bond(b,-1)
      c.log(a&&b?h[4]:'You speak of '+h[2]+'. An old story to tell in a room now full of younger people. A hand at the back goes up to ask where that was.')
    }else c.log('“'+f.sign+'”. They hear the name and look about them to see if anybody knows it. For now it can mean whatever you make it mean.')
    c.xp('heart')
  }
  record(f,f.sign+' has signed the book at Malt End.',true)
}
export function entryActions(c,add){
  const f=c.f,h=actual(c)
  if(!f.sign){
    chair(add,'sign','Stand under your own name',h?'Tell the room about '+h[2]+'. '+name(f,h[0])+' gains 2 trust, '+name(f,h[1])+' loses 1. Your reputation will count in votes.':'Your reputation will count in votes.',()=>speak(c,'name',c.name))
    chair(add,'other','Give a different history','Keep your past out of the debate. Be ready to answer if accounts differ.',text=>speak(c,'other',text||alias(c)),{input:{label:'Name for the public book',initial:alias(c).slice(0,40),limit:40}})
    chair(add,'blank','Seal your entry','No inherited friends or enemies. Reputation has no effect on votes.',()=>speak(c,'blank',alias(c)))
  }else if(f.status!=='name'){
    chair(add,'reveal','Say who you are','Open your record. Trust will change. Old signatures stand.',()=>speak(c,'name',c.name),{hours:1})
  }
  if(observer(c)&&!f.reform){
    chair(add,'correct','Correct both names in the margin','Account for the discrepancy here without changing the Firkin’s story.',text=>{
      f.reform=true;f.affair=text||'Both entries are mine.';c.xp('heart',2)
      record(f,f.sign+' · '+f.affair,true)
      c.log('“'+f.affair+'” The clerk signs as witness. Nobody asks anything else. On the way out you find the folded scrap tucked into your cuff.')
    },{input:{label:'Your account',initial:'I used the name that would get me through the door.',limit:100},hours:2})
    if(['palm','folio','barter','salt'].includes(c.job))chair(add,'swap','Quietly exchange the loose leaves','Resolve the discrepancy. The old story survives in private copies.',()=>{
      f.reform=true;f.affair='The leaf was loose.';f.quiet=true
      c.log('Two slips of paper of the same weight go in under the blotter. When the blotter is lifted nobody in the room will swear to which went in first. You see someone slip a copy into a sleeve.')
    })
  }
  if(h&&f.status==='name'&&!f.reform){
    const a=person(f,h[0]),b=person(f,h[1])
    chair(add,'debt','Give your account of '+h[2],'Answer the objection. Get a common shift in each trade concerned and repair the lost trust.',()=>{
      f.reform=true;f.affair=h[6]
      if(a&&b){bond(b,2);join(f,a.id,b.id,2)}
      for(const t of h.slice(7,9))f.jobs[t]=Math.min(20,(f.jobs[t]||0)+1)
      c.log(a&&b?h[6]:'You put both hands on the table. One person’s life runs out too soon for them to make everything right. At least the work can be carried on.')
      c.xp('lore',2)
    },{hours:2})
  }
  if(f.sign&&c.job&&tutors[c.job]&&f.knownBy!==c.job){
    const [k,line]=tutors[c.job]
    chair(add,'show','Show how you learned your trade','Donate one '+jobName(k)+' shift. Earn trust with a local worker. Once per calling in this lane.',()=>{
      f.knownBy=c.job;f.shown??=[];f.shown.push(c.job)
      f.jobs[k]=Math.min(20,(f.jobs[k]||0)+1)
      const x=adults(f).find(p=>p.trade===k)
      if(x)bond(x)
      c.log(line+(x?' '+x.name+' stays behind to ask you to go through it again.':''))
    },{hours:2,disabled:f.shown?.includes(c.job)?'Already held this demonstration':''})
  }
  if(c.count('coin')>=25&&f.cover<4)chair(add,'underwrite','Guarantee four paydays','Tie up 16 coin. Spare workers from rates for four settlements while the common purse takes its ordinary due.',()=>{
    f.cover+=4;f.subscribed+=16
    c.log('“What do you want your name on?” asks the clerk. You have to explain three times before she understands. Each householder keeps the money that would have gone in the little bag.')
  },{cost:{coin:16}})
  if(c.count('coin')<=2&&f.fund>=6&&!f.arrears)chair(add,'relief','Ask for a parish advance','6 coin against future work. Return it when you can. Your debt appears in the accounts.',()=>{
    f.arrears=6;f.fund-=6;c.give('coin',6)
    c.log('You are made to sit while somebody counts the money slowly. Then the last penny falls into your hand and the person counting closes your fingers over it. “I was in that chair last week.”')
    record(f,bookName(c)+' has taken an advance of 6 coin.')
  })
  if(f.arrears)chair(add,'returnAdvance','Settle the advance','Put 6 coin back in the common purse.',()=>{
    f.arrears=0;f.fund=Math.min(500,f.fund+6)
    record(f,bookName(c)+' owes the parish nothing.')
    c.log('The entry has a line through it. It is startling how much easier it is to hand the money over standing up.')
  },{cost:{coin:6}})
}
export function standing(c,p){
  const f=c.f
  let n=f.cover>0&&trades[p.trade]?1:0
  if(!f.sign||f.status==='blank')return n
  if(observer(c)&&!f.reform)return n-(p.nature==='careful'||p.trade==='scribe'?2:1)
  if(f.status==='name'){
    const h=actual(c)
    if(h&&p.trade===h[7])n++
    if(h&&p.trade===h[8]&&!f.reform)n--
    if(c.fame>=10&&p.nature==='merry')n++
    if(c.fame>=25&&p.nature==='proud')n--
    if(c.count('coin')>=40&&!f.cover&&!p.money)n--
  }
  return n
}
export function recognition(c,p){
  const f=c.f,h=actual(c)
  if(f.status==='name'&&h&&p.id===h[0])return '“I wanted to ask you about '+h[2]+'. There’s a part of the story I only know from the other side of the door.”'
  if(f.status==='name'&&h&&p.id===h[1]&&!f.reform)return h[5]
  if(observer(c)&&!f.reform&&p.nature==='careful')return '“Do I call you '+bookName(c)+' here? And when the others come? I’d like to have it right.”'
  if(c.fame>=18&&age(f,p)<13&&age(f,p)>=5)return '“You’re much shorter here than in the picture on the wall. Can I stand next to you when the others go by?”'
  if(!p.money&&c.count('coin')>=50&&p.nature==='proud')return '“I hope you’ve come for company. I’ve had as much charity this week as I can bear.”'
  if(c.count('coin')===0&&p.money>=4&&p.nature==='steady')return '“I’ve a pot going. Plenty in it. If you’ll help me quiet the dog I’ll see you get a bowl.”'
  return ''
}
