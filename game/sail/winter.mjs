// The Short Rope inquiry lives in sail even at the two inland desks.
// Other adventures read this state, never write it. Their crews post clues
// and complete evacuations via milestones. Recheck them after each action.
import {base,suppliesText} from './stores.mjs'

export const winter=()=>({
  on:false,stage:0,desk:'',trust:{sea:0,road:0,lake:0},tasks:[],secured:[],
  sent:[],cases:[],work:[],docket:[],loss:0,safe:0,seen:[],stores:0,post:'',
  beds:0,fund:0
})
export const district=c=>c.state.flags.sail?.winter
export const present=(c,k)=>district(c)?.post===k
export const active=c=>district(c)?.stage===2
export const stout=c=>c.rank('heart')+c.trait('speech')
export const eye=c=>c.rank('lore')+c.trait('sight')
export const hand=c=>c.rank('craft')+c.trait('might')
export const towns={
  sea:{
    label:'Shingle Bay',leader:'Fenn',job:'fish boats',station:'Pig Iron Pier',evidence:'sail:lantern',relief:'sail:lifeboat',
    clue:'Find the drifting lighter at D3, tow her into a port and read the ship’s orders.',
    order:'Take the Magpie to C2. Board the pier watch and sail them east to Down (D2).',
    filed:'Fenn lays the rolled orders under a pair of lead sinkers. The ink has soaked through the paper. “Winter lift. Twenty-four passengers. No provision for return.”',
    done:'Eight bodies in the bottom of a market boat, all breathing. Fenn takes off her shoes and goes to lie down under a table.',
    loss:'At Pig Iron Pier the watch kept its fire in a can. After the tide the men found the can still hot.',
    face:'Fenn stands the kettle where everyone can reach. “They found my sister on the last tide of the first winter. I asked what she had in her pocket, if anything. I had to tell them something a body might still have.”',
    history:'“It was a piece of rind. She used to keep a piece of lemon rind under her tongue on a long trip. The paper said drowned at sea. All that time she’d been on a railway under a mountain.”',
    gear:'Fenn can give you a second turn on a running line, Mallow a reading of the current, Hester a sound towing post. Assign the travelling crew here for stronger pulls.'
  },
  lake:{
    label:'Thimble Drydock',leader:'Mallow',job:'pump house',station:'Iron Gallery',evidence:'below:sluice',relief:'below:stretcher',
    clue:'At the Loom, clear the silt door and land the watchman’s slate.',
    order:'Open the air station beneath the Water Stair. Take the gallery watch out in the bell train and surface.',
    filed:'The slate carries a drawing of the timbering behind the Water Stair. Where a door should be, a neat black smudge of finger marks. Mallow runs her thumb over it and looks at her thumb.',
    done:'Down the steps of the dock, eight lengths of wet blanket, eight people carried shoulder high out into the light.',
    loss:'The men in the gallery had written the hours on a board with a bit of chalk. There was an hour left to write.',
    face:'Mallow is sewing a new heel into a boot. “I was on relief. That means you do the job when the other fellow can’t. You never see the other fellow and you know more about him than his wife.”',
    history:'“The sole wears on the outside if a man is limping. I mended that pair three times. When they came back the last time the patch was clean as a whistle. Same fellow on the wage bill, mind.”',
    gear:'Assign the travelling crew here to brace the gallery and help shift loads in the caissons.'
  },
  road:{
    label:'Wheel Yard',leader:'Hester',job:'teamsters',station:'West Cutting',evidence:'wheel:locate',relief:'wheel:outbound',
    clue:'At the Wheel Yard, take a dispatch boat over the cutting to the tally office.',
    order:'Carry the eight passengers from the cutting to Rimhaven in the hospital cart.',
    filed:'There is a strip missing from the tally. With a pin Hester lifts the pasted edge. Underneath is a child’s long division, and the names of eight huts for which rent was collected all year.',
    done:'A row of faces under the high hoods of the hospital cart. Somebody has given them all new hats. They look like eight pleased old men until the blankets come down.',
    loss:'Out on the west cutting they had tied a white sheet to the door of the shelter. It lay clean on a slope of dark mud.',
    face:'Hester turns over a long coil of steel wire with her boot. “I made that line. That was a spring job. Fifty fathoms for more than I’d earned in a year. All the neighbours came round for supper.”',
    history:'“The man who paid for fifty took delivery of thirty. I told him where that left the boat when the water fell. He told me he’d been up there himself and seen the tides.” She turns the coil right over. It bears the mark of the railway.',
    gear:'Assign the travelling crew here for fresh wheels and faster loading on every dispatch.'
  }
}
const keys=Object.keys(towns)
const ready=(c,k)=>c.done(towns[k].evidence)
const free=(c,k)=>c.done(towns[k].relief)
const good=c=>keys.filter(k=>ready(c,k))
const empty=(c,w)=>keys.filter(k=>!free(c,k)&&!w.secured.includes(k))
const hearing=[
  ['The ordered length','A school slate, three knots in a tarred line and Hester’s original order. The coroner cannot make fifty out of thirty. For the first time in seven years he asks a question without looking at the company solicitor.'],
  ['The wage book','The clerk has drawn the pay of dead men in a living hand. The money bought neither clothes nor food. For seven winters it has been going into the purchase of the ground above their heads.'],
  ['The covered doors','The lift is marked as a workshop. The eight family rooms are marked as a heap of stones. A woman waiting by the door gets up and asks whether heaps of stones are usually charged for coal.']
]
function open(c){
  const w=c.f.winter
  w.on=true
  c.mark('winter','Signed the Short Rope search book')
  c.give('sailTin',2)
  c.give('sailPatch')
  c.log('Seven winters ago, the night the roads came back, a lift carrying twenty-four rail hands vanished under the bay. This morning a second shift sent a washing basket up the old pipe. In it a note on a torn rent bill. WE HAVE FOUND THE FIRST LOT. DO NOT SEND DOWN THE COMPANY MEN.')
  c.log('Fenn the diver, Hester from the wheel yard and Mallow from the mail boats have put up three desks. You can work in any order. No clock runs until you agree to lift the gates. Take two tins and a pitch parcel.')
}
function finish(c){
  const w=c.f.winter
  w.stage=3
  for(const k of keys){
    const district=towns[k]
    if(free(c,k)){w.safe+=8;continue}
    const covered=w.sent.includes(k)
    const helped=w.trust[k]===2
    const n=Math.min(7,2+Number(covered)*3+Number(helped)+(w.post===k?1:0))
    w.safe+=n
    w.loss+=8-n
    c.log(district.loss+' '+n+' of eight got to higher ground before the surge.')
  }
  c.mark('lift','Stood the winter lift')
  if(w.safe===24)c.mark('full','Brought all twenty-four of the second shift home')
  c.log('Twenty-four lamps painted over the door. They wipe off one for each name as it comes in. '+w.safe+' from the new shift safe, '+w.loss+' dead. '+(w.loss?'The painter never goes up the ladder again.':'A bare door. People touch it walking past.'))
  c.log('The first shift died seven years ago. The names still have to be given back. There will be a hearing at each desk.')
}
// Elapsed time is settled after the move that incurred it. Arriving on the
// deadline counts. Late departures without time for the trip are warned.
export function settle(c){
  const w=c.f.winter
  if(!w.on||w.stage>2)return
  for(const k of keys){
    if(ready(c,k)&&!w.seen.includes(k)){
      w.seen.push(k)
      c.log(towns[k].filed)
    }
    if(w.stage===2&&free(c,k)&&!w.secured.includes(k)){
      w.secured.push(k)
      c.log(towns[k].done)
    }
  }
  if(w.stage===0&&w.seen.length===3){
    w.stage=1
    c.mark('found','Reconstructed the last crossing of the first shift')
    c.give('sailMap')
    c.log('The names, the broken wire and the level of the water line up. There was a station under the bay. The first shift drowned in their coats, a matter of yards short of the landing. The twenty-four who found them are cut off in three shelters. Raising the gates will bring the rescue boats in and the winter tide in behind them.')
  }
  if(w.stage!==2)return
  if(!w.warned&&w.deadline-c.hour<=12&&w.deadline>c.hour){
    w.warned=true
    c.log('The Short Rope bells. '+(w.deadline-c.hour)+' hours until the lift floods. '+empty(c,w).map(k=>towns[k].station).join(', ')+' still in danger.')
  }
  if(c.hour>=w.deadline||w.secured.length===3)finish(c)
}
function badge(c,k){
  const w=c.f.winter
  if(!w.tasks.includes(k))w.tasks.push(k)
  c.xp('heart',2)
}
function visits(c,k,act){
  const w=c.f.winter,t=towns[k],n=w.trust[k]
  if(n===0)act('sit','Take a shift with '+t.leader,{hours:2,hint:'Work together. Find out who was missing on the first list.'},()=>{
    w.trust[k]=1
    c.log(t.face)
    c.xp('heart')
  })
  if(n===1){
    const attention=stout(c)>=3||ready(c,k)
    act('talk','Ask what happened that night',{hours:attention?1:4,cost:attention?{}:{sailTin:1},hint:'Give up a tin and an evening, or bring local evidence or 3 heart and speech combined.'},()=>{
      w.trust[k]=2
      c.log(t.history)
      badge(c,k)
    })
  }
  if(w.post!==k)act('assign','Assign the travelling crew here',{hint:t.gear,hours:stout(c)>=4?0:2},()=>{
    w.post=k
    c.log('A white arm band for each of the three relief men. They leave their other duties for '+t.label+'.')
  })
  if(!w.sent.includes(k)&&w.stage<3)act('send','Send blankets to '+t.station,{cost:{sailWrap:1,sailTin:1},hint:'Three more survivors here if time runs out. Stock each shelter separately.'},()=>{
    w.sent.push(k)
    c.log('A little platform goes up on the message wire, the load hanging from it in a tightly buttoned coat.')
  })
  if(k==='sea'&&w.trust.sea&&!w.tasks.includes('salt')){
    act('salt','Sort the lost property',{hours:eye(c)>=3?1:3},()=>{
      badge(c,'salt')
      c.give('sailMug',2)
      c.log('You recognise the burn mark on the base of a pewter cup. Fenn finds a jar of broken pennies, then a spool of thread. “I’ve got all evening. Let’s do it again.” You find three more names.')
    })
  }
  if(k==='road'&&w.trust.road&&!w.tasks.includes('bed')){
    act('bed','Hang a stretcher on the cart',{hours:2,cost:hand(c)>=3?{}:{rope:1},hint:'Protect a patient from the first hard landing. Requires rope or 3 craft and might combined.'},()=>{
      badge(c,'bed')
      c.log('Hester sits on it and gives it a bounce. One of the runners asks if she’s getting on all right. “I’ve been carried home in worse.”')
    })
  }
  if(k==='lake'&&w.trust.lake&&!w.tasks.includes('pump')){
    act('pump','Clear the intake screen',{hours:hand(c)>=4?1:3,hint:'One extra hour of air on every subsequent dive.'},()=>{
      badge(c,'pump')
      c.log('A mat of old grass and white shell comes out, then a sucked-in feather, dry as dust on the far side. The pump drops a note.')
    })
  }
}
function clock(c,k,act){
  const w=c.f.winter
  if(w.stage===1){
    const span=72+(w.tasks.includes('salt')?6:0)+(w.sent.length===3?6:0)
    act('raise','Raise all three flood gates',{hours:0,hint:'Starts a '+span+'h clock, even if you leave. Failure costs lives. Secure D2 by boat, the Water Stair by bathysphere and the cutting by landship before time runs out.'},()=>{
      w.stage=2
      w.deadline=c.hour+span
      w.desk=''
      c.mark('raise','Raised the three flood gates')
      c.log('You turn the handle of the telephone and speak the three names. All along the road, people who had set down their coats to work put them back on. '+span+' hours. The gates cannot be let down again.')
    })
  }
  if(w.stage===2){
    if(!w.bell&&w.sent.length>=1)
      act('hold','Brace the high gate',{cost:{sailTackle:1},hours:2,hint:'Once. Gain 12 hours before the flood, at a cost of two hours here.'},()=>{
        w.deadline+=12
        w.bell=true
        c.log('A long loop of cable comes taut behind the counterweight. Twelve hours’ grace. Then the tide will lift the gate off its pins.')
      })
    if(!free(c,k)&&!w.sent.includes(k)&&!w.winch)
      act('wire','Send a message down the line',{hours:0},()=>{
        w.winch=true
        c.log('“Any requests?” A long pause. “A pack of cards would go a long way. There’s a man down here who says nobody can beat him.”')
      })
  }
}
function tribunal(c,k,act){
  const w=c.f.winter,t=towns[k]
  if(!w.cases.includes(k)){
    const i=keys.indexOf(k)
    const shortcut=w.trust[k]>1||stout(c)>=4||k==='sea'&&c.done('sail:inquest')||k==='road'&&c.done('wheel:judge')||k==='lake'&&c.done('below:folio')
    act('hear','Hear evidence on '+hearing[i][0].toLowerCase(),{hours:shortcut?1:5,hint:'One hearing in each town. Earn the trust of the local witness or come with a strong voice to shorten proceedings.'},()=>{
      w.cases.push(k)
      w.fund+=shortcut?10:6
      c.xp('guile',2)
      c.log(hearing[i][1]+' The company puts '+(shortcut?10:6)+' coin in the settlement box.')
      if(w.cases.length===3){
        c.mark('verdict','Named the first shift in the inquest')
        c.give('sailBrooch')
        c.log('The clerk reads a name and waits for an answer. One by one the families say who the man or woman was to them. At the end the judge takes off his gown and helps them put the chairs away. You receive the pin of the workers’ union.')
      }
    })
  }
  if(!w.cases.length)return
  if(w.fund<12&&w.work.length<3){
    act('sub','Put four coin in the settlement box',{cost:{coin:4},hours:0},()=>{
      w.fund+=4
      c.log('The money rings on the brass bottom of the box. '+w.fund+' coin in hand.')
    })
    if(w.levy!==c.day)act('levy','Run a benefit supper',{hours:4,cost:{sailTin:1},hint:'Once a day. Raise 4 coin plus up to 8 for heart and speech.'},()=>{
      w.levy=c.day
      const take=4+Math.min(8,stout(c))
      w.fund+=take
      c.log('They bring all the little tables out into the street. The hat goes round twice. '+take+' coin raised.')
    })
  }
  if(w.cases.includes(k)&&!w.work.includes(k)){
    const offer={
      sea:['Endow the lifeboat shed','A storm lookout cuts squall damage by one.','The boat has no name. On the boards inside the rail are the twenty-four names of the first shift. There is still room, if anyone wants it, for the names of the second.'],
      road:['Build the drivers’ hostel','One spare and one water at the start of every rally.','The first lodger is the old woman from the Linnet. By morning she has darned every hole in the curtains and lost more than her wages at cards.'],
      lake:['Pay for a receiver bell','First hull failure on a dive leaves you with one integrity instead.','A second bell hangs below the first. You could get a whole grown family into it. Mallow shuts the door on herself and waits half an hour by the clock before she calls it fit for use.']
    }[k]
    act('build',offer[0],{hours:4,hint:offer[1],disabled:w.fund<12?'Needs 12 coin in the settlement box.':undefined},()=>{
      w.fund-=12
      w.work.push(k)
      c.mark('aid'+k,offer[0])
      c.log(offer[2]+' '+offer[1])
    })
  }
  if(w.cases.length===3&&w.work.length===3&&!w.read){
    act('read','Read out the names on the door',{hours:2},()=>{
      w.read=true
      c.mark('winterend','Built three refuges in the name of the lost')
      c.give('gem',2)
      c.log('The widow of the man who made the first boat brings you two stones from the summer he took her on the beach. You read for a long time. '+(w.loss?'There are '+w.loss+' names in your own hand. You remember thinking the ink would never dry.':'At the last name the boy who brought the washing basket up the pipe goes inside and puts the kettle on.'))
    })
  }
}
const remaining=w=>w.stage===2?' · '+(w.deadline)+'h':''
export function notebook(c){
  const w=c.f.winter
  if(!w.on||w.read)return
  const work=keys.filter(k=>!w.work.includes(k)).map(k=>towns[k].label)
  if(w.stage===3)return 'Short Rope · '+w.safe+' safe, '+w.loss+' lost. Hearings '+w.cases.length+'/3, settlement '+w.fund+' coin. '+(work.length?'Build refuges at '+work.join(', ')+'.':'Read out the names at a desk.')
  if(w.stage===1)return 'Short Rope · prepare at the three desks. Raise the gates when ready. No clock yet.'
  const active=w.stage===2
  return 'Short Rope · '+(active?(w.deadline-c.hour)+'h remaining. ':'No clock yet. ')+keys.filter(k=>active?!free(c,k):!ready(c,k)).map(k=>active?towns[k].order:towns[k].clue).join(' ')
}
export function inquiry(c,add){
  const w=c.f.winter,k=base(c)
  if(!k||!c.state.flags.below||!c.state.flags.wheel)return
  const act=(id,label,opt,effect)=>add('case'+id,label,{group:'Short Rope inquiry',...opt},effect)
  if(!w.on){
    act('sign','Sign the winter search book',{hours:0,hint:'A missing shift under the bay. Work from the Magpie at E3, Thimble Drydock and the Wheel Yard. No clock until you raise the gates.'},()=>{
      open(c)
      w.desk=k
    })
    return
  }
  if(w.desk!==k){
    act('open','Visit the Short Rope desk',{hours:0},()=>{
      w.desk=k
      c.log(notebook(c)||'A few creased sheets of paper. Not much else left to see.')
    })
    return
  }
  act('close','Leave the inquiry desk',{hours:0},()=>{
    w.desk=''
    c.log('The next woman in the queue puts her bag down on the counter.')
  })
  act('notes','Check the search book',{hours:0},()=>{
    c.log((notebook(c)||'The book has closed.')+' Travelling crew · '+(towns[w.post]?.label||'unassigned')+'. Shelters supplied · '+(w.sent.map(x=>towns[x].station).join(', ')||'none')+'. '+suppliesText(c))
  })
  visits(c,k,act)
  clock(c,k,act)
  if(w.stage===3)tribunal(c,k,act)
}
