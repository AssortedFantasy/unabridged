// A harbour undertaking is made before arrival or while a crew is held.
// Three people personally guarantee shelter even if public opinion turns.
import {trained,projection} from '../speech/voice.mjs'
import {towns} from './tales.mjs'
const personal='Guarantors'
const assembly='Harbour undertaking'
const host=[
  ['A bed above the cookhouse','Juice’s sister','“You’re asking me to let ten women sleep under a roof belonging to the very people who called them deserters. Have you asked them?”',
    'She unwinds a ring of keys from her apron strings. “I give the keys to the women. If they want the beds they come and open the door. You’ll have to make do with that.”'],
  ['The women on the Mat','The eldest grandmother','“It would be a great hardship to the fathers of some of those children to sit down in front of a woman who has been alive for nine years. Where’s the sense in making them?”',
    'She spreads out the blanket. “We’ll have them on our side, then. I’ll take the fathers by the hand one at a time.”'],
  ['The loft at Peg','A pensioner of the yard','“The boys have it. The boys who come down to get a trade. They give their first winter’s money for the keep of that loft. You want me to put them out?”',
    'He leans out of the window and counts the hooks in the yard. “I can hang ten hammocks if you can find me a sail. No, give me a minute. I’ve got a sail.”'],
  ['The watch shelter','The officer’s cook','“They’ll be examined in the morning. Whatever they happen to say in my kitchen tonight will be known up at the Eye before they’ve been asked a question.”',
    'The cook sends her two young men out for fresh milk. “My sister keeps a cow a little way along the road. She won’t let them leave until I see to it.”']
]
const backing=[
  ['A private undertaking','The door will be open. You can turn anyone away, including me. I’ll answer myself for anything broken.',
    c=>c.rank('heart')>=3||trained(c,1)||c.done('speech:visits')||c.done('kin:families'),'Heart 3, fluent Porch, parish visits or the five families.'],
  ['Offer to stand watch','Give me your worst watch for a week. Keep the money. Tell them you’ve found somebody.',
    ()=>true,'Two hours on watch now.'],
  ['Find a second household','Give me the first five names. Somebody else will have to take the others.',
    c=>c.f.friends[1]||c.done('inn:feast')||c.done('speech:stay')||c.trait('speech')>=2,'Little Copper, a feast at the inn, individual hearings or Speech 2.']
]
const hands=[
  ['Take the floor without a chair','Here on the slip, while we can all see one another. Who is willing to let that boat go by without a line thrown out?',
    c=>projection(c)>=2||trained(c,0)||c.done('stage:house')||c.done('silk:union'),'Voice 2, fluent Yard, a full house or union experience.'],
  ['Get the young hands paid','Take four coin for the two at the steps and the rest for a man to sit up with the rope.',
    ()=>true,'Six coin in wages.'],
  ['Promise safe passage','You have ten minutes to get out of here at the end of the watch. I know a landing that stays in shadow all the way up the bank.',
    c=>c.rank('guile')>=4||trained(c,2)||c.done('sail:circuit')||c.done('spy:accord'),'Guile 4, fluent Crossing, a sailing circuit or a service accord.']
]
const officer=[
  ['Read the articles aloud','A woman on the water can claim a bed on dry land for the first night. You’re entitled to your hearing in the morning. Take it up with her then.',
    c=>c.rank('lore')>=4||trained(c,3)||c.done('bar:admitted')||c.done('press:rights'),'Lore 4, fluent Minutes, counsel’s standing or a report on rights.'],
  ['Stand bond in person','Put my name first on the list. Charge it to me if you can’t produce one of them. There’s the security.',
    ()=>true,'One gemstone.'],
  ['Give the guard a way out','You heard ten women cry out for assistance. There’s an entry in your book I’ll be happy to sign.',
    c=>c.f.friends[3]||c.done('tide:admiral')||c.done('speech:delegate')||c.has('songTongue')&&c.wears('songTongue'),'Captain Sil, an admiral’s commission, an elected delegate or the silver tongue worn.']
]
const label=['Household','Mooring gang','Officer']
const council=[backing,hands,officer]
const response=[
  'Two young fellows in wet shirts look at the oldest man in the gang. He spits into his hand and holds it out. “All right. But we’re on the slip in sight of the town, the whole time, understand? No running from anybody.”',
  '“You’ve had your speech. Now give me that bit of paper.” He turns it over to read the back, though there’s nothing on it. “I don’t know any of them by sight. That might be useful.”'
]
export function pledge(c,add,p,letGo) {
  const f=c.f,b=f.boats[p]
  if(!f.council||b.status===4||f.safety[p]===3)return
  const n=f.safety[p],g=host[p]
  if(f.page!=='bond'){
    add('bond','Arrange shelter · '+g[0],{group:assembly,hours:0,hint:n+'/3 guarantors. A completed undertaking frees this crew even under a hostile vote.'},()=>{
      f.page='bond'
      c.log(g[1]+' · '+g[2])
    })
    return
  }
  add('unbond','Leave the guarantors',{group:personal,hours:0,hint:'Keep their signatures.'},()=>{
    f.page=''
    c.log('You take the paper with you, folded in quarters. The ink takes time to dry.')
  })
  council[n].forEach(([name,line,test,tip],i)=>{
    add('bond'+i,name,{group:personal,hint:'“'+line+'” '+tip,hours:n===0&&i===1?2:0,
      disabled:test(c)?'':tip,cost:i!==1||n===0?{}:n===1?{coin:6}:{gem:1}},()=>{
      f.safety[p]++
      c.log('You · “'+line+'”\n\n'+(n===0?g[3]:response[n-1]))
      if(n===2){
        f.page=''
        c.mark('shelter'+p,'Secured a night ashore at '+towns[p])
        c.log('A door, a line and a man who’ll swear he can’t identify anybody. There is now a place for the women at '+towns[p]+', whatever the town believes.')
        if(b.status>1)letGo(c,p)
      }
    })
  })
}
export function pledgeScene(c,p) {
  const f=c.f,n=f.safety[p]
  if(f.page==='bond'&&n<3)return towns[p]+' · '+n+'/3 guarantors · '+label[n]+'\n\n'+[host[p][2],
    '“If there’s an arrest on the slip I’m the first man in the water. What will you tell the men who’ll have to work the line?”',
    '“I’ll have a gentleman from the office here with me when they land. I ought to know how you propose to get past him.”'][n]
  if(f.safety[p]===3&&f.boats[p].status<2)return 'The crew has guaranteed shelter.'
}
