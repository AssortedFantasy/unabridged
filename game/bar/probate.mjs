import {desk,manors,names,lands,people,view,ndx,standards,ranks,menu,official,propertyPlaces,probateInit,draftScene,drafting} from './estate.mjs'
import {floodScene,rising,flooding} from './flood.mjs'

// Constitutional pairs. bar:testament / :electors / :ancestors / :service
// let a player opt in at the Hall of Boughs. The probate court reads only
// public milestones and signed depositions. No Yearwood state is mutated.
const statutes=[
  ['testament','A right to name an heir',[1,2],'Draw a will in secret. A named adult succeeds without a rival claim.','Will breaks his pen on the first stroke. Jory gives him hers, a stub of chalk in the end of a stick. They make their marks on the flagstones of the court.','Ask for a private hearing. Seal a confidence for free.'],
  ['electors','A vote at every gate',[0,1],'Elect the next ruler by promises to the four fiefs. A majority overrides seniority.','Agnes takes the first four ballot stones out of Will’s pocket. “And what if we have a tie?” “I have more stones,” he tells her.','Bring in a jury. Shift two points from one judge to another.'],
  ['ancestors','A place for the dead',[0,3],'Call a dead sovereign back to teach and act as regent.','The widow and the admiral ask for a third pen. There is a small wet mark on the page between their signatures, precisely the shape of a mouth.','Call a dead witness. Recover two hours on the sandglass.'],
  ['service','A crown for service',[2,3],'Pass the crown freely to an adult who has defended a fief against the Hunt.','Jory and Salt both have broad hands hard with work. They choose a clasped pair for the seal, with the rope burns very carefully picked out.','Call the night crew. Expose a contradiction without spending a turn.']
]
const vows=[
 ['A name on every grave','Give my wife her place on the roll. They say somebody has to stand surety she’s dead. I will gladly stand surety for that.','Read the names at sunset','You work your way down the list, keeping one finger on the line in the gathering dark. When you get to the last name Agnes says “Here” in a very small voice.'],
 ['A voice for the young','Let me speak in council before I am eighteen. In case anyone else would care to know how cold the water is at the bottom of the steps.','Reserve a place for the apprentices','Will comes with a company of boys in big boots. He has taught the youngest how to ask for the floor. The room goes very quiet to hear him.'],
 ['A day for the guild','Give the people who drive the wheels one day off in fourteen. My mother worked the late turn for thirty years. I had to set a trap to meet her.','Stand in on the late turn','For one night you have charge of the keys. Past midnight a knot of girls goes singing by the window. You remember some of the words.'],
 ['A house on dry land','I want a door with a step at the bottom and a knocker in the middle. I mean to hear someone knock and get up and let them in.','Carry the admiral’s sea chest upstairs','Six sailors have come with you for the express purpose of hearing the admiral swear at furniture that stays still. At the door the youngest puts a hand out and raps on the wood.']
]
const petitions=[
 ['An old recruiting drum has rolled down into the cellar.','Lift the rusted drum','There is a little white paper stitched into the drumhead. A veteran with two fingers missing on his left hand helps you spell out the names of the boys who came back.'],
 ['A family of five is eating dinner in the hopper.','Lift the millstone','The lost key to the miller’s cottage is under the stone. It takes two teams of oxen to raise it far enough to get the key out on the end of a long bent pin.'],
 ['The sexton has not been paid since the last tree came into flower.','Sell the pear harvest','One pear in every basket is covered with writing. The fruit dealer makes a separate offer for those. You get enough for the sexton’s wages and a new pair of boots.'],
 ['A little tug is stranded in the middle of a field of beans.','Dig out the buried channel','You put a spade through the turf and the water comes up singing. The little tug toots at you in passing with her deck piled high with beans.']
]
// A petition can settle only one of several shares. Keep its outcome visible
// while the rest are being negotiated and when the player returns after court.
const afterHelp=[
 'On fine evenings the veteran brings the drum up on the roof. A little crowd comes to hear him read the names.',
 'Five pairs of boots stand outside the miller’s cottage. A bent pin holds the latch down.',
 'The sexton leaves his new boots by the first pear tree and walks the rest of the row in his socks.',
 'The little tug runs a regular service up the cut. A green bean climbs the whistle cord.'
]
const scenes=[
 ['Agnes measures the window for a chair. “On a clear day I shall see the pear tree from here.”','Will opens the window and the gulls come in after him. He has turned the top room into a school of flight.','Jory has arranged the guild’s first meeting in a room so high up that, in her words, every man thinks twice about walking out.','Salt has run up a flag of distress. “The weather is beautiful. I thought I ought to make sure somebody comes when I call.”'],
 ['Agnes is learning to turn the wheels. The whole floor is covered in chalk arrows indicating consequences.','Will has built a little mill of his own at the outfall. It turns a music box which plays the march of the guard at half speed.','Jory’s apprentices are trying on their new aprons. The little one turns slowly round so the whole works can admire the bow.','Salt has chalked port on one wheel and starboard on the other. She is very pleased by the way they answer to the helm.'],
 ['Agnes has brought two chairs. She sits in one. The little pears fall minutely round the other.','Will is leaning a very long ladder against the oldest pear tree. He would like to look over the wall into next year.','Jory says there is very good work to be had among the dead. In several places the foundations of the future workers’ hall are beginning to show.','Salt lays a small ship made of rushes on her mother’s grave. She has rigged it for a following wind.'],
 ['Agnes is down at the water trying to persuade a very large horse to take one step aboard a very small boat.','Will has found a sailor willing to teach him to box the compass in exchange for a lesson in long division.','Jory has asked the sailors where they sleep. There is a considerable silence. The lightermen are already putting their heads together.','The admiral walks the quay in house slippers. There is a strip of matting all the way from her door to the harbour steps.']
]
const ballots=[
  'The keeper of the mirror has set it to show the faces of the people up the valley. An old woman on a very distant hill raises her hand.',
  'A dirty finger marks each crossing of the mill door. After you catch one of the hands coming in for the third time the others insist on counting again.',
  'There is a short argument over the franchise. In the end you listen to anyone who can say their name plainly, on either side of the turf.',
  'The men still at sea are allowed to vote by signal. The blue pennant goes up on a passing sloop half a mile out to sea.'
]
const proof=[
 ['Weight at the oven','bar:law0','You have the day book. An old rule about bread lets you measure losses from before the order, instead of from the flood mark.'],
 ['Time allowed for echoes','bar:law4','Spoon timed the warning horn and repeated his experiment on three different winds. The alarm was late. The household gets an allowance from the watch.'],
 ['The right of rooted passage','bar:law2','The old track through the orchard is a public road. The highway men must bear the first share of any losses.'],
 ['Notice before force','bar:law5','The orders were read out over the water. A public levy will answer for a public order.']
]
const debts=(f,i)=>Number(f.breach.includes(i))+Number(f.original[i]===0)+f.compel.filter(j=>j===i).length+Number(f.bonds.includes(i))
const claim=(f,i)=>Math.max(0,debts(f,i)-f.findings.filter(n=>n===i).length-f.toggles.filter(n=>n===i).length)
const unresolved=f=>f.winners.flatMap((p,i)=>claim(f,i)?[p]:[])
const fund=f=>4+Math.floor(f.saved/2)-f.toggles.length
const owner=(f,i)=>names[f.winners[i]]
const account=(f,i)=>lands[i]+' · '+owner(f,i)+' · '+(claim(f,i)?claim(f,i)+' due':'ready to sign')
function bid(f,i){
  const forced=f.compel.filter(j=>j===i).length
  const causes=[f.breach.includes(i)?'flood damage':'',f.original[i]===0?'last choice':'',forced?forced+(forced===1?' forced order':' forced orders'):'',f.bonds.includes(i)?'covenant':''].filter(Boolean)
  if(!causes.length)return 'No liability'
  const relief=f.findings.filter(n=>n===i).length,paid=f.toggles.filter(n=>n===i).length
  return ['Original claim for '+causes.join(', '),relief&&relief+' cleared locally',paid&&paid+' paid'].filter(Boolean).join(' · ')
}
const label=f=>statutes.find(s=>s[0]===f.law)
export const tribunalPlaces={
  barReturn:{name:'Court of the Four Gates',links:['barHall'],desc:'The little door in the panelling opens upon a room at least a hundred miles wide. A woman in a punt puts her pole against the edge of the carpet.'},
  ...propertyPlaces
}
export const tribunalItems={
  barLamp:{name:'Lamp of the river guard',slot:'offhand',traits:{rain:2,sight:2},value:18,tags:'tool glass',desc:'A lens ground from a corner of the great mirror. The flame will burn under water.'},
  barBook:{name:'Book of the Four Gates',slot:'tool',traits:{lore:2,speech:1},value:20,tags:'book paper',desc:'The first dry copy of the new laws. A reader has drawn little boats in the margin.'}
}
export {probateInit}
function localText(c,i){
  const f=ndx(c),p=f.winners[i]
  if(!f.phase)return 'Swear in and open the will at the Court of the Four Gates.'
  if(f.phase===1)return 'The windows are shuttered until the reading of the will. '+(f.visits.includes(i)?'The vote · '+view(ranks(4,i)):'Take the poll to use the ballot rule here.')
  return [scenes[i][p],f.phase===2&&!f.met.includes(i)?'“'+vows[p][1]+'”':'',
    f.phase===3?'Water '+f.levels[i]+'/'+f.banks[i]+' ft. Issue orders from the court.':'',
    f.phase===4?account(f,i)+'. '+bid(f,i)+'.':'',
    f.met.includes('help'+i)?afterHelp[i]:f.phase===4&&claim(f,i)?petitions[i][0]:'',
    f.phase===5?f.breach.includes(i)?'A black line on the wall marks the high water. They have set little brass nails along it.':'The river guard come off duty, singing.':''].filter(Boolean).join('\n\n')
}
export function tribunalScene(c){
  const f=ndx(c),i=manors.indexOf(c.at)
  if(i>=0)return localText(c,i)
  if(!c.f.joined)return 'Sign the roll with the Three Kings before taking the fourth chair.'
  if(f.phase<2)return draftScene(c)
  if(f.phase<4)return floodScene(c)
  if(f.phase===5)return label(f)[1]+'. '+label(f)[5]+'\n\n'+(unresolved(f).length?'Unpaid at dissolution · '+view(unresolved(f))+'.':'All four houses signed the new law.')
  return 'Damage fund · '+fund(f)+' shares. '+f.saved+'/4 watches without a breach. Two sponsors must be clear of debt to pass a statute. Visit a holding for other remedies.\n\n'+lands.map((_,i)=>account(f,i)+' · '+bid(f,i)).join('\n')
}
function sceneAction(c,add,i){
  const f=ndx(c),p=f.winners[i]
  if(!f.phase)return
  if(f.phase===1&&!f.visits.includes(i))official(c,add,'poll','Take the poll','The franchise','Local ballot · '+view(ranks(4,i))+'.',()=>{
    f.visits.push(i);c.log(ballots[i]+' '+view(ranks(4,i))+'.')
  })
  if(f.phase===2&&!f.met.includes(i)){
    official(c,add,'pledge',vows[p][0],names[p],'Take two extra writs now. Pay one more share or fulfil the covenant here after the flood.',()=>{
      f.writs[i]+=2;f.bonds.push(i);f.met.push(i);c.log('You touch the rolled deed to '+names[p]+'’s right hand. There is a blue mark where it touched. “This is how we know if you made a promise.”')
    })
    official(c,add,'witness','Ask for one writ without terms',names[p],'Take a single extra writ. Decline the covenant.',()=>{
      f.writs[i]++;f.met.push(i);c.log('“One.” The word comes so sharply it takes you a moment to realise you have got what you wanted.')
    })
  }
  if(f.phase===4&&claim(f,i)>0){
    const relieve=(code,title,story)=>{
      const id=code+i
      if(f.met.includes(id))return
      official(c,add,code,title,'In satisfaction','Clear one share of the outstanding claim.',()=>{
        f.met.push(id);f.findings.push(i);c.log(story+' '+account(f,i)+'.')
      })
    }
    if(f.bonds.includes(i))relieve('keep',vows[p][2],vows[p][3])
    relieve('help',petitions[i][1],petitions[i][2])
    if(c.done(proof[i][1]))relieve('report','Apply '+proof[i][0],proof[i][2])
    if(c.done('crown:envoy'+i))relieve('envoy','Hear the envoy of the Yearwood','A rider brings a purse of seedcorn tied with the royal colours. In the first handful is a star. It takes care of the next claim.')
  }
}
function mop(c,add,f){
  for(let i=0;i<4;i++){
    if(claim(f,i))menu(add,'pay'+i,'Pay one share to '+owner(f,i),'Compensation',bid(f,i)+'. A visit to '+lands[i]+' may also clear a claim.',()=>{
      f.toggles.push(i);c.log(account(f,i)+'. '+fund(f)+' shares left.')
    },fund(f)?'':'The fund is empty. Seek local relief.')
    if(f.toggles.includes(i))menu(add,'hold'+i,'Hold back a share from '+owner(f,i),'Compensation','Reconsider a payment before sealing the law.',()=>{
      f.toggles.splice(f.toggles.indexOf(i),1);c.log(account(f,i)+'. '+fund(f)+' shares left.')
    })
  }
  for(const [id,title,pair,rule,story,power] of statutes){
    const pending=pair.filter(p=>unresolved(f).includes(p))
    official(c,add,id,title,'Constitution · choose one',view(pair)+'. '+power+' In the Yearwood · '+rule+' Final.',()=>{
      f.law=id;f.phase=5;c.mark(id,title)
      c.log(story+'\n\n'+power+' A copy goes by royal messenger to the Hall of Boughs in the Yearwood. There you may enact the law of the Four Gates. '+rule)
      if(!unresolved(f).length){
        c.give('barBook');c.mark('fullbench','Secured the signatures of all four houses')
        c.log('The other two put their names to the book as witnesses. Someone has drawn a little picture of the four of them together in the prow of the silver barge.')
      }else c.log('The clerk reads out the names of the people who have gone away without satisfaction. '+unresolved(f).map(p=>names[p]).join(', ')+'.')
      c.xp('heart',2)
    },pending.length?'Settle with '+pending.map(p=>names[p]).join(' and ')+'.':'')
  }
}
export function tribunal(c,add){
  if(!c.f.joined)return
  const i=manors.indexOf(c.at)
  if(i>=0)return sceneAction(c,add,i)
  if(c.at!==desk)return
  const f=ndx(c)
  if(f.phase<=1)drafting(c,add)
  if(f.phase===2)rising(c,add)
  if(f.phase===3)flooding(c,add)
  if(f.phase===4)mop(c,add,f)
  if(f.phase>=4)menu(add,'returns','Read the flood returns','Returns','Orders at all four watches.',()=>c.log(f.record.map((a,i)=>(i+1)+' · '+(a.join(', ')||'No orders')).join('\n')||'The river guard kept no copy.'))
}
export function estateLead(c){
  const f=ndx(c)
  if(f.phase>0&&f.phase<5)return 'Four Gates · '+['','Draft and seal the will.','Visit the heirs or begin the flood.','Watch '+(f.watch+1)+'/4. Issue orders.','Satisfy two sponsors and pass a law.'][f.phase]
}

// Powers of the new constitution in the original eight hearings. One
// invocation per hearing, independently of the existing professional moves.
export function citeConstitution(c,add,bench){
  const law=ndx(c).law,h=c.f.hearing
  if(!law||h.fourGates||h.opening)return
  const call=(k,text,hint,fn)=>menu(add,k,text,'Law of the Four Gates',hint+' Once per hearing.',()=>{
    h.fourGates=true;fn()
  })
  if(h.focus===-1){
    if(law==='ancestors')call('ghost','Call a dead witness','Gain two more turns, even when out of time.',()=>{
      h.sand+=2;c.log('The witness goes through the little door and comes back thoroughly soaked. The usher turns the glass back twice to allow for the trip.')
    })
    if(law==='testament'&&!h.private&&!c.f.files[c.f.current].exposed)call('privacy','Invoke the privacy of a will','Seal the private exhibit at no cost.',()=>{
      h.private=true;c.log('The judge closes the book. The usher goes along the gallery and closes all the other books as well.')
    })
    if(law==='electors')for(const [i,name] of bench.entries())if(h.points[i]>=2)for(const [j,dest] of bench.entries())if(i!==j)call('jury'+i+j,'Transfer two from '+name+' to '+dest,'The jury moves two points of support.',()=>{
      h.points[i]-=2;h.points[j]+=2;c.log('The jurors pass their stones two seats along the bench. '+name+' now has '+h.points[i]+', '+dest+' has '+h.points[j]+'.')
    })
  }else if(law==='service'&&!h.broken.includes(h.focus)&&!h.conceded.includes(h.focus)){
    const i=h.focus
    call('crew','Call the night crew','Contradict this claim without an exhibit. Gain 2 with '+bench[i]+' and 1 with '+bench[(i+1)%3]+'.',()=>{
      h.broken.push(i);h.points[i]+=2;h.points[(i+1)%3]++;h.focus=-1
      c.log('A row of tired people with their work boots in their hands file into the box. “Been here all night, my lord. Would you like to hear what actually happened?”')
    })
  }
}
