// Each book entry owns a single decision for the sibling left out of the will.
// village/porters.mjs reads invited (a snapshot) and may answer as mile.done.KinN.
// Both houses keep their own time. Neither writes the other's flags.
import {lives} from './lives.mjs'
import {role} from './basin.mjs'
const natures=[['steady','fierce'],['careful','merry'],['proud','shy'],['merry','careful'],['shy','steady']]
const disputes=[
 ['Between the two keyholes is a narrow slot. A deed in your mother’s hand fits neatly inside it. Your sibling has been keeping a second deed in a much warmer place, inside a boot.',
  'Give them the lock business','You watch the first key come out of the sand. A little dirty around the edges, but the teeth are good. Henceforth there will be a lock on every raft.','New rafts take no timber.'],
 ['The post has started returning your letters before you write them. Your sibling wants a share of the money from undeliverable mail.',
  'Open a dead letter office','The first person through the door has been looking for a postcard for thirty-one years. You find it under a small pile of rain.','Qualify as an advocate for shared titles.'],
 ['The old apprenticeship bond is filed under the name of the boat. Now the boat belongs to you and one last year of service is due.',
  'Hire a crew to take the shift','You pay them in roasted coffee and thick socks. On the last morning every one of them stays to watch the water go.','Two extra projects now, or 5 timber after year 160.'],
 ['The border from the nursery has followed your sibling through life. At the customs post they are charged twice for a pair of shoes.',
  'Take over the border','The tollhouse comes aboard in two pieces. You use the smaller half as a chicken coop.','Expand by one berth (up to five), or 4 timber if full.'],
 ['Your sibling asks for the spoon. It was on the table of the first house you found in the mud. The cutlery should have been divided down the middle.',
  'Commission a second setting','When you show the spoon to the silversmith he opens a drawer. A dozen identical spoons lie inside it. Each has a different name.','Gain a family silver cup for the road.']
]
// choice is always the named heir. A refusal changes the keeper, not the
// will, inlay or work crew. The passenger then is the named heir in person.
const kinName=(r,i)=>r.invited?.who||lives[i][1-r.choice][0]
const refuse=(f,r,i)=>f.t===4*(i+1)&&!f.incident&&!f.last&&!r.invited&&!r.outcome
const register=c=>c.state.flags.village?.mile
const record=(c,i)=>register(c)?.done['Kin'+i]
const response=(c,i)=>register(c)?.list['Kin'+i]
const powers=['Free rafts','Shared titles without a partner','Extra crew','Wider deck','Second setting']
export function relatives(c,i){
  const f=c.f,r=f.book[i],who=kinName(r,i)
  if(r.outcome==='work')return who+' took a share. '+powers[i]+'.'
  if(!r.invited)return who+' · '+role[r.skills[1-r.choice]]+'. '+disputes[i][0]
  const q=record(c,i),p=c.state.flags.village?.people?.[q?.id]
  if(!q)return who+' has gone down to the Cut. At Malt End behind Brackenford Green take the rate book and walk the last mile with '+who+' of Malkin.'
  return response(c,i)?.reply==='open'
    ?who+' keeps two addresses. '+(!q.id?'The long cart still calls on the way to market.':p&&!p.dead?'You can visit in Malt End.':'A new hand is answering your letters now.')+' Their copy of the will stands surety for shared titles.'
    :who+' has melted the second key and kept the new address private. Below this entry the page has been left blank.'
}
export function letters(c,add,i){
  const f=c.f,r=f.book[i],who=kinName(r,i),isActive=r.stay&&f.book.length===i+1
  if(r.invited){
    if(record(c,i)&&!r.returned)add('returnLetter','Open the returning packet',{hint:'Collect their old things from the post.'},()=>{
      r.returned=true
      if(response(c,i).reply==='open'){
        f.wood+=4;c.give('corePaper',2)
        c.log('“I want you to keep writing. Whatever year it is, whatever name you are going by.” Two sheets of rush paper and four heavy planks arrive with the envelope.')
      }else{
        c.give('legacyBird')
        c.log('A little bird made of a melted key, still warm. There is no address on the box.')
      }
    })
    return
  }
  if(r.outcome)return
  if(register(c)&&refuse(f,r,i)){
    const heir=f.head,toll=r.stay?0:2,trade=r.skills[1-r.choice]
    add('decline','Refuse the house as '+heir,{
      hint:'Final. '+(toll?'Spend 2 timber to bring '+who+' back. ':'')+who+' keeps the house as '+role[trade]+' alone. Walk with '+heir+' in Malt End. Keep the will’s inlay and crew.',
      disabled:f.wood<toll?'Need 2 timber to fetch '+who:'',
      input:{label:'Leave a note for '+who,limit:128,initial:'I want to open a door and be surprised by the view.'}
    },answer=>{
      f.wood-=toll
      r.steward=1-r.choice
      r.invited={who:heir,trade:f.trade,nature:natures[i][r.choice],kept:r.words,old:r.head,
        keeper:who,note:answer||'The house is yours.'}
      f.head=who;f.trade=trade;f.kin='';f.ally=heir
      c.mark('away'+i,'Gave '+heir+' a way out of Malkin')
      c.mark('declined','Turned down the house in Malkin')
      c.log('The chair sits empty through breakfast. '+(r.stay?who+' moves over one place.':'They build a little bridge to the other bank. '+who+' walks over it carrying a chair.')+'\n\nOn the way out '+heir+' leaves a note on the table. “'+r.invited.note+'”\n\nYou are '+who+'. The first thing you do is turn the chair to face the window.')
    })
  }
  const [,label,text,hint]=disputes[i]
  add('shareEstate',label,{hint:'Final. '+hint+' Keep '+who+' in the basin.'},()=>{
    r.outcome='work'
    if(i===0)f.derrick=true
    if(i===1)f.bar=true
    if(i===2){if(f.t<20)f.work+=2;else f.wood+=5}
    if(i===3){if(f.space<5)f.space++;else f.wood+=4}
    if(i===4)c.give('legacyCup')
    c.log(text)
  })
  if(register(c))add('invite','Give '+who+' a way out',{hint:'Final. Send to Malt End to start another life.'+(isActive?' Lose their help now.':'')},()=>{
    if(isActive)f.kin=''
    r.invited={who,trade:r.skills[1-r.choice],nature:natures[i][1-r.choice],kept:r.words,old:r.head}
    c.mark('away'+i,'Gave '+who+' a way out of Malkin')
    c.log('On the first step '+who+' is as you saw them last. On the second they are thirty-two, heading up a lane behind a bakehouse. Walk the last mile with them in Malt End.')
  })
}
export const hasSupport=c=>c.f.book.some((r,i)=>r.invited&&record(c,i)&&response(c,i)?.reply==='open')
const shortcuts=[
  ['Water','Borrow Mica’s diving weights','Raise a scattered room at any depth.','Mica ties a length of chain around the bottom of a washtub. “It’ll go down all right. The important bit is what you do when you get there.”'],
  ['Cook','Reserve Saff’s lunch basket','Take an extra outing with either child.','Two spoons and a note. “Don’t eat until you’ve walked at least as far as the next tree.”'],
  ['Writer','Open Etty’s spare post','Change the trade of either child by mail.','Two apprenticeship papers. The places for the trade and the name are blank.'],
  ['Steps','Order boards on Worrel’s round','Gain 4 timber.','The first board comes through the kitchen window before you have finished writing the order.'],
  ['Shroud','Book Gentle’s funeral singers','Hold an extra shared supper this turn.','You have to ask twice. The company takes the second invitation as a very great compliment.']
]
export function friends(c,add){
  const f=c.f,m=register(c)
  if(!m)return
  for(const [k,label,hint,text] of shortcuts){
    if(!m.done[k]||f.visits.includes(k))continue
    let why=''
    if(k==='Cook'&&!f.lesson)why='Take an outing first'
    if(k==='Shroud'&&!f.feast)why='Share a supper first'
    if(['Writer','Shroud','Cook'].includes(k)&&f.t===20)continue
    const migrant=m.done[k],p=c.state.flags.village.people[migrant.id]
    const retired=migrant.id&&(!p||p.dead)
    add('guest'+k,label,{hint:hint+' Once per lifetime.',disabled:why,group:'Guests from Malt End'},()=>{
      f.visits.push(k)
      if(k==='Water')f.chain=true
      if(k==='Cook')f.lesson=false
      if(k==='Writer')f.mail=true
      if(k==='Steps')f.wood+=4
      if(k==='Shroud')f.feast=false
      c.log(retired?'A new hand has taken over the rounds. On the parcel you recognise the old family stamp. '+hint:text)
    })
  }
}
