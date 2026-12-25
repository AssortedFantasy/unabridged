// The Second Sitting. A chapter is a return to the same street years
// further along a Reversal road. Ordinary visits to Lorn remain possible.
import {weather} from '../weather/climate.mjs'
export const nightPlaces={
  scYard:{name:'Pear Court',links:['free'],desc:c=>{
    const y=c.f.yard
    if(!y.charter)return 'An empty row of tenements on the fourth stair in Lorn. The iron pears on the railings have gone green. A school desk has been put out for anyone who can take it away.'
    return [
      'Light from the tall stair window falls slantwise across the desks. The front door is propped open with a clothes iron.',
      'Nine years on. A crack from the window to the floor. The smallest desk in the front row is gone. Where the door used to catch, the wood is polished clean through.',
      'Twenty-seven years on. The railings are gone for scrap. There is one pear left, the one people used to polish with a thumb before going in.'
    ][y.age]
  }}
}
export const nightItems={
  scCoat:{name:'Pear Court working coat',desc:'Heavy oiled wool. The right pocket will take a full-sized account book.',tags:'garment coat wool',slot:'body',traits:{rain:2,warmth:2,guard:1},value:19},
  scWallet:{name:'Apprentice’s proof wallet',desc:'A ribbon for each night’s work and the name of someone who saw it done.',slot:'tool',traits:{lore:1,focus:2},tags:'tool'},
  scLatch:{name:'Stepside latchkey',desc:'Open a night room at an old student’s address. Rest and eat there once a day.',slot:'charm',traits:{heart:1,luck:1}},
  scStool:{name:'Pear Court folding stool',desc:'Assembled from two planks of the first school desk. Made for one person, with space for a second.',slot:'back',traits:{vigor:6,speech:2},tags:'furnishing'}
}
const entry=()=>({in:false,terms:-1,trust:1,skill:[0,0,0],worked:[],rest:0,value:0,job:'',returned:0,future:'',elder:-1,call:0})
export const nightDefaults=()=>({
  yard:{charter:'',page:'',age:0,balance:0,petition:0,account:[],book:[],people:Array.from({length:5},entry),
    room:[],stock:0,mentor:-1,focus:-1,planned:-1,lesson:null,repair:0,parcel:[],round:0,late:null,shifts:0,
    vote:[],leader:-1,promise:'',visit:-1,policy:'',day:0,consult:[],work:[],done:false}
})
export const trades=['Release','Kitchen','Witness']
export const skills=['guile','craft','heart']
export const contracts={
  tenants:['Tenant union','Start with 7 coin. Each successful petition earns two more. On unresolved calls the union covers wages and waives rent.','A row of women in long aprons comes to hear you out. The first wants to know what you intend to do about the smell from the drain. By the time you answer the last question the keys are in your hand.'],
  college:['College branch','Start with 13 coin and a furnished kitchen. Remit two coin per case to the college.','The man with the duelling scars has put on weight. He taps the line about the remittance twice with his pen before letting you sign. On the way out he sends a barrow of kitchen implements round at his own expense.'],
  shares:['Worker shares','Start with 5 coin. Each new worker brings a share worth four. They expect a say in the school.','The first contract takes most of an afternoon. Typeset, it runs to a single sentence. Any person who works here may stop a vote and have it taken again in the morning.']
}
export const roll=y=>y.people.map((p,i)=>p.in?i:-1).filter(i=>i>=0)
export const qualified=y=>roll(y).filter(i=>y.people[i].job)
export const wages=(y,n)=>{y.balance+=n}
export const names=['Pell','Fara','Dove','Bram','Isel']
export const lives=[
  {
    at:'quay',years:19,base:[2,0,1],want:0,
    where:'Orr Ferry',title:'Speak to Pell under the gangway',
    story:'Pell is sitting on a sack between the fenders, threading a needle with his left hand. He used to sign on as a spare hand on the oyster boats. “I still can if my uncle vouches for me. I’d like to know what I’m signing now.”',
    ways:[
      ['Read last year’s pay sheet with him','His uncle comes over to see what the matter is. Pell lays his crooked forefinger on the line between gross and take-home. “This much matter.”'],
      ['Guarantee his first week’s wages','He takes the money to his aunt. By the time he comes back to the slip he has a clean shirt and a lunch wrapped up for the walk.']
    ],
    ask:'Pell has done the sums for the other hands too. Their arrears add up to the price of one boat. The owner has offered him a job keeping the books.',
    choice:['Put his name on the collective claim','Ask for a share of the boat'],
    careers:['boatmen’s delegate','working owner'],
    parting:['He hands back the offer. When the office opens there are sixty-three other men in the queue with him.','At the launch Pell lets his uncle paint the name on the stern. At the end of the first week they disagree over what a day’s work is worth.'],
    dest:'rim',whereNext:'Rimhaven'
  },
  {
    at:'market',years:32,base:[0,2,1],want:1,
    where:'Cloth Market',title:'Help Fara close the cooked-meat stall',
    story:'Fara counts three pennies into each of six paper twists. “After the baby my people all moved in. Then the baby died.” She pushes a twist back towards the others with the end of her knife. “And now they’re all still here.”',
    ways:[
      ['Find room at the night table','The twins will sleep in the upper bunks. The grandfather has a bed at home. Fara copies the arrangement out on the back of a meat label so she can show them.'],
      ['Pay a neighbour to look in','The neighbour takes the money with relief. She had been looking in twice a day already, afraid to call it work.']
    ],
    ask:'The women we have been feeding between shifts would like a kitchen of their own. The shop at the corner has come up for sale. Fara’s family would like to move in above it.',
    choice:['Back a kitchen owned by the cooks','Keep the shop in Fara’s name'],
    careers:['cooperative cook','shopkeeper'],
    parting:['They set an extra place for everyone who put in a penny. By the third sitting the plates come back still warm from the wash.','The first word Fara paints on the shutter is CLOSED. She tries it out the following Sunday.'],
    dest:'green',whereNext:'Brackenford Green'
  },
  {
    at:'court',years:24,base:[0,1,2],want:2,
    where:'Last Court',title:'Wait for Dove outside the hearing room',
    story:'Dove takes notes for people sent away from the hearing for making a noise. Some of the notes she has never delivered. The first address on her list has been a warehouse for seven years.',
    ways:[
      ['Take the long route round the old addresses','A neighbour recognises one name. By the time you get back, the note, folded into a square and soft from being carried, is in the hands of the man’s daughter.'],
      ['Hire a table under the court steps','Dove writes out a notice for people expecting news. There is a bench beneath the table for people who would prefer to wait.']
    ],
    ask:'A court reporter caught taking money has left an empty chair by the bench. It comes with a salary. It also comes with a rule against passing notes.',
    choice:['Help her stay on the steps','Put her in the reporter’s chair'],
    careers:['letter writer','court reporter'],
    parting:['She puts a roof on the stall with a bit of sailcloth. You can recognise her hand right down the street.','One spring evening in the gallery you see her watching a guard close the door on a woman who is calling for her son. The pen never stops.'],
    dest:'ink',whereNext:'the Lettered Coast'
  },
  {
    at:'spire',years:41,base:[1,2,0],want:0,
    where:'Twelve Towers',title:'Carry water for Bram',
    story:'The climb used to take him twelve minutes. He leans against the wall while you change hands on the pole. “Fourteen years of this and still when the foreman asks why it takes so long I lie to him.”',
    ways:[
      ['Change the route and put in a bench','You take the poles to a landing with a view of the old canal. It costs forty paces. Bram makes the time back on the last flight.'],
      ['Rent the top floor for the shift','By the time the porters come up you have a table laid. Bram starts an argument about whether people should pay more for water on a hill.']
    ],
    ask:'Somebody has fallen in the stairwell. The landlord will say the new pulley costs more than the year’s entire water bill. Bram can put it in himself if he can get the men to trust him.',
    choice:['Organise a day without deliveries','Build the first lift on credit'],
    careers:['porter’s steward','lift mechanic'],
    parting:['At noon a row of empty cans on the top landing begins to rattle. People are coming down for the first time in months.','He tests it with his whole family in the basket, little ones in front for the view.']
    ,dest:'brass',whereNext:'the Ninth Borough'
  },
  {
    at:'vine',years:28,base:[1,0,2],want:1,
    where:'Red Cantons',title:'Sit on the wall with Isel',
    story:'Isel’s sister crossed the wall for work in the spring and came back in a box at the end of the harvest. “They paid the cost of carrying her home. Her girl gets nothing. The man says I can ask again next year.”',
    ways:[
      ['Go with her to make a fresh claim','The clerk looks the form over. Nothing has changed except the fact of a second person being there. He copies the address into the book.'],
      ['Commission a translation of the contract','In her sister’s language pay means the money sent home. There is quite a difference between that and the word on the page.']
    ],
    ask:'The niece has a grant in the end. Isel wants to set up a fund for the next household. The vineyard will pay in return for the right to turn away strangers.',
    choice:['Run the fund from the school kitchen','Take the vineyard’s guarantee'],
    careers:['travelling cook','estate paymaster'],
    parting:['On the first page in the subscription book are the titles of seven trades, in seven different hands.','The little girl with the grant opens the office every morning and collects all the applications slipped under the door.'],
    dest:'orchard',whereNext:'the Yearwood'
  }
]
export const card=(y,i)=>{
  const p=y.people[i],a=lives[i]
  return names[i]+' • '+(p.job?a.careers[p.job-1]:p.in?trades[a.want]+' apprentice':'waiting at '+a.where)+(p.in?' • '+p.skill.join('/')+' • Trust '+p.trust:'')
}
export const earn=(y,i,n)=>{const p=y.people[i];p.trust=Math.min(5,Math.max(0,p.trust+n))}
export const settled=(y,i)=>y.people[i].worked.length>=2
export const invite=(y,i)=>!y.people[i].in&&y.charter&&!y.age
export function recruitment(c,add){
  const y=c.f.yard
  if(y.age||!y.charter)return
  const i=lives.findIndex(a=>a.at===c.at)
  if(i<0||!invite(y,i))return
  const a=lives[i],p=y.people[i]
  if(y.visit!==i){
    add('visit'+i,a.title,{group:'Pear Court',hours:0,hint:'A pupil for the night school.'},()=>{
      y.visit=i;c.log(a.story)
    })
    return
  }
  a.ways.forEach(([label,text],j)=>{
    const cut=Math.min(3,Math.floor((c.rank('heart')+c.trait('speech'))/2))
    add('enlist'+j,label,{group:'Pear Court',hours:j?1:5-cut,cost:j?{coin:2}:{},hint:'Recruit '+names[i]+'. '+(j?'Adds one level in their preferred trade.':'Adds one trust. Heart and speech save time.')},()=>{
      y.visit=-1;p.in=true;p.skill=a.base.slice();p.terms=j
      if(j)p.skill[a.want]++
      else earn(y,i,1)
      if(y.charter==='shares')wages(y,4)
      c.log(text+'\n\n'+names[i]+' signs the register at Pear Court in Lorn.')
      c.xp(j?'lore':'heart')
    })
  })
}
export const yardMenu=(y,k='')=>{y.page=k;y.focus=-1}
export function staffScene(y){
  if(y.focus===-1)return 'Release / Kitchen / Witness\n'+lives.map((a,i)=>card(y,i)).join('\n')+'\n\nTeach in two different calls before offering a position. Both the lead and the assistant learn. At 3 trust they will show you what the appointment actually costs them.'
  const i=y.focus,p=y.people[i],a=lives[i]
  return card(y,i)+'\n\n'+(p.job?a.parting[p.job-1]:settled(y,i)?a.ask:a.story)+'\n\nCalls served '+p.worked.length+'/2. '+(p.job?'Working on the night staff.':p.trust<3?'Offer some time outside class to build trust.':'They trust you with a private matter.')
}
export function staff(c,add){
  const f=c.f,y=f.yard
  if(y.focus===-1){
    roll(y).forEach(i=>add('staff'+i,'See '+names[i],{hours:0,group:'Students'},()=>{y.focus=i;c.log(card(y,i)+'.')}))
    return
  }
  const i=y.focus,p=y.people[i],a=lives[i]
  add('register','Open the register',{group:'Students',hours:0},()=>{y.focus=-1;c.log('The register lies open on the desk.')})
  if(p.job)return
  if(p.trust<3)add('chair','Keep an hour free for '+names[i],{group:'Students',hours:c.rank('heart')>=3?1:2,hint:'One trust. The walk takes less time with Heart 3.'},()=>{
    earn(y,i,1)
    c.log([
      'Pell is having trouble putting the same mark on the page twice in a row. You spend the hour going down the water steps naming boats.',
      'You carry the company wash back from the line while she sits on the top step. Halfway through the next load she asks if she can tell you the name she gave the baby.',
      'A customer wants a description of what his son wore on the day of the hearing. You take down Dove’s words so she can read them back to herself.',
      'All his life Bram has wanted to try on a jacket without holes worn through at the shoulders. You have one his size upstairs.',
      'Isel has a letter from the vineyard. This time, she wants you to sit where you can see her face while she reads it.'
    ][i])
  })
  if(!settled(y,i))return
  a.choice.forEach((label,n)=>add('career'+n,label,{hours:3,group:'Appointment',hint:'Becomes a '+a.careers[n]+'. '+(n?'Gain 3 school coin.':'Gain 1 public trust.')+(p.trust>=3?' They can train the next class.':'' )},()=>{
    p.job=n+1
    if(n)wages(y,3);else y.petition++
    c.log(a.parting[n])
    if(p.trust>=3){p.skill[a.want]++;c.log(names[i]+' volunteers to take a night of teaching each week.')}
    c.xp(n?'craft':'heart',2)
    if(c.mark('teacher','Saw a pupil into paid work')){c.give('scWallet');c.log('You keep the apprentice’s proof wallet. There is a ribbon with your name on it, too.')}
  }))
}
export const weatherAt=c=>weather(c,'free')
export const exposure=(c,w=weatherAt(c))=>{
  const f=c.f,y=f.yard
  return (w.wet&&!y.room.includes(0)&&c.trait('rain')<1?1:0)+(w.frost&&!y.room.includes(1)&&c.trait('warmth')<1?1:0)
}
export const works=[
  ['Sash windows','Keep rain out of case work and lectures.',['wood','glass','cloth'],3],
  ['Hot cupboard','No frost penalties. One extra point of Kitchen work.',['metal','brick','stone','wood'],4],
  ['Printing bench','Two more coin per successful case.',['tool','paper','iron','ink'],5],
  ['Street door','One more hour on every case.',['metal','wood','cloth'],6]
]
export const material=(c,tags)=>[...new Set(tags.flatMap(k=>c.tagged(k)))].filter(k=>!c.wears(k)&&!c.item(k).slot&&k!=='key'&&k!=='coin')
export function worksScene(c){
  const y=c.f.yard
  return 'School purse '+y.balance+' coin • '+(y.room.map(i=>works[i][0]).join(' / ')||'bare rooms')+'\n\n'+(y.focus<0?'Choose an improvement. You can supply a material from your own pack or pay the school’s joiner in full.':works[y.focus][1]+' Bring one of these materials • '+works[y.focus][2].join(', ')+'.')
}
export function building(c,add){
  const f=c.f,y=f.yard
  if(y.focus<0){
    works.forEach(([label,hint],i)=>{
      if(!y.room.includes(i))add('build'+i,label,{hours:0,hint,group:'Improvements'},()=>{y.focus=i;c.log('You take measurements for the work.')})
    })
    if(c.rank('craft')>=3&&y.room.length>=2&&!y.repair)add('coat','Cut a working coat',{cost:{cloth:1,oil:1},hours:3,group:'Improvements',hint:'Use the offcuts from the renovations.'},()=>{
      y.repair=1;c.give('scCoat');c.xp('craft');c.log('You try the sleeve with the arm bent and then extended. The cuff comes exactly to the wrist bone both times.')
    })
    return
  }
  const i=y.focus,[label,,tags,cost]=works[i],cut=Math.min(cost,Math.floor((c.rank('craft')+c.trait('focus'))/2))
  function build(key){
    const price=key?Math.max(0,cost-cut-2):cost
    const name=key?'Build with '+c.item(key).name:'Hire the joiner'
    add('fit'+key,name,{hours:key?4:1,cost:key?{[key]:1}:{},group:'Improvements',hint:'Uses '+price+' school coin. '+(key?'Craft and focus reduce labour.':''),disabled:y.balance<price?'Need '+price+' school coin.':''},()=>{
      y.balance-=price;y.room.push(i);y.focus=-1;c.xp('craft')
      c.log(label+'. '+[
        'You can hear the carts outside even when the windows are shut. You are prepared to live with that.',
        'In the morning the night staff come in one at a time to feel the warm metal with their hands.',
        'The first print is a small black letter informing the tenants of a meeting. Someone takes three copies to use as writing paper.',
        'You saw through the last strut. A woman in the queue outside steps neatly over the bottom of the door before you can warn her.'
      ][i])
    })
  }
  build('')
  const held=material(c,tags)
  for(const key of held.slice(0,6))build(key)
  add('leavework','Consider another improvement',{group:'Improvements',hours:0},()=>{y.focus=-1;c.log('You pack up the rule and the chalk.')})
}

