// Only the singer past and the three Heart callings see these encounters.
// Optional extra thresholds are keyed by existing place, never linked.
// Marks vow:luc / sabine / chair / quiet, pulse, room, first, jealous,
// alive or grave, end + the actual household in vow/winter.mjs.
// vowBand is a remembered vow. Its daily effects require it or pathRing worn.
// No other stories are altered. A lapsed calling suspends the fever clock.
import {accepted,country,skill,singer,description,privateGroup,awaiting,beside,remember,helped,tokens,lineAt,ears} from './vow/country.mjs'
import {calls,callers,others,visits} from './vow/guests.mjs'
import {intro,morning,bedside,shelter,testify,word,name} from './vow/hours.mjs'
import {lover,reply,affection,repeat} from './vow/letters.mjs'
import {decide,watch,expiry,sign} from './vow/winter.mjs'
import {school,lesson,nextLesson} from './vow/duets.mjs'
import {consultationScene} from './vow/rounds.mjs'
import {inheritance} from './vow/return.mjs'
import {duets} from './vow/duets.test.mjs'

const items={
  vowCase:{name:'Two-string speaking box',slot:'tool',tags:'wood tool',traits:{voice:2,focus:1},desc:'The gold eye between two voices. Bring it to the fever watch after two follow-ups.'},
  vowLetters:{name:'Letters in other hands',slot:'offhand',tags:'paper',traits:{speech:2,heart:1},desc:'Wear to pass on any of three vows at an old acquaintance’s door.'},
  vowBand:{name:'Black hair ring',desc:'Wear the ring to keep the word spoken at the wedding. A singer’s Witness ring serves too.',slot:'charm',tags:'jewel fiber'},
  vowLace:{name:'Scrap of wedding lace',desc:'Sew it into a collar for a day of speaking with another’s authority.',tags:'lace textile silk',value:4},
  vowLint:{name:'Rosemary lint',desc:'A dressing. Use in a private moment for health and Guard or take it to Luc.',tags:'medicine herb',value:3},
  vowLatch:{name:'Spare latch key',desc:'The use of a room and its contents. Sabine might need one in the Red Cantons.'},
  vowSeal:{name:'Thumb seal',desc:'Break the seal to bind your next deed, or take an impression of a wedding paper.'},
  vowBoots:{name:'Runaway’s boots',desc:'There are two sets of heels in every footfall.',tags:'leather garment',slot:'feet',traits:{speed:1,warmth:2}},
  vowBird:{name:'Pale pearl ring',desc:'A single pearl in a band of silver. It is never quite dry.',slot:'charm',tags:'jewel silver',traits:{heart:1,sail:2}},
  vowLeaf:{name:'The last page of my account',desc:'A private history of the marriage of Luc and Sabine. What you do with it is up to you.',tags:'paper',slot:'offhand',traits:{heart:2,voice:1}},
  vowStar:{name:'Star taken out of a heartbeat',desc:'It knocks lightly against the inside of a surgeon’s bag.',slot:'tool',traits:{vigor:4,focus:2}}
}
const init=()=>({
  menu:'',chapter:'',started:false,first:[false,false,false,false],visits:{},kept:{},returned:{},others:{},
  swore:'',tie:null,voice:0,bound:0,word:null,want:null,nextMeeting:0,caller:'',heard:{},last:0,soft:false,clinic:null
})
const points=['inn','green','woods','market','ruin','vine','free','quay','coast','still']
const highlight=c=>{
  const f=c.f,p=c.at
  switch(f.chapter){
    case '':return p==='inn'?(singer(c)?'The vows I sang for them':'The dead singer’s papers'):null
    case 'rite':return 'What was said at the wedding'
    case 'dawn':return p==='green'?'A woman I know at the well':null
    case 'bed':return p==='inn'?'The door of the black bedroom':null
    case 'want':return 'An indecency I must set down'
    case 'summer':
      if(p==='market'&&!f.cause)return 'Luc’s glass'
      if(p==='inn'&&f.cause)return 'The man upstairs'
      if(p==='woods'&&!f.walk)return 'Sabine, alone'
      if(p==='vine'&&f.walk)return 'A door between two rooms'
      if(p==='ruin'&&!f.banns)return 'The book of first marriages'
      if(p==='free'&&f.banns)return 'The first wife'
      return null
    case 'watch':return c.hour>=f.until?'The end of the watch':'The last night · '+(f.until-c.hour)+' hours'
    case 'grave':return p==='still'?'The landing used by the dead':null
    case 'sea':return p==='coast'?'A conversation on the shingle':null
    case 'after':return ['go','widow'].includes(f.outcome)?'An hour with '+name(f):null
  }
}
function where(c) {
  const f=c.f
  if(!f.chapter)return 'At the Fox there’s a room I have yet to enter.'
  if(f.chapter==='rite')return 'Which words were said over them?'
  if(f.chapter==='dawn')return 'Sabine is coming down to the well on the Green.'
  if(f.chapter==='bed')return 'Luc is at the Fox, in the bed with one black post.'
  if(f.chapter==='want')return 'There’s an admission I shall have to make.'
  if(f.chapter==='summer'){
    const notices=[]
    if(!f.cause)notices.push('Show his glass at the Cloth Market.')
    else notices.push(f.care?'Begin the last night at the Fox when ready.':'Look in on Luc at the Fox.')
    if(!f.walk)notices.push('Find Sabine in Hartwood.')
    else if(!f.roof)notices.push('Rent her a room in the Red Cantons.')
    if(!f.banns)notices.push('Ask at the keep about Luc’s first wife.')
    else if(!f.testimony)notices.push('Look for Evelin in Lorn.')
    else if(f.testimony==='truth'&&c.job==='oath'&&!f.release)notices.push('Read the release at the keep.')
    notices.push(affection(c))
    return notices.filter(Boolean).join(' ')
  }
  return sign(c)
}
function speak(c){
  const f=c.f
  if(f.word===null||f.last===c.day||!(c.wears('vowBand')||c.wears('pathRing')))return false
  return true
}
function keep(c,a,old){
  const f=c.f
  if(!speak(c))return
  if(f.word===0&&c.injury(old)&&c.hp>0) {
    const n=Math.min(4,c.injury(old))
    c.heal(n)
    c.log('The dreadful relief of feeling the pain go away into the hand that I remembered taking. I have kept the first part of my vow. '+n+' health restored.')
  } else if(f.word===1&&a.id==='rest'&&c.at!=='inn'){
    c.give('bread')
    c.log('At my waking the catch on the door was up. A loaf of bread, split as far as the bottom crust, had been left where my head must have lain.')
  } else if(f.word===2&&c.fame>Object.keys(old.marks).length){
    c.give('ink')
    c.log('I have spoken once about forgetting. It has proved the best way of making sure I never shall. A horn of ink, for the record.')
  } else return
  f.last=c.day
}
const jobs={
  bake:[
    'I always wait to see whether the little hare will come whole out of the oven. The day I married them there were twelve of the things set in a ring. One had lost its head.',
    'By the set of a man’s wrist a person in my trade can tell how long he has been making the same small movement. I should say the baker was married to that oven thirty years ago.',
    'I have observed that it’s the people at the back door who tell you first if the bread is good.',
    'The baker counted the loaves twice before he gave me the money. I was stupid enough to imagine it was for his protection. He gave me one that was stuck to the next.'
  ],
  spin:[
    'I knew the words they left out. The second time round I gave voice to them. How the wheels went! How the white teeth along the bench came out!',
    'I kept catching myself watching the long red line come up across the fingers of a woman five seats off. How eagerly I wait for the first opportunities of my trade.',
    'At the end of the room a woman had the little one on her knee. I got the stool for the other woman, the one whose arms were empty from carrying him all the way there.',
    'I thought of the phrase “in the sight of all present.” If ever you wish to be married without anybody remarking the occasion you might try it in a spinning room.'
  ],
  fish:[
    'The little beats against my wrist, the line held fast, the great explosion of light out of the river. God forgive me what I thought of on the landing.',
    'I held the little jaw in my fingers and turned the hook. A neat piece of work. The patient died.',
    'I have seen at least three households break up over the question of who was to clean the fish. There are a great many people prepared to eat them.',
    'I had an attentive congregation for the weighing, including a man who told me for a penny in advance what I might fairly be said to have caught.'
  ],
  'buy:ink':[
    'There were only two things my old teacher would have me pay for without bargaining. Good ink and the silence of the woman who let me into a house.',
    'A little ink in the seam of my bag. It grew from the size of a thumb to the size of a hand by the time I got the cork in. For an instant I had the old terror of seeing a man go.',
    'I have a little book in which I put the names of the people I will not have in the house again. It gets through a surprising quantity of ink.',
    'At first I was free with the ink. Then I saw a man cry out at the sight of a dot the size of a flea in a place where he had never intended to make his mark.'
  ],
  salt:[
    'Nobody before whom I have ever pronounced a blessing could have followed me home that day by the sound of my voice. I had it all salted away inside me.',
    'A thin cut on the finger discovered all at once in the brine. Clean fire, right up to the shoulder. I felt my eyes fill with the same water.',
    'I know people who will walk a whole day behind a cart to get as much salt as I brushed off the front of my clothes this evening.',
    'The wind took the whole of the last line out of the day book. The master stood a little while with his finger there. “Would you have said a full load?” I said I would.'
  ]
}
function changes(c,a,prev) {
  const f=c.f,id=a.id
  if(!f.soft&&Object.hasOwn(jobs,id)&&!f.heard[id]){
    f.heard[id]=true
    c.log(jobs[id][ears.indexOf(skill(c))])
  }
  if(c.job==='oath'&&prev.flags.path?.promise&&!c.state.flags.path?.promise&&c.fame>Object.keys(prev.marks).length&&!f.heard.oath){
    f.heard.oath=true
    c.give('vowSeal')
    c.log('For a moment there were three of us in the room. Myself making a promise. Myself keeping it. And the small, silent, visible person I should have been had I failed. I found a little impression of a thumb in the wax.')
  }
  if(id==='path:use'&&!f.heard[c.job]&&['hand','house'].includes(c.job)){
    f.heard[c.job]=true
    c.give(c.job==='hand'?'vowLint':'vowLatch')
    c.log(c.job==='hand'?'The quiet at the end of the dressing. I sat looking at the clean white roll I had left. Oh to be worth as much as a piece of soft linen to somebody who is suffering.':'They pressed a key upon me before I went away. I remember when I was small the mercy of a house that you could go into without knocking.')
  }
}
function after(c,a,prev){
  if(!accepted(c))return
  const f=c.f
  if(f.chapter==='watch'&&f.left!=null)f.until+=c.hour-f.left
  if(c.at!==prev.at){f.menu='';f.caller=''}
  if(!f.started)return
  if(f.swore&&c.fame>Object.keys(prev.marks).length){
    c.xp(f.swore,5)
    c.log('The wax has crumbled to powder in my hand. I can account for this one thing I did.')
    f.swore=''
  }
  keep(c,a,prev)
  if(a.id==='rest')reply(c)
  remember(c,a,prev)
  visits(c,a)
  changes(c,a,prev)
  expiry(c)
}
function options(c,add){
  if(!accepted(c))return
  const f=c.f
  if(!country(c))return
  if(!f.menu){
    const lead=highlight(c),extra=calls(c)
    add('open',lead||extra[0]?.[1][1]||lineAt(c)[0],{group:privateGroup,hours:0,hint:'A private moment. '+(f.started?where(c):'Follow a wedding, a sick man and a house near the water.')},()=>{
      f.menu='open'
      f.started=true
      c.log(lead&&f.chapter?where(c):description[skill(c)])
    })
    return
  }
  if(f.menu==='visitor'){
    beside(c,add)
    add('return','Back to my own affairs',{group:privateGroup,hours:0},()=>{
      f.menu='open'
      c.log('That was the extent of our acquaintance just then.')
    })
    return
  }
  if(f.caller){
    others(c,add)
    add('later','Ask them to wait',{group:privateGroup,hours:0},()=>{
      f.caller=''
      c.log('It is a great comfort to a person in my circumstances to have somebody take the trouble to come back.')
    })
    return
  }
  if(school(c,add))return
  inheritance(c,add)
  add('close','Put the book away',{group:privateGroup,hours:0},()=>{
    f.menu=''
    c.log('For the moment I have other business.')
  })
  if(!f.chapter&&c.at==='inn')add('start',singer(c)?'Remember the ceremony':'Read Adela’s papers',{group:privateGroup,hours:1,hint:'Begin the history of Luc and Sabine.'},()=>intro(c))
  morning(c,add)
  bedside(c,add)
  shelter(c,add)
  testify(c,add)
  lover(c,add)
  watch(c,add)
  decide(c,add)
  if(f.word!==null)add('read','Read the private pages',{group:privateGroup,hours:0,hint:'Recall your vow and the letter.'},()=>{
    c.log('“'+word[f.word][1]+'”\n\n'+word[f.word][2]+' Wear the Black hair ring or Witness ring.\n\n'+repeat(c))
  })
  if(callers(c))add('list','Who has been asking for me?',{group:privateGroup,hours:0},()=>c.log(callers(c)))
  add('quiet',f.soft?'Remember my ordinary days':'Keep work out of the book',{group:privateGroup,hours:0,hint:'Toggle the private observations that come with day work.'},()=>{
    f.soft=!f.soft
    c.log(f.soft?'I put by the common book.':'I ruled off a page for the little things.')
  })
  others(c,add)
  beside(c,add)
  tokens(c,add)
}
function scene(c) {
  if(!accepted(c)||!c.f.menu||!country(c))return
  const f=c.f
  if(f.menu==='visitor')return lineAt(c)[1]+'\n\n'+description[skill(c)]
  if(f.menu==='school')return lesson(c)
  if(f.menu==='case')return consultationScene(c)
  if(f.caller)return 'I had put it off long enough.'
  return [where(c),awaiting(f)].filter(Boolean).join('\n\n')
}
function journal(c){
  if(!accepted(c)||!c.f.started)return
  const f=c.f
  return [where(c),awaiting(f),nextLesson(c),callers(c)&&'Somebody has been asking for me. Check the private pages.'].filter(Boolean).join(' ')
}
const go=(...sites)=>sites.map(s=>'go:'+s)
const V=(...ids)=>ids.map(s=>'vow:'+s)
const past=['path:past','path:pastcourt']
const take=k=>['path:trainheart','path:take'+k]
const employed=k=>['go:green','bake','go:inn',take(k)]
const begin=i=>[V('open','start','word'+i),go('green'),V('open','well'),go('inn'),V('open','turn')]
const dregs=[go('green','market'),V('open','glass'),go('green','inn'),V('open','attend','take')]
const lodging=[go('green','woods'),V('open','walk'),go('green','vine'),V('open','rent')]
const shore=go('green','market','quay','coast')
const scandal=[past,begin(1),V('want1'),{id:'vow:letter',answer:'Luc, I let you hold me up.'},V('send'),'rest',lodging,V('yes'),go('green'),V('open','kiss'),go('market'),V('open','glass'),go('green','inn'),V('open','attend','take'),'wear:pathRing',V('watch','song'),shore,V('open','beach','endalone'),go('quay','market','green','inn'),V('open','sheet')]
const tests=[
  ...duets,
  {name:'The price of the key',steps:[scandal,go('green'),V('open','singBack'),'rest','rest','rest',go('inn'),V('open','sixpence'),go('green'),V('open','walkOut')],check:c=>c.done('vow:roundsung')&&c.done('vow:alone')&&c.has('vowSeal')&&c.f.published==='rumour'},
  {name:'No one learns what I wrote to Sabine',steps:[past,take('house'),begin(0),V('want0','letter','send'),'rest',lodging,V('yes'),go('green','inn'),V('open','tell'),dregs,V('watch','rest'),shore,V('open','beach','endalone'),go('quay','market','green','inn'),V('open','sheet'),go('green'),V('open','indoor'),go('market'),V('open','indoor'),go('quay'),V('open','indoor'),go('market','green','vine'),V('open','indoor'),go('green','inn'),V('open','sixpence')],check:c=>c.done('vow:roundquiet')&&c.f.published==='told'},
  {name:'A closed door in the middle of the round',steps:[scandal,V('reunion'),go('green'),V('open','singBack'),go('market'),V('open','indoor'),'rest','rest','rest',go('quay'),V('open','singBack'),'rest',go('market','green','inn'),V('open','sixpence'),go('green','market'),V('open','walkOut')],check:c=>c.done('vow:roundmixed')&&c.has('vowLatch')},
  {name:'A household of three',steps:[past,begin(0),V('want2','letter','send'),'rest',V('third'),dregs,'wear:pathRing',V('watch','song'),shore,V('open','beach','endhousehold')],
    check:c=>c.done('vow:household')&&c.has('vowLeaf')},
  {name:'A witness sets them free',steps:[employed('oath'),begin(2),V('want2'),go('green','market','pass','ruin'),V('open','page'),go('court','free'),V('open','eve','copy'),go('court','ruin'),V('open','release'),go('pass','market'),V('open','glass'),go('green','inn'),V('open','attend','take','watch','name'),shore,V('open','beach','endopen')],
    check:c=>c.f.release&&c.done('vow:open')&&!c.past},
  {name:'Fever and the hand',steps:[employed('hand'),begin(0),V('want0'),dregs,V('watch','cut'),shore,V('open','beach','endalone')],check:c=>c.has('vowStar')&&c.f.saved==='cut'},
  {name:'An open door',steps:[past,take('house'),begin(1),V('want0'),{id:'vow:letter',answer:'You must tell me the hour.'},V('send'),'rest',lodging,V('yes'),go('green','inn'),V('open','tell'),go('green'),V('open','peace'),go('market'),V('open','glass'),go('green','inn'),V('open','attend','take','watch','rest'),shore,V('open','beach','endtogether')],check:c=>c.done('vow:together')&&c.f.note==='You must tell me the hour.'},
  {name:'Eternal appointment',steps:[past,begin(2),V('want1','letter','send'),'rest',lodging,V('yes'),go('green','market'),V('open','glass'),go('green','inn'),V('open','attend','self','watch'),'rest','rest',go('green','market','quay','free','court','still'),V('open','boat','endfaithful','reunion')],check:c=>c.done('vow:grave')&&c.done('vow:faithful')},
  {name:'A borrowed key',steps:[employed('house'),V('open','scene','see2'),go('green'),'bake',go('market'),V('open','otherinn','replyinn0')],check:c=>c.f.sanctuary&&c.has('vowLatch')},
  {name:'The true price of a boat',steps:[past,go('green','market','quay'),V('open','scene','see0'),go('coast'),'rest',V('open','otherquay','replyquay0')],check:c=>c.f.boat&&c.has('vowLace')},
  {name:'A last tide',steps:[past,go('green','market','quay'),V('open','scene','see0'),go('coast'),'rest',go('quay','market','green','inn'),begin(2),V('want2'),dregs,V('watch','journey'),shore,'rest','wait','wait','wait','wait',V('open','otherquay','replyquay0','launch')],
    check:c=>c.f.saved==='sea'&&c.f.until===c.hour+4&&!c.f.dead},
  {name:'The watch waits for the mate',steps:[employed('hand'),begin(1),V('want2'),dregs,'rest',V('watch'),'path:trainlore','path:takefolio','rest','rest','rest',take('hand'),V('open','cut')],
    check:c=>c.f.saved==='cut'&&c.done('vow:alive')},
  {name:'Eight hours lost on the last night',steps:[past,go('green','market','pass','mine'),'deep:descend',Array(11).fill(['deep:down','deep:up']),'deep:out',
    go('pass','market','green','inn'),begin(2),V('want2'),go('green','market'),V('open','glass'),go('green','inn'),V('open','attend','self','watch'),
    'wait','wait','wait','key:up','key:pin'],check:c=>c.at==='inn'&&c.hour>c.f.until&&c.done('vow:grave')&&!c.f.saved},
  {name:'A loaf on the road',steps:[past,begin(1),V('want2'),'wear:vowBand','go:green','rest'],check:c=>c.has('bread',3)&&c.f.last===c.day},
  {name:'The dry cow returns',steps:[past,'go:green',V('open','scene','see0'),'go:woods','rest',V('open','othergreen','replygreen1'),'go:green','bake'],
    check:c=>c.f.leaf&&c.has('vowLatch')},
  {name:'Luc takes ship',steps:[past,begin(2),V('want2'),dregs,V('watch','journey'),shore,V('open','launch','beach','endalone')],check:c=>c.f.saved==='sea'}
]
export default {
  id:'vow',title:'The Black Bedroom',guide:{at:'inn',text:'A wedding singer, surgeon’s mate, keeper of open doors or witness can follow a private history of love and illness.'},
  needs:['path','deep','key','affairs'],items,init,scene,journal,actions:options,bonuses:helped,tests,
  // Defeat advances another eight hours after ordinary action reactions.
  // On resuming a calling, after() restores the paused time before expiry.
  tick(c){
    if(c.f.chapter==='watch'&&c.f.left==null&&accepted(c))expiry(c)
  },
  after(c,a,prev){
    if(!accepted(c)){
      if(!c.f.started)return
      if(c.f.chapter==='watch'&&c.f.left==null)c.f.left=c.hour
      c.f.menu=''
      c.f.caller=''
      return
    }
    after(c,a,prev)
    if(c.f.left!=null)c.f.left=null
  }
}
